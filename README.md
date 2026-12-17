<p align="center">
  <img src="docs/banner.svg" alt="ClipTweet" width="100%">
</p>

<p align="center">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?logo=javascript&logoColor=black">
  <img alt="Sin dependencias" src="https://img.shields.io/badge/Sin%20dependencias-0-6366F1">
  <img alt="100 % cliente" src="https://img.shields.io/badge/100%25-cliente-0EA5E9">
  <img alt="Backend" src="https://img.shields.io/badge/backend-ninguno-0F172A">
  <img alt="Licencia" src="https://img.shields.io/badge/Licencia-sin%20definir-64748B">
</p>

<p align="center">
  <b>REA + implementación 100 % cliente · Descargador de videos y GIFs de X (Twitter)</b><br>
  pegá el enlace · resolvé el post · elegí la calidad · descargá directo desde la CDN de X.
</p>

<p align="center">
  <a href="docs/capturas/resultados-oscuro.png">
    <img src="docs/capturas/resultados-oscuro.png" alt="ClipTweet mostrando las tres calidades MP4 de un video de X" width="820">
  </a>
  <br>
  <sub>Resultados reales para un post con video: miniatura, autor, texto y cada variante MP4 con su resolución, bitrate y tamaño estimado. Hacé clic para ampliar.</sub>
</p>

---

**Para probarlo** · [Puesta en marcha](#puesta-en-marcha) · [Cómo funciona](#cómo-funciona) · [Ingeniería inversa](#ingeniería-inversa-rea) · [Capturas](#capturas) · [Verificación](#verificación)

## Contenido

- [<img src="docs/iconos/target.svg" width="16" height="16" alt=""> ¿Qué es?](#qué-es)
- [<img src="docs/iconos/sparkles.svg" width="16" height="16" alt=""> Funcionalidades](#funcionalidades)
- [<img src="docs/iconos/monitor-smartphone.svg" width="16" height="16" alt=""> Capturas](#capturas)
- [<img src="docs/iconos/repeat.svg" width="16" height="16" alt=""> Cómo funciona](#cómo-funciona)
- [<img src="docs/iconos/radio-tower.svg" width="16" height="16" alt=""> Ingeniería inversa (REA)](#ingeniería-inversa-rea)
- [<img src="docs/iconos/server.svg" width="16" height="16" alt=""> Fuentes de datos y CORS](#fuentes-de-datos-y-cors)
- [<img src="docs/iconos/wrench.svg" width="16" height="16" alt=""> Tecnologías](#tecnologías)
- [<img src="docs/iconos/rocket.svg" width="16" height="16" alt=""> Puesta en marcha](#puesta-en-marcha)
- [<img src="docs/iconos/flask-conical.svg" width="16" height="16" alt=""> Verificación](#verificación)
- [<img src="docs/iconos/triangle-exclamation-point.svg" width="16" height="16" alt=""> Limitaciones](#limitaciones)
- [<img src="docs/iconos/book-open.svg" width="16" height="16" alt=""> Documentación](#documentación)

---

## ¿Qué es?

ClipTweet permite descargar los videos y GIFs de un post de X (Twitter) sin instalar nada ni crear cuentas. Pegás el enlace —o solo el ID del post—, la app resuelve todas las calidades MP4 disponibles y las descarga directo desde la CDN de X (`video.twimg.com`) a tu dispositivo. Todo ocurre en el navegador: **solo HTML, CSS y JavaScript**, sin frameworks, sin build y sin backend propio.

El proyecto nace de una ingeniería inversa (REA) sobre [twittervideodownloader.com](https://twittervideodownloader.com/): se analizó cómo ese sitio resuelve y entrega los videos y se construyó una implementación nueva que conserva la misma idea —el archivo se baja directo de la CDN de X— pero elimina el servidor intermediario. El detalle está en [`INFORME_REA.md`](INFORME_REA.md).

| Pieza | Rol | Dónde |
| --- | --- | --- |
| <img src="docs/iconos/globe.svg" width="18" height="18" alt=""> **Interfaz** | Búsqueda, tarjetas de resultados, pasos, preguntas frecuentes, vista previa y avisos. | [`index.html`](index.html) · [`styles.css`](styles.css) |
| <img src="docs/iconos/zap.svg" width="18" height="18" alt=""> **Lógica** | Parseo del enlace, consulta a las fuentes, normalización, render, descarga y preferencias. | [`app.js`](app.js) |
| <img src="docs/iconos/plug.svg" width="18" height="18" alt=""> **Datos** | Resolución del post mediante APIs públicas con CORS abierto. | `api.fxtwitter.com` (primaria) · `api.vxtwitter.com` (respaldo) |
| <img src="docs/iconos/download.svg" width="18" height="18" alt=""> **Descarga** | Transferencia directa desde la CDN de X al navegador, con progreso. | `video.twimg.com` |
| <img src="docs/iconos/radio-tower.svg" width="18" height="18" alt=""> **REA** | Flujo observado del sitio original, evidencias y comparación. | [`INFORME_REA.md`](INFORME_REA.md) |

La interfaz arranca en español o inglés según el idioma del navegador y en tema claro u oscuro según `prefers-color-scheme`; ambos se pueden cambiar desde el encabezado. En escritorio cada resultado se muestra como una tarjeta de dos columnas (miniatura a la izquierda, autor, texto y variantes a la derecha); en pantallas chicas las columnas se apilan y los botones se simplifican.

> **Sin backend ni cuentas.** No hay servidor propio, ni base de datos, ni registro. Solo se guardan preferencias (tema e idioma) y los últimos seis posts resueltos en el `localStorage` del navegador.

---

## Funcionalidades

| Función | Detalle |
| --- | --- |
| Búsqueda | Acepta enlaces de `x.com` y `twitter.com` (también `www.`, `mobile.`, `m.`), `fxtwitter`, `vxtwitter`, `fixupx`, `fixvx`, `twittpr` y `nitter`; rutas `/status/<id>`, `/statuses/<id>`, `/i/web/status/<id>`, `/video/1`, parámetro `?id=<id>` o solo el ID numérico (1 a 25 dígitos). |
| Resolución con respaldo | `api.fxtwitter.com` como fuente primaria y `api.vxtwitter.com` como respaldo. Timeout de 12 s por consulta con `AbortController` y mensajes diferenciados: enlace inválido, post inexistente, post sin videos ni GIFs, servicio saturado (429) o error de red. |
| Tarjetas | Miniatura, tipo (VIDEO o GIF), duración, autor con avatar y arroba, fecha, texto del post y una nota cuando el video proviene de un post citado. |
| Calidades | Todas las variantes MP4 de `video.twimg.com` deduplicadas y ordenadas por bitrate y resolución, con badge **Mejor calidad**, **Calidad media**, **Calidad baja** o **Única calidad**, bitrate y tamaño estimado (`bitrate × duración ÷ 8`). |
| Descarga | `fetch` en streaming con barra de progreso y porcentaje → `Blob` → `<a download>` con nombre propio `cliptweet_<autor>_<id>[_gif]_<WxH>.mp4`. Si el `fetch` falla, abre el MP4 directo en una pestaña nueva. Botón extra para copiar el enlace directo del MP4. |
| Vista previa | `<dialog>` con `<video controls>` que reproduce la mejor calidad directo desde la CDN. Se cierra con `Escape`, con el botón o haciendo clic fuera; al cerrarse se libera el video. |
| Recientes | Los últimos 6 posts resueltos quedan como chips clicables debajo del buscador (persistidos en `localStorage`, con botón para borrarlos). |
| Idioma y tema | Español / inglés y claro / oscuro, persistidos en `localStorage` y con `<meta name="theme-color">` sincronizado. |
| Accesibilidad y UX | Regiones `aria-live`, `role="alert"`, foco visible, botones etiquetados, vista previa accesible por teclado (`Enter` o `Espacio` sobre la miniatura) y soporte de `prefers-reduced-motion`. |

> **GIFs y posts citados.** X sirve los GIFs como MP4, así que se descargan igual que un video (el archivo lleva el sufijo `_gif`). Si el post principal no tiene video pero el citado sí, el video citado aparece como una tarjeta etiquetada con la cuenta de origen.

---

## Capturas

| Inicio · tema oscuro | Inicio · tema claro |
| --- | --- |
| ![Inicio en tema oscuro](docs/capturas/inicio-oscuro.png) | ![Inicio en tema claro](docs/capturas/inicio-claro.png) |

| Resultados · tema claro | Vista previa |
| --- | --- |
| ![Resultados en tema claro](docs/capturas/resultados-claro.png) | ![Vista previa del video en un diálogo](docs/capturas/vista-previa.png) |

<p align="center">
  <img src="docs/capturas/movil.png" alt="ClipTweet en móvil: inicio y resultados a 390 px de ancho" width="820">
  <br>
  <sub>Vista móvil (390 × 844): inicio y resultados con las tres calidades disponibles.</sub>
</p>

---

## Cómo funciona

```mermaid
flowchart TD
    U["Enlace del post o ID"] --> P["extractTweetId()<br/><sub>limpia y valida el enlace</sub>"]
    P --> FX["api.fxtwitter.com/status/{id}<br/><sub>fuente primaria · CORS * · timeout 12 s</sub>"]
    FX -->|"200 con media"| N["Normalizar medios<br/><sub>video · GIF · post citado</sub>"]
    FX -->|"404"| E1["Post no encontrado"]
    FX -->|"sin media o error"| VX["api.vxtwitter.com/Twitter/status/{id}<br/><sub>respaldo · CORS *</sub>"]
    VX -->|"JSON con video"| N
    VX -->|"sin video o HTML"| E2["Post sin videos ni GIFs"]
    N --> R["Tarjetas con variantes MP4<br/><sub>resolución · bitrate · tamaño estimado</sub>"]
    R --> D["Descargar calidad"]
    D --> CDN["video.twimg.com<br/><sub>CDN de X · ACAO = Origin</sub>"]
    CDN --> B["Blob → &lt;a download&gt;"]
    B --> F["cliptweet_autor_id_WxH.mp4"]

    style P fill:#0f172a,color:#fff,stroke:#334155
    style FX fill:#4338ca,color:#fff,stroke:#312e81
    style VX fill:#0e7490,color:#fff,stroke:#164e63
    style N fill:#4f46e5,color:#fff,stroke:#3730a3
    style CDN fill:#0f172a,color:#fff,stroke:#334155
    style B fill:#15803d,color:#fff,stroke:#14532d
    style F fill:#0369a1,color:#fff,stroke:#0c4a6e
```

- **Parseo.** `extractTweetId()` acepta URLs con o sin esquema, valida el dominio contra una lista de hosts permitidos y extrae el ID de `/status/<id>`, `/statuses/<id>`, `?id=<id>` o del texto si son solo dígitos. Si no lo reconoce, devuelve `null` y la app muestra el error de enlace sin lanzar ninguna petición.
- **Resolución.** `resolveTweet()` consulta fxtwitter; un 404 se propaga como «post no encontrado» y no gasta el respaldo. Si fxtwitter no trae medios, responde 429 o falla la red, se prueba vxtwitter, que puede responder HTML con HTTP 200 en los errores: por eso se valida que el cuerpo sea JSON con `tweetID` antes de usarlo.
- **Normalización.** `normalizeFx()` y `normalizeVx()` convierten la respuesta a `{ meta, items[] }`: tipo (`video` o `gif`), miniatura, duración, autor, fecha y variantes MP4 de `video.twimg.com` deduplicadas. Los videos del post citado se agregan como un ítem más con `fromQuote`.
- **Render.** `decorateVariants()` ordena las variantes por bitrate y resolución y asigna el nivel (mejor, media, baja o única). Cada tarjeta se arma con DOM y SVG propios; los textos salen de un diccionario ES/EN.
- **Descarga.** `downloadVariant()` lee el cuerpo con `ReadableStream` para pintar el progreso, arma un `Blob`, crea un object URL temporal y dispara un `<a download>` con el nombre generado. El object URL se revoca a los dos minutos; si algo falla, se abre el MP4 en una pestaña nueva.

### Flujo de una descarga

```mermaid
sequenceDiagram
    actor U as Usuario
    participant APP as ClipTweet
    participant FX as api.fxtwitter.com
    participant VX as api.vxtwitter.com
    participant CDN as video.twimg.com

    U->>APP: Pega el enlace y pulsa «Obtener video»
    APP->>APP: extractTweetId() → ID del post
    APP->>FX: GET /status/{id}
    alt Post con video o GIF
        FX-->>APP: tweet.media.all[] con formats[]
    else Post inexistente
        FX-->>APP: 404 NOT_FOUND
        APP-->>U: «No encontramos ese post»
    else Sin medios o error de red
        APP->>VX: GET /Twitter/status/{id}
        alt Respuesta JSON con video
            VX-->>APP: media_extended[]
        else Sin video o HTML de error
            APP-->>U: «Ese post no tiene videos ni GIFs»
        end
    end
    APP->>APP: Normaliza variantes y ordena por calidad
    APP-->>U: Tarjetas con miniatura y calidades MP4
    U->>APP: Clic en «Descargar»
    APP->>CDN: GET ...mp4 con fetch y CORS
    CDN-->>APP: video/mp4 + Content-Length
    APP-->>U: Progreso → Blob → archivo .mp4
```

---

## Ingeniería inversa (REA)

El objetivo fue entender cómo [twittervideodownloader.com](https://twittervideodownloader.com/) obtiene y entrega los videos para replicar el mecanismo con una implementación propia. El informe completo con extractos de respuestas y cabeceras está en [`INFORME_REA.md`](INFORME_REA.md).

En resumen: el sitio original es una aplicación **Django** detrás de **Cloudflare**. Un formulario hace `POST /download`, el servidor consulta los datos del post y responde HTML con **enlaces directos a los MP4 de `video.twimg.com`**; el JavaScript propio del sitio apenas setea una cookie y envía el formulario. El video nunca pasa por el servidor del sitio: la descarga final va del navegador a la CDN de X.

```mermaid
sequenceDiagram
    actor N as Navegador
    participant CF as Cloudflare
    participant D as Django · twittervideodownloader.com
    participant CDN as video.twimg.com

    N->>D: GET /  (formulario con csrfmiddlewaretoken y gql)
    D-->>N: HTML con el formulario
    Note over N: script.js setea la cookie cloudflares<br/>y llama a form.submit()
    N->>CF: POST /download  (tweet · csrfmiddlewaretoken · gql)
    CF->>D: reenvía el pedido si pasa el rate limit
    D->>D: resuelve el post y arma link_dict
    alt Post con video
        D-->>N: 200 HTML con enlaces directos y download
        N->>CDN: GET .../762x528/....mp4?tag=12
        CDN-->>N: video/mp4  (Access-Control-Allow-Origin repite el Origin)
    else Enlace inválido o post sin video
        D-->>N: 302 sin cuerpo
    end
```

### Hallazgos

| Pieza | Sitio original | ClipTweet |
| --- | --- | --- |
| Formulario | `GET /` en Django con `csrfmiddlewaretoken`, `tweet` y un campo oculto `gql`. | Página estática; no hay formulario server-side ni CSRF. |
| Token `gql` | Fernet de 89 bytes con el timestamp del render (AES + HMAC). El servidor **lo ignora**: el POST responde 200 sin `gql` o con `gql` basura. | No existe. |
| Cookie `cloudflares` | `script.js` la setea con la hora Unix en cada envío; tampoco es obligatoria. | No existe. |
| Resolución | `POST /download`: el servidor consulta los datos del post. | `fetch` desde el navegador a `api.fxtwitter.com` (primaria) y `api.vxtwitter.com` (respaldo). |
| Respuesta | HTML de ~40 KB con un comentario `link_dict` (todas las variantes y `highest_resolution`) y botones `<a href="https://video.twimg.com/...mp4" download>`. | Tarjetas propias con cada variante MP4, badge de calidad, bitrate y tamaño estimado. |
| Descarga | Clic en el enlace: el navegador baja el MP4 directo de la CDN de X. | `fetch` con progreso → `Blob` → `<a download>` con nombre propio; respaldo a pestaña nueva. |
| Protección | CSRF de Django y rate limit de Cloudflare (`429` Error 1015 tras varios POST seguidos). | Sin backend que proteger; la app nunca hace pedidos al sitio original. |

El `script.js` original (624 bytes) se reduce a esto:

```js
function c() {
  document.cookie = "cloudflares=" + (+new Date / 1e3).toString();
  this.submit();
  event.preventDefault();
}
```

La respuesta exitosa del original se ve así (extracto real):

```html
<h1 class="display-6 fs-3">1 videos found in the Tweet</h1>
<!-- [{'thumbnail': 'https://pbs.twimg.com/ext_tw_video_thumb/.../pu/img/....jpg',
       'link_dict': {'388x270: mp4': 'https://video.twimg.com/.../388x270/....mp4?tag=12',
                     '518x360: mp4': 'https://video.twimg.com/.../518x360/....mp4?tag=12',
                     '762x528: mp4': 'https://video.twimg.com/.../762x528/....mp4?tag=12'},
       'highest_resolution': '762x528: mp4'}] -->
<a href="https://video.twimg.com/.../762x528/....mp4?tag=12"
   target="_blank" class="btn fw-bold tw-btn btn-sm" download>
  Download 762x528: mp4
</a>
```

> **La clave de la REA.** El sitio original no descarga ni aloja videos: solo entrega enlaces a `video.twimg.com`. ClipTweet conserva esa idea y reemplaza la consulta server-side por APIs públicas con CORS, de modo que todo el flujo —resolver, listar y descargar— ocurre en el navegador.

### Fuentes de datos y CORS

| Fuente | Endpoint | CORS | Datos que aporta | Veredicto |
| --- | --- | --- | --- | --- |
| fxtwitter | `https://api.fxtwitter.com/status/<id>` | `Access-Control-Allow-Origin: *` | `tweet.media.all[]` con `type`, miniatura, dimensiones, duración y `formats[]` (m3u8 + MP4 con bitrate y códec), autor, texto, fecha y `tweet.quote` con su media. | **Primaria** |
| vxtwitter | `https://api.vxtwitter.com/Twitter/status/<id>` | `Access-Control-Allow-Origin: *` | `media_extended[]` con la mejor URL MP4, miniatura, tipo, tamaño y duración en milisegundos. | **Respaldo** |
| Syndication de X | `https://cdn.syndication.twimg.com/tweet-result?id=<id>&token=<x>&lang=en` | Solo `https://platform.twitter.com` | `mediaDetails[].video_info.variants[]`. | Descartada por CORS |
| CDN de X | `https://video.twimg.com/...mp4` | Repite el `Origin` recibido, incluido `null` para `file://` | `video/mp4`, `Content-Length`, `Accept-Ranges: bytes` y soporte de `Range` (`206`). | **Descarga directa** |

Comportamientos observados que la app contempla:

- **fxtwitter:** post inexistente → `404` con `{"code":404,"message":"NOT_FOUND"}`; post de solo texto → `200` sin campo `media`; GIF → `type: "gif"` con un único MP4 en `video.twimg.com/tweet_video/...` (bitrate 0, duración 0); post que cita a otro con video → `media.all` vacío y `quote.media.all` con el video.
- **vxtwitter:** post inexistente → HTML con HTTP `200`, por lo que hay que validar el JSON y la forma del objeto.
- **CDN de X:** `video.twimg.com` responde `200` con `Content-Length` y permite `fetch` desde cualquier origen, incluso abriendo `index.html` desde el disco.

---

## Tecnologías

| Capa | Herramientas |
| --- | --- |
| **Interfaz** | HTML5 semántico · CSS3 con variables, grid, flexbox, `color-mix()`, `backdrop-filter`, `prefers-color-scheme` y `prefers-reduced-motion` |
| **Lógica** | JavaScript vanilla (ES2020+, IIFE sin dependencias): `fetch`, `AbortController`, `ReadableStream`, `Blob`, `URL.createObjectURL`, `<dialog>`, `<video>`, Clipboard API y `localStorage` |
| **Datos** | `api.fxtwitter.com` (primaria) · `api.vxtwitter.com` (respaldo) · ambas con CORS abierto |
| **Descarga** | `video.twimg.com`, la CDN de X (`fetch` → `Blob` → `<a download>`) |
| **Diseño** | Tema claro/oscuro, interfaz ES/EN, responsive hasta 390 px, íconos SVG inline propios |
| **Calidad** | `node --check app.js` · pruebas manuales en navegador integrado (Chromium) |

---

## Puesta en marcha

No hace falta instalar nada, compilar ni levantar un servidor. Alcanza con abrir `index.html` en un navegador moderno (Chrome, Edge, Firefox o Safari).

```powershell
# Opción 1: abrir directo desde el disco
Start-Process .\index.html
```

```powershell
# Opción 2: servir la carpeta con cualquier servidor estático (opcional)
npx serve .
# o
python -m http.server 8000
```

Luego:

1. Copiá el enlace de un post con video desde X (menú **⋯ → Copiar enlace**): `https://x.com/usuario/status/1234567890…`
2. Pegalo en el buscador y presioná **Obtener video**. También podés pegar solo el número del post.
3. Revisá la vista previa si querés y tocá **Descargar** en la calidad que prefieras. El archivo se guarda como `cliptweet_<autor>_<id>_<WxH>.mp4`.

> La app funciona incluso abriendo `index.html` con doble clic (`file://`) porque la CDN de X permite CORS desde el origen `null`. No se necesita ninguna extensión ni proxy.

### Enlaces de prueba

Posts usados durante la verificación (los resultados pueden cambiar si se eliminan o si la cuenta se vuelve privada):

| Enlace | Qué contiene | Resultado esperado |
| --- | --- | --- |
| `https://x.com/pdxdylan/status/1540398733669666818` | Video horizontal de 14 s. | 3 calidades: 762×528 (~3,5 MB), 518×360 (~1,4 MB) y 388×270 (~0,4 MB). |
| `https://x.com/pdxdylan/status/2017012886430769609` | GIF propio + post citado con video. | 2 tarjetas: GIF 600×342 (única calidad) y video citado de @NintendoAmerica (3 calidades). |
| `https://x.com/pdxdylan/status/1674561759422578690` | Post que cita otro con video. | 1 tarjeta con la nota «Video del post citado de @TeazuAllStars» y 3 calidades. |
| `https://x.com/jack/status/20` | Post sin video. | Mensaje «Ese post no tiene videos ni GIFs para descargar…». |
| `https://x.com/nadie/status/9999999999999999999` | Post inexistente. | Mensaje «No encontramos ese post…». |
| `hola mundo` o `https://example.com/foo/status/123456789` | Enlace inválido o dominio ajeno. | Mensaje «Ese enlace no parece ser de un post de X/Twitter…». |

---

## Verificación

Las pruebas se hicieron el 17 de diciembre de 2026 en el navegador integrado (Chromium) con la app abierta como archivo local. La tabla resume los resultados.

| Prueba | Cómo se probó | Resultado |
| --- | --- | --- |
| Sintaxis | `node --check app.js` | `app.js syntax OK`. |
| Búsqueda | Enlace del video `1540398733669666818`. | 1 tarjeta, 3 variantes (762×528, 518×360, 388×270) y miniatura de `pbs.twimg.com` cargada (762×528). |
| Descarga real | Clic en «Descargar» de la mejor calidad. | Archivo `cliptweet_pdxdylan_1540398733669666818_762x528.mp4`, `video/mp4`, **229 533 bytes** (igual al `Content-Length` de la CDN); barra al 100 %, botón «¡Guardado!» y toast «¡Listo! Descarga iniciada». |
| GIF y post citado | Enlace `2017012886430769609`. | 2 tarjetas: GIF 600×342 y video citado de @NintendoAmerica con 3 calidades. |
| Post citado con video | Enlace `1674561759422578690`. | 1 tarjeta con la nota del post citado y 3 calidades (854×480, 640×360, 480×270). |
| Video vertical | Enlace `2104593672624886205` (NASA). | 3 variantes verticales; la de 320×568 se descargó y capturó con 1 830 588 bytes (igual al `Content-Length`). |
| Respaldo vxtwitter | Se bloqueó `api.fxtwitter.com` en `window.fetch`. | 1 tarjeta con el MP4 de mejor calidad (762×528) devuelto por vxtwitter, sin errores. |
| Vista previa | Clic en la miniatura. | Se abre el `<dialog>`, el video 762×528 se reproduce (`paused: false`) y al cerrar se libera el `src`. |
| Errores | Post sin video, post inexistente, enlace inválido y campo vacío. | Mensajes específicos y resultados anteriores limpios. |
| Interfaz | Toggles de idioma y tema, chips de recientes, vista móvil 390×844. | Todo re-renderiza sin errores de consola. |

> En la prueba con el video vertical de NASA, la variante de 608×1080 (~10 MB) completó el `fetch` → `Blob` dentro de la app («¡Guardado!»), pero el capturador de descargas del navegador de escritorio usado para verificar no pudo almacenar archivos de más de 5 MiB (`failed`, 0 bytes). Es una limitación del entorno de prueba, no del flujo de la app.

---

## Limitaciones

- **Dependencia de terceros.** La búsqueda usa APIs públicas (`api.fxtwitter.com` y `api.vxtwitter.com`); si cambian o no están disponibles, la app muestra un error de red o de servicio saturado.
- **Posts no accesibles.** Posts borrados, de cuentas privadas o restringidos por edad no se pueden resolver (igual que en el sitio original).
- **Enlaces cortos `t.co`.** No se pueden resolver desde el navegador por CORS: hay que pegar el enlace completo del post.
- **Videos grandes.** La descarga se acumula en memoria (`Blob`); para archivos muy grandes conviene usar el botón de copiar el enlace directo.
- **Navegadores modernos.** El diseño usa `color-mix()`, `backdrop-filter` y `<dialog>`; en navegadores antiguos algunas sombras o el diálogo de vista previa pueden no verse igual.
- **Sin licencia definida.** Si publicás el repositorio, agregá la licencia que prefieras.

---

## Documentación

- <img src="docs/iconos/radio-tower.svg" width="18" height="18" alt=""> **[`INFORME_REA.md`](INFORME_REA.md)**: informe de ingeniería inversa con el flujo del sitio original, el análisis del token `gql`, las pruebas de CORS, la arquitectura nueva, la verificación y las limitaciones.
- <img src="docs/iconos/zap.svg" width="18" height="18" alt=""> **[`app.js`](app.js)**: lógica comentada por bloques (parseo, fuentes, normalización, render, descarga, recientes, idioma y tema).
- <img src="docs/iconos/palette.svg" width="18" height="18" alt=""> **[`styles.css`](styles.css)** e <img src="docs/iconos/globe.svg" width="18" height="18" alt=""> **[`index.html`](index.html)**: interfaz, temas y estructura semántica.
- <img src="docs/iconos/monitor-smartphone.svg" width="18" height="18" alt=""> **[`docs/capturas/`](docs/capturas)**: capturas reales usadas en este README.
- <img src="docs/iconos/folder-tree.svg" width="18" height="18" alt=""> **[`docs/banner.svg`](docs/banner.svg)** y **[`docs/iconos/`](docs/iconos)**: banner e íconos SVG propios; los íconos de sección son de [Lucide](https://lucide.dev) (licencia ISC) recoloreados a la paleta de ClipTweet.

```
.
├── index.html        # Estructura de la página
├── styles.css        # Estilos (temas claro/oscuro, responsive)
├── app.js            # Lógica: parseo, fuentes, render, descarga, i18n
├── INFORME_REA.md    # Informe de ingeniería inversa
├── README.md
├── docs/
│   ├── banner.svg
│   ├── capturas/     # Capturas de la app (inicio, resultados, vista previa, móvil)
│   └── iconos/       # Íconos SVG de las secciones
├── .gitignore
└── .gitattributes
```

---

<p align="center"><sub>ClipTweet · REA de twittervideodownloader.com · HTML, CSS y JavaScript puro · Proyecto independiente sin afiliación con X Corp.</sub></p>
