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

---

<p align="center"><sub>ClipTweet · REA de twittervideodownloader.com · HTML, CSS y JavaScript puro</sub></p>
