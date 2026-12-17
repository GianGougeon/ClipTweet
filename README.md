# ClipTweet

Descargador de videos y GIFs de X (Twitter) hecho **solo con HTML, CSS y JavaScript**. Sin frameworks, sin build, sin backend.

Pegás el enlace de un post (o solo su ID), la app resuelve todas las calidades MP4 disponibles y las descarga directo desde la CDN de X (`video.twimg.com`) a tu dispositivo.

> Proyecto independiente sin afiliación con X Corp. Descargá solo contenido que tengas derecho a usar.

## Uso

No requiere instalación ni servidor:

1. Cloná o descargá el repo.
2. Abrí `index.html` en el navegador (doble clic). También podés servirlo con cualquier servidor estático, por ejemplo `npx serve .` o `python -m http.server`.

Luego:

1. Copiá el enlace del post desde X: `https://x.com/usuario/status/1234567890…`
2. Pegalo en el buscador y presioná **Obtener video**.
3. Elegí la calidad MP4 y tocá **Descargar**.

## Funciones

- Acepta enlaces de `x.com`, `twitter.com` (y `mobile.`, `m.`), `fxtwitter`, `vxtwitter`, `fixupx`, `fixvx`, `twittpr`, `nitter`, rutas `/status/<id>`, `/i/web/status/<id>`, `/video/1`, con parámetros (`?s=20`), o solo el ID numérico.
- Lista todas las variantes MP4 con resolución, badge de calidad (Mejor / Media / Baja / Única), bitrate y tamaño estimado.
- Descarga con barra de progreso y nombre de archivo propio (`cliptweet_<autor>_<id>_<WxH>.mp4`) mediante `fetch` → `Blob` → `<a download>`; si falla, abre el MP4 directo en una pestaña nueva.
- Botón para copiar el enlace directo del MP4.
- Vista previa con reproductor (`<dialog>` + `<video controls>`).
- GIFs (X los sirve como MP4) y videos de posts citados, con etiqueta.
- Búsquedas recientes en `localStorage`.
- Tema claro/oscuro (según sistema o manual) e idioma español/inglés.

## Cómo funciona

```
Navegador (ClipTweet)
   │  1. Parsea el enlace → ID del post
   │  2. GET https://api.fxtwitter.com/status/<id>      (CORS *)
   │     └─ fallback: https://api.vxtwitter.com/Twitter/status/<id>  (CORS *)
   │  3. Normaliza medios (video/gif) y variantes MP4 → render de tarjetas
   │  4. fetch https://video.twimg.com/...mp4  (la CDN repite el Origin → CORS permitido)
   │     └─ Blob → <a download="cliptweet_....mp4">
   ▼
Archivo MP4 en tu equipo
```

- **Resolución del tweet:** `fxtwitter` como fuente primaria y `vxtwitter` como fallback. Ambas son APIs públicas de terceros con CORS abierto; no se usa ningún backend propio.
- **Descarga:** la CDN de X (`video.twimg.com`) responde con `Access-Control-Allow-Origin` igual al `Origin` del pedido (incluido `null` para `file://`), así que la descarga vía `fetch` + `Blob` funciona incluso abriendo el HTML desde el disco.
- **Privacidad:** no hay servidor propio; la app no almacena videos ni datos. Solo se guardan preferencias (tema, idioma) y búsquedas recientes en el `localStorage` del navegador.

El detalle completo de la ingeniería inversa del sitio de referencia (flujo `POST /download`, token `gql`, CORS, evidencias) está en [`INFORME_REA.md`](INFORME_REA.md).

## Estructura

```
.
├── index.html        # Estructura de la página
├── styles.css        # Estilos (temas claro/oscuro, responsive)
├── app.js            # Lógica: parseo, fuentes, render, descarga, i18n
├── INFORME_REA.md    # Informe de ingeniería inversa
├── README.md
├── .gitignore        # Excluye notas internas, SO/editores, logs y .env
└── .gitattributes    # Normaliza finales de línea (LF)
```

## Limitaciones

- Depende de APIs públicas de terceros (`api.fxtwitter.com`, `api.vxtwitter.com`); si cambian o no están disponibles, la búsqueda falla.
- Posts borrados, de cuentas privadas o restringidos por edad no son accesibles.
- Los enlaces cortos `t.co` no se pueden resolver desde el navegador por CORS: hay que pegar el enlace completo del post.
- Los videos se descargan en memoria (Blob); para archivos muy grandes conviene usar el botón de copiar enlace directo.
- Algunos tweets muy antiguos pueden no tener todas sus variantes disponibles.

## Stack

HTML5, CSS3 (variables, grid/flex, `backdrop-filter`, `prefers-color-scheme`) y JavaScript vanilla (ES2020+, `fetch`, `AbortController`, `Blob`, `<dialog>`). Sin dependencias externas.

## Licencia

Sin licencia definida. Si vas a publicar el repo, agregá la que prefieras (por ejemplo MIT).
