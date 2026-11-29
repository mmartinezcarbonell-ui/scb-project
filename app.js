"use strict";

/* ==========================================================
   SCB Project
   Navegación: Pradera → Cursos → Curso → Asignatura (unidades) → Unidad (actividades)
   Cada pantalla tiene su propia dirección (URL real, buena para Google y para compartir):
     /                                              portada: la pradera
     /cursos/                                       cursos
     /4-primaria/                                   asignaturas del curso
     /4-primaria/matematicas/                       unidades de la asignatura
     /4-primaria/matematicas/angulos-y-poligonos/   unidad: actividades para el alumno
     /…/angulos-y-poligonos/adultos/                unidad: zona de adultos (fichas y soluciones)
     /…/angulos-y-poligonos/los-angulos-y-sus-tipos/        una actividad
     /…/angulos-y-poligonos/los-angulos-y-sus-tipos/ficha/  su ficha para imprimir
   Por dentro se sigue usando la ruta corta de siempre (["4", "matematicas", "4", "s1"]):
   con ella se guarda el progreso, así que el progreso antiguo se conserva.
   Las páginas HTML de cada dirección se generan con «node tools/generar-paginas.mjs»
   (título, descripción, imagen para WhatsApp y datos para Google de cada una).
   Las direcciones antiguas con # (#/4/matematicas/4/s1) se convierten solas.
   Solo se muestran los cursos, asignaturas y unidades que tienen actividades.
   ========================================================== */

const SITE = "https://scbproject.org";
const SITE_NAME = "SCB Project";

const COURSES = ["4", "5", "6"];
const COURSE_ICONS = { 4: "🌱", 5: "🌿", 6: "🌳" };

const SUBJECTS = {
  science: { name: "Science", icon: "🔬" },
  lengua: { name: "Lengua", icon: "📖" },
  matematicas: { name: "Matemáticas", icon: "➗" },
  ingles: { name: "Inglés", icon: "🌍" },
};

/* Niveles saiyan, en el mismo orden que en las fichas interactivas */
const NIVELES = ["Humano normal", "Guerrero Z", "Super Saiyan", "Super Saiyan 2", "Super Saiyan 3",
  "Super Saiyan Full Power", "Super Saiyan Dios", "Super Saiyan Blue"];

/* Sesión con ficha interactiva (web), ficha para imprimir (print) y esferas del dragón (ds) */
const ses = (n, title, temas, web, print, ds) => ({ id: `s${n}`, n, title, temas, web, print, ds });

/* ---------- Catálogo: curso/asignatura → unidades → actividades ---------- */
const CATALOG = {
  "4/matematicas": [
    {
      id: "4",
      title: "Geometría: ángulos, polígonos y cuadriláteros",
      slug: "angulos-y-poligonos",
      kw: "ángulos, polígonos y cuadriláteros",
      store: "scbUnidad_mates4_u4",
      items: [
        ses(1, "Los ángulos y sus tipos", "Vértice y lados · Transportador · Agudo, recto, obtuso y llano",
          "matematicas_4_u4_01_angulos.html", "matematicas_4_u4_01_angulos_imprimible.html", "dragonSpheres_mates4_u4_s1"),
        ses(2, "Los polígonos", "Elementos · Clasificación por lados · Polígonos regulares",
          "matematicas_4_u4_02_poligonos.html", "matematicas_4_u4_02_poligonos_imprimible.html", "dragonSpheres_mates4_u4_s2"),
        ses(3, "El perímetro", "Suma de los lados · Problemas",
          "matematicas_4_u4_03_perimetro.html", "matematicas_4_u4_03_perimetro_imprimible.html", "dragonSpheres_mates4_u4_s3"),
        ses(4, "Área con un cuadrado unidad", "Cuadritos y medios cuadritos",
          "matematicas_4_u4_04_area_cuadrado_unidad.html", "matematicas_4_u4_04_area_cuadrado_unidad_imprimible.html", "dragonSpheres_mates4_u4_s4"),
        ses(5, "Clasificación de triángulos", "Según sus lados · Según sus ángulos",
          "matematicas_4_u4_05_triangulos.html", "matematicas_4_u4_05_triangulos_imprimible.html", "dragonSpheres_mates4_u4_s5"),
        ses(6, "Cuadriláteros y paralelogramos", "Trapezoides y trapecios · Cuadrado, rectángulo, rombo y romboide",
          "matematicas_4_u4_06_cuadrilateros_paralelogramos.html", "matematicas_4_u4_06_cuadrilateros_paralelogramos_imprimible.html", "dragonSpheres_mates4_u4_s6"),
      ],
    },
  ],

  "5/science": [
    {
      id: "1",
      title: "Human nutrition",
      slug: "human-nutrition",
      kw: "human nutrition",
      items: [
        {
          id: "quiz",
          title: "Quiz: human nutrition",
          temas: "Nutrients · Food groups · Healthy snacks",
          quiz: [
            { q: "Which nutrient gives your body most of its energy?", options: ["Carbohydrates", "Vitamins", "Water", "Fibre"], answer: 0 },
            { q: "Which food group is best for strong bones and teeth?", options: ["Dairy products", "Sweets", "Fizzy drinks", "Crisps"], answer: 0 },
            { q: "Which of these is the healthiest snack?", options: ["Crisps", "Fruit", "Sweets", "Fizzy drink"], answer: 1 },
          ],
        },
      ],
    },
    {
      id: "2",
      title: "Human interaction and reproduction",
      slug: "interaction-and-reproduction",
      kw: "interaction and reproduction",
      items: [
        { id: "1", title: "How do you interact with the world around you?", web: "sciences_5_u2_01_how_do_you_interact_with_the_world_around_you.html" },
        { id: "2", title: "Which systems make up the locomotor system?", web: "sciences_5_u2_02_which_systems_make_up_the_locomotor_system.html" },
        { id: "3", title: "What are the stages in human reproduction?", web: "sciences_5_u2_03_what_are_the_stages_in_human_reproduction.html" },
        { id: "4", title: "What changes happen during puberty and adolescence?", web: "sciences_5_u2_04_what_changes_happen_during_puberty_and_adolescence.html" },
        { id: "5", title: "What are healthy habits?", web: "sciences_5_u2_05_what_are_healthy_habits.html" },
      ],
    },
  ],

  "6/science": [
    {
      id: "1",
      title: "Geografía física y política de Europa",
      slug: "geografia-de-europa",
      kw: "geografía de Europa: mapa físico y capitales",
      store: "scbUnidad_sciences6_u1",
      items: [
        { id: "mapa", title: "Mapa físico de Europa", temas: "Mares y océanos · Ríos · Penínsulas · Montañas · Llanuras",
          web: "sciences_6_u1_01_mapa_fisico_de_europa.html", ds: "dragonSpheres_sciences6_u1_s1" },
        { id: "capitales", title: "Capitales de Europa", temas: "¿Cuál es la capital de…? · ¿De qué país es capital…?",
          web: "sciences_6_u1_02_capitales_de_europa.html", ds: "dragonSpheres_sciences6_u1_s2" },
      ],
    },
  ],

  "6/lengua": [
    {
      id: "2",
      title: "Demostrativos y posesivos",
      slug: "demostrativos-y-posesivos",
      kw: "demostrativos y posesivos",
      store: "scbUnidad_lengua6_u2",
      items: [
        { id: "gramatica", title: "Gramática: demostrativos y posesivos", temas: "Cercanía, distancia media y lejanía · Posesivos determinantes y complementos",
          web: "lengua_6_u2_01_demostrativos_posesivos.html", ds: "dragonSpheres_lengua6_u2_s1" },
      ],
    },
    {
      id: "3",
      title: "Numerales e indefinidos",
      slug: "numerales-e-indefinidos",
      kw: "numerales e indefinidos",
      store: "scbUnidad_lengua6_u3",
      items: [
        { id: "gramatica", title: "Gramática: numerales e indefinidos", temas: "Cardinales y ordinales · Indefinidos · Repaso de demostrativos y posesivos",
          web: "lengua_6_u3_01_numerales_indefinidos.html", ds: "dragonSpheres_lengua6_u3_s1" },
      ],
    },
    {
      id: "4",
      title: "Pronombres personales y acentuación de interrogativos y exclamativos",
      slug: "pronombres-personales",
      kw: "pronombres personales y tildes de interrogativos",
      store: "scbUnidad_lengua6_u4",
      items: [
        ses(1, "Los pronombres personales (I)", "Qué son · 1.ª, 2.ª y 3.ª persona · tú/tu, mí/mi, él/el",
          "lengua_6_u4_01_pronombres_personales.html", "lengua_6_u4_01_pronombres_personales_imprimible.html", "dragonSpheres_lengua6_u4_s1"),
        ses(2, "Los pronombres personales (II)", "Singular y plural · Tónicos y átonos · Usted y ustedes",
          "lengua_6_u4_02_pronombres_personales_2.html", "lengua_6_u4_02_pronombres_personales_2_imprimible.html", "dragonSpheres_lengua6_u4_s2"),
        ses(3, "Pronombres en uso y análisis morfológico", "Completar textos · Del pronombre al nombre · Analizar pronombres",
          "lengua_6_u4_03_pronombres_analisis.html", "lengua_6_u4_03_pronombres_analisis_imprimible.html", "dragonSpheres_lengua6_u4_s3"),
        ses(4, "Acentuación de interrogativos y exclamativos", "Qué, quién, cómo, dónde, cuándo, cuánto…",
          "lengua_6_u4_04_interrogativos_exclamativos.html", "lengua_6_u4_04_interrogativos_exclamativos_imprimible.html", "dragonSpheres_lengua6_u4_s4"),
        Object.assign(ses(5, "Repaso de la unidad", "Pronombres personales y tildes de interrogativos y exclamativos",
          "lengua_6_u4_05_repaso.html", "lengua_6_u4_05_repaso_imprimible.html", "dragonSpheres_lengua6_u4_s5"),
          { seo: "Repaso de pronombres personales y tildes" }),
      ],
    },
  ],

  "6/matematicas": [
    {
      id: "4",
      title: "Ángulos, giros, simetrías y semejanzas",
      slug: "angulos",
      kw: "ángulos, giros, simetrías y semejanzas",
      store: "scbUnidad_mates6_u4",
      items: [
        ses(1, "Unidades de medida de ángulos", "De grados a minutos y de minutos a segundos (× 60)",
          "matematicas_6_u4_01_unidades_medida_angulos.html", "matematicas_6_u4_01_ficha_imprimible.html", "dragonSpheres_angulos1_6p"),
        ses(2, "Unidades de medida de ángulos (II)", "Forma compleja (÷ 60) y ángulos en el reloj",
          "matematicas_6_u4_02_unidades_medida_angulos_2.html", "matematicas_6_u4_02_unidades_medida_angulos_2_imprimible.html", "dragonSpheres_angulos2_6p"),
        ses(3, "Tipos de ángulos", "Complementarios, suplementarios, consecutivos y adyacentes",
          "matematicas_6_u4_03_tipos_de_angulos.html", "matematicas_6_u4_03_tipos_de_angulos_imprimible.html", "dragonSpheres_angulos3_6p"),
        ses(4, "Suma de ángulos", "Sumar grados, minutos y segundos",
          "matematicas_6_u4_04_suma_de_angulos.html", "matematicas_6_u4_04_suma_de_angulos_imprimible.html", "dragonSpheres_angulos4_6p"),
        ses(5, "Resta de ángulos", "Restar grados, minutos y segundos pidiendo prestado",
          "matematicas_6_u4_05_resta_de_angulos.html", "matematicas_6_u4_05_resta_de_angulos_imprimible.html", "dragonSpheres_angulos5_6p"),
        ses(6, "Giros", "Ángulo de giro, brújula, reloj y mandos",
          "matematicas_6_u4_06_giros.html", "matematicas_6_u4_06_giros_imprimible.html", "dragonSpheres_angulos6_6p"),
        ses(7, "Simetrías y traslaciones", "Figuras simétricas, ejes de simetría y traslaciones",
          "matematicas_6_u4_07_simetrias_y_traslaciones.html", "matematicas_6_u4_07_simetrias_y_traslaciones_imprimible.html", "dragonSpheres_angulos7_6p"),
        ses(8, "Semejanzas y repaso final", "Figuras semejantes, maquetas y repaso de toda la unidad",
          "matematicas_6_u4_08_semejanzas_y_repaso.html", "matematicas_6_u4_08_semejanzas_y_repaso_imprimible.html", "dragonSpheres_angulos8_6p"),
      ],
    },
  ],
};

/* Rutas antiguas → rutas nuevas (para enlaces guardados) */
function legacyRoute(p) {
  if (p.length === 3 && /^(\d+)-s(\d+)-(web|papel)$/.test(p[2])) {
    const [, u, n, t] = p[2].match(/^(\d+)-s(\d+)-(web|papel)$/);
    return [p[0], p[1], u, `s${n}`].concat(t === "papel" ? ["ficha"] : []);
  }
  if (p.length === 3 && /^(\d+)-([a-z]+)$/.test(p[2])) {
    const [, u, t] = p[2].match(/^(\d+)-([a-z]+)$/);
    return [p[0], p[1], u, t];
  }
  if (p.length === 4 && p[0] === "5" && p[1] === "science" && p[2] === "2" && /^\d{2}$/.test(p[3])) {
    return [p[0], p[1], p[2], String(Number(p[3]))];
  }
  if (p.length === 3 && p.join("/") === "5/science/1") return null;
  return null;
}

/* ---------- Utilidades ---------- */

const HAS_DOM = typeof document !== "undefined" && !!document.getElementById("view");
const view = HAS_DOM ? document.getElementById("view") : null;
const crumbs = HAS_DOM ? document.getElementById("crumbs") : null;
const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function readJSON(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v === null || v === undefined ? fallback : v;
  } catch (e) {
    return fallback;
  }
}
function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* almacenamiento no disponible: se ignora */
  }
}

const subjectsOf = (course) => Object.keys(SUBJECTS).filter((s) => has(CATALOG, `${course}/${s}`));
const visibleCourses = () => COURSES.filter((c) => subjectsOf(c).length);
const unitsOf = (course, subject) => CATALOG[`${course}/${subject}`] || [];
const findUnit = (course, subject, id) => unitsOf(course, subject).find((u) => u.id === id);
const findItem = (unit, id) => unit && unit.items.find((it) => it.id === id);
const hasPrint = (unit) => unit.items.some((it) => it.print);
const isSession = (it) => typeof it.n === "number";
const itemLabel = (unit, it, i) => (isSession(it) ? `Sesión ${it.n}` : `Actividad ${i + 1}`);

/* ---------- Direcciones (URL) ---------- */

const slugify = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/\(([ivx]+)\)/g, " $1").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const unitSlug = (u) => u.slug || `unidad-${u.id}`;
const itemSlug = (it) => it.slug || slugify(it.title);
const courseSlug = (c) => `${c}-primaria`;

/* Ruta interna → dirección. [] es la lista de cursos */
function pathOf(p) {
  if (!p) return "/";
  let out = "/" + (p.length ? courseSlug(p[0]) : "cursos") + "/";
  if (p[1]) out += `${p[1]}/`;
  if (p[2]) {
    const unit = findUnit(p[0], p[1], p[2]);
    out += `${unitSlug(unit)}/`;
    if (p[3] === "adultos") out += "adultos/";
    else if (p[3]) out += `${itemSlug(findItem(unit, p[3]))}/`;
    if (p[4]) out += `${p[4]}/`;
  }
  return out;
}
const P = (p) => pathOf(typeof p === "string" ? p.split("/").filter(Boolean) : p);

/* Dirección → ruta interna.
   Devuelve { portada: true }, { parts } (puede no ser válida: se corrige después) o null si no es de la aplicación */
function routeOfPath(pathname) {
  let path = decodeURI(pathname).replace(/index\.html$/, "");
  if (!path.endsWith("/")) path += "/";
  if (path === "/") return { portada: true };
  if (path === "/cursos/") return { parts: [] };
  const seg = path.split("/").filter(Boolean);
  const m = /^(\d+)-primaria$/.exec(seg[0]);
  if (!m) return null;
  const parts = [m[1]];
  if (seg[1]) parts.push(seg[1]);
  if (seg[2]) {
    const unit = unitsOf(m[1], seg[1]).find((u) => unitSlug(u) === seg[2]);
    parts.push(unit ? unit.id : "?");
    if (unit && seg[3]) {
      const it = seg[3] === "adultos" ? null : unit.items.find((x) => itemSlug(x) === seg[3]);
      parts.push(seg[3] === "adultos" ? "adultos" : it ? it.id : "?");
      if (seg[4]) parts.push(seg[4]);
    }
  }
  if (seg.length > parts.length) parts.push("?");
  return { parts };
}

function isValid(p) {
  if (p.length === 0) return true;
  if (!visibleCourses().includes(p[0])) return false;
  if (p.length === 1) return true;
  if (!subjectsOf(p[0]).includes(p[1])) return false;
  if (p.length === 2) return true;
  const unit = findUnit(p[0], p[1], p[2]);
  if (!unit) return false;
  if (p.length === 3) return true;
  if (p.length === 4) return p[3] === "adultos" ? hasPrint(unit) : !!findItem(unit, p[3]);
  if (p.length === 5) {
    const it = findItem(unit, p[3]);
    return !!it && p[4] === "ficha" && !!it.print;
  }
  return false;
}

/* Ruta válida más cercana, para redirigir sin bucles */
function safeRoute(p) {
  const out = [];
  for (let i = 1; i <= p.length; i++) {
    if (isValid(p.slice(0, i))) out.splice(0, out.length, ...p.slice(0, i));
    else break;
  }
  return out;
}

/* ---------- Progreso (guardado en este navegador) ---------- */

const unitStore = (unit) => (unit.store ? Object.assign({ dragones: 0, mejor: {} }, readJSON(unit.store, {})) : null);
const route = (course, subject, unitId, itemId) => `${course}/${subject}/${unitId}/${itemId}`;

/* Estado de una actividad: hecha (con su nivel o su resultado), en curso o sin empezar */
function itemState(course, subject, unit, it, store) {
  const vistos = readJSON("scb:visto", {});
  const key = route(course, subject, unit.id, it.id);
  if (it.ds && store && store.mejor[it.ds] !== undefined) {
    return { kind: "done", text: NIVELES[store.mejor[it.ds]] || "Superada", action: "Repetir" };
  }
  if (it.quiz) {
    const best = readJSON(`scb:best:${key}`, null);
    if (best) return { kind: "done", text: `Mejor: ${best.score} de ${best.total}`, action: "Repetir" };
  }
  if (vistos[key]) return { kind: "doing", text: it.ds ? "En curso" : "Vista", action: it.ds ? "Continuar" : "Repasar" };
  return { kind: "new", text: "Sin empezar", action: "Empezar" };
}

function unitProgress(course, subject, unit) {
  const store = unitStore(unit);
  const states = unit.items.map((it) => itemState(course, subject, unit, it, store));
  const done = states.filter((s) => s.kind === "done").length;
  const seen = states.filter((s) => s.kind !== "new").length;
  return { store, states, done, seen, total: unit.items.length };
}

function markVisited(course, subject, unit, it) {
  const vistos = readJSON("scb:visto", {});
  vistos[route(course, subject, unit.id, it.id)] = Date.now();
  writeJSON("scb:visto", vistos);
  writeJSON(`scb:ultima:${course}/${subject}`, { unit: unit.id, item: it.id });
}

/* ---------- Iconos (SVG en línea) ---------- */

const ICON = {
  play: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  print: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>',
  back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  next: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
};

/* ---------- Migas de pan ---------- */

function crumbItems(p) {
  const items = [{ label: "🏠 Inicio", href: P([]) }];
  if (p[0]) items.push({ label: `${p[0]}º`, href: P([p[0]]) });
  if (p[1]) items.push({ label: `${SUBJECTS[p[1]].icon} ${SUBJECTS[p[1]].name}`, href: P(p.slice(0, 2)) });
  if (p[2]) items.push({ label: `${p[1] === "science" ? "Unit" : "Unidad"} ${p[2]}`, href: P(p.slice(0, 3)) });
  if (p[3]) {
    const unit = findUnit(p[0], p[1], p[2]);
    if (p[3] === "adultos") items.push({ label: "Zona de adultos", href: "" });
    else {
      const i = unit.items.findIndex((it) => it.id === p[3]);
      items.push({ label: itemLabel(unit, unit.items[i], i), href: p[4] ? P(p.slice(0, 4)) : "" });
    }
  }
  if (p[4]) items.push({ label: "Ficha para imprimir", href: "" });
  return items;
}

function crumbsHTML(p) {
  const items = crumbItems(p);
  return items
    .map((it, i) => (i === items.length - 1 || !it.href
      ? `<span aria-current="page">${esc(it.label)}</span>`
      : `<a href="${it.href}">${esc(it.label)}</a>`))
    .join('<span class="sep" aria-hidden="true">›</span>');
}

function renderCrumbs(p) {
  crumbs.innerHTML = crumbsHTML(p);
}

/* ---------- Vistas ---------- */

function viewHome() {
  return `
    <h1 class="title">¿En qué curso estás?</h1>
    <div class="grid courses">
      ${visibleCourses().map((c) => `
        <a class="card course" href="${P([c])}">
          <span class="icon big" aria-hidden="true">${COURSE_ICONS[c]}</span>
          <span class="label">${c}º</span>
          <span class="sub">de Primaria</span>
        </a>`).join("")}
    </div>`;
}

function viewCourse(course) {
  return `
    <h1 class="title">${course}º de Primaria</h1>
    <div class="grid subjects">
      ${subjectsOf(course).map((id) => {
        const s = SUBJECTS[id], n = unitsOf(course, id).length;
        return `
        <a class="card subject s-${id}" href="${P([course, id])}">
          <span class="icon" aria-hidden="true">${s.icon}</span>
          <span class="label">${s.name}</span>
          <span class="sub">${n} ${n === 1 ? "unidad" : "unidades"}</span>
        </a>`;
      }).join("")}
    </div>`;
}

/* Botón «Continuar donde lo dejaste» de una asignatura */
function continueCard(course, subject) {
  const last = readJSON(`scb:ultima:${course}/${subject}`, null);
  const unit = last && findUnit(course, subject, last.unit);
  const it = unit && findItem(unit, last.item);
  if (!it) return "";
  const i = unit.items.indexOf(it);
  const word = subject === "science" ? "Unit" : "Unidad";
  return `
    <a class="continue" href="${P(route(course, subject, unit.id, it.id))}">
      <span class="continue-ico">${ICON.play}</span>
      <span class="continue-txt">
        <span class="continue-k">Continuar donde lo dejaste</span>
        <span class="continue-t">${word} ${esc(unit.id)} · ${esc(itemLabel(unit, it, i))} · ${esc(it.title)}</span>
      </span>
    </a>`;
}

function viewSubject(course, subject) {
  const s = SUBJECTS[subject];
  const word = subject === "science" ? "Unit" : "Unidad";
  return `
    <div class="v-head">
      <div>
        <div class="eyebrow s-${subject}">${course}.º de Primaria</div>
        <h1 class="title">${s.icon} ${s.name}</h1>
        <p class="lead">Elige una unidad para estudiar y practicar.</p>
      </div>
      ${continueCard(course, subject)}
    </div>
    <div class="unit-grid">
      ${unitsOf(course, subject).map((u) => {
        const pr = unitProgress(course, subject, u);
        const temas = u.items.length > 1 ? u.items.map((it) => it.title).join(" · ") : (u.items[0].temas || u.items[0].title);
        const tracked = u.store || u.items.some((it) => it.quiz);
        const progressTxt = tracked
          ? `${pr.done} de ${pr.total} ${u.items.every(isSession) ? "sesiones superadas" : "superadas"}`
          : `${pr.seen} de ${pr.total} ${pr.total === 1 ? "actividad vista" : "actividades vistas"}`;
        const value = tracked ? pr.done : pr.seen;
        const status = value === pr.total ? "Completada" : pr.seen ? "En curso" : "Sin empezar";
        return `
        <a class="unit-card s-${subject}" href="${P([course, subject, u.id])}">
          <span class="uc-top"><span class="uc-num">${word.toUpperCase()} ${esc(u.id)}</span><span class="chip chip-${status === "Sin empezar" ? "new" : status === "Completada" ? "done" : "doing"}">${status}</span></span>
          <span class="uc-title">${esc(u.title)}</span>
          <span class="uc-temas">${esc(temas)}</span>
          <span class="uc-prog">
            <span class="uc-prog-row"><span>${progressTxt}</span>${pr.store ? `<span class="uc-drag">${pr.store.dragones} ${pr.store.dragones === 1 ? "dragón" : "dragones"}</span>` : ""}</span>
            <span class="bar"><span style="width:${Math.round((value / pr.total) * 100)}%"></span></span>
          </span>
          <span class="uc-btn">Entrar en la unidad</span>
        </a>`;
      }).join("")}
    </div>`;
}

/* Cabecera común de una unidad (alumno y adultos) */
function unitHeader(course, subject, unit, pr, tab) {
  const word = subject === "science" ? "UNIT" : "UNIDAD";
  const stats = unit.store
    ? `<div class="stats">
         <div class="stat"><b>${pr.done}/${pr.total}</b><span>sesiones superadas</span></div>
         <div class="stat stat-drag"><b>${pr.store.dragones}</b><span>dragones invocados</span></div>
       </div>`
    : "";
  const base = P([course, subject, unit.id]);
  const tabs = hasPrint(unit)
    ? `<nav class="tabs-seg" aria-label="Vista de la unidad">
         <a href="${base}"${tab === "alumno" ? ' aria-current="page"' : ""}>Para el alumno</a>
         <a href="${base}adultos/"${tab === "adultos" ? ' aria-current="page"' : ""}>Zona de adultos</a>
       </nav>`
    : "";
  return `
    <div class="v-head">
      <div>
        <div class="eyebrow s-${subject}">${SUBJECTS[subject].name.toUpperCase()} · ${word} ${esc(unit.id)}</div>
        <h1 class="title">${esc(unit.title)}</h1>
      </div>
      ${stats}
    </div>
    ${tabs}`;
}

function viewUnit(course, subject, unitId) {
  const unit = findUnit(course, subject, unitId);
  const pr = unitProgress(course, subject, unit);
  return `
    ${unitHeader(course, subject, unit, pr, "alumno")}
    <ol class="item-list">
      ${unit.items.map((it, i) => {
        const st = pr.states[i];
        return `
        <li class="item-row${st.kind === "doing" ? " is-doing" : ""}">
          <span class="item-num num-${st.kind} s-${subject}">${isSession(it) ? it.n : i + 1}</span>
          <span class="item-main">
            <span class="item-title">${esc(it.title)}</span>
            ${it.temas ? `<span class="item-temas">${esc(it.temas)}</span>` : ""}
          </span>
          <span class="chip chip-${st.kind}">${esc(st.text)}</span>
          <a class="btn-go s-${subject}" href="${P(route(course, subject, unit.id, it.id))}">${ICON.play}<span>${st.action}</span><span class="sr-only">: ${esc(it.title)}</span></a>
        </li>`;
      }).join("")}
    </ol>
    ${hasPrint(unit) ? '<p class="muted">Las fichas para imprimir y sus soluciones están en la pestaña «Zona de adultos».</p>' : ""}`;
}

/* Enlace a la página que imprime varias fichas juntas */
const printAll = (files, modo) => `/imprimir.html?modo=${modo}&f=${files.map(encodeURIComponent).join(",")}`;

function viewAdults(course, subject, unitId) {
  const unit = findUnit(course, subject, unitId);
  const pr = unitProgress(course, subject, unit);
  const items = unit.items.filter((it) => it.print);
  const files = items.map((it) => it.print);
  return `
    ${unitHeader(course, subject, unit, pr, "adultos")}
    <div class="adult-actions">
      <a class="btn-dark" href="${printAll(files, "ficha")}" target="_blank" rel="noopener">${ICON.print}Imprimir todas las fichas</a>
      <a class="btn-outline" href="${printAll(files, "sol")}" target="_blank" rel="noopener">${ICON.print}Imprimir todas las soluciones</a>
    </div>
    <div class="adult-table" role="table" aria-label="Fichas para imprimir de la unidad">
      <div class="at-row at-head" role="row">
        <span role="columnheader">Sesión</span><span role="columnheader">Tema</span><span role="columnheader">Ficha (A4)</span><span role="columnheader">Soluciones</span><span role="columnheader">Mejor nivel del alumno</span>
      </div>
      ${items.map((it) => {
        const i = unit.items.indexOf(it), st = pr.states[i];
        return `
        <div class="at-row" role="row">
          <span class="at-n" role="cell">${it.n || i + 1}</span>
          <span class="at-t" role="cell">${esc(it.title)}</span>
          <span role="cell"><a class="at-link" href="${P(route(course, subject, unit.id, it.id) + "/ficha")}">${ICON.print}Abrir ficha</a></span>
          <span role="cell"><a class="at-link" href="${printAll([it.print], "sol")}" target="_blank" rel="noopener">${ICON.print}Soluciones</a></span>
          <span role="cell" class="at-lvl lvl-${st.kind}">${esc(st.text)}</span>
        </div>`;
      }).join("")}
    </div>
    <div class="tips">
      <div class="tip tip-blue"><b>Cómo usarlo:</b> primero la ficha en papel; después, la ficha interactiva de la misma sesión en la pestaña «Para el alumno».</div>
      <div class="tip tip-orange"><b>Al imprimir:</b> cada ficha ocupa una hoja A4 y las soluciones van aparte, con «Qué vigilar». Elige escala 100 % y activa «Gráficos de fondo».</div>
    </div>`;
}

function viewItem(course, subject, unitId, itemId, ficha) {
  const unit = findUnit(course, subject, unitId);
  const i = unit.items.findIndex((it) => it.id === itemId);
  const it = unit.items[i];
  const base = P([course, subject, unit.id]);
  const label = itemLabel(unit, it, i);
  const backHref = ficha ? `${base}adultos/` : base;
  const backTxt = ficha ? "Zona de adultos" : `${subject === "science" ? "Unit" : "Unidad"} ${unit.id}`;
  const prev = unit.items[i - 1], next = unit.items[i + 1];
  const nav = ficha ? "" : `
    <nav class="item-nav" aria-label="Otras actividades de la unidad">
      ${prev ? `<a class="btn-outline" href="${P(route(course, subject, unit.id, prev.id))}">${ICON.back}${esc(itemLabel(unit, prev, i - 1))}</a>` : "<span></span>"}
      ${next ? `<a class="btn-go s-${subject}" href="${P(route(course, subject, unit.id, next.id))}"><span>${esc(itemLabel(unit, next, i + 1))}</span>${ICON.next}</a>` : `<a class="btn-outline" href="${base}">Volver a la unidad</a>`}
    </nav>`;
  const body = it.quiz
    ? '<div id="quiz" class="quiz"></div>'
    : `<iframe class="activity-frame" src="${encodeURI("/actividades/" + (ficha ? it.print : it.web))}" title="${esc(it.title)}" scrolling="no"></iframe>`;
  return `
    <div class="activity s-${subject}">
      <div class="item-head">
        <a class="back-link" href="${backHref}">${ICON.back}${esc(backTxt)}</a>
        <div class="eyebrow s-${subject}">${esc(label)}${ficha ? " · Ficha para imprimir" : ""}</div>
        <h1 class="title">${esc(it.title)}</h1>
        ${it.temas ? `<p class="item-lead">${esc(it.temas)}</p>` : ""}
      </div>
      ${body}
      ${nav}
    </div>`;
}

/* ---------- Cuestionario: preguntas de una en una ---------- */

let quiz = null;

function saveBest(key, score, total) {
  const storageKey = `scb:best:${key}`;
  const prev = readJSON(storageKey, null);
  const better = !prev || score / total > prev.score / prev.total;
  const best = better ? { score, total } : prev;
  writeJSON(storageKey, best);
  return best;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

function startQuiz(key, questions, backHref) {
  quiz = { key, questions, backHref, i: 0, score: 0, answered: false };
  drawQuiz();
}

function drawQuiz() {
  const box = document.getElementById("quiz");
  if (!box || !quiz) return;
  const total = quiz.questions.length;

  if (quiz.i >= total) {
    const { score, key } = quiz;
    const stars = Math.round((score / total) * 3);
    const best = saveBest(key, score, total);
    box.innerHTML = `
      <div class="result">
        <h2 class="question" id="q-text" tabindex="-1">¡Has terminado!</h2>
        <p class="stars" role="img" aria-label="${stars} de 3 estrellas">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</p>
        <p class="lead">Has acertado ${score} de ${total}.</p>
        <p class="muted">Mejor resultado: ${best.score} de ${best.total}</p>
        <div class="actions">
          <button type="button" class="btn-primary" id="btn-retry">Repetir 🔁</button>
          <a class="btn-link" href="${quiz.backHref}">Volver a la unidad</a>
        </div>
      </div>`;
    document.getElementById("btn-retry").addEventListener("click", () => startQuiz(key, quiz.questions, quiz.backHref));
    document.getElementById("q-text").focus();
    return;
  }

  const q = quiz.questions[quiz.i];
  box.innerHTML = `
    <p class="progress">Pregunta ${quiz.i + 1} de ${total}</p>
    <div class="progressbar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${quiz.i}">
      <span style="width:${(quiz.i / total) * 100}%"></span>
    </div>
    <h2 class="question" id="q-text" tabindex="-1">${esc(q.q)}</h2>
    <button type="button" class="btn-audio" id="btn-audio">🔊 Escuchar</button>
    <div class="options" role="group" aria-labelledby="q-text">
      ${q.options.map((o, idx) => `<button type="button" class="option" data-idx="${idx}">${esc(o)}</button>`).join("")}
    </div>
    <p class="feedback" id="feedback" aria-live="polite"></p>
    <button type="button" class="btn-primary" id="btn-next" hidden>Siguiente ➡️</button>`;

  box.querySelectorAll(".option").forEach((b) => b.addEventListener("click", () => choose(Number(b.dataset.idx))));
  document.getElementById("btn-next").addEventListener("click", () => { quiz.i++; quiz.answered = false; drawQuiz(); });
  document.getElementById("btn-audio").addEventListener("click", () => speak(`${q.q} ${q.options.join(". ")}`));
}

function choose(idx) {
  if (!quiz || quiz.answered) return;
  quiz.answered = true;
  const q = quiz.questions[quiz.i];
  document.querySelectorAll(".option").forEach((b, n) => {
    b.disabled = true;
    if (n === q.answer) b.classList.add("correct");
    else if (n === idx) b.classList.add("wrong");
  });
  const feedback = document.getElementById("feedback");
  if (idx === q.answer) {
    quiz.score++;
    feedback.textContent = "✅ ¡Muy bien!";
  } else {
    feedback.textContent = `❌ Casi. La respuesta correcta es "${q.options[q.answer]}".`;
  }
  const nextBtn = document.getElementById("btn-next");
  nextBtn.hidden = false;
  nextBtn.focus();
}

/* ---------- Marco de las actividades ---------- */

/* Ajusta la altura del marco al contenido cuando la página es del mismo origen (en la web publicada) */
function fitFrame(frame) {
  if (!frame) return;
  const measure = () => {
    try {
      const body = frame.contentDocument && frame.contentDocument.body;
      if (body) frame.style.height = body.offsetHeight + "px";
    } catch (e) {
      /* otro origen (p. ej. abrir en file://): se queda la altura por defecto */
    }
  };
  frame.addEventListener("load", () => {
    measure();
    try {
      new ResizeObserver(measure).observe(frame.contentDocument.body);
    } catch (e) {
      /* sin acceso al contenido: no se ajusta */
    }
  });
  window.addEventListener("resize", measure);
}

/* ---------- Títulos, descripciones y datos para buscadores ----------
   Se usan al generar las páginas (tools/generar-paginas.mjs) y para el título de la pestaña.
   Los títulos llevan lo que la gente busca: «fichas de ángulos 6.º Primaria». */

const subjName = (s) => SUBJECTS[s].name;
const curso = (c) => `${c}.º de Primaria`;
const lista = (xs) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`);
const langOf = (course, subject) => (course === "5" && subject === "science" ? "en" : "es");
const absUrl = (path) => SITE + path;
const ORG = { "@type": "Organization", name: SITE_NAME, url: SITE + "/", logo: SITE + "/img/icono-512.png" };

function seoFor(r) {
  if (!r || r.portada) {
    const cursos = visibleCourses().map((c) => `${c}.º`);
    return {
      title: "Fichas de Primaria gratis: interactivas e imprimibles | SCB Project",
      description: `Fichas interactivas y para imprimir de ${lista(cursos)} de Primaria: Matemáticas, Lengua y Science. Gratis, sin anuncios y hechas en familia.`,
      path: "/",
      crumbs: [],
      jsonld: [
        { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE + "/", inLanguage: "es",
          description: "Fichas interactivas e imprimibles gratis para Primaria, sin anuncios.", publisher: ORG },
        Object.assign({ "@context": "https://schema.org" }, ORG),
      ],
    };
  }
  const p = r.parts;
  const [c, s, u, x, extra] = p;
  const crumbs = [{ name: "Inicio", path: "/" }, { name: "Cursos", path: P([]) }];
  if (c) crumbs.push({ name: curso(c), path: P([c]) });
  if (s) crumbs.push({ name: subjName(s), path: P([c, s]) });
  const unit = u && findUnit(c, s, u);
  if (unit) crumbs.push({ name: `${s === "science" ? "Unit" : "Unidad"} ${unit.id}: ${unit.title}`, path: P([c, s, u]) });
  const it = unit && x && x !== "adultos" ? findItem(unit, x) : null;
  if (x === "adultos") crumbs.push({ name: "Zona de adultos", path: P(p) });
  if (it) crumbs.push({ name: it.title, path: P([c, s, u, x]) });
  if (extra) crumbs.push({ name: "Ficha para imprimir", path: P(p) });
  const out = { path: P(p), crumbs, jsonld: [] };
  const lr = (o) => Object.assign({
    "@context": "https://schema.org", "@type": "LearningResource", url: absUrl(out.path),
    inLanguage: langOf(c, s), educationalLevel: curso(c), isAccessibleForFree: true,
    about: { "@type": "Thing", name: subjName(s) },
    audience: { "@type": "EducationalAudience", educationalRole: "student" },
    publisher: ORG,
  }, o);

  if (!c) {
    out.title = `Fichas de ${lista(visibleCourses().map((k) => `${k}.º`))} de Primaria | SCB Project`;
    out.description = "Elige curso y encuentra fichas interactivas y para imprimir de Matemáticas, Lengua y Science. Gratis y sin anuncios.";
  } else if (!s) {
    const names = subjectsOf(c).map(subjName);
    out.title = `Fichas ${c}.º Primaria gratis: ${lista(names)} | SCB Project`;
    out.description = `Fichas de ${curso(c)} de ${lista(names)}: juegos interactivos de repaso y fichas en A4 con soluciones. Gratis y sin anuncios.`;
  } else if (!unit) {
    const us = unitsOf(c, s);
    out.title = `Fichas de ${subjName(s)} ${c}.º Primaria: interactivas e imprimibles | SCB Project`;
    out.description = `${subjName(s)} de ${curso(c)}: ${lista(us.map((v) => v.kw || v.title))}. Fichas interactivas para practicar y fichas para imprimir. Gratis.`;
  } else if (x === "adultos") {
    out.title = `Fichas para imprimir con soluciones: ${unit.kw || unit.title} ${c}.º Primaria`;
    out.description = `Fichas en A4 de ${subjName(s)} de ${curso(c)} (${unit.title}) con sus soluciones y consejos para corregir en casa. Gratis.`;
  } else if (!it) {
    out.title = `Fichas de ${unit.kw || unit.title} ${c}.º Primaria | SCB Project`;
    out.description = `${subjName(s)} ${curso(c)}, unidad ${unit.id}: ${lista(unit.items.map((v) => v.title))}. ${hasPrint(unit) ? "Fichas interactivas y para imprimir, con soluciones." : "Actividades interactivas gratis."}`;
    out.jsonld.push(lr({ name: `${unit.title} · ${subjName(s)} ${curso(c)}`, description: out.description,
      learningResourceType: "Unidad didáctica", teaches: unit.kw || unit.title,
      hasPart: unit.items.map((v) => ({ "@type": "LearningResource", name: v.title, url: absUrl(P([c, s, u, v.id])) })) }));
  } else if (extra === "ficha") {
    out.title = `${it.seo || it.title}: ficha para imprimir ${c}.º Primaria (con soluciones)`;
    out.description = `Ficha en A4 de ${subjName(s)} para ${curso(c)}: ${it.temas || it.title}. Para imprimir, con soluciones aparte. Gratis.`;
    out.jsonld.push(lr({ name: `${it.title} (ficha para imprimir)`, description: out.description,
      learningResourceType: "Ficha imprimible", teaches: it.temas || it.title, isPartOf: { "@type": "LearningResource", name: unit.title, url: absUrl(P([c, s, u])) } }));
  } else {
    out.title = `${it.seo || it.title} · Ficha interactiva ${c}.º Primaria | SCB Project`;
    out.description = `${it.temas ? it.temas + ". " : ""}Ficha interactiva de ${subjName(s)} para ${curso(c)}${it.ds ? " con retos, premios y niveles" : ""}. Gratis y sin anuncios.`;
    out.jsonld.push(lr({ name: it.title, description: out.description,
      learningResourceType: "Ficha interactiva", interactivityType: "active", teaches: it.temas || it.title,
      isPartOf: { "@type": "LearningResource", name: unit.title, url: absUrl(P([c, s, u])) } }));
  }
  out.jsonld.push({
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: crumbs.map((b, k) => ({ "@type": "ListItem", position: k + 1, name: b.name, item: absUrl(b.path) })),
  });
  return out;
}

/* Todas las rutas que tienen página propia (para generarlas y para el sitemap) */
function allRoutes() {
  const out = [{ portada: true }, { parts: [] }];
  visibleCourses().forEach((c) => {
    out.push({ parts: [c] });
    subjectsOf(c).forEach((s) => {
      out.push({ parts: [c, s] });
      unitsOf(c, s).forEach((u) => {
        out.push({ parts: [c, s, u.id] });
        if (hasPrint(u)) out.push({ parts: [c, s, u.id, "adultos"] });
        u.items.forEach((it) => {
          out.push({ parts: [c, s, u.id, it.id] });
          if (it.print) out.push({ parts: [c, s, u.id, it.id, "ficha"] });
        });
      });
    });
  });
  return out;
}

/* HTML de la vista de una ruta (sin progreso: se usa también al generar las páginas) */
function viewHTML(r) {
  if (r.portada) return viewHome();
  const [course, subject, unitId, itemId, extra] = r.parts;
  if (r.parts.length === 0) return viewHome();
  if (r.parts.length === 1) return viewCourse(course);
  if (r.parts.length === 2) return viewSubject(course, subject);
  if (r.parts.length === 3) return viewUnit(course, subject, unitId);
  if (itemId === "adultos") return viewAdults(course, subject, unitId);
  return viewItem(course, subject, unitId, itemId, extra === "ficha");
}

/* Modo de la pradera: portada (animada), calma (menús) o trabajo (dentro de una unidad) */
const modeOf = (r) => (!r ? "calma" : r.portada ? "portada" : r.parts.length >= 3 ? "trabajo" : "calma");

/* ---------- Enrutador ---------- */

let lastMode = null;
function syncMode(m) {
  const body = document.body;
  if (m === lastMode) return;
  const from = lastMode;
  lastMode = m;
  body.classList.remove("mode-portada", "mode-calma", "mode-trabajo");
  body.classList.add("mode-" + m);
  if (from === "portada") {
    body.classList.add("shell-enter");
    setTimeout(() => body.classList.remove("shell-enter"), 600);
  }
  if (window.Pradera) window.Pradera.setMode(m === "portada" ? "full" : m === "calma" ? "calm" : "off");
}

/* Dirección antigua con # → ruta interna (o null si no hay #/) */
function hashRoute() {
  const h = location.hash;
  if (!h.startsWith("#/")) return null;
  const p = h.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (isValid(p)) return p;
  const legacy = legacyRoute(p);
  return legacy && isValid(legacy) ? legacy : safeRoute(p);
}

function go(path, replace) {
  if (path !== location.pathname || location.hash) history[replace ? "replaceState" : "pushState"](null, "", path);
  render();
}

function render() {
  /* Enlaces antiguos (#/4/matematicas/4/s1) y los que usan las fichas para volver a la unidad */
  const old = hashRoute();
  if (old) { history.replaceState(null, "", pathOf(old)); }
  else if (location.hash === "#" && routeOfPath(location.pathname)?.portada) history.replaceState(null, "", "/");

  const r = routeOfPath(location.pathname);
  if (!r) {
    /* Páginas de información (quiénes somos, aviso legal…) o 404: su contenido ya viene en el HTML */
    syncMode("calma");
    return;
  }
  if (!r.portada && !isValid(r.parts)) {
    history.replaceState(null, "", pathOf(safeRoute(r.parts)));
    return render();
  }

  quiz = null;
  syncMode(modeOf(r));
  document.title = seoFor(r).title;
  if (r.portada) {
    window.scrollTo(0, 0);
    return;
  }

  const parts = r.parts;
  renderCrumbs(parts);
  view.innerHTML = viewHTML(r);
  const [course, subject, unitId, itemId, extra] = parts;
  if (parts.length >= 4 && itemId !== "adultos") {
    const unit = findUnit(course, subject, unitId);
    const it = findItem(unit, itemId);
    if (extra !== "ficha") markVisited(course, subject, unit, it);
    if (it.quiz) startQuiz(parts.join("/"), it.quiz, P([course, subject, unitId]));
    else fitFrame(document.querySelector(".activity-frame"));
  }

  window.scrollTo(0, 0);
  view.focus({ preventScroll: true });
}

function boot() {
  /* Navegación sin recargar: la pradera sigue viva y el progreso se repinta */
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !routeOfPath(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash && url.hash !== "#") return;
    e.preventDefault();
    go(url.pathname);
  });

  document.getElementById("btn-home").addEventListener("click", () => go(P([])));

  document.getElementById("btn-back").addEventListener("click", () => {
    const r = routeOfPath(location.pathname);
    const p = r && r.parts;
    /* Desde la lista de cursos (o una página de información) se vuelve a la pradera de la portada */
    if (!p || p.length === 0) return go("/");
    /* De una actividad se vuelve a la unidad; de la ficha impresa, a la zona de adultos */
    const parent = p.length === 5 ? [...p.slice(0, 3), "adultos"] : p.length === 4 ? p.slice(0, 3) : p.slice(0, -1);
    go(P(parent));
  });

  /* Altura automática de las actividades: la página avisa de su tamaño real */
  window.addEventListener("message", (e) => {
    const frame = document.querySelector(".activity-frame");
    if (!frame || e.source !== frame.contentWindow) return;
    if (!e.data || typeof e.data.scbHeight !== "number") return;
    frame.style.height = e.data.scbHeight + "px";
  });

  /* Al volver a la pestaña, se actualiza el progreso */
  window.addEventListener("pageshow", (e) => { if (e.persisted) render(); });

  window.addEventListener("popstate", render);
  window.addEventListener("hashchange", render);
  render();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { SITE, CATALOG, SUBJECTS, pathOf, routeOfPath, seoFor, allRoutes, viewHTML, crumbsHTML, modeOf, isValid, itemSlug, unitSlug };
} else if (HAS_DOM) {
  boot();
}
