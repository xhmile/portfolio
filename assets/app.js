/* ============================================================
   XMILE — archive
   One file. No build step. Reads everything from content/content.json.
   ?edit  → in-page editor (upload a video straight into a tile).
   ============================================================ */
(() => {
'use strict';

/* ---------- config ----------------------------------------------------
   Set BACKEND to your Worker URL to store data + video in Cloudflare R2.
   Leave it empty and edit mode still works locally: changes live in your
   browser and you download content.json by hand. Nothing can break the
   public site, because the public site only ever reads content.json.
--------------------------------------------------------------------- */
const CONFIG = {
  // Where content.json is published from the editor.
  //   GITHUB — commits straight to a repo. Cloudflare Pages redeploys on push,
  //            and it is the one place a person and an assistant can both write.
  //   BACKEND — a Cloudflare Worker, used for uploading video into R2.
  // Either can be empty. With both empty everything still works locally.
  GITHUB: {
    repo:   'xhmile/portfolio',
    branch: 'main',
    path:   'content/content.json'
  },
  BACKEND: '',
  // Deliberately empty: the Worker returns a full URL for everything it
  // stores, so uploads carry their own address. Filling this in would also
  // prefix the paths already committed under media/ and break them.
  MEDIA_BASE: '',
  HOVER_DELAY: 90,        // ms before a hovered tile starts
  FADE: 260,              // ms audio fade
  HOVER_VOLUME: .5        // clear but controlled sound for hover previews
};

/* Temporary stills make the design review feel complete before every final
   video is uploaded. They remain replaceable slots in edit mode. */
const DESIGN_POSTERS = [
  'media/studies/frame-01.jpg','media/studies/frame-02.jpg','media/studies/frame-03.jpg',
  'media/studies/frame-04.jpg','media/studies/frame-05.jpg','media/studies/frame-06.jpg',
  'media/studies/frame-07.jpg','media/studies/frame-08.jpg','media/studies/frame-09.jpg',
  'media/studies/frame-10.jpg','media/studies/frame-11.jpg','media/studies/frame-12.jpg',
  'media/studies/frame-13.jpg','media/studies/frame-14.jpg','media/studies/frame-15.jpg',
  'media/studies/frame-16.jpg','media/studies/frame-17.jpg','media/studies/frame-18.jpg',
  'media/studies/frame-19.jpg','media/studies/frame-20.jpg','media/studies/frame-21.jpg',
  'media/studies/frame-22.jpg','media/studies/frame-23.jpg'
];
const DESIGN_TITLES = [
  'Trace Field','Particle Body','Vector Bloom','Signal Skin','Black Current','Spatial Noise',
  'Botanical Scan','Liquid Frame','Motion Study','Obsidian Host','Synthetic Body','Dark Matter',
  'Membrane','Iridescent Vision','Cold Structure','Residual Light','Comet Study','Flow Diagram',
  'Double Exposure','Frame Shift','Mapped Space','Pierce Study','Format Index'
];

/* Curated from the September 2026 source batch. Originals stay outside the
   site; these entries point only to trimmed, compressed portfolio copies. */
const CURATED_WORKS = [
  {id:'w01',title:'Filament',family:'reactive',technique:'Audio-reactive',year:2026,src:'media/works/w01.mp4',poster:'media/posters/w01.jpg',duration:11,previewStart:.2},
  {id:'w02',title:'Drift',family:'reactive',technique:'Audio-reactive',year:2026,src:'media/works/w02.mp4',poster:'media/posters/w02.jpg',duration:9,previewStart:.2},
  {id:'w03',title:'Fish Index',family:'reactive',technique:'Visual study',year:2026,src:'media/works/w03.mp4',poster:'media/posters/w03.jpg',duration:10,previewStart:.2},
  {id:'w04',title:'Pierce',family:'reactive',technique:'Audio-reactive',year:2026,src:'media/works/w04.mp4',poster:'media/posters/w04.jpg',duration:22,previewStart:0},
  {id:'w05',title:'Noise Bloom',family:'reactive',technique:'Audio-reactive',year:2026,src:'media/works/w05.mp4',poster:'media/posters/w05.jpg',duration:7,previewStart:.1},
  {id:'w06',title:'Ghost Bloom',family:'reactive',technique:'Audio-reactive',year:2026,src:'media/works/w06.mp4',poster:'media/posters/w06.jpg',duration:9,previewStart:.2},
  {id:'w07',title:'Fragments',family:'reactive',technique:'Visual study',year:2026,src:'media/works/w07.mp4',poster:'media/posters/w07.jpg',duration:7,previewStart:.1},
  {id:'w08',title:'Particle Body',family:'reactive',technique:'Audio-reactive',year:2026,src:'media/works/w08.mp4',poster:'media/posters/w08.jpg',duration:15,previewStart:.2},
  {id:'w09',title:'Current',family:'reactive',technique:'Audio-reactive',year:2026,src:'media/works/w09.mp4',poster:'media/posters/w09.jpg',duration:10,previewStart:.2},
  {id:'w10',title:'Impact',family:'reactive',technique:'Audio-reactive',year:2026,src:'media/works/w10.mp4',poster:'media/posters/w10.jpg',duration:8,previewStart:.1},
  {id:'w11',title:'Black Shell',family:'hybrid',technique:'Experimental video',year:2026,src:'media/works/w11.mp4',poster:'media/posters/w11.jpg',duration:15,previewStart:.2},
  {id:'w12',title:'Silhouette',family:'hybrid',technique:'Experimental video',year:2026,src:'media/works/w12.mp4',poster:'media/posters/w12.jpg',duration:10,previewStart:.2},
  {id:'w13',title:'Particle Field',family:'experimental',technique:'Audio-reactive',year:2026,src:'media/works/w13.mp4',poster:'media/posters/w13.jpg',duration:15,previewStart:.2},
  {id:'w14',title:'Cold Structure',family:'experimental',technique:'Visual study',year:2026,src:'media/works/w14.mp4',poster:'media/posters/w14.jpg',duration:8,previewStart:.1},
  {id:'w15',title:'Residual Figure',family:'experimental',technique:'Visual study',year:2026,src:'media/works/w15.mp4',poster:'media/posters/w15.jpg',duration:14,previewStart:.2},
  {id:'w16',title:'Signal Skin',family:'experimental',technique:'Audio-reactive',year:2026,src:'media/works/w16.mp4',poster:'media/posters/w16.jpg',duration:14,previewStart:.2},
  {id:'w17',title:'Night Sequence',family:'video',technique:'Experimental video',year:2026,src:'media/works/w17.mp4',poster:'media/posters/w17.jpg',duration:13,previewStart:.2},
  {id:'w18',title:'Blue Vessel',family:'video',technique:'Experimental video',year:2026,src:'media/works/w18.mp4',poster:'media/posters/w18.jpg',duration:9,previewStart:.2},
  {id:'w19',title:'Iridescence',family:'video',technique:'Experimental video',year:2026,src:'media/works/w19.mp4',poster:'media/posters/w19.jpg',duration:15,previewStart:.2},
  {id:'w20',title:'Storm',family:'video',technique:'Audio-reactive',year:2026,src:'media/works/w20.mp4',poster:'media/posters/w20.jpg',duration:13,previewStart:.2},
  {id:'w21',title:'Red Matter',family:'loops',technique:'Audio-reactive',year:2026,src:'media/works/w21.mp4',poster:'media/posters/w21.jpg',duration:15,previewStart:.2},
  {id:'w22',title:'Blue Matter',family:'loops',technique:'Audio-reactive',year:2026,src:'media/works/w22.mp4',poster:'media/posters/w22.jpg',duration:15,previewStart:.2},
  {id:'w23',title:'Obsidian Fluid',family:'loops',technique:'Experimental video',year:2026,src:'media/works/w23.mp4',poster:'media/posters/w23.jpg',duration:15,previewStart:.2},
  {id:'w24',title:'Liquid Field',family:'loops',technique:'Experimental video',year:2026,src:'media/works/w24.mp4',poster:'media/posters/w24.jpg',duration:15,previewStart:.2}
].map(w => Object.assign({engine:'',fit:'cover',span:1}, w));

function prepareDesignSlots() {
  const existing = new Map((DATA.works || []).map(w => [w.id, w]));
  DATA.site = Object.assign({}, DATA.site, {
    wordmark: 'VOS', tagline: 'Vision of Sound',
    nav: ['Work', 'Matter', 'AI video', 'Contact'],
    socials: 'Instagram · Vimeo · Soundcloud', copyright: '© 2026 VOS / Vospitanik'
  });
  DATA.hero = Object.assign({}, DATA.hero, {
    kicker: 'VOS · VISION OF SOUND · SELECTED WORK',
    headline: 'Visual work', headlineAccent: 'by Vospitanik.',
    lede: 'Audio-reactive visuals and experimental digital work — developed individually for each project and format.'
  });
  const order = [
    // Monochrome particle / reactive series
    'w01','w02','w04','w05','w06','w07','w08','w09','w10','w15',
    // Other realtime and material studies
    'w13','w14','w16','w21','w22','w23',
    // AI and hybrid video, kept as a separate collection
    'w03','w11','w12','w17','w18','w19','w20','w24'
  ];
  DATA.works = order.map(id => Object.assign(
    {},
    CURATED_WORKS.find(w => w.id === id),
    existing.get(id) || {},
    { id }
  ));
}

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pad2 = n => String(n).padStart(2, '0');
const mmss = s => { s = Math.max(0, Math.round(s || 0)); return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60); };
const dig = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const url = p => {
  if (!p) return '';
  if (/^(https?:|blob:|data:)/.test(p)) return p;
  return BLOBS.get(p) || CONFIG.MEDIA_BASE + p;
};

let DATA = null;
let OFFLINE = false;              // opened as a file:// page

/* Grab the baked-in copy immediately, while the DOM is still intact. Reading
   it later is not safe: any code path that rewrites document.body would take
   the tag with it. */
const BOOTSTRAP = (() => {
  const tag = document.getElementById('bootstrap');
  if (!tag) return null;
  try { return JSON.parse(tag.textContent); }
  catch (e) { console.warn('[xmile] baked-in content is not valid JSON:', e.message); return null; }
})();

/* ---------------------------------------------------------------------
   Local media store.
   With no backend configured, an uploaded file would otherwise vanish the
   moment the tab reloads. So it goes into IndexedDB under the exact path the
   deployed site will use — 'media/w03.mp4' — and url() prefers the local copy
   when one exists. That means content.json is deploy-ready either way: the
   paths in it are real paths, not temporary blob handles.
--------------------------------------------------------------------- */
const BLOBS = new Map();          // path -> object URL
const idb = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise(res => {
      let rq;
      try { rq = indexedDB.open('xmile', 1); } catch (e) { return res(null); }
      rq.onupgradeneeded = () => rq.result.createObjectStore('media');
      rq.onsuccess = () => { this.db = rq.result; res(this.db); };
      rq.onerror = () => res(null);
    });
  },
  async put(key, blob) {
    const db = await this.open(); if (!db) return false;
    return new Promise(res => {
      const tx = db.transaction('media', 'readwrite');
      tx.objectStore('media').put(blob, key);
      tx.oncomplete = () => res(true);
      tx.onerror = () => res(false);
    });
  },
  async del(key) {
    const db = await this.open(); if (!db) return;
    const tx = db.transaction('media', 'readwrite');
    tx.objectStore('media').delete(key);
  },
  async all() {
    const db = await this.open(); if (!db) return [];
    return new Promise(res => {
      const out = [];
      const tx = db.transaction('media', 'readonly');
      const st = tx.objectStore('media');
      const kq = st.getAllKeys(), vq = st.getAll();
      tx.oncomplete = () => { kq.result.forEach((k, i) => out.push([k, vq.result[i]])); res(out); };
      tx.onerror = () => res([]);
    });
  }
};
async function loadBlobs() {
  for (const [k, blob] of await idb.all()) {
    if (blob instanceof Blob) BLOBS.set(k, URL.createObjectURL(blob));
  }
}

/* localStorage throws on a file:// origin in some browsers — never let it
   take the page down with it */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
let VIEW = [];                 // works after filtering
let filter = 'all';
let soundOn = true;
let gestureSeen = false;
let autoplayGranted = false;
let autoplayBlocked = false;
const EDIT = new URLSearchParams(location.search).has('edit');

/* ---------- toast ---------- */
let toastT;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ============================================================
   LOAD
   ============================================================ */
async function load() {
  await loadBlobs();

  // a locally-edited copy always wins while you are editing
  const local = store.get('xmile:draft');
  if (local) { try { DATA = JSON.parse(local); } catch (e) { /* broken draft, ignore */ } }

  // the published file is the source of truth
  if (!DATA) {
    try {
      const r = await fetch('content/content.json', { cache: 'no-cache' });
      if (r.ok) DATA = await r.json();
    } catch (e) { /* file:// blocks this — the copy baked into the page covers it */ }
  }

  // fallback: the copy baked into the page, so opening the file directly works
  if (!DATA && BOOTSTRAP) { DATA = BOOTSTRAP; OFFLINE = true; }

  // Published editor saves live in the media backend. Ignore legacy content
  // without a revision, so an old upload can never overwrite the packaged
  // design before the owner makes the first intentional save here.
  if (!local && CONFIG.BACKEND) {
    try {
      const r = await fetch(CONFIG.BACKEND + '/content', { cache: 'no-cache' });
      if (r.ok) {
        const remote = await r.json();
        if ((+remote.editorRevision || 0) > (+DATA.editorRevision || 0)) DATA = remote;
      }
    } catch (e) { /* the packaged content remains a complete fallback */ }
  }

  if (!DATA) {
    document.body.innerHTML = '<p style="padding:40px 22px;color:#9C9C99;font:11px JB,monospace">' +
      'No content found. Unzip the folder first, then open index.html.</p>';
    return;
  }
  render();
  if (EDIT) startEditor();
}

/* ============================================================
   RENDER
   ============================================================ */
function render() {
  // plain text bindings
  $$('[data-t]').forEach(el => { const v = dig(DATA, el.dataset.t); if (v != null) el.textContent = v; });

  const navTargets = { Work: '#work', Index: '#work', Reel: '#work', Matter: '#matter', Formats: '#formats', 'AI video': '#frequencies', Contact: '#contact' };
  $('#nav').innerHTML = (DATA.site.nav || []).map(n =>
    `<a href="${navTargets[n] || '#work'}">${esc(n)}</a>`).join('');
  const mail = $('#mailLink');
  if (mail) { mail.textContent = DATA.site.email || ''; mail.href = 'mailto:' + (DATA.site.email || ''); }
  const direct = $('#directMail');
  const directText = $('#directMailText');
  if (direct) direct.href = 'mailto:' + (DATA.site.email || '');
  if (directText) directText.textContent = DATA.site.email || '';

  // single calm hero reel; the varied archive begins directly below
  const hv = $('#heroVid');
  const wantMobile = matchMedia('(max-width:760px)').matches && DATA.hero.videoMobile;
  const src = url(wantMobile ? DATA.hero.videoMobile : DATA.hero.video);
  if (hv.dataset.src !== src) { hv.dataset.src = src; hv.src = src; }
  if (DATA.hero.poster) hv.poster = url(DATA.hero.poster);
  hv.play().catch(() => {});

  // stats — auto values are computed, never typed by hand
  const real = DATA.works.filter(w => w.src);
  const totalSec = real.reduce((a, w) => a + (+w.duration || 0), 0);
  const stats = $('#stats');
  if (stats) stats.innerHTML = (DATA.stats || []).map(s => {
    let v = s.value;
    if (v === 'auto:count') v = real.length ? String(real.length) : '—';
    else if (v === 'auto:runtime') v = totalSec ? mmss(totalSec) : '—';
    return `<div><span class="lb">${esc(s.label)}</span><b>${esc(v)}</b></div>`;
  }).join('');
  $('#workCount').textContent = `${real.length} works`;

  renderWall();
  renderFormatCollage();
  setupBrief();
}

let briefReady = false;
function setupBrief() {
  if (briefReady) return;
  const form = $('#briefForm');
  if (!form) return;
  briefReady = true;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const subject = 'Visual commission — new project';
    const body = [
      `Reply via: ${fd.get('contact') || ''}`,
      `Material / reference: ${fd.get('source') || 'Not attached yet'}`,
      '',
      `Task:`,
      String(fd.get('idea') || '')
    ].join('\n');
    location.href = `mailto:${DATA.site.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

function famName(id) {
  const f = (DATA.families || []).find(x => x.id === id);
  return f ? f.name : (id || '');
}

function renderWall() {
  VIEW = DATA.works.slice();
  const tile = (w, i) => {
    const playable = !!w.src;
    const study = !playable && !!w.poster;
    const empty = !playable && !w.poster;
    const sub = playable
      ? String(w.technique || '').toLowerCase()
      : 'layout preview · replace with video';
    const fp = w.focus != null ? ` style="object-position:50% ${+w.focus}%"` : '';
    return `<article class="t ${w.fit === 'contain' ? 'contain' : 'cover'} ${study ? 'study' : ''} ${empty ? 'empty' : ''}"
        data-i="${i}" data-id="${esc(w.id)}" ${EDIT ? 'draggable="true"' : ''}>
      <div class="media">${w.poster ? `<img src="${esc(url(w.poster))}" alt="${esc(w.title)}"${fp}
        loading="eager" fetchpriority="${i < 10 ? 'high' : 'auto'}" decoding="async" onerror="this.style.visibility='hidden'">` : ''}</div>
      <span class="n">${pad2(i + 1)}</span>
      ${w.family ? `<span class="fam">${esc(famName(w.family))}</span>` : ''}
      <div class="wv">${Array.from({ length: 16 }, () => '<i></i>').join('')}</div>
      <div class="pl"></div>
      <div class="cap"><b>${esc(w.title || 'Untitled')}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>
      ${EDIT ? `<div class="tedit"><div class="btns">${!playable
        ? '<button class="plus" data-act="upload" title="Upload a video">+</button>'
        : '<button class="b" data-act="edit">Edit</button><button class="b" data-act="upload">Replace file</button>'}
        </div></div>` : ''}
    </article>`;
  };

  const groups = [
    { el: $('#wallSelected'), from: 0, to: 10 },
    { el: $('#wallMatter'), from: 10, to: 16 },
    { el: $('#wallFrequency'), from: 16, to: VIEW.length }
  ];
  groups.forEach(g => {
    if (!g.el) return;
    g.el.innerHTML = VIEW.slice(g.from, g.to).map((w, j) => tile(w, g.from + j)).join('');
    $$('.t', g.el).forEach(bindTile);
    if (EDIT) bindTileEditing(g.el);
  });
}

function renderFormatCollage() {
  const el = $('#formatCollage');
  if (!el) return;
  const items = [
    ['media/posters/w12.jpg', '9:16 / vertical'],
    ['media/posters/w24.jpg', '16:9 / wide'],
    ['media/posters/w19.jpg', '1:1 / square'],
    ['media/posters/w18.jpg', '9:16 / portrait'],
    ['media/posters/w11.jpg', '4:5 / social'],
    ['media/posters/w08.jpg', '9:16 / extended'],
    ['media/posters/w17.jpg', '1:1 / object'],
    ['media/posters/w03.jpg', 'custom / multi-frame']
  ];
  el.innerHTML = items.map(([src, label]) =>
    `<figure class="format-shot"><img src="${esc(url(src))}" alt="${esc(label)}" loading="eager" decoding="async"><span>${esc(label)}</span></figure>`
  ).join('');
}

/* ============================================================
   HOVER PLAYBACK WITH SOUND
   One element plays at a time. Try quiet audible autoplay first;
   if the browser rejects it, retry muted and wait for a real gesture.
   ============================================================ */
let active = null;      // { tile, video, fadeTimer }
let hoverTimer = null;

function setSound(on) {
  soundOn = on;
  const b = $('#sndBtn');
  const audible = on && (gestureSeen || autoplayGranted);
  b.classList.toggle('on', audible);
  b.classList.toggle('waiting', on && !audible);
  b.setAttribute('aria-pressed', String(audible));
  $('#sndLbl').textContent = on
    ? (audible ? 'Sound / on' : (autoplayBlocked ? 'Enable sound' : 'Sound / auto'))
    : 'Sound / off';
  $('#heroHint').textContent = on
    ? (audible ? 'Hover a piece — it plays with its own sound' : (autoplayBlocked ? 'Browser blocked sound — click once to enable it' : 'Hover a piece — sound starts automatically when allowed'))
    : 'Sound is off';
  if (active) fadeTo(active.video, audible ? CONFIG.HOVER_VOLUME : 0);
  const playerVideo = $('#plVid');
  if (playerVideo && $('#player').classList.contains('open')) {
    const audible = on && (gestureSeen || autoplayGranted);
    clearInterval(playerVideo._fade);
    playerVideo.muted = !audible;
    playerVideo.volume = audible ? 1 : 0;
  }
  $$('.t').forEach(t => t.classList.toggle('muted-hint', !on));
  const prompt = $('#soundPrompt');
  if (prompt) {
    const showPrompt = on && autoplayBlocked && !gestureSeen;
    prompt.classList.toggle('show', showPrompt);
    prompt.setAttribute('aria-hidden', String(!showPrompt));
    prompt.tabIndex = showPrompt ? 0 : -1;
  }
}

function fadeTo(v, target) {
  if (!v) return;
  clearInterval(v._fade);
  const from = v.volume, steps = Math.max(1, Math.round(CONFIG.FADE / 30));
  let i = 0;
  v.muted = false;
  v._fade = setInterval(() => {
    i++;
    v.volume = clamp(from + (target - from) * (i / steps), 0, 1);
    if (i >= steps) { clearInterval(v._fade); if (target === 0) v.muted = true; }
  }, 30);
}

function stopVideoNow(video, remove = false) {
  if (!video) return;
  clearInterval(video._fade);
  video.muted = true;
  video.volume = 0;
  try { video.pause(); } catch (e) {}
  if (remove) {
    try { video.removeAttribute('src'); video.load(); video.remove(); } catch (e) {}
  }
}

function stopActive() {
  clearTimeout(hoverTimer);
  hoverTimer = null;
  if (!active) return;
  const { tile, video } = active;
  active = null;
  tile.classList.remove('live');
  stopVideoNow(video, true);
  if (tile._wv) { clearInterval(tile._wv); tile._wv = null; }
}

function playTile(tile, w) {
  if (!w.src || $('#player').classList.contains('open')) return;
  stopActive();
  const v = document.createElement('video');
  v.src = url(w.src);
  v.playsInline = true; v.loop = true; v.preload = 'auto';
  v.controlsList = 'nodownload noplaybackrate';
  v.disablePictureInPicture = true;
  v.muted = !soundOn;
  v.volume = soundOn ? CONFIG.HOVER_VOLUME : 0;
  if (w.focus != null) v.style.objectPosition = `50% ${+w.focus}%`;
  tile.querySelector('.media').appendChild(v);
  const session = { tile, video: v };
  active = session;

  const start = +w.previewStart || 0;
  const seekTo = t => { try { (v.fastSeek ? v.fastSeek(t) : (v.currentTime = t)); } catch (e) {} };
  const go = () => {
    if (active !== session || $('#player').classList.contains('open')) {
      stopVideoNow(v, true);
      return;
    }
    const dur = isFinite(v.duration) ? v.duration : Infinity;
    const wantStart = start > 0 && start < dur - .3;
    if (wantStart) seekTo(start);
    let started = false;
    const markStarted = audibleStart => {
      if (started) return;
      started = true;
      if (active !== session || $('#player').classList.contains('open')) {
        stopVideoNow(v, true);
        return;
      }
      // some containers ignore a seek issued before playback — reapply once
      if (wantStart && v.currentTime < start - .4) seekTo(start);
      tile.classList.add('live');
      if (audibleStart && !gestureSeen) {
        autoplayGranted = true;
        autoplayBlocked = false;
        setSound(true);
      } else if (soundOn && (gestureSeen || autoplayGranted)) {
        fadeTo(v, CONFIG.HOVER_VOLUME);
      }
      // waveform bars — decorative, cheap, no audio graph needed
      const bars = $$('.wv i', tile);
      tile._wv = setInterval(() => {
        bars.forEach(b => b.style.height = (18 + Math.random() * 80).toFixed(0) + '%');
      }, 110);
    };
    v.play().then(() => {
      markStarted(soundOn && !v.muted && v.volume > 0);
    }).catch(() => {
      if (active !== session || $('#player').classList.contains('open')) return;
      // Audible autoplay was refused. Retry muted so the hover visual still works.
      autoplayGranted = false;
      autoplayBlocked = soundOn && !gestureSeen;
      setSound(soundOn);
      clearInterval(v._fade);
      v.muted = true;
      v.volume = 0;
      v.play().then(() => markStarted(false)).catch(() => {
        if (active === session) stopActive();
      });
    });
  };
  if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
}

function bindTile(tile) {
  const w = VIEW[+tile.dataset.i];
  if (!w) return;

  if (!EDIT && w.src) {
    tile.addEventListener('mouseenter', () => {
      if ($('#player').classList.contains('open')) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => playTile(tile, w), CONFIG.HOVER_DELAY);
    });
    tile.addEventListener('mouseleave', () => {
      clearTimeout(hoverTimer);
      if (active && active.tile === tile) stopActive();
    });
    tile.addEventListener('click', e => {
      if (e.target.closest('.tedit')) return;
      openPlayer(DATA.works.indexOf(w));
    });
    // touch: first tap previews with sound, second opens the player
    tile.addEventListener('touchstart', () => {
      if ($('#player').classList.contains('open')) return;
      if (!(active && active.tile === tile)) { playTile(tile, w); }
    }, { passive: true });
  }
}

/* ============================================================
   FULLSCREEN PLAYER
   ============================================================ */
let plIndex = -1;
function fitPlayerVideo() {
  const player = $('#player');
  const stage = $('.stage', player);
  const v = $('#plVid');
  if (!player.classList.contains('open') || !stage || !v.videoWidth || !v.videoHeight) return;

  const style = getComputedStyle(stage);
  const availableWidth = Math.max(1, stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
  const availableHeight = Math.max(1, stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom));
  const desktopCap = Math.min(availableHeight, innerHeight * .72, 760);
  const maxHeight = matchMedia('(max-width:760px)').matches ? availableHeight : desktopCap;
  const ratio = v.videoWidth / v.videoHeight;

  let height = Math.min(maxHeight, availableWidth / ratio);
  let width = height * ratio;
  if (width > availableWidth) {
    width = availableWidth;
    height = width / ratio;
  }

  v.style.width = Math.floor(width) + 'px';
  v.style.height = Math.floor(height) + 'px';
  v.dataset.orientation = ratio < .9 ? 'portrait' : ratio > 1.1 ? 'landscape' : 'square';
}
function openPlayer(i) {
  const w = DATA.works[i]; if (!w || !w.src) return;
  plIndex = i;
  stopActive();
  $('#plTitle').textContent = w.title || 'Untitled';
  $('#plIdx').textContent = pad2(i + 1) + ' / ' + pad2(DATA.works.length);
  $('#plMeta').textContent = [w.technique, w.engine, w.year, mmss(w.duration)].filter(Boolean).join(' · ');
  $('#plFam').textContent = famName(w.family);
  const v = $('#plVid');
  stopVideoNow(v);
  v.src = url(w.src); v.currentTime = 0;
  const audible = soundOn && gestureSeen;
  v.muted = !audible; v.volume = audible ? 1 : 0;
  $('#player').classList.add('open');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(fitPlayerVideo);
  v.play().catch(() => {});
}
function closePlayer() {
  stopActive();
  const v = $('#plVid');
  stopVideoNow(v);
  try { v.currentTime = 0; v.removeAttribute('src'); v.load(); } catch (e) {}
  $('#player').classList.remove('open');
  document.body.style.overflow = '';
  plIndex = -1;
}
function step(d) {
  const playable = DATA.works.map((w, i) => ({ w, i })).filter(x => x.w.src);
  if (!playable.length) return;
  let at = playable.findIndex(x => x.i === plIndex);
  at = (at + d + playable.length) % playable.length;
  openPlayer(playable[at].i);
}

/* ============================================================
   BOOT
   ============================================================ */
function boot() {
  $('#soundPrompt').addEventListener('pointerdown', e => {
    e.stopPropagation();
    gestureSeen = true;
    autoplayGranted = false;
    autoplayBlocked = false;
    setSound(true);
    if (active) {
      active.video.muted = false;
      fadeTo(active.video, CONFIG.HOVER_VOLUME);
      active.video.play().catch(() => {});
    }
  });
  $('#sndBtn').onclick = e => {
    e.stopPropagation();
    if (!gestureSeen) {
      const wasAudible = soundOn && autoplayGranted;
      gestureSeen = true;
      autoplayBlocked = false;
      setSound(wasAudible ? false : true);
      return;
    }
    setSound(!soundOn);
  };
  $('#plClose').onclick = closePlayer;
  $('#plPrev').onclick = () => step(-1);
  $('#plNext').onclick = () => step(1);
  $('#plVid').addEventListener('loadedmetadata', fitPlayerVideo);
  $('#plVid').addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('contextmenu', e => {
    if (e.target.closest('video, .t .media')) e.preventDefault();
  });
  $('#player').addEventListener('click', e => { if (e.target.id === 'player') closePlayer(); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#coverPicker').classList.contains('open')) {
      closeCoverPicker();
      return;
    }
    if (e.key === 'Escape') closePlayer();
    if ($('#player').classList.contains('open')) {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    }
  });
  // the one gesture that unlocks audio
  addEventListener('pointerdown', e => {
    if (gestureSeen || e.target.closest('#sndBtn')) return;
    gestureSeen = true;
    autoplayBlocked = false;
    setSound(soundOn);
  }, { once: true });
  addEventListener('resize', () => {
    fitPlayerVideo();
    const hv = $('#heroVid');
    if (!hv) return;
    const want = url(matchMedia('(max-width:760px)').matches && DATA.hero.videoMobile
      ? DATA.hero.videoMobile : DATA.hero.video);
    if (hv.dataset.src !== want) { hv.dataset.src = want; hv.src = want; hv.play().catch(() => {}); }
  });
  setSound(true);
  load();
}

/* ============================================================
   EDIT MODE
   Everything below only runs on ?edit and never ships behaviour
   to the public page.
   ============================================================ */
let dirty = false;
function markDirty(v = true) {
  dirty = v;
  $('#eDot').classList.toggle('dirty', v);
  // Locally there is nothing to save by hand — every edit is written to this
  // browser as it happens. "dirty" only ever means "not published yet".
  const live = store.get('xmile:repo') || CONFIG.GITHUB.repo || CONFIG.BACKEND;
  $('#eStatus').textContent = live
    ? (v ? 'edited · press Save to publish' : 'published')
    : 'kept in this browser · nothing published anywhere yet';
}
function saveDraft() {
  const ok = store.set('xmile:draft', JSON.stringify(DATA));
  markDirty(true);
  if (!ok) $('#eStatus').textContent = 'this browser refuses to store the draft — use Download content.json';
}

/* Whether uploads survive is a question about storage, not about the URL
   scheme. Chrome allows both localStorage and IndexedDB on a file:// page, so
   the editor works by double-clicking — probe instead of assuming. */
async function reportStorage() {
  const el = $('#eStatus');
  const repo = store.get('xmile:repo') || CONFIG.GITHUB.repo;
  if (repo) { el.textContent = 'publishes to ' + repo; return; }
  if (CONFIG.BACKEND) { el.textContent = 'connected to backend'; return; }
  const canText = store.set('xmile:probe', '1');
  store.del('xmile:probe');
  const canFiles = !!(await idb.open());
  el.textContent = canText && canFiles
    ? 'local — kept in this browser, not published yet'
    : canText ? 'text is kept, but this browser will not store video'
    : 'this browser stores nothing — use Download content.json';
}

function startEditor() {
  document.body.classList.add('edit');
  reportStorage();

  // make copy editable in place
  $$('[data-t]').forEach(el => {
    el.contentEditable = 'true';
    el.addEventListener('blur', () => {
      const path = el.dataset.t.split('.');
      let o = DATA; while (path.length > 1) o = o[path.shift()];
      o[path[0]] = el.textContent.trim();
      saveDraft();
    });
  });
  $$('#heroCols .lb, #heroCols p').forEach((el, k) => {
    el.contentEditable = 'true';
    el.addEventListener('blur', () => {
      const idx = Math.floor(k / 2), key = k % 2 === 0 ? 'label' : 'value';
      DATA.hero.columns[idx][key] = el.textContent.trim();
      saveDraft();
    });
  });

  $('#eExit').onclick = () => { location.href = location.pathname; };
  $('#eAdd').onclick = () => { addEmptySlot(); };
  $('#eCovers').onclick = openCoverPicker;
  $('#eExport').onclick = exportJson;
  $('#eFiles').onclick = downloadMedia;
  $('#eSave').onclick = publish;
  $('#eHero').onclick = () => pickFile(f => uploadHero(f));

  $('#dlgX').onclick = closeDlg;
  $('#dlgOk').onclick = commitDlg;
  $('#dlgDel').onclick = deleteCurrent;
  $('#dfFile').onchange = e => { if (e.target.files[0]) loadIntoDlg(e.target.files[0]); };
  $('#pf').oninput = e => { $('#pfT').textContent = (+e.target.value).toFixed(1); seekPreview(+e.target.value); };
  $('#hs').oninput = e => { $('#hsT').textContent = (+e.target.value).toFixed(1); };
  $('#coverClose').onclick = closeCoverPicker;
  $('#coverSave').onclick = savePickedCovers;
  toast('Edit mode — click a + to upload');
}

/* ---------- quick cover picker ---------- */
const pickedCovers = new Map();

function openCoverPicker() {
  stopActive();
  const picker = $('#coverPicker');
  const grid = $('#coverGrid');
  const works = DATA.works.filter(w => w.src);
  pickedCovers.clear();
  $('#coverCount').textContent = '0 selected';
  grid.innerHTML = works.map(w => {
    const i = DATA.works.indexOf(w);
    const at = clamp(+w.posterTime || Math.min((+w.duration || 1) * .3, 8), 0, Math.max(.1, +w.duration || 1));
    return `<article class="cover-card" data-id="${esc(w.id)}">
      <div class="cover-frame">
        <video muted playsinline preload="metadata" poster="${esc(url(w.poster || ''))}"></video>
        <button type="button" class="cover-pick">Use this frame</button>
      </div>
      <div class="cover-meta"><strong>${pad2(i + 1)} / ${esc(w.title || 'Untitled')}</strong><output>${at.toFixed(1)}s</output></div>
      <input type="range" min="0" max="${Math.max(.1, +w.duration || 1)}" step="0.05" value="${at}" aria-label="Choose frame for ${esc(w.title || 'Untitled')}">
      <span class="cover-state">Drag, then release to select</span>
    </article>`;
  }).join('');

  $$('.cover-card', grid).forEach(card => {
    const w = DATA.works.find(x => x.id === card.dataset.id);
    const v = $('video', card);
    const range = $('input[type=range]', card);
    const src = url(w.src);
    if (/^https?:/i.test(src) && !src.startsWith(location.origin)) v.crossOrigin = 'anonymous';
    v.src = src;
    const seek = () => {
      const t = +range.value;
      $('output', card).textContent = t.toFixed(1) + 's';
      try { v.currentTime = t; } catch (e) {}
    };
    v.addEventListener('loadedmetadata', () => {
      range.max = Math.max(.1, v.duration || +w.duration || 1).toFixed(2);
      seek();
    }, { once: true });
    range.oninput = seek;
    range.onchange = () => capturePickedCover(w, v, card, +range.value);
    $('.cover-pick', card).onclick = () => capturePickedCover(w, v, card, +range.value);
  });

  picker.classList.add('open');
  picker.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function waitForFrame(v, time) {
  return new Promise((resolve, reject) => {
    const done = () => { cleanup(); requestAnimationFrame(() => requestAnimationFrame(resolve)); };
    const fail = () => { cleanup(); reject(new Error('frame unavailable')); };
    const cleanup = () => {
      v.removeEventListener('seeked', done);
      v.removeEventListener('error', fail);
    };
    v.addEventListener('seeked', done, { once: true });
    v.addEventListener('error', fail, { once: true });
    try { v.currentTime = time; } catch (e) { fail(); }
    if (!v.seeking && Math.abs(v.currentTime - time) < .08) done();
  });
}

async function capturePickedCover(w, v, card, time) {
  const state = $('.cover-state', card);
  state.textContent = 'Capturing…';
  try {
    await waitForFrame(v, time);
    if (!v.videoWidth) throw new Error('video not ready');
    const width = 720;
    const height = Math.max(1, Math.round(width * v.videoHeight / v.videoWidth));
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    canvas.getContext('2d').drawImage(v, 0, 0, width, height);
    const blob = await new Promise((resolve, reject) => {
      try { canvas.toBlob(b => b ? resolve(b) : reject(new Error('capture failed')), 'image/jpeg', .86); }
      catch (e) { reject(e); }
    });
    pickedCovers.set(w.id, { blob, time });
    card.classList.add('selected');
    state.textContent = 'Selected';
    $('#coverCount').textContent = pickedCovers.size + ' selected';
  } catch (e) {
    card.classList.add('failed');
    state.textContent = 'Cannot capture this file';
  }
}

function closeCoverPicker() {
  const picker = $('#coverPicker');
  picker.classList.remove('open');
  picker.setAttribute('aria-hidden', 'true');
  $$('#coverGrid video').forEach(v => stopVideoNow(v));
  document.body.style.overflow = '';
}

async function savePickedCovers() {
  if (!pickedCovers.size) { toast('Choose at least one frame'); return; }
  const btn = $('#coverSave');
  btn.disabled = true;
  try {
    let done = 0;
    for (const [id, picked] of pickedCovers) {
      const w = DATA.works.find(x => x.id === id);
      if (!w) continue;
      $('#coverCount').textContent = `saving ${++done} / ${pickedCovers.size}`;
      w.poster = await put(`posters/${w.id}.jpg`, picked.blob);
      w.posterTime = picked.time;
    }
    saveDraft();
    render();
    await publish();
    closeCoverPicker();
    toast('Covers published');
  } catch (e) {
    $('#coverCount').textContent = 'save failed';
    toast(e.message || 'Cover save failed');
  } finally {
    btn.disabled = false;
  }
}

function addEmptySlot() {
  DATA.works.push({
    id: 'n' + Date.now().toString(36), title: 'Untitled',
    family: (DATA.families[0] || {}).id || 'reactive', technique: 'Audio-reactive', engine: '',
    year: new Date().getFullYear(), src: '', poster: '', duration: 0, previewStart: 0,
    fit: 'cover', placeholder: true
  });
  saveDraft(); render();
}

function bindTileEditing(wall) {
  $$('.tedit [data-act]', wall).forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      const tile = btn.closest('.t');
      const w = VIEW[+tile.dataset.i];
      // one dialog for everything: the file field lives inside it, so a
      // cancelled system picker cannot leave you staring at nothing
      openDlg(w, null);
      if (btn.dataset.act === 'upload') setTimeout(() => $('#dfFile').click(), 60);
    };
  });

  // drag to reorder
  let src = null;
  $$('.t', wall).forEach(t => {
    t.addEventListener('dragstart', e => { src = t; t.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; });
    t.addEventListener('dragend', () => { src = null; $$('.t').forEach(x => x.classList.remove('drag', 'over')); });
    t.addEventListener('dragover', e => { e.preventDefault(); if (src && src !== t) t.classList.add('over'); });
    t.addEventListener('dragleave', () => t.classList.remove('over'));
    t.addEventListener('drop', e => {
      e.preventDefault(); t.classList.remove('over');
      if (!src || src === t) return;
      const a = DATA.works.indexOf(VIEW[+src.dataset.i]);
      const b = DATA.works.indexOf(VIEW[+t.dataset.i]);
      DATA.works.splice(b, 0, DATA.works.splice(a, 1)[0]);
      saveDraft(); render();
    });
    // drop a file straight onto a tile
    t.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); });
    t.addEventListener('drop', e => {
      const f = e.dataTransfer.files && e.dataTransfer.files[0];
      if (f && f.type.startsWith('video/')) { e.preventDefault(); openDlg(VIEW[+t.dataset.i], f); }
    });
  });
}

function pickFile(cb) {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = 'video/*';
  i.onchange = () => { if (i.files[0]) cb(i.files[0]); };
  i.click();
}

/* ---------- the upload / poster dialog ---------- */
let dlgWork = null, dlgFile = null, dlgBlobUrl = null;

function openDlg(w, file) {
  dlgWork = w; dlgFile = null;
  $('#dlgTitle').textContent = file ? 'Upload into slot ' + pad2(DATA.works.indexOf(w) + 1) : 'Edit work';
  $('#dfFamily').innerHTML = DATA.families.map(f =>
    `<option value="${f.id}" ${f.id === w.family ? 'selected' : ''}>${esc(f.name)}</option>`).join('');
  $('#dfTitle').value = w.title === 'Untitled' ? '' : (w.title || '');
  $('#dfTech').value = w.technique || 'Realtime';
  $('#dfEngine').value = w.engine || '';
  $('#dfYear').value = w.year || new Date().getFullYear();
  $('#dfFit').value = w.fit || 'cover';
  $('#dfSpan').value = String(+w.span === 2 ? 2 : 1);
  $('#dlgDel').style.display = 'inline-block';
  $('#dlgStatus').textContent = '';
  const dv = $('#dv');
  dv.removeAttribute('src'); dv.load();
  if (file) loadIntoDlg(file);
  else if (w.src) { dv.src = url(w.src); setRanges(w.duration || 0, w.previewStart || 0); }
  $('#dlg').classList.add('open');
}

function loadIntoDlg(file) {
  dlgFile = file;
  if (dlgBlobUrl) URL.revokeObjectURL(dlgBlobUrl);
  dlgBlobUrl = URL.createObjectURL(file);
  const dv = $('#dv');
  dv.src = dlgBlobUrl;
  const mb = (file.size / 1048576).toFixed(1);
  dv.addEventListener('loadedmetadata', () => {
    setRanges(dv.duration, Math.min(dv.duration * .25, 20));
    const vert = dv.videoHeight > dv.videoWidth;
    $('#dfFit').value = vert ? 'cover' : 'contain';
    $('#dfSpan').value = vert ? '1' : '2';
    $('#dfInfo').textContent = `${dv.videoWidth}×${dv.videoHeight} · ${mmss(dv.duration)} · ${mb} MB` +
      (vert ? ' · vertical' : ' · horizontal, will sit letterboxed in the tile');
    if (!dv.videoWidth) $('#dfInfo').textContent = 'This browser cannot decode the file (HEVC?). Export H.264.';
  }, { once: true });
  dv.addEventListener('error', () => {
    $('#dfInfo').textContent = 'Cannot decode this file. Export H.264 .mp4 from Resolve and try again.';
  }, { once: true });
}

function setRanges(dur, hoverAt) {
  dur = Math.max(0.1, dur || 0.1);
  const pf = $('#pf'), hs = $('#hs');
  pf.max = dur.toFixed(1); hs.max = dur.toFixed(1);
  pf.value = Math.min(dur * .3, dur).toFixed(1);
  hs.value = Math.min(hoverAt, dur).toFixed(1);
  $('#pfT').textContent = (+pf.value).toFixed(1);
  $('#hsT').textContent = (+hs.value).toFixed(1);
  seekPreview(+pf.value);
}
function seekPreview(t) { const dv = $('#dv'); try { dv.currentTime = t; } catch (e) {} }

/* Drawing a cross-origin video onto a canvas taints it, and toBlob() then
   throws. That happens whenever a work already stored on the media host is
   reopened, so a failure here must not take the whole save down with it —
   the existing poster simply stands. */
function grabPoster() {
  const dv = $('#dv');
  if (!dv.videoWidth) return Promise.resolve(null);
  try {
    const W = 720, H = Math.round(W * dv.videoHeight / dv.videoWidth);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    c.getContext('2d').drawImage(dv, 0, 0, W, H);
    return new Promise(res => {
      try { c.toBlob(b => res(b), 'image/jpeg', .84); } catch (e) { res(null); }
    });
  } catch (e) {
    return Promise.resolve(null);
  }
}

function closeDlg() { $('#dlg').classList.remove('open'); dlgWork = null; dlgFile = null; }

async function commitDlg() {
  if (!dlgWork) return;
  const w = dlgWork;
  w.title = $('#dfTitle').value.trim() || 'Untitled';
  w.family = $('#dfFamily').value;
  w.technique = $('#dfTech').value;
  w.engine = $('#dfEngine').value.trim();
  w.year = +$('#dfYear').value || new Date().getFullYear();
  w.fit = $('#dfFit').value;
  w.span = +$('#dfSpan').value === 2 ? 2 : 1;
  w.previewStart = +$('#hs').value || 0;

  const posterBlob = await grabPoster();

  if (dlgFile) {
    const dv = $('#dv');
    w.duration = Math.round(dv.duration || 0);
    $('#dlgStatus').textContent = 'uploading…';
    try {
      const ext = (dlgFile.name.match(/\.(mp4|webm|mov|m4v)$/i) || ['.mp4'])[0].toLowerCase();
      const vName = `${w.id}${ext === '.mov' || ext === '.m4v' ? '.mp4' : ext}`;
      w.src = await put(vName, dlgFile, p => $('#dlgStatus').textContent = 'uploading ' + p + '%');
      if (posterBlob) w.poster = await put(`posters/${w.id}.jpg`, posterBlob);
      delete w.placeholder;
    } catch (e) {
      $('#dlgStatus').textContent = 'upload failed: ' + e.message;
      return;
    }
  } else if (posterBlob) {
    try { w.poster = await put(`posters/${w.id}.jpg`, posterBlob); } catch (e) {}
  }

  saveDraft(); render(); closeDlg(); toast('Work saved');
}

function deleteCurrent() {
  if (!dlgWork) return;
  if (!confirm('Delete "' + (dlgWork.title || 'Untitled') + '" from the archive?')) return;
  const gone = dlgWork.src;
  DATA.works.splice(DATA.works.indexOf(dlgWork), 1);
  if (gone && !/^(https?:|blob:|data:)/.test(gone)) {
    idb.del(gone); const u = BLOBS.get(gone); if (u) URL.revokeObjectURL(u); BLOBS.delete(gone);
  }
  saveDraft(); render(); closeDlg(); toast('Deleted');
}

async function uploadHero(file) {
  toast('Uploading hero…');
  try {
    DATA.hero.video = await put('hero/hero.mp4', file, p => $('#eStatus').textContent = 'hero ' + p + '%');
    delete DATA.hero.videoMobile;
    saveDraft(); render(); toast('Hero replaced');
  } catch (e) { toast('Hero upload failed'); }
}

/* ---------- storage ----------
   With a backend: PUT through the Worker into R2, returns a public URL.
   Without one: keep the file in this browser session so you can see the
   result immediately, and warn that it is not published.
------------------------------- */
/* GitHub's contents API refuses very large files, and base64 inflates a
   file by a third on the way there. Stay well inside the limit and say so
   plainly rather than letting the upload fail halfway. */
const GH_MAX_BYTES = 45 * 1024 * 1024;

async function put(name, blob, onProgress) {
  const path = 'media/' + name;

  if (!CONFIG.BACKEND) {
    // Posters are tiny — inline them, so content.json alone shows the wall.
    if (/\.(jpg|png)$/i.test(name)) { if (onProgress) onProgress(100); return await blobToDataUrl(blob); }

    // Keep a local copy first: the tile plays immediately, and the draft
    // survives a reload even if the commit below never happens.
    const ok = await idb.put(path, blob);
    if (ok) {
      const old = BLOBS.get(path); if (old) URL.revokeObjectURL(old);
      BLOBS.set(path, URL.createObjectURL(blob));
    }

    // With a repository configured, the video is committed straight into it,
    // so the published site serves it and nothing has to be uploaded by hand.
    if (ghRepo()) {
      if (blob.size > GH_MAX_BYTES) {
        throw new Error(
          `${(blob.size / 1048576).toFixed(0)} MB is over the 45 MB limit. ` +
          `Re-export H.264 capped at 8000 kbps — that is roughly 1 MB per second, ` +
          `so anything under 45 seconds fits.`
        );
      }
      await putToGithub(path, blob, onProgress);
      return path;
    }

    if (!ok) { toast('Browser refused to store the file'); return URL.createObjectURL(blob); }
    if (onProgress) onProgress(100);
    return path;
  }

  const r = await fetch(CONFIG.BACKEND + '/sign?key=' + encodeURIComponent(path), {
    headers: { 'x-xmile-key': token() }
  });
  if (!r.ok) throw new Error('sign ' + r.status);
  const { uploadUrl, publicUrl } = await r.json();
  await xhrPut(uploadUrl, blob, onProgress);
  return publicUrl;
}
function blobToDataUrl(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(new Error('read failed'));
    r.readAsDataURL(blob);
  });
}
function xhrPut(u, blob, onProgress) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest();
    x.open('PUT', u);
    // The upload URL already carries the key as a query parameter, but the
    // Worker gates every route on the header before the upload route gets to
    // read that parameter. Send both so either check is satisfied.
    x.setRequestHeader('x-xmile-key', token());
    x.upload.onprogress = e => { if (e.lengthComputable && onProgress) onProgress(Math.round(e.loaded / e.total * 100)); };
    x.onload = () => (x.status < 300 ? res() : rej(new Error('put ' + x.status)));
    x.onerror = () => rej(new Error('network'));
    x.send(blob);
  });
}
/* Credentials are entered once on admin.html and only read here. Prompting
   mid-action asked for the wrong one at the worst moment and gave nowhere to
   correct it; sending the person to the panel does both. */
function token() {
  const t = store.get('xmile:token');
  if (!t) throw new Error('media password not set — open admin.html and fill in section 2');
  return t;
}

async function publish() {
  if (CONFIG.BACKEND) return publishToWorker();
  if (ghRepo()) return publishToGithub();
  exportJson();
  toast('No repository set — downloaded content.json instead');
}

/* ---------- GitHub ----------
   content.json is committed straight to the repo. Cloudflare Pages redeploys
   on push, so the live site follows within about half a minute. This is also
   the one place another person — or an assistant — can write to without ever
   touching this computer.
--------------------------------- */
const gh = {
  api: (path, opts = {}) => fetch('https://api.github.com/repos/' + ghRepo() + path, {
    ...opts,
    headers: {
      accept: 'application/vnd.github+json',
      authorization: 'Bearer ' + ghToken(),
      ...(opts.headers || {})
    }
  })
};
function ghToken() {
  const t = (store.get('xmile:gh') || '').trim();
  if (!t) throw new Error('GitHub token not set — open admin.html and fill in section 1');
  return t;
}

/* Asked for once and remembered, so nobody has to edit a config file. */
function ghRepo() {
  if (CONFIG.GITHUB.repo) return CONFIG.GITHUB.repo;
  let r = store.get('xmile:repo');
  if (!r) {
    r = prompt('Repository, in the form username/xmile') || '';
    r = r.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/$/, '');
    if (r) store.set('xmile:repo', r);
  }
  return r;
}

async function publishToGithub() {
  const { branch, path } = CONFIG.GITHUB;
  const el = $('#eStatus');
  el.textContent = 'publishing to github…';
  try {
    // the current file's sha is required, otherwise GitHub rejects the write
    let sha = null;
    const cur = await gh.api(`/contents/${path}?ref=${branch}`);
    if (cur.ok) sha = (await cur.json()).sha;
    // Only 401 means the credential itself is bad. GitHub also answers 403 for
    // rate limiting and for a token whose scope is too narrow — discarding a
    // working key over either of those is worse than reporting it.
    else if (cur.status === 401) {
      store.del('xmile:gh');
      throw new Error('token rejected — set a new one on admin.html');
    }
    else if (cur.status === 403) {
      throw new Error('github refused (403) — rate limit, or the token lacks Contents: write');
    }

    const body = JSON.stringify(DATA, null, 2);
    const r = await gh.api(`/contents/${path}`, {
      method: 'PUT',
      body: JSON.stringify({
        message: 'content: update from the editor',
        content: b64utf8(body),
        branch,
        ...(sha ? { sha } : {})
      })
    });
    if (!r.ok) throw new Error((await r.json()).message || r.status);

    store.del('xmile:draft');
    markDirty(false);
    el.textContent = 'published — live in about 30 seconds';
    toast('Published to the repo');
  } catch (e) {
    el.textContent = 'publish failed: ' + e.message;
  }
}

/* btoa() only handles latin1, and the copy is full of em dashes */
function b64utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach(b => bin += String.fromCharCode(b));
  return btoa(bin);
}

/* String.fromCharCode(...bytes) blows the call stack on anything video-sized,
   so walk the buffer in chunks. */
async function b64binary(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const CHUNK = 0x8000;
  let bin = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin);
}

/* Commit one media file into the repository. The published site then serves
   it from its own origin, which is why src stays a plain relative path. */
async function putToGithub(path, blob, onProgress) {
  const { branch } = CONFIG.GITHUB;
  if (onProgress) onProgress(5);

  // GitHub needs the current sha to overwrite an existing file.
  let sha = null;
  const cur = await gh.api(`/contents/${path}?ref=${branch}`);
  if (cur.ok) sha = (await cur.json()).sha;
  else if (cur.status === 401) {
    store.del('xmile:gh');
    throw new Error('token rejected — set a new one on admin.html');
  }
  else if (cur.status === 403) {
    throw new Error('github refused (403) — rate limit, or the token lacks Contents: write');
  }

  const content = await b64binary(blob);
  if (onProgress) onProgress(40);

  const r = await gh.api(`/contents/${path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message: 'media: ' + path.split('/').pop(),
      content,
      branch,
      ...(sha ? { sha } : {})
    })
  });
  if (!r.ok) {
    let msg = r.status;
    try { msg = (await r.json()).message || msg; } catch (e) {}
    throw new Error(String(msg));
  }
  if (onProgress) onProgress(100);
}

async function publishToWorker() {
  $('#eStatus').textContent = 'publishing…';
  try {
    DATA.editorRevision = Date.now();
    const r = await fetch(CONFIG.BACKEND + '/content', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', 'x-xmile-key': token() },
      body: JSON.stringify(DATA, null, 2)
    });
    if (!r.ok) throw new Error(r.status);
    store.del('xmile:draft');
    markDirty(false); toast('Published — live for everyone');
  } catch (e) { $('#eStatus').textContent = 'publish failed: ' + e.message; }
}

/* ---------- zip (STORE method, no compression, no dependency) ----------
   Video is already compressed, so there is nothing to gain from deflating
   it, and a tiny hand-rolled encoder keeps the "no build step" promise. */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function u16(v) { return new Uint8Array([v & 255, (v >>> 8) & 255]); }
function u32(v) { return new Uint8Array([v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]); }
function concatBytes(arrs) {
  let len = 0; for (const a of arrs) len += a.length;
  const out = new Uint8Array(len);
  let o = 0; for (const a of arrs) { out.set(a, o); o += a.length; }
  return out;
}
async function makeZip(entries) {
  const now = new Date();
  const dTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const dDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts = [], central = [];
  let offset = 0;
  for (const { name, blob } of entries) {
    const buf = new Uint8Array(await blob.arrayBuffer());
    const crc = crc32(buf);
    const nameBytes = new TextEncoder().encode(name);
    const local = concatBytes([
      u32(0x04034b50), u16(20), u16(0), u16(0), u16(dTime), u16(dDate),
      u32(crc), u32(buf.length), u32(buf.length), u16(nameBytes.length), u16(0), nameBytes
    ]);
    parts.push(local, buf);
    const localOffset = offset;
    offset += local.length + buf.length;
    central.push(concatBytes([
      u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(dTime), u16(dDate),
      u32(crc), u32(buf.length), u32(buf.length), u16(nameBytes.length),
      u16(0), u16(0), u16(0), u16(0), u32(0), u32(localOffset), nameBytes
    ]));
  }
  const centralBytes = concatBytes(central);
  const eocd = concatBytes([
    u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length),
    u32(centralBytes.length), u32(offset), u16(0)
  ]);
  return new Blob([...parts, centralBytes, eocd], { type: 'application/zip' });
}

/* One zip: content/content.json plus every video, each named with the exact
   relative path the site expects — unzip straight on top of the project
   folder and everything lands where it belongs. */
async function downloadMedia() {
  const files = await idb.all();
  const entries = [{
    name: 'content/content.json',
    blob: new Blob([JSON.stringify(DATA, null, 2)], { type: 'application/json' })
  }];
  for (const [key, blob] of files) entries.push({ name: key, blob });

  toast('Zipping…');
  const zip = await makeZip(entries);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(zip);
  a.download = 'xmile-export.zip';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Unzip on top of the xmile-site folder — done');
}

function exportJson() {
  const b = new Blob([JSON.stringify(DATA, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = 'content.json'; a.click();
  toast('content.json downloaded — put it in content/');
}

document.readyState === 'loading' ? addEventListener('DOMContentLoaded', boot) : boot();
})();
