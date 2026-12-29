/* ==========================================================================
   HERO THREE.JS + GSAP SCROLLTRIGGER («ФАСАД» — ARCHITECTURAL PBR RENDER v2)
   Fully grounded high-rise architecture + rich micro-detailing + 7-step choreographed fit-out:
     - Cutaway apartment physically sits ATOP its bronze/glass Mercury Tower shaft + illuminated city grid below!
     - Floor elevation (12/18/28/42) shifts surrounding skyline height logically outside panoramic windows!
     - 7-step real renovation order («что сначала, что потом»):
         1. Concrete & laser crew (tripod laser, blueprints, drywall, cables, work lamp)
         2. Floor finish wave (concrete -> smoked oak parquet + marble bath)
         3. Walls, fluted walnut slats, baseboards, door frames & sheer curtains
         4. Kitchen tall units, Gola lowers, cooktop, oven, Calacatta backsplash & uppers
         5. Waterfall marble island, brass faucet, barstools, dining set & spa bathroom
         6. Living room rug, sectional boucle sofa, pillows, throw, coffee table & bedroom
         7. Suspended brass halo chandelier, LED strips, floor lamp, plants, art & countertop props!
     - Real procedural PMREMGenerator dusk envMap + MeshPhysicalMaterial + 512px PBR textures + PCFSoftShadowMap 2048px
     - GSAP scrub: 1.5 + framerate-independent ~0.05 camera lerp + Click-ONLY floor selection
   ========================================================================== */

window.HERO_THREE = (() => {
  'use strict';

  const FLOOR_TIERS = [
    { id: 'start',     num: 12, name: 'СТАРТ',    y: 4.5,  cityDrop:  4.5, accent: 0xffd59a, wall: 0xe6e2dc, low: 0xb7aa9a, sofa: 0xd6d0c7, rate: 26000 },
    { id: 'city',      num: 18, name: 'СИТИ',     y: 14.0, cityDrop:  0.0, accent: 0xffbe6b, wall: 0xe0dad0, low: 0x5c4636, sofa: 0xdad2c7, rate: 34000 },
    { id: 'atelier',   num: 28, name: 'АТЕЛЬЕ',   y: 23.5, cityDrop: -7.5, accent: 0xffb35c, wall: 0xd8cfc3, low: 0x473326, sofa: 0xcfc4b6, rate: 48000 },
    { id: 'penthouse', num: 42, name: 'ПЕНТХАУС', y: 33.0, cityDrop:-16.0, accent: 0xffcf78, wall: 0xc8c2b9, low: 0x262427, sofa: 0x8d8983, rate: 72000 }
  ];

  const STAGES = [
    { id: 'clouds',  t0: 0.00, t1: 0.16, tag: '01 · ОБЛАКА И ЗАКАТ',   title: 'ФАСАД' },
    { id: 'tower',   t0: 0.16, t1: 0.30, tag: '02 · МЕРКУРИЙ СИТИ',    title: 'Небоскрёб «Москва-Сити»' },
    { id: 'floor',   t0: 0.30, t1: 0.50, tag: '03 · ВЫБОР ЭТАЖА',      title: 'Выберите свой этаж' },
    { id: 'cutaway', t0: 0.50, t1: 0.77, tag: '04 · ПОЭТАПНЫЙ РЕМОНТ', title: 'Что сначала, что потом' },
    { id: 'walk',    t0: 0.77, t1: 0.94, tag: '05 · ВНУТРИ КВАРТИРЫ',  title: 'Детали, свет и панорама' },
    { id: 'finale',  t0: 0.94, t1: 1.01, tag: '06 · ВАШ ПРОЕКТ',       title: 'Создай свою кухню' }
  ];

  const BUILD_STEPS = [
    { id: 0, label: 'Бетон, лазер и бригада',   t0: 0.00, t1: 0.15 },
    { id: 1, label: 'Пол: дуб и мрамор',        t0: 0.15, t1: 0.29 },
    { id: 2, label: 'Стены, рейки и шторы',     t0: 0.29, t1: 0.43 },
    { id: 3, label: 'Кухня и техника',          t0: 0.43, t1: 0.58 },
    { id: 4, label: 'Остров, стол и ванная',    t0: 0.58, t1: 0.71 },
    { id: 5, label: 'Мягкая мебель и спальня',  t0: 0.71, t1: 0.84 },
    { id: 6, label: 'Свет, декор и посуда',     t0: 0.84, t1: 1.00 }
  ];

  const HOTSPOTS = [
    { id: 'hs_counter', title: 'Остров Calacatta', desc: 'Водопадный мрамор, латунный смеситель и LED-цоколь', pos: [2.30, 1.05, 0.95], t0: 0.77, t1: 0.87 },
    { id: 'hs_facade',  title: 'Кухня и Gola',     desc: 'Дымчатый шпон ореха, кашемир и встроенная техника',  pos: [3.20, 1.52, -0.60], t0: 0.79, t1: 0.89 },
    { id: 'hs_light',   title: 'Свет 2700K',       desc: 'Подвесное латунное кольцо и скрытая подсветка',      pos: [2.35, 2.08, 1.48], t0: 0.80, t1: 0.90 },
    { id: 'hs_living',  title: 'Гостиная и вид',   desc: 'Букле, рейки ореха, торшер и панорама города',       pos: [-2.85, 1.12, 0.55], t0: 0.86, t1: 0.94 }
  ];

  // Camera keyframes (smooth cinema-crane path directly from tower -> floor -> attached cutaway -> walkthrough!)
  const CAM_KEYS = [
    { t: 0.00, pos: [-11.5, 47.0, 27.0],  tgt: [0.0, 38.0, -30.0], fov: 48 },
    { t: 0.14, pos: [-5.5,  37.5, 18.0],  tgt: [0.0, 30.0, -32.0], fov: 48 },
    { t: 0.25, pos: [17.0,  22.5, 14.5],  tgt: [0.0, 18.0, -32.0], fov: 45 },
    { t: 0.34, pos: [13.2,  16.8,  7.0],  tgt: [0.0, 14.0, -32.0], fov: 44, trackFloor: 1 },
    { t: 0.47, pos: [8.8,   15.4, -3.5],  tgt: [0.0, 14.0, -32.0], fov: 42, trackFloor: 1 },
    // Entering cutaway sitting directly ON TOP of its bronze Mercury Tower shaft!
    { t: 0.53, pos: [-10.8, 10.6, 12.2],  tgt: [-0.2, 0.0, 0.4],   fov: 41 },
    { t: 0.63, pos: [-9.2,   9.8, 11.2],  tgt: [0.1,  0.35, 0.2],  fov: 41 },
    { t: 0.75, pos: [8.6,    8.8, 11.2],  tgt: [-0.1, 0.55, 0.0],  fov: 41 },
    // First-person walkthrough past kitchen, island, dining & living room with panoramic city view!
    { t: 0.81, pos: [4.65,   1.88, 3.65], tgt: [1.75, 1.28, -0.5], fov: 55 },
    { t: 0.86, pos: [0.85,   1.76, 3.00], tgt: [2.25, 1.32,  0.8], fov: 55 },
    { t: 0.90, pos: [-0.30,  1.66, 2.50], tgt: [-3.3, 1.15, -0.8], fov: 54 },
    { t: 0.94, pos: [-2.15,  1.62, 1.75], tgt: [0.2,  1.22, -2.5], fov: 52 },
    // Grand finale showing glowing apartment cleanly crowning its skyscraper shaft over dusk city!
    { t: 1.00, pos: [10.4,   7.8, 12.2],  tgt: [0.0,  0.4, -0.4],  fov: 43 }
  ];

  function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t); return t * t * (3 - 2 * t); }
  function smoother(t) { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); }
  function easeOutCubic(t) { t = clamp(t); return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) {
    t = clamp(t);
    const c1 = 1.18, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function easeInQuad(t) { t = clamp(t); return t * t; }
  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function makeRoundedBox(w, h, d, r = 0.025, segs = 2) {
    const rad = Math.min(r, w * 0.40, h * 0.40, d * 0.40);
    const hw = Math.max(0.002, w * 0.5 - rad);
    const hh = Math.max(0.002, h * 0.5 - rad);
    const cr = rad * 0.42;
    const s = new THREE.Shape();
    s.moveTo(-hw + cr, -hh);
    s.lineTo(hw - cr, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
    s.lineTo(hw, hh - cr);
    s.quadraticCurveTo(hw, hh, hw - cr, hh);
    s.lineTo(-hw + cr, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
    s.lineTo(-hw, -hh + cr);
    s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
    const depth = Math.max(0.002, d - 2 * rad);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth, bevelEnabled: true, bevelThickness: rad, bevelSize: rad, bevelSegments: segs, curveSegments: 3
    });
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }

  function makeTex(size, drawFn, repeatX = 1, repeatY = 1, isSRGB = true) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    drawFn(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    if (isSRGB) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  function buildTextures(isMobile) {
    const S = isMobile ? 256 : 512;

    // 1. Smoked European Oak Parquet
    const oak = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#684e39'; ctx.fillRect(0, 0, sz, sz);
      const cols = 8, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const ox = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const rnd = hash(r * 37 + c * 19 + 5);
          const lum = 0.78 + rnd * 0.36;
          const x = c * cw + ox, y = r * rh;
          ctx.fillStyle = `rgb(${Math.round(120 * lum)},${Math.round(89 * lum)},${Math.round(62 * lum)})`;
          ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
          for (let g = 0; g < 7; g++) {
            const gy = y + 2 + hash(r * 97 + c * 13 + g * 3) * (rh - 4);
            ctx.fillStyle = g % 2 === 0 ? 'rgba(34,22,12,0.16)' : 'rgba(210,172,130,0.09)';
            ctx.fillRect(x + 1, gy, cw - 2, 1 + (g % 2));
          }
          ctx.strokeStyle = 'rgba(26,16,9,0.48)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, rh - 1);
        }
      }
    }, 3.6, 2.8, true);

    const oakBump = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#c8c8c8'; ctx.fillRect(0, 0, sz, sz);
      const cols = 8, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const ox = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + ox, y = r * rh;
          for (let g = 0; g < 5; g++) {
            ctx.fillStyle = 'rgba(72,72,72,0.16)';
            ctx.fillRect(x + 1, y + 2 + hash(r * 53 + c * 11 + g) * (rh - 4), cw - 2, 1);
          }
          ctx.strokeStyle = '#303030'; ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, rh - 1);
        }
      }
    }, 3.6, 2.8, false);

    const oakRough = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#848484'; ctx.fillRect(0, 0, sz, sz);
      const cols = 8, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const ox = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const v = Math.round(108 + hash(r * 23 + c * 41) * 52);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(c * cw + ox + 1, r * rh + 1, cw - 2, rh - 2);
        }
      }
    }, 3.6, 2.8, false);

    // 2. Calacatta Marble
    const marble = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#eeeae3'; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 30; i++) {
        const x = hash(i * 13.7) * sz, y = hash(i * 29.3) * sz;
        const r = 34 + hash(i * 7.1) * 86;
        const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
        rg.addColorStop(0, i % 2 === 0 ? 'rgba(176,168,156,0.16)' : 'rgba(255,253,250,0.22)');
        rg.addColorStop(1, 'rgba(235,232,226,0)');
        ctx.fillStyle = rg; ctx.fillRect(0, 0, sz, sz);
      }
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        let x = hash(i * 11) * sz, y = hash(i * 23) * sz;
        ctx.moveTo(x, y);
        for (let st = 0; st < 8; st++) {
          x += (hash(i * 31 + st * 7) - 0.12) * (sz * 0.14);
          y += (hash(i * 19 + st * 13) - 0.36) * (sz * 0.11);
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(116,100,88,0.38)' : 'rgba(104,106,114,0.24)';
        ctx.lineWidth = (sz / 256) * (0.9 + (i % 3) * 1.15);
        ctx.stroke();
      }
    }, 1.35, 1.35, true);

    const marbleRough = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#303030'; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        let x = hash(i * 11) * sz, y = hash(i * 23) * sz;
        ctx.moveTo(x, y);
        for (let st = 0; st < 6; st++) {
          x += (hash(i * 31 + st * 7) - 0.12) * (sz * 0.14);
          y += (hash(i * 19 + st * 13) - 0.36) * (sz * 0.11);
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#686868'; ctx.lineWidth = (sz / 256) * 2.2; ctx.stroke();
      }
    }, 1.35, 1.35, false);

    // 3. Poured Concrete (with panel joints, tie-holes & construction chalk grid)
    const concrete = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#8d8a85'; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 1100; i++) {
        const x = hash(i * 5.3) * sz, y = hash(i * 9.7) * sz;
        const rad = (1 + hash(i * 2.1) * 7) * (sz / 256);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(222,220,214,0.06)' : 'rgba(46,44,41,0.09)';
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      }
      const step = sz / 4;
      ctx.strokeStyle = 'rgba(42,40,38,0.40)'; ctx.lineWidth = 1.5;
      for (let g = 0; g <= sz; g += step) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, sz); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(sz, g); ctx.stroke();
      }
      for (let py = 0; py < 4; py++) for (let px = 0; px < 4; px++) {
        ctx.fillStyle = 'rgba(30,29,27,0.58)';
        ctx.beginPath();
        ctx.arc(px * step + step * 0.22, py * step + step * 0.22, 2.2 * (sz / 256), 0, Math.PI * 2);
        ctx.arc(px * step + step * 0.78, py * step + step * 0.78, 2.2 * (sz / 256), 0, Math.PI * 2);
        ctx.fill();
      }
    }, 2.4, 1.8, true);

    const concreteBump = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#a0a0a0'; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 900; i++) {
        const v = Math.round(125 + (hash(i * 17.3) - 0.5) * 75);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(hash(i * 3.1) * sz, hash(i * 7.9) * sz, 2.5, 2.5);
      }
      const step = sz / 4;
      ctx.strokeStyle = '#323232'; ctx.lineWidth = 2;
      for (let g = 0; g <= sz; g += step) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, sz); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(sz, g); ctx.stroke();
      }
    }, 2.4, 1.8, false);

    // 4. Micro-cement Lime Plaster
    const plaster = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#dcd6cd'; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 70; i++) {
        const x = hash(i * 14.3) * sz, y = hash(i * 21.1) * sz;
        const r = 28 + hash(i * 5.7) * 70;
        const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
        rg.addColorStop(0, i % 2 === 0 ? 'rgba(255,252,248,0.09)' : 'rgba(146,134,120,0.09)');
        rg.addColorStop(1, 'rgba(220,214,205,0)');
        ctx.fillStyle = rg; ctx.fillRect(0, 0, sz, sz);
      }
    }, 2.0, 1.2, true);

    const fabricBump = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#909090'; ctx.fillRect(0, 0, sz, sz);
      for (let y = 0; y < sz; y += 4) for (let x = 0; x < sz; x += 4) {
        const v = Math.round(115 + hash(x * 7 + y * 13) * 70);
        ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 3, 2);
      }
    }, 5, 5, false);

    // 5. Realistic TV Artwork Screen
    const tvArt = makeTex(256, (ctx, sz) => {
      const g = ctx.createLinearGradient(0, 0, sz, sz);
      g.addColorStop(0.0, '#1e222a'); g.addColorStop(0.45, '#463832'); g.addColorStop(1.0, '#b88864');
      ctx.fillStyle = g; ctx.fillRect(0, 0, sz, sz);
      ctx.fillStyle = 'rgba(255,220,175,0.28)';
      ctx.beginPath(); ctx.arc(sz * 0.65, sz * 0.42, sz * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(22,20,22,0.55)';
      ctx.beginPath(); ctx.ellipse(sz * 0.35, sz * 0.85, sz * 0.42, sz * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    }, 1, 1, true);

    // 6. Architectural Mercury City Curtain-Wall Glass (albedo + emissiveMap + roughnessMap)
    const drawFacade = (mode) => (ctx, sz) => {
      if (mode === 'color') {
        const bg = ctx.createLinearGradient(0, 0, 0, sz);
        bg.addColorStop(0.0, '#725648'); bg.addColorStop(0.5, '#4a3832'); bg.addColorStop(1.0, '#241e20');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, sz, sz);
      } else if (mode === 'emissive') {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, sz, sz);
      } else {
        ctx.fillStyle = '#181818'; ctx.fillRect(0, 0, sz, sz);
      }
      const cols = 10, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const floorLitBias = hash(r * 7.3) > 0.35 ? 0.54 : 0.78;
        for (let c = 0; c < cols; c++) {
          const rnd = hash(r * 43 + c * 17 + 9);
          const lit = rnd > floorLitBias;
          if (mode === 'color') {
            ctx.fillStyle = lit ? (rnd > 0.84 ? '#d9ab78' : '#8a6852') : (rnd > 0.42 ? '#3b3740' : '#23242e');
            ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, rh - 5);
            if (lit && hash(r * 13 + c * 5) > 0.5) {
              ctx.fillStyle = 'rgba(26,20,18,0.42)';
              ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, (rh - 5) * 0.36);
            }
          } else if (mode === 'emissive' && lit) {
            const g = ctx.createLinearGradient(0, r * rh, 0, (r + 1) * rh);
            g.addColorStop(0.0, rnd > 0.86 ? '#ffdca8' : '#c98e54');
            g.addColorStop(0.7, '#754e31'); g.addColorStop(1.0, '#1c120a');
            ctx.fillStyle = g;
            ctx.fillRect(c * cw + 2, r * rh + 4, cw - 4, rh - 6);
          } else if (mode === 'rough') {
            ctx.fillStyle = '#141414';
            ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, rh - 5);
          }
        }
        if (mode === 'color') { ctx.fillStyle = '#221c1a'; ctx.fillRect(0, r * rh, sz, 4 * (sz / 512)); }
        else if (mode === 'rough') { ctx.fillStyle = '#747474'; ctx.fillRect(0, r * rh, sz, 4 * (sz / 512)); }
      }
      if (mode !== 'emissive') {
        ctx.fillStyle = mode === 'color' ? '#2c2522' : '#646464';
        for (let c = 0; c < cols; c++) ctx.fillRect(c * cw, 0, 2.5 * (sz / 512), sz);
      }
    };
    const mercuryGlass = makeTex(S, drawFacade('color'), 1, 2.0, true);
    const mercuryEmissive = makeTex(S, drawFacade('emissive'), 1, 2.0, true);
    const mercuryRough = makeTex(S, drawFacade('rough'), 1, 2.0, false);

    // 7. City Towers Slate-Steel Facade
    const drawCity = (mode) => (ctx, sz) => {
      ctx.fillStyle = mode === 'emissive' ? '#000' : (mode === 'color' ? '#263042' : '#181818');
      ctx.fillRect(0, 0, sz, sz);
      const cols = 10, rows = 18, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const rnd = hash(r * 51 + c * 23 + 3);
        const lit = rnd > 0.70;
        if (mode === 'color') {
          ctx.fillStyle = lit ? '#a89074' : (rnd > 0.35 ? '#354358' : '#1f2838');
          ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
        } else if (mode === 'emissive' && lit) {
          ctx.fillStyle = rnd > 0.87 ? '#ebd0a2' : '#73604a';
          ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, rh - 5);
        } else if (mode === 'rough') {
          ctx.fillStyle = '#181818'; ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
        }
      }
      if (mode === 'color') { ctx.fillStyle = '#1a2230'; for (let r = 0; r < rows; r++) ctx.fillRect(0, r * rh, sz, 2.5); }
      else if (mode === 'rough') { ctx.fillStyle = '#7a7a7a'; for (let r = 0; r < rows; r++) ctx.fillRect(0, r * rh, sz, 2.5); }
    };
    const cityGlass = makeTex(S, drawCity('color'), 1, 2.4, true);
    const cityEmissive = makeTex(S, drawCity('emissive'), 1, 2.4, true);
    const cityRough = makeTex(S, drawCity('rough'), 1, 2.4, false);

    // 8. Illuminated City Ground Grid (visible far below skyscrapers & apartment!)
    const cityGround = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#151924'; ctx.fillRect(0, 0, sz, sz);
      // Warm street avenues grid
      ctx.strokeStyle = 'rgba(235,176,104,0.42)';
      ctx.lineWidth = 3 * (sz / 512);
      const step = sz / 8;
      for (let i = 0; i <= 8; i++) {
        ctx.beginPath(); ctx.moveTo(i * step, 0); ctx.lineTo(i * step, sz); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * step); ctx.lineTo(sz, i * step); ctx.stroke();
      }
      // Subtle glowing city blocks & streetlamps
      for (let i = 0; i < 420; i++) {
        const x = hash(i * 19.3) * sz, y = hash(i * 31.7) * sz;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,212,150,0.65)' : (i % 3 === 1 ? 'rgba(182,196,230,0.35)' : 'rgba(255,154,96,0.42)');
        ctx.fillRect(x, y, 2.2 * (sz / 512), 2.2 * (sz / 512));
      }
    }, 6, 6, true);

    // 9. Twilight Sky Dome
    const sky = makeTex(512, (ctx, sz) => {
      const g = ctx.createLinearGradient(0, 0, 0, sz);
      g.addColorStop(0.00, '#101626'); g.addColorStop(0.28, '#26344e');
      g.addColorStop(0.49, '#6a586b'); g.addColorStop(0.61, '#c89586');
      g.addColorStop(0.69, '#ebd0b3'); g.addColorStop(0.79, '#7a6f7e');
      g.addColorStop(1.00, '#1e2432');
      ctx.fillStyle = g; ctx.fillRect(0, 0, sz, sz);
      const rg = ctx.createRadialGradient(sz * 0.56, sz * 0.63, 4, sz * 0.56, sz * 0.63, sz * 0.22);
      rg.addColorStop(0.0, 'rgba(255,244,224,0.88)');
      rg.addColorStop(0.35, 'rgba(235,184,136,0.36)');
      rg.addColorStop(1.0, 'rgba(210,150,120,0.0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, sz, sz);
    }, 1, 1, true);

    const glow = makeTex(128, (ctx, sz) => {
      const rg = ctx.createRadialGradient(sz / 2, sz / 2, 2, sz / 2, sz / 2, sz / 2);
      rg.addColorStop(0.0, 'rgba(255,228,176,0.85)');
      rg.addColorStop(0.42, 'rgba(235,168,88,0.32)');
      rg.addColorStop(1.0, 'rgba(220,130,60,0.0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, sz, sz);
    }, 1, 1, true);

    const art = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#ddd4c8'; ctx.fillRect(0, 0, sz, sz);
      ctx.fillStyle = '#9c5a41';
      ctx.beginPath(); ctx.arc(sz * 0.42, sz * 0.46, sz * 0.30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#25262d'; ctx.fillRect(sz * 0.50, sz * 0.50, sz * 0.30, sz * 0.34);
      ctx.fillStyle = '#c89b72';
      ctx.beginPath(); ctx.arc(sz * 0.66, sz * 0.34, sz * 0.14, 0, Math.PI * 2); ctx.fill();
    }, 1, 1, true);

    const rug = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#bab1a6'; ctx.fillRect(0, 0, sz, sz);
      for (let y = 0; y < sz; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? 'rgba(65,58,52,0.12)' : 'rgba(245,240,235,0.08)';
        ctx.fillRect(0, y, sz, 1);
      }
      ctx.strokeStyle = 'rgba(72,62,54,0.22)'; ctx.lineWidth = 6;
      ctx.strokeRect(14, 14, sz - 28, sz - 28);
    }, 1, 1, true);

    // Subtle blueprint drawing sheet for construction table
    const blueprint = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#f2f0ec'; ctx.fillRect(0, 0, sz, sz);
      ctx.strokeStyle = '#334e70'; ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, sz - 40, sz - 40);
      ctx.beginPath();
      ctx.moveTo(118, 20); ctx.lineTo(118, 236);
      ctx.moveTo(20, 128); ctx.lineTo(236, 128);
      ctx.moveTo(175, 128); ctx.lineTo(175, 236);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(51,78,112,0.4)'; ctx.lineWidth = 1;
      for (let g = 36; g < sz - 24; g += 16) {
        ctx.beginPath(); ctx.moveTo(g, 20); ctx.lineTo(g, sz - 20); ctx.stroke();
      }
    }, 1, 1, true);

    return {
      oak, oakBump, oakRough, marble, marbleRough,
      concrete, concreteBump, plaster, fabricBump, tvArt,
      mercuryGlass, mercuryEmissive, mercuryRough,
      cityGlass, cityEmissive, cityRough,
      cityGround, sky, glow, art, rug, blueprint
    };
  }

  function buildEnvMap(renderer, skyTex) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(
      new THREE.SphereGeometry(50, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
    ));
    const warmBox = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), new THREE.MeshBasicMaterial({ color: 0xffd2a4, side: THREE.DoubleSide }));
    warmBox.position.set(-22, 16, 18); warmBox.lookAt(0, 0, 0); envScene.add(warmBox);
    const coolBox = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshBasicMaterial({ color: 0x9ab4da, side: THREE.DoubleSide }));
    coolBox.position.set(24, 20, -16); coolBox.lookAt(0, 0, 0); envScene.add(coolBox);
    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT.texture;
  }

  function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, cast = true, recv = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function buildArchitecturalClouds(scene) {
    const group = new THREE.Group();
    const clouds = [];
    const puffGeo = new THREE.IcosahedronGeometry(1, 2);
    const matTop = new THREE.MeshStandardMaterial({ color: 0xd9c2b8, emissive: 0x5c474e, emissiveIntensity: 0.22, roughness: 0.96, transparent: true, opacity: 0.88 });
    const matMid = new THREE.MeshStandardMaterial({ color: 0x9e929e, emissive: 0x3b3546, emissiveIntensity: 0.20, roughness: 0.97, transparent: true, opacity: 0.84 });
    const matLow = new THREE.MeshStandardMaterial({ color: 0x5c5d72, emissive: 0x222638, emissiveIntensity: 0.22, roughness: 0.98, transparent: true, opacity: 0.78 });

    const specs = [
      [-17, 40, 12, 5.4], [11, 42, 13, 5.0], [-23, 34, -2, 6.4], [21, 35, -4, 6.2],
      [-7, 36, 4, 4.0], [9, 37, 2, 4.2], [-29, 30, -24, 9.2], [29, 31, -26, 8.8],
      [-35, 24, -44, 11.4], [35, 25, -46, 10.8], [-16, 26, -54, 9.8], [16, 27, -56, 9.4],
      [0, 29, -68, 12.6], [-23, 16, -18, 7.6], [23, 17, -19, 7.4], [-28, 4, -22, 9.6],
      [28, 5, -24, 9.4], [-34, 0, -48, 12.4], [34, 1, -48, 12.4], [0, -4, -58, 14.5],
      [-14, 32, -8, 5.2], [16, 31, -10, 5.0], [-6, 45, -16, 4.4], [11, 44, -20, 4.6]
    ];

    specs.forEach(([x, y, z, s], idx) => {
      const cluster = new THREE.Group();
      const count = 6 + (idx % 3);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + hash(idx * 13 + i) * 0.9;
        const dist = i === 0 ? 0 : (0.58 + hash(idx * 7 + i * 3) * 0.72) * s;
        const r = (i === 0 ? 0.70 : 0.44 + hash(idx * 19 + i) * 0.30) * s;
        const py = (i === 0 ? 0.14 : (hash(idx * 23 + i) - 0.55) * 0.24) * s;
        const mat = py > 0.06 * s ? matTop : (y < 24 ? matLow : matMid);
        const m = new THREE.Mesh(puffGeo, mat);
        m.position.set(Math.cos(ang) * dist, py, Math.sin(ang) * dist * 0.72);
        m.scale.set(r * 1.45, r * 0.54, r * 1.05);
        cluster.add(m);
      }
      cluster.position.set(x, y, z);
      cluster.userData = { baseX: x, baseY: y, phase: idx * 1.13, speed: 0.18 + (idx % 4) * 0.06 };
      group.add(cluster); clouds.push(cluster);
    });
    scene.add(group);
    return { group, clouds };
  }

  function buildCityAndMercuryTower(scene, tex) {
    const cityGroup = new THREE.Group();
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, -14, -32);

    const bronzeMetalMat = new THREE.MeshStandardMaterial({ color: 0x3b2d26, metalness: 0.86, roughness: 0.28, envMapIntensity: 1.4 });
    const champagneTrimMat = new THREE.MeshStandardMaterial({ color: 0x9c6b48, metalness: 0.84, roughness: 0.24, envMapIntensity: 1.55 });
    const mercuryGlassMat = new THREE.MeshPhysicalMaterial({
      map: tex.mercuryGlass, roughnessMap: tex.mercuryRough,
      emissive: 0xffb36c, emissiveMap: tex.mercuryEmissive, emissiveIntensity: 0.65,
      color: 0xd4a483, metalness: 0.42, roughness: 0.12,
      clearcoat: 1.0, clearcoatRoughness: 0.06, reflectivity: 0.95, envMapIntensity: 1.75
    });

    addMesh(heroGroup, makeRoundedBox(13.2, 34, 10.2, 0.26, 2), mercuryGlassMat, 0, 17, 0, true, true);
    addMesh(heroGroup, makeRoundedBox(11.6, 15, 9.0, 0.24, 2), mercuryGlassMat, 0, 40.5, 0, true, true);
    addMesh(heroGroup, makeRoundedBox(9.6, 9.5, 7.6, 0.22, 2), mercuryGlassMat, 0, 51.5, 0, true, true);
    addMesh(heroGroup, makeRoundedBox(10.0, 0.52, 8.0, 0.10, 2), champagneTrimMat, 0, 56.3, 0, false, false);
    addMesh(heroGroup, makeRoundedBox(12.0, 0.50, 9.4, 0.10, 2), champagneTrimMat, 0, 48.0, 0, false, false);
    addMesh(heroGroup, makeRoundedBox(13.6, 0.54, 10.6, 0.10, 2), champagneTrimMat, 0, 34.0, 0, false, false);

    // Subtle aviation beacon lights blinking on top crown
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff5242 });
    [-4.3, 4.3].forEach(bx => {
      addMesh(heroGroup, new THREE.CylinderGeometry(0.06, 0.08, 1.4, 8), bronzeMetalMat, bx, 57.1, 3.2, false, false);
      addMesh(heroGroup, new THREE.SphereGeometry(0.18, 10, 10), beaconMat, bx, 57.8, 3.2, false, false);
    });

    [-6.65, -3.3, 0, 3.3, 6.65].forEach((rx, i) => {
      const h = (i === 0 || i === 4) ? 34.2 : 48.2;
      addMesh(heroGroup, makeRoundedBox(0.26, h, 0.36, 0.04, 1), bronzeMetalMat, rx, h * 0.5, 5.18, false, false);
      addMesh(heroGroup, makeRoundedBox(0.26, h, 0.36, 0.04, 1), bronzeMetalMat, rx, h * 0.5, -5.18, false, false);
    });
    for (let fy = 4; fy <= 32; fy += 4.75) {
      addMesh(heroGroup, makeRoundedBox(13.52, 0.28, 10.52, 0.05, 1), bronzeMetalMat, 0, fy, 0, false, false);
    }

    // 4 clickable floor bands
    const floorBands = {};
    const rayTargets = [];
    FLOOR_TIERS.forEach(ft => {
      const localY = ft.y - heroGroup.position.y;
      const w = localY > 34 ? 12.1 : 13.7;
      const d = localY > 34 ? 9.5 : 10.7;
      const glowMat = new THREE.MeshStandardMaterial({
        color: 0xffd796, emissive: 0xffa642, emissiveIntensity: 0.0,
        roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0.0
      });
      const band = new THREE.Mesh(makeRoundedBox(w, 2.35, d, 0.12, 2), glowMat);
      band.position.set(0, localY, 0);
      band.userData = { tierId: ft.id };
      heroGroup.add(band); rayTargets.push(band);

      const spMat = new THREE.SpriteMaterial({
        map: tex.glow, color: 0xffbf70, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const sp = new THREE.Sprite(spMat);
      sp.position.set(0, localY, 6.4); sp.scale.set(22, 8.2, 1); heroGroup.add(sp);

      const rimMat = new THREE.MeshBasicMaterial({ color: 0xffe4b2, transparent: true, opacity: 0.0 });
      const rimTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.30, 0.12, d + 0.30), rimMat);
      rimTop.position.set(0, localY + 1.22, 0); heroGroup.add(rimTop);
      const rimBot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.30, 0.12, d + 0.30), rimMat);
      rimBot.position.set(0, localY - 1.22, 0); heroGroup.add(rimBot);

      floorBands[ft.id] = { band, glowMat, sp, spMat, rimMat, localY, worldY: ft.y, cur: 0, rimCur: 0 };
    });

    const floorLight = new THREE.PointLight(0xffb860, 0, 38, 1.5);
    floorLight.position.set(0, 28, 9.0); heroGroup.add(floorLight);
    cityGroup.add(heroGroup);

    // Illuminated urban ground plane below skyscrapers (eliminates "floating in empty space"!)
    const groundMat = new THREE.MeshStandardMaterial({
      map: tex.cityGround, emissive: 0xffb36c, emissiveMap: tex.cityGround, emissiveIntensity: 0.45,
      color: 0x242834, roughness: 0.90, metalness: 0.15
    });
    const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), groundMat);
    groundPlane.rotation.x = -Math.PI * 0.5;
    groundPlane.position.set(0, -24, -22);
    cityGroup.add(groundPlane);

    // Realistic surrounding Moscow-City sibling towers + lower mid-rise urban blocks
    const sibMat = new THREE.MeshPhysicalMaterial({
      map: tex.cityGlass, roughnessMap: tex.cityRough,
      emissive: 0xffd09a, emissiveMap: tex.cityEmissive, emissiveIntensity: 0.55,
      color: 0x7b899e, metalness: 0.45, roughness: 0.14,
      clearcoat: 0.9, clearcoatRoughness: 0.08, envMapIntensity: 1.55
    });
    const sibWarmMat = new THREE.MeshPhysicalMaterial({
      map: tex.cityGlass, roughnessMap: tex.cityRough,
      emissive: 0xffc688, emissiveMap: tex.cityEmissive, emissiveIntensity: 0.50,
      color: 0x8f8282, metalness: 0.42, roughness: 0.16,
      clearcoat: 0.85, clearcoatRoughness: 0.08, envMapIntensity: 1.45
    });
    const sibTrim = new THREE.MeshStandardMaterial({ color: 0x262c38, metalness: 0.78, roughness: 0.34, envMapIntensity: 1.2 });

    const siblings = [
      { x: -19.5, z: -40, w: 9.5, h: 68, d: 8.2, m: sibMat, twist: false },
      { x: -29.0, z: -48, w: 8.5, h: 56, d: 7.4, m: sibWarmMat, twist: false },
      { x: 18.0,  z: -42, w: 7.6, h: 50, d: 7.6, m: sibWarmMat, twist: true },
      { x: 28.5,  z: -36, w: 10.2, h: 60, d: 8.0, m: sibMat, twist: false },
      { x: -42.0, z: -60, w: 11.0, h: 48, d: 9.0, m: sibMat, twist: false },
      { x: -11.0, z: -64, w: 10.0, h: 44, d: 8.5, m: sibWarmMat, twist: false },
      { x: 12.0,  z: -62, w: 9.0,  h: 46, d: 8.0, m: sibMat, twist: false },
      { x: 40.0,  z: -56, w: 12.0, h: 52, d: 9.0, m: sibWarmMat, twist: false },
      // Panoramic side towers framing the living room windows!
      { x: -34.0, z: -16, w: 8.0,  h: 42, d: 7.5, m: sibMat, twist: false },
      { x: -38.0, z: -30, w: 9.5,  h: 52, d: 8.2, m: sibWarmMat, twist: false },
      { x: -24.0, z: -12, w: 7.2,  h: 22, d: 6.5, m: sibWarmMat, twist: false },
      { x:  22.0, z: -12, w: 8.5,  h: 20, d: 7.0, m: sibMat, twist: false },
      { x:  32.0, z:  10, w: 9.0,  h: 18, d: 8.0, m: sibWarmMat, twist: false },
      { x: -30.0, z:  14, w: 8.5,  h: 20, d: 7.5, m: sibMat, twist: false }
    ];

    const sibGroup = new THREE.Group();
    siblings.forEach(s => {
      if (s.twist) {
        const tg = new THREE.Group(); tg.position.set(s.x, -24, s.z);
        for (let i = 0; i < 14; i++) {
          const seg = addMesh(tg, makeRoundedBox(s.w, 3.8, s.d, 0.16, 1), s.m, 0, i * 3.7 + 2, 0, false, false);
          seg.rotation.y = i * 0.14;
        }
        sibGroup.add(tg);
      } else {
        addMesh(sibGroup, makeRoundedBox(s.w, s.h, s.d, 0.24, 1), s.m, s.x, -24 + s.h * 0.5, s.z, false, false);
        addMesh(sibGroup, makeRoundedBox(s.w + 0.25, 0.55, s.d + 0.25, 0.08, 1), sibTrim, s.x, -24 + s.h, s.z, false, false);
      }
    });
    cityGroup.add(sibGroup);
    scene.add(cityGroup);

    return { cityGroup, heroGroup, sibGroup, groundPlane, floorBands, rayTargets, floorLight, beaconMat, mercuryGlassMat, bronzeMetalMat, champagneTrimMat };
  }

  function buildPottedTree(parent, x, z, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale);
    const potMat = new THREE.MeshStandardMaterial({ color: 0xc8c0b4, roughness: 0.78 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.96 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x563f2e, roughness: 0.88 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x45563d, roughness: 0.68 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x34442e, roughness: 0.74 });
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.18, 0.44, 18), potMat, 0, 0.22, 0);
    addMesh(g, new THREE.CylinderGeometry(0.21, 0.21, 0.04, 16), soilMat, 0, 0.43, 0, false, true);
    addMesh(g, new THREE.CylinderGeometry(0.028, 0.045, 0.94, 12), trunkMat, 0, 0.88, 0);
    [[0, 1.48, 0, 0.30, leafMat1], [0.16, 1.32, 0.12, 0.22, leafMat2], [-0.17, 1.36, -0.09, 0.24, leafMat1], [0.06, 1.66, -0.11, 0.20, leafMat2], [-0.10, 1.56, 0.14, 0.18, leafMat1]].forEach(([px, py, pz, r, m]) => {
      addMesh(g, new THREE.IcosahedronGeometry(r, 2), m, px, py, pz);
    });
    parent.add(g); return g;
  }

  function buildBuilderFigure(x, z, rotY, suitColor, hatColor) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
    const suit = new THREE.MeshStandardMaterial({ color: suitColor, roughness: 0.74 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xd9b092, roughness: 0.68 });
    const hat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.26, metalness: 0.06 });
    const boot = new THREE.MeshStandardMaterial({ color: 0x262424, roughness: 0.72 });
    const vest = new THREE.MeshStandardMaterial({ color: 0xa8643a, roughness: 0.66 });
    addMesh(g, new THREE.CapsuleGeometry(0.082, 0.50, 4, 10), suit, -0.11, 0.38, 0);
    addMesh(g, new THREE.CapsuleGeometry(0.082, 0.50, 4, 10), suit, 0.11, 0.38, 0);
    addMesh(g, makeRoundedBox(0.14, 0.10, 0.24, 0.03, 1), boot, -0.11, 0.05, 0.04);
    addMesh(g, makeRoundedBox(0.14, 0.10, 0.24, 0.03, 1), boot, 0.11, 0.05, 0.04);
    addMesh(g, makeRoundedBox(0.38, 0.56, 0.24, 0.08, 2), suit, 0, 0.98, 0);
    addMesh(g, makeRoundedBox(0.39, 0.38, 0.25, 0.07, 2), vest, 0, 1.00, 0);
    const armL = addMesh(g, new THREE.CapsuleGeometry(0.055, 0.38, 4, 8), suit, -0.24, 1.08, 0.18);
    armL.rotation.x = Math.PI * 0.36; armL.rotation.z = -0.12;
    const armR = addMesh(g, new THREE.CapsuleGeometry(0.055, 0.38, 4, 8), suit, 0.24, 1.08, 0.18);
    armR.rotation.x = Math.PI * 0.36; armR.rotation.z = 0.12;
    addMesh(g, new THREE.SphereGeometry(0.15, 16, 14), skin, 0, 1.44, 0);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hat);
    dome.position.set(0, 1.48, 0); dome.castShadow = true; g.add(dome);
    addMesh(g, new THREE.CylinderGeometry(0.185, 0.195, 0.028, 16), hat, 0, 1.47, 0.03);
    return g;
  }

  function buildApartmentDollhouse(scene, tex, towerMats) {
    const apt = new THREE.Group();
    const W = 11.4, D = 8.4, H = 2.72, WT = 0.22;

    // ===== ARCHITECTURAL SKYSCRAPER BODY DIRECTLY UNDERNEATH THE APARTMENT (NOT floating in thin air!) =====
    const shaftGroup = new THREE.Group();
    const shaftH = 26.0;
    addMesh(shaftGroup, makeRoundedBox(W + 0.9, shaftH, D + 0.9, 0.14, 1), towerMats.mercuryGlassMat, 0, -shaftH * 0.5 - 0.56, 0, false, true);
    // Crisp projecting cantilevered slab fascia & bronze vertical mullions running seamlessly down the building!
    addMesh(shaftGroup, makeRoundedBox(W + 1.38, 0.34, D + 1.38, 0.06, 2), towerMats.champagneTrimMat, 0, -0.48, 0, false, true);
    addMesh(shaftGroup, makeRoundedBox(W + 1.24, 0.26, D + 1.24, 0.05, 1), towerMats.bronzeMetalMat, 0, -0.18, 0, false, true);
    // Vertical bronze structural piers running all the way down from our corner columns
    [[-W*0.5-0.44, -D*0.5-0.44], [W*0.5+0.44, -D*0.5-0.44], [-W*0.5-0.44, D*0.5+0.44], [W*0.5+0.44, D*0.5+0.44], [0, D*0.5+0.44], [-W*0.5-0.44, 0]].forEach(([px, pz]) => {
      addMesh(shaftGroup, makeRoundedBox(0.32, shaftH + 0.7, 0.32, 0.04, 1), towerMats.bronzeMetalMat, px, -shaftH * 0.5 - 0.25, pz, false, false);
    });
    // Horizontal lower floor slab bands every 3.4m so you literally see floors 17, 16, 15... beneath you!
    for (let ly = -3.9; ly > -24; ly -= 3.4) {
      addMesh(shaftGroup, makeRoundedBox(W + 1.15, 0.24, D + 1.15, 0.04, 1), towerMats.bronzeMetalMat, 0, ly, 0, false, false);
    }
    // Thin perimeter glass balcony parapet railing along the open exterior edge
    const railGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xcbd6e2, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.25, clearcoat: 1.0, envMapIntensity: 1.8 });
    addMesh(shaftGroup, new THREE.BoxGeometry(W + 1.0, 0.06, 0.06), towerMats.bronzeMetalMat, 0, 0.96, D * 0.5 + 0.56, false, false);
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(W + 0.9, 0.94, 0.03), railGlassMat);
    frontRail.position.set(0, 0.48, D * 0.5 + 0.56); shaftGroup.add(frontRail);
    addMesh(shaftGroup, new THREE.BoxGeometry(0.06, 0.06, D + 1.0), towerMats.bronzeMetalMat, W * 0.5 + 0.56, 0.96, 0, false, false);
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.94, D + 0.9), railGlassMat);
    sideRail.position.set(W * 0.5 + 0.56, 0.48, 0); shaftGroup.add(sideRail);
    apt.add(shaftGroup);

    // ===== PBR INTERIOR MATERIALS =====
    const floorMat = new THREE.MeshStandardMaterial({
      map: tex.concrete, bumpMap: tex.concreteBump, bumpScale: 0.018,
      color: 0xbcb9b3, roughness: 0.86, metalness: 0.03, envMapIntensity: 0.72
    });
    const bathFloorMat = new THREE.MeshStandardMaterial({
      map: tex.concrete, bumpMap: tex.concreteBump, bumpScale: 0.014,
      color: 0xc2beb8, roughness: 0.78, metalness: 0.04, envMapIntensity: 0.80
    });
    const wallMainMat = new THREE.MeshStandardMaterial({
      map: tex.plaster, bumpMap: tex.concreteBump, bumpScale: 0.008,
      color: 0xbcb8b1, roughness: 0.88, metalness: 0.0, envMapIntensity: 0.65
    });
    const wallCapMat = new THREE.MeshStandardMaterial({ color: 0x262425, roughness: 0.68, metalness: 0.12 });
    const slabEdgeMat = new THREE.MeshStandardMaterial({ map: tex.plaster, color: 0xd9d4cc, roughness: 0.76, metalness: 0.02 });
    const walnutMat = new THREE.MeshStandardMaterial({
      map: tex.oak, bumpMap: tex.oakBump, bumpScale: 0.016, roughnessMap: tex.oakRough,
      color: 0x563f2e, roughness: 0.54, metalness: 0.04, envMapIntensity: 0.95
    });
    const cabUpperMat = new THREE.MeshStandardMaterial({ color: 0xd1c9be, roughness: 0.40, metalness: 0.04, envMapIntensity: 0.95 });
    const cabLowerMat = new THREE.MeshStandardMaterial({
      map: tex.oak, bumpMap: tex.oakBump, bumpScale: 0.012,
      color: 0x5c4636, roughness: 0.46, metalness: 0.05, envMapIntensity: 0.95
    });
    const marbleMat = new THREE.MeshPhysicalMaterial({
      map: tex.marble, roughnessMap: tex.marbleRough,
      color: 0xf4f0ea, roughness: 0.18, metalness: 0.04,
      clearcoat: 0.78, clearcoatRoughness: 0.12, envMapIntensity: 1.30
    });
    const oakLightMat = new THREE.MeshStandardMaterial({
      map: tex.oak, bumpMap: tex.oakBump, bumpScale: 0.012,
      color: 0xaa8663, roughness: 0.50, metalness: 0.03, envMapIntensity: 0.90
    });
    const boucleMat = new THREE.MeshStandardMaterial({
      bumpMap: tex.fabricBump, bumpScale: 0.010,
      color: 0xdad2c7, roughness: 0.92, metalness: 0.0, envMapIntensity: 0.55
    });
    const taupeMat = new THREE.MeshStandardMaterial({
      bumpMap: tex.fabricBump, bumpScale: 0.008,
      color: 0x8f8275, roughness: 0.88, metalness: 0.0, envMapIntensity: 0.55
    });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9a05d, metalness: 0.92, roughness: 0.22, envMapIntensity: 1.7 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xb6bbc2, metalness: 0.90, roughness: 0.24, envMapIntensity: 1.6 });
    const frameDarkMat = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, metalness: 0.68, roughness: 0.28, envMapIntensity: 1.35 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dfe8, transparent: true, opacity: 0.20,
      roughness: 0.06, metalness: 0.22, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.85
    });
    const sheerMat = new THREE.MeshStandardMaterial({
      color: 0xf0e9df, transparent: true, opacity: 0.58, roughness: 0.94, side: THREE.DoubleSide
    });
    const ledGlowMat = new THREE.MeshStandardMaterial({ color: 0xfff0d4, emissive: 0xffba63, emissiveIntensity: 0.0, roughness: 0.2 });
    const darkScreenMat = new THREE.MeshPhysicalMaterial({ color: 0x14161b, roughness: 0.14, metalness: 0.55, clearcoat: 0.9, envMapIntensity: 1.4 });
    const ceramicMat = new THREE.MeshPhysicalMaterial({ color: 0xf0ece6, roughness: 0.16, metalness: 0.04, clearcoat: 0.72, envMapIntensity: 1.15 });
    const accentTerra = new THREE.MeshStandardMaterial({ bumpMap: tex.fabricBump, bumpScale: 0.006, color: 0x9b5a40, roughness: 0.90 });

    // Concrete deck slab base + oak/bath floors
    addMesh(apt, makeRoundedBox(W + 0.92, 0.26, D + 0.92, 0.06, 2), slabEdgeMat, 0, -0.14, 0, false, true);
    addMesh(apt, new THREE.BoxGeometry(W, 0.06, D), floorMat, 0, 0.0, 0, false, true);
    addMesh(apt, new THREE.BoxGeometry(3.25, 0.066, 3.4), bathFloorMat, 4.08, 0.004, -2.5, false, true);

    // Structural perimeter walls + crisp dark-bronze architectural cutaway caps on top!
    function addWall(w, h, d, x, y, z) {
      addMesh(apt, makeRoundedBox(w, h, d, 0.02, 1), wallMainMat, x, y, z, true, true);
      addMesh(apt, new THREE.BoxGeometry(w + 0.01, 0.045, d + 0.01), wallCapMat, x, y + h * 0.5 + 0.01, z, false, false);
    }
    addWall(W, H, WT, 0, H * 0.5, -D * 0.5);
    addWall(WT, H, D * 0.52, W * 0.5, H * 0.5, -D * 0.24);
    addWall(4.2, H * 0.44, WT, 3.6, H * 0.22, D * 0.5);
    // Internal partition walls framing clean rooms & doorway openings!
    addWall(WT, H, 3.45, -0.5, H * 0.5, -2.45);
    addWall(3.6, H, WT, -2.35, H * 0.5, -0.72);
    addWall(WT, H, 3.45, 2.42, H * 0.5, -2.45);
    addWall(1.9, H, WT, 4.72, H * 0.5, -0.72);

    // Corner structural concrete column with recessed bronze exterior reveal!
    addMesh(apt, makeRoundedBox(0.46, H + 0.04, 0.46, 0.04, 1), frameDarkMat, -W * 0.5, H * 0.5, -D * 0.5, true, true);
    addMesh(apt, makeRoundedBox(0.46, H + 0.04, 0.46, 0.04, 1), frameDarkMat, -W * 0.5, H * 0.5, D * 0.5, true, true);

    // Panoramic corner glass wall with floor convector grilles!
    const winGroup = new THREE.Group();
    const wx = -W * 0.5;
    addMesh(winGroup, new THREE.BoxGeometry(0.10, 0.10, D), frameDarkMat, wx, 0.05, 0, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(0.10, 0.10, D), frameDarkMat, wx, H - 0.04, 0, false, false);
    [-4.1, -2.05, 0.0, 2.05, 4.1].forEach(pz => {
      addMesh(winGroup, new THREE.BoxGeometry(0.09, H, 0.09), frameDarkMat, wx, H * 0.5, pz, false, false);
    });
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.1, H - 0.15), glassMat);
    gp.rotation.y = Math.PI * 0.5; gp.position.set(wx, H * 0.5, 0); winGroup.add(gp);
    // Floor convector grille strip right along window sill!
    addMesh(winGroup, new THREE.BoxGeometry(0.24, 0.025, D - 0.4), steelMat, wx + 0.22, 0.04, 0, false, true);
    // Short front-left panoramic return
    addMesh(winGroup, new THREE.BoxGeometry(3.4, 0.09, 0.09), frameDarkMat, -W * 0.5 + 1.7, 0.05, D * 0.5, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(3.4, 0.09, 0.09), frameDarkMat, -W * 0.5 + 1.7, H - 0.04, D * 0.5, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(0.09, H, 0.09), frameDarkMat, -W * 0.5 + 3.4, H * 0.5, D * 0.5, false, false);
    apt.add(winGroup);

    // ===== STEP 0: CONSTRUCTION CREW & DETAILED SITE PROPS =====
    const buildGroup = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xa4aab2, metalness: 0.85, roughness: 0.26 });
    const toolMat = new THREE.MeshStandardMaterial({ color: 0x26282e, roughness: 0.52, metalness: 0.25 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xd96b2b, roughness: 0.62 });
    const woodStackMat = new THREE.MeshStandardMaterial({ map: tex.oak, color: 0x9b7e5e, roughness: 0.82 });
    const drywallMat = new THREE.MeshStandardMaterial({ color: 0xd7d6d2, roughness: 0.90 });
    const laserMat = new THREE.MeshBasicMaterial({ color: 0xff3b2c });

    const builder1 = buildBuilderFigure(0.55, 0.65, -0.55, 0x2a2f38, 0xeae6e0);
    const builder2 = buildBuilderFigure(-2.25, 1.45, -2.55, 0x353942, 0xeae6e0);
    buildGroup.add(builder1, builder2);

    // Aluminum stepladder
    const lad = new THREE.Group(); lad.position.set(3.2, 0, 1.9); lad.rotation.y = -0.45;
    [-0.22, 0.22].forEach(lx => {
      const p1 = addMesh(lad, makeRoundedBox(0.04, 1.42, 0.05, 0.01, 1), metalMat, lx, 0.69, 0.16); p1.rotation.x = -0.22;
      const p2 = addMesh(lad, makeRoundedBox(0.04, 1.42, 0.05, 0.01, 1), metalMat, lx, 0.69, -0.16); p2.rotation.x = 0.22;
    });
    [0.32, 0.64, 0.96, 1.26].forEach(ly => addMesh(lad, makeRoundedBox(0.46, 0.03, 0.14, 0.008, 1), metalMat, 0, ly, 0.16 - (ly - 0.69) * 0.22));
    buildGroup.add(lad);

    // Tripod + rotating red laser level + horizontal laser beam
    const tripod = new THREE.Group(); tripod.position.set(1.2, 0, 2.35);
    for (let i = 0; i < 3; i++) {
      const leg = addMesh(tripod, new THREE.CylinderGeometry(0.016, 0.016, 1.28, 8), toolMat, Math.sin(i * 2.094) * 0.24, 0.62, Math.cos(i * 2.094) * 0.24);
      leg.rotation.z = -Math.sin(i * 2.094) * 0.34; leg.rotation.x = Math.cos(i * 2.094) * 0.34;
    }
    addMesh(tripod, makeRoundedBox(0.18, 0.20, 0.18, 0.04, 1), toolMat, 0, 1.28, 0);
    addMesh(tripod, new THREE.SphereGeometry(0.036, 10, 10), laserMat, 0, 1.30, -0.09, false, false);
    const laserBeam = addMesh(tripod, new THREE.BoxGeometry(5.6, 0.022, 0.022), laserMat, 1.2, 1.30, -3.05, false, false);
    laserBeam.castShadow = false;
    buildGroup.add(tripod);

    // Blueprint work table on sawhorses + coiled orange cable + drywall sheets + paint bucket + toolbox!
    const bpTable = new THREE.Group(); bpTable.position.set(-0.2, 0, 2.65); bpTable.rotation.y = 0.22;
    addMesh(bpTable, makeRoundedBox(1.5, 0.05, 0.85, 0.01, 1), woodStackMat, 0, 0.78, 0);
    addMesh(bpTable, new THREE.PlaneGeometry(0.95, 0.62), new THREE.MeshStandardMaterial({ map: tex.blueprint, roughness: 0.85 }), 0, 0.81, 0, false, true).rotation.x = -Math.PI * 0.5;
    [-0.55, 0.55].forEach(tx => addMesh(bpTable, makeRoundedBox(0.08, 0.76, 0.68, 0.01, 1), metalMat, tx, 0.38, 0));
    buildGroup.add(bpTable);

    addMesh(buildGroup, new THREE.TorusGeometry(0.24, 0.028, 8, 22), orangeMat, 2.2, 0.06, 2.8).rotation.x = Math.PI * 0.5;
    addMesh(buildGroup, new THREE.CylinderGeometry(0.18, 0.16, 0.36, 16), drywallMat, -1.85, 0.20, 1.9);
    addMesh(buildGroup, makeRoundedBox(0.62, 0.28, 0.42, 0.04, 1), toolMat, -1.75, 0.14, 2.55);
    addMesh(buildGroup, makeRoundedBox(1.55, 0.10, 0.50, 0.015, 1), woodStackMat, 4.1, 0.05, 0.2);
    addMesh(buildGroup, makeRoundedBox(1.45, 0.09, 0.42, 0.015, 1), woodStackMat, 4.12, 0.145, 0.22);
    // Leaning drywall sheets against right wall
    const dw = addMesh(buildGroup, makeRoundedBox(0.08, 1.95, 1.15, 0.01, 1), drywallMat, 5.28, 0.96, 1.3);
    dw.rotation.z = 0.12;
    apt.add(buildGroup);

    // ===== STAGED CHOREOGRAPHED FIT-OUT («что сначала, что потом»!) =====
    const growItems = [];
    function makeGrow(x = 0, z = 0, stepStart = 0.30, dur = 0.14, fromTop = false) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      g.userData = { start: stepStart, dur, fromTop };
      apt.add(g); growItems.push(g);
      return g;
    }

    // --- STEP 2 (0.29–0.43): Walls, fluted walnut slats, baseboards, door frames & sheer curtains! ---
    const gTrim = makeGrow(0, 0, 0.29, 0.14);
    // Dark bronze baseboard skirting along main back walls
    addMesh(gTrim, new THREE.BoxGeometry(W - 0.3, 0.09, 0.04), frameDarkMat, 0, 0.075, -D * 0.5 + 0.13, false, false);
    addMesh(gTrim, new THREE.BoxGeometry(0.04, 0.09, D * 0.5), frameDarkMat, W * 0.5 - 0.13, 0.075, -D * 0.24, false, false);
    // Solid walnut interior doors & frames in room portals
    [[-0.5, -0.45, 0], [2.42, -0.45, 0]].forEach(([dx, dz]) => {
      addMesh(gTrim, makeRoundedBox(0.28, 2.24, 0.08, 0.01, 1), frameDarkMat, dx, 1.14, dz - 0.22);
    });
    // Brass floor threshold strip between oak & marble bath
    addMesh(gTrim, new THREE.BoxGeometry(0.06, 0.02, 3.3), brassMat, 2.46, 0.038, -2.5, false, false);
    // Sheer linen panoramic window curtains on left corners!
    [-3.7, 3.65].forEach(cz => {
      for (let f = 0; f < 4; f++) {
        const cur = addMesh(gTrim, new THREE.CylinderGeometry(0.09, 0.11, H - 0.16, 10), sheerMat, -W * 0.5 + 0.20, H * 0.5, cz + (f - 1.5) * 0.15, false, false);
        cur.scale.set(0.65, 1, 1);
      }
    });

    const gTv = makeGrow(-2.35, -0.58, 0.31, 0.14);
    for (let i = 0; i < 18; i++) addMesh(gTv, makeRoundedBox(0.058, 2.42, 0.075, 0.012, 1), walnutMat, -1.55 + i * 0.18, 1.24, 0.02);
    addMesh(gTv, new THREE.BoxGeometry(3.25, 0.03, 0.03), ledGlowMat, 0, 2.44, 0.05, false, false); // LED grazing wash!
    addMesh(gTv, makeRoundedBox(2.28, 0.38, 0.44, 0.03, 2), cabUpperMat, 0, 0.46, 0.24);
    // Drawer seam lines on console
    [-0.76, 0, 0.76].forEach(cx => addMesh(gTv, new THREE.BoxGeometry(0.012, 0.32, 0.02), frameDarkMat, cx, 0.46, 0.46, false, false));
    addMesh(gTv, makeRoundedBox(1.66, 0.98, 0.05, 0.02, 1), frameDarkMat, 0, 1.44, 0.08);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.88), new THREE.MeshStandardMaterial({ map: tex.tvArt, emissive: 0x33261d, emissiveIntensity: 0.35, roughness: 0.18 }));
    screen.position.set(0, 1.44, 0.11); gTv.add(screen);
    addMesh(gTv, makeRoundedBox(0.95, 0.06, 0.09, 0.015, 1), frameDarkMat, 0, 0.72, 0.22); // Soundbar!

    // --- STEP 3 (0.43–0.58): Kitchen Tall Units, Gola Lowers, Appliances, Marble Backsplash & Uppers! ---
    const gKitBack = makeGrow(2.55, -0.25, 0.43, 0.16);
    addMesh(gKitBack, makeRoundedBox(3.7, 2.60, 0.08, 0.02, 1), marbleMat, 0, 1.30, -0.34, false, true);
    // Recessed dark toe-kick plinth under entire kitchen run
    addMesh(gKitBack, new THREE.BoxGeometry(3.52, 0.10, 0.56), frameDarkMat, 0, 0.07, -0.04, false, true);
    // Left tall integrated fridge column + Right oven/microwave tower
    addMesh(gKitBack, makeRoundedBox(0.76, 2.50, 0.66, 0.022, 2), cabUpperMat, -1.44, 1.30, 0.0);
    addMesh(gKitBack, new THREE.BoxGeometry(0.02, 2.40, 0.02), frameDarkMat, -1.07, 1.30, 0.33, false, false);
    addMesh(gKitBack, makeRoundedBox(0.74, 2.50, 0.66, 0.022, 2), cabUpperMat, 1.44, 1.30, 0.0);
    // Built-in Oven + Microwave with brushed stainless handles & trims!
    addMesh(gKitBack, makeRoundedBox(0.60, 0.58, 0.05, 0.016, 1), darkScreenMat, 1.44, 1.18, 0.33);
    addMesh(gKitBack, new THREE.BoxGeometry(0.46, 0.02, 0.03), steelMat, 1.44, 1.39, 0.37, false, false);
    addMesh(gKitBack, makeRoundedBox(0.60, 0.36, 0.05, 0.016, 1), darkScreenMat, 1.44, 1.72, 0.33);
    addMesh(gKitBack, new THREE.BoxGeometry(0.56, 0.018, 0.02), steelMat, 1.44, 1.56, 0.36, false, false);
    // Lower cabinets with horizontal Gola shadow-gap channel + drawer seams!
    for (let i = 0; i < 3; i++) {
      const lx = -0.70 + i * 0.70;
      addMesh(gKitBack, makeRoundedBox(0.68, 0.78, 0.64, 0.02, 2), cabLowerMat, lx, 0.49, 0.0);
      addMesh(gKitBack, new THREE.BoxGeometry(0.66, 0.015, 0.02), frameDarkMat, lx, 0.52, 0.325, false, false);
      addMesh(gKitBack, new THREE.BoxGeometry(0.66, 0.025, 0.025), frameDarkMat, lx, 0.87, 0.32, false, false);
    }
    addMesh(gKitBack, makeRoundedBox(2.14, 0.055, 0.68, 0.012, 2), marbleMat, 0, 0.91, 0.02);
    // Induction cooktop with subtle glowing zone rings
    addMesh(gKitBack, makeRoundedBox(0.66, 0.018, 0.46, 0.008, 1), darkScreenMat, 0, 0.945, 0.02);
    [[-0.16, -0.09], [0.16, -0.09], [-0.16, 0.09], [0.16, 0.09]].forEach(([rx, rz]) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.068, 18), new THREE.MeshBasicMaterial({ color: 0x6a6e76, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI * 0.5; ring.position.set(rx, 0.958, rz + 0.02); gKitBack.add(ring);
    });
    // Upper matte cashmere cabinets + integrated hood slot + LED backsplash wash!
    for (let i = 0; i < 3; i++) addMesh(gKitBack, makeRoundedBox(0.68, 0.90, 0.40, 0.02, 2), cabUpperMat, -0.70 + i * 0.70, 2.02, -0.10);
    addMesh(gKitBack, new THREE.BoxGeometry(2.06, 0.028, 0.04), ledGlowMat, 0, 1.56, -0.22, false, false);
    addMesh(gKitBack, new THREE.BoxGeometry(0.56, 0.02, 0.24), steelMat, 0, 1.56, -0.06, false, false); // Hood grille

    // --- STEP 4 (0.58–0.71): Waterfall Island, Barstools, Dining Table & Spa Bathroom! ---
    const gIsland = makeGrow(2.35, 1.48, 0.58, 0.14);
    addMesh(gIsland, new THREE.BoxGeometry(2.26, 0.08, 0.86), frameDarkMat, 0, 0.06, 0.04, false, true);
    addMesh(gIsland, makeRoundedBox(2.32, 0.82, 0.92, 0.025, 2), cabLowerMat, 0, 0.49, 0.04);
    // Fluted vertical oak front ribs on island!
    for (let i = 0; i < 16; i++) addMesh(gIsland, new THREE.BoxGeometry(0.045, 0.80, 0.03), walnutMat, -1.05 + i * 0.14, 0.49, 0.51, false, false);
    // Thick Calacatta waterfall slab + sides
    addMesh(gIsland, makeRoundedBox(2.50, 0.09, 1.06, 0.022, 2), marbleMat, 0, 0.92, 0);
    addMesh(gIsland, makeRoundedBox(0.09, 0.93, 1.06, 0.02, 2), marbleMat, -1.21, 0.465, 0);
    addMesh(gIsland, makeRoundedBox(0.09, 0.93, 1.06, 0.02, 2), marbleMat, 1.21, 0.465, 0);
    // Undermount sink + brass gooseneck faucet + soap dispenser
    addMesh(gIsland, makeRoundedBox(0.56, 0.025, 0.42, 0.01, 1), darkScreenMat, -0.45, 0.96, -0.06);
    addMesh(gIsland, new THREE.CylinderGeometry(0.02, 0.022, 0.34, 12), brassMat, -0.45, 1.12, -0.32);
    const fArc = addMesh(gIsland, new THREE.TorusGeometry(0.11, 0.018, 10, 20, Math.PI), brassMat, -0.45, 1.28, -0.21); fArc.rotation.y = Math.PI * 0.5;
    addMesh(gIsland, new THREE.CylinderGeometry(0.018, 0.022, 0.10, 10), brassMat, -0.26, 1.00, -0.32);
    addMesh(gIsland, new THREE.BoxGeometry(2.26, 0.036, 0.05), ledGlowMat, 0, 0.08, 0.50, false, false);
    // 3 stylized barstools with brass footrest rings!
    [-0.74, 0.0, 0.74].forEach(sx => {
      addMesh(gIsland, new THREE.CylinderGeometry(0.20, 0.19, 0.09, 18), boucleMat, sx, 0.68, 0.78);
      addMesh(gIsland, makeRoundedBox(0.38, 0.22, 0.09, 0.04, 2), boucleMat, sx, 0.80, 0.94);
      addMesh(gIsland, new THREE.CylinderGeometry(0.022, 0.025, 0.66, 12), frameDarkMat, sx, 0.33, 0.78);
      const foot = addMesh(gIsland, new THREE.TorusGeometry(0.15, 0.012, 8, 22), brassMat, sx, 0.22, 0.78, false, false); foot.rotation.x = Math.PI * 0.5;
      addMesh(gIsland, new THREE.CylinderGeometry(0.18, 0.18, 0.024, 18), brassMat, sx, 0.02, 0.78);
    });

    const gDining = makeGrow(3.65, 3.05, 0.61, 0.14);
    addMesh(gDining, makeRoundedBox(1.94, 0.08, 1.00, 0.03, 2), oakLightMat, 0, 0.76, 0);
    addMesh(gDining, makeRoundedBox(0.16, 0.72, 0.62, 0.03, 2), walnutMat, -0.62, 0.36, 0);
    addMesh(gDining, makeRoundedBox(0.16, 0.72, 0.62, 0.03, 2), walnutMat, 0.62, 0.36, 0);
    [[-0.46, -0.68, 0], [0.46, -0.68, 0], [-0.46, 0.68, Math.PI], [0.46, 0.68, Math.PI]].forEach(([cx, cz, ry]) => {
      const ch = new THREE.Group(); ch.position.set(cx, 0, cz); ch.rotation.y = ry;
      addMesh(ch, makeRoundedBox(0.46, 0.07, 0.44, 0.03, 1), boucleMat, 0, 0.45, 0);
      addMesh(ch, makeRoundedBox(0.46, 0.34, 0.07, 0.03, 1), walnutMat, 0, 0.66, -0.19);
      [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].forEach(([lx, lz]) => addMesh(ch, new THREE.CylinderGeometry(0.02, 0.018, 0.44, 8), walnutMat, lx, 0.22, lz));
      gDining.add(ch);
    });

    const gBath = makeGrow(4.08, -2.5, 0.63, 0.14);
    addMesh(gBath, makeRoundedBox(0.84, 0.62, 1.66, 0.26, 3), ceramicMat, 0.62, 0.34, -0.42);
    addMesh(gBath, makeRoundedBox(0.64, 0.20, 1.44, 0.18, 2), new THREE.MeshPhysicalMaterial({ color: 0xcbd5de, roughness: 0.10, clearcoat: 1.0 }), 0.62, 0.56, -0.42, false, false);
    addMesh(gBath, new THREE.CylinderGeometry(0.024, 0.028, 0.86, 12), brassMat, 0.62, 0.43, -1.32);
    // Glass walk-in shower panel + brass rain shower head
    const showerGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.15, 0.95), railGlassMat);
    showerGlass.position.set(0.05, 1.10, -1.10); gBath.add(showerGlass);
    addMesh(gBath, new THREE.CylinderGeometry(0.02, 0.02, 2.05, 8), brassMat, 1.25, 1.05, -1.55, false, false);
    addMesh(gBath, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 16), brassMat, 1.05, 2.08, -1.55, false, false);
    // Double marble floating vanity
    addMesh(gBath, makeRoundedBox(0.52, 0.46, 1.42, 0.03, 2), walnutMat, -1.28, 0.64, -0.32);
    addMesh(gBath, makeRoundedBox(0.56, 0.06, 1.48, 0.02, 2), marbleMat, -1.28, 0.89, -0.32);
    addMesh(gBath, new THREE.CylinderGeometry(0.16, 0.14, 0.10, 18), ceramicMat, -1.26, 0.96, -0.68);
    addMesh(gBath, new THREE.CylinderGeometry(0.16, 0.14, 0.10, 18), ceramicMat, -1.26, 0.96, 0.04);
    addMesh(gBath, makeRoundedBox(0.04, 0.94, 1.24, 0.02, 1), ledGlowMat, -1.52, 1.56, -0.32, false, false);
    addMesh(gBath, makeRoundedBox(0.05, 0.82, 1.12, 0.02, 1), new THREE.MeshPhysicalMaterial({ color: 0xcfdbe6, metalness: 0.92, roughness: 0.06, envMapIntensity: 1.8 }), -1.50, 1.56, -0.32, false, false);

    // --- STEP 5 (0.71–0.84): Living Room Soft Furnishings & Bedroom! ---
    const gRug = makeGrow(-2.85, 1.35, 0.71, 0.12);
    addMesh(gRug, makeRoundedBox(3.6, 0.03, 2.5, 0.012, 1), new THREE.MeshStandardMaterial({ map: tex.rug, roughness: 0.96 }), 0, 0.045, 0, false, true);

    const gSofa = makeGrow(-3.65, 1.65, 0.73, 0.14);
    addMesh(gSofa, makeRoundedBox(1.05, 0.36, 2.55, 0.12, 2), boucleMat, 0, 0.22, 0);
    addMesh(gSofa, makeRoundedBox(0.30, 0.72, 2.55, 0.12, 2), boucleMat, -0.42, 0.44, 0);
    addMesh(gSofa, makeRoundedBox(0.95, 0.56, 0.28, 0.10, 2), boucleMat, 0, 0.36, 1.24);
    addMesh(gSofa, makeRoundedBox(0.95, 0.56, 0.28, 0.10, 2), boucleMat, 0, 0.36, -1.24);
    // Draped wool throw blanket + 3 pillows
    addMesh(gSofa, makeRoundedBox(0.76, 0.10, 0.48, 0.04, 1), accentTerra, 0.16, 0.40, -0.92);
    const p1 = addMesh(gSofa, makeRoundedBox(0.16, 0.34, 0.34, 0.07, 2), accentTerra, -0.18, 0.54, 0.78); p1.rotation.z = -0.22; p1.rotation.y = 0.24;
    const p2 = addMesh(gSofa, makeRoundedBox(0.16, 0.34, 0.34, 0.07, 2), taupeMat, -0.18, 0.54, -0.74); p2.rotation.z = -0.22; p2.rotation.y = -0.22;
    const p3 = addMesh(gSofa, makeRoundedBox(0.14, 0.30, 0.30, 0.06, 2), ceramicMat, -0.16, 0.52, 0.36); p3.rotation.z = -0.20;

    const gCoffee = makeGrow(-2.15, 1.55, 0.76, 0.12);
    addMesh(gCoffee, makeRoundedBox(0.92, 0.09, 1.38, 0.03, 2), marbleMat, 0, 0.36, 0);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 18), walnutMat, 0, 0.17, -0.35);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 18), walnutMat, 0, 0.17, 0.35);

    const gChair = makeGrow(-2.15, 3.05, 0.78, 0.12); gChair.rotation.y = -2.45;
    addMesh(gChair, makeRoundedBox(0.76, 0.26, 0.72, 0.10, 2), taupeMat, 0, 0.34, 0);
    addMesh(gChair, makeRoundedBox(0.22, 0.54, 0.72, 0.09, 2), taupeMat, -0.32, 0.56, 0);
    [[-0.26, -0.24], [-0.26, 0.24], [0.26, -0.24], [0.26, 0.24]].forEach(([lx, lz]) => addMesh(gChair, new THREE.CylinderGeometry(0.028, 0.022, 0.24, 10), walnutMat, lx, 0.12, lz));

    const gBed = makeGrow(-3.25, -2.55, 0.75, 0.14);
    addMesh(gBed, makeRoundedBox(1.92, 0.30, 2.18, 0.07, 2), taupeMat, 0, 0.22, 0);
    // Tufted vertical channel headboard panels!
    for (let i = 0; i < 6; i++) addMesh(gBed, makeRoundedBox(0.34, 1.18, 0.18, 0.05, 2), taupeMat, -0.87 + i * 0.348, 0.65, -1.08);
    addMesh(gBed, makeRoundedBox(1.78, 0.28, 1.98, 0.08, 2), boucleMat, 0, 0.46, 0.02);
    addMesh(gBed, makeRoundedBox(1.80, 0.08, 0.65, 0.03, 1), accentTerra, 0, 0.60, 0.64); // Folded bed runner
    addMesh(gBed, makeRoundedBox(0.76, 0.18, 0.46, 0.06, 2), accentTerra, -0.44, 0.66, -0.68);
    addMesh(gBed, makeRoundedBox(0.76, 0.18, 0.46, 0.06, 2), ceramicMat, 0.44, 0.66, -0.68);
    [-1.32, 1.32].forEach(nx => {
      addMesh(gBed, makeRoundedBox(0.50, 0.42, 0.46, 0.03, 2), walnutMat, nx, 0.24, -0.82);
      addMesh(gBed, new THREE.CylinderGeometry(0.055, 0.075, 0.20, 12), brassMat, nx, 0.55, -0.82);
      addMesh(gBed, new THREE.SphereGeometry(0.10, 14, 12), ledGlowMat, nx, 0.69, -0.82, false, false);
    });

    // --- STEP 6 (0.84–1.00): Lighting, Halo Chandelier, Floor Lamp, Plants, Art & Kitchen Props! ---
    const gHalo = makeGrow(2.35, 1.48, 0.84, 0.14, true);
    const halo = addMesh(gHalo, new THREE.TorusGeometry(0.76, 0.030, 14, 56), brassMat, 0, 2.22, 0, false, false); halo.rotation.x = Math.PI * 0.5;
    const haloGlow = addMesh(gHalo, new THREE.TorusGeometry(0.76, 0.016, 10, 56), ledGlowMat, 0, 2.19, 0, false, false); haloGlow.rotation.x = Math.PI * 0.5;
    addMesh(gHalo, new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6), brassMat, -0.52, 2.50, 0, false, false);
    addMesh(gHalo, new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6), brassMat, 0.52, 2.50, 0, false, false);

    // Arched brushed-brass floor lamp curving over sofa!
    const gLamp = makeGrow(-4.15, 2.95, 0.86, 0.12);
    addMesh(gLamp, new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16), marbleMat, 0, 0.05, 0);
    const archCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.05, 0), new THREE.Vector3(0, 1.65, -0.15), new THREE.Vector3(0.45, 2.02, -0.68), new THREE.Vector3(0.95, 1.88, -0.95)]);
    addMesh(gLamp, new THREE.TubeGeometry(archCurve, 22, 0.018, 8, false), brassMat, 0, 0, 0, false, false);
    addMesh(gLamp, new THREE.SphereGeometry(0.11, 14, 12), ledGlowMat, 0.95, 1.80, -0.95, false, false);

    // Kitchen countertop & island props (espresso machine, cutting board, fruit bowl, ceramic vases, books!)
    const gProps = makeGrow(0, 0, 0.88, 0.12);
    // Coffee station on back counter
    addMesh(gProps, makeRoundedBox(0.28, 0.30, 0.30, 0.03, 1), frameDarkMat, 1.82, 1.09, -0.22);
    addMesh(gProps, new THREE.CylinderGeometry(0.04, 0.035, 0.08, 12), ceramicMat, 1.82, 0.98, -0.02);
    addMesh(gProps, makeRoundedBox(0.32, 0.025, 0.22, 0.008, 1), oakLightMat, 3.10, 0.95, -0.20); // cutting board
    // Island centerpiece fruit bowl + glowing candle
    addMesh(gProps, new THREE.CylinderGeometry(0.20, 0.11, 0.08, 18), ceramicMat, 2.75, 1.00, 1.48);
    [[2.70, 1.06, 1.45, 0xd48d46], [2.80, 1.05, 1.52, 0xc7753e], [2.74, 1.06, 1.56, 0x8ea058]].forEach(([fx, fy, fz, col]) => {
      addMesh(gProps, new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }), fx, fy, fz, false, false);
    });
    // Dining table vase + coffee table art books + candle
    addMesh(gProps, new THREE.CylinderGeometry(0.08, 0.11, 0.28, 16), ceramicMat, 3.65, 0.94, 3.05);
    addMesh(gProps, new THREE.CylinderGeometry(0.06, 0.09, 0.22, 14), ceramicMat, -2.10, 0.51, 1.33);
    addMesh(gProps, makeRoundedBox(0.28, 0.05, 0.36, 0.01, 1), accentTerra, -2.25, 0.43, 1.81);
    addMesh(gProps, makeRoundedBox(0.24, 0.04, 0.30, 0.01, 1), ceramicMat, -2.25, 0.475, 1.81);

    // Potted olive trees & framed hallway terracotta art
    const gTree1 = makeGrow(-4.65, -0.15, 0.86, 0.14); buildPottedTree(gTree1, 0, 0, 1.08);
    const gArt = makeGrow(0.92, -4.06, 0.88, 0.12);
    addMesh(gArt, makeRoundedBox(1.22, 1.56, 0.05, 0.018, 1), frameDarkMat, 0, 1.48, 0);
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.10, 1.44), new THREE.MeshStandardMaterial({ map: tex.art, roughness: 0.72 }));
    artMesh.position.set(0, 1.48, 0.03); gArt.add(artMesh);
    const gTree2 = makeGrow(0.32, -3.55, 0.90, 0.10); buildPottedTree(gTree2, 0, 0, 0.78);

    // Subtle floating warm dust/bokeh motes inside finished apartment!
    const moteCount = 48;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (hash(i * 11.3) - 0.5) * 9.5;
      motePos[i * 3 + 1] = 0.4 + hash(i * 23.1) * 2.1;
      motePos[i * 3 + 2] = (hash(i * 37.9) - 0.5) * 6.5;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xffdea8, size: 0.08, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    apt.add(motes);

    // Scan wave sweeping smoothly across floor during Step 1->2
    const scanWaveMat = new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const scanWave = new THREE.Mesh(new THREE.PlaneGeometry(0.24, D + 1.4), scanWaveMat);
    scanWave.rotation.y = Math.PI * 0.5; scanWave.position.set(-W * 0.55, 1.38, 0); apt.add(scanWave);
    const scanFloorMat = new THREE.MeshBasicMaterial({ color: 0xffbe6b, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const scanFloor = new THREE.Mesh(new THREE.PlaneGeometry(0.58, D + 1.2), scanFloorMat);
    scanFloor.rotation.x = -Math.PI * 0.5; scanFloor.position.set(-W * 0.55, 0.055, 0); apt.add(scanFloor);

    const kitLight = new THREE.PointLight(0xffcb84, 0, 11.5, 1.6); kitLight.position.set(2.35, 2.25, 1.2); apt.add(kitLight);
    const livLight = new THREE.PointLight(0xffbe74, 0, 10.5, 1.6); livLight.position.set(-2.6, 2.30, 1.3); apt.add(livLight);
    const backLight = new THREE.PointLight(0xffd6a0, 0, 9.5, 1.6); backLight.position.set(0.8, 2.25, -2.5); apt.add(backLight);

    scene.add(apt);

    return {
      apt, shaftGroup, buildGroup, builder1, builder2, laserBeam, growItems,
      scanWave, scanWaveMat, scanFloor, scanFloorMat, motes, moteMat,
      mats: { floorMat, bathFloorMat, wallMainMat, cabLowerMat, boucleMat, ledGlowMat },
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
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (err) {
      console.warn('Hero Three.js WebGL unavailable:', err);
      return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x6e6070, 0.0064);
    const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.15, 240);

    const tex = buildTextures(isMobile);
    const envMap = buildEnvMap(renderer, tex.sky);
    scene.environment = envMap;

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(170, 28, 18),
      new THREE.MeshBasicMaterial({ map: tex.sky, side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);

    const hemi = new THREE.HemisphereLight(0xc2c8dc, 0x453b4a, 0.56);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffcf9e, 1.54);
    sun.position.set(-15, 21, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    sun.shadow.camera.near = 2; sun.shadow.camera.far = 58;
    const sc = 10.5;
    sun.shadow.camera.left = -sc; sun.shadow.camera.right = sc;
    sun.shadow.camera.top = sc; sun.shadow.camera.bottom = -sc;
    sun.shadow.bias = -0.0004; sun.shadow.radius = 2.6;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0x88a4d4, 0.44);
    fill.position.set(16, 12, -12);
    scene.add(fill);

    const clouds = buildArchitecturalClouds(scene);
    const city = buildCityAndMercuryTower(scene, tex);
    const apt = buildApartmentDollhouse(scene, tex, city);

    const cConcrete = new THREE.Color(0xbcb9b3);
    const cOakFloor = new THREE.Color(0xcab399);
    const cBathCon  = new THREE.Color(0xc2beb8);
    const cBathTile = new THREE.Color(0xe6dfd5);
    const cWallRaw  = new THREE.Color(0xbcb8b1);
    const cWallFin  = new THREE.Color(0xdfd9d0);
    const cCurCab   = new THREE.Color(0x5c4636);
    const cTgtCab   = new THREE.Color(0x5c4636);
    const cCurSofa  = new THREE.Color(0xdad2c7);
    const cTgtSofa  = new THREE.Color(0xdad2c7);

    let activeTierId = opts.initialTier || 'city';
    let repairMode = opts.initialMode || 'full';
    let targetProgress = 0, progress = 0;
    let active = true, playing = false;
    let lastStageIdx = -1, lastBuildStep = -1;
    let mouseX = 0, mouseY = 0, smMouseX = 0, smMouseY = 0;
    let raf = 0, lastNow = performance.now();
    let swappedToOak = false, swappedToMarble = false, camInitialized = false;
    let curCityDrop = 0;

    const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();
    const desPos = new THREE.Vector3(), desTgt = new THREE.Vector3();
    const projV = new THREE.Vector3(), raycaster = new THREE.Raycaster(), pointerNDC = new THREE.Vector2(-9, -9);

    function getTierObj(id) { return FLOOR_TIERS.find(f => f.id === id) || FLOOR_TIERS[1]; }
    function applyTierPalette(id) {
      activeTierId = id;
      const f = getTierObj(id);
      cTgtCab.setHex(f.low); cTgtSofa.setHex(f.sofa);
    }
    applyTierPalette(activeTierId);

    function resize() {
      const w = Math.max(240, window.innerWidth), h = Math.max(240, window.innerHeight);
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    resize(); window.addEventListener('resize', resize);

    function onPointerMove(e) {
      mouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      mouseY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerNDC.set(mouseX, -mouseY);
      if (progress > 0.20 && progress < 0.51) {
        raycaster.setFromCamera(pointerNDC, camera);
        canvas.style.cursor = raycaster.intersectObjects(city.rayTargets, false).length ? 'pointer' : 'default';
      } else canvas.style.cursor = 'default';
    }
    function onClick(e) {
      if (progress <= 0.20 || progress >= 0.51) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(city.rayTargets, false);
      if (hits.length) {
        const tid = hits[0].object.userData.tierId;
        applyTierPalette(tid);
        if (opts.onFloorSelect) opts.onFloorSelect(tid);
      }
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('click', onClick);

    function updateScene(p, elapsed, dt) {
      const tier = getTierObj(activeTierId);

      // Blinking aviation beacons on top of Mercury Tower
      city.beaconMat.color.setRGB(1.0, Math.sin(elapsed * 3.0) > 0.35 ? 0.32 : 0.06, Math.sin(elapsed * 3.0) > 0.35 ? 0.24 : 0.04);

      // Logical elevation shift of surrounding city skyline depending on chosen floor (12 vs 42!)
      const inApt = smooth((p - 0.50) / 0.08);
      curCityDrop += ((inApt * tier.cityDrop) - curCityDrop) * Math.min(1, dt * 4);
      city.sibGroup.position.y = curCityDrop;
      city.groundPlane.position.y = -24 + curCityDrop;

      city.heroGroup.visible = p < 0.54;
      apt.apt.visible = p > 0.48;

      scene.fog.density = lerp(0.0064, 0.0038, inApt);

      clouds.group.visible = p < 0.62;
      const cloudFade = 1.0 - smooth((p - 0.42) / 0.16);
      clouds.clouds.forEach(cl => {
        const ud = cl.userData;
        cl.position.y = ud.baseY + Math.sin(elapsed * ud.speed + ud.phase) * 0.42;
        cl.position.x = ud.baseX + Math.sin(elapsed * ud.speed * 0.4 + ud.phase) * 0.80;
        cl.scale.setScalar(Math.max(0.001, lerp(1, 0.01, 1 - cloudFade)));
      });

      const focusFloorAmt = smooth((p - 0.20) / 0.12) * (1.0 - smooth((p - 0.49) / 0.06));
      FLOOR_TIERS.forEach(ft => {
        const fb = city.floorBands[ft.id];
        const isSel = ft.id === activeTierId;
        const pulse = 0.90 + 0.10 * Math.sin(elapsed * 2.4);
        const tgt = isSel ? Math.max(0.32, focusFloorAmt) * pulse : 0.0;
        const rimTgt = isSel ? Math.max(0.4, focusFloorAmt) * 0.90 : focusFloorAmt * 0.16;
        fb.cur += (tgt - fb.cur) * Math.min(1, dt * 6);
        fb.rimCur += (rimTgt - fb.rimCur) * Math.min(1, dt * 6);
        fb.glowMat.emissiveIntensity = fb.cur * 1.75;
        fb.glowMat.opacity = Math.min(0.68, fb.cur * 0.56);
        fb.spMat.opacity = Math.min(0.76, fb.cur * 0.64);
        fb.rimMat.opacity = Math.min(0.95, fb.rimCur);
      });
      city.floorLight.position.y += ((tier.y - city.heroGroup.position.y) - city.floorLight.position.y) * Math.min(1, dt * 5);
      city.floorLight.intensity = focusFloorAmt * 3.0;

      // ===== 7-STEP CHOREOGRAPHED RENOVATION SEQUENCE (0.50–0.77!) =====
      const rawBuild = repairMode === 'refresh' ? 0.35 : 1.0;
      const transP = clamp((p - 0.51) / 0.25, 0, 1);

      let bStep = 0;
      for (let i = 0; i < BUILD_STEPS.length; i++) if (transP >= BUILD_STEPS[i].t0) bStep = i;
      if (bStep !== lastBuildStep) {
        lastBuildStep = bStep;
        if (opts.onBuildStep) opts.onBuildStep(bStep, transP);
      }

      // Step 0 -> 1: Builders shrink away smoothly while floor scan wave sweeps!
      const buildScale = rawBuild > 0 ? Math.max(0, 1.0 - easeInQuad(clamp((transP - 0.10) / 0.16, 0, 1))) : 0;
      apt.buildGroup.visible = buildScale > 0.02 && p < 0.72;
      if (apt.buildGroup.visible) {
        apt.buildGroup.scale.setScalar(buildScale);
        apt.builder1.position.y = Math.abs(Math.sin(elapsed * 2.2)) * 0.028;
        apt.builder2.position.y = Math.abs(Math.sin(elapsed * 1.9 + 1.1)) * 0.022;
        apt.laserBeam.scale.y = 0.85 + Math.sin(elapsed * 5.0) * 0.22;
      }

      const waveP = clamp((transP - 0.14) / 0.16, 0, 1);
      const waveEnv = Math.sin(waveP * Math.PI);
      const wx = lerp(-5.8, 5.8, smoother(waveP));
      apt.scanWave.position.x = wx; apt.scanFloor.position.x = wx;
      apt.scanWaveMat.opacity = waveEnv * 0.42;
      apt.scanFloorMat.opacity = waveEnv * 0.52;

      if (waveP >= 0.34 && !swappedToOak) {
        apt.mats.floorMat.map = apt.tex.oak; apt.mats.floorMat.bumpMap = apt.tex.oakBump; apt.mats.floorMat.roughnessMap = apt.tex.oakRough;
        apt.mats.floorMat.roughness = 0.52; apt.mats.floorMat.needsUpdate = true; swappedToOak = true;
      } else if (waveP < 0.30 && swappedToOak) {
        apt.mats.floorMat.map = apt.tex.concrete; apt.mats.floorMat.bumpMap = apt.tex.concreteBump; apt.mats.floorMat.roughnessMap = null;
        apt.mats.floorMat.roughness = 0.86; apt.mats.floorMat.needsUpdate = true; swappedToOak = false;
      }
      if (waveP >= 0.62 && !swappedToMarble) {
        apt.mats.bathFloorMat.map = apt.tex.marble; apt.mats.bathFloorMat.roughnessMap = apt.tex.marbleRough;
        apt.mats.bathFloorMat.roughness = 0.24; apt.mats.bathFloorMat.needsUpdate = true; swappedToMarble = true;
      } else if (waveP < 0.58 && swappedToMarble) {
        apt.mats.bathFloorMat.map = apt.tex.concrete; apt.mats.bathFloorMat.roughnessMap = null;
        apt.mats.bathFloorMat.roughness = 0.78; apt.mats.bathFloorMat.needsUpdate = true; swappedToMarble = false;
      }
      apt.mats.floorMat.color.copy(cConcrete).lerp(cOakFloor, easeOutCubic(clamp((waveP - 0.15) / 0.55, 0, 1)));
      apt.mats.bathFloorMat.color.copy(cBathCon).lerp(cBathTile, easeOutCubic(clamp((waveP - 0.40) / 0.45, 0, 1)));
      apt.mats.wallMainMat.color.copy(cWallRaw).lerp(cWallFin, easeOutCubic(clamp((transP - 0.26) / 0.18, 0, 1)));

      cCurCab.lerp(cTgtCab, Math.min(1, dt * 6));
      cCurSofa.lerp(cTgtSofa, Math.min(1, dt * 6));
      apt.mats.cabLowerMat.color.copy(cCurCab);
      apt.mats.boucleMat.color.copy(cCurSofa);

      // Every single group pops/lowers smoothly in its exact logical renovation order!
      apt.growItems.forEach(g => {
        const lt = clamp((transP - g.userData.start) / g.userData.dur, 0, 1);
        if (lt <= 0.005) g.visible = false;
        else {
          g.visible = true;
          const s = Math.max(0.001, easeOutBack(lt));
          if (g.userData.fromTop) {
            g.scale.set(1, 1, 1);
            g.position.y = lerp(2.2, 0.0, easeOutCubic(lt));
          } else {
            g.scale.set(s, Math.min(1.06, s), s);
            g.position.y = 0;
          }
        }
      });

      const warmAmt = smoother(clamp((transP - 0.78) / 0.22, 0, 1));
      apt.mats.ledGlowMat.emissiveIntensity = warmAmt * 1.65;
      apt.lights.kitLight.intensity = warmAmt * 1.95;
      apt.lights.livLight.intensity = warmAmt * 1.55;
      apt.lights.backLight.intensity = warmAmt * 1.30;
      apt.moteMat.opacity = warmAmt * 0.45;
      apt.motes.position.y = Math.sin(elapsed * 0.4) * 0.12;

      // Framerate-independent damped camera crane (~0.05/frame at 60 FPS)
      const camLerp = 1.0 - Math.pow(1.0 - 0.05, Math.min(3.0, dt * 60.0));
      smMouseX += (mouseX - smMouseX) * camLerp;
      smMouseY += (mouseY - smMouseY) * camLerp;
      const pxScale = (p > 0.76 && p < 0.95) ? 0.14 : 0.40;

      const s = sampleCam(p, tier.y);
      desPos.set(s.pos[0] + smMouseX * pxScale, s.pos[1] - smMouseY * pxScale * 0.6, s.pos[2]);
      desTgt.set(s.tgt[0], s.tgt[1], s.tgt[2]);
      if (!camInitialized) {
        camPos.copy(desPos); camTgt.copy(desTgt); camera.fov = s.fov; camera.updateProjectionMatrix(); camInitialized = true;
      } else {
        camPos.lerp(desPos, camLerp); camTgt.lerp(desTgt, camLerp);
        if (Math.abs(camera.fov - s.fov) > 0.02) { camera.fov = lerp(camera.fov, s.fov, camLerp); camera.updateProjectionMatrix(); }
      }
      camera.position.copy(camPos); camera.lookAt(camTgt); skyDome.position.copy(camera.position);

      if (opts.onHotspots) {
        const vw = window.innerWidth, vh = window.innerHeight;
        const list = HOTSPOTS.map(h => {
          let sx = 0, sy = 0, onScreen = false;
          if (p >= h.t0 && p <= h.t1) {
            projV.set(h.pos[0], h.pos[1], h.pos[2]).project(camera);
            if (projV.z < 1 && projV.x >= -0.92 && projV.x <= 0.92 && projV.y >= -0.74 && projV.y <= 0.80) {
              sx = (projV.x * 0.5 + 0.5) * vw; sy = (-projV.y * 0.5 + 0.5) * vh;
              if (sx < 390 && sy > vh - 275) sy = vh - 285;
              onScreen = true;
            }
          }
          return { id: h.id, title: h.title, desc: h.desc, x: sx, y: sy, flipLeft: sx > vw - 255, visible: onScreen };
        });
        // Prevent any vertical overlap between simultaneously visible Stage 5 callout cards
        const vis = list.filter(i => i.visible).sort((a, b) => a.y - b.y);
        const minGap = 86;
        for (let i = 1; i < vis.length; i++) {
          if (Math.abs(vis[i].x - vis[i - 1].x) < 235 && vis[i].y - vis[i - 1].y < minGap) {
            vis[i].y = Math.min(vh - 115, vis[i - 1].y + minGap);
          }
        }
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
          targetProgress += dt / 34.0;
          if (targetProgress >= 1) { targetProgress = 1; playing = false; if (opts.onAutoEnd) opts.onAutoEnd(); }
        }
        const pLerp = playing ? (1 - Math.pow(0.88, Math.min(3, dt * 60))) : (1 - Math.pow(0.95, Math.min(3, dt * 60)));
        progress += (targetProgress - progress) * pLerp;
        if (Math.abs(targetProgress - progress) < 0.00025) progress = targetProgress;
        updateScene(progress, now * 0.001, dt);
        renderer.render(scene, camera);
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return {
      FLOOR_TIERS, STAGES, BUILD_STEPS,
      setProgress(p) { targetProgress = clamp(p, 0, 1); },
      getProgress() { return targetProgress; },
      goStage(idx) {
        const i = Math.max(0, Math.min(STAGES.length - 1, idx)); playing = false;
        const st = STAGES[i]; targetProgress = i === 0 ? 0.01 : clamp((st.t0 + Math.min(1, st.t1)) * 0.5, 0, 1);
      },
      setTier(id) { applyTierPalette(id); },
      setRepairMode(m) { repairMode = m || 'full'; },
      setActive(flag) { active = !!flag; },
      play() { playing = true; if (targetProgress >= 0.97) { progress = 0; targetProgress = 0; } },
      pause() { playing = false; },
      isPlaying() { return playing; },
      stop() { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('pointermove', onPointerMove); canvas.removeEventListener('click', onClick); envMap.dispose(); renderer.dispose(); }
    };
  }

  return { create, FLOOR_TIERS, STAGES, BUILD_STEPS, HOTSPOTS };
})();
