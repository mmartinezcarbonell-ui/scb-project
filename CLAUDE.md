# SCB Project — notas para trabajar en el repositorio

Web estática (sin servidor) publicada en https://scbproject.org. Fichas de Primaria gratis y sin anuncios.

## Cómo está montada

- `app.js` — catálogo (`CATALOG`: curso/asignatura → unidades → fichas), vistas, direcciones (URL) y
  títulos/descripciones/datos para Google (`seoFor`). También se carga desde Node para generar las páginas.
- `plantilla.html` — esqueleto de todas las páginas (pradera, cabecera, pie). **Edita esto, no `index.html`.**
- `pradera.css` / `pradera.js` — la «Pradera Viva» de fondo. `styles.css` — estilos de la aplicación.
- `contenido/*.html` — textos de Quiénes somos, Aviso legal y Privacidad (con un bloque `<!--meta {...} -->`).
- `actividades/` — fichas interactivas e imprimibles (HTML autónomos). Usan `/fonts/nunito.css`.
- `fonts/` — Nunito alojada aquí (no se usa Google Fonts, por privacidad).

## Páginas generadas (no editar a mano)

`index.html`, `cursos/`, `N-primaria/…`, `quienes-somos/`, `aviso-legal/`, `privacidad/`, `404.html`,
`sitemap.xml` y `robots.txt` se generan con:

```
node tools/generar-paginas.mjs
```

Hay que ejecutarlo (y subir el resultado) **cada vez** que se toque `app.js` (sobre todo el catálogo),
`plantilla.html` o `contenido/`.

## Añadir una ficha o una unidad

1. Copia los HTML a `actividades/`.
2. Añádela al `CATALOG` de `app.js`. Cada unidad necesita `slug` (dirección, p. ej. `"angulos"`) y `kw`
   (lo que buscan las familias, p. ej. `"ángulos, giros y simetrías"`). La dirección de cada ficha sale
   de su título; si el título es genérico, añade `seo: "…"` para un título de Google más claro.
3. `node tools/generar-paginas.mjs` y sube todo.

No cambies `id`, `store` ni `ds`: con ellos se guarda el progreso de los niños en el navegador.
Cambiar un `slug` o un título cambia la dirección pública (los enlaces antiguos dejarían de funcionar).

## Direcciones

`/6-primaria/matematicas/angulos/tipos-de-angulos/` (ficha interactiva), `…/ficha/` (para imprimir),
`/6-primaria/matematicas/angulos/adultos/` (zona de adultos). Los enlaces antiguos con `#/6/matematicas/4/s3`
se convierten solos en la nueva dirección (las fichas siguen usando `MENU_HASH` para volver a la unidad).
