/* ==========================================================================
   SCROLL-DRIVEN IMAGE SEQUENCE / SCROLLYTELLING ENGINE («ВЫБЕРИ ЖИЗНЬ МЕЧТЫ»)
   Zero Three.js / zero WebGL in hero!
   Pure high-res photorealistic UE5/V-Ray rendered frame sequence (.webp):
     - Instant Wave-1 priority preload (frame 0 + keyframes), then parallel fill
     - Sub-frame alpha blending for silky 60 FPS scrubbing & «Авто-тур»
     - Reads exact chapter marks dynamically from assets/seq/manifest.json
     - Dual control: natural mouse/touch scroll AND hands-free «Авто-тур»
   ========================================================================== */

window.SEQ_HERO = (() => {
  'use strict';

  function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }

  const DEFAULT_CHAPTERS = [
    { t0: 0.00, t1: 0.16, tag: '01 · НЕБО И ОБЛАКА',     title: 'Выбери жизнь мечты',        desc: 'Панорамный старт над розовыми закатными облаками.' },
    { t0: 0.16, t1: 0.34, tag: '02 · НЕБОСКРЁБ',         title: 'Спуск к вашему этажу',      desc: 'Справа выберите уровень отделки: СТАРТ, СИТИ, АТЕЛЬЕ или ПЕНТХАУС.' },
    { t0: 0.34, t1: 0.52, tag: '03 · СТРОЙКА И БЕТОН',   title: 'Точность лазерного уровня', desc: 'Голый бетон и команда монтажников — или режим «Освежение» без сноса.' },
    { t0: 0.52, t1: 0.76, tag: '04 · ВОЛНА РЕМОНТА',     title: 'Из макета — в тёплый дом',  desc: 'Светящаяся волна превращает гипс и бетон в дуб, орех, мрамор и мягкий свет.' },
    { t0: 0.76, t1: 1.00, tag: '05 · ПРОЛЁТ ПО КОМНАТАМ', title: 'Гостиная, кухня и коридор', desc: 'Листайте дальше к каталогу кухонь и интерактивному 3D-конструктору.', cta: 'catalog' }
  ];

  function create(canvas, opts = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return null;

    const manifestUrl = opts.manifestUrl || 'assets/seq/manifest.json';
    let frames = [];
    let loaded = [];
    let totalCount = 0;
    let loadedCount = 0;
    let durationSec = 26;
    let progress = 0;
    let targetProgress = 0;
    let playing = false;
    let visible = true;
    let raf = 0;
    let lastNow = performance.now();
    let lastChapter = -1;
    let lastDrawKey = '';
    let chapters = (opts.chapters || DEFAULT_CHAPTERS).map(c => ({ ...c }));

    function pad4(n) { return String(n).padStart(4, '0'); }

    function resize() {
      const cw = Math.max(240, canvas.clientWidth || window.innerWidth);
      const ch = Math.max(240, canvas.clientHeight || window.innerHeight);
      const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const rw = Math.floor(cw * dpr), rh = Math.floor(ch * dpr);
      if (canvas.width !== rw || canvas.height !== rh) {
        canvas.width = rw;
        canvas.height = rh;
        lastDrawKey = '';
      }
    }

    function drawCover(img, alpha = 1) {
      if (!img || !img.complete || !img.naturalWidth) return;
      const cw = canvas.width, ch = canvas.height;
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale, dh = ih * scale;
      const dx = (cw - dw) * 0.5, dy = (ch - dh) * 0.5;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    function findNearestLoaded(idx) {
      if (loaded[idx]) return idx;
      for (let d = 1; d < totalCount; d++) {
        if (idx - d >= 0 && loaded[idx - d]) return idx - d;
        if (idx + d < totalCount && loaded[idx + d]) return idx + d;
      }
      return -1;
    }

    function renderFrame(exact) {
      if (!totalCount) return;
      const i0 = Math.max(0, Math.min(totalCount - 1, Math.floor(exact)));
      const i1 = Math.max(0, Math.min(totalCount - 1, i0 + 1));
      const frac = exact - i0;
      const a0 = findNearestLoaded(i0);
      if (a0 < 0) return;
      const a1 = (frac > 0.04 && loaded[i1] && i1 !== a0) ? i1 : -1;
      const key = `${a0}_${a1}_${a1 >= 0 ? Math.round(frac * 20) : 0}_${canvas.width}x${canvas.height}`;
      if (key === lastDrawKey) return;
      lastDrawKey = key;

      drawCover(frames[a0], 1);
      if (a1 >= 0) {
        drawCover(frames[a1], frac);
      }
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      if (visible) {
        if (playing) {
          targetProgress += dt / durationSec;
          if (targetProgress >= 1) {
            targetProgress = 1;
            playing = false;
            if (opts.onAutoEnd) opts.onAutoEnd();
          }
        }
        progress += (targetProgress - progress) * Math.min(1, dt * (playing ? 12 : 22));
        if (Math.abs(targetProgress - progress) < 0.0006) progress = targetProgress;
        if (totalCount > 0) {
          renderFrame(progress * (totalCount - 1));
        }
        let ci = 0;
        for (let i = 0; i < chapters.length; i++) {
          if (progress >= chapters[i].t0 - 0.001) ci = i;
        }
        if (ci !== lastChapter) {
          lastChapter = ci;
          if (opts.onChapter) opts.onChapter(ci, chapters[ci], progress);
        }
        if (opts.onProgress) opts.onProgress(progress);
      }
      raf = requestAnimationFrame(loop);
    }

    function loadManifestAndFrames() {
      fetch(manifestUrl, { cache: 'no-cache' })
        .then(r => {
          if (!r.ok) throw new Error('manifest HTTP ' + r.status);
          return r.json();
        })
        .then(m => {
          totalCount = m.count || 0;
          if (m.duration) durationSec = Math.max(16, Math.min(34, m.duration));
          if (Array.isArray(m.chapters) && m.chapters.length) {
            chapters = m.chapters.map((c, idx) => ({
              ...c,
              cta: c.cta || (idx === m.chapters.length - 1 ? 'catalog' : (idx === 1 ? '__tiers' : undefined))
            }));
            lastChapter = -1;
            if (opts.onManifest) opts.onManifest(chapters, m);
          }
          const ext = m.ext || 'webp';
          const prefix = m.prefix || 'assets/seq/f_';
          frames = new Array(totalCount).fill(null);
          loaded = new Array(totalCount).fill(false);

          // Priority order: frame 0 + chapter anchors + coarse-to-fine fill
          const order = [];
          const seen = new Set();
          const push = i => { if (i >= 0 && i < totalCount && !seen.has(i)) { seen.add(i); order.push(i); } };
          push(0);
          push(totalCount - 1);
          chapters.forEach(c => {
            push(Math.round(c.t0 * (totalCount - 1)));
            push(Math.round(((c.t0 + c.t1) * 0.5) * (totalCount - 1)));
          });
          [16, 8, 4, 2, 1].forEach(step => {
            for (let i = 0; i < totalCount; i += step) push(i);
          });

          let cursor = 0;
          const concurrency = 6;
          function next() {
            if (cursor >= order.length) return;
            const idx = order[cursor++];
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
              frames[idx] = img;
              loaded[idx] = true;
              loadedCount++;
              if (idx === 0 || loadedCount === 1) {
                lastDrawKey = '';
                renderFrame(progress * (totalCount - 1));
              }
              if (opts.onLoad) opts.onLoad(loadedCount, totalCount);
              next();
            };
            img.onerror = () => { next(); };
            img.src = `${prefix}${pad4(idx + 1)}.${ext}`;
          }
          for (let k = 0; k < Math.min(concurrency, order.length); k++) next();
        })
        .catch(err => {
          console.error('Sequence manifest failed:', err);
          if (opts.onError) opts.onError(err);
        });
    }

    resize();
    window.addEventListener('resize', resize);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries.some(e => e.isIntersecting);
      }, { threshold: 0.01 }).observe(canvas);
    }
    loadManifestAndFrames();
    raf = requestAnimationFrame(loop);

    return {
      get chapters() { return chapters; },
      setProgress(p) { targetProgress = clamp(p, 0, 1); },
      getProgress() { return targetProgress; },
      goChapter(i) {
        const idx = Math.max(0, Math.min(chapters.length - 1, i));
        playing = false;
        const ch = chapters[idx];
        targetProgress = idx === 0 ? 0.01 : clamp(ch.t0 + (ch.t1 - ch.t0) * 0.42, 0, 1);
      },
      play() {
        playing = true;
        if (targetProgress >= 0.97) { progress = 0; targetProgress = 0; }
      },
      pause() { playing = false; },
      isPlaying() { return playing; },
      setTier() {},
      setRepairMode() {},
      getLoadRatio() { return totalCount ? loadedCount / totalCount : 0; },
      stop() { cancelAnimationFrame(raf); }
    };
  }

  return { create, DEFAULT_CHAPTERS };
})();
