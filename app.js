(() => {
  'use strict';

  const W = 1200, H = 1500;           // drawing resolution (4:5 page)
  const SIZES = [8, 18, 34];           // crayon widths in canvas pixels
  const STICKER_SIZES = [80, 140, 220];
  const MAX_UNDO = 12;
  const MAX_TWINKLES = 2500;
  const COLORS = [
    '#ff4d4d', '#ff9f1c', '#ffd93d', '#a8e05f', '#2ec27e', '#20c9b6',
    '#a8e6ff', '#4cc9f0', '#3a86ff', '#1d3557', '#8338ec', '#c8a2ff',
    '#ff8fc7', '#ff2e93', '#ffd6b8', '#e0a878', '#8b5a2b', '#ffffff',
    '#9aa0a6', '#222222', 'gold', 'silver', 'rainbow',
  ];
  const SPECIAL = { gold: '#f5c542', silver: '#c9d1dc' };
  const STICKERS = ['💖', '⭐', '🌟', '✨', '🌸', '🌷', '🦋', '🦄', '🌈', '👑', '🎀', '💎',
    '🧁', '🍓', '🍭', '🍦', '🐱', '🐰', '🐶', '🐠', '🐚', '❄️', '☃️', '🎈', '🌙', '☀️', '🐞', '🍒', '🌺', '🧸'];

  const $ = (s) => document.querySelector(s);
  const gallery = $('#gallery'), studio = $('#studio');
  const paper = $('#paper'), canvas = $('#paint'), linesImg = $('#lines');
  const ctx = canvas.getContext('2d');
  const tw = $('#twinkle'), tctx = tw.getContext('2d');

  const state = { tool: 'brush', color: '#4cc9f0', size: 1, sticker: '💖' };
  let page = null;        // {id, name, src (image url or null)}
  let lineImage = null;   // loaded line-art image
  let walls = null;       // Uint8Array, 1 where a black line is
  let undoStack = [];
  let twinkles = [];      // {x, y, r, p (phase), s (speed), c (color)}
  let hue = 0;

  // ---------------- Storage (IndexedDB) ----------------
  const dbReady = new Promise((resolve) => {
    setTimeout(() => resolve(null), 2000); // never let storage trouble block the app
    try {
      const req = indexedDB.open('emily-coloring', 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore('art');
        req.result.createObjectStore('pages', { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
  function tx(store, mode, fn) {
    return dbReady.then((db) => new Promise((resolve) => {
      if (!db) return resolve(null);
      try {
        const t = db.transaction(store, mode);
        const r = fn(t.objectStore(store));
        t.oncomplete = () => resolve(r && 'result' in r ? r.result : null);
        t.onerror = t.onabort = () => resolve(null);
      } catch { resolve(null); }
    }));
  }
  const getArt = (id) => tx('art', 'readonly', (s) => s.get(id));
  const putArt = (id, v) => tx('art', 'readwrite', (s) => s.put(v, id));
  const delArt = (id) => tx('art', 'readwrite', (s) => s.delete(id));
  const getPages = () => tx('pages', 'readonly', (s) => s.getAll());
  const putPage = (p) => tx('pages', 'readwrite', (s) => s.put(p));
  const delPage = (id) => tx('pages', 'readwrite', (s) => s.delete(id));

  // ---------------- Gallery ----------------
  const svgUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  let objectUrls = [];

  async function showGallery() {
    studio.hidden = true;
    gallery.hidden = false;
    objectUrls.forEach(URL.revokeObjectURL);
    objectUrls = [];
    const cards = $('#cards');
    cards.innerHTML = '';

    const add = document.createElement('button');
    add.className = 'card add';
    add.innerHTML = `<div class="thumb"><span>📷</span><small>Add my own picture</small></div><div class="name">Add a picture</div>`;
    add.onclick = () => $('#fileInput').click();

    const custom = (await getPages()) || [];
    custom.sort((a, b) => b.created - a.created);
    const all = [
      ...custom.map((p) => {
        const u = URL.createObjectURL(p.blob);
        objectUrls.push(u);
        return { id: p.id, name: p.name, src: u, custom: true };
      }),
      ...PICTURES.map((p) => ({ id: p.id, name: p.name, src: p.svg ? svgUrl(p.svg) : null })),
    ];

    cards.append(add);
    for (const p of all) {
      const card = document.createElement('button');
      card.className = 'card';
      card.innerHTML = `<div class="thumb"></div><div class="name"></div>`;
      card.querySelector('.name').textContent = p.name;
      const thumb = card.querySelector('.thumb');
      if (p.src) thumb.append(Object.assign(new Image(), { src: p.src, className: 'line' }));
      getArt(p.id).then((art) => {
        if (!art) return;
        const u = URL.createObjectURL(art);
        objectUrls.push(u);
        thumb.prepend(Object.assign(new Image(), { src: u }));
      });
      card.onclick = () => openPage(p);
      if (p.custom) {
        const del = document.createElement('span');
        del.className = 'del';
        del.textContent = '✕';
        del.setAttribute('role', 'button');
        del.onclick = (e) => {
          e.stopPropagation();
          if (!del.classList.contains('sure')) {
            del.classList.add('sure');
            del.textContent = 'Delete?';
            setTimeout(() => { del.classList.remove('sure'); del.textContent = '✕'; }, 3000);
            return;
          }
          Promise.all([delPage(p.id), delArt(p.id), delArt(p.id + '#tw')]).then(showGallery);
        };
        card.append(del);
      }
      cards.append(card);
    }
  }

  // Turn any picture (a coloring page, a photo of a drawing on paper…) into clean black line art.
  $('#fileInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    toast('Making your page… ✨');
    try {
      const url = URL.createObjectURL(file);
      const img = await loadImage(url);
      URL.revokeObjectURL(url);
      const blob = await toLineArt(img);
      const custom = (await getPages()) || [];
      const id = 'custom-' + Date.now();
      await putPage({ id, name: 'My Picture ' + (custom.length + 1), blob, created: Date.now() });
      toast('Ready to color! 🎉');
      await showGallery();
    } catch (err) {
      console.error(err);
      toast('Oops, that picture did not work 😕');
    }
  });

  async function toLineArt(img) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, W, H);
    const s = Math.min(W / img.naturalWidth, H / img.naturalHeight) * 0.96;
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    x.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    const data = x.getImageData(0, 0, W, H), d = data.data;

    // Brightness of each pixel + a running-sum table to get the local average quickly.
    const N = W * H, lum = new Float32Array(N);
    for (let i = 0, j = 0; j < N; i += 4, j++) lum[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const S = new Float64Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) {
      let row = 0;
      for (let xx = 0; xx < W; xx++) {
        row += lum[y * W + xx];
        S[(y + 1) * (W + 1) + xx + 1] = S[y * (W + 1) + xx + 1] + row;
      }
    }
    // A pixel is "ink" if it is clearly darker than its surroundings (handles shadows on photos
    // of paper), or simply very dark.
    const R = 24;
    for (let y = 0; y < H; y++) {
      const y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1);
      for (let xx = 0; xx < W; xx++) {
        const x0 = Math.max(0, xx - R), x1 = Math.min(W, xx + R + 1);
        const sum = S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0];
        const mean = sum / ((x1 - x0) * (y1 - y0));
        const L = lum[y * W + xx];
        const dark = Math.max(mean - L - 14, (95 - L) * 3);
        const v = Math.max(0, Math.min(255, 255 - dark * 7));
        const k = (y * W + xx) * 4;
        d[k] = d[k + 1] = d[k + 2] = v;
        d[k + 3] = 255;
      }
    }
    x.putImageData(data, 0, 0);
    return new Promise((r) => c.toBlob(r, 'image/png'));
  }

  // ---------------- Studio ----------------
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  async function openPage(p) {
    page = p;
    gallery.hidden = true;
    studio.hidden = false;
    fitPaper();
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    undoStack = [];
    twinkles = [];
    walls = null;
    lineImage = null;

    if (p.src) {
      linesImg.hidden = false;
      linesImg.src = p.src;
      try {
        lineImage = await loadImage(p.src);
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const x = c.getContext('2d');
        x.fillStyle = '#fff';
        x.fillRect(0, 0, W, H);
        x.drawImage(lineImage, 0, 0, W, H);
        const d = x.getImageData(0, 0, W, H).data;
        walls = new Uint8Array(W * H);
        for (let i = 0, j = 0; j < walls.length; i += 4, j++) {
          walls[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2] < 150 ? 1 : 0;
        }
      } catch (err) { console.error(err); }
    } else {
      linesImg.hidden = true;
      linesImg.removeAttribute('src');
    }

    const [art, tws] = await Promise.all([getArt(p.id), getArt(p.id + '#tw')]);
    if (page !== p) return;
    if (art) {
      try {
        const u = URL.createObjectURL(art);
        const img = await loadImage(u);
        ctx.drawImage(img, 0, 0, W, H);
        URL.revokeObjectURL(u);
      } catch (err) { console.error(err); }
    }
    if (tws) { try { twinkles = JSON.parse(tws); } catch {} }
  }

  function fitPaper() {
    const stage = $('#stage');
    const aw = stage.clientWidth, ah = stage.clientHeight;
    const s = Math.min(aw / W, ah / H);
    paper.style.width = Math.floor(W * s) + 'px';
    paper.style.height = Math.floor(H * s) + 'px';
  }
  window.addEventListener('resize', () => { if (!studio.hidden) fitPaper(); });

  // ---------------- Toolbar ----------------
  const colorBox = $('#colors'), stickerBox = $('#stickers');
  for (const c of COLORS) {
    const b = document.createElement('button');
    b.className = 'swatch' + (SPECIAL[c] || c === 'rainbow' ? ' ' + c : '');
    b.style.setProperty('--c', c);
    b.dataset.color = c;
    b.setAttribute('aria-label', c);
    b.onclick = () => {
      state.color = c;
      if (state.tool === 'eraser') setTool('brush');
      refreshUI();
    };
    colorBox.append(b);
  }
  for (const s of STICKERS) {
    const b = document.createElement('button');
    b.className = 'sticker';
    b.textContent = s;
    b.dataset.sticker = s;
    b.onclick = () => { state.sticker = s; refreshUI(); };
    stickerBox.append(b);
  }
  document.querySelectorAll('.tool').forEach((b) => (b.onclick = () => setTool(b.dataset.tool)));
  document.querySelectorAll('.size').forEach((b) => (b.onclick = () => { state.size = +b.dataset.size; refreshUI(); }));

  function setTool(t) { state.tool = t; refreshUI(); }
  function refreshUI() {
    document.querySelectorAll('.tool').forEach((b) => b.classList.toggle('on', b.dataset.tool === state.tool));
    document.querySelectorAll('.size').forEach((b) => b.classList.toggle('on', +b.dataset.size === state.size));
    document.querySelectorAll('.swatch').forEach((b) => b.classList.toggle('on', b.dataset.color === state.color));
    document.querySelectorAll('.sticker').forEach((b) => b.classList.toggle('on', b.dataset.sticker === state.sticker));
    const sticker = state.tool === 'sticker';
    colorBox.hidden = sticker;
    stickerBox.hidden = !sticker;
    const cur = state.color === 'rainbow' ? '#ff4d9a' : state.color === '#ffffff' ? '#ddd' : SPECIAL[state.color] || state.color;
    document.documentElement.style.setProperty('--cur', cur);
  }
  refreshUI();

  $('#home').onclick = async () => { await saveNow(); showGallery(); };
  $('#undo').onclick = () => {
    if (drawing) return;
    const snap = undoStack.pop();
    if (!snap) return;
    ctx.putImageData(snap.img, 0, 0);
    twinkles = snap.tw;
    scheduleSave();
  };
  const clearBtn = $('#clear');
  let clearTimer;
  clearBtn.onclick = () => {
    if (!clearBtn.classList.contains('sure')) {
      clearBtn.classList.add('sure');
      clearBtn.textContent = '❓';
      clearTimer = setTimeout(() => { clearBtn.classList.remove('sure'); clearBtn.textContent = '🗑️'; }, 3000);
      return;
    }
    clearTimeout(clearTimer);
    clearBtn.classList.remove('sure');
    clearBtn.textContent = '🗑️';
    pushUndo();
    ctx.clearRect(0, 0, W, H);
    twinkles = [];
    scheduleSave();
  };
  $('#save').onclick = savePicture;
  $('#closeSaved').onclick = () => {
    $('#saved').hidden = true;
    URL.revokeObjectURL($('#savedImg').src);
  };

  // ---------------- Colors ----------------
  function hexToRgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function hslToRgb(h, s, l) {
    const a = s * Math.min(l, 1 - l);
    const k = (n) => (n + h / 30) % 12;
    const c = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
    return [c(0), c(8), c(4)];
  }
  // The color to paint with right now. Rainbow walks through the hues as you draw.
  function currentRgb(step = 2) {
    if (state.color === 'rainbow') { hue = (hue + step) % 360; return hslToRgb(hue, 0.95, 0.55); }
    return hexToRgb(SPECIAL[state.color] || state.color);
  }
  const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const lighten = (c, t) => c.map((v) => v + (255 - v) * t);
  const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  // A random speck of glitter: the color a bit darker or brighter, sometimes a white flash.
  function speck(c) {
    const r = Math.random();
    if (r < 0.1) return [255, 255, 255];
    if (r < 0.16) return [255, 236, 160];
    const k = 0.55 + Math.random() * 0.85;
    return [clamp(c[0] * k + 20), clamp(c[1] * k + 20), clamp(c[2] * k + 20)];
  }

  // ---------------- Twinkles (the animated sparkles) ----------------
  function addTwinkle(x, y, r, c) {
    twinkles.push({
      x: Math.round(x), y: Math.round(y), r: Math.round(r),
      p: +(Math.random() * 6.28).toFixed(2), s: +(1.5 + Math.random() * 2.5).toFixed(2),
      c: css(lighten(c, 0.35).map(Math.round)),
    });
    if (twinkles.length > MAX_TWINKLES) twinkles.splice(0, twinkles.length - MAX_TWINKLES);
  }
  function drawSpark(c, x, y, r, a, color) {
    c.globalAlpha = a;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y);
    c.quadraticCurveTo(x, y, x, y - r);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x, y, r * 0.22, 0, 6.3);
    c.fill();
    c.globalAlpha = 1;
  }
  let lastFrame = 0;
  function animate(t) {
    requestAnimationFrame(animate);
    if (studio.hidden || t - lastFrame < 40) return;
    lastFrame = t;
    tctx.clearRect(0, 0, tw.width, tw.height);
    if (!twinkles.length) return;
    const k = tw.width / W, sec = t / 1000;
    for (const q of twinkles) {
      let a = Math.sin(sec * q.s + q.p);
      if (a < 0.25) continue;
      a = (a - 0.25) / 0.75;
      a *= a;
      drawSpark(tctx, q.x * k, q.y * k, q.r * k * (0.45 + 0.75 * a), a, q.c);
    }
  }
  requestAnimationFrame(animate);
  function eraseTwinkles(x, y, r) {
    const r2 = r * r;
    twinkles = twinkles.filter((q) => (q.x - x) ** 2 + (q.y - y) ** 2 > r2);
  }

  // ---------------- Drawing ----------------
  let drawing = false, pointerId = null, pointerType = null;
  let penSeen = false;          // once the Apple Pencil is used, fingers/palm stop drawing
  let last = null, lastMid = null, width = 0, wandDist = 0;

  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
  }
  function targetWidth(e) {
    const base = SIZES[state.size] * (state.tool === 'eraser' ? 2.2 : state.tool === 'glitter' ? 1.4 : 1);
    if (e.pointerType === 'pen' && e.pressure > 0) return base * (0.35 + e.pressure * 1.3);
    return base;
  }
  function pushUndo() {
    undoStack.push({ img: ctx.getImageData(0, 0, W, H), tw: twinkles.slice() });
    if (undoStack.length > MAX_UNDO) undoStack.shift();
  }

  // Crayon / eraser: a smooth curve between points.
  function crayonSeg(a, ctrl, b, w) {
    if (state.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = '#000';
      eraseTwinkles(b.x, b.y, w / 2 + 6);
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = css(currentRgb());
    }
    ctx.lineWidth = w;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }

  // Glitter crayon: a see-through glue line covered in colored specks, plus twinkles.
  function glitterSeg(a, b, w) {
    const base = currentRgb(4);
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = css(base, 0.35);
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    const n = Math.ceil((Math.max(dist, 2) / 4) * Math.max(3, (w * w) / 55));
    for (let i = 0; i < n; i++) {
      const t = Math.random(), ang = Math.random() * 6.283, rr = (w / 2) * Math.sqrt(Math.random());
      const x = a.x + (b.x - a.x) * t + Math.cos(ang) * rr;
      const y = a.y + (b.y - a.y) * t + Math.sin(ang) * rr;
      const s = 1.5 + Math.random() * 2.8;
      ctx.fillStyle = css(speck(base));
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    if (Math.random() < (Math.max(dist, 4) / 45) * (w / 20)) {
      const ang = Math.random() * 6.283, rr = (w / 2) * Math.random();
      addTwinkle(b.x + Math.cos(ang) * rr, b.y + Math.sin(ang) * rr, 9 + Math.random() * 10, base);
    }
  }

  // Magic wand: a trail of little shining stars.
  function starPath(c, x, y, r, rot) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = rot - Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      c.lineTo(x + rr * Math.cos(ang), y + rr * Math.sin(ang));
    }
    c.closePath();
  }
  function wandStar(p, w) {
    const col = state.color === 'rainbow' ? hslToRgb(Math.random() * 360, 0.95, 0.6) : currentRgb();
    const r = w * (0.7 + Math.random() * 0.6) + 4;
    ctx.globalCompositeOperation = 'source-over';
    starPath(ctx, p.x, p.y, r, (Math.random() - 0.5) * 0.8);
    ctx.fillStyle = css(col);
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.strokeStyle = css(lighten(col, 0.6));
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath();
    ctx.arc(p.x - r * 0.12, p.y - r * 0.15, r * 0.16, 0, 6.3);
    ctx.fill();
    if (Math.random() < 0.6) addTwinkle(p.x + (Math.random() - 0.5) * r * 2, p.y + (Math.random() - 0.5) * r * 2, 8 + r * 0.4, col);
  }
  function wandSeg(a, b, w) {
    const spacing = w * 1.6 + 10;
    let dist = Math.hypot(b.x - a.x, b.y - a.y);
    let t0 = 0;
    while (wandDist + dist >= spacing) {
      const need = spacing - wandDist;
      t0 += need / Math.hypot(b.x - a.x, b.y - a.y);
      wandStar({ x: a.x + (b.x - a.x) * t0, y: a.y + (b.y - a.y) * t0 }, w);
      dist -= need;
      wandDist = 0;
    }
    wandDist += dist;
  }

  function placeSticker(p) {
    const size = STICKER_SIZES[state.size];
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.sticker, p.x, p.y);
    for (let i = 0; i < 3; i++) {
      const ang = Math.random() * 6.283;
      addTwinkle(p.x + Math.cos(ang) * size * 0.5, p.y + Math.sin(ang) * size * 0.5, 12 + size * 0.06, [255, 230, 120]);
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'pen') {
      penSeen = true;
      // A palm touched first? Throw that mark away and let the pencil draw.
      if (drawing && pointerType === 'touch') {
        const snap = undoStack.pop();
        if (snap) { ctx.putImageData(snap.img, 0, 0); twinkles = snap.tw; }
        drawing = false;
      }
    } else if (e.pointerType === 'touch' && penSeen) {
      return;
    }
    if (drawing) return;
    e.preventDefault();
    const pt = toCanvas(e);

    if (state.tool === 'fill' || state.tool === 'glitterfill') {
      pushUndo();
      if (floodFill(Math.floor(pt.x), Math.floor(pt.y), state.tool === 'glitterfill')) scheduleSave();
      else undoStack.pop();
      return;
    }
    if (state.tool === 'sticker') {
      pushUndo();
      placeSticker(pt);
      scheduleSave();
      return;
    }

    try { canvas.setPointerCapture(e.pointerId); } catch {}
    drawing = true;
    pointerId = e.pointerId;
    pointerType = e.pointerType;
    pushUndo();
    width = targetWidth(e);
    last = lastMid = pt;
    wandDist = 0;
    if (state.tool === 'glitter') glitterSeg(pt, pt, width);
    else if (state.tool === 'wand') wandStar(pt, width);
    else crayonSeg(pt, pt, { x: pt.x + 0.01, y: pt.y }, width);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || e.pointerId !== pointerId) return;
    e.preventDefault();
    let events = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    if (!events.length) events = [e];
    for (const ev of events) {
      const pt = toCanvas(ev);
      width = width * 0.65 + targetWidth(ev) * 0.35;
      if (state.tool === 'glitter') glitterSeg(last, pt, width);
      else if (state.tool === 'wand') wandSeg(last, pt, width);
      else {
        const mid = { x: (last.x + pt.x) / 2, y: (last.y + pt.y) / 2 };
        crayonSeg(lastMid, last, mid, width);
        lastMid = mid;
      }
      last = pt;
    }
  });

  function endStroke(e) {
    if (!drawing || e.pointerId !== pointerId) return;
    if (state.tool === 'brush' || state.tool === 'eraser') crayonSeg(lastMid, lastMid, last, width);
    drawing = false;
    pointerId = null;
    scheduleSave();
  }
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  // Stop Safari from scrolling, zooming, selecting or showing the magnifier while drawing.
  for (const el of [canvas, paper, $('#stage')]) {
    el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    el.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest('#saved')) e.preventDefault(); });

  // ---------------- Paint bucket (plain or glitter) ----------------
  let noise = null; // random value per 2x2 block, for the glitter fill texture

  function floodFill(x, y, glitter) {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    let start = y * W + x;
    if (walls && walls[start]) {
      // Tapped right on a line: use the nearest spot that isn't a line.
      let found = -1;
      for (let r = 1; r <= 10 && found < 0; r++) {
        for (let dy = -r; dy <= r && found < 0; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            if (!walls[ny * W + nx]) { found = ny * W + nx; break; }
          }
        }
      }
      if (found < 0) return false;
      start = found;
    }

    const fill = state.color === 'rainbow' ? hslToRgb(Math.random() * 360, 0.9, 0.6) : currentRgb();
    const img = ctx.getImageData(0, 0, W, H), d = img.data;
    // Compare colors as they look on white paper (so see-through edges count as their real look).
    const look = (k, ch) => d[k + ch] * d[k + 3] / 255 + 255 * (1 - d[k + 3] / 255);
    const s4 = start * 4;
    const tr = look(s4, 0), tg = look(s4, 1), tb = look(s4, 2);
    if (!glitter && Math.abs(tr - fill[0]) < 4 && Math.abs(tg - fill[1]) < 4 && Math.abs(tb - fill[2]) < 4 && d[s4 + 3] > 250) return false;
    // Glitter areas are speckled, so they need a looser match to be refilled in one tap.
    const TOL = 70;
    const ok = (j) => {
      if (walls && walls[j]) return false;
      const k = j * 4;
      return Math.abs(look(k, 0) - tr) < TOL && Math.abs(look(k, 1) - tg) < TOL && Math.abs(look(k, 2) - tb) < TOL;
    };

    const mark = new Uint8Array(W * H);
    const stack = [start];
    while (stack.length) {
      const j = stack.pop();
      if (mark[j]) continue;
      const row = j - (j % W);
      let l = j, r = j;
      while (l > row && !mark[l - 1] && ok(l - 1)) l--;
      while (r < row + W - 1 && !mark[r + 1] && ok(r + 1)) r++;
      let upOpen = false, downOpen = false;
      for (let p = l; p <= r; p++) {
        mark[p] = 1;
        if (p >= W) {
          const q = p - W;
          if (!mark[q] && ok(q)) { if (!upOpen) { stack.push(q); upOpen = true; } } else upOpen = false;
        }
        if (p < W * (H - 1)) {
          const q = p + W;
          if (!mark[q] && ok(q)) { if (!downOpen) { stack.push(q); downOpen = true; } } else downOpen = false;
        }
      }
    }

    // Grow the color a little underneath the lines so no white gaps are left at the edges.
    if (walls) {
      for (let gen = 1; gen <= 3; gen++) {
        for (let p = 0; p < mark.length; p++) {
          if (mark[p] !== gen) continue;
          const px = p % W;
          if (px > 0 && walls[p - 1] && !mark[p - 1]) mark[p - 1] = gen + 1;
          if (px < W - 1 && walls[p + 1] && !mark[p + 1]) mark[p + 1] = gen + 1;
          if (p >= W && walls[p - W] && !mark[p - W]) mark[p - W] = gen + 1;
          if (p < W * (H - 1) && walls[p + W] && !mark[p + W]) mark[p + W] = gen + 1;
        }
      }
    }

    // Old sparkles in this area go away; glitter fill adds new ones.
    twinkles = twinkles.filter((q) => !mark[Math.min(H - 1, Math.max(0, q.y)) * W + Math.min(W - 1, Math.max(0, q.x))]);

    if (glitter && !noise) {
      noise = new Float32Array((W / 2) * (H / 2));
      for (let i = 0; i < noise.length; i++) noise[i] = Math.random();
    }
    let area = 0;
    for (let p = 0; p < mark.length; p++) {
      if (!mark[p]) continue;
      area++;
      const k = p * 4;
      if (glitter) {
        const n = noise[((p / W / 2) | 0) * (W / 2) + ((p % W) >> 1)];
        if (n > 0.975) { d[k] = 255; d[k + 1] = 255; d[k + 2] = 255; }
        else if (n > 0.955) { d[k] = 255; d[k + 1] = 240; d[k + 2] = 170; }
        else {
          const f = 0.62 + n * 0.62;
          d[k] = clamp(fill[0] * f + 18); d[k + 1] = clamp(fill[1] * f + 18); d[k + 2] = clamp(fill[2] * f + 18);
        }
      } else {
        d[k] = fill[0]; d[k + 1] = fill[1]; d[k + 2] = fill[2];
      }
      d[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);

    if (glitter) {
      const want = Math.min(160, Math.max(3, Math.round(area / 2500)));
      const prob = want / area;
      for (let p = 0; p < mark.length; p++) {
        if (mark[p] === 1 && Math.random() < prob) addTwinkle(p % W, (p / W) | 0, 10 + Math.random() * 12, fill);
      }
    }
    return true;
  }

  // ---------------- Autosave + export ----------------
  let saveTimer = null;
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 900);
  }
  async function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!page) return;
    const id = page.id;
    const tws = JSON.stringify(twinkles);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
    if (blob) await putArt(id, blob);
    await putArt(id + '#tw', tws);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

  async function savePicture() {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, W, H);
    x.drawImage(canvas, 0, 0);
    if (lineImage) {
      x.globalCompositeOperation = 'multiply';
      x.drawImage(lineImage, 0, 0, W, H);
      x.globalCompositeOperation = 'source-over';
    }
    for (const q of twinkles) if (Math.random() < 0.6) drawSpark(x, q.x, q.y, q.r * 1.1, 0.95, q.c);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    const file = new File([blob], `emily-${page.id}-${Date.now()}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "Emily's picture" }); return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    $('#savedImg').src = URL.createObjectURL(blob);
    $('#saved').hidden = false;
  }

  // ---------------- Toast ----------------
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 2200);
  }

  // ---------------- Offline support ----------------
  // Works when the app is served over https or from localhost; on plain http over Wi-Fi the
  // browser doesn't allow it, and the app simply runs from the Mac as before.
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  // ?page=princess opens a page directly (handy for testing).
  const direct = PICTURES.find((p) => p.id === new URLSearchParams(location.search).get('page'));
  if (direct) openPage({ id: direct.id, name: direct.name, src: direct.svg ? svgUrl(direct.svg) : null });
  else showGallery();

  // For automated tests only.
  window.__coloring = {
    floodFill, state, ctx, glitterSeg, wandSeg, wandStar, placeSticker, refreshUI,
    get twinkles() { return twinkles; }, set wd(v) { wandDist = v; },
  };
})();
