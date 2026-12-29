/* ==========================================================================
   HERO THREE.JS + GSAP SCROLLTRIGGER («ФАСАД» — MOSCOW-CITY v3)
   Full lifecycle animation in real-time WebGL:
     0.00–0.11  Dusk clouds high above Moscow-City & Moskva River bend
     0.11–0.32  LIVE BUILDING CONSTRUCTION: core -> concrete floors -> copper glass -> stepped crown
                with 3 detailed YELLOW Liebherr/Potain lattice tower cranes (animated slew, trolley, hoist, counterweights, beacons!)
                + ACS blue-grey climbing formwork shroud + orange exterior construction elevator hoist!
     0.32–0.47  Completed Moscow-City panorama: Mercury (copper stepped), Evolution (90° twist!),
                Federation East/West (sky-blue rounded sails), OKO (faceted crystal), Imperia (elliptical riverfront),
                Eurasia, reflective Moskva River, illuminated Bagration Bridge & street lights!
                Click-ONLY floor selection (12/18/28/42) on buttons or directly on the 3D Mercury Tower!
     0.47–0.56  DEEP FLY-IN straight through the selected glowing window right into the attached skyscraper apartment!
     0.56–0.69  PURE GREY RAW CONCRETE BOX (builders, red laser tripod, blueprint table, drywall, coiled cable)
     0.69–0.82  7-STEP BLACK & WHITE (Ч/Б МОНОХРОМ) LUXURY RENOVATION (ice-white scan wave -> pale ash/Statuario marble ->
                white matte/black slats -> B&W Gola kitchen -> black fluted waterfall island & bath -> white boucle/obsidian bed ->
                matte black halo chandelier, crisp 4000K LED, B&W art & decor!)
     0.82–0.94  First-person walkthrough through the B&W penthouse overlooking Moscow-City & Moskva River
     0.94–1.00  Grand pullback atop Mercury Tower shaft -> «Создай свою кухню» CTA
   ========================================================================== */

window.HERO_THREE = (() => {
  'use strict';

  const FLOOR_TIERS = [
    { id: 'start',     num: 12, name: 'СТАРТ',    y: 4.5,  cityDrop:  4.5, rate: 26000 },
    { id: 'city',      num: 18, name: 'СИТИ',     y: 14.0, cityDrop:  0.0, rate: 34000 },
    { id: 'atelier',   num: 28, name: 'АТЕЛЬЕ',   y: 23.5, cityDrop: -7.5, rate: 48000 },
    { id: 'penthouse', num: 42, name: 'ПЕНТХАУС', y: 33.0, cityDrop:-16.0, rate: 72000 }
  ];

  const STAGES = [
    { id: 'clouds',  t0: 0.00, t1: 0.20, tag: '01 · НЕБО И ОБЛАКА',    title: 'ФАСАД' },
    { id: 'city',    t0: 0.20, t1: 0.40, tag: '02 · СТРОЙКА СИТИ',     title: 'Москва-Сити и краны' },
    { id: 'floor',   t0: 0.40, t1: 0.55, tag: '03 · ВЫБОР ЭТАЖА',      title: 'Выберите свой этаж' },
    { id: 'cutaway', t0: 0.55, t1: 0.75, tag: '04 · ТРАНСФОРМАЦИЯ',    title: 'От серого бетона к Ч/Б' },
    { id: 'walk',    t0: 0.75, t1: 0.95, tag: '05 · ПРОГУЛКА Ч/Б',     title: 'Монохром, свет и панорама' },
    { id: 'finale',  t0: 0.95, t1: 1.01, tag: '06 · ВАШ ПРОЕКТ',       title: 'Создай свою кухню' }
  ];

  const TOWER_STEPS = [
    { id: 0, label: 'Бетонное ядро и котлован' },
    { id: 1, label: 'Этажи, перекрытия и опалубка' },
    { id: 2, label: 'Жёлтые краны и монтаж стекла' },
    { id: 3, label: 'Медная корона и подсветка' }
  ];

  const BUILD_STEPS = [
    { id: 0, label: 'Серая коробка и лазер',       t0: 0.00, t1: 0.14 },
    { id: 1, label: 'Пол: светлый ясень / камень', t0: 0.14, t1: 0.28 },
    { id: 2, label: 'Белые стены и чёрные рейки',  t0: 0.28, t1: 0.42 },
    { id: 3, label: 'Кухня Ч/Б и техника',         t0: 0.42, t1: 0.57 },
    { id: 4, label: 'Остров Ч/Б, стол и ванная',   t0: 0.57, t1: 0.71 },
    { id: 5, label: 'Белый диван и спальня',       t0: 0.71, t1: 0.84 },
    { id: 6, label: 'Свет 4000K и декор Ч/Б',      t0: 0.84, t1: 1.00 }
  ];

  const HOTSPOTS = [
    { id: 'hs_counter', title: 'Остров Ч/Б',   desc: 'Чёрные рейки и белый мрамор Statuario',          pos: [2.30, 1.05, 0.95], t0: 0.76, t1: 0.87 },
    { id: 'hs_facade',  title: 'Фасады Ч/Б',   desc: 'Матовый белый верх, чёрный низ и Gola-профиль',  pos: [3.20, 1.52, -0.60], t0: 0.78, t1: 0.89 },
    { id: 'hs_light',   title: 'Свет 4000K',   desc: 'Чёрное кольцо-люстра и чистый LED-контур',       pos: [2.35, 2.08, 1.48], t0: 0.79, t1: 0.90 },
    { id: 'hs_living',  title: 'Гостиная Ч/Б', desc: 'Белое букле, чёрные рейки ТВ и панорама Сити',   pos: [-2.85, 1.12, 0.55], t0: 0.86, t1: 0.94 }
  ];

  // Camera path aligned cleanly to exact 0-20 / 20-40 / 40-55 / 55-75 / 75-95 / 95-100 timeline!
  // Wide pullback at 0.34-0.39 frames ALL tower crowns/masts, Evolution crown arch, Eurasia, Afimall, river, bridge, parks & traffic!
  const CAM_KEYS = [
    { t: 0.00, pos: [-16.0, 50.0, 36.0],  tgt: [0.0, 36.0, -30.0], fov: 48 },
    { t: 0.16, pos: [26.0,  36.0, 34.0],  tgt: [0.0, 14.0, -30.0], fov: 50 },
    { t: 0.28, pos: [28.0,  30.0, 42.0],  tgt: [0.0,  8.0, -28.0], fov: 52 },
    { t: 0.37, pos: [-24.0, 36.0, 58.0],  tgt: [1.5,  3.5, -24.0], fov: 54 },
    { t: 0.43, pos: [14.5,  17.5, 10.5],  tgt: [0.0, 14.0, -32.0], fov: 45, trackFloor: 1 },
    { t: 0.50, pos: [5.5,   14.8, -11.0], tgt: [0.0, 14.0, -32.0], fov: 44, trackFloor: 1 },
    { t: 0.545,pos: [0.8,   14.2, -24.5], tgt: [0.0, 14.0, -32.0], fov: 55, trackFloor: 1 },
    // Enter attached skyscraper apartment (ceiling closed!)
    { t: 0.57, pos: [-1.4,   1.85, 3.6],  tgt: [0.5,  1.25, -2.0], fov: 58 },
    // Cutaway grey box (ceiling lifts open!) -> 7-step B&W transformation
    { t: 0.61, pos: [-10.4, 11.2, 12.6],  tgt: [-0.2, -0.3, 0.2],  fov: 43 },
    { t: 0.68, pos: [-9.2,  10.2, 11.4],  tgt: [0.0,  0.20, 0.2],  fov: 42 },
    { t: 0.74, pos: [8.6,    8.8, 11.2],  tgt: [-0.1, 0.55, 0.0],  fov: 41 },
    // Smooth walkthrough inside finished B&W kitchen & living room (ceiling CLOSED!)
    { t: 0.79, pos: [4.65,   1.88, 3.65], tgt: [1.75, 1.28, -0.5], fov: 55 },
    { t: 0.85, pos: [0.65,   1.74, 2.90], tgt: [2.25, 1.32,  0.8], fov: 55 },
    { t: 0.90, pos: [-0.35,  1.66, 2.45], tgt: [-3.3, 1.15, -0.8], fov: 54 },
    { t: 0.94, pos: [-2.10,  1.62, 1.75], tgt: [0.2,  1.22, -2.5], fov: 52 },
    // Finale overview atop Mercury Tower against bright blue sky!
    { t: 1.00, pos: [10.8,   8.4, 13.0],  tgt: [0.0,  0.25, -0.4], fov: 44 }
  ];

  function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t); return t * t * (3 - 2 * t); }
  function smoother(t) { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); }
  function easeOutCubic(t) { t = clamp(t); return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) { t = clamp(t); const c1 = 1.16, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function easeInQuad(t) { t = clamp(t); return t * t; }
  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function makeRoundedBox(w, h, d, r = 0.025, segs = 2) {
    const rad = Math.min(r, w * 0.40, h * 0.40, d * 0.40);
    const hw = Math.max(0.002, w * 0.5 - rad), hh = Math.max(0.002, h * 0.5 - rad), cr = rad * 0.42;
    const s = new THREE.Shape();
    s.moveTo(-hw + cr, -hh); s.lineTo(hw - cr, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
    s.lineTo(hw, hh - cr); s.quadraticCurveTo(hw, hh, hw - cr, hh);
    s.lineTo(-hw + cr, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
    s.lineTo(-hw, -hh + cr); s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
    const geo = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.002, d - 2 * rad), bevelEnabled: true, bevelThickness: rad, bevelSize: rad, bevelSegments: segs, curveSegments: 3 });
    geo.center(); geo.computeVertexNormals();
    return geo;
  }

  function makeTex(size, drawFn, rx = 1, ry = 1, isSRGB = true, maxAniso = 16) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    drawFn(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    if (isSRGB) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = maxAniso;
    return t;
  }

  // Sobel height-to-tangent-space Normal Map generator (crisp UE5/Octane relief!)
  function heightToNormal(heightTex, strength = 2.6, rx = 1, ry = 1, maxAniso = 16) {
    const src = heightTex.image;
    const sz = src.width;
    const sCtx = src.getContext('2d');
    const data = sCtx.getImageData(0, 0, sz, sz).data;
    const c = document.createElement('canvas'); c.width = c.height = sz;
    const ctx = c.getContext('2d');
    const out = ctx.createImageData(sz, sz);
    const o = out.data;
    const lum = (x, y) => {
      const ix = ((x % sz) + sz) % sz, iy = ((y % sz) + sz) % sz;
      return data[(iy * sz + ix) * 4] / 255.0;
    };
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        const dx = (lum(x + 1, y - 1) + 2 * lum(x + 1, y) + lum(x + 1, y + 1)) - (lum(x - 1, y - 1) + 2 * lum(x - 1, y) + lum(x - 1, y + 1));
        const dy = (lum(x - 1, y + 1) + 2 * lum(x, y + 1) + lum(x + 1, y + 1)) - (lum(x - 1, y - 1) + 2 * lum(x, y - 1) + lum(x + 1, y - 1));
        let nx = -dx * strength, ny = -dy * strength, nz = 1.0;
        const len = Math.hypot(nx, ny, nz) || 1.0;
        const idx = (y * sz + x) * 4;
        o[idx]     = Math.round(((nx / len) * 0.5 + 0.5) * 255);
        o[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
        o[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
        o[idx + 3] = 255;
      }
    }
    ctx.putImageData(out, 0, 0);
    const nt = new THREE.CanvasTexture(c);
    nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.repeat.set(rx, ry);
    nt.anisotropy = maxAniso;
    return nt;
  }

  function buildTextures(isMobile, maxAniso) {
    const S = isMobile ? 256 : 512;
    const A = Math.min(16, maxAniso || 16);

    // 1. Pale Scandinavian Ash / Cool Light-Grey Wood Parquet (for B&W interior!)
    const ashFloor = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#d2d3d0'; ctx.fillRect(0, 0, sz, sz);
      const cols = 8, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const ox = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const rnd = hash(r * 37 + c * 19 + 5);
          const v = Math.round(202 + rnd * 28);
          const x = c * cw + ox, y = r * rh;
          ctx.fillStyle = `rgb(${v},${v},${v - 2})`;
          ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
          for (let g = 0; g < 6; g++) {
            ctx.fillStyle = g % 2 === 0 ? 'rgba(90,92,96,0.08)' : 'rgba(255,255,255,0.12)';
            ctx.fillRect(x + 1, y + 2 + hash(r * 71 + c * 13 + g) * (rh - 4), cw - 2, 1);
          }
          ctx.strokeStyle = 'rgba(72,74,78,0.28)'; ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, rh - 1);
        }
      }
    }, 3.6, 2.8, true, A);

    const floorBump = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#c8c8c8'; ctx.fillRect(0, 0, sz, sz);
      const cols = 8, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const ox = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          ctx.strokeStyle = '#383838'; ctx.lineWidth = 1.5;
          ctx.strokeRect(c * cw + ox + 0.5, r * rh + 0.5, cw - 1, rh - 1);
        }
      }
    }, 3.6, 2.8, false, A);
    const floorNormal = heightToNormal(floorBump, 2.2, 3.6, 2.8, A);
    const floorRough = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#767676'; ctx.fillRect(0, 0, sz, sz);
      const cols = 8, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++) {
        const v = Math.round(98 + hash(r * 19 + c * 31) * 44);
        ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(c * cw + (r % 2) * (cw * 0.5) + 1, r * rh + 1, cw - 2, rh - 2);
      }
    }, 3.6, 2.8, false, A);

    // 2. High-Contrast Statuario White/Black-Vein Marble (B&W luxury!)
    const statuario = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#f4f4f2'; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 24; i++) {
        const x = hash(i * 13.7) * sz, y = hash(i * 29.3) * sz;
        const rg = ctx.createRadialGradient(x, y, 2, x, y, 42 + hash(i * 7.1) * 80);
        rg.addColorStop(0, 'rgba(170,174,180,0.12)'); rg.addColorStop(1, 'rgba(244,244,242,0)');
        ctx.fillStyle = rg; ctx.fillRect(0, 0, sz, sz);
      }
      for (let i = 0; i < 16; i++) {
        ctx.beginPath();
        let x = hash(i * 11) * sz, y = hash(i * 23) * sz;
        ctx.moveTo(x, y);
        for (let st = 0; st < 8; st++) {
          x += (hash(i * 31 + st * 7) - 0.14) * (sz * 0.15);
          y += (hash(i * 19 + st * 13) - 0.36) * (sz * 0.11);
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(26,28,32,0.52)' : 'rgba(84,88,96,0.28)';
        ctx.lineWidth = (sz / 256) * (0.9 + (i % 3) * 1.25);
        ctx.stroke();
      }
    }, 1.35, 1.35, true, A);

    const marbleRough = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#242424'; ctx.fillRect(0, 0, sz, sz);
    }, 1.35, 1.35, false, A);

    // 3. Raw Cold Grey Poured Concrete (grey box apartment + tower core!)
    const concrete = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#85888c'; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 1200; i++) {
        const x = hash(i * 5.3) * sz, y = hash(i * 9.7) * sz;
        const rad = (1 + hash(i * 2.1) * 7) * (sz / 256);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(210,214,220,0.06)' : 'rgba(38,40,44,0.10)';
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      }
      const step = sz / 4;
      ctx.strokeStyle = 'rgba(32,34,38,0.46)'; ctx.lineWidth = 1.6;
      for (let g = 0; g <= sz; g += step) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, sz); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(sz, g); ctx.stroke();
      }
      for (let py = 0; py < 4; py++) for (let px = 0; px < 4; px++) {
        ctx.fillStyle = 'rgba(22,24,28,0.62)';
        ctx.beginPath();
        ctx.arc(px * step + step * 0.22, py * step + step * 0.22, 2.2 * (sz / 256), 0, Math.PI * 2);
        ctx.arc(px * step + step * 0.78, py * step + step * 0.78, 2.2 * (sz / 256), 0, Math.PI * 2);
        ctx.fill();
      }
    }, 2.4, 1.8, true, A);

    const concreteBump = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#a0a0a0'; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 900; i++) {
        const v = Math.round(125 + (hash(i * 17.3) - 0.5) * 75);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(hash(i * 3.1) * sz, hash(i * 7.9) * sz, 2.5, 2.5);
      }
      const step = sz / 4; ctx.strokeStyle = '#2e2e2e'; ctx.lineWidth = 2;
      for (let g = 0; g <= sz; g += step) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, sz); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(sz, g); ctx.stroke();
      }
    }, 2.4, 1.8, false, A);
    const concreteNormal = heightToNormal(concreteBump, 2.4, 2.4, 1.8, A);

    // 4. B&W Geometric Gallery Art & TV Screen & Woven Rug & Blueprint
    const bwArt = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#f2f2f0'; ctx.fillRect(0, 0, sz, sz);
      ctx.fillStyle = '#141518'; ctx.beginPath(); ctx.arc(sz * 0.44, sz * 0.44, sz * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6f7278'; ctx.fillRect(sz * 0.50, sz * 0.48, sz * 0.30, sz * 0.36);
      ctx.strokeStyle = '#141518'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sz * 0.16, sz * 0.78); ctx.lineTo(sz * 0.84, sz * 0.20); ctx.stroke();
    }, 1, 1, true);

    const bwTv = makeTex(256, (ctx, sz) => {
      const g = ctx.createLinearGradient(0, 0, sz, sz);
      g.addColorStop(0.0, '#101216'); g.addColorStop(0.5, '#3b3e45'); g.addColorStop(1.0, '#d8dadf');
      ctx.fillStyle = g; ctx.fillRect(0, 0, sz, sz);
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.arc(sz * 0.65, sz * 0.40, sz * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(12,13,16,0.72)'; ctx.fillRect(0, sz * 0.68, sz, sz * 0.32);
    }, 1, 1, true);

    const bwRug = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#cfd1d4'; ctx.fillRect(0, 0, sz, sz);
      for (let y = 0; y < sz; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? 'rgba(22,24,28,0.12)' : 'rgba(255,255,255,0.12)';
        ctx.fillRect(0, y, sz, 1);
      }
      ctx.strokeStyle = '#202226'; ctx.lineWidth = 8; ctx.strokeRect(16, 16, sz - 32, sz - 32);
    }, 1, 1, true);

    const fabricBump = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#909090'; ctx.fillRect(0, 0, sz, sz);
      for (let y = 0; y < sz; y += 4) for (let x = 0; x < sz; x += 4) {
        const v = Math.round(115 + hash(x * 7 + y * 13) * 70);
        ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 3, 2);
      }
    }, 5, 5, false);

    const blueprint = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#f2f0ec'; ctx.fillRect(0, 0, sz, sz);
      ctx.strokeStyle = '#233b5c'; ctx.lineWidth = 3; ctx.strokeRect(20, 20, sz - 40, sz - 40);
      ctx.beginPath(); ctx.moveTo(118, 20); ctx.lineTo(118, 236); ctx.moveTo(20, 128); ctx.lineTo(236, 128); ctx.moveTo(175, 128); ctx.lineTo(175, 236); ctx.stroke();
    }, 1, 1, true);

    // 5. Real Moscow-City Tower Curtain-Wall Facades!
    const drawFacade = (pal, mode, cols = 10, rows = 16) => (ctx, sz) => {
      ctx.fillStyle = mode === 'emissive' ? '#000' : (mode === 'rough' ? '#161616' : pal.base);
      ctx.fillRect(0, 0, sz, sz);
      const cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const bias = hash(r * 7.3 + cols) > 0.35 ? 0.56 : 0.80;
        for (let c = 0; c < cols; c++) {
          const rnd = hash(r * 43 + c * 17 + 9 + cols * 3);
          const lit = rnd > bias;
          if (mode === 'color') {
            ctx.fillStyle = lit ? pal.lit : (rnd > 0.42 ? pal.mid : pal.dark);
            ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, rh - 5);
          } else if (mode === 'emissive' && lit) {
            const g = ctx.createLinearGradient(0, r * rh, 0, (r + 1) * rh);
            g.addColorStop(0, rnd > 0.85 ? pal.emHot : pal.emWarm);
            g.addColorStop(1, '#120e0b');
            ctx.fillStyle = g; ctx.fillRect(c * cw + 2, r * rh + 4, cw - 4, rh - 6);
          } else if (mode === 'rough') {
            ctx.fillStyle = '#141414'; ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, rh - 5);
          }
        }
        if (mode === 'color') { ctx.fillStyle = pal.rib; ctx.fillRect(0, r * rh, sz, 3.5 * (sz / 512)); }
        else if (mode === 'rough') { ctx.fillStyle = '#787878'; ctx.fillRect(0, r * rh, sz, 3.5 * (sz / 512)); }
      }
      if (mode !== 'emissive') {
        ctx.fillStyle = mode === 'color' ? pal.rib : '#686868';
        for (let c = 0; c < cols; c++) ctx.fillRect(c * cw, 0, 2.2 * (sz / 512), sz);
      }
    };

    const mercPal = { base: '#5a3f32', lit: '#d9a068', mid: '#785240', dark: '#31231e', rib: '#281d18', emHot: '#ffdca8', emWarm: '#c88042' };
    const fedPal  = { base: '#344c69', lit: '#b5d2ea', mid: '#4e6f94', dark: '#1e3046', rib: '#293e56', emHot: '#f5f0e6', emWarm: '#9cb2c8' };
    const evoPal  = { base: '#3c536d', lit: '#c5d7e8', mid: '#587696', dark: '#223347', rib: '#cfd6de', emHot: '#ffebd0', emWarm: '#8faac4' };
    const okoPal  = { base: '#2c3646', lit: '#b8c4d4', mid: '#414f64', dark: '#1a212d', rib: '#1e2530', emHot: '#ffe6c2', emWarm: '#7f8fa6' };

    const mercuryGlass = makeTex(S, drawFacade(mercPal, 'color', 10, 16), 1, 1, true, A);
    const mercuryEm    = makeTex(S, drawFacade(mercPal, 'emissive', 10, 16), 1, 1, true, A);
    const mercuryRough = makeTex(S, drawFacade(mercPal, 'rough', 10, 16), 1, 1, false, A);
    const mercuryNorm  = heightToNormal(mercuryRough, 2.8, 1, 1, A);
    const fabricNorm   = heightToNormal(fabricBump, 1.6, 5, 5, A);

    const fedGlass = makeTex(S, drawFacade(fedPal, 'color', 10, 20), 1, 2.4, true, A);
    const fedEm    = makeTex(S, drawFacade(fedPal, 'emissive', 10, 20), 1, 2.4, true, A);
    const evoGlass = makeTex(S, drawFacade(evoPal, 'color', 8, 12), 1, 1, true, A);
    const evoEm    = makeTex(S, drawFacade(evoPal, 'emissive', 8, 12), 1, 1, true, A);
    const okoGlass = makeTex(S, drawFacade(okoPal, 'color', 10, 18), 1, 2.2, true, A);
    const okoEm    = makeTex(S, drawFacade(okoPal, 'emissive', 10, 18), 1, 2.2, true, A);

    // 6. Illuminated City Grid + Sky Texture (rose-pink sunset & bright light-blue day!) + Glow
    const cityGround = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#121621'; ctx.fillRect(0, 0, sz, sz);
      ctx.strokeStyle = 'rgba(235,176,104,0.46)'; ctx.lineWidth = 3 * (sz / 512);
      const step = sz / 8;
      for (let i = 0; i <= 8; i++) {
        ctx.beginPath(); ctx.moveTo(i * step, 0); ctx.lineTo(i * step, sz); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * step); ctx.lineTo(sz, i * step); ctx.stroke();
      }
      for (let i = 0; i < 480; i++) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,214,154,0.72)' : (i % 3 === 1 ? 'rgba(182,202,240,0.42)' : 'rgba(255,134,88,0.46)');
        ctx.fillRect(hash(i * 19.3) * sz, hash(i * 31.7) * sz, 2.2 * (sz / 512), 2.2 * (sz / 512));
      }
    }, 6, 6, true, A);

    // Rose-pink sunset HDR-like texture (high in clouds!)
    const skyPink = makeTex(512, (ctx, sz) => {
      const g = ctx.createLinearGradient(0, 0, 0, sz);
      g.addColorStop(0.00, '#3a2d5c'); g.addColorStop(0.28, '#9c5a7e');
      g.addColorStop(0.49, '#e68c94'); g.addColorStop(0.62, '#ffc6a8');
      g.addColorStop(0.72, '#ffe8d2'); g.addColorStop(1.00, '#d8b2be');
      ctx.fillStyle = g; ctx.fillRect(0, 0, sz, sz);
      const rg = ctx.createRadialGradient(sz * 0.56, sz * 0.62, 6, sz * 0.56, sz * 0.62, sz * 0.24);
      rg.addColorStop(0.0, 'rgba(255,250,235,0.95)'); rg.addColorStop(0.35, 'rgba(255,190,150,0.45)'); rg.addColorStop(1.0, 'rgba(255,160,150,0.0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, sz, sz);
    }, 1, 1, true, 4);

    // Clean bright light-blue sky HDR-like texture (closer to ground / Moscow-City!)
    const skyBlue = makeTex(512, (ctx, sz) => {
      const g = ctx.createLinearGradient(0, 0, 0, sz);
      g.addColorStop(0.00, '#2a6cb8'); g.addColorStop(0.32, '#5ba0df');
      g.addColorStop(0.58, '#9fd0f5'); g.addColorStop(0.72, '#dcf0ff');
      g.addColorStop(1.00, '#c6dff2');
      ctx.fillStyle = g; ctx.fillRect(0, 0, sz, sz);
      const rg = ctx.createRadialGradient(sz * 0.58, sz * 0.54, 6, sz * 0.58, sz * 0.54, sz * 0.22);
      rg.addColorStop(0.0, 'rgba(255,252,240,1.0)'); rg.addColorStop(0.32, 'rgba(255,244,214,0.46)'); rg.addColorStop(1.0, 'rgba(220,240,255,0.0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, sz, sz);
    }, 1, 1, true, 4);

    const glow = makeTex(128, (ctx, sz) => {
      const rg = ctx.createRadialGradient(sz / 2, sz / 2, 2, sz / 2, sz / 2, sz / 2);
      rg.addColorStop(0.0, 'rgba(255,232,184,0.86)'); rg.addColorStop(0.42, 'rgba(235,168,88,0.32)'); rg.addColorStop(1.0, 'rgba(220,130,60,0.0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, sz, sz);
    }, 1, 1, true, 4);

    return {
      ashFloor, floorBump, floorNormal, floorRough,
      statuario, marbleRough, concrete, concreteBump, concreteNormal,
      bwArt, bwTv, bwRug, fabricBump, fabricNorm, blueprint,
      mercuryGlass, mercuryEm, mercuryRough, mercuryNorm,
      fedGlass, fedEm, evoGlass, evoEm, okoGlass, okoEm,
      cityGround, skyPink, skyBlue, glow
    };
  }

  // Dual high-contrast PMREMGenerator HDR-like environment maps (pink sunset + crisp bright blue sky!)
  function buildEnvMap(renderer, skyTex, sunColorHex, fillColorHex) {
    const pmrem = new THREE.PMREMGenerator(renderer); pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })));
    const warmBox = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshBasicMaterial({ color: sunColorHex, side: THREE.DoubleSide }));
    warmBox.position.set(-22, 16, 18); warmBox.lookAt(0, 0, 0); envScene.add(warmBox);
    const coolBox = new THREE.Mesh(new THREE.PlaneGeometry(34, 16), new THREE.MeshBasicMaterial({ color: fillColorHex, side: THREE.DoubleSide }));
    coolBox.position.set(24, 22, -16); coolBox.lookAt(0, 0, 0); envScene.add(coolBox);
    const envRT = pmrem.fromScene(envScene, 0.03); pmrem.dispose();
    return envRT.texture;
  }

  function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, cast = true, recv = true) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = recv; parent.add(m); return m;
  }

  // ===== REAL DETAILED YELLOW LIEBHERR / POTAIN LATTICE TOWER CRANE =====
  function buildYellowTowerCrane(height, jibLen, baseX, baseZ, initAngle, craneMat, darkMat, concMat, glassCabMat, beaconMat) {
    const root = new THREE.Group();
    root.position.set(baseX, -24, baseZ);

    // Real open lattice steel mast (4 corner chords + horizontal frames + X-bracing diagonals!)
    const mw = 1.65, chordGeo = new THREE.BoxGeometry(0.20, height, 0.20);
    [[-mw/2, -mw/2], [mw/2, -mw/2], [-mw/2, mw/2], [mw/2, mw/2]].forEach(([cx, cz]) => {
      addMesh(root, chordGeo, craneMat, cx, height * 0.5, cz, false, false);
    });
    const braceGeo = new THREE.BoxGeometry(mw, 0.14, 0.14);
    const diagGeo = new THREE.BoxGeometry(mw * 1.28, 0.11, 0.11);
    for (let y = 3.0; y < height - 1.0; y += 3.2) {
      addMesh(root, braceGeo, craneMat, 0, y, mw/2, false, false);
      addMesh(root, braceGeo, craneMat, 0, y, -mw/2, false, false);
      const b1 = addMesh(root, braceGeo, craneMat, mw/2, y, 0, false, false); b1.rotation.y = Math.PI * 0.5;
      const b2 = addMesh(root, braceGeo, craneMat, -mw/2, y, 0, false, false); b2.rotation.y = Math.PI * 0.5;
      const d1 = addMesh(root, diagGeo, craneMat, 0, y + 1.5, mw/2, false, false); d1.rotation.z = (Math.floor(y/3.2) % 2 === 0 ? 1 : -1) * 0.72;
      const d2 = addMesh(root, diagGeo, craneMat, 0, y + 1.5, -mw/2, false, false); d2.rotation.z = (Math.floor(y/3.2) % 2 === 0 ? -1 : 1) * 0.72;
    }

    // Telescoping climbing cage + steel tie-in collar bars anchoring straight to the skyscraper!
    const collar = new THREE.Group();
    addMesh(collar, new THREE.BoxGeometry(mw + 0.9, 2.2, mw + 0.9), new THREE.MeshStandardMaterial({ color: 0xd99b12, roughness: 0.45, metalness: 0.5 }), 0, 0, 0, false, false);
    collar.position.set(0, height * 0.65, 0);
    root.add(collar);

    // Slewing upper assembly (cab, apex, counterjib + concrete blocks, horizontal lattice jib, trolley, hook, hoisted copper panel!)
    const slew = new THREE.Group();
    slew.position.set(0, height, 0);
    slew.rotation.y = initAngle;

    // Turret base + operator cab (tinted glass + yellow steel frame)
    addMesh(slew, makeRoundedBox(2.3, 1.5, 2.3, 0.08, 1), darkMat, 0, 0.75, 0, false, false);
    addMesh(slew, makeRoundedBox(1.8, 2.2, 1.5, 0.08, 1), craneMat, 1.55, 1.4, 0.5, false, false);
    addMesh(slew, new THREE.BoxGeometry(1.5, 1.2, 1.55), glassCabMat, 1.75, 1.65, 0.5, false, false);

    // Apex A-frame tower peak + blinking red aviation beacon!
    const peakH = 5.4;
    [[-0.7, 0.65], [0.7, 0.65], [-0.7, -0.65], [0.7, -0.65]].forEach(([px, pz]) => {
      const leg = addMesh(slew, new THREE.CylinderGeometry(0.11, 0.14, peakH * 1.08, 6), craneMat, px * 0.55, 1.4 + peakH * 0.5, pz * 0.55, false, false);
      leg.rotation.z = px * 0.19; leg.rotation.x = -pz * 0.19;
    });
    const tipLight = addMesh(slew, new THREE.SphereGeometry(0.28, 10, 10), beaconMat, 0, 1.4 + peakH + 0.3, 0, false, false);

    // Long horizontal lattice main jib (+X)
    addMesh(slew, new THREE.BoxGeometry(jibLen, 0.22, 0.22), craneMat, jibLen * 0.5, 1.55, 0.65, false, false);
    addMesh(slew, new THREE.BoxGeometry(jibLen, 0.22, 0.22), craneMat, jibLen * 0.5, 1.55, -0.65, false, false);
    addMesh(slew, new THREE.BoxGeometry(jibLen, 0.24, 0.24), craneMat, jibLen * 0.5, 3.05, 0, false, false);
    for (let x = 2.0; x < jibLen; x += 2.8) {
      const d1 = addMesh(slew, new THREE.BoxGeometry(0.12, 1.75, 0.12), craneMat, x, 2.30, 0.32, false, false); d1.rotation.x = -0.38; d1.rotation.z = (Math.floor(x) % 2 === 0 ? 0.3 : -0.3);
      const d2 = addMesh(slew, new THREE.BoxGeometry(0.12, 1.75, 0.12), craneMat, x, 2.30, -0.32, false, false); d2.rotation.x = 0.38; d2.rotation.z = (Math.floor(x) % 2 === 0 ? -0.3 : 0.3);
    }

    // Counter-jib (-X) + 5 stacked heavy concrete counterweight blocks!
    const cjLen = 9.5;
    addMesh(slew, new THREE.BoxGeometry(cjLen, 0.55, 1.75), craneMat, -cjLen * 0.5, 1.65, 0, false, false);
    for (let c = 0; c < 4; c++) {
      addMesh(slew, new THREE.BoxGeometry(1.1, 2.35, 2.05), concMat, -cjLen + 1.4 + c * 1.25, 2.45, 0, false, false);
    }

    // Diagonal steel tension guy cables from apex to jib & counter-jib
    const makeCable = (x1, y1, z1, x2, y2, z2) => {
      const v1 = new THREE.Vector3(x1, y1, z1), v2 = new THREE.Vector3(x2, y2, z2);
      const len = v1.distanceTo(v2);
      const geo = new THREE.CylinderGeometry(0.045, 0.045, len, 6);
      const m = new THREE.Mesh(geo, darkMat);
      m.position.copy(v1).add(v2).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());
      slew.add(m);
    };
    makeCable(0, 1.4 + peakH, 0, jibLen * 0.58, 3.05, 0);
    makeCable(0, 1.4 + peakH, 0, jibLen * 0.88, 3.05, 0);
    makeCable(0, 1.4 + peakH, 0, -cjLen + 1.0, 2.0, 0.65);
    makeCable(0, 1.4 + peakH, 0, -cjLen + 1.0, 2.0, -0.65);

    // Animated sliding trolley + steel hoist cable + hook + hoisted copper glass facade panel!
    const trolley = new THREE.Group();
    trolley.position.set(jibLen * 0.55, 1.35, 0);
    addMesh(trolley, new THREE.BoxGeometry(1.4, 0.42, 1.55), darkMat, 0, 0, 0, false, false);
    const hoistCable = addMesh(trolley, new THREE.CylinderGeometry(0.04, 0.04, 14, 6), darkMat, 0, -7.0, 0, false, false);
    const hookGroup = new THREE.Group();
    hookGroup.position.set(0, -14.0, 0);
    addMesh(hookGroup, makeRoundedBox(0.85, 0.65, 0.45, 0.08, 1), craneMat, 0, 0, 0, false, false);
    // Suspended copper curtain-wall facade panel being hoisted into place!
    addMesh(hookGroup, new THREE.BoxGeometry(3.8, 2.6, 0.14), new THREE.MeshPhysicalMaterial({ color: 0xb87347, metalness: 0.55, roughness: 0.16, clearcoat: 1.0 }), 0, -1.9, 0, false, false);
    addMesh(hookGroup, new THREE.BoxGeometry(4.0, 0.14, 0.24), darkMat, 0, -0.62, 0, false, false);
    trolley.add(hookGroup);
    slew.add(trolley);

    root.add(slew);
    return { root, slew, trolley, hoistCable, hookGroup, collar, tipLight, initAngle, jibLen };
  }

  function buildArchitecturalClouds(scene) {
    const group = new THREE.Group(); const clouds = [];
    const puffGeo = new THREE.IcosahedronGeometry(1, 2);
    const matTop = new THREE.MeshStandardMaterial({ color: 0xd9c2b8, emissive: 0x5c474e, emissiveIntensity: 0.22, roughness: 0.96, transparent: true, opacity: 0.86 });
    const matMid = new THREE.MeshStandardMaterial({ color: 0x9e929e, emissive: 0x3b3546, emissiveIntensity: 0.20, roughness: 0.97, transparent: true, opacity: 0.82 });
    const matLow = new THREE.MeshStandardMaterial({ color: 0x5c5d72, emissive: 0x222638, emissiveIntensity: 0.22, roughness: 0.98, transparent: true, opacity: 0.76 });
    const specs = [
      [-17, 41, 13, 5.4], [12, 43, 14, 5.0], [-24, 34, -2, 6.4], [22, 36, -4, 6.2],
      [-7, 36, 4, 4.0], [9, 37, 2, 4.2], [-30, 30, -24, 9.2], [30, 31, -26, 8.8],
      [-36, 24, -44, 11.4], [36, 25, -46, 10.8], [-16, 26, -54, 9.8], [16, 27, -56, 9.4],
      [0, 29, -68, 12.6], [-23, 16, -18, 7.6], [23, 17, -19, 7.4], [-28, 4, -22, 9.6],
      [28, 5, -24, 9.4], [-34, 0, -48, 12.4], [34, 1, -48, 12.4], [0, -4, -58, 14.5]
    ];
    specs.forEach(([x, y, z, s], idx) => {
      const cluster = new THREE.Group();
      const count = 6 + (idx % 3);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + hash(idx * 13 + i) * 0.9;
        const dist = i === 0 ? 0 : (0.58 + hash(idx * 7 + i * 3) * 0.72) * s;
        const r = (i === 0 ? 0.70 : 0.44 + hash(idx * 19 + i) * 0.30) * s;
        const py = (i === 0 ? 0.14 : (hash(idx * 23 + i) - 0.55) * 0.24) * s;
        const m = new THREE.Mesh(puffGeo, py > 0.06 * s ? matTop : (y < 24 ? matLow : matMid));
        m.position.set(Math.cos(ang) * dist, py, Math.sin(ang) * dist * 0.72);
        m.scale.set(r * 1.45, r * 0.54, r * 1.05); cluster.add(m);
      }
      cluster.position.set(x, y, z);
      cluster.userData = { baseX: x, baseY: y, phase: idx * 1.13, speed: 0.18 + (idx % 4) * 0.06 };
      group.add(cluster); clouds.push(cluster);
    });
    scene.add(group);
    return { group, clouds, matTop, matMid, matLow };
  }

  // ===== FULL DETAILED MOSCOW-CITY SKYLINE + ANIMATED MERCURY CONSTRUCTION + RIVER + BAGRATION BRIDGE =====
  function buildMoscowCityWorld(scene, tex) {
    const cityGroup = new THREE.Group();
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, -24, -32);

    const bronzeMetalMat = new THREE.MeshStandardMaterial({ color: 0x3b2d26, metalness: 0.86, roughness: 0.28, envMapIntensity: 1.4 });
    const champagneTrimMat = new THREE.MeshStandardMaterial({ color: 0xa47049, metalness: 0.86, roughness: 0.24, envMapIntensity: 1.6 });
    const rawCoreMat = new THREE.MeshStandardMaterial({ map: tex.concrete, normalMap: tex.concreteNormal, normalScale: new THREE.Vector2(0.85, 0.85), color: 0x8d9095, roughness: 0.90 });
    const mercuryGlassMat = new THREE.MeshPhysicalMaterial({
      map: tex.mercuryGlass, roughnessMap: tex.mercuryRough, normalMap: tex.mercuryNorm, normalScale: new THREE.Vector2(0.55, 0.55),
      emissive: 0xffb36c, emissiveMap: tex.mercuryEm, emissiveIntensity: 0.62,
      color: 0xe3a87c, metalness: 0.42, roughness: 0.10,
      ior: 1.5, reflectivity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 2.15
    });
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff4234 });

    // --- Hero Mercury City Tower BUILT FLOOR-BY-FLOOR during Act 2! ---
    const coreH = 66.0;
    const coreMesh = addMesh(heroGroup, makeRoundedBox(6.8, coreH, 5.4, 0.12, 1), rawCoreMat, 0, coreH * 0.5, 0, true, true);

    // 14 animated concrete floor slabs + glass curtain-wall tiers rising upward!
    const totalLevels = 14;
    const slabH = 4.6;
    const buildLevels = [];
    for (let i = 0; i < totalLevels; i++) {
      const yBase = i * slabH + 2.3;
      const taper = i < 8 ? 1.0 : (i < 11 ? 0.88 : 0.74);
      const w = 13.2 * taper, d = 10.2 * taper;
      const lvl = new THREE.Group();
      lvl.position.set(0, yBase, 0);

      // Reinforced concrete slab deck + 4 corner steel columns
      const slab = addMesh(lvl, new THREE.BoxGeometry(w, 0.38, d), rawCoreMat, 0, -slabH * 0.5 + 0.19, 0, false, true);
      [[-w*0.48, -d*0.48], [w*0.48, -d*0.48], [-w*0.48, d*0.48], [w*0.48, d*0.48]].forEach(([cx, cz]) => {
        addMesh(lvl, new THREE.BoxGeometry(0.45, slabH, 0.45), bronzeMetalMat, cx, 0, cz, false, false);
      });

      // Copper-tinted glass curtain-wall facade wrapper (slides/scales in AFTER concrete floor!)
      const glassShell = addMesh(lvl, makeRoundedBox(w + 0.08, slabH - 0.12, d + 0.08, 0.14, 1), mercuryGlassMat, 0, 0, 0, true, true);
      const bandTrim = addMesh(lvl, new THREE.BoxGeometry(w + 0.32, 0.28, d + 0.32), bronzeMetalMat, 0, slabH * 0.5 - 0.14, 0, false, false);

      lvl.userData = { glassShell, bandTrim, slab, idx: i };
      heroGroup.add(lvl);
      buildLevels.push(lvl);
    }

    // Blue-grey ACS Climbing Formwork Protective Shroud wrapping top active pouring floor!
    const formwork = new THREE.Mesh(
      new THREE.BoxGeometry(13.8, 5.2, 10.8),
      new THREE.MeshStandardMaterial({ color: 0x3b6896, roughness: 0.72, metalness: 0.15, transparent: true, opacity: 0.78 })
    );
    formwork.position.set(0, 12, 0);
    heroGroup.add(formwork);

    // Orange exterior construction elevator hoist riding up/down side rail!
    const hoistRail = addMesh(heroGroup, new THREE.BoxGeometry(0.32, 58, 0.32), bronzeMetalMat, -7.0, 29, 0.4, false, false);
    const hoistCab = addMesh(heroGroup, makeRoundedBox(1.5, 2.4, 1.8, 0.08, 1), new THREE.MeshStandardMaterial({ color: 0xd96e2a, roughness: 0.52, metalness: 0.35 }), -7.65, 16, 0.4, false, false);

    // Slanted iconic stepped Mercury City crown + LED media band (snaps in at end of construction!)
    const crownGroup = new THREE.Group();
    addMesh(crownGroup, makeRoundedBox(10.0, 0.55, 8.0, 0.10, 2), champagneTrimMat, 0, totalLevels * slabH + 0.3, 0, false, false);
    addMesh(crownGroup, makeRoundedBox(9.8, 1.8, 7.8, 0.12, 1), new THREE.MeshBasicMaterial({ color: 0xffd796 }), 0, totalLevels * slabH - 1.2, 0, false, false);
    [-3.6, 3.6].forEach(bx => {
      addMesh(crownGroup, new THREE.CylinderGeometry(0.06, 0.08, 1.6, 8), bronzeMetalMat, bx, totalLevels * slabH + 1.2, 2.4, false, false);
      addMesh(crownGroup, new THREE.SphereGeometry(0.20, 10, 10), beaconMat, bx, totalLevels * slabH + 2.0, 2.4, false, false);
    });
    heroGroup.add(crownGroup);

    // 4 click-selectable floor bands (aligned straight onto completed Mercury Tower!)
    const floorBands = {}; const rayTargets = [];
    FLOOR_TIERS.forEach(ft => {
      const localY = ft.y - heroGroup.position.y;
      const w = localY > 50 ? 10.15 : (localY > 36 ? 12.0 : 13.65);
      const d = localY > 50 ? 7.95  : (localY > 36 ? 9.4  : 10.65);
      const glowMat = new THREE.MeshStandardMaterial({ color: 0xffd796, emissive: 0xffa642, emissiveIntensity: 0, roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0 });
      const band = new THREE.Mesh(makeRoundedBox(w, 2.45, d, 0.12, 2), glowMat);
      band.position.set(0, localY, 0); band.userData = { tierId: ft.id };
      heroGroup.add(band); rayTargets.push(band);
      const spMat = new THREE.SpriteMaterial({ map: tex.glow, color: 0xffbf70, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const sp = new THREE.Sprite(spMat); sp.position.set(0, localY, 6.4); sp.scale.set(22, 8.2, 1); heroGroup.add(sp);
      const rimMat = new THREE.MeshBasicMaterial({ color: 0xffe4b2, transparent: true, opacity: 0 });
      heroGroup.add(addMesh(heroGroup, new THREE.BoxGeometry(w + 0.30, 0.12, d + 0.30), rimMat, 0, localY + 1.26, 0, false, false));
      heroGroup.add(addMesh(heroGroup, new THREE.BoxGeometry(w + 0.30, 0.12, d + 0.30), rimMat, 0, localY - 1.26, 0, false, false));
      floorBands[ft.id] = { band, glowMat, sp, spMat, rimMat, localY, worldY: ft.y, cur: 0, rimCur: 0 };
    });
    const floorLight = new THREE.PointLight(0xffb860, 0, 38, 1.5);
    floorLight.position.set(0, 36, 9.5); heroGroup.add(floorLight);
    cityGroup.add(heroGroup);

    // ===== 3 DETAILED YELLOW LIEBHERR/POTAIN TOWER CRANES =====
    const craneYellow = new THREE.MeshStandardMaterial({ color: 0xf0b318, metalness: 0.42, roughness: 0.36, envMapIntensity: 1.2 });
    const craneDark   = new THREE.MeshStandardMaterial({ color: 0x26282e, metalness: 0.72, roughness: 0.42 });
    const craneConc   = new THREE.MeshStandardMaterial({ color: 0x909296, roughness: 0.88 });
    const craneCabGl  = new THREE.MeshPhysicalMaterial({ color: 0x96b8d4, metalness: 0.3, roughness: 0.12, clearcoat: 1.0, transparent: true, opacity: 0.72 });
    const cranes = [
      buildYellowTowerCrane(74, 24,  9.2, -26.2,  2.3, craneYellow, craneDark, craneConc, craneCabGl, beaconMat),
      buildYellowTowerCrane(66, 20, -9.8, -36.5, -0.7, craneYellow, craneDark, craneConc, craneCabGl, beaconMat),
      buildYellowTowerCrane(58, 18,  2.0, -42.5,  1.2, craneYellow, craneDark, craneConc, craneCabGl, beaconMat)
    ];
    cranes.forEach(c => cityGroup.add(c.root));

    // ===== GROUND, CURVING MOSKVA RIVER, GREENERY, AFIMALL DOME, TRAFFIC & DETAILED MOSCOW-CITY! =====
    const groundMat = new THREE.MeshStandardMaterial({
      map: tex.cityGround, emissive: 0xffb36c, emissiveMap: tex.cityGround, emissiveIntensity: 0.32,
      color: 0x20262e, roughness: 0.92, metalness: 0.08
    });
    const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), groundMat);
    groundPlane.rotation.x = -Math.PI * 0.5; groundPlane.position.set(0, -24, -22); cityGroup.add(groundPlane);

    // Group for urban ground elements that shift logically with chosen floor (12/18/28/42)
    const groundGroup = new THREE.Group();
    cityGroup.add(groundGroup);

    // 1. Curving Moskva River bend wrapped in granite embankments!
    const riverShape = new THREE.Shape();
    riverShape.moveTo(-140, -14);
    riverShape.bezierCurveTo(-65, -24, -20, -20, 18, -8);
    riverShape.bezierCurveTo(55, 4, 95, -6, 145, -22);
    riverShape.lineTo(145, 4);
    riverShape.bezierCurveTo(95, 22, 55, 30, 18, 16);
    riverShape.bezierCurveTo(-20, 2, -65, 2, -140, 12);
    riverShape.closePath();

    const riverMat = new THREE.MeshPhysicalMaterial({
      color: 0x162638, metalness: 0.38, roughness: 0.09,
      clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 2.0
    });
    const riverGeo = new THREE.ShapeGeometry(riverShape, 36);
    const river = new THREE.Mesh(riverGeo, riverMat);
    river.rotation.x = -Math.PI * 0.5;
    river.position.set(0, -23.42, -6);
    groundGroup.add(river);

    // Raised granite embankment retaining walls framing both sides of the river bend
    const graniteMat = new THREE.MeshStandardMaterial({ color: 0x4b4a4e, roughness: 0.80, metalness: 0.12 });
    const embRim = new THREE.Mesh(new THREE.ExtrudeGeometry(riverShape, { depth: 0.65, bevelEnabled: false, curveSegments: 28 }), graniteMat);
    embRim.rotation.x = -Math.PI * 0.5;
    embRim.position.set(0, -24.15, -6);
    embRim.scale.set(1.02, 1.12, 1.0);
    groundGroup.add(embRim);

    // Warm promenade streetlamp dots following both banks of the river bend
    const embGlow = new THREE.MeshBasicMaterial({ color: 0xffd292 });
    for (let i = -58; i <= 58; i += 4.5) {
      const rz = -1 + Math.sin(i * 0.03) * 5.0 - i * 0.10;
      addMesh(groundGroup, new THREE.BoxGeometry(0.45, 0.28, 0.45), embGlow, i, -23.22, rz - 11.2, false, false);
      addMesh(groundGroup, new THREE.BoxGeometry(0.45, 0.28, 0.45), embGlow, i, -23.22, rz + 11.2, false, false);
    }

    // Animated glowing Moskva River cruise boat gliding steadily along the bend!
    const boatGroup = new THREE.Group();
    addMesh(boatGroup, makeRoundedBox(6.8, 0.9, 2.0, 0.35, 1), new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.4 }), 0, 0.45, 0, false, false);
    addMesh(boatGroup, makeRoundedBox(4.8, 0.75, 1.6, 0.15, 1), new THREE.MeshBasicMaterial({ color: 0xffdfa8 }), 0, 1.05, 0, false, false);
    addMesh(boatGroup, new THREE.BoxGeometry(5.1, 0.18, 1.85), new THREE.MeshStandardMaterial({ color: 0x222a36, roughness: 0.5 }), 0, 1.48, 0, false, false);
    groundGroup.add(boatGroup);

    // 2. Landscaped Parks, Lawns & 160+ Instanced 3D Dusk Trees (Taras Shevchenko bank + Presnya plaza!)
    const parkMat = new THREE.MeshStandardMaterial({ color: 0x203224, roughness: 0.96, metalness: 0.0 });
    const plazaMat = new THREE.MeshStandardMaterial({ color: 0x3b3d44, roughness: 0.85, metalness: 0.08 });
    // South Shevchenko riverbank park strip (cleanly beside water!)
    const southPark = new THREE.Mesh(new THREE.BoxGeometry(116, 0.35, 13), parkMat);
    southPark.position.set(-2, -23.80, 17.5); southPark.rotation.y = -0.08; groundGroup.add(southPark);
    // North Krasnopresnenskaya riverside green boulevard
    const northPark = new THREE.Mesh(new THREE.BoxGeometry(90, 0.35, 8.5), parkMat);
    northPark.position.set(2, -23.80, -18.5); northPark.rotation.y = -0.06; groundGroup.add(northPark);
    // West Krasnogvardeysky park grove
    const westPark = new THREE.Mesh(new THREE.BoxGeometry(28, 0.35, 36), parkMat);
    westPark.position.set(-54, -23.80, -36); groundGroup.add(westPark);
    // Central Moscow-City granite pedestrian podium plaza
    const cityPlaza = new THREE.Mesh(new THREE.BoxGeometry(82, 0.55, 38), plazaMat);
    cityPlaza.position.set(2, -23.75, -40); groundGroup.add(cityPlaza);

    // Batched InstancedMesh trees (ultra-fast 1 draw call for 180+ canopy crowns & trunks!)
    const treeCoords = [];
    for (let i = 0; i < 68; i++) treeCoords.push([-52 + hash(i * 11.3) * 102, 13.5 + hash(i * 19.7) * 9.5, 0.95 + hash(i * 7.1) * 1.15]);
    for (let i = 0; i < 42; i++) treeCoords.push([-38 + hash(i * 13.9) * 80, -16.5 - hash(i * 23.1) * 5.2, 0.85 + hash(i * 5.3) * 0.95]);
    for (let i = 0; i < 44; i++) treeCoords.push([-65 + hash(i * 17.1) * 23, -52 + hash(i * 29.3) * 30, 1.0 + hash(i * 3.7) * 1.3]);
    for (let i = 0; i < 28; i++) treeCoords.push([42 + hash(i * 7.7) * 26, -54 + hash(i * 31.1) * 40, 0.9 + hash(i * 9.3) * 1.2]);
    const crownGeo = new THREE.IcosahedronGeometry(1.45, 1);
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.2, 6);
    // Make distant greenery, parks & river visible clearly even from elevated aerial shots!
    const treeCrownMat = new THREE.MeshStandardMaterial({ color: 0x427045, emissive: 0x0f2212, emissiveIntensity: 0.25, roughness: 0.86, metalness: 0.0 });
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x3c2e24, roughness: 0.94 });
    const crownInst = new THREE.InstancedMesh(crownGeo, treeCrownMat, treeCoords.length);
    const trunkInst = new THREE.InstancedMesh(trunkGeo, treeTrunkMat, treeCoords.length);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    treeCoords.forEach(([tx, tz, ts], i) => {
      dummy.position.set(tx, -22.8, tz); dummy.scale.setScalar(ts); dummy.updateMatrix(); trunkInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(tx, -21.2 + ts * 0.6, tz); dummy.scale.set(ts * (0.9 + hash(i) * 0.35), ts * (0.85 + hash(i + 7) * 0.45), ts * (0.9 + hash(i + 3) * 0.35));
      dummy.rotation.y = hash(i * 3.3) * Math.PI; dummy.updateMatrix(); crownInst.setMatrixAt(i, dummy.matrix);
      const tone = 0.78 + hash(i * 5.9) * 0.42;
      tmpCol.setRGB(0.18 * tone, 0.34 * tone, 0.19 * tone);
      crownInst.setColorAt(i, tmpCol);
    });
    crownInst.instanceMatrix.needsUpdate = true; if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
    trunkInst.instanceMatrix.needsUpdate = true;
    groundGroup.add(crownInst, trunkInst);

    // 3. Kutuzovsky Prospekt & TTK highway avenues with animated moving car lights!
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.78, metalness: 0.1 });
    const kutuzRoad = new THREE.Mesh(new THREE.BoxGeometry(170, 0.25, 7.2), roadMat);
    kutuzRoad.position.set(0, -23.78, 25.5); kutuzRoad.rotation.y = 0.06; groundGroup.add(kutuzRoad);
    const nabRoad = new THREE.Mesh(new THREE.BoxGeometry(165, 0.25, 5.4), roadMat);
    nabRoad.position.set(0, -23.78, -26.5); nabRoad.rotation.y = 0.05; groundGroup.add(nabRoad);

    const carGeo = new THREE.BoxGeometry(1.5, 0.32, 0.55);
    const carWhite = new THREE.MeshBasicMaterial({ color: 0xfff0d4 });
    const carRed   = new THREE.MeshBasicMaterial({ color: 0xff4c3b });
    const cars = [];
    for (let i = 0; i < 28; i++) {
      const onKutuz = i < 16;
      const dir = i % 2 === 0 ? 1 : -1;
      const m = new THREE.Mesh(carGeo, dir > 0 ? carWhite : carRed);
      m.position.set(-70 + hash(i * 17.3) * 140, -23.42, (onKutuz ? 25.5 : -26.5) + dir * 1.6);
      groundGroup.add(m);
      cars.push({ mesh: m, dir, speed: 12 + hash(i * 9.1) * 10, baseZ: onKutuz ? 25.5 : -26.5, slope: onKutuz ? 0.06 : 0.05, lane: dir * 1.6, x: m.position.x });
    }

    // 4. Dense Surrounding Moscow Residential / Stalinist Urban Blocks (Kutuzovsky & Presnya!)
    const blockMats = [
      new THREE.MeshStandardMaterial({ map: tex.okoGlass, emissive: 0xffcb8c, emissiveMap: tex.okoEm, emissiveIntensity: 0.38, color: 0x9b8a7e, roughness: 0.68 }), // warm Stalinist buff
      new THREE.MeshStandardMaterial({ map: tex.fedGlass, emissive: 0xffd2a0, emissiveMap: tex.fedEm, emissiveIntensity: 0.36, color: 0x6f7480, roughness: 0.72 }), // modern slate grey
      new THREE.MeshStandardMaterial({ map: tex.okoGlass, emissive: 0xffc684, emissiveMap: tex.okoEm, emissiveIntensity: 0.35, color: 0x826c62, roughness: 0.74 })  // terracotta residential
    ];
    for (let i = 0; i < 46; i++) {
      const zone = i < 22 ? 'south' : (i < 34 ? 'east' : 'west');
      let bx, bz, bw, bd, bh;
      if (zone === 'south') { bx = -66 + hash(i * 11.7) * 132; bz = 34 + hash(i * 23.3) * 32; }
      else if (zone === 'east') { bx = 44 + hash(i * 13.1) * 42; bz = -58 + hash(i * 29.7) * 76; }
      else { bx = -84 + hash(i * 17.9) * 36; bz = -56 + hash(i * 31.3) * 76; }
      bw = 6.0 + hash(i * 5.7) * 8.5; bd = 5.5 + hash(i * 8.9) * 7.5; bh = 6.5 + hash(i * 3.1) * 15.0;
      addMesh(groundGroup, makeRoundedBox(bw, bh, bd, 0.14, 1), blockMats[i % 3], bx, -24 + bh * 0.5, bz, false, false);
      // Rooftop penthouse cornice
      addMesh(groundGroup, new THREE.BoxGeometry(bw + 0.35, 0.45, bd + 0.35), new THREE.MeshStandardMaterial({ color: 0x3b3d44, roughness: 0.8 }), bx, -24 + bh + 0.2, bz, false, false);
    }

    // 5. Bagration Bridge (arched steel trusses, piers standing IN the water, glowing glass tube!)
    const bridge = new THREE.Group();
    bridge.position.set(-14, -20.5, -9); bridge.rotation.y = 0.08;
    addMesh(bridge, makeRoundedBox(5.2, 2.2, 30, 0.45, 2), new THREE.MeshPhysicalMaterial({ color: 0xd0d8e4, emissive: 0xffcc88, emissiveIntensity: 0.32, metalness: 0.38, roughness: 0.18, clearcoat: 0.9, transparent: true, opacity: 0.86 }), 0, 0, 0, false, false);
    addMesh(bridge, new THREE.BoxGeometry(5.6, 0.42, 30.6), champagneTrimMat, 0, -1.15, 0, false, false);
    addMesh(bridge, new THREE.BoxGeometry(5.6, 0.42, 30.6), champagneTrimMat, 0,  1.15, 0, false, false);
    [-10, 0, 10].forEach(pz => addMesh(bridge, new THREE.CylinderGeometry(0.95, 1.15, 4.2, 12), graniteMat, 0, -2.5, pz, false, false));
    for (let bz = -12; bz <= 12; bz += 4) {
      addMesh(bridge, new THREE.BoxGeometry(5.9, 2.7, 0.28), bronzeMetalMat, 0, 0, bz, false, false);
    }
    groundGroup.add(bridge);

    // 6. Central AFIMALL CITY Multi-Tier Podium with Iconic Glowing Geodesic Glass Dome Atrium!
    const afimall = new THREE.Group();
    afimall.position.set(-1.5, -23.5, -49.5);
    addMesh(afimall, makeRoundedBox(36, 7.5, 20, 0.4, 1), new THREE.MeshStandardMaterial({ color: 0x3b404c, metalness: 0.45, roughness: 0.42 }), 0, 3.75, 0, false, false);
    addMesh(afimall, new THREE.BoxGeometry(36.6, 0.5, 20.6), new THREE.MeshStandardMaterial({ color: 0xc2c6ce, metalness: 0.6, roughness: 0.3 }), 0, 7.5, 0, false, false);
    const domeGlass = new THREE.Mesh(
      new THREE.SphereGeometry(8.5, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.46),
      new THREE.MeshPhysicalMaterial({ color: 0x9ec0df, emissive: 0xffd59e, emissiveIntensity: 0.42, metalness: 0.35, roughness: 0.14, clearcoat: 1.0, transparent: true, opacity: 0.88 })
    );
    domeGlass.position.set(0, 7.0, 0); domeGlass.scale.set(1.55, 0.42, 0.92); afimall.add(domeGlass);
    const domeWire = new THREE.Mesh(
      new THREE.SphereGeometry(8.58, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.46),
      new THREE.MeshBasicMaterial({ color: 0x262b36, wireframe: true })
    );
    domeWire.position.set(0, 7.0, 0); domeWire.scale.set(1.55, 0.42, 0.92); afimall.add(domeWire);
    groundGroup.add(afimall);

    // 7. HIGH-DETAIL ICONIC MOSCOW-CITY SKYSCRAPERS!
    const sibGroup = new THREE.Group();
    const fedMat = new THREE.MeshPhysicalMaterial({ map: tex.fedGlass, emissive: 0xd8e4f2, emissiveMap: tex.fedEm, emissiveIntensity: 0.48, color: 0x8ea9c8, metalness: 0.48, roughness: 0.10, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.85 });
    const evoMat = new THREE.MeshPhysicalMaterial({ map: tex.evoGlass, emissive: 0xffdfba, emissiveMap: tex.evoEm, emissiveIntensity: 0.50, color: 0x99b2cc, metalness: 0.46, roughness: 0.11, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.80 });
    const okoMat = new THREE.MeshPhysicalMaterial({ map: tex.okoGlass, emissive: 0xffd2a0, emissiveMap: tex.okoEm, emissiveIntensity: 0.52, color: 0x6f7f96, metalness: 0.52, roughness: 0.12, clearcoat: 0.95, envMapIntensity: 1.75 });
    const eurMat = new THREE.MeshPhysicalMaterial({ map: tex.mercuryGlass, emissive: 0xffcf9a, emissiveMap: tex.mercuryEm, emissiveIntensity: 0.45, color: 0x6c5e54, metalness: 0.50, roughness: 0.14, clearcoat: 0.9, envMapIntensity: 1.65 });
    const stoneTrim = new THREE.MeshStandardMaterial({ color: 0xc2c5ca, metalness: 0.34, roughness: 0.40 });
    const silverTrim = new THREE.MeshStandardMaterial({ color: 0xd8dce2, metalness: 0.78, roughness: 0.24 });

    // Federation Complex (Vostok 95 floors + Zapad rounded sails + stylobate + sky lounge rims + rooftop masts!)
    addMesh(sibGroup, makeRoundedBox(24, 6.5, 14, 0.4, 1), stoneTrim, -24, -20.8, -42, false, false);
    const vEast = addMesh(sibGroup, new THREE.CylinderGeometry(5.4, 6.0, 76, 26), fedMat, -19.5, 14, -40, false, false); vEast.scale.set(1.0, 1.0, 0.72);
    const vEastRim = addMesh(sibGroup, new THREE.CylinderGeometry(5.55, 5.55, 1.2, 26), silverTrim, -19.5, 51.8, -40, false, false); vEastRim.scale.set(1.0, 1.0, 0.72);
    addMesh(sibGroup, new THREE.CylinderGeometry(5.7, 5.7, 0.7, 24), new THREE.MeshBasicMaterial({ color: 0xffe4b8 }), -19.5, 48.2, -40, false, false).scale.set(1.0, 1.0, 0.72);
    const vWest = addMesh(sibGroup, new THREE.CylinderGeometry(4.8, 5.4, 55, 24), fedMat, -29.5, 3.5, -44, false, false); vWest.scale.set(1.0, 1.0, 0.74);
    addMesh(sibGroup, new THREE.CylinderGeometry(4.95, 4.95, 1.0, 24), silverTrim, -29.5, 31.0, -44, false, false).scale.set(1.0, 1.0, 0.74);
    // Spire masts + aviation beacons
    [-19.5, -29.5].forEach((mx, i) => {
      const mh = i === 0 ? 52.5 : 31.5;
      addMesh(sibGroup, new THREE.CylinderGeometry(0.10, 0.16, 4.5, 8), silverTrim, mx, mh + 2.2, i === 0 ? -40 : -44, false, false);
      addMesh(sibGroup, new THREE.SphereGeometry(0.24, 8, 8), beaconMat, mx, mh + 4.5, i === 0 ? -40 : -44, false, false);
    });

    // Evolution Tower (true 90° twisted glass + silver double-helix steel edge ribbons + iconic crown arch!)
    const evo = new THREE.Group(); evo.position.set(18.5, -24, -39);
    for (let i = 0; i < 18; i++) {
      const seg = addMesh(evo, makeRoundedBox(7.8, 3.0, 7.8, 0.18, 1), evoMat, 0, i * 2.95 + 1.5, 0, false, false);
      const ang = (i / 17) * (Math.PI * 0.5);
      seg.rotation.y = ang;
      // Silver diagonal helical corner ribs wrapping seamlessly around Evolution!
      [[-4.05, -4.05], [4.05, -4.05], [-4.05, 4.05], [4.05, 4.05]].forEach(([rx, rz]) => {
        const rib = addMesh(evo, new THREE.BoxGeometry(0.38, 3.15, 0.38), silverTrim,
          rx * Math.cos(ang) + rz * Math.sin(ang), i * 2.95 + 1.5, -rx * Math.sin(ang) + rz * Math.cos(ang), false, false);
        rib.rotation.y = ang;
      });
    }
    const evoCrown = addMesh(evo, new THREE.TorusGeometry(4.2, 0.36, 8, 24, Math.PI), silverTrim, 0, 53.5, 0, false, false);
    evoCrown.rotation.y = Math.PI * 0.25;
    sibGroup.add(evo);

    // OKO South & North (cut-crystal facets + mechanical belt bands + glowing sky-terrace rim!)
    const okoS = addMesh(sibGroup, makeRoundedBox(10.5, 68, 8.2, 0.15, 1), okoMat, 31, 10, -35, false, false); okoS.rotation.y = -0.18;
    [4, 24, 43.2].forEach(by => {
      const b = addMesh(sibGroup, new THREE.BoxGeometry(10.8, 1.0, 8.5), by > 40 ? new THREE.MeshBasicMaterial({ color: 0xffdfad }) : silverTrim, 31, by, -35, false, false);
      b.rotation.y = -0.18;
    });
    const okoN = addMesh(sibGroup, makeRoundedBox(8.6, 48, 7.6, 0.15, 1), okoMat, 36.5, 0, -45, false, false); okoN.rotation.y = 0.25;
    addMesh(sibGroup, new THREE.BoxGeometry(8.9, 0.9, 7.9), silverTrim, 36.5, 24.0, -45, false, false).rotation.y = 0.25;

    // Imperia Tower (curved riverfront elliptical glass + horizontal silver louver bands + stone pilasters!)
    const imp = addMesh(sibGroup, new THREE.CylinderGeometry(5.6, 5.6, 50, 26), fedMat, -13.5, 1, -26, false, false); imp.scale.set(1.35, 1, 0.65);
    for (let ly = -16; ly <= 24; ly += 8) {
      addMesh(sibGroup, new THREE.CylinderGeometry(5.78, 5.78, 0.52, 26), silverTrim, -13.5, ly, -26, false, false).scale.set(1.35, 1, 0.65);
    }
    [-5.8, -2.9, 0, 2.9, 5.8].forEach(ox => addMesh(sibGroup, new THREE.BoxGeometry(0.58, 50.6, 0.45), stoneTrim, -13.5 + ox, 1, -22.3, false, false));

    // Eurasia Tower (stepped bronze-slate skyscraper!) & Naberezhnaya Tower C
    addMesh(sibGroup, makeRoundedBox(9.2, 62, 8.0, 0.16, 1), eurMat, 25.5, 7, -50, false, false);
    addMesh(sibGroup, makeRoundedBox(7.2, 12, 6.4, 0.14, 1), eurMat, 25.5, 43, -50, false, false);
    addMesh(sibGroup, new THREE.BoxGeometry(0.32, 62, 0.32), new THREE.MeshBasicMaterial({ color: 0xffd296 }), 21.0, 7, -46.0, false, false);
    addMesh(sibGroup, makeRoundedBox(8.6, 56, 7.6, 0.20, 1), okoMat, -3.5, 4, -56, false, false);
    addMesh(sibGroup, makeRoundedBox(6.8, 12, 6.0, 0.16, 1), okoMat, -3.5, 36, -56, false, false);

    // Distant skyline flanks completing panoramic horizon view
    [[-42, -56, 11, 46, 9, okoMat], [-11, -64, 10, 44, 8.5, fedMat], [12, -62, 9, 46, 8, okoMat], [42, -58, 12, 52, 9, evoMat], [-35, -18, 8.5, 42, 7.5, okoMat], [-39, -32, 9.5, 52, 8.2, fedMat], [24, -14, 8.5, 24, 7.5, okoMat], [-25, -12, 7.2, 22, 6.5, evoMat]].forEach(([x, z, w, h, d, m]) => {
      addMesh(sibGroup, makeRoundedBox(w, h, d, 0.22, 1), m, x, -24 + h * 0.5, z, false, false);
    });

    groundGroup.add(sibGroup);
    scene.add(cityGroup);

    return {
      cityGroup, heroGroup, groundGroup, sibGroup, groundPlane, river, bridge, boatGroup, cars,
      coreMesh, buildLevels, formwork, hoistCab, hoistRail, crownGroup,
      floorBands, rayTargets, floorLight, beaconMat, cranes,
      mercuryGlassMat, bronzeMetalMat, champagneTrimMat, slabH, totalLevels
    };
  }

  function buildPottedPlant(parent, x, z, scale = 1, potMat) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.88 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x3f4c3d, roughness: 0.68 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x2c362a, roughness: 0.74 });
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.18, 0.44, 18), potMat, 0, 0.22, 0);
    addMesh(g, new THREE.CylinderGeometry(0.028, 0.045, 0.94, 12), trunkMat, 0, 0.88, 0);
    [[0, 1.48, 0, 0.30, leafMat1], [0.16, 1.32, 0.12, 0.22, leafMat2], [-0.17, 1.36, -0.09, 0.24, leafMat1], [0.06, 1.66, -0.11, 0.20, leafMat2], [-0.10, 1.56, 0.14, 0.18, leafMat1]].forEach(([px, py, pz, r, m]) => {
      addMesh(g, new THREE.IcosahedronGeometry(r, 2), m, px, py, pz);
    });
    parent.add(g); return g;
  }

  function buildBuilderFigure(x, z, rotY) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
    const suit = new THREE.MeshStandardMaterial({ color: 0x2a2d34, roughness: 0.78 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xd4ad8f, roughness: 0.70 });
    const hat  = new THREE.MeshStandardMaterial({ color: 0xededeb, roughness: 0.28 });
    const vest = new THREE.MeshStandardMaterial({ color: 0xe6a11c, roughness: 0.60 });
    addMesh(g, new THREE.CapsuleGeometry(0.082, 0.50, 4, 10), suit, -0.11, 0.38, 0);
    addMesh(g, new THREE.CapsuleGeometry(0.082, 0.50, 4, 10), suit, 0.11, 0.38, 0);
    addMesh(g, makeRoundedBox(0.38, 0.56, 0.24, 0.08, 2), suit, 0, 0.98, 0);
    addMesh(g, makeRoundedBox(0.39, 0.38, 0.25, 0.07, 2), vest, 0, 1.00, 0);
    const armL = addMesh(g, new THREE.CapsuleGeometry(0.055, 0.38, 4, 8), suit, -0.24, 1.08, 0.18); armL.rotation.x = Math.PI * 0.36;
    const armR = addMesh(g, new THREE.CapsuleGeometry(0.055, 0.38, 4, 8), suit, 0.24, 1.08, 0.18); armR.rotation.x = Math.PI * 0.36;
    addMesh(g, new THREE.SphereGeometry(0.15, 16, 14), skin, 0, 1.44, 0);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hat);
    dome.position.set(0, 1.48, 0); dome.castShadow = true; g.add(dome);
    addMesh(g, new THREE.CylinderGeometry(0.185, 0.195, 0.028, 16), hat, 0, 1.47, 0.03);
    return g;
  }

  // ===== APARTMENT: STARTS PURE COLD GREY CONCRETE -> TRANSFORMS INTO CHIC BLACK & WHITE (Ч/Б МОНОХРОМ!) =====
  function buildApartmentDollhouse(scene, tex, towerMats) {
    const apt = new THREE.Group();
    const W = 11.4, D = 8.4, H = 2.72, WT = 0.22;

    // Attached lower Mercury City Tower shaft right underneath apartment slab!
    const shaftGroup = new THREE.Group();
    const shaftH = 26.0;
    addMesh(shaftGroup, makeRoundedBox(W + 0.9, shaftH, D + 0.9, 0.14, 1), towerMats.mercuryGlassMat, 0, -shaftH * 0.5 - 0.56, 0, false, true);
    addMesh(shaftGroup, makeRoundedBox(W + 1.38, 0.34, D + 1.38, 0.06, 2), towerMats.champagneTrimMat, 0, -0.48, 0, false, true);
    addMesh(shaftGroup, makeRoundedBox(W + 1.24, 0.26, D + 1.24, 0.05, 1), towerMats.bronzeMetalMat, 0, -0.18, 0, false, true);
    [[-W*0.5-0.44, -D*0.5-0.44], [W*0.5+0.44, -D*0.5-0.44], [-W*0.5-0.44, D*0.5+0.44], [W*0.5+0.44, D*0.5+0.44], [0, D*0.5+0.44], [-W*0.5-0.44, 0]].forEach(([px, pz]) => {
      addMesh(shaftGroup, makeRoundedBox(0.32, shaftH + 0.7, 0.32, 0.04, 1), towerMats.bronzeMetalMat, px, -shaftH * 0.5 - 0.25, pz, false, false);
    });
    for (let ly = -3.9; ly > -24; ly -= 3.4) addMesh(shaftGroup, makeRoundedBox(W + 1.15, 0.24, D + 1.15, 0.04, 1), towerMats.bronzeMetalMat, 0, ly, 0, false, false);
    const railGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xd0d8e2, transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0.24, clearcoat: 1.0, envMapIntensity: 1.8 });
    addMesh(shaftGroup, new THREE.BoxGeometry(W + 1.0, 0.06, 0.06), towerMats.bronzeMetalMat, 0, 0.96, D * 0.5 + 0.56, false, false);
    shaftGroup.add(addMesh(shaftGroup, new THREE.BoxGeometry(W + 0.9, 0.94, 0.03), railGlassMat, 0, 0.48, D * 0.5 + 0.56, false, false));
    addMesh(shaftGroup, new THREE.BoxGeometry(0.06, 0.06, D + 1.0), towerMats.bronzeMetalMat, W * 0.5 + 0.56, 0.96, 0, false, false);
    shaftGroup.add(addMesh(shaftGroup, new THREE.BoxGeometry(0.03, 0.94, D + 0.9), railGlassMat, W * 0.5 + 0.56, 0.48, 0, false, false));
    apt.add(shaftGroup);

    // ===== PURE BLACK & WHITE (Ч/Б МОНОХРОМ!) + RAW GREY CONCRETE PBR MATERIALS =====
    const floorMat = new THREE.MeshStandardMaterial({ map: tex.concrete, normalMap: tex.concreteNormal, normalScale: new THREE.Vector2(0.75, 0.75), color: 0x8b8e93, roughness: 0.88, metalness: 0.03 });
    const bathFloorMat = new THREE.MeshStandardMaterial({ map: tex.concrete, normalMap: tex.concreteNormal, normalScale: new THREE.Vector2(0.60, 0.60), color: 0x909398, roughness: 0.80, metalness: 0.04 });
    const wallMainMat = new THREE.MeshStandardMaterial({ map: tex.concrete, normalMap: tex.concreteNormal, normalScale: new THREE.Vector2(0.45, 0.45), color: 0x909398, roughness: 0.90 });
    const wallCapMat = new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.62, metalness: 0.25 });
    const slabEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd0d2d6, roughness: 0.72 });

    // Chic monochrome palette (pure matte white + obsidian matte black + Statuario marble + neutral 4000K LEDs!)
    const whiteMatteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.36, metalness: 0.04, envMapIntensity: 0.95 });
    const blackMatteMat = new THREE.MeshStandardMaterial({ color: 0x18191d, roughness: 0.38, metalness: 0.14, envMapIntensity: 1.05 });
    const charcMatteMat = new THREE.MeshStandardMaterial({ color: 0x2f3137, roughness: 0.44, metalness: 0.12 });
    const statuarioMat  = new THREE.MeshPhysicalMaterial({ map: tex.statuario, roughnessMap: tex.marbleRough, color: 0xf8f8f6, roughness: 0.16, metalness: 0.04, clearcoat: 0.82, clearcoatRoughness: 0.10, envMapIntensity: 1.35 });
    const whiteBoucle   = new THREE.MeshStandardMaterial({ normalMap: tex.fabricNorm, normalScale: new THREE.Vector2(0.55, 0.55), color: 0xefeff0, roughness: 0.92, envMapIntensity: 0.55 });
    const greyFabric    = new THREE.MeshStandardMaterial({ normalMap: tex.fabricNorm, normalScale: new THREE.Vector2(0.45, 0.45), color: 0x45484f, roughness: 0.90 });
    const steelMat      = new THREE.MeshStandardMaterial({ color: 0xbac0c8, metalness: 0.90, roughness: 0.22, envMapIntensity: 1.6 });
    const blackMetal    = new THREE.MeshStandardMaterial({ color: 0x141518, metalness: 0.82, roughness: 0.26, envMapIntensity: 1.5 });
    const ledWhiteMat   = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeef2fa, emissiveIntensity: 0.0, roughness: 0.18 });
    const darkScreenMat = new THREE.MeshPhysicalMaterial({ color: 0x0e0f12, roughness: 0.12, metalness: 0.6, clearcoat: 1.0, envMapIntensity: 1.5 });
    const ceramicWhite  = new THREE.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: 0.14, metalness: 0.04, clearcoat: 0.78, envMapIntensity: 1.2 });
    const isMobMat      = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    const glassMat      = isMobMat
      ? new THREE.MeshPhysicalMaterial({ color: 0xd8eaf8, transparent: true, opacity: 0.20, roughness: 0.04, metalness: 0.18, clearcoat: 1.0, envMapIntensity: 1.9 })
      : new THREE.MeshPhysicalMaterial({ color: 0xeaf4ff, transmission: 0.90, ior: 1.5, thickness: 0.06, reflectivity: 1.0, roughness: 0.04, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 1.95 });
    const sheerWhite    = new THREE.MeshStandardMaterial({ color: 0xf0f1f4, transparent: true, opacity: 0.58, roughness: 0.94, side: THREE.DoubleSide });

    addMesh(apt, makeRoundedBox(W + 0.92, 0.26, D + 0.92, 0.06, 2), slabEdgeMat, 0, -0.14, 0, false, true);
    addMesh(apt, new THREE.BoxGeometry(W, 0.06, D), floorMat, 0, 0.0, 0, false, true);
    addMesh(apt, new THREE.BoxGeometry(3.25, 0.066, 3.4), bathFloorMat, 4.08, 0.004, -2.5, false, true);

    function addWall(w, h, d, x, y, z) {
      addMesh(apt, makeRoundedBox(w, h, d, 0.02, 1), wallMainMat, x, y, z, true, true);
      addMesh(apt, new THREE.BoxGeometry(w + 0.01, 0.045, d + 0.01), wallCapMat, x, y + h * 0.5 + 0.01, z, false, false);
    }
    addWall(W, H, WT, 0, H * 0.5, -D * 0.5);
    addWall(WT, H, D * 0.52, W * 0.5, H * 0.5, -D * 0.24);
    addWall(4.2, H * 0.44, WT, 3.6, H * 0.22, D * 0.5);
    addWall(WT, H, 3.45, -0.5, H * 0.5, -2.45);
    addWall(3.6, H, WT, -2.35, H * 0.5, -0.72);
    addWall(WT, H, 3.45, 2.42, H * 0.5, -2.45);
    addWall(1.9, H, WT, 4.72, H * 0.5, -0.72);
    addMesh(apt, makeRoundedBox(0.46, H + 0.04, 0.46, 0.04, 1), blackMetal, -W * 0.5, H * 0.5, -D * 0.5);
    addMesh(apt, makeRoundedBox(0.46, H + 0.04, 0.46, 0.04, 1), blackMetal, -W * 0.5, H * 0.5,  D * 0.5);

    // Panoramic corner glass wall + convectors
    const winGroup = new THREE.Group(), wx = -W * 0.5;
    addMesh(winGroup, new THREE.BoxGeometry(0.10, 0.10, D), blackMetal, wx, 0.05, 0, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(0.10, 0.10, D), blackMetal, wx, H - 0.04, 0, false, false);
    [-4.1, -2.05, 0.0, 2.05, 4.1].forEach(pz => addMesh(winGroup, new THREE.BoxGeometry(0.09, H, 0.09), blackMetal, wx, H * 0.5, pz, false, false));
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.1, H - 0.15), glassMat); gp.rotation.y = Math.PI * 0.5; gp.position.set(wx, H * 0.5, 0); winGroup.add(gp);
    addMesh(winGroup, new THREE.BoxGeometry(0.24, 0.025, D - 0.4), steelMat, wx + 0.22, 0.04, 0, false, true);
    addMesh(winGroup, new THREE.BoxGeometry(3.4, 0.09, 0.09), blackMetal, -W * 0.5 + 1.7, 0.05, D * 0.5, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(3.4, 0.09, 0.09), blackMetal, -W * 0.5 + 1.7, H - 0.04, D * 0.5, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(0.09, H, 0.09), blackMetal, -W * 0.5 + 3.4, H * 0.5, D * 0.5, false, false);
    apt.add(winGroup);

    // ===== STEP 0: PURE GREY CONCRETE CONSTRUCTION BOX & CREW =====
    const buildGroup = new THREE.Group();
    const toolMat = new THREE.MeshStandardMaterial({ color: 0x24262b, roughness: 0.52 });
    const yellowCable = new THREE.MeshStandardMaterial({ color: 0xf0b318, roughness: 0.56 });
    const drywallMat = new THREE.MeshStandardMaterial({ color: 0xd0d2d6, roughness: 0.90 });
    const laserMat = new THREE.MeshBasicMaterial({ color: 0xff3b2c });

    const builder1 = buildBuilderFigure(0.55, 0.65, -0.55);
    const builder2 = buildBuilderFigure(-2.25, 1.45, -2.55);
    buildGroup.add(builder1, builder2);
    const lad = new THREE.Group(); lad.position.set(3.2, 0, 1.9); lad.rotation.y = -0.45;
    [-0.22, 0.22].forEach(lx => { addMesh(lad, makeRoundedBox(0.04, 1.42, 0.05, 0.01, 1), steelMat, lx, 0.69, 0.16).rotation.x = -0.22; addMesh(lad, makeRoundedBox(0.04, 1.42, 0.05, 0.01, 1), steelMat, lx, 0.69, -0.16).rotation.x = 0.22; });
    [0.32, 0.64, 0.96, 1.26].forEach(ly => addMesh(lad, makeRoundedBox(0.46, 0.03, 0.14, 0.008, 1), steelMat, 0, ly, 0.16 - (ly - 0.69) * 0.22));
    buildGroup.add(lad);

    const tripod = new THREE.Group(); tripod.position.set(1.2, 0, 2.35);
    for (let i = 0; i < 3; i++) { const leg = addMesh(tripod, new THREE.CylinderGeometry(0.016, 0.016, 1.28, 8), toolMat, Math.sin(i * 2.094) * 0.24, 0.62, Math.cos(i * 2.094) * 0.24); leg.rotation.z = -Math.sin(i * 2.094) * 0.34; leg.rotation.x = Math.cos(i * 2.094) * 0.34; }
    addMesh(tripod, makeRoundedBox(0.18, 0.20, 0.18, 0.04, 1), toolMat, 0, 1.28, 0);
    addMesh(tripod, new THREE.SphereGeometry(0.036, 10, 10), laserMat, 0, 1.30, -0.09, false, false);
    const laserBeam = addMesh(tripod, new THREE.BoxGeometry(5.6, 0.024, 0.024), laserMat, 1.2, 1.30, -3.05, false, false); laserBeam.castShadow = false;
    buildGroup.add(tripod);

    const bpTable = new THREE.Group(); bpTable.position.set(-0.2, 0, 2.65); bpTable.rotation.y = 0.22;
    addMesh(bpTable, makeRoundedBox(1.5, 0.05, 0.85, 0.01, 1), drywallMat, 0, 0.78, 0);
    addMesh(bpTable, new THREE.PlaneGeometry(0.95, 0.62), new THREE.MeshStandardMaterial({ map: tex.blueprint, roughness: 0.85 }), 0, 0.81, 0, false, true).rotation.x = -Math.PI * 0.5;
    [-0.55, 0.55].forEach(tx => addMesh(bpTable, makeRoundedBox(0.08, 0.76, 0.68, 0.01, 1), steelMat, tx, 0.38, 0));
    buildGroup.add(bpTable);
    addMesh(buildGroup, new THREE.TorusGeometry(0.24, 0.028, 8, 22), yellowCable, 2.2, 0.06, 2.8).rotation.x = Math.PI * 0.5;
    addMesh(buildGroup, new THREE.CylinderGeometry(0.18, 0.16, 0.36, 16), drywallMat, -1.85, 0.20, 1.9);
    addMesh(buildGroup, makeRoundedBox(0.62, 0.28, 0.42, 0.04, 1), toolMat, -1.75, 0.14, 2.55);
    addMesh(buildGroup, makeRoundedBox(0.08, 1.95, 1.15, 0.01, 1), drywallMat, 5.28, 0.96, 1.3).rotation.z = 0.12;
    apt.add(buildGroup);

    // ===== 7-STEP BLACK & WHITE (Ч/Б МОНОХРОМ) FIT-OUT =====
    const growItems = [];
    function makeGrow(x = 0, z = 0, stepStart = 0.28, dur = 0.14, fromTop = false) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = { start: stepStart, dur, fromTop }; apt.add(g); growItems.push(g); return g;
    }

    // STEP 2 (0.28–0.42): Pure white walls, black baseboards, door frames, sheer white curtains & matte black TV slats!
    const gTrim = makeGrow(0, 0, 0.28, 0.14);
    addMesh(gTrim, new THREE.BoxGeometry(W - 0.3, 0.09, 0.04), blackMetal, 0, 0.075, -D * 0.5 + 0.13, false, false);
    addMesh(gTrim, new THREE.BoxGeometry(0.04, 0.09, D * 0.5), blackMetal, W * 0.5 - 0.13, 0.075, -D * 0.24, false, false);
    [[-0.5, -0.45], [2.42, -0.45]].forEach(([dx, dz]) => addMesh(gTrim, makeRoundedBox(0.28, 2.24, 0.08, 0.01, 1), blackMetal, dx, 1.14, dz - 0.22));
    addMesh(gTrim, new THREE.BoxGeometry(0.06, 0.02, 3.3), blackMetal, 2.46, 0.038, -2.5, false, false);
    [-3.7, 3.65].forEach(cz => { for (let f = 0; f < 4; f++) addMesh(gTrim, new THREE.CylinderGeometry(0.09, 0.11, H - 0.16, 10), sheerWhite, -W * 0.5 + 0.20, H * 0.5, cz + (f - 1.5) * 0.15, false, false).scale.set(0.65, 1, 1); });

    const gTv = makeGrow(-2.35, -0.58, 0.30, 0.14);
    for (let i = 0; i < 18; i++) addMesh(gTv, makeRoundedBox(0.058, 2.42, 0.075, 0.012, 1), blackMatteMat, -1.55 + i * 0.18, 1.24, 0.02);
    addMesh(gTv, new THREE.BoxGeometry(3.25, 0.03, 0.03), ledWhiteMat, 0, 2.44, 0.05, false, false);
    addMesh(gTv, makeRoundedBox(2.28, 0.38, 0.44, 0.03, 2), whiteMatteMat, 0, 0.46, 0.24);
    [-0.76, 0, 0.76].forEach(cx => addMesh(gTv, new THREE.BoxGeometry(0.012, 0.32, 0.02), blackMatteMat, cx, 0.46, 0.46, false, false));
    addMesh(gTv, makeRoundedBox(1.66, 0.98, 0.05, 0.02, 1), blackMetal, 0, 1.44, 0.08);
    gTv.add(addMesh(gTv, new THREE.PlaneGeometry(1.56, 0.88), new THREE.MeshStandardMaterial({ map: tex.bwTv, emissive: 0x3a3e48, emissiveIntensity: 0.30, roughness: 0.18 }), 0, 1.44, 0.11, false, false));
    addMesh(gTv, makeRoundedBox(0.95, 0.06, 0.09, 0.015, 1), blackMetal, 0, 0.72, 0.22);

    // STEP 3 (0.42–0.57): Iconic Ч/Б Kitchen! Matte white uppers & tall units, deep obsidian-black lowers w/ Gola, Statuario backsplash!
    const gKitBack = makeGrow(2.55, -0.25, 0.42, 0.15);
    addMesh(gKitBack, makeRoundedBox(3.7, 2.60, 0.08, 0.02, 1), statuarioMat, 0, 1.30, -0.34, false, true);
    addMesh(gKitBack, new THREE.BoxGeometry(3.52, 0.10, 0.56), blackMetal, 0, 0.07, -0.04, false, true);
    addMesh(gKitBack, makeRoundedBox(0.76, 2.50, 0.66, 0.022, 2), whiteMatteMat, -1.44, 1.30, 0.0);
    addMesh(gKitBack, new THREE.BoxGeometry(0.022, 2.40, 0.02), blackMetal, -1.07, 1.30, 0.33, false, false);
    addMesh(gKitBack, makeRoundedBox(0.74, 2.50, 0.66, 0.022, 2), whiteMatteMat, 1.44, 1.30, 0.0);
    addMesh(gKitBack, makeRoundedBox(0.60, 0.58, 0.05, 0.016, 1), darkScreenMat, 1.44, 1.18, 0.33);
    addMesh(gKitBack, new THREE.BoxGeometry(0.46, 0.02, 0.03), steelMat, 1.44, 1.39, 0.37, false, false);
    addMesh(gKitBack, makeRoundedBox(0.60, 0.36, 0.05, 0.016, 1), darkScreenMat, 1.44, 1.72, 0.33);
    for (let i = 0; i < 3; i++) {
      const lx = -0.70 + i * 0.70;
      addMesh(gKitBack, makeRoundedBox(0.68, 0.78, 0.64, 0.02, 2), blackMatteMat, lx, 0.49, 0.0);
      addMesh(gKitBack, new THREE.BoxGeometry(0.66, 0.015, 0.02), steelMat, lx, 0.52, 0.325, false, false);
      addMesh(gKitBack, new THREE.BoxGeometry(0.66, 0.025, 0.025), steelMat, lx, 0.87, 0.32, false, false);
    }
    addMesh(gKitBack, makeRoundedBox(2.14, 0.055, 0.68, 0.012, 2), statuarioMat, 0, 0.91, 0.02);
    addMesh(gKitBack, makeRoundedBox(0.66, 0.018, 0.46, 0.008, 1), darkScreenMat, 0, 0.945, 0.02);
    [[-0.16, -0.09], [0.16, -0.09], [-0.16, 0.09], [0.16, 0.09]].forEach(([rx, rz]) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.068, 18), new THREE.MeshBasicMaterial({ color: 0xbac0c8, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI * 0.5; ring.position.set(rx, 0.958, rz + 0.02); gKitBack.add(ring);
    });
    for (let i = 0; i < 3; i++) addMesh(gKitBack, makeRoundedBox(0.68, 0.90, 0.40, 0.02, 2), whiteMatteMat, -0.70 + i * 0.70, 2.02, -0.10);
    addMesh(gKitBack, new THREE.BoxGeometry(2.06, 0.028, 0.04), ledWhiteMat, 0, 1.56, -0.22, false, false);
    addMesh(gKitBack, new THREE.BoxGeometry(0.56, 0.02, 0.24), steelMat, 0, 1.56, -0.06, false, false);

    // STEP 4 (0.57–0.71): Fluted Obsidian Black Waterfall Island + Statuario Top + B&W Dining + B&W Spa Bath!
    const gIsland = makeGrow(2.35, 1.48, 0.57, 0.14);
    addMesh(gIsland, new THREE.BoxGeometry(2.26, 0.08, 0.86), blackMetal, 0, 0.06, 0.04, false, true);
    addMesh(gIsland, makeRoundedBox(2.32, 0.82, 0.92, 0.025, 2), blackMatteMat, 0, 0.49, 0.04);
    for (let i = 0; i < 16; i++) addMesh(gIsland, new THREE.BoxGeometry(0.045, 0.80, 0.03), charcMatteMat, -1.05 + i * 0.14, 0.49, 0.51, false, false);
    addMesh(gIsland, makeRoundedBox(2.50, 0.09, 1.06, 0.022, 2), statuarioMat, 0, 0.92, 0);
    addMesh(gIsland, makeRoundedBox(0.09, 0.93, 1.06, 0.02, 2), statuarioMat, -1.21, 0.465, 0);
    addMesh(gIsland, makeRoundedBox(0.09, 0.93, 1.06, 0.02, 2), statuarioMat, 1.21, 0.465, 0);
    addMesh(gIsland, makeRoundedBox(0.56, 0.025, 0.42, 0.01, 1), darkScreenMat, -0.45, 0.96, -0.06);
    addMesh(gIsland, new THREE.CylinderGeometry(0.02, 0.022, 0.34, 12), blackMetal, -0.45, 1.12, -0.32);
    const fArc = addMesh(gIsland, new THREE.TorusGeometry(0.11, 0.018, 10, 20, Math.PI), blackMetal, -0.45, 1.28, -0.21); fArc.rotation.y = Math.PI * 0.5;
    addMesh(gIsland, new THREE.BoxGeometry(2.26, 0.036, 0.05), ledWhiteMat, 0, 0.08, 0.50, false, false);
    [-0.74, 0.0, 0.74].forEach(sx => {
      addMesh(gIsland, new THREE.CylinderGeometry(0.20, 0.19, 0.09, 18), whiteBoucle, sx, 0.68, 0.78);
      addMesh(gIsland, makeRoundedBox(0.38, 0.22, 0.09, 0.04, 2), whiteBoucle, sx, 0.80, 0.94);
      addMesh(gIsland, new THREE.CylinderGeometry(0.022, 0.025, 0.66, 12), blackMetal, sx, 0.33, 0.78);
      const foot = addMesh(gIsland, new THREE.TorusGeometry(0.15, 0.012, 8, 22), steelMat, sx, 0.22, 0.78, false, false); foot.rotation.x = Math.PI * 0.5;
      addMesh(gIsland, new THREE.CylinderGeometry(0.18, 0.18, 0.024, 18), blackMetal, sx, 0.02, 0.78);
    });

    const gDining = makeGrow(3.65, 3.05, 0.60, 0.14);
    addMesh(gDining, makeRoundedBox(1.94, 0.08, 1.00, 0.03, 2), statuarioMat, 0, 0.76, 0);
    addMesh(gDining, makeRoundedBox(0.16, 0.72, 0.62, 0.03, 2), blackMatteMat, -0.62, 0.36, 0);
    addMesh(gDining, makeRoundedBox(0.16, 0.72, 0.62, 0.03, 2), blackMatteMat, 0.62, 0.36, 0);
    [[-0.46, -0.68, 0], [0.46, -0.68, 0], [-0.46, 0.68, Math.PI], [0.46, 0.68, Math.PI]].forEach(([cx, cz, ry]) => {
      const ch = new THREE.Group(); ch.position.set(cx, 0, cz); ch.rotation.y = ry;
      addMesh(ch, makeRoundedBox(0.46, 0.07, 0.44, 0.03, 1), whiteBoucle, 0, 0.45, 0);
      addMesh(ch, makeRoundedBox(0.46, 0.34, 0.07, 0.03, 1), blackMatteMat, 0, 0.66, -0.19);
      [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].forEach(([lx, lz]) => addMesh(ch, new THREE.CylinderGeometry(0.02, 0.018, 0.44, 8), blackMetal, lx, 0.22, lz));
      gDining.add(ch);
    });

    const gBath = makeGrow(4.08, -2.5, 0.62, 0.14);
    addMesh(gBath, makeRoundedBox(0.84, 0.62, 1.66, 0.26, 3), ceramicWhite, 0.62, 0.34, -0.42);
    addMesh(gBath, makeRoundedBox(0.64, 0.20, 1.44, 0.18, 2), new THREE.MeshPhysicalMaterial({ color: 0xdce2e8, roughness: 0.10, clearcoat: 1.0 }), 0.62, 0.56, -0.42, false, false);
    addMesh(gBath, new THREE.CylinderGeometry(0.024, 0.028, 0.86, 12), blackMetal, 0.62, 0.43, -1.32);
    gBath.add(addMesh(gBath, new THREE.BoxGeometry(0.03, 2.15, 0.95), railGlassMat, 0.05, 1.10, -1.10, false, false));
    addMesh(gBath, new THREE.BoxGeometry(0.04, 2.16, 0.04), blackMetal, 0.05, 1.10, -0.62, false, false);
    addMesh(gBath, new THREE.CylinderGeometry(0.02, 0.02, 2.05, 8), blackMetal, 1.25, 1.05, -1.55, false, false);
    addMesh(gBath, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 16), blackMetal, 1.05, 2.08, -1.55, false, false);
    addMesh(gBath, makeRoundedBox(0.52, 0.46, 1.42, 0.03, 2), blackMatteMat, -1.28, 0.64, -0.32);
    addMesh(gBath, makeRoundedBox(0.56, 0.06, 1.48, 0.02, 2), statuarioMat, -1.28, 0.89, -0.32);
    addMesh(gBath, new THREE.CylinderGeometry(0.16, 0.14, 0.10, 18), ceramicWhite, -1.26, 0.96, -0.68);
    addMesh(gBath, new THREE.CylinderGeometry(0.16, 0.14, 0.10, 18), ceramicWhite, -1.26, 0.96, 0.04);
    addMesh(gBath, makeRoundedBox(0.04, 0.94, 1.24, 0.02, 1), ledWhiteMat, -1.52, 1.56, -0.32, false, false);
    addMesh(gBath, makeRoundedBox(0.05, 0.82, 1.12, 0.02, 1), new THREE.MeshPhysicalMaterial({ color: 0xd4dde6, metalness: 0.92, roughness: 0.06, envMapIntensity: 1.8 }), -1.50, 1.56, -0.32, false, false);

    // STEP 5 (0.71–0.84): White Boucle Sofa, Charcoal Rug, Black Pillows & Obsidian Bedroom!
    const gRug = makeGrow(-2.85, 1.35, 0.71, 0.12);
    addMesh(gRug, makeRoundedBox(3.6, 0.03, 2.5, 0.012, 1), new THREE.MeshStandardMaterial({ map: tex.bwRug, roughness: 0.96 }), 0, 0.045, 0, false, true);

    const gSofa = makeGrow(-3.65, 1.65, 0.73, 0.14);
    addMesh(gSofa, makeRoundedBox(1.05, 0.36, 2.55, 0.12, 2), whiteBoucle, 0, 0.22, 0);
    addMesh(gSofa, makeRoundedBox(0.30, 0.72, 2.55, 0.12, 2), whiteBoucle, -0.42, 0.44, 0);
    addMesh(gSofa, makeRoundedBox(0.95, 0.56, 0.28, 0.10, 2), whiteBoucle, 0, 0.36, 1.24);
    addMesh(gSofa, makeRoundedBox(0.95, 0.56, 0.28, 0.10, 2), whiteBoucle, 0, 0.36, -1.24);
    addMesh(gSofa, makeRoundedBox(0.76, 0.10, 0.48, 0.04, 1), blackMatteMat, 0.16, 0.40, -0.92);
    const p1 = addMesh(gSofa, makeRoundedBox(0.16, 0.34, 0.34, 0.07, 2), blackMatteMat, -0.18, 0.54, 0.78); p1.rotation.z = -0.22; p1.rotation.y = 0.24;
    const p2 = addMesh(gSofa, makeRoundedBox(0.16, 0.34, 0.34, 0.07, 2), greyFabric, -0.18, 0.54, -0.74); p2.rotation.z = -0.22; p2.rotation.y = -0.22;
    addMesh(gSofa, makeRoundedBox(0.14, 0.30, 0.30, 0.06, 2), ceramicWhite, -0.16, 0.52, 0.36).rotation.z = -0.20;

    const gCoffee = makeGrow(-2.15, 1.55, 0.76, 0.12);
    addMesh(gCoffee, makeRoundedBox(0.92, 0.09, 1.38, 0.03, 2), statuarioMat, 0, 0.36, 0);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 18), blackMatteMat, 0, 0.17, -0.35);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 18), blackMatteMat, 0, 0.17, 0.35);

    const gChair = makeGrow(-2.15, 3.05, 0.78, 0.12); gChair.rotation.y = -2.45;
    addMesh(gChair, makeRoundedBox(0.76, 0.26, 0.72, 0.10, 2), greyFabric, 0, 0.34, 0);
    addMesh(gChair, makeRoundedBox(0.22, 0.54, 0.72, 0.09, 2), blackMatteMat, -0.32, 0.56, 0);
    [[-0.26, -0.24], [-0.26, 0.24], [0.26, -0.24], [0.26, 0.24]].forEach(([lx, lz]) => addMesh(gChair, new THREE.CylinderGeometry(0.028, 0.022, 0.24, 10), blackMetal, lx, 0.12, lz));

    const gBed = makeGrow(-3.25, -2.55, 0.75, 0.14);
    addMesh(gBed, makeRoundedBox(1.92, 0.30, 2.18, 0.07, 2), blackMatteMat, 0, 0.22, 0);
    for (let i = 0; i < 6; i++) addMesh(gBed, makeRoundedBox(0.34, 1.18, 0.18, 0.05, 2), charcMatteMat, -0.87 + i * 0.348, 0.65, -1.08);
    addMesh(gBed, makeRoundedBox(1.78, 0.28, 1.98, 0.08, 2), whiteBoucle, 0, 0.46, 0.02);
    addMesh(gBed, makeRoundedBox(1.80, 0.08, 0.65, 0.03, 1), blackMatteMat, 0, 0.60, 0.64);
    addMesh(gBed, makeRoundedBox(0.76, 0.18, 0.46, 0.06, 2), greyFabric, -0.44, 0.66, -0.68);
    addMesh(gBed, makeRoundedBox(0.76, 0.18, 0.46, 0.06, 2), ceramicWhite, 0.44, 0.66, -0.68);
    [-1.32, 1.32].forEach(nx => {
      addMesh(gBed, makeRoundedBox(0.50, 0.42, 0.46, 0.03, 2), blackMatteMat, nx, 0.24, -0.82);
      addMesh(gBed, new THREE.CylinderGeometry(0.055, 0.075, 0.20, 12), blackMetal, nx, 0.55, -0.82);
      addMesh(gBed, new THREE.SphereGeometry(0.10, 14, 12), ledWhiteMat, nx, 0.69, -0.82, false, false);
    });

    // STEP 6 (0.84–1.00): Matte Black Halo Ring Chandelier, 4000K LED Glow, Floor Lamp, B&W Art & Props!
    const gHalo = makeGrow(2.35, 1.48, 0.84, 0.14, true);
    addMesh(gHalo, new THREE.TorusGeometry(0.76, 0.032, 14, 56), blackMetal, 0, 2.22, 0, false, false).rotation.x = Math.PI * 0.5;
    addMesh(gHalo, new THREE.TorusGeometry(0.76, 0.016, 10, 56), ledWhiteMat, 0, 2.19, 0, false, false).rotation.x = Math.PI * 0.5;
    addMesh(gHalo, new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6), blackMetal, -0.52, 2.50, 0, false, false);
    addMesh(gHalo, new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6), blackMetal, 0.52, 2.50, 0, false, false);

    const gLamp = makeGrow(-4.15, 2.95, 0.86, 0.12);
    addMesh(gLamp, new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16), statuarioMat, 0, 0.05, 0);
    const archCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.05, 0), new THREE.Vector3(0, 1.65, -0.15), new THREE.Vector3(0.45, 2.02, -0.68), new THREE.Vector3(0.95, 1.88, -0.95)]);
    addMesh(gLamp, new THREE.TubeGeometry(archCurve, 22, 0.018, 8, false), blackMetal, 0, 0, 0, false, false);
    addMesh(gLamp, new THREE.SphereGeometry(0.11, 14, 12), ledWhiteMat, 0.95, 1.80, -0.95, false, false);

    const gProps = makeGrow(0, 0, 0.88, 0.12);
    addMesh(gProps, makeRoundedBox(0.28, 0.30, 0.30, 0.03, 1), blackMetal, 1.82, 1.09, -0.22);
    addMesh(gProps, new THREE.CylinderGeometry(0.04, 0.035, 0.08, 12), ceramicWhite, 1.82, 0.98, -0.02);
    addMesh(gProps, new THREE.CylinderGeometry(0.20, 0.11, 0.08, 18), blackMatteMat, 2.75, 1.00, 1.48);
    [[2.70, 1.06, 1.45, 0xe8e8e6], [2.80, 1.05, 1.52, 0x26282c], [2.74, 1.06, 1.56, 0x9ea2a8]].forEach(([fx, fy, fz, col]) => addMesh(gProps, new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 }), fx, fy, fz, false, false));
    addMesh(gProps, new THREE.CylinderGeometry(0.08, 0.11, 0.28, 16), ceramicWhite, 3.65, 0.94, 3.05);
    addMesh(gProps, new THREE.CylinderGeometry(0.06, 0.09, 0.22, 14), blackMatteMat, -2.10, 0.51, 1.33);
    addMesh(gProps, makeRoundedBox(0.28, 0.05, 0.36, 0.01, 1), blackMatteMat, -2.25, 0.43, 1.81);
    addMesh(gProps, makeRoundedBox(0.24, 0.04, 0.30, 0.01, 1), ceramicWhite, -2.25, 0.475, 1.81);

    const gTree1 = makeGrow(-4.65, -0.15, 0.86, 0.14); buildPottedPlant(gTree1, 0, 0, 1.08, blackMatteMat);
    const gArt = makeGrow(0.92, -4.06, 0.88, 0.12);
    addMesh(gArt, makeRoundedBox(1.22, 1.56, 0.05, 0.018, 1), blackMetal, 0, 1.48, 0);
    gArt.add(addMesh(gArt, new THREE.PlaneGeometry(1.10, 1.44), new THREE.MeshStandardMaterial({ map: tex.bwArt, roughness: 0.72 }), 0, 1.48, 0.03, false, false));
    const gTree2 = makeGrow(0.32, -3.55, 0.90, 0.10); buildPottedPlant(gTree2, 0, 0, 0.78, blackMatteMat);

    // Subtle crisp ice-white scan wave sweeping grey box -> B&W interior!
    const scanWaveMat = new THREE.MeshBasicMaterial({ color: 0xeaf2ff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const scanWave = new THREE.Mesh(new THREE.PlaneGeometry(0.26, D + 1.4), scanWaveMat);
    scanWave.rotation.y = Math.PI * 0.5; scanWave.position.set(-W * 0.55, 1.38, 0); apt.add(scanWave);
    const scanFloorMat = new THREE.MeshBasicMaterial({ color: 0xe2ecff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const scanFloor = new THREE.Mesh(new THREE.PlaneGeometry(0.62, D + 1.2), scanFloorMat);
    scanFloor.rotation.x = -Math.PI * 0.5; scanFloor.position.set(-W * 0.55, 0.055, 0); apt.add(scanFloor);

    // Neutral crisp architectural 4000K PointLights!
    const kitLight  = new THREE.PointLight(0xf6f8fc, 0, 12.0, 1.6); kitLight.position.set(2.35, 2.25, 1.2); apt.add(kitLight);
    const livLight  = new THREE.PointLight(0xeef2f8, 0, 10.5, 1.6); livLight.position.set(-2.6, 2.30, 1.3); apt.add(livLight);
    const backLight = new THREE.PointLight(0xf2f4f8, 0, 9.5, 1.6);  backLight.position.set(0.8, 2.25, -2.5); apt.add(backLight);

    // ===== SMART ANIMATED CEILING SLAB (CLOSED when inside entry/walkthrough, smoothly LIFTS OPEN during cutaway!) =====
    const ceilGroup = new THREE.Group();
    const ceilMat = new THREE.MeshStandardMaterial({
      color: 0x909398, roughness: 0.86, transparent: true, opacity: 1.0
    });
    const ceilSlab = addMesh(ceilGroup, new THREE.BoxGeometry(W + 0.3, 0.16, D + 0.3), ceilMat, 0, H + 0.09, 0, false, true);
    // Matte black architectural recessed magnetic track lighting rails + glowing 4000K LED strips + spotlights!
    [-2.4, 2.4].forEach(tx => {
      addMesh(ceilGroup, new THREE.BoxGeometry(0.08, 0.04, D - 1.2), blackMetal, tx, H - 0.01, 0, false, false);
      [-2.2, 0.0, 2.2].forEach(tz => addMesh(ceilGroup, new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), ledWhiteMat, tx, H - 0.025, tz, false, false));
    });
    // Perimeter floating LED shadow-gap cove strips along the ceiling edge!
    addMesh(ceilGroup, new THREE.BoxGeometry(W - 0.8, 0.025, 0.05), ledWhiteMat, 0, H - 0.005, -D * 0.5 + 0.32, false, false);
    addMesh(ceilGroup, new THREE.BoxGeometry(0.05, 0.025, D - 0.8), ledWhiteMat, -W * 0.5 + 0.32, H - 0.005, 0, false, false);
    addMesh(ceilGroup, new THREE.BoxGeometry(0.05, 0.025, D - 0.8), ledWhiteMat,  W * 0.5 - 0.32, H - 0.005, 0, false, false);
    // Dark bronze recessed curtain slot pocket right over the panoramic window!
    addMesh(ceilGroup, new THREE.BoxGeometry(0.32, 0.06, D - 0.2), blackMetal, -W * 0.5 + 0.24, H - 0.02, 0, false, false);
    apt.add(ceilGroup);

    scene.add(apt);

    return {
      apt, ceilGroup, ceilMat, buildGroup, builder1, builder2, laserBeam, growItems,
      scanWave, scanWaveMat, scanFloor, scanFloorMat,
      mats: { floorMat, bathFloorMat, wallMainMat, ledWhiteMat },
      lights: { kitLight, livLight, backLight },
      tex
    };
  }

  function sampleCam(p, activeFloorWorldY) {
    const t = clamp(p, 0, 1);
    let i0 = 0;
    for (let i = 0; i < CAM_KEYS.length - 1; i++) if (t >= CAM_KEYS[i].t) i0 = i;
    const i1 = Math.min(CAM_KEYS.length - 1, i0 + 1);
    const a = CAM_KEYS[i0], b = CAM_KEYS[i1];
    const lt = smoother((t - a.t) / Math.max(0.0001, b.t - a.t));
    const aOff = a.trackFloor ? (activeFloorWorldY - 14.0) : 0;
    const bOff = b.trackFloor ? (activeFloorWorldY - 14.0) : 0;
    return {
      pos: [lerp(a.pos[0], b.pos[0], lt), lerp(a.pos[1] + aOff, b.pos[1] + bOff, lt), lerp(a.pos[2], b.pos[2], lt)],
      tgt: [lerp(a.tgt[0], b.tgt[0], lt), lerp(a.tgt[1] + aOff, b.tgt[1] + bOff, lt), lerp(a.tgt[2], b.tgt[2], lt)],
      fov: lerp(a.fov, b.fov, lt)
    };
  }

  function create(canvas, opts = {}) {
    if (!canvas || typeof THREE === 'undefined') return null;
    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');

    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
    catch (err) { console.warn('Hero Three.js WebGL unavailable:', err); return null; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 16;
    const scene = new THREE.Scene();
    const fogPink = new THREE.Color(0xe6b6c2);
    const fogBlue = new THREE.Color(0xbad8f2);
    scene.fog = new THREE.FogExp2(fogPink.getHex(), 0.0056);
    const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.15, 280);

    const tex = buildTextures(isMobile, maxAniso);
    const envPink = buildEnvMap(renderer, tex.skyPink, 0xffd2be, 0xc8a4c2);
    const envBlue = buildEnvMap(renderer, tex.skyBlue, 0xfff6e4, 0x8cc2f2);
    scene.environment = envPink;
    let usingBlueEnv = false;

    // GLSL ES 1.00 safe dual-sky dome blending smoothly from rose-pink sunset (0) -> bright clear light-blue sky (1)!
    const skyUniforms = {
      uPink: { value: tex.skyPink },
      uBlue: { value: tex.skyBlue },
      uBlend: { value: 0.0 },
      uGammaIn: { value: 1.0 }
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(190, 28, 18),
      new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D uPink; uniform sampler2D uBlue; uniform float uBlend; uniform float uGammaIn; varying vec2 vUv; void main() { vec3 a = pow(max(texture2D(uPink, vUv).rgb, vec3(0.0001)), vec3(uGammaIn)); vec3 b = pow(max(texture2D(uBlue, vUv).rgb, vec3(0.0001)), vec3(uGammaIn)); gl_FragColor = vec4(mix(a, b, uBlend), 1.0); }'
      })
    );
    scene.add(skyDome);

    const hemi = new THREE.HemisphereLight(0xf6c2cc, 0x5c4f66, 0.72);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffcfad, 1.62);
    sun.position.set(-15, 24, 16);
    sun.castShadow = true; sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    sun.shadow.camera.near = 2; sun.shadow.camera.far = 65;
    const sc = 11.0; sun.shadow.camera.left = -sc; sun.shadow.camera.right = sc; sun.shadow.camera.top = sc; sun.shadow.camera.bottom = -sc;
    sun.shadow.bias = -0.0004; sun.shadow.radius = 2.6; scene.add(sun);
    const fill = new THREE.DirectionalLight(0x8bc2f5, 0.56); fill.position.set(16, 14, -14); scene.add(fill);

    // Light subtle EffectComposer + UnrealBloomPass (desktop + WebGL2 safe try/catch!)
    let composer = null, bloomPass = null;
    if (!isMobile && typeof THREE.EffectComposer === 'function' && typeof THREE.RenderPass === 'function' && typeof THREE.UnrealBloomPass === 'function' && typeof THREE.ShaderPass === 'function') {
      try {
        const w0 = Math.max(240, window.innerWidth), h0 = Math.max(240, window.innerHeight);
        composer = new THREE.EffectComposer(renderer);
        composer.addPass(new THREE.RenderPass(scene, camera));
        bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(w0, h0), 0.22, 0.34, 0.94);
        composer.addPass(bloomPass);
        // Compact ACESFilmic + linear->sRGB final pass (sharp Octane Render contrast, zero washed-out bloom!)
        const outShader = {
          uniforms: { tDiffuse: { value: null } },
          vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);} void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = pow(aces(max(c.rgb * 1.02, vec3(0.0))), vec3(1.0/2.2)); gl_FragColor = vec4(col, 1.0); }'
        };
        const outPass = new THREE.ShaderPass(outShader);
        outPass.renderToScreen = true;
        composer.addPass(outPass);
        skyUniforms.uGammaIn.value = 2.2;
      } catch (e) {
        console.warn('EffectComposer disabled, falling back to renderer:', e);
        composer = null; bloomPass = null;
      }
    }

    const cHemiPink = new THREE.Color(0xf6c2cc), cHemiBlue = new THREE.Color(0xd2e8ff);
    const cSunPink  = new THREE.Color(0xffcfad), cSunBlue  = new THREE.Color(0xfff5e4);
    const cClTopP = new THREE.Color(0xf2c8c8), cClTopB = new THREE.Color(0xffffff);
    const cClMidP = new THREE.Color(0xd8a6b4), cClMidB = new THREE.Color(0xddeaf6);
    const cClLowP = new THREE.Color(0x9a7a92), cClLowB = new THREE.Color(0xa6c2db);

    const clouds = buildArchitecturalClouds(scene);
    const city = buildMoscowCityWorld(scene, tex);
    const apt = buildApartmentDollhouse(scene, tex, city);

    const cGreyConcrete = new THREE.Color(0x8b8e93);
    const cAshWhite     = new THREE.Color(0xebebea);
    const cBathGrey     = new THREE.Color(0x909398);
    const cBathWhite    = new THREE.Color(0xf6f6f5);
    const cWallGrey     = new THREE.Color(0x909398);
    const cWallWhite    = new THREE.Color(0xf4f4f2);

    let activeTierId = opts.initialTier || 'city';
    let repairMode = opts.initialMode || 'full';
    let targetProgress = 0, progress = 0, active = true, playing = false;
    let lastStageIdx = -1, lastBuildStep = -1, lastTowerStep = -1;
    let mouseX = 0, mouseY = 0, smMouseX = 0, smMouseY = 0;
    let raf = 0, lastNow = performance.now();
    let swappedToAsh = false, swappedToStatuario = false, swappedWallsWhite = false, camInitialized = false;
    let curCityDrop = 0;

    const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), desPos = new THREE.Vector3(), desTgt = new THREE.Vector3();
    const projV = new THREE.Vector3(), raycaster = new THREE.Raycaster(), pointerNDC = new THREE.Vector2(-9, -9);

    function getTierObj(id) { return FLOOR_TIERS.find(f => f.id === id) || FLOOR_TIERS[1]; }
    function resize() {
      const w = Math.max(240, window.innerWidth), h = Math.max(240, window.innerHeight);
      renderer.setSize(w, h, false);
      if (composer) composer.setSize(w, h);
      if (bloomPass) bloomPass.setSize(w, h);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    resize(); window.addEventListener('resize', resize);

    function onPointerMove(e) {
      mouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      mouseY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerNDC.set(mouseX, -mouseY);
      if (progress > 0.36 && progress < 0.56) {
        raycaster.setFromCamera(pointerNDC, camera);
        canvas.style.cursor = raycaster.intersectObjects(city.rayTargets, false).length ? 'pointer' : 'default';
      } else canvas.style.cursor = 'default';
    }
    function onClick(e) {
      if (progress <= 0.36 || progress >= 0.56) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1, ny = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(city.rayTargets, false);
      if (hits.length) {
        activeTierId = hits[0].object.userData.tierId;
        if (opts.onFloorSelect) opts.onFloorSelect(activeTierId);
      }
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('click', onClick);

    function updateScene(p, elapsed, dt) {
      const tier = getTierObj(activeTierId);

      // Smooth sky transition: rose-pink sunset (0..18%) -> clean bright light-blue sky (26..100%)!
      const skyBlend = smooth(clamp((p - 0.10) / 0.16, 0, 1));
      skyUniforms.uBlend.value = skyBlend;
      scene.fog.color.copy(fogPink).lerp(fogBlue, skyBlend);
      hemi.color.copy(cHemiPink).lerp(cHemiBlue, skyBlend);
      sun.color.copy(cSunPink).lerp(cSunBlue, skyBlend);
      clouds.matTop.color.copy(cClTopP).lerp(cClTopB, skyBlend);
      clouds.matMid.color.copy(cClMidP).lerp(cClMidB, skyBlend);
      clouds.matLow.color.copy(cClLowP).lerp(cClLowB, skyBlend);
      if (skyBlend > 0.45 && !usingBlueEnv) { scene.environment = envBlue; usingBlueEnv = true; }
      else if (skyBlend < 0.35 && usingBlueEnv) { scene.environment = envPink; usingBlueEnv = false; }

      // Blinking aviation beacons on Mercury crown & yellow crane tips
      const blink = Math.sin(elapsed * 3.2) > 0.30;
      city.beaconMat.color.setRGB(1.0, blink ? 0.28 : 0.04, blink ? 0.22 : 0.03);

      // ===== ACT 2: REAL-TIME ANIMATED TOWER CONSTRUCTION (p 0.16..0.38!) =====
      const buildP = clamp((p - 0.14) / 0.22, 0, 1);
      const tStep = buildP < 0.22 ? 0 : (buildP < 0.55 ? 1 : (buildP < 0.86 ? 2 : 3));
      if (tStep !== lastTowerStep) { lastTowerStep = tStep; if (opts.onTowerStep) opts.onTowerStep(tStep, buildP); }

      // Concrete core grows first (0.00 -> 0.42)
      const coreScale = Math.max(0.08, easeOutCubic(clamp(buildP / 0.42, 0, 1)));
      city.coreMesh.scale.y = coreScale;
      city.coreMesh.position.y = (coreScale * 66.0) * 0.5;

      // 14 concrete floor slabs + glass curtain-wall rows zip upward floor by floor!
      let topDeckY = 6.0;
      city.buildLevels.forEach((lvl, i) => {
        const fStart = 0.08 + (i / city.totalLevels) * 0.48;
        const slabT = clamp((buildP - fStart) / 0.10, 0, 1);
        const glassT = clamp((buildP - (fStart + 0.18)) / 0.12, 0, 1);
        lvl.visible = slabT > 0.01;
        if (lvl.visible) {
          const s = easeOutBack(slabT);
          lvl.scale.set(Math.min(1.02, s), Math.max(0.01, easeOutCubic(slabT)), Math.min(1.02, s));
          lvl.userData.glassShell.visible = glassT > 0.02;
          lvl.userData.bandTrim.visible = glassT > 0.02;
          if (lvl.userData.glassShell.visible) lvl.userData.glassShell.scale.y = Math.max(0.01, easeOutCubic(glassT));
          topDeckY = (i + 1) * city.slabH;
        }
      });

      // Climbing ACS formwork shroud rides active pouring floor, hides cleanly when done
      const fwVis = buildP > 0.06 && buildP < 0.94;
      city.formwork.visible = fwVis;
      if (fwVis) {
        city.formwork.position.y = lerp(6.0, city.totalLevels * city.slabH - 2.0, clamp(buildP / 0.85, 0, 1));
        city.formwork.scale.setScalar(1.0 - easeInQuad(clamp((buildP - 0.84) / 0.10, 0, 1)));
      }
      // Orange exterior hoist elevator slides smoothly up & down during construction!
      city.hoistCab.visible = buildP > 0.10 && buildP < 0.96;
      city.hoistRail.visible = buildP > 0.06 && buildP < 0.96;
      if (city.hoistCab.visible) {
        const maxH = Math.max(8, topDeckY - 4);
        city.hoistCab.position.y = 4 + (0.5 + 0.5 * Math.sin(elapsed * 0.75)) * maxH;
      }

      // Iconic crown snaps in cleanly at end of build
      const crT = clamp((buildP - 0.84) / 0.14, 0, 1);
      city.crownGroup.visible = crT > 0.01;
      if (city.crownGroup.visible) {
        city.crownGroup.scale.setScalar(Math.max(0.01, easeOutBack(crT)));
        city.crownGroup.position.y = lerp(6.0, 0.0, easeOutCubic(crT));
      }

      // 3 YELLOW TOWER CRANES slew, slide trolleys, hoist swinging copper glass panels, then smoothly retract once tower completes!
      const craneExit = smooth(clamp((p - 0.36) / 0.055, 0, 1));
      city.cranes.forEach((cr, idx) => {
        const craneScale = Math.max(0.001, 1.0 - craneExit);
        cr.root.visible = craneScale > 0.02;
        if (!cr.root.visible) return;
        cr.root.scale.setScalar(craneScale);
        cr.slew.rotation.y = cr.initAngle + Math.sin(elapsed * 0.38 + idx * 1.9) * 0.55;
        const tx = cr.jibLen * (0.36 + 0.44 * (0.5 + 0.5 * Math.sin(elapsed * 0.52 + idx * 1.3)));
        cr.trolley.position.x = tx;
        const cableLen = 9.0 + 7.5 * (0.5 + 0.5 * Math.cos(elapsed * 0.65 + idx * 2.1));
        cr.hoistCable.scale.y = cableLen / 14.0;
        cr.hoistCable.position.y = -cableLen * 0.5;
        cr.hookGroup.position.y = -cableLen;
        cr.hookGroup.rotation.z = Math.sin(elapsed * 1.6 + idx) * 0.07;
        cr.collar.position.y = Math.min(54, Math.max(12, topDeckY * 0.72));
      });

      // Animate Moskva River cruise boat & highway car traffic streaks continuously!
      const bX = -60 + ((elapsed * 3.8) % 120);
      const bZ = -1 + Math.sin(bX * 0.03) * 5.0 - bX * 0.10;
      city.boatGroup.position.set(bX, -23.36, bZ);
      city.boatGroup.rotation.y = Math.atan2(0.10 - Math.cos(bX * 0.03) * 5.0 * 0.03, 1);
      city.cars.forEach(c => {
        c.x += c.dir * c.speed * dt;
        if (c.x > 78) c.x = -78;
        if (c.x < -78) c.x = 78;
        c.mesh.position.set(c.x, -23.42, c.baseZ - c.x * c.slope + c.lane);
      });

      // Logical elevation shift of surrounding city when inside the apartment
      const inApt = smooth((p - 0.52) / 0.08);
      curCityDrop += ((inApt * tier.cityDrop) - curCityDrop) * Math.min(1, dt * 4);
      city.groundGroup.position.y = curCityDrop;
      city.groundPlane.position.y = -24 + curCityDrop;

      // Smart Ceiling Slab: CLOSED on deep window entry (p<0.58) & INSIDE walkthrough (0.76..0.945),
      // smoothly lifts open during cutaway dollhouse views (0.58..0.76 & 0.945..1.0)!
      const openCutaway = smooth(clamp((p - 0.57) / 0.035, 0, 1)) * (1.0 - smooth(clamp((p - 0.75) / 0.035, 0, 1)));
      const openFinale  = smooth(clamp((p - 0.945) / 0.035, 0, 1));
      const ceilOpen = Math.max(openCutaway, openFinale);
      apt.ceilGroup.visible = ceilOpen < 0.98;
      apt.ceilGroup.position.y = ceilOpen * 3.8;
      apt.ceilMat.opacity = Math.max(0.0, 1.0 - ceilOpen * 1.15);
      apt.ceilMat.color.copy(cWallGrey).lerp(cWallWhite, easeOutCubic(clamp((p - 0.65) / 0.08, 0, 1)));

      // Keep hero tower visible all the way THROUGH the deep fly-in (0.48 -> 0.56)!
      city.heroGroup.visible = p < 0.57;
      apt.apt.visible = p > 0.535;

      scene.fog.density = lerp(0.0056, 0.0032, inApt);

      clouds.group.visible = p < 0.60;
      const cloudFade = 1.0 - smooth((p - 0.42) / 0.14);
      clouds.clouds.forEach(cl => {
        const ud = cl.userData;
        cl.position.y = ud.baseY + Math.sin(elapsed * ud.speed + ud.phase) * 0.42;
        cl.position.x = ud.baseX + Math.sin(elapsed * ud.speed * 0.4 + ud.phase) * 0.80;
        cl.scale.setScalar(Math.max(0.001, lerp(1, 0.01, 1 - cloudFade)));
      });

      // Click-only glowing floor bands on finished Mercury Tower (0.36..0.55)
      const focusFloorAmt = smooth((p - 0.35) / 0.06) * (1.0 - smooth((p - 0.54) / 0.04));
      FLOOR_TIERS.forEach(ft => {
        const fb = city.floorBands[ft.id];
        const isSel = ft.id === activeTierId;
        const pulse = 0.90 + 0.10 * Math.sin(elapsed * 2.4);
        const tgt = isSel ? Math.max(0.32, focusFloorAmt) * pulse : 0.0;
        const rimTgt = isSel ? Math.max(0.42, focusFloorAmt) * 0.92 : focusFloorAmt * 0.18;
        fb.cur += (tgt - fb.cur) * Math.min(1, dt * 6);
        fb.rimCur += (rimTgt - fb.rimCur) * Math.min(1, dt * 6);
        fb.glowMat.emissiveIntensity = fb.cur * 1.85;
        fb.glowMat.opacity = Math.min(0.68, fb.cur * 0.58);
        fb.spMat.opacity = Math.min(0.76, fb.cur * 0.64);
        fb.rimMat.opacity = Math.min(0.95, fb.rimCur);
      });
      city.floorLight.position.y += ((tier.y - city.heroGroup.position.y) - city.floorLight.position.y) * Math.min(1, dt * 5);
      city.floorLight.intensity = focusFloorAmt * 3.0;

      // ===== STAGE 4 (0.55..0.75): PURE GREY BOX -> 7-STEP BLACK & WHITE (Ч/Б) RENOVATION! =====
      const transP = clamp((p - 0.58) / 0.16, 0, 1);

      let bStep = 0;
      for (let i = 0; i < BUILD_STEPS.length; i++) if (transP >= BUILD_STEPS[i].t0) bStep = i;
      if (bStep !== lastBuildStep) { lastBuildStep = bStep; if (opts.onBuildStep) opts.onBuildStep(bStep, transP); }

      const rawBuild = repairMode === 'refresh' ? 0.35 : 1.0;
      const buildScale = rawBuild > 0 ? Math.max(0, 1.0 - easeInQuad(clamp((transP - 0.08) / 0.16, 0, 1))) : 0;
      apt.buildGroup.visible = buildScale > 0.02 && p < 0.72;
      if (apt.buildGroup.visible) {
        apt.buildGroup.scale.setScalar(buildScale);
        apt.builder1.position.y = Math.abs(Math.sin(elapsed * 2.2)) * 0.028;
        apt.builder2.position.y = Math.abs(Math.sin(elapsed * 1.9 + 1.1)) * 0.022;
        apt.laserBeam.scale.y = 0.85 + Math.sin(elapsed * 5.0) * 0.22;
      }

      const waveP = clamp((transP - 0.12) / 0.18, 0, 1);
      const waveEnv = Math.sin(waveP * Math.PI);
      const wx = lerp(-5.8, 5.8, smoother(waveP));
      apt.scanWave.position.x = wx; apt.scanFloor.position.x = wx;
      apt.scanWaveMat.opacity = waveEnv * 0.44; apt.scanFloorMat.opacity = waveEnv * 0.56;

      // Floor swaps from COLD GREY CONCRETE -> PALE ASH WOOD (normalMap + roughnessMap!) & STATUARIO MARBLE
      if (waveP >= 0.34 && !swappedToAsh) {
        apt.mats.floorMat.map = apt.tex.ashFloor; apt.mats.floorMat.normalMap = apt.tex.floorNormal; apt.mats.floorMat.roughnessMap = apt.tex.floorRough; apt.mats.floorMat.roughness = 0.52; apt.mats.floorMat.needsUpdate = true; swappedToAsh = true;
      } else if (waveP < 0.30 && swappedToAsh) {
        apt.mats.floorMat.map = apt.tex.concrete; apt.mats.floorMat.normalMap = apt.tex.concreteNormal; apt.mats.floorMat.roughnessMap = null; apt.mats.floorMat.roughness = 0.88; apt.mats.floorMat.needsUpdate = true; swappedToAsh = false;
      }
      if (waveP >= 0.62 && !swappedToStatuario) {
        apt.mats.bathFloorMat.map = apt.tex.statuario; apt.mats.bathFloorMat.normalMap = null; apt.mats.bathFloorMat.roughnessMap = apt.tex.marbleRough; apt.mats.bathFloorMat.roughness = 0.20; apt.mats.bathFloorMat.needsUpdate = true; swappedToStatuario = true;
      } else if (waveP < 0.58 && swappedToStatuario) {
        apt.mats.bathFloorMat.map = apt.tex.concrete; apt.mats.bathFloorMat.normalMap = apt.tex.concreteNormal; apt.mats.bathFloorMat.roughnessMap = null; apt.mats.bathFloorMat.roughness = 0.80; apt.mats.bathFloorMat.needsUpdate = true; swappedToStatuario = false;
      }
      if (transP >= 0.28 && !swappedWallsWhite) {
        apt.mats.wallMainMat.map = null; apt.mats.wallMainMat.normalMap = null; apt.mats.wallMainMat.roughness = 0.66; apt.mats.wallMainMat.needsUpdate = true; swappedWallsWhite = true;
      } else if (transP < 0.24 && swappedWallsWhite) {
        apt.mats.wallMainMat.map = apt.tex.concrete; apt.mats.wallMainMat.normalMap = apt.tex.concreteNormal; apt.mats.wallMainMat.roughness = 0.90; apt.mats.wallMainMat.needsUpdate = true; swappedWallsWhite = false;
      }
      apt.mats.floorMat.color.copy(cGreyConcrete).lerp(cAshWhite, easeOutCubic(clamp((waveP - 0.15) / 0.55, 0, 1)));
      apt.mats.bathFloorMat.color.copy(cBathGrey).lerp(cBathWhite, easeOutCubic(clamp((waveP - 0.40) / 0.45, 0, 1)));
      apt.mats.wallMainMat.color.copy(cWallGrey).lerp(cWallWhite, easeOutCubic(clamp((transP - 0.24) / 0.18, 0, 1)));

      apt.growItems.forEach(g => {
        const lt = clamp((transP - g.userData.start) / g.userData.dur, 0, 1);
        if (lt <= 0.005) g.visible = false;
        else {
          g.visible = true;
          if (g.userData.fromTop) { g.scale.set(1, 1, 1); g.position.y = lerp(2.2, 0.0, easeOutCubic(lt)); }
          else { const s = Math.max(0.001, easeOutBack(lt)); g.scale.set(s, Math.min(1.06, s), s); g.position.y = 0; }
        }
      });

      const lightAmt = smoother(clamp((transP - 0.78) / 0.22, 0, 1));
      apt.mats.ledWhiteMat.emissiveIntensity = lightAmt * 1.75;
      apt.lights.kitLight.intensity = lightAmt * 1.90;
      apt.lights.livLight.intensity = lightAmt * 1.50;
      apt.lights.backLight.intensity = lightAmt * 1.25;

      // Damped cinema-crane camera lerp (~0.05/frame)
      const camLerp = 1.0 - Math.pow(0.95, Math.min(3.0, dt * 60.0));
      smMouseX += (mouseX - smMouseX) * camLerp;
      smMouseY += (mouseY - smMouseY) * camLerp;
      const pxScale = (p > 0.80 && p < 0.95) ? 0.12 : 0.36;

      const s = sampleCam(p, tier.y);
      desPos.set(s.pos[0] + smMouseX * pxScale, s.pos[1] - smMouseY * pxScale * 0.6, s.pos[2]);
      desTgt.set(s.tgt[0], s.tgt[1], s.tgt[2]);
      if (!camInitialized) { camPos.copy(desPos); camTgt.copy(desTgt); camera.fov = s.fov; camera.updateProjectionMatrix(); camInitialized = true; }
      else { camPos.lerp(desPos, camLerp); camTgt.lerp(desTgt, camLerp); if (Math.abs(camera.fov - s.fov) > 0.02) { camera.fov = lerp(camera.fov, s.fov, camLerp); camera.updateProjectionMatrix(); } }
      camera.position.copy(camPos); camera.lookAt(camTgt); skyDome.position.copy(camera.position);

      if (opts.onHotspots) {
        const vw = window.innerWidth, vh = window.innerHeight;
        const list = HOTSPOTS.map(h => {
          let sx = 0, sy = 0, onScreen = false;
          if (p >= h.t0 && p <= h.t1) {
            projV.set(h.pos[0], h.pos[1], h.pos[2]).project(camera);
            if (projV.z < 1 && projV.x >= -0.92 && projV.x <= 0.92 && projV.y >= -0.74 && projV.y <= 0.80) {
              sx = Math.max(40, Math.min(vw - 26, (projV.x * 0.5 + 0.5) * vw));
              sy = Math.max(88, Math.min(vh - 115, (-projV.y * 0.5 + 0.5) * vh));
              if (sx < 390 && sy > vh - 275) sy = vh - 285;
              onScreen = true;
            }
          }
          return { id: h.id, title: h.title, desc: h.desc, x: sx, y: sy, flipLeft: sx > vw - 295, visible: onScreen };
        });
        const vis = list.filter(i => i.visible).sort((a, b) => a.y - b.y);
        for (let i = 1; i < vis.length; i++) if (Math.abs(vis[i].x - vis[i - 1].x) < 235 && vis[i].y - vis[i - 1].y < 86) vis[i].y = Math.min(vh - 115, vis[i - 1].y + 86);
        opts.onHotspots(list);
      }

      let sIdx = 0;
      for (let i = 0; i < STAGES.length; i++) if (p >= STAGES[i].t0) sIdx = i;
      if (sIdx !== lastStageIdx) { lastStageIdx = sIdx; if (opts.onStage) opts.onStage(sIdx, STAGES[sIdx], p); }
      if (opts.onProgress) opts.onProgress(p);
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - lastNow) * 0.001); lastNow = now;
      if (active) {
        if (playing) {
          targetProgress += dt / 38.0;
          if (targetProgress >= 1) { targetProgress = 1; playing = false; if (opts.onAutoEnd) opts.onAutoEnd(); }
        }
        const pLerp = playing ? (1 - Math.pow(0.88, Math.min(3, dt * 60))) : (1 - Math.pow(0.95, Math.min(3, dt * 60)));
        progress += (targetProgress - progress) * pLerp;
        if (Math.abs(targetProgress - progress) < 0.00025) progress = targetProgress;
        updateScene(progress, now * 0.001, dt);
        if (composer) composer.render();
        else renderer.render(scene, camera);
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return {
      FLOOR_TIERS, STAGES, TOWER_STEPS, BUILD_STEPS, HOTSPOTS,
      setProgress(p) { targetProgress = clamp(p, 0, 1); },
      getProgress() { return targetProgress; },
      goStage(idx) { const i = Math.max(0, Math.min(STAGES.length - 1, idx)); playing = false; const st = STAGES[i]; targetProgress = i === 0 ? 0.01 : clamp((st.t0 + Math.min(1, st.t1)) * 0.5, 0, 1); },
      setTier(id) { activeTierId = id; },
      setRepairMode(m) { repairMode = m || 'full'; },
      setActive(flag) { active = !!flag; },
      play() { playing = true; if (targetProgress >= 0.97) { progress = 0; targetProgress = 0; } },
      pause() { playing = false; },
      isPlaying() { return playing; },
      stop() { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('pointermove', onPointerMove); canvas.removeEventListener('click', onClick); envPink.dispose(); envBlue.dispose(); renderer.dispose(); }
    };
  }

  return { create, FLOOR_TIERS, STAGES, TOWER_STEPS, BUILD_STEPS, HOTSPOTS };
})();
