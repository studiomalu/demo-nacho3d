// Kaiser 3D: destacados (carrusel), catálogo con buscador y filtros, ficha, cotizador y contacto.
// Sin innerHTML con datos: todo con textContent/DOM.
{
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; };
const wa = (texto) => `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(texto)}`;
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const catNombre = (id) => (CATEGORIAS.find((c) => c.id === id) || {}).nombre || id;
const desde = (p) => { const v = p.tamanos.map((t) => t[1]).filter(Boolean); return v.length ? "desde " + pesos(Math.min(...v)) : "a cotizar"; };
const foto = (src, alt, clase) => { const i = document.createElement("img"); i.src = src; i.alt = alt; i.loading = "lazy"; i.decoding = "async"; if (clase) i.className = clase; return i; };

document.querySelectorAll("[data-marca]").forEach((n) => (n.textContent = MARCA.nombre));
document.querySelectorAll("[data-wa]").forEach((a) => (a.href = wa(a.dataset.wa || `Hola ${MARCA.nombre}! Quería consultar`)));
const REDES = { instagram: MARCA.instagram && `https://instagram.com/${MARCA.instagram}`, tiktok: MARCA.tiktok && `https://www.tiktok.com/@${MARCA.tiktok}`,
  whatsapp: wa(`Hola ${MARCA.nombre}! Quería consultar`), mail: MARCA.mail && `mailto:${MARCA.mail}`, mercadolibre: MARCA.mercadolibre };
document.querySelectorAll("[data-red]").forEach((a) => { const u = REDES[a.dataset.red]; if (u) a.href = u; else a.hidden = true; });

// ---------- carrusel de fotos (ficha): swipe, flechas, puntos
const carrusel = (fotos, nombre) => {
  const caja = el("div", "carrusel"), pista = el("div", "car-pista"), puntos = el("div", "car-puntos");
  fotos.forEach((src, i) => {
    pista.appendChild(foto(src, `${nombre} ${i + 1}`, "foto-real"));
    const pt = el("button", "car-punto" + (i ? "" : " on")); pt.type = "button"; pt.setAttribute("aria-label", `Foto ${i + 1}`);
    pt.addEventListener("click", () => ir(i)); puntos.appendChild(pt);
  });
  const ir = (i) => { const n = fotos.length; pista.scrollTo({ left: ((i % n + n) % n) * pista.clientWidth, behavior: quieto ? "auto" : "smooth" }); };
  const actual = () => Math.round(pista.scrollLeft / Math.max(1, pista.clientWidth));
  const flecha = (cls, txt, d) => { const b = el("button", "car-btn " + cls, txt); b.type = "button"; b.setAttribute("aria-label", d > 0 ? "Siguiente" : "Anterior"); b.addEventListener("click", () => ir(actual() + d)); return b; };
  pista.addEventListener("scroll", () => { const a = actual(); puntos.querySelectorAll(".car-punto").forEach((x, i) => x.classList.toggle("on", i === a)); }, { passive: true });
  caja.append(pista);
  if (fotos.length > 1) caja.append(flecha("prev", "‹", -1), flecha("next", "›", 1), puntos);
  return caja;
};

// ---------- DESTACADOS (home): carrusel que pasa solo cada 5 s; tocar la foto pasa a la siguiente
const dest = $("#destacados");
if (dest) {
  const lista = DESTACADOS.map((id) => PRODUCTOS.find((p) => p.id === id)).filter(Boolean);
  const pista = el("div", "dest-pista"), puntos = el("div", "dest-puntos"), barra = el("i", "dest-tiempo");
  lista.forEach((p, i) => {
    const s = el("article", "dest-slide"); s.setAttribute("aria-roledescription", "diapositiva"); s.setAttribute("aria-label", `${i + 1} de ${lista.length}: ${p.nombre}`);
    const f = el("button", "dest-foto"); f.type = "button"; f.setAttribute("aria-label", "Siguiente producto");
    f.appendChild(foto(p.fotos[0], p.nombre)); f.addEventListener("click", () => ir(actual + 1, true));
    const info = el("div", "dest-info");
    info.append(el("p", "dest-num", String(i + 1).padStart(2, "0") + " / " + String(lista.length).padStart(2, "0")),
      el("p", "card-cat", p.cat.slice(0, 2).map(catNombre).join(" · ")), el("h3", "dest-nombre", p.nombre), el("p", "dest-desc", p.desc),
      el("p", "dest-precio", desde(p)));
    const bs = el("div", "dest-btns");
    const b = el("button", "btn", "Ver ficha"); b.type = "button"; b.addEventListener("click", () => abrirFicha(p));
    const w = el("a", "btn btn-sec", "Pedir"); w.href = wa(`Hola ${MARCA.nombre}! Me interesa: ${p.nombre}. ¿Está disponible?`); w.target = "_blank"; w.rel = "noopener";
    bs.append(b, w); info.appendChild(bs);
    s.append(f, info); pista.appendChild(s);
    const pt = el("button", "dest-punto" + (i ? "" : " on")); pt.type = "button"; pt.setAttribute("aria-label", `Ver ${p.nombre}`);
    pt.addEventListener("click", () => ir(i, true)); puntos.appendChild(pt);
  });
  const prev = el("button", "dest-flecha prev", "‹"), next = el("button", "dest-flecha next", "›");
  [prev, next].forEach((b, k) => { b.type = "button"; b.setAttribute("aria-label", k ? "Siguiente" : "Anterior"); b.addEventListener("click", () => ir(actual + (k ? 1 : -1), true)); });
  dest.append(pista, puntos, barra);
  // flechas por fuera de la caja: van en un envoltorio alrededor del carrusel
  const env = el("div", "dest-env"); dest.before(env); env.append(prev, dest, next);
  let actual = 0, t = 0;
  const N = lista.length, ESPERA = 5000;
  const ir = (i, mano) => {
    actual = (i % N + N) % N;
    pista.style.transform = `translateX(${-actual * 100}%)`;
    pista.querySelectorAll(".dest-slide").forEach((s, k) => { s.classList.toggle("on", k === actual); s.inert = k !== actual; });
    puntos.querySelectorAll(".dest-punto").forEach((x, k) => x.classList.toggle("on", k === actual));
    if (mano || true) reiniciar();
  };
  const reiniciar = () => {
    clearTimeout(t); barra.style.animation = "none"; void barra.offsetWidth;
    if (quieto || document.hidden) return;
    barra.style.animation = `dest-tiempo ${ESPERA}ms linear forwards`;
    t = setTimeout(() => ir(actual + 1), ESPERA);
  };
  // swipe en celu
  let x0 = null;
  pista.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") x0 = e.clientX; });
  pista.addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) ir(actual + (dx < 0 ? 1 : -1), true); });
  document.addEventListener("visibilitychange", reiniciar);
  ir(0);
}

// ---------- CATÁLOGO (página aparte): buscador + filtros de categoría, tamaño, disponibilidad y orden
const grilla = $("#grilla");
if (grilla) {
  const estado = { q: "", cats: new Set(), tam: "", stock: "", orden: "destacado" };
  const params = new URLSearchParams(location.search);
  if (params.get("cat")) estado.cats.add(params.get("cat"));
  const buscador = $("#buscar"), contador = $("#cuenta"), vacio = $("#vacio");
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const minimo = (p) => { const v = p.tamanos.map((t) => t[1]).filter(Boolean); return v.length ? Math.min(...v) : Infinity; };

  // chips de categoría (varias a la vez)
  const chipsCat = $("#f-cat");
  CATEGORIAS.forEach((c) => {
    const n = PRODUCTOS.filter((p) => p.cat.includes(c.id)).length;
    const b = el("button", "filtro", `${c.nombre} `); b.type = "button"; b.dataset.id = c.id; b.appendChild(el("small", null, String(n)));
    b.setAttribute("aria-pressed", String(estado.cats.has(c.id)));
    b.addEventListener("click", () => { estado.cats.has(c.id) ? estado.cats.delete(c.id) : estado.cats.add(c.id); pintar(); });
    chipsCat.appendChild(b);
  });
  const radios = (id, opciones, clave) => {
    const g = $(id);
    [["", "Todos"], ...opciones].forEach(([v, t]) => {
      const b = el("button", "filtro chico", t); b.type = "button"; b.dataset.v = v;
      b.addEventListener("click", () => { estado[clave] = v; pintar(); }); g.appendChild(b);
    });
  };
  radios("#f-tam", TAMANOS.map((t) => [t.id, t.corto || t.nombre]), "tam");
  radios("#f-stock", [["listo", "Listo ya"], ["pedido", "A pedido"]], "stock");
  buscador.addEventListener("input", () => { estado.q = buscador.value; pintar(); });
  $("#orden").addEventListener("change", (e) => { estado.orden = e.target.value; pintar(); });
  $("#limpiar").addEventListener("click", () => { estado.q = ""; buscador.value = ""; estado.cats.clear(); estado.tam = ""; estado.stock = ""; pintar(); });

  function pintar() {
    chipsCat.querySelectorAll(".filtro").forEach((b) => { const on = estado.cats.has(b.dataset.id); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    [["#f-tam", "tam"], ["#f-stock", "stock"]].forEach(([id, k]) => $(id).querySelectorAll(".filtro").forEach((b) => { const on = b.dataset.v === estado[k]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }));
    const q = norm(estado.q.trim());
    let lista = PRODUCTOS.filter((p) =>
      (!q || norm([p.nombre, p.desc, p.material, ...p.cat.map(catNombre)].join(" ")).includes(q)) &&
      (!estado.cats.size || p.cat.some((c) => estado.cats.has(c))) &&
      (!estado.tam || p.tam === estado.tam) && (!estado.stock || p.stock === estado.stock));
    if (estado.orden === "barato") lista = [...lista].sort((a, b) => minimo(a) - minimo(b));
    if (estado.orden === "caro") lista = [...lista].sort((a, b) => (minimo(b) === Infinity ? -1 : minimo(b)) - (minimo(a) === Infinity ? -1 : minimo(a)));
    if (estado.orden === "nombre") lista = [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    contador.textContent = lista.length === 1 ? "1 producto" : `${lista.length} productos`;
    vacio.hidden = lista.length > 0;
    grilla.replaceChildren(...lista.map((p, i) => {
      const card = el("article", "card"); card.style.setProperty("--i", Math.min(i, 8));
      const f = el("button", "card-foto"); f.type = "button"; f.setAttribute("aria-label", `Ver ficha de ${p.nombre}`);
      f.appendChild(foto(p.fotos[0], p.nombre, "foto-real"));
      if (p.fotos[1]) f.appendChild(foto(p.fotos[1], "", "foto-real foto-2"));
      f.appendChild(el("span", "badge " + p.stock, p.stock === "listo" ? "Listo para entregar" : "A pedido"));
      f.addEventListener("click", () => abrirFicha(p));
      const c = el("div", "card-cuerpo");
      c.append(el("p", "card-cat", p.cat.slice(0, 2).map(catNombre).join(" · ")), el("h3", "card-nombre", p.nombre));
      const fila = el("p", "card-fila"); fila.append(el("span", "card-precio", desde(p)), el("span", "card-cm", p.cm)); c.appendChild(fila);
      const b = el("button", "btn card-btn", "Ver ficha"); b.type = "button"; b.addEventListener("click", () => abrirFicha(p)); c.appendChild(b);
      card.append(f, c); return card;
    }));
  }
  pintar();
}

// ---------- ficha técnica (dialog)
const ficha = $("#ficha");
function abrirFicha(p) {
  const caja = $(".ficha-caja", ficha); caja.replaceChildren();
  const cerrar = el("button", "ficha-cerrar", "✕"); cerrar.type = "button"; cerrar.setAttribute("aria-label", "Cerrar"); cerrar.addEventListener("click", () => ficha.close());
  const fo = el("div", "ficha-foto con-foto"); fo.appendChild(carrusel(p.fotos, p.nombre));
  const info = el("div", "ficha-info");
  info.appendChild(el("span", "badge " + p.stock, p.stock === "listo" ? "Listo para entregar" : "Se imprime a pedido"));
  info.appendChild(el("h3", "ficha-nombre", p.nombre));
  info.appendChild(el("p", "ficha-desc", p.desc));
  const tabla = el("dl", "ficha-tabla");
  [["Categoría", p.cat.map(catNombre).join(", ")], ["Material", p.material], ["Medida", p.cm], ["Tiempo de impresión", p.tiempo],
   ["Entrega", p.stock === "listo" ? "En el día o envío" : "3 a 7 días hábiles"]].forEach(([k, v]) => { tabla.appendChild(el("dt", null, k)); tabla.appendChild(el("dd", null, v)); });
  info.appendChild(tabla);
  info.appendChild(el("p", "ficha-sub", "Opción"));
  const tams = el("div", "ficha-tams"), precio = el("p", "ficha-precio");
  let elegido = p.tamanos[0];
  const pedir = el("a", "btn btn-wa", "Pedir por WhatsApp"); pedir.target = "_blank"; pedir.rel = "noopener";
  const actualizar = () => { precio.textContent = elegido[1] ? pesos(elegido[1]) : "A cotizar"; pedir.href = wa(`Hola ${MARCA.nombre}! Me interesa: ${p.nombre} (${elegido[0]}). ¿Está disponible?`); };
  p.tamanos.forEach((t, i) => {
    const b = el("button", "tam" + (i === 0 ? " on" : ""), t[0]); b.type = "button";
    b.addEventListener("click", () => { elegido = t; tams.querySelectorAll(".tam").forEach((x) => x.classList.toggle("on", x === b)); actualizar(); });
    tams.appendChild(b);
  });
  info.append(tams, precio);
  const acciones = el("div", "ficha-acciones"); acciones.appendChild(pedir);
  if (MARCA.mercadolibre) { const ml = el("a", "btn btn-ml", "Ver en Mercado Libre"); ml.href = MARCA.mercadolibre; ml.target = "_blank"; ml.rel = "noopener"; acciones.appendChild(ml); }
  info.appendChild(acciones); actualizar();
  caja.append(cerrar, fo, info);
  ficha.showModal();
}
ficha?.addEventListener("click", (e) => { if (e.target === ficha) ficha.close(); });

// ---------- cotizador a medida
const cot = $("#cotizador");
if (cot) {
  const alt = $("#q-altura", cot), mat = $("#q-material", cot), pin = $("#q-pintado", cot), out = $("#q-precio", cot), cm = $("#q-cm", cot), btn = $("#q-pedir", cot);
  const calc = () => {
    if (mat.value === "resina" && +alt.value > 25) alt.value = 25;
    const v = estimar(+alt.value, mat.value, false);
    cm.textContent = alt.value + " cm"; out.textContent = pesos(v);
    const av = $(".aventura"); if (av) av.style.setProperty("--esc", (0.5 + (alt.value - 5) / 35 * 1.1).toFixed(3));
    btn.href = wa(`Hola ${MARCA.nombre}! Quiero una pieza a pedido de ${alt.value} cm en ${mat.value === "resina" ? "resina" : "PLA"}. Estimado web: ${pesos(v)}. Te paso la imagen:`);
  };
  [alt, mat].forEach((n) => n.addEventListener("input", () => { $(".aventura")?.classList.remove("auto"); calc(); })); calc();
}

// ---------- pedido personalizado (catálogo) y contacto (home): arman el mensaje para WhatsApp o mail
document.querySelectorAll("form[data-pedido]").forEach((form) => form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (form.elements.web && form.elements.web.value) return;            // honeypot anti-bots
  const d = Object.fromEntries(new FormData(form));
  const partes = [`Hola ${MARCA.nombre}! Soy ${(d.nombre || "").trim()}.`];
  if (d.producto) partes.push(`Quiero: ${d.producto.trim()}`);
  if (d.tamano) partes.push(`Tamaño: ${d.tamano}`);
  if (d.uso) partes.push(`Es para: ${d.uso}`);
  if (d.mensaje) partes.push(d.mensaje.trim());
  if (form.dataset.pedido === "personalizado") partes.push("Te mando la foto o el archivo por acá.");
  const texto = partes.join("\n");
  if (e.submitter?.value === "mail") location.href = `mailto:${MARCA.mail}?subject=${encodeURIComponent("Consulta web - " + (d.producto || "impresión 3D"))}&body=${encodeURIComponent(texto)}`;
  else window.open(wa(texto), "_blank", "noopener");
}));
}
