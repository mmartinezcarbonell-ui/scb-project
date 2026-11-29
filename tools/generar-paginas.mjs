#!/usr/bin/env node
/* ==========================================================
   Genera una página HTML por cada dirección de SCB Project
   (curso, asignatura, unidad, ficha…), con su título, descripción,
   imagen para compartir (WhatsApp) y datos para Google, más
   sitemap.xml, robots.txt y 404.html.

   Uso (desde la carpeta del proyecto):   node tools/generar-paginas.mjs

   Hay que volver a ejecutarlo cada vez que se toque plantilla.html,
   el catálogo de app.js o los textos de la carpeta contenido/.
   ========================================================== */
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const app = require(join(ROOT, "app.js"));
const { SITE, allRoutes, seoFor, pathOf, viewHTML, crumbsHTML, modeOf } = app;

const OG_IMAGE = { url: SITE + "/img/og-scbproject.jpg", width: 1200, height: 630, alt: "SCB Project: fichas de Primaria gratis sobre una pradera manchega" };
const plantilla = readFileSync(join(ROOT, "plantilla.html"), "utf8");
const attr = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const jsonld = (o) => JSON.stringify(o).replace(/</g, "\\u003c");

function head({ title, description, path, jsonld: data = [], noindex = false }) {
  const url = SITE + path;
  return [
    `  <title>${attr(title)}</title>`,
    `  <meta name="description" content="${attr(description)}" />`,
    noindex ? `  <meta name="robots" content="noindex" />` : `  <link rel="canonical" href="${url}" />`,
    `  <meta property="og:type" content="website" />`,
    `  <meta property="og:site_name" content="SCB Project" />`,
    `  <meta property="og:locale" content="es_ES" />`,
    `  <meta property="og:title" content="${attr(title.replace(/ \| SCB Project$/, ""))}" />`,
    `  <meta property="og:description" content="${attr(description)}" />`,
    `  <meta property="og:url" content="${url}" />`,
    `  <meta property="og:image" content="${OG_IMAGE.url}" />`,
    `  <meta property="og:image:width" content="${OG_IMAGE.width}" />`,
    `  <meta property="og:image:height" content="${OG_IMAGE.height}" />`,
    `  <meta property="og:image:alt" content="${attr(OG_IMAGE.alt)}" />`,
    `  <meta name="twitter:card" content="summary_large_image" />`,
    ...data.map((d) => `  <script type="application/ld+json">${jsonld(d)}</script>`),
  ].join("\n");
}

function page({ seo, bodyClass, crumbs, view }) {
  return plantilla
    .replace("{{HEAD}}", () => head(seo))
    .replace("{{BODY_CLASS}}", bodyClass)
    .replace("{{CRUMBS}}", () => crumbs)
    .replace("{{VIEW}}", () => view);
}

function write(path, html) {
  const file = path === "/" ? join(ROOT, "index.html") : join(ROOT, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

/* Se borran las carpetas generadas antes (por si cambió alguna dirección) */
const GENERADAS = ["cursos", "quienes-somos", "aviso-legal", "privacidad"];
for (const d of readdirSync(ROOT)) if (/^\d+-primaria$/.test(d) || GENERADAS.includes(d)) rmSync(join(ROOT, d), { recursive: true, force: true });

const sitemap = [];
const today = new Date().toISOString().slice(0, 10);

/* 1. Páginas de la aplicación */
for (const r of allRoutes()) {
  const seo = seoFor(r);
  const html = page({
    seo,
    bodyClass: "mode-" + modeOf(r),
    crumbs: r.portada ? "" : crumbsHTML(r.parts),
    view: viewHTML(r),
  });
  write(seo.path, html);
  const depth = r.portada ? 0 : r.parts.length;
  sitemap.push({ loc: SITE + seo.path, priority: [1, 0.8, 0.8, 0.7, 0.6][Math.min(depth, 4)] });
}

/* 2. Páginas de información (contenido/*.html) */
const INFO = ["quienes-somos", "aviso-legal", "privacidad"];
for (const slug of INFO) {
  const src = readFileSync(join(ROOT, "contenido", slug + ".html"), "utf8");
  const meta = JSON.parse(/<!--meta([\s\S]*?)-->/.exec(src)[1]);
  const body = src.replace(/<!--meta[\s\S]*?-->\s*/, "");
  const path = `/${slug}/`;
  const crumbs = `<a href="/cursos/">🏠 Inicio</a><span class="sep" aria-hidden="true">›</span><span aria-current="page">${meta.crumb}</span>`;
  const data = [{
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [{ "@type": "ListItem", position: 1, name: "Inicio", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: meta.crumb, item: SITE + path }],
  }];
  if (slug === "quienes-somos") data.unshift({ "@context": "https://schema.org", "@type": "AboutPage", name: meta.title, url: SITE + path, inLanguage: "es", description: meta.description });
  write(path, page({ seo: { title: meta.title, description: meta.description, path, jsonld: data }, bodyClass: "mode-calma", crumbs, view: body }));
  sitemap.push({ loc: SITE + path, priority: slug === "quienes-somos" ? 0.5 : 0.2 });
}

/* 3. Página de error 404 (la usan GitHub Pages, Netlify y Cloudflare Pages) */
writeFileSync(join(ROOT, "404.html"), page({
  seo: { title: "Página no encontrada | SCB Project", description: "Esta página no existe.", path: "/404.html", noindex: true },
  bodyClass: "mode-calma",
  crumbs: `<a href="/cursos/">🏠 Inicio</a>`,
  view: `<article class="info-page"><h1 class="title">¡Vaya! Esta página no existe</h1>
    <p class="lead">Puede que la dirección haya cambiado. Busca la ficha desde el principio:</p>
    <p class="info-cta"><a class="btn-go" href="/cursos/">Ver las fichas por cursos</a></p></article>`,
}));

/* 4. sitemap.xml y robots.txt */
writeFileSync(join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  sitemap.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`).join("\n") +
  `\n</urlset>\n`);
writeFileSync(join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`✔ ${sitemap.length} páginas generadas · sitemap.xml · robots.txt · 404.html`);
