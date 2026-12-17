# Informe de ingeniería inversa (REA) — twittervideodownloader.com

> Fecha: 2026-12-17 · Alcance: entender cómo el sitio resuelve y entrega los videos, y construir una implementación nueva solo con HTML, CSS y JS.

## 1. Resumen ejecutivo

- El sitio original es una app **Django** detrás de **Cloudflare**. No descarga ni aloja videos: un formulario hace `POST /download`, el servidor consulta datos de X (Twitter) y devuelve HTML con **enlaces directos a los MP4 de `video.twimg.com`** (la CDN de X).
- La descarga final es un simple `<a href="https://video.twimg.com/...mp4" download>` hacia la CDN de X.
- El JavaScript propio del sitio (`/static/app/js/script.js`, 624 bytes) solo hace tres cosas: botón *Pegar* (portapapeles), botón *limpiar*, y al enviar el formulario setea la cookie `cloudflares=<timestamp>` y llama a `form.submit()`.
- El campo oculto `gql` es un token **Fernet** generado en cada render; el servidor lo **ignora** (el POST funciona sin `gql` o con `gql` basura). La cookie `cloudflares` tampoco es obligatoria. Lo único que se validó fue el token CSRF de Django + rate limit de Cloudflare.
- Para una versión **100 % cliente (HTML + CSS + JS)** se reemplazó la resolución server-side por APIs públicas con CORS habilitado (`api.fxtwitter.com` primaria, `api.vxtwitter.com` fallback) y la descarga se hace con `fetch()` → `Blob` → `<a download>` (la CDN de X permite CORS desde cualquier origen, incluido `file://`), con fallback a enlace directo.

## 2. Flujo observado del sitio original

```
Navegador                         twittervideodownloader.com (Django)        video.twimg.com (CDN X)
    |  GET /  (-> /en/)                        |
    |----------------------------------------->|
    |  HTML: form action="/download" method=post
    |        csrfmiddlewaretoken, tweet, gql   |
    |  script.js: on submit -> cookie cloudflares=ts; form.submit()
    |  POST /download (form-urlencoded)        |
    |----------------------------------------->|  resuelve tweet -> variantes MP4
    |  HTML resultado con <a href="https://video.twimg.com/...mp4" download>
    |<-----------------------------------------|
    |  GET https://video.twimg.com/...mp4?tag=12 (click en el botón)
    |-------------------------------------------------------------------------->|
    |  video/mp4 (Accept-Ranges: bytes, ACAO repite Origin)                     |
    |<--------------------------------------------------------------------------|
```

### 2.1 Formulario de entrada (`GET /`)

```html
<form id="myForm" action="/download" method="post">
  <input type="hidden" name="csrfmiddlewaretoken" value="...">
  <input type="url" id="tweetURL" name="tweet" required>
  <input type="hidden" name="gql" value="gAAAAABrI_hHWC91...">
  <button id="pasteBtn">Paste</button>
  <button id="clearBtn">x</button>
  <button id="submitBtn" type="submit">Download</button>
</form>
```

### 2.2 `script.js` (624 bytes, desminificado)

```js
window.addEventListener("load", t => {
  const n = document.getElementById("pasteBtn"); if (n) n.addEventListener("click", i);
  const e = document.getElementById("clearBtn"); if (e) e.addEventListener("click", a);
  var o = document.getElementById("myForm"); if (o) o.addEventListener("submit", c);
});
function c() {
  document.cookie = "cloudflares=" + (+new Date / 1e3).toString();
  this.submit();
  event.preventDefault();
}
function i() {
  navigator.permissions.query({ name: "clipboard-write" }).then(t => {
    if (t.state === "granted" || t.state === "prompt") {
      navigator.clipboard.readText().then(t => { n.value = t; });
    }
  });
}
function a() { n.value = ""; }
var n = document.getElementById("tweetURL");
```

### 2.3 Análisis del token `gql`

- Base64url decodificado: byte 0 = `0x80` (versión **Fernet**), bytes 1–8 = timestamp big-endian (`1797519431` = `2026-12-17T14:57:11Z`, igual al momento del GET), 16 bytes de IV, 32 bytes de ciphertext (2 bloques AES), 32 bytes de HMAC. Total 89 bytes.
- Pruebas contra el servidor: `POST /download` **sin `gql`** → 200 OK; **con `gql` basura** → 200 OK. Es un remanente/ruido, no participa de la descarga.

### 2.4 Respuestas de `POST /download` (form-urlencoded)

| Caso | Resultado |
|---|---|
| Tweet con video (`twitter.com/pdxdylan/status/1540398733669666818`) | `200` HTML 40 KB, título "Download Twitter Video", `<h1>1 videos found in the Tweet</h1>` |
| Mismo tweet vía `x.com/...?s=20` | `200` OK |
| Sin campo `gql` / `gql` basura | `200` OK |
| Sin cookie `cloudflares` | `200` OK |
| URL de otro dominio (`example.com/.../status/123`) | `302` (sin cuerpo) |
| Tweet sin video (`twitter.com/jack/status/20`) | `302` (sin cuerpo) |
| Sin `csrfmiddlewaretoken` (tras varias pruebas) | `429` Cloudflare Error 1015 (rate limit) |

### 2.5 HTML de resultado (extracto real)

```html
<h1 class="display-6 fs-3">1 videos found in the Tweet</h1>
<!-- [{'thumbnail': 'https://pbs.twimg.com/ext_tw_video_thumb/1540396699037929472/pu/img/l187Z6B9AHHxUKPV.jpg',
       'link_dict': {'388x270: mp4': 'https://video.twimg.com/ext_tw_video/.../388x270/buVUqGE6r46sT3XI.mp4?tag=12',
                     '518x360: mp4': 'https://video.twimg.com/.../518x360/qvXQE1K-jjEXh8mB.mp4?tag=12',
                     '762x528: mp4': 'https://video.twimg.com/.../762x528/YxbXbT3X7vq4LWfC.mp4?tag=12'},
       'highest_resolution': '762x528: mp4'}] -->
<img src="https://pbs.twimg.com/ext_tw_video_thumb/...jpg">
<a href="https://video.twimg.com/ext_tw_video/.../762x528/YxbXbT3X7vq4LWfC.mp4?tag=12"
   target="_blank" class="btn fw-bold tw-btn btn-sm" id="trackLink" data-filename="762x528: mp4" download>
  Download 762x528: mp4
</a>
```

El servidor devuelve un `link_dict` con todas las variantes MP4 y marca la de mayor resolución. No hay proxy ni firma propia: los links apuntan directo a `video.twimg.com`.

### 2.6 Cabeceras de la CDN de X (`video.twimg.com`)

```
HTTP/1.1 200 OK
Content-Length: 229533
content-type: video/mp4
cache-control: max-age=604800, must-revalidate
Accept-Ranges: bytes
access-control-allow-origin: http://localhost:8000   (repite el Origin recibido)
```

- Con `Origin: null` (caso `file://`) responde `access-control-allow-origin: null`.
- Soporta `Range` (`206 Partial Content`).

## 3. APIs utilizables desde el navegador (CORS verificado)

| Fuente | Endpoint | CORS | Datos que aporta | Veredicto |
|---|---|---|---|---|
| fxtwitter | `https://api.fxtwitter.com/status/<id>` | `Access-Control-Allow-Origin: *` | `tweet.media.all[]` (type video/gif/photo, thumbnail_url, width, height, duration en segundos, `formats[]` con m3u8 + MP4 con bitrate/codec/container/url), autor, texto, fecha, `tweet.quote` con su media | **Primaria** |
| vxtwitter | `https://api.vxtwitter.com/Twitter/status/<id>` | `Access-Control-Allow-Origin: *` | `media_extended[]` (url del mejor MP4, thumbnail_url, type video/gif/image, size, duration_millis), texto, autor, fecha | **Fallback** |
| Syndication | `https://cdn.syndication.twimg.com/tweet-result?id=<id>&token=<x>&lang=en` | Solo `https://platform.twitter.com` | `mediaDetails[].video_info.variants[]` | Descartada (CORS) |

Comportamiento de error observado:
- fxtwitter: tweet inexistente → HTTP 404 `{"code":404,"message":"NOT_FOUND"}`; tweet de solo texto → HTTP 200 sin campo `media`; GIF → `type: "gif"`, un único MP4 (`video.twimg.com/tweet_video/...mp4`, bitrate 0, duration 0); tweet que cita otro con video → `media.all` vacío y `quote.media.all` con el video; tweet mixto → `photo` + `gif`.
- vxtwitter: tweet inexistente → HTML con HTTP 200 (hay que validar `JSON.parse` y la forma del objeto).

## 4. Implementación nueva (solo HTML, CSS y JS)

### 4.1 Archivos

| Archivo | Rol |
|---|---|
| `index.html` | Estructura semántica: hero, formulario, sección de resultados, pasos, FAQ, diálogo de vista previa. Sin frameworks ni CDN. |
| `styles.css` | Diseño propio (tema claro/oscuro con variables CSS, fondo de orbes, tarjetas glass, responsive, animaciones, `prefers-reduced-motion`). |
| `app.js` | Parseo del enlace, consulta a las fuentes con fallback, normalización, render, descarga con progreso, vista previa, portapapeles, recientes, i18n ES/EN, tema. |

### 4.2 Flujo de la app nueva

1. **Parsear enlace**: acepta `x.com`, `twitter.com` (y `www.`, `mobile.`, `m.`), `fxtwitter`, `vxtwitter`, `fixupx`, `fixvx`, `twittpr`, `nitter`; rutas `/status/<id>`, `/statuses/<id>`, `/i/web/status/<id>`, `/video/1`, `?s=20`, o solo el ID numérico.
2. **Resolver**: `fxtwitter` (timeout 12 s). Si 404 → "no encontrado". Si no hay medios o falla la red → prueba `vxtwitter`. Si ambas fallan sin medios → "sin videos".
3. **Normalizar** a `{ meta, items[] }`; cada ítem: `type`, `thumbnail`, `durationMs`, `variants[]` (solo MP4 de `video.twimg.com`, deduplicados, ordenados por bitrate/resolución). Se incluyen videos del post citado con etiqueta.
4. **Renderizar** una tarjeta por medio: miniatura, tipo (VIDEO/GIF), duración, autor, texto, y una fila por calidad con resolución, badge (Mejor/Media/Baja/Única), bitrate y tamaño estimado (`bitrate × duración / 8`).
5. **Descargar**: `fetch(url)` con `Content-Length` para barra de progreso → `Blob` → `URL.createObjectURL` → `<a download="cliptweet_<autor>_<id>_<WxH>.mp4">`. Si falla, abre el MP4 directo en una pestaña nueva. Botón extra para copiar el enlace directo.
6. **Extras**: vista previa con `<dialog>` + `<video controls>`, búsquedas recientes en `localStorage`, tema claro/oscuro persistente, idioma ES/EN.

### 4.3 Correspondencia con el original

| Original (server-side) | Nueva versión (client-side) |
|---|---|
| `GET /` renderiza form + CSRF + `gql` | Página estática; no hace falta CSRF |
| `POST /download` resuelve el tweet | `fetch` a `api.fxtwitter.com` / `api.vxtwitter.com` |
| HTML con tarjetas y links `video.twimg.com` | Render propio de tarjetas y variantes MP4 |
| `<a href="video.twimg.com/..." download>` | `fetch` → `Blob` → `<a download>` con progreso y nombre de archivo | 
| Sin vista previa | `<dialog>` con reproductor |
| Solo inglés | ES/EN |

## 5. Verificación realizada (navegador integrado, origen `oc-preview://`)

| Escenario | Resultado |
|---|---|
| Video `twitter.com/pdxdylan/status/1540398733669666818?s=20` | 1 tarjeta, 3 calidades (762×528 ~3.5 MB, 518×360 ~1.4 MB, 388×270 ~0.4 MB) |
| Descarga de la mejor calidad | Archivo `cliptweet_pdxdylan_1540398733669666818_762x528.mp4`, `video/mp4`, **229 533 bytes** (idéntico al `Content-Length` de la CDN); barra al 100 %, toast "¡Listo! Descarga iniciada" |
| GIF `twitter.com/pdxdylan/status/2017012886430769609` | 2 tarjetas: GIF propio 600×342 (única calidad) + video del post citado (NintendoAmerica, 3 calidades) |
| Post citado con video `twitter.com/pdxdylan/status/1674561759422578690` | 1 tarjeta con nota "Video del post citado de @TeazuAllStars", 3 calidades |
| Solo ID numérico `1540398733669666818` | Funciona |
| Tweet sin video `twitter.com/jack/status/20` | Mensaje "Ese post no tiene videos ni GIFs…" y resultados limpios |
| Enlace inválido / dominio ajeno / vacío | Mensaje "Ese enlace no parece ser de un post de X/Twitter…" |
| Tweet inexistente | Mensaje "No encontramos ese post…" |
| Fallback vxtwitter (bloqueando fxtwitter en `window.fetch`) | 1 tarjeta con el MP4 de mejor calidad de vxtwitter |
| Tweet vertical de NASA `2104593672624886205` | 3 variantes verticales (608×1080 ~10 MB, 480×852, 320×568); descarga de 320×568 capturada con 1 830 588 bytes (== `Content-Length`). La de ~10 MB completó el fetch→Blob en la app ("¡Guardado!"), aunque el capturador del navegador de escritorio no pudo almacenar archivos >5 MiB (`failed`, 0 bytes): limitación del harness, no del flujo |
| Vista previa | `<dialog>` abierto, video 762×528 cargado y reproduciendo; al cerrar se libera el `src` |
| Idioma y tema | Toggle ES/EN re-renderiza textos y resultados; tema claro/oscuro cambia variables y `theme-color` |
| Consola | Sin errores en carga inicial ni durante los flujos |

Corrección detectada durante las pruebas: el regex de ID exigía 5–25 dígitos y rechazaba IDs cortos (p. ej. `20`); se cambió a 1–25 dígitos y se limpiaron resultados previos al mostrar errores de validación.

## 6. Limitaciones

- La app depende de APIs públicas de terceros (fxtwitter / vxtwitter); si cambian o caen, falla la búsqueda.
- Posts borrados, de cuentas privadas o restringidos por edad no son accesibles (igual que en el original).
- Los videos grandes se descargan en memoria (Blob); para archivos muy grandes conviene usar el botón de copiar enlace o el fallback de pestaña nueva.
- `t.co` no se puede resolver desde el navegador por CORS; hay que pegar el enlace completo del post.
- La UI es propia y no copia estilos, textos ni código del sitio original.
