"use strict";

/* ==========================================================
   SCB Project · Prototipo
   Navegación: #/ → #/curso → #/curso/asignatura → #/curso/asignatura/unidad
   ========================================================== */

const COURSES = ["4", "5", "6"];
const COURSE_ICONS = ["🌱", "🌿", "🌳"];

const SUBJECTS = {
  science: { name: "Science", icon: "🔬" },
  lengua: { name: "Lengua", icon: "📖" },
  matematicas: { name: "Matemáticas", icon: "➗" },
  ingles: { name: "Inglés", icon: "🌍" },
};

/* Unidades de 5º Science (títulos corregidos de erratas) */
const UNITS = {
  "5/science": [
    { id: 0, title: "What is STEAM?" },
    { id: 1, title: "Human nutrition" },
    { id: 2, title: "Human interaction and reproduction" },
    { id: 3, title: "Energy" },
    { id: 4, title: "Spain in the Middle Ages" },
    { id: 5, title: "Early Modern Spain" },
    { id: 6, title: "Design and technology" },
    { id: 7, title: "Population" },
    { id: 8, title: "Spain and Europe" },
    { id: 9, title: "The economy" },
  ],

  /* Lengua castellana 6º: cada unidad se divide en temas */
  "6/lengua": [
    {
      id: 1,
      topics: [
        { type: "vocabulario", label: "Vocabulario", detail: "Derivación y composición", icon: "📚" },
        { type: "ortografia", label: "Ortografía", detail: "Principios de acentuación", icon: "✏️" },
        { type: "gramatica", label: "Gramática", detail: "El sintagma nominal", icon: "🔤" },
      ],
    },
    {
      id: 2,
      topics: [
        { type: "ortografia", label: "Ortografía", detail: "Acentuación de diptongos e hiatos", icon: "✏️" },
        { type: "gramatica", label: "Gramática", detail: "Demostrativos y posesivos", icon: "🔤" },
      ],
    },
    {
      id: 3,
      topics: [
        { type: "vocabulario", label: "Vocabulario", detail: "Formación de palabras con sufijos", icon: "📚" },
        { type: "ortografia", label: "Ortografía", detail: "Acentuación de monosílabos", icon: "✏️" },
        { type: "gramatica", label: "Gramática", detail: "Numerales e indefinidos", icon: "🔤" },
      ],
    },
    {
      id: 4,
      topics: [
        { type: "ortografia", label: "Ortografía", detail: "Acentuación de interrogativos y exclamativos", icon: "✏️" },
        { type: "gramatica", label: "Gramática", detail: "Los pronombres personales", icon: "🔤" },
      ],
    },
  ],

  /* Matemáticas 4º: cada unidad se divide en fichas por sesión (papel e interactiva) */
  "4/matematicas": [
    {
      id: 4,
      topics: [
        { type: "s1-papel", label: "Ficha para imprimir", detail: "Sesión 1 · Los ángulos y sus tipos", icon: "🖨️" },
        { type: "s1-web", label: "Ficha interactiva", detail: "Sesión 1 · Los ángulos y sus tipos", icon: "🐉" },
        { type: "s2-papel", label: "Ficha para imprimir", detail: "Sesión 2 · Los polígonos", icon: "🖨️" },
        { type: "s2-web", label: "Ficha interactiva", detail: "Sesión 2 · Los polígonos", icon: "🐉" },
        { type: "s3-papel", label: "Ficha para imprimir", detail: "Sesión 3 · El perímetro", icon: "🖨️" },
        { type: "s3-web", label: "Ficha interactiva", detail: "Sesión 3 · El perímetro", icon: "🐉" },
        { type: "s4-papel", label: "Ficha para imprimir", detail: "Sesión 4 · Área con un cuadrado unidad", icon: "🖨️" },
        { type: "s4-web", label: "Ficha interactiva", detail: "Sesión 4 · Área con un cuadrado unidad", icon: "🐉" },
        { type: "s5-papel", label: "Ficha para imprimir", detail: "Sesión 5 · Clasificación de triángulos", icon: "🖨️" },
        { type: "s5-web", label: "Ficha interactiva", detail: "Sesión 5 · Clasificación de triángulos", icon: "🐉" },
        { type: "s6-papel", label: "Ficha para imprimir", detail: "Sesión 6 · Cuadriláteros y paralelogramos", icon: "🖨️" },
        { type: "s6-web", label: "Ficha interactiva", detail: "Sesión 6 · Cuadriláteros y paralelogramos", icon: "🐉" },
      ],
    },
  ],

  /* Matemáticas 6º: cada unidad se divide en fichas por sesión (papel e interactiva) */
  "6/matematicas": [
    {
      id: 4,
      topics: [
        { type: "s1-papel", label: "Ficha para imprimir", detail: "Sesión 1 · Unidades de medida de ángulos", icon: "🖨️" },
        { type: "s1-web", label: "Ficha interactiva", detail: "Sesión 1 · Unidades de medida de ángulos", icon: "🐉" },
        { type: "s2-papel", label: "Ficha para imprimir", detail: "Sesión 2 · Unidades de medida de ángulos (II)", icon: "🖨️" },
        { type: "s2-web", label: "Ficha interactiva", detail: "Sesión 2 · Unidades de medida de ángulos (II)", icon: "🐉" },
        { type: "s3-papel", label: "Ficha para imprimir", detail: "Sesión 3 · Tipos de ángulos", icon: "🖨️" },
        { type: "s3-web", label: "Ficha interactiva", detail: "Sesión 3 · Tipos de ángulos", icon: "🐉" },
        { type: "s4-papel", label: "Ficha para imprimir", detail: "Sesión 4 · Suma de ángulos", icon: "🖨️" },
        { type: "s4-web", label: "Ficha interactiva", detail: "Sesión 4 · Suma de ángulos", icon: "🐉" },
        { type: "s5-papel", label: "Ficha para imprimir", detail: "Sesión 5 · Resta de ángulos", icon: "🖨️" },
        { type: "s5-web", label: "Ficha interactiva", detail: "Sesión 5 · Resta de ángulos", icon: "🐉" },
        { type: "s6-papel", label: "Ficha para imprimir", detail: "Sesión 6 · Giros", icon: "🖨️" },
        { type: "s6-web", label: "Ficha interactiva", detail: "Sesión 6 · Giros", icon: "🐉" },
        { type: "s7-papel", label: "Ficha para imprimir", detail: "Sesión 7 · Simetrías y traslaciones", icon: "🖨️" },
        { type: "s7-web", label: "Ficha interactiva", detail: "Sesión 7 · Simetrías y traslaciones", icon: "🐉" },
        { type: "s8-papel", label: "Ficha para imprimir", detail: "Sesión 8 · Semejanzas y repaso final", icon: "🖨️" },
        { type: "s8-web", label: "Ficha interactiva", detail: "Sesión 8 · Semejanzas y repaso final", icon: "🐉" },
      ],
    },
  ],
};

/* Actividades. Pueden ser un cuestionario (questions) o una página propia (page).
   Las de Lengua 6º apuntan a la misma página: cubre demostrativos/posesivos (U2)
   y numerales/indefinidos (U3). */
const ACTIVITIES = {
  "6/lengua/2-gramatica": {
    title: "Unidad 2 · Demostrativos y posesivos",
    page: "actividades/demostrativos-posesivos-numerales-6p.html",
  },
  "6/lengua/3-gramatica": {
    title: "Unidad 3 · Numerales e indefinidos",
    page: "actividades/demostrativos-posesivos-numerales-6p.html",
  },

  "4/matematicas/4-s1-papel": {
    title: "Unidad 4 · Sesión 1 · Ficha para imprimir",
    page: "actividades/matematicas_4_u4_01_angulos_imprimible.html",
  },
  "4/matematicas/4-s1-web": {
    title: "Unidad 4 · Sesión 1 · Los ángulos y sus tipos",
    page: "actividades/matematicas_4_u4_01_angulos.html",
  },
  "4/matematicas/4-s2-papel": {
    title: "Unidad 4 · Sesión 2 · Ficha para imprimir",
    page: "actividades/matematicas_4_u4_02_poligonos_imprimible.html",
  },
  "4/matematicas/4-s2-web": {
    title: "Unidad 4 · Sesión 2 · Los polígonos",
    page: "actividades/matematicas_4_u4_02_poligonos.html",
  },
  "4/matematicas/4-s3-papel": {
    title: "Unidad 4 · Sesión 3 · Ficha para imprimir",
    page: "actividades/matematicas_4_u4_03_perimetro_imprimible.html",
  },
  "4/matematicas/4-s3-web": {
    title: "Unidad 4 · Sesión 3 · El perímetro",
    page: "actividades/matematicas_4_u4_03_perimetro.html",
  },
  "4/matematicas/4-s4-papel": {
    title: "Unidad 4 · Sesión 4 · Ficha para imprimir",
    page: "actividades/matematicas_4_u4_04_area_cuadrado_unidad_imprimible.html",
  },
  "4/matematicas/4-s4-web": {
    title: "Unidad 4 · Sesión 4 · Área con un cuadrado unidad",
    page: "actividades/matematicas_4_u4_04_area_cuadrado_unidad.html",
  },
  "4/matematicas/4-s5-papel": {
    title: "Unidad 4 · Sesión 5 · Ficha para imprimir",
    page: "actividades/matematicas_4_u4_05_triangulos_imprimible.html",
  },
  "4/matematicas/4-s5-web": {
    title: "Unidad 4 · Sesión 5 · Clasificación de triángulos",
    page: "actividades/matematicas_4_u4_05_triangulos.html",
  },
  "4/matematicas/4-s6-papel": {
    title: "Unidad 4 · Sesión 6 · Ficha para imprimir",
    page: "actividades/matematicas_4_u4_06_cuadrilateros_paralelogramos_imprimible.html",
  },
  "4/matematicas/4-s6-web": {
    title: "Unidad 4 · Sesión 6 · Cuadriláteros y paralelogramos",
    page: "actividades/matematicas_4_u4_06_cuadrilateros_paralelogramos.html",
  },

  "6/matematicas/4-s1-papel": {
    title: "Unidad 4 · Sesión 1 · Ficha para imprimir",
    page: "actividades/matematicas_6_u4_01_ficha_imprimible.html",
  },
  "6/matematicas/4-s1-web": {
    title: "Unidad 4 · Sesión 1 · Unidades de medida de ángulos",
    page: "actividades/matematicas_6_u4_01_unidades_medida_angulos.html",
  },
  "6/matematicas/4-s2-papel": {
    title: "Unidad 4 · Sesión 2 · Ficha para imprimir",
    page: "actividades/matematicas_6_u4_02_unidades_medida_angulos_2_imprimible.html",
  },
  "6/matematicas/4-s2-web": {
    title: "Unidad 4 · Sesión 2 · Unidades de medida de ángulos (II)",
    page: "actividades/matematicas_6_u4_02_unidades_medida_angulos_2.html",
  },
  "6/matematicas/4-s3-papel": {
    title: "Unidad 4 · Sesión 3 · Ficha para imprimir",
    page: "actividades/matematicas_6_u4_03_tipos_de_angulos_imprimible.html",
  },
  "6/matematicas/4-s3-web": {
    title: "Unidad 4 · Sesión 3 · Tipos de ángulos",
    page: "actividades/matematicas_6_u4_03_tipos_de_angulos.html",
  },
  "6/matematicas/4-s4-papel": {
    title: "Unidad 4 · Sesión 4 · Ficha para imprimir",
    page: "actividades/matematicas_6_u4_04_suma_de_angulos_imprimible.html",
  },
  "6/matematicas/4-s4-web": {
    title: "Unidad 4 · Sesión 4 · Suma de ángulos",
    page: "actividades/matematicas_6_u4_04_suma_de_angulos.html",
  },
  "6/matematicas/4-s5-papel": {
    title: "Unidad 4 · Sesión 5 · Ficha para imprimir",
    page: "actividades/matematicas_6_u4_05_resta_de_angulos_imprimible.html",
  },
  "6/matematicas/4-s5-web": {
    title: "Unidad 4 · Sesión 5 · Resta de ángulos",
    page: "actividades/matematicas_6_u4_05_resta_de_angulos.html",
  },
  "6/matematicas/4-s6-papel": {
    title: "Unidad 4 · Sesión 6 · Ficha para imprimir",
    page: "actividades/matematicas_6_u4_06_giros_imprimible.html",
  },
  "6/matematicas/4-s6-web": {
    title: "Unidad 4 · Sesión 6 · Giros",
    page: "actividades/matematicas_6_u4_06_giros.html",
  },
  "6/matematicas/4-s7-papel": {
    title: "Unidad 4 · Sesión 7 · Ficha para imprimir",
    page: "actividades/matematicas_6_u4_07_simetrias_y_traslaciones_imprimible.html",
  },
  "6/matematicas/4-s7-web": {
    title: "Unidad 4 · Sesión 7 · Simetrías y traslaciones",
    page: "actividades/matematicas_6_u4_07_simetrias_y_traslaciones.html",
  },
  "6/matematicas/4-s8-papel": {
    title: "Unidad 4 · Sesión 8 · Ficha para imprimir",
    page: "actividades/matematicas_6_u4_08_semejanzas_y_repaso_imprimible.html",
  },
  "6/matematicas/4-s8-web": {
    title: "Unidad 4 · Sesión 8 · Semejanzas y repaso final",
    page: "actividades/matematicas_6_u4_08_semejanzas_y_repaso.html",
  },

  "5/science/1": {
    title: "Unit 1 · Human nutrition",
    questions: [
      {
        q: "Which nutrient gives your body most of its energy?",
        options: ["Carbohydrates", "Vitamins", "Water", "Fibre"],
        answer: 0,
      },
      {
        q: "Which food group is best for strong bones and teeth?",
        options: ["Dairy products", "Sweets", "Fizzy drinks", "Crisps"],
        answer: 0,
      },
      {
        q: "Which of these is the healthiest snack?",
        options: ["Crisps", "Fruit", "Sweets", "Fizzy drink"],
        answer: 1,
      },
    ],
  },
};

/* Unidades con varias páginas de actividades (cada archivo está en actividades/).
   Ruta de la unidad: #/5/science/2 · Ruta de cada página: #/5/science/2/01 */
const UNIT_PAGES = {
  "5/science/2": [
    { file: "sciences_5_u2_01_how_do_you_interact_with_the_world_around_you.html", title: "How do you interact with the world around you?" },
    { file: "sciences_5_u2_02_which_systems_make_up_the_locomotor_system.html", title: "Which systems make up the locomotor system?" },
    { file: "sciences_5_u2_03_what_are_the_stages_in_human_reproduction.html", title: "What are the stages in human reproduction?" },
    { file: "sciences_5_u2_04_what_changes_happen_during_puberty_and_adolescence.html", title: "What changes happen during puberty and adolescence?" },
    { file: "sciences_5_u2_05_what_are_healthy_habits.html", title: "What are healthy habits?" },
  ],
};

/* ---------- Utilidades ---------- */

const pad2 = (n) => String(n).padStart(2, "0");

const view = document.getElementById("view");
const crumbs = document.getElementById("crumbs");

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function getParts() {
  const raw = location.hash.replace(/^#\/?/, "");
  return raw ? raw.split("/").filter(Boolean) : [];
}

function isValid(p) {
  if (p.length === 0) return true;
  if (!COURSES.includes(p[0])) return false;
  if (p.length === 1) return true;
  if (!has(SUBJECTS, p[1])) return false;
  if (p.length === 2) return true;
  if (p.length === 3) return has(ACTIVITIES, p.join("/")) || has(UNIT_PAGES, p.join("/"));
  if (p.length === 4) {
    const key = p.slice(0, 3).join("/");
    const n = Number(p[3]);
    return has(UNIT_PAGES, key) && /^\d{2}$/.test(p[3]) && n >= 1 && n <= UNIT_PAGES[key].length;
  }
  return false;
}

/* Ruta válida más cercana, para redirigir sin bucles */
function safeRoute(p) {
  const out = [];
  if (COURSES.includes(p[0])) {
    out.push(p[0]);
    if (has(SUBJECTS, p[1])) out.push(p[1]);
  }
  return out;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

/* ---------- Mejor resultado (guardado en el navegador) ---------- */

function saveBest(key, score, total) {
  const storageKey = `scb:best:${key}`;
  let prev = null;
  try {
    prev = JSON.parse(localStorage.getItem(storageKey));
  } catch (e) {
    prev = null;
  }
  const better = !prev || score / total > prev.score / prev.total;
  const best = better ? { score, total } : prev;
  try {
    localStorage.setItem(storageKey, JSON.stringify(best));
  } catch (e) {
    /* almacenamiento no disponible: se ignora */
  }
  return best;
}

/* ---------- Migas de pan ---------- */

function renderCrumbs(p) {
  const items = [{ label: "🏠 Inicio", href: "#/" }];
  if (p[0]) items.push({ label: `${p[0]}º`, href: `#/${p[0]}` });
  if (p[1]) {
    const s = SUBJECTS[p[1]];
    items.push({ label: `${s.icon} ${s.name}`, href: `#/${p[0]}/${p[1]}` });
  }
  if (p[2]) {
    const label = /^\d+-/.test(p[2]) ? `Unidad ${p[2].split("-")[0]}` : `Unit ${p[2]}`;
    items.push({ label, href: "" });
  }
  if (p[3]) items.push({ label: `Actividad ${Number(p[3])}`, href: "" });

  crumbs.innerHTML = items
    .map((it, i) =>
      i === items.length - 1
        ? `<span aria-current="page">${esc(it.label)}</span>`
        : `<a href="${it.href}">${esc(it.label)}</a>`
    )
    .join('<span class="sep" aria-hidden="true">›</span>');
}

/* ---------- Vistas ---------- */

function viewHome() {
  return `
    <h1 class="title">¿En qué curso estás?</h1>
    <div class="grid courses">
      ${COURSES.map((c, n) => `
        <a class="card course" href="#/${c}">
          <span class="icon big" aria-hidden="true">${COURSE_ICONS[n]}</span>
          <span class="label">${c}º</span>
          <span class="sub">de Primaria</span>
        </a>`).join("")}
    </div>`;
}

function viewCourse(course) {
  return `
    <h1 class="title">${course}º de Primaria</h1>
    <p class="lead">Elige una asignatura</p>
    <div class="grid subjects">
      ${Object.entries(SUBJECTS).map(([id, s]) => `
        <a class="card subject s-${id}" href="#/${course}/${id}">
          <span class="icon" aria-hidden="true">${s.icon}</span>
          <span class="label">${s.name}</span>
        </a>`).join("")}
    </div>`;
}

function viewSubject(course, subject) {
  const s = SUBJECTS[subject];
  const key = `${course}/${subject}`;
  const units = UNITS[key];

  /* Unidades con temas (p. ej. Lengua 6º): un bloque por unidad */
  if (units && units[0].topics) {
    return `
    <h1 class="title">${s.icon} ${s.name} · ${course}º</h1>
    <p class="lead">Elige una unidad y después un tema</p>
    ${units.map((u) => viewUnitBlock(key, subject, u)).join("")}`;
  }

  let body;
  if (!units) {
    body = `
      <div class="empty">
        <p>Todavía no hay actividades aquí. ¡Pronto!</p>
        <a class="btn-link" href="#/${course}">Volver a las asignaturas</a>
      </div>`;
  } else {
    body = `
      <div class="grid units">
        ${units.map((u) => {
          const actKey = `${key}/${u.id}`;
          const available = has(ACTIVITIES, actKey) || has(UNIT_PAGES, actKey);
          return available
            ? `<a class="card unit s-${subject}" href="#/${actKey}">
                 <span class="unit-num">Unit ${u.id}</span>
                 <span class="label">${esc(u.title)}</span>
                 <span class="badge">Jugar ▶</span>
               </a>`
            : `<div class="card unit s-${subject} disabled" aria-disabled="true">
                 <span class="unit-num">Unit ${u.id}</span>
                 <span class="label">${esc(u.title)}</span>
                 <span class="badge">Próximamente</span>
               </div>`;
        }).join("")}
      </div>`;
  }

  return `
    <h1 class="title">${s.icon} ${s.name} · ${course}º</h1>
    <p class="lead">Elige una unidad</p>
    ${body}`;
}

function viewUnitBlock(key, subject, u) {
  return `
    <section class="unit-block" aria-labelledby="unit-${u.id}">
      <h2 class="unit-title" id="unit-${u.id}">Unidad ${u.id}</h2>
      <div class="grid topics">
        ${u.topics.map((t) => {
          const actKey = `${key}/${u.id}-${t.type}`;
          const available = has(ACTIVITIES, actKey);
          const cls = `card unit topic s-${subject}${available ? "" : " disabled"}`;
          const inner = `
            <span class="icon" aria-hidden="true">${t.icon}</span>
            <span class="label">${esc(t.label)}</span>
            <span class="sub">${esc(t.detail)}</span>
            <span class="badge">${available ? "Jugar ▶" : "Próximamente"}</span>`;
          return available
            ? `<a class="${cls}" href="#/${actKey}">${inner}</a>`
            : `<div class="${cls}" aria-disabled="true">${inner}</div>`;
        }).join("")}
      </div>
    </section>`;
}

function viewActivity(course, subject, unit) {
  const act = ACTIVITIES[`${course}/${subject}/${unit}`];
  if (act.page) {
    return `
    <div class="activity s-${subject}">
      <h1 class="title">${esc(act.title)}</h1>
      <iframe class="activity-frame" src="${esc(act.page)}" title="${esc(act.title)}" scrolling="no"></iframe>
    </div>`;
  }
  return `
    <div class="activity s-${subject}">
      <h1 class="title">${esc(act.title)}</h1>
      <div id="quiz" class="quiz"></div>
    </div>`;
}

/* ---------- Actividad: preguntas de una en una ---------- */

let quiz = null;

function startQuiz(key) {
  quiz = { key, act: ACTIVITIES[key], i: 0, score: 0, answered: false };
  drawQuiz();
}

function drawQuiz() {
  const box = document.getElementById("quiz");
  if (!box || !quiz) return;

  const total = quiz.act.questions.length;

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
          <a class="btn-link" href="#/${key.split("/").slice(0, 2).join("/")}">Volver a las unidades</a>
        </div>
      </div>`;
    document.getElementById("btn-retry").addEventListener("click", () => startQuiz(key));
    document.getElementById("q-text").focus();
    return;
  }

  const q = quiz.act.questions[quiz.i];
  box.innerHTML = `
    <p class="progress">Pregunta ${quiz.i + 1} de ${total}</p>
    <div class="progressbar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${quiz.i}">
      <span style="width:${(quiz.i / total) * 100}%"></span>
    </div>
    <h2 class="question" id="q-text" tabindex="-1">${esc(q.q)}</h2>
    <button type="button" class="btn-audio" id="btn-audio">🔊 Escuchar</button>
    <div class="options" role="group" aria-labelledby="q-text">
      ${q.options.map((o, idx) => `
        <button type="button" class="option" data-idx="${idx}">${esc(o)}</button>`).join("")}
    </div>
    <p class="feedback" id="feedback" aria-live="polite"></p>
    <button type="button" class="btn-primary" id="btn-next" hidden>Siguiente ➡️</button>`;

  box.querySelectorAll(".option").forEach((b) =>
    b.addEventListener("click", () => choose(Number(b.dataset.idx)))
  );
  document.getElementById("btn-next").addEventListener("click", next);
  document.getElementById("btn-audio").addEventListener("click", () =>
    speak(`${q.q} ${q.options.join(". ")}`)
  );
}

function choose(idx) {
  if (!quiz || quiz.answered) return;
  quiz.answered = true;

  const q = quiz.act.questions[quiz.i];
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

function next() {
  quiz.i++;
  quiz.answered = false;
  drawQuiz();
}

/* Lista de páginas de una unidad (p. ej. Science 5º · Unit 2) */
function viewUnitPages(key) {
  const [course, subject, unit] = key.split("/");
  const s = SUBJECTS[subject];
  const info = (UNITS[`${course}/${subject}`] || []).find((u) => String(u.id) === unit);
  const pages = UNIT_PAGES[key];
  return `
    <h1 class="title">${s.icon} Unit ${unit}${info ? " · " + esc(info.title) : ""}</h1>
    <p class="lead">${pages.length} actividades · elige una para empezar</p>
    <div class="grid pages">
      ${pages.map((p, i) => `
        <a class="card unit s-${subject}" href="#/${key}/${pad2(i + 1)}">
          <span class="unit-num">Actividad ${i + 1}</span>
          <span class="label">${esc(p.title)}</span>
          <span class="badge">Jugar ▶</span>
        </a>`).join("")}
    </div>`;
}

/* Barra para pasar de una actividad a otra (se muestra arriba y abajo) */
function pagerHtml(key, idx, total) {
  const prev = idx > 1
    ? `<a class="btn-link" href="#/${key}/${pad2(idx - 1)}">← Anterior</a>`
    : `<span class="btn-link disabled" aria-disabled="true">← Anterior</span>`;
  const next = idx < total
    ? `<a class="btn-primary" href="#/${key}/${pad2(idx + 1)}">Siguiente →</a>`
    : `<a class="btn-link" href="#/${key}">Volver a la unidad</a>`;
  const dots = Array.from({ length: total }, (_, i) => {
    const n = i + 1;
    const current = n === idx ? ' aria-current="page"' : "";
    return `<a class="page-link" href="#/${key}/${pad2(n)}"${current} aria-label="Actividad ${n}">${n}</a>`;
  }).join("");
  return `<nav class="pager" aria-label="Navegar entre actividades">${prev}<div class="pager-pages">${dots}</div>${next}</nav>`;
}

/* Una página de actividad dentro de la unidad */
function viewUnitPage(key, idx) {
  const [, subject] = key.split("/");
  const pages = UNIT_PAGES[key];
  const page = pages[idx - 1];
  const pager = pagerHtml(key, idx, pages.length);
  return `
    <div class="activity s-${subject}">
      <p class="lead">Actividad ${idx} de ${pages.length}</p>
      ${pager}
      <iframe class="activity-frame" src="${encodeURI("actividades/" + page.file)}" title="${esc(page.title)}" scrolling="no"></iframe>
      ${pager}
    </div>`;
}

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

/* ---------- Enrutador ---------- */

function render() {
  const parts = getParts();

  if (!isValid(parts)) {
    location.hash = "#/" + safeRoute(parts).join("/");
    return;
  }

  quiz = null;
  renderCrumbs(parts);

  const [course, subject, unit] = parts;
  const key = parts.join("/");
  if (parts.length === 0) view.innerHTML = viewHome();
  else if (parts.length === 1) view.innerHTML = viewCourse(course);
  else if (parts.length === 2) view.innerHTML = viewSubject(course, subject);
  else if (parts.length === 3 && has(ACTIVITIES, key)) view.innerHTML = viewActivity(course, subject, unit);
  else if (parts.length === 3) view.innerHTML = viewUnitPages(key);
  else view.innerHTML = viewUnitPage(parts.slice(0, 3).join("/"), Number(parts[3]));

  if (parts.length === 3 && has(ACTIVITIES, key) && ACTIVITIES[key].questions) {
    startQuiz(key);
  }
  if (parts.length === 4) fitFrame(document.querySelector(".activity-frame"));

  document.title = parts.length
    ? `SCB Project · ${parts.join(" · ")}`
    : "SCB Project";

  window.scrollTo(0, 0);
  view.focus({ preventScroll: true });
}

document.getElementById("btn-home").addEventListener("click", () => {
  location.hash = "#/";
});

document.getElementById("btn-back").addEventListener("click", () => {
  const parent = getParts().slice(0, -1);
  location.hash = "#/" + parent.join("/");
});

/* Altura automática de las actividades externas: la página avisa de su tamaño real */
window.addEventListener("message", (e) => {
  const frame = document.querySelector(".activity-frame");
  if (!frame || e.source !== frame.contentWindow) return;
  if (!e.data || typeof e.data.scbHeight !== "number") return;
  frame.style.height = e.data.scbHeight + "px";
});

window.addEventListener("hashchange", render);
render();
