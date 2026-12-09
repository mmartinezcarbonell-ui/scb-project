"use strict";

/* ==========================================================
   SCB Project
   Navegación: Inicio → Curso → Asignatura (unidades) → Unidad (actividades)
     #/                         cursos
     #/4                        asignaturas del curso
     #/4/matematicas            unidades de la asignatura
     #/4/matematicas/4          unidad: actividades para el alumno
     #/4/matematicas/4/adultos  unidad: zona de adultos (fichas y soluciones)
     #/4/matematicas/4/s3       una actividad
     #/4/matematicas/4/s3/ficha la ficha para imprimir de esa actividad
   Solo se muestran los cursos, asignaturas y unidades que tienen actividades.
   ========================================================== */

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
    {
      id: "5",
      title: "La división",
      store: "scbUnidad_mates4_u5",
      items: [
        ses(1, "División exacta y división entera", "Dividendo, divisor, cociente y resto · Exacta y entera · Problemas de reparto",
          "matematicas-4-primaria-u5-01-division-exacta-y-entera-interactiva.html", "matematicas-4-primaria-u5-01-division-exacta-y-entera-imprimible.html", "dragonSpheres_mates4_u5_s1"),
        ses(2, "Prueba de la división", "Resto menor que el divisor · Divisor × cociente + resto = dividendo",
          "matematicas-4-primaria-u5-02-prueba-de-la-division-interactiva.html", "matematicas-4-primaria-u5-02-prueba-de-la-division-imprimible.html", "dragonSpheres_mates4_u5_s2"),
        ses(3, "Divisiones con ceros en el cociente", "Cuándo escribir el 0 · Cifras del cociente · Busca el error",
          "matematicas-4-primaria-u5-03-divisiones-con-ceros-en-el-cociente-interactiva.html", "matematicas-4-primaria-u5-03-divisiones-con-ceros-en-el-cociente-imprimible.html", "dragonSpheres_mates4_u5_s3"),
        ses(4, "Problemas de varias operaciones", "Datos que faltan · Floristería · Brochetas",
          "matematicas-4-primaria-u5-04-problemas-de-varias-operaciones-interactiva.html", "matematicas-4-primaria-u5-04-problemas-de-varias-operaciones-imprimible.html", "dragonSpheres_mates4_u5_s4"),
        ses(5, "Laboratorio: extraer información de enunciados", "Datos que sobran · Tabla de los libros del plan de lectura",
          "matematicas-4-primaria-u5-05-extraer-informacion-de-enunciados-interactiva.html", "matematicas-4-primaria-u5-05-extraer-informacion-de-enunciados-imprimible.html", "dragonSpheres_mates4_u5_s5"),
        ses(6, "Coordenadas de puntos en una cuadrícula", "Leer y escribir coordenadas · Representar puntos · Rutas y distancias",
          "matematicas-4-primaria-u5-06-coordenadas-de-puntos-en-una-cuadricula-interactiva.html", "matematicas-4-primaria-u5-06-coordenadas-de-puntos-en-una-cuadricula-imprimible.html", "dragonSpheres_mates4_u5_s6"),
        ses(7, "Repaso de la unidad", "Términos · Prueba · Ceros · Problemas · Coordenadas",
          "matematicas-4-primaria-u5-07-repaso-la-division-interactiva.html", "matematicas-4-primaria-u5-07-repaso-la-division-imprimible.html", "dragonSpheres_mates4_u5_s7"),
      ],
    },
  ],

  "5/science": [
    {
      id: "1",
      title: "Human nutrition",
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
      items: [
        { id: "1", title: "How do you interact with the world around you?", web: "sciences_5_u2_01_how_do_you_interact_with_the_world_around_you.html" },
        { id: "2", title: "Which systems make up the locomotor system?", web: "sciences_5_u2_02_which_systems_make_up_the_locomotor_system.html" },
        { id: "3", title: "What are the stages in human reproduction?", web: "sciences_5_u2_03_what_are_the_stages_in_human_reproduction.html" },
        { id: "4", title: "What changes happen during puberty and adolescence?", web: "sciences_5_u2_04_what_changes_happen_during_puberty_and_adolescence.html" },
        { id: "5", title: "What are healthy habits?", web: "sciences_5_u2_05_what_are_healthy_habits.html" },
      ],
    },
    {
      id: "3",
      title: "Energy",
      store: "scbUnidad_sciences5_u3",
      items: [
        ses(1, "Forms of energy", "Kinetic and potential · Electrical · Chemical · Sound · Thermal · Radiant · Nuclear",
          "science-5-primaria-u3-01-forms-of-energy-interactiva.html", "science-5-primaria-u3-01-forms-of-energy-imprimible.html", "dragonSpheres_sciences5_u3_s1"),
        ses(2, "Energy transformations", "Law of conservation · Chemical energy and calories · Electrical appliances · Radiant energy",
          "science-5-primaria-u3-02-energy-transformations-interactiva.html", "science-5-primaria-u3-02-energy-transformations-imprimible.html", "dragonSpheres_sciences5_u3_s2"),
        ses(3, "Non-renewable resources", "Fossil fuels · Petroleum, natural gas and coal · Uranium and nuclear energy",
          "science-5-primaria-u3-03-non-renewable-resources-interactiva.html", "science-5-primaria-u3-03-non-renewable-resources-imprimible.html", "dragonSpheres_sciences5_u3_s3"),
        ses(4, "Negative effects of fossil fuels", "Greenhouse effect · Climate crisis · Acid rain · Ocean acidification",
          "science-5-primaria-u3-04-negative-effects-of-fossil-fuels-interactiva.html", "science-5-primaria-u3-04-negative-effects-of-fossil-fuels-imprimible.html", "dragonSpheres_sciences5_u3_s4"),
        ses(5, "Renewable energy", "Hydroelectric · Solar · Wind · Biofuels · Tidal and geothermal",
          "science-5-primaria-u3-05-renewable-energy-interactiva.html", "science-5-primaria-u3-05-renewable-energy-imprimible.html", "dragonSpheres_sciences5_u3_s5"),
        ses(6, "Electrical energy", "Sources of electricity in Spain · Conductors and insulators · Transformations",
          "science-5-primaria-u3-06-electrical-energy-interactiva.html", "science-5-primaria-u3-06-electrical-energy-imprimible.html", "dragonSpheres_sciences5_u3_s6"),
        ses(7, "Electric circuits", "Simple, series and parallel circuits · Symbols · Safety rules",
          "science-5-primaria-u3-07-electric-circuits-interactiva.html", "science-5-primaria-u3-07-electric-circuits-imprimible.html", "dragonSpheres_sciences5_u3_s7"),
        ses(8, "Robots", "What robots do · Parts of a robot · Advantages and disadvantages",
          "science-5-primaria-u3-08-robots-interactiva.html", "science-5-primaria-u3-08-robots-imprimible.html", "dragonSpheres_sciences5_u3_s8"),
        ses(9, "Unit review", "Forms and transformations · Energy resources · Electricity and circuits · Robots",
          "science-5-primaria-u3-09-unit-review-interactiva.html", "science-5-primaria-u3-09-unit-review-imprimible.html", "dragonSpheres_sciences5_u3_s9"),
      ],
    },
  ],

  "6/science": [
    {
      id: "1",
      title: "Geografía física y política de Europa",
      store: "scbUnidad_sciences6_u1",
      items: [
        { id: "mapa", title: "Mapa físico de Europa", temas: "Mares y océanos · Ríos · Penínsulas · Montañas · Llanuras",
          web: "sciences_6_u1_01_mapa_fisico_de_europa.html", ds: "dragonSpheres_sciences6_u1_s1" },
        { id: "capitales", title: "Capitales de Europa", temas: "¿Cuál es la capital de…? · ¿De qué país es capital…?",
          web: "sciences_6_u1_02_capitales_de_europa.html", ds: "dragonSpheres_sciences6_u1_s2" },
      ],
    },
    {
      id: "2",
      title: "The geology of planet Earth",
      store: "scbUnidad_sciences6_u2",
      items: [
        ses(1, "The Earth's spheres", "Atmosphere · Hydrosphere · Geosphere · Biosphere · Greek words",
          "science-6-primaria-u2-01-earths-spheres-interactiva.html", "science-6-primaria-u2-01-earths-spheres-imprimible.html", "dragonSpheres_sciences6_u2_s1"),
        ses(2, "The Earth's layers", "Crust · Mantle · Outer and inner core · Comparatives",
          "science-6-primaria-u2-02-earths-layers-interactiva.html", "science-6-primaria-u2-02-earths-layers-imprimible.html", "dragonSpheres_sciences6_u2_s2"),
        ses(3, "Tectonic plates and mountains", "Tectonic plates · Towards, away, past · Himalayas and Andes",
          "science-6-primaria-u2-03-tectonic-plates-mountains-interactiva.html", "science-6-primaria-u2-03-tectonic-plates-mountains-imprimible.html", "dragonSpheres_sciences6_u2_s3"),
        ses(4, "Volcanoes", "Parts of a volcano · Active, dormant, extinct · Where they form",
          "science-6-primaria-u2-04-volcanoes-interactiva.html", "science-6-primaria-u2-04-volcanoes-imprimible.html", "dragonSpheres_sciences6_u2_s4"),
        ses(5, "Earthquakes and their effects", "Causes · Richter Scale · Constructive and destructive effects",
          "science-6-primaria-u2-05-earthquakes-interactiva.html", "science-6-primaria-u2-05-earthquakes-imprimible.html", "dragonSpheres_sciences6_u2_s5"),
        ses(6, "Minerals and the Mohs scale", "Characteristics · Mohs scale · Streak, lustre, transparency",
          "science-6-primaria-u2-06-minerals-interactiva.html", "science-6-primaria-u2-06-minerals-imprimible.html", "dragonSpheres_sciences6_u2_s6"),
        ses(7, "Rocks and the rock cycle", "Igneous, sedimentary, metamorphic · Rock cycle · Fossils",
          "science-6-primaria-u2-07-rocks-rock-cycle-interactiva.html", "science-6-primaria-u2-07-rocks-rock-cycle-imprimible.html", "dragonSpheres_sciences6_u2_s7"),
        ses(8, "Unit review", "Spheres, layers, plates, volcanoes, earthquakes, minerals and rocks",
          "science-6-primaria-u2-08-unit-review-interactiva.html", "science-6-primaria-u2-08-unit-review-imprimible.html", "dragonSpheres_sciences6_u2_s8"),
      ],
    },
  ],

  "6/lengua": [
    {
      id: "2",
      title: "Demostrativos y posesivos",
      store: "scbUnidad_lengua6_u2",
      items: [
        { id: "gramatica", title: "Gramática: demostrativos y posesivos", temas: "Cercanía, distancia media y lejanía · Posesivos determinantes y complementos",
          web: "lengua_6_u2_01_demostrativos_posesivos.html", ds: "dragonSpheres_lengua6_u2_s1" },
      ],
    },
    {
      id: "3",
      title: "Numerales e indefinidos",
      store: "scbUnidad_lengua6_u3",
      items: [
        { id: "gramatica", title: "Gramática: numerales e indefinidos", temas: "Cardinales y ordinales · Indefinidos · Repaso de demostrativos y posesivos",
          web: "lengua_6_u3_01_numerales_indefinidos.html", ds: "dragonSpheres_lengua6_u3_s1" },
      ],
    },
    {
      id: "4",
      title: "Pronombres personales y acentuación de interrogativos y exclamativos",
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
        ses(5, "Repaso de la unidad", "Pronombres personales y tildes de interrogativos y exclamativos",
          "lengua_6_u4_05_repaso.html", "lengua_6_u4_05_repaso_imprimible.html", "dragonSpheres_lengua6_u4_s5"),
      ],
    },
  ],

  "6/matematicas": [
    {
      id: "4",
      title: "Ángulos, giros, simetrías y semejanzas",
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
    {
      id: "5",
      title: "Fracciones. Operaciones",
      store: "scbUnidad_mates6_u5",
      items: [
        ses(1, "Fracciones equivalentes", "Productos cruzados · Amplificación · Simplificación",
          "matematicas-6-primaria-u5-01-fracciones-equivalentes-interactiva.html", "matematicas-6-primaria-u5-01-fracciones-equivalentes-imprimible.html", "dragonSpheres_mates6_u5_s1"),
        ses(2, "La fracción irreducible", "Máximo común divisor · Simplificar hasta la irreducible",
          "matematicas-6-primaria-u5-02-fraccion-irreducible-interactiva.html", "matematicas-6-primaria-u5-02-fraccion-irreducible-imprimible.html", "dragonSpheres_mates6_u5_s2"),
        ses(3, "Los números mixtos", "Fracciones propias e impropias · Número mixto ↔ fracción",
          "matematicas-6-primaria-u5-03-numeros-mixtos-interactiva.html", "matematicas-6-primaria-u5-03-numeros-mixtos-imprimible.html", "dragonSpheres_mates6_u5_s3"),
        ses(4, "Reducción a común denominador", "m.c.m. · Método del m.c.m. · Productos cruzados",
          "matematicas-6-primaria-u5-04-reduccion-comun-denominador-interactiva.html", "matematicas-6-primaria-u5-04-reduccion-comun-denominador-imprimible.html", "dragonSpheres_mates6_u5_s4"),
        ses(5, "Comparación de fracciones", "Igual numerador o denominador · Común denominador · Ordenar",
          "matematicas-6-primaria-u5-05-comparacion-de-fracciones-interactiva.html", "matematicas-6-primaria-u5-05-comparacion-de-fracciones-imprimible.html", "dragonSpheres_mates6_u5_s5"),
        ses(6, "Suma y resta de fracciones", "Igual y distinto denominador · Con naturales y números mixtos",
          "matematicas-6-primaria-u5-06-suma-y-resta-de-fracciones-interactiva.html", "matematicas-6-primaria-u5-06-suma-y-resta-de-fracciones-imprimible.html", "dragonSpheres_mates6_u5_s6"),
        ses(7, "Operaciones combinadas y problemas", "Paréntesis · Lista de la compra · Problemas con fracciones",
          "matematicas-6-primaria-u5-07-operaciones-combinadas-problemas-fracciones-interactiva.html", "matematicas-6-primaria-u5-07-operaciones-combinadas-problemas-fracciones-imprimible.html", "dragonSpheres_mates6_u5_s7"),
        ses(8, "Multiplicación de fracciones", "Fracción de una fracción · Natural por fracción · Combinadas",
          "matematicas-6-primaria-u5-08-multiplicacion-de-fracciones-interactiva.html", "matematicas-6-primaria-u5-08-multiplicacion-de-fracciones-imprimible.html", "dragonSpheres_mates6_u5_s8"),
        ses(9, "División de fracciones", "En cruz · Fracción inversa · Mixtos y combinadas",
          "matematicas-6-primaria-u5-09-division-de-fracciones-interactiva.html", "matematicas-6-primaria-u5-09-division-de-fracciones-imprimible.html", "dragonSpheres_mates6_u5_s9"),
        ses(10, "Problemas y gráficos de sectores", "¿Qué operación? · Fracción de lo que queda · Gráficos de sectores",
          "matematicas-6-primaria-u5-10-problemas-fracciones-graficos-sectores-interactiva.html", "matematicas-6-primaria-u5-10-problemas-fracciones-graficos-sectores-imprimible.html", "dragonSpheres_mates6_u5_s10"),
        ses(11, "Repaso de la unidad", "Todo lo aprendido · Combate final",
          "matematicas-6-primaria-u5-11-repaso-fracciones-interactiva.html", "matematicas-6-primaria-u5-11-repaso-fracciones-imprimible.html", "dragonSpheres_mates6_u5_s11"),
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

const view = document.getElementById("view");
const crumbs = document.getElementById("crumbs");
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

function getParts() {
  const raw = location.hash.replace(/^#\/?/, "");
  return raw ? raw.split("/").filter(Boolean) : [];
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

function renderCrumbs(p) {
  const items = [{ label: "🏠 Inicio", href: "#/" }];
  if (p[0]) items.push({ label: `${p[0]}º`, href: `#/${p[0]}` });
  if (p[1]) items.push({ label: `${SUBJECTS[p[1]].icon} ${SUBJECTS[p[1]].name}`, href: `#/${p[0]}/${p[1]}` });
  if (p[2]) items.push({ label: `${p[1] === "science" ? "Unit" : "Unidad"} ${p[2]}`, href: `#/${p.slice(0, 3).join("/")}` });
  if (p[3]) {
    const unit = findUnit(p[0], p[1], p[2]);
    if (p[3] === "adultos") items.push({ label: "Zona de adultos", href: "" });
    else {
      const i = unit.items.findIndex((it) => it.id === p[3]);
      items.push({ label: itemLabel(unit, unit.items[i], i), href: p[4] ? `#/${p.slice(0, 4).join("/")}` : "" });
    }
  }
  if (p[4]) items.push({ label: "Ficha para imprimir", href: "" });

  crumbs.innerHTML = items
    .map((it, i) => (i === items.length - 1 || !it.href
      ? `<span aria-current="page">${esc(it.label)}</span>`
      : `<a href="${it.href}">${esc(it.label)}</a>`))
    .join('<span class="sep" aria-hidden="true">›</span>');
}

/* ---------- Vistas ---------- */

function viewHome() {
  return `
    <h1 class="title">¿En qué curso estás?</h1>
    <div class="grid courses">
      ${visibleCourses().map((c) => `
        <a class="card course" href="#/${c}">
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
        <a class="card subject s-${id}" href="#/${course}/${id}">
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
    <a class="continue" href="#/${route(course, subject, unit.id, it.id)}">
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
        <a class="unit-card s-${subject}" href="#/${course}/${subject}/${u.id}">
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
  const base = `#/${course}/${subject}/${unit.id}`;
  const tabs = hasPrint(unit)
    ? `<nav class="tabs-seg" aria-label="Vista de la unidad">
         <a href="${base}"${tab === "alumno" ? ' aria-current="page"' : ""}>Para el alumno</a>
         <a href="${base}/adultos"${tab === "adultos" ? ' aria-current="page"' : ""}>Zona de adultos</a>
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
          <a class="btn-go s-${subject}" href="#/${route(course, subject, unit.id, it.id)}">${ICON.play}<span>${st.action}</span><span class="sr-only">: ${esc(it.title)}</span></a>
        </li>`;
      }).join("")}
    </ol>
    ${hasPrint(unit) ? '<p class="muted">Las fichas para imprimir y sus soluciones están en la pestaña «Zona de adultos».</p>' : ""}`;
}

/* Enlace a la página que imprime varias fichas juntas */
const printAll = (files, modo) => `imprimir.html?modo=${modo}&f=${files.map(encodeURIComponent).join(",")}`;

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
          <span role="cell"><a class="at-link" href="#/${route(course, subject, unit.id, it.id)}/ficha">${ICON.print}Abrir ficha</a></span>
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
  const base = `#/${course}/${subject}/${unit.id}`;
  const label = itemLabel(unit, it, i);
  const backHref = ficha ? `${base}/adultos` : base;
  const backTxt = ficha ? "Zona de adultos" : `${subject === "science" ? "Unit" : "Unidad"} ${unit.id}`;
  const prev = unit.items[i - 1], next = unit.items[i + 1];
  const nav = ficha ? "" : `
    <nav class="item-nav" aria-label="Otras actividades de la unidad">
      ${prev ? `<a class="btn-outline" href="#/${route(course, subject, unit.id, prev.id)}">${ICON.back}${esc(itemLabel(unit, prev, i - 1))}</a>` : "<span></span>"}
      ${next ? `<a class="btn-go s-${subject}" href="#/${route(course, subject, unit.id, next.id)}"><span>${esc(itemLabel(unit, next, i + 1))}</span>${ICON.next}</a>` : `<a class="btn-outline" href="${base}">Volver a la unidad</a>`}
    </nav>`;
  const body = it.quiz
    ? '<div id="quiz" class="quiz"></div>'
    : `<iframe class="activity-frame" src="${encodeURI("actividades/" + (ficha ? it.print : it.web))}" title="${esc(it.title)}" scrolling="no"></iframe>`;
  return `
    <div class="activity s-${subject}">
      <div class="item-head">
        <a class="back-link" href="${backHref}">${ICON.back}${esc(backTxt)}</a>
        <div class="eyebrow s-${subject}">${esc(label)}${ficha ? " · Ficha para imprimir" : ""}</div>
        <h1 class="title">${esc(it.title)}</h1>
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

/* ---------- Enrutador ---------- */

function render() {
  let parts = getParts();

  if (!isValid(parts)) {
    const legacy = legacyRoute(parts);
    location.replace("#/" + (legacy && isValid(legacy) ? legacy : safeRoute(parts)).join("/"));
    return;
  }

  quiz = null;
  renderCrumbs(parts);

  const [course, subject, unitId, itemId, extra] = parts;
  if (parts.length === 0) view.innerHTML = viewHome();
  else if (parts.length === 1) view.innerHTML = viewCourse(course);
  else if (parts.length === 2) view.innerHTML = viewSubject(course, subject);
  else if (parts.length === 3) view.innerHTML = viewUnit(course, subject, unitId);
  else if (itemId === "adultos") view.innerHTML = viewAdults(course, subject, unitId);
  else {
    const unit = findUnit(course, subject, unitId);
    const it = findItem(unit, itemId);
    view.innerHTML = viewItem(course, subject, unitId, itemId, extra === "ficha");
    if (extra !== "ficha") markVisited(course, subject, unit, it);
    if (it.quiz) startQuiz(parts.join("/"), it.quiz, `#/${course}/${subject}/${unitId}`);
    else fitFrame(document.querySelector(".activity-frame"));
  }

  const names = parts.length ? [parts[0] + "º", ...(parts[1] ? [SUBJECTS[parts[1]].name] : []), ...parts.slice(2)] : [];
  document.title = names.length ? `SCB Project · ${names.join(" · ")}` : "SCB Project";

  window.scrollTo(0, 0);
  view.focus({ preventScroll: true });
}

document.getElementById("btn-home").addEventListener("click", () => {
  location.hash = "#/";
});

document.getElementById("btn-back").addEventListener("click", () => {
  const p = getParts();
  /* Desde la lista de cursos se vuelve a la pradera de la portada */
  if (p.length === 0) {
    location.hash = "#";
    return;
  }
  /* De una actividad se vuelve a la unidad; de la ficha impresa, a la zona de adultos */
  const parent = p.length === 5 ? [...p.slice(0, 3), "adultos"] : p.length === 4 ? p.slice(0, 3) : p.slice(0, -1);
  location.hash = "#/" + parent.join("/");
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

window.addEventListener("hashchange", render);
render();
