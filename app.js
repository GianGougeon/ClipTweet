/* ==========================================================================
   ClipTweet — lógica de la app (JavaScript puro, sin dependencias)
   Flujo:
     1. Parsear el enlace del post -> ID numérico del tweet.
     2. Consultar APIs públicas con CORS (fxtwitter primario, vxtwitter fallback).
     3. Normalizar medios (video / gif) y variantes MP4.
     4. Renderizar tarjetas y descargar directo desde video.twimg.com (fetch -> Blob).
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Textos (ES / EN)
     ------------------------------------------------------------------------ */

  const STRINGS = {
    es: {
      metaTitle: 'ClipTweet — Descargá videos y GIFs de X (Twitter)',
      eyebrow: 'Descargador para X / Twitter',
      heroTitle: 'Descargá videos y GIFs de X <span class="grad">en segundos</span>',
      heroSub: 'Pegá el enlace de un post y obtené todas las calidades MP4 disponibles. Sin registro, sin apps y directo desde la CDN de X.',
      inputLabel: 'Enlace del post',
      placeholder: 'Pegá el enlace acá: https://x.com/usuario/status/…',
      paste: 'Pegar',
      pasteTitle: 'Pegar desde el portapapeles',
      clear: 'Limpiar',
      submit: 'Obtener video',
      searching: 'Buscando…',
      recent: 'Recientes',
      recentClear: 'Borrar',
      resultsTitle: 'Resultados',
      openOnX: 'Abrir post en X',
      variantsTitle: 'Calidades disponibles',
      download: 'Descargar',
      downloading: 'Descargando…',
      saved: '¡Guardado!',
      copyLink: 'Copiar enlace directo',
      copied: 'Enlace copiado al portapapeles',
      copyFail: 'No se pudo copiar el enlace',
      chipVideo: 'VIDEO',
      chipGif: 'GIF',
      qBest: 'Mejor calidad',
      qMid: 'Calidad media',
      qLow: 'Calidad baja',
      qOnly: 'Única calidad',
      quoteFrom: 'Video del post citado de @{user}',
      unknownRes: 'Resolución desconocida',
      mp4: 'MP4',
      mbps: '{v} Mbps',
      toastSaved: '¡Listo! Descarga iniciada',
      toastFallback: 'No se pudo descargar directo; abrimos el video en una pestaña nueva para que lo guardes.',
      toastPasteDenied: 'No pudimos leer el portapapeles. Pegá el enlace con Ctrl+V.',
      toastPasteEmpty: 'El portapapeles está vacío.',
      errInvalid: 'Ese enlace no parece ser de un post de X/Twitter. Probá con algo como https://x.com/usuario/status/123… o pegá solo el número del post.',
      errNotFound: 'No encontramos ese post. Puede haberse eliminado o pertenecer a una cuenta privada.',
      errNoMedia: 'Ese post no tiene videos ni GIFs para descargar (puede tener solo fotos o texto).',
      errNetwork: 'No pudimos conectar con el servicio de datos. Revisá tu conexión e intentá de nuevo.',
      errRate: 'El servicio está saturado en este momento. Esperá unos segundos y probá otra vez.',
      errGeneric: 'Algo salió mal al buscar el video. Intentá de nuevo.',
      stepsTitle: '¿Cómo funciona?',
      stepsSub: 'Tres pasos, cero complicaciones.',
      step1Title: 'Copiá el enlace del post',
      step1Text: 'En X, tocá el menú (⋯) del post con video y elegí «Copiar enlace».',
      step2Title: 'Pegalo y buscá',
      step2Text: 'Pegá el enlace en el cuadro de arriba y presioná «Obtener video».',
      step3Title: 'Elegí la calidad y descargá',
      step3Text: 'Vas a ver cada versión MP4 con su tamaño estimado. Tocá «Descargar» y listo.',
      faqTitle: 'Preguntas frecuentes',
      faq1q: '¿Es gratis? ¿Necesito una cuenta?',
      faq1a: 'Es totalmente gratis y no hace falta crear una cuenta ni instalar nada. Todo funciona directamente en tu navegador.',
      faq2q: '¿Dónde se descargan los archivos?',
      faq2a: 'Los videos se descargan directo desde la CDN de X (video.twimg.com) a tu dispositivo. ClipTweet no aloja ni almacena videos.',
      faq3q: '¿Funciona con GIFs y con videos de posts citados?',
      faq3a: 'Sí. Los GIFs de X se descargan como MP4 (así los sirve X) y, si el post principal no tiene video pero el citado sí, también lo vas a encontrar.',
      faq4q: '¿Por qué a veces no aparece un video?',
      faq4a: 'Puede pasar si el post fue borrado, si la cuenta es privada o si el contenido está restringido por edad. En esos casos el servicio de datos no puede acceder al video.',
      faq5q: '¿Se guarda algo en algún servidor?',
      faq5a: 'No. La búsqueda se hace desde tu navegador contra APIs públicas de terceros y la descarga va directo de X a tu equipo.',
      footerNote: 'Herramienta independiente sin afiliación con X Corp. Descargá solo contenido que tengas derecho a usar.',
      previewTitle: 'Vista previa',
      close: 'Cerrar',
      themeAria: 'Cambiar tema',
      langAria: 'Switch to English',
    },
    en: {
      metaTitle: 'ClipTweet — Download X (Twitter) videos & GIFs',
      eyebrow: 'Downloader for X / Twitter',
      heroTitle: 'Download X videos and GIFs <span class="grad">in seconds</span>',
      heroSub: 'Paste a post link and get every MP4 quality available. No sign-up, no apps — straight from X’s CDN.',
      inputLabel: 'Post link',
      placeholder: 'Paste the link here: https://x.com/user/status/…',
      paste: 'Paste',
      pasteTitle: 'Paste from clipboard',
      clear: 'Clear',
      submit: 'Get video',
      searching: 'Searching…',
      recent: 'Recent',
      recentClear: 'Clear',
      resultsTitle: 'Results',
      openOnX: 'Open post on X',
      variantsTitle: 'Available qualities',
      download: 'Download',
      downloading: 'Downloading…',
      saved: 'Saved!',
      copyLink: 'Copy direct link',
      copied: 'Link copied to clipboard',
      copyFail: 'Couldn’t copy the link',
      chipVideo: 'VIDEO',
      chipGif: 'GIF',
      qBest: 'Best quality',
      qMid: 'Medium quality',
      qLow: 'Low quality',
      qOnly: 'Only quality',
      quoteFrom: 'Video from the quoted post by @{user}',
      unknownRes: 'Unknown resolution',
      mp4: 'MP4',
      mbps: '{v} Mbps',
      toastSaved: 'Done! Download started',
      toastFallback: 'Direct download failed; we opened the video in a new tab so you can save it.',
      toastPasteDenied: 'Couldn’t read the clipboard. Paste the link with Ctrl+V.',
      toastPasteEmpty: 'The clipboard is empty.',
      errInvalid: 'That link doesn’t look like an X/Twitter post. Try something like https://x.com/user/status/123… or paste just the post number.',
      errNotFound: 'We couldn’t find that post. It may have been deleted or belong to a private account.',
      errNoMedia: 'That post has no videos or GIFs to download (it may only contain photos or text).',
      errNetwork: 'We couldn’t reach the data service. Check your connection and try again.',
      errRate: 'The service is busy right now. Wait a few seconds and try again.',
      errGeneric: 'Something went wrong while fetching the video. Please try again.',
      stepsTitle: 'How does it work?',
      stepsSub: 'Three steps, zero hassle.',
      step1Title: 'Copy the post link',
      step1Text: 'On X, tap the (⋯) menu on the video post and choose “Copy link”.',
      step2Title: 'Paste it and search',
      step2Text: 'Paste the link in the box above and hit “Get video”.',
      step3Title: 'Pick a quality and download',
      step3Text: 'You’ll see every MP4 version with its estimated size. Hit “Download” and you’re done.',
      faqTitle: 'Frequently asked questions',
      faq1q: 'Is it free? Do I need an account?',
      faq1a: 'It’s completely free and you don’t need to sign up or install anything. Everything runs right in your browser.',
      faq2q: 'Where are files downloaded from?',
      faq2a: 'Videos are downloaded straight from X’s CDN (video.twimg.com) to your device. ClipTweet doesn’t host or store any videos.',
      faq3q: 'Does it work with GIFs and quoted-post videos?',
      faq3a: 'Yes. X GIFs download as MP4 (that’s how X serves them), and if the main post has no video but the quoted one does, you’ll find it here too.',
      faq4q: 'Why is a video sometimes missing?',
      faq4a: 'That can happen if the post was deleted, the account is private, or the content is age-restricted. In those cases the data service can’t access the video.',
      faq5q: 'Is anything stored on a server?',
      faq5a: 'No. The lookup runs in your browser against public third-party APIs and the download goes directly from X to your device.',
      footerNote: 'Independent tool, not affiliated with X Corp. Only download content you have the right to use.',
      previewTitle: 'Preview',
      close: 'Close',
      themeAria: 'Toggle theme',
      langAria: 'Cambiar a español',
    },
  };

  /* ------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */

  const $ = (sel) => document.querySelector(sel);

  const ICONS = {
    download: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    quote: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M8 5.3v13.4L19.2 12z"/></svg>',
    alert: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>',
    external: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/></svg>',
  };

  const STORAGE = {
    theme: 'cliptweet.theme',
    lang: 'cliptweet.lang',
    recent: 'cliptweet.recent',
  };

  const els = {
    langBtn: $('#langBtn'),
    themeBtn: $('#themeBtn'),
    form: $('#searchForm'),
    inputWrap: $('#inputWrap'),
    tweetUrl: $('#tweetUrl'),
    clearBtn: $('#clearBtn'),
    pasteBtn: $('#pasteBtn'),
    submitBtn: $('#submitBtn'),
    formMsg: $('#formMsg'),
    recentWrap: $('#recentWrap'),
    recentList: $('#recentList'),
    recentClear: $('#recentClear'),
    resultsSection: $('#resultsSection'),
    previewDialog: $('#previewDialog'),
    previewVideo: $('#previewVideo'),
    previewClose: $('#previewClose'),
    toast: $('#toast'),
  };

  const state = {
    lang: 'es',
    theme: 'light',
    loading: false,
    current: null,
    recent: [],
    lastErrorKey: null,
  };

  function t(key, vars) {
    const dict = STRINGS[state.lang] || STRINGS.es;
    let str = dict[key] != null ? dict[key] : (STRINGS.es[key] != null ? STRINGS.es[key] : key);
    if (vars) {
      for (const k of Object.keys(vars)) str = str.split('{' + k + '}').join(String(vars[k]));
    }
    return str;
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function nf(value, digits = 0) {
    try {
      return new Intl.NumberFormat(state.lang === 'es' ? 'es-AR' : 'en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value);
    } catch (err) {
      return String(value);
    }
  }

  function fmtDuration(ms) {
    const total = Math.max(0, Math.round(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  function fmtBytes(bytes) {
    if (!(bytes > 0)) return '';
    const mb = bytes / (1024 * 1024);
    if (mb >= 1024) return nf(mb / 1024, 2) + ' GB';
    if (mb >= 0.1) return nf(mb, 1) + ' MB';
    return nf(Math.max(1, Math.round(bytes / 1024)), 0) + ' KB';
  }

  function estimateSize(variant, durationMs) {
    if (variant.bitrate > 0 && durationMs > 0) {
      return (variant.bitrate / 8) * (durationMs / 1000);
    }
    return 0;
  }

  function fmtDate(ts) {
    if (!ts) return '';
    try {
      return new Intl.DateTimeFormat(state.lang === 'es' ? 'es' : 'en', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(ts));
    } catch (err) {
      return '';
    }
  }

  /* Validación de URLs que vienen de las APIs */
  function twimgUrl(value) {
    if (typeof value !== 'string') return '';
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:') return '';
      if (!/(^|\.)twimg\.com$/i.test(url.hostname)) return '';
      return url.href;
    } catch (err) {
      return '';
    }
  }

  function isVideoCdnUrl(value) {
    if (typeof value !== 'string') return false;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && url.hostname === 'video.twimg.com';
    } catch (err) {
      return false;
    }
  }

  function parseDims(url, fallbackW, fallbackH) {
    const m = /\/(\d{2,5})x(\d{2,5})\//.exec(url || '');
    if (m) return { w: Number(m[1]), h: Number(m[2]) };
    return { w: Number(fallbackW) || 0, h: Number(fallbackH) || 0 };
  }

  /* ------------------------------------------------------------------------
     Parseo del enlace
     ------------------------------------------------------------------------ */

  const ALLOWED_HOSTS = /^(?:(?:www|mobile|m)\.)?(?:x|twitter|fxtwitter|vxtwitter|fixupx|fixvx|twittpr|nitter)\.(?:com|net)$/i;

  function extractTweetId(raw) {
    if (typeof raw !== 'string') return null;
    const text = raw.trim();
    if (!text) return null;
    if (/^\d{1,25}$/.test(text)) return text;
    const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : 'https://' + text;
    let url;
    try {
      url = new URL(candidate);
    } catch (err) {
      return null;
    }
    if (!ALLOWED_HOSTS.test(url.hostname)) return null;
    const m = /\/status(?:es)?\/(\d{1,25})(?:[/?#]|$)/.exec(url.pathname) || /[?&]id=(\d{1,25})/.exec(url.search);
    return m ? m[1] : null;
  }

  /* ------------------------------------------------------------------------
     Fuentes de datos + normalización
     ------------------------------------------------------------------------ */

  class AppError extends Error {
    constructor(code) {
      super(code);
      this.code = code;
    }
  }

  async function fetchJson(url, timeoutMs = 12000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const resp = await fetch(url, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        headers: { Accept: 'application/json' },
        signal: ctrl.signal,
      });
      const text = await resp.text();
      let data = null;
      try {
        data = JSON.parse(text);
      } catch (err) {
        data = null;
      }
      return { status: resp.status, ok: resp.ok, data };
    } catch (err) {
      throw new AppError(err && err.name === 'AbortError' ? 'timeout' : 'network');
    } finally {
      clearTimeout(timer);
    }
  }

  function normalizeFx(tw) {
    if (!tw || typeof tw !== 'object') return null;
    const author = tw.author ? {
      name: tw.author.name || '',
      handle: tw.author.screen_name || '',
      avatar: twimgUrl(tw.author.avatar_url),
    } : null;
    const meta = {
      id: /^\d+$/.test(String(tw.id || '')) ? String(tw.id) : '',
      text: typeof tw.text === 'string' ? tw.text : '',
      author,
      date: tw.created_timestamp ? Number(tw.created_timestamp) * 1000 : null,
    };
    const items = [];

    const pushMedia = (mediaList, sourceTweet, fromQuote) => {
      if (!Array.isArray(mediaList)) return;
      for (const m of mediaList) {
        if (!m || (m.type !== 'video' && m.type !== 'gif')) continue;
        const baseDims = parseDims(m.url, m.width, m.height);
        const variants = [];
        const seen = new Set();
        if (Array.isArray(m.formats)) {
          for (const f of m.formats) {
            if (!f || f.container !== 'mp4' || !isVideoCdnUrl(f.url) || seen.has(f.url)) continue;
            seen.add(f.url);
            const vd = parseDims(f.url, baseDims.w, baseDims.h);
            variants.push({
              url: f.url,
              bitrate: Number(f.bitrate) || 0,
              codec: f.codec || 'h264',
              w: vd.w,
              h: vd.h,
            });
          }
        }
        if (!variants.length && isVideoCdnUrl(m.url)) {
          variants.push({ url: m.url, bitrate: 0, codec: 'h264', w: baseDims.w, h: baseDims.h });
        }
        if (!variants.length) continue;
        items.push({
          type: m.type,
          thumbnail: twimgUrl(m.thumbnail_url),
          w: baseDims.w,
          h: baseDims.h,
          durationMs: m.duration ? Math.round(Number(m.duration) * 1000) : 0,
          fromQuote: !!fromQuote,
          quoteAuthor: fromQuote && sourceTweet && sourceTweet.author ? (sourceTweet.author.screen_name || '') : '',
          variants,
        });
      }
    };

    pushMedia(tw.media && tw.media.all, tw, false);
    if (tw.quote && tw.quote.media && Array.isArray(tw.quote.media.all)) {
      const quoteHasVideo = tw.quote.media.all.some((m) => m && (m.type === 'video' || m.type === 'gif'));
      if (quoteHasVideo) pushMedia(tw.quote.media.all, tw.quote, true);
    }

    if (!items.length) return null;
    return { source: 'fx', meta, items };
  }

  function normalizeVx(data) {
    if (!data || typeof data !== 'object' || !data.tweetID) return null;
    const meta = {
      id: /^\d+$/.test(String(data.tweetID)) ? String(data.tweetID) : '',
      text: typeof data.text === 'string' ? data.text : '',
      author: {
        name: data.user_name || '',
        handle: data.user_screen_name || '',
        avatar: twimgUrl(data.user_profile_image_url),
      },
      date: data.date_epoch ? Number(data.date_epoch) * 1000 : null,
    };
    const items = [];
    if (Array.isArray(data.media_extended)) {
      for (const m of data.media_extended) {
        if (!m || (m.type !== 'video' && m.type !== 'gif')) continue;
        if (!isVideoCdnUrl(m.url)) continue;
        const dims = parseDims(m.url, m.size && m.size.width, m.size && m.size.height);
        items.push({
          type: m.type,
          thumbnail: twimgUrl(m.thumbnail_url),
          w: dims.w,
          h: dims.h,
          durationMs: Number(m.duration_millis) || 0,
          fromQuote: false,
          quoteAuthor: '',
          variants: [{ url: m.url, bitrate: 0, codec: 'h264', w: dims.w, h: dims.h }],
        });
      }
    }
    if (!items.length) return null;
    return { source: 'vx', meta, items };
  }

  async function resolveTweet(id) {
    let noMedia = false;
    let sawRateLimit = false;

    // 1) fxtwitter (primario)
    try {
      const r = await fetchJson('https://api.fxtwitter.com/status/' + encodeURIComponent(id));
      if (r.status === 404 || r.status === 410 || (r.data && r.data.code === 404)) throw new AppError('not_found');
      if (r.status === 429) throw new AppError('rate');
      if (r.ok && r.data && r.data.code === 200 && r.data.tweet) {
        const norm = normalizeFx(r.data.tweet);
        if (norm) return norm;
        noMedia = true;
      }
    } catch (err) {
      if (err instanceof AppError && err.code === 'not_found') throw err;
      if (err instanceof AppError && err.code === 'rate') sawRateLimit = true;
    }

    // 2) vxtwitter (fallback)
    try {
      const r = await fetchJson('https://api.vxtwitter.com/Twitter/status/' + encodeURIComponent(id));
      if (r.status === 429) {
        sawRateLimit = true;
      } else if (r.data && typeof r.data === 'object' && r.data.tweetID) {
        const norm = normalizeVx(r.data);
        if (norm) return norm;
        noMedia = true;
      }
    } catch (err) {
      /* se ignora: se decide abajo */
    }

    if (noMedia) throw new AppError('no_media');
    throw new AppError(sawRateLimit ? 'rate' : 'network');
  }

  /* ------------------------------------------------------------------------
     Tema e idioma
     ------------------------------------------------------------------------ */

  function applyTheme(theme, persist) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = state.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#070b18' : '#4f46e5');
    if (persist) {
      try { localStorage.setItem(STORAGE.theme, state.theme); } catch (err) { /* modo privado */ }
    }
  }

  function applyLanguage() {
    const dict = STRINGS[state.lang] || STRINGS.es;
    document.documentElement.lang = state.lang;
    document.title = dict.metaTitle;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key] != null) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.dataset.i18nHtml;
      if (dict[key] != null) el.innerHTML = dict[key];
    });

    els.tweetUrl.placeholder = dict.placeholder;
    els.clearBtn.setAttribute('aria-label', dict.clear);
    els.clearBtn.title = dict.clear;
    els.pasteBtn.title = dict.pasteTitle;
    els.langBtn.textContent = state.lang === 'es' ? 'EN' : 'ES';
    els.langBtn.setAttribute('aria-label', dict.langAria);
    els.themeBtn.setAttribute('aria-label', dict.themeAria);
    els.previewClose.setAttribute('aria-label', dict.close);

    updateSubmitLabel();
    renderRecent();
    if (state.lastErrorKey) showFormError(state.lastErrorKey);
    if (state.current && !state.loading) renderResults(state.current, false);
  }

  /* ------------------------------------------------------------------------
     Mensajes, carga, toasts
     ------------------------------------------------------------------------ */

  let toastTimer = null;

  function toast(message, kind) {
    els.toast.textContent = message;
    els.toast.classList.toggle('is-warn', kind === 'warn');
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 3600);
  }

  function showFormError(key) {
    state.lastErrorKey = key || null;
    if (!key) {
      els.formMsg.hidden = true;
      els.formMsg.innerHTML = '';
      els.inputWrap.classList.remove('has-error');
      return;
    }
    els.formMsg.innerHTML = ICONS.alert + '<span>' + esc(t(key)) + '</span>';
    els.formMsg.hidden = false;
    els.inputWrap.classList.add('has-error');
  }

  function updateSubmitLabel() {
    const label = els.submitBtn.querySelector('.btn-label');
    if (label) label.textContent = t(state.loading ? 'searching' : 'submit');
  }

  function skeletonHtml() {
    return (
      '<div class="skeleton-card" aria-hidden="true">' +
        '<div class="skeleton-media"></div>' +
        '<div class="skeleton-body">' +
          '<div class="sk-line w40"></div>' +
          '<div class="sk-line w90"></div>' +
          '<div class="sk-line w70"></div>' +
          '<div class="sk-block"></div>' +
          '<div class="sk-block"></div>' +
          '<div class="sk-block"></div>' +
        '</div>' +
      '</div>'
    );
  }

  function setLoading(on) {
    state.loading = on;
    els.submitBtn.disabled = on;
    els.submitBtn.classList.toggle('is-loading', on);
    updateSubmitLabel();
    if (on) {
      els.resultsSection.innerHTML = skeletonHtml();
      els.resultsSection.hidden = false;
    }
  }

  /* ------------------------------------------------------------------------
     Render de resultados
     ------------------------------------------------------------------------ */

  function decorateVariants(item) {
    const list = item.variants
      .slice()
      .sort((a, b) => (b.bitrate - a.bitrate) || ((b.w * b.h) - (a.w * a.h)));
    list.forEach((v, i) => {
      if (list.length === 1) v.tier = 'only';
      else if (i === 0) v.tier = 'best';
      else if (i === list.length - 1) v.tier = 'low';
      else v.tier = 'mid';
    });
    return list;
  }

  function renderCard(item, idx) {
    const vlist = decorateVariants(item);
    const thumb = item.thumbnail
      ? '<img class="media-img" src="' + esc(item.thumbnail) + '" alt="" loading="lazy" referrerpolicy="no-referrer" draggable="false">'
      : '';
    const typeLabel = item.type === 'gif' ? t('chipGif') : t('chipVideo');
    const dur = item.durationMs > 0 ? '<span class="chip chip-dur">' + esc(fmtDuration(item.durationMs)) + '</span>' : '';
    const quote = item.fromQuote
      ? '<p class="quote-note">' + ICONS.quote + '<span>' + esc(t('quoteFrom', { user: item.quoteAuthor || '…' })) + '</span></p>'
      : '';

    const variantsHtml = vlist.map((v) => {
      const tierKey = v.tier === 'best' ? 'qBest' : v.tier === 'mid' ? 'qMid' : v.tier === 'low' ? 'qLow' : 'qOnly';
      const parts = [t('mp4')];
      if (v.bitrate > 0) parts.push(t('mbps', { v: nf(v.bitrate / 1e6, 1) }));
      else parts.push('H.264');
      const est = estimateSize(v, item.durationMs);
      if (est > 0) parts.push('~' + fmtBytes(est));
      const dims = v.w && v.h ? (v.w + ' × ' + v.h) : t('unknownRes');
      return (
        '<li class="variant' + (v.tier === 'best' ? ' is-best' : '') + '" data-url="' + esc(v.url) + '">' +
          '<div class="variant-main">' +
            '<div class="variant-dims">' +
              '<span class="res">' + esc(dims) + '</span>' +
              '<span class="qbadge q-' + v.tier + '">' + esc(t(tierKey)) + '</span>' +
            '</div>' +
            '<div class="variant-sub">' + esc(parts.join(' · ')) + '</div>' +
          '</div>' +
          '<div class="variant-actions">' +
            '<button type="button" class="icon-action" data-action="copy" title="' + esc(t('copyLink')) + '" aria-label="' + esc(t('copyLink')) + '">' + ICONS.link + '</button>' +
            '<button type="button" class="dl-btn' + (v.tier === 'best' ? ' primary' : '') + '" data-action="download">' + ICONS.download + '<span class="dl-label">' + esc(t('download')) + '</span></button>' +
          '</div>' +
          '<div class="progress-track" aria-hidden="true"><i></i></div>' +
        '</li>'
      );
    }).join('');

    return (
      '<article class="result-card" style="animation-delay:' + Math.min(idx * 70, 280) + 'ms">' +
        '<div class="media-box" role="button" tabindex="0" data-idx="' + idx + '" aria-label="' + esc(t('previewTitle')) + '">' +
          thumb +
          '<div class="media-shade"></div>' +
          '<span class="chip chip-type">' + esc(typeLabel) + '</span>' +
          dur +
          '<span class="play-badge">' + ICONS.play + '</span>' +
        '</div>' +
        '<div class="result-body">' +
          renderMeta() +
          quote +
          '<h3 class="variants-title">' + esc(t('variantsTitle')) + '</h3>' +
          '<ul class="variants">' + variantsHtml + '</ul>' +
        '</div>' +
      '</article>'
    );
  }

  let currentMeta = null;

  function renderMeta() {
    const meta = currentMeta || {};
    const author = meta.author || {};
    const avatar = author.avatar
      ? '<img class="avatar" src="' + esc(author.avatar) + '" alt="" loading="lazy" referrerpolicy="no-referrer">'
      : '<span class="avatar" aria-hidden="true"></span>';
    const date = meta.date ? '<span class="tweet-date">' + esc(fmtDate(meta.date)) + '</span>' : '';
    const text = meta.text ? '<p class="tweet-text">' + esc(meta.text) + '</p>' : '';
    return (
      '<div class="tweet-meta">' +
        avatar +
        '<div class="who"><strong>' + esc(author.name || author.handle || 'X') + '</strong>' +
        '<span>' + (author.handle ? '@' + esc(author.handle) : '') + '</span></div>' +
        date +
      '</div>' +
      text
    );
  }

  function renderResults(result, scrollTo) {
    const meta = result.meta || {};
    const author = meta.author || {};
    currentMeta = meta;
    const handle = (author.handle || '').replace(/[^a-zA-Z0-9_]/g, '');
    const postUrl = (meta.id && handle) ? ('https://x.com/' + handle + '/status/' + meta.id) : '';
    const head =
      '<div class="results-head">' +
        '<h2>' + esc(t('resultsTitle')) + '</h2>' +
        (postUrl ? '<a href="' + esc(postUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t('openOnX')) + ' ' + ICONS.external + '</a>' : '') +
      '</div>';
    const cards = result.items.map((item, idx) => renderCard(item, idx)).join('');
    els.resultsSection.innerHTML = head + cards;
    els.resultsSection.hidden = false;
    if (scrollTo) {
      requestAnimationFrame(() => {
        const rect = els.resultsSection.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.55) {
          els.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Recientes (localStorage)
     ------------------------------------------------------------------------ */

  function loadRecent() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE.recent) || '[]');
      if (Array.isArray(raw)) {
        return raw.filter((r) => r && /^\d{1,25}$/.test(String(r.id))).slice(0, 6);
      }
    } catch (err) { /* ignorar */ }
    return [];
  }

  function saveRecent() {
    try { localStorage.setItem(STORAGE.recent, JSON.stringify(state.recent)); } catch (err) { /* ignorar */ }
  }

  function addRecent(result) {
    const meta = result.meta || {};
    if (!meta.id) return;
    const author = meta.author || {};
    const entry = {
      id: meta.id,
      handle: (author.handle || '').replace(/[^a-zA-Z0-9_]/g, ''),
      avatar: twimgUrl(author.avatar),
      url: (author.handle ? 'https://x.com/' + encodeURIComponent(author.handle) : 'https://x.com/i/web') + '/status/' + meta.id,
    };
    state.recent = [entry].concat(state.recent.filter((r) => r.id !== entry.id)).slice(0, 6);
    saveRecent();
    renderRecent();
  }

  function renderRecent() {
    if (!state.recent.length) {
      els.recentWrap.hidden = true;
      els.recentList.innerHTML = '';
      return;
    }
    els.recentWrap.hidden = false;
    els.recentList.innerHTML = state.recent.map((r) => {
      const label = r.handle ? '@' + esc(r.handle) : '#' + esc(r.id);
      const avatarImg = twimgUrl(r.avatar)
        ? '<img src="' + esc(r.avatar) + '" alt="" referrerpolicy="no-referrer">'
        : '<span class="recent-fallback" aria-hidden="true"></span>';
      return '<button type="button" class="recent-chip" data-id="' + esc(r.id) + '" data-url="' + esc(r.url) + '" title="' + label + '">' + avatarImg + '<span>' + label + '</span></button>';
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Búsqueda
     ------------------------------------------------------------------------ */

  function clearResults() {
    state.current = null;
    currentMeta = null;
    els.resultsSection.hidden = true;
    els.resultsSection.innerHTML = '';
  }

  async function runSearch(rawInput) {
    if (state.loading) return;
    const id = extractTweetId(rawInput);
    if (!id) {
      clearResults();
      showFormError('errInvalid');
      els.tweetUrl.focus();
      return;
    }
    showFormError(null);
    currentMeta = null;
    setLoading(true);
    try {
      const result = await resolveTweet(id);
      state.current = result;
      setLoading(false);
      addRecent(result);
      renderResults(result, true);
    } catch (err) {
      setLoading(false);
      clearResults();
      const code = err && err.code;
      const key = code === 'not_found' ? 'errNotFound'
        : code === 'no_media' ? 'errNoMedia'
        : code === 'rate' ? 'errRate'
        : code === 'network' || code === 'timeout' ? 'errNetwork'
        : 'errGeneric';
      showFormError(key);
    }
  }

  /* ------------------------------------------------------------------------
     Descarga
     ------------------------------------------------------------------------ */

  function findVariant(url) {
    if (!state.current) return null;
    for (const item of state.current.items) {
      for (const variant of item.variants) {
        if (variant.url === url) return { item, variant, meta: state.current.meta || {} };
      }
    }
    return null;
  }

  function buildFilename(found) {
    const { item, variant, meta } = found;
    const author = meta.author || {};
    const handle = (author.handle || 'x').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase() || 'x';
    const suffix = item.type === 'gif' ? '_gif' : '';
    const dims = (variant.w && variant.h) ? ('_' + variant.w + 'x' + variant.h) : '';
    return 'cliptweet_' + handle + '_' + (meta.id || 'video') + suffix + dims + '.mp4';
  }

  async function downloadVariant(found, btn, row) {
    if (btn.classList.contains('is-busy')) return;
    const variant = found.variant;
    const label = btn.querySelector('.dl-label');
    const bar = row.querySelector('.progress-track i');
    const filename = buildFilename(found);

    const setProgress = (ratio) => {
      const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
      if (bar) bar.style.width = pct + '%';
      if (label) label.textContent = t('downloading') + ' ' + pct + '%';
    };

    btn.classList.add('is-busy');
    row.classList.add('is-downloading');
    row.classList.remove('is-done');
    if (label) label.textContent = t('downloading');

    try {
      const resp = await fetch(variant.url, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!resp.ok) throw new Error('http_' + resp.status);
      const total = Number(resp.headers.get('content-length')) || 0;
      const mime = resp.headers.get('content-type') || 'video/mp4';
      let blob;

      if (resp.body && typeof resp.body.getReader === 'function') {
        const reader = resp.body.getReader();
        const chunks = [];
        let received = 0;
        let lastPaint = 0;
        for (;;) {
          const step = await reader.read();
          if (step.done) break;
          chunks.push(step.value);
          received += step.value.length;
          const now = performance.now();
          if (total && now - lastPaint > 80) {
            lastPaint = now;
            setProgress(received / total);
          }
        }
        blob = new Blob(chunks, { type: mime });
      } else {
        blob = await resp.blob();
      }

      if (!blob || !blob.size) throw new Error('empty');
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 120000);

      row.classList.add('is-done');
      if (bar) bar.style.width = '100%';
      if (label) label.textContent = t('saved');
      toast(t('toastSaved'));
      setTimeout(() => {
        row.classList.remove('is-done');
        if (label) label.textContent = t('download');
        if (bar) bar.style.width = '0%';
      }, 2400);
    } catch (err) {
      // Fallback: abrir el MP4 directo de la CDN en una pestaña nueva
      openExternal(variant.url);
      toast(t('toastFallback'), 'warn');
    } finally {
      btn.classList.remove('is-busy');
      row.classList.remove('is-downloading');
      if (!row.classList.contains('is-done')) {
        if (label) label.textContent = t('download');
        if (bar) bar.style.width = '0%';
      }
    }
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        toast(t('copied'));
        return;
      }
      throw new Error('no_clipboard');
    } catch (err) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (ok) toast(t('copied'));
        else toast(t('copyFail'), 'warn');
      } catch (err2) {
        toast(t('copyFail'), 'warn');
      }
    }
  }

  /* ------------------------------------------------------------------------
     Vista previa
     ------------------------------------------------------------------------ */

  // Abre una URL externa sin Referer (video.twimg.com responde 403 si el
  // Referer no es de x.com/twitter.com o si falta en un contexto no permitido).
  function openExternal(url) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function openPreview(idx) {
    const result = state.current;
    const item = result && result.items[idx];
    if (!item) return;
    const best = decorateVariants(item)[0];
    if (!best || !isVideoCdnUrl(best.url)) return;
    if (typeof els.previewDialog.showModal !== 'function') {
      openExternal(best.url);
      return;
    }
    els.previewVideo.src = best.url;
    try {
      els.previewDialog.showModal();
    } catch (err) {
      openExternal(best.url);
      return;
    }
    const p = els.previewVideo.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }

  function closePreview() {
    if (els.previewDialog.open) els.previewDialog.close();
  }

  /* ------------------------------------------------------------------------
     Eventos
     ------------------------------------------------------------------------ */

  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    runSearch(els.tweetUrl.value);
  });

  els.tweetUrl.addEventListener('input', () => {
    els.clearBtn.hidden = !els.tweetUrl.value;
    if (state.lastErrorKey) showFormError(null);
  });

  els.clearBtn.addEventListener('click', () => {
    els.tweetUrl.value = '';
    els.clearBtn.hidden = true;
    showFormError(null);
    els.tweetUrl.focus();
  });

  els.pasteBtn.addEventListener('click', async () => {
    let text = '';
    try {
      if (!navigator.clipboard || !navigator.clipboard.readText) throw new Error('unsupported');
      text = await navigator.clipboard.readText();
    } catch (err) {
      toast(t('toastPasteDenied'), 'warn');
      els.tweetUrl.focus();
      return;
    }
    text = (text || '').trim();
    if (!text) {
      toast(t('toastPasteEmpty'), 'warn');
      return;
    }
    els.tweetUrl.value = text;
    els.clearBtn.hidden = false;
    showFormError(null);
    if (!state.loading && extractTweetId(text)) runSearch(text);
    else els.tweetUrl.focus();
  });

  els.resultsSection.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('button[data-action]');
    if (actionBtn) {
      const row = actionBtn.closest('.variant');
      if (!row) return;
      const url = row.dataset.url || '';
      const action = actionBtn.dataset.action;
      if (action === 'copy') {
        copyText(url);
        return;
      }
      const found = findVariant(url);
      if (found) downloadVariant(found, actionBtn, row);
      return;
    }
    const mediaBox = e.target.closest('.media-box');
    if (mediaBox) {
      const idx = Number(mediaBox.dataset.idx);
      if (Number.isInteger(idx)) openPreview(idx);
    }
  });

  els.resultsSection.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const mediaBox = e.target.closest('.media-box');
    if (!mediaBox) return;
    e.preventDefault();
    const idx = Number(mediaBox.dataset.idx);
    if (Number.isInteger(idx)) openPreview(idx);
  });

  els.recentList.addEventListener('click', (e) => {
    const chip = e.target.closest('.recent-chip');
    if (!chip) return;
    const url = chip.dataset.url || '';
    els.tweetUrl.value = url;
    els.clearBtn.hidden = false;
    if (!state.loading) runSearch(url);
  });

  els.recentClear.addEventListener('click', () => {
    state.recent = [];
    saveRecent();
    renderRecent();
  });

  els.previewClose.addEventListener('click', closePreview);
  els.previewDialog.addEventListener('click', (e) => {
    if (e.target === els.previewDialog) closePreview();
  });
  els.previewDialog.addEventListener('close', () => {
    try { els.previewVideo.pause(); } catch (err) { /* ignorar */ }
    els.previewVideo.removeAttribute('src');
    try { els.previewVideo.load(); } catch (err) { /* ignorar */ }
  });

  els.themeBtn.addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
  });

  els.langBtn.addEventListener('click', () => {
    state.lang = state.lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem(STORAGE.lang, state.lang); } catch (err) { /* ignorar */ }
    applyLanguage();
  });

  /* ------------------------------------------------------------------------
     Inicio
     ------------------------------------------------------------------------ */

  function init() {
    // Idioma inicial: guardado > idioma del navegador (es => español, resto => inglés)
    let savedLang = null;
    try { savedLang = localStorage.getItem(STORAGE.lang); } catch (err) { /* ignorar */ }
    if (savedLang === 'es' || savedLang === 'en') {
      state.lang = savedLang;
    } else {
      const nav = (navigator.language || 'es').toLowerCase();
      state.lang = nav.indexOf('es') === 0 ? 'es' : 'en';
    }

    // Tema inicial: guardado > preferencia del sistema (por defecto claro)
    let savedTheme = null;
    try { savedTheme = localStorage.getItem(STORAGE.theme); } catch (err) { /* ignorar */ }
    let prefersDark = false;
    try { prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (err) { /* ignorar */ }
    applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : (prefersDark ? 'dark' : 'light'), false);

    state.recent = loadRecent();
    applyLanguage();
  }

  init();
})();
