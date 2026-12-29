/* ==========================================================================
   HERO THREE.JS + GSAP SCROLLTRIGGER («ФАСАД» — ARCHITECTURAL PBR RENDER)
   High-craft Corona / V-Ray inspired dusk archviz in real-time WebGL:
     - Procedural PMREMGenerator environment map (crisp glass & brass reflections!)
     - MeshPhysicalMaterial (clearcoat glass, marble, brushed brass, anodized mullions)
     - 512px (256px mobile) procedural PBR map + bumpMap + roughnessMap + emissiveMap
     - PCFSoftShadowMap (2048px desktop / 1024px mobile) + subtle dusk FogExp2
     - Buttery cinema-grade camera lerp (~0.05/frame) + GSAP scrub: 1.5
     - Click-ONLY floor selection (buttons OR direct click on 3D Mercury Tower floors)
   Zero external photos, zero CDN dependencies, zero heavy post-processing!
   ========================================================================== */

window.HERO_THREE = (() => {
  'use strict';

  const FLOOR_TIERS = [
    { id: 'start',     num: 12, name: 'СТАРТ',    y: 4.5,  accent: 0xffd59a, wall: 0xe6e2dc, low: 0xb7aa9a, sofa: 0xd6d0c7, rate: 26000 },
    { id: 'city',      num: 18, name: 'СИТИ',     y: 14.0, accent: 0xffbe6b, wall: 0xe0dad0, low: 0x5c4636, sofa: 0xdad2c7, rate: 34000 },
    { id: 'atelier',   num: 28, name: 'АТЕЛЬЕ',   y: 23.5, accent: 0xffb35c, wall: 0xd8cfc3, low: 0x473326, sofa: 0xcfc4b6, rate: 48000 },
    { id: 'penthouse', num: 42, name: 'ПЕНТХАУС', y: 33.0, accent: 0xffcf78, wall: 0xc8c2b9, low: 0x262427, sofa: 0x8d8983, rate: 72000 }
  ];

  const STAGES = [
    { id: 'clouds',  t0: 0.00, t1: 0.18, tag: '01 · НЕБО И ОБЛАКА',    title: 'ФАСАД' },
    { id: 'tower',   t0: 0.18, t1: 0.34, tag: '02 · МЕРКУРИЙ СИТИ',     title: 'Архитектура высоты' },
    { id: 'floor',   t0: 0.34, t1: 0.56, tag: '03 · ВЫБОР ЭТАЖА',       title: 'Выберите свой этаж' },
    { id: 'cutaway', t0: 0.56, t1: 0.76, tag: '04 · ТРАНСФОРМАЦИЯ',     title: 'От бетона — к интерьеру' },
    { id: 'walk',    t0: 0.76, t1: 0.94, tag: '05 · ВНУТРИ ИНТЕРЬЕРА',  title: 'Фактуры и свет' },
    { id: 'finale',  t0: 0.94, t1: 1.01, tag: '06 · ВАШ ПРОЕКТ',        title: 'Создай свою кухню' }
  ];

  const HOTSPOTS = [
    { id: 'hs_counter', title: 'Столешница', desc: 'Литой мрамор Calacatta с водопадной боковиной', pos: [2.25, 1.05, 0.92], t0: 0.76, t1: 0.87 },
    { id: 'hs_facade',  title: 'Фасады',     desc: 'Дымчатый шпон ореха и матовый кашемир',          pos: [3.15, 1.50, -0.70], t0: 0.78, t1: 0.89 },
    { id: 'hs_light',   title: 'Освещение',  desc: 'Брашированная латунь и LED-контур 2700K',        pos: [2.25, 2.08, 1.48], t0: 0.79, t1: 0.90 },
    { id: 'hs_living',  title: 'Гостиная',   desc: 'Фактурное букле, рейки ореха и панорама Сити',   pos: [-2.85, 1.08, 0.45], t0: 0.86, t1: 0.94 }
  ];

  // Camera keyframes (smooth quintic easing + secondary 0.05/frame damped crane lerp!)
  const CAM_KEYS = [
    { t: 0.00, pos: [-11.5, 47.0, 26.5],  tgt: [0.0, 38.5, -30.0], fov: 48 },
    { t: 0.16, pos: [-6.0,  38.0, 18.0],  tgt: [0.0, 30.5, -32.0], fov: 48 },
    { t: 0.28, pos: [16.5,  22.0, 14.5],  tgt: [0.0, 18.5, -32.0], fov: 45 },
    { t: 0.38, pos: [12.8,  16.5,  6.5],  tgt: [0.0, 14.0, -32.0], fov: 44, trackFloor: 1 },
    { t: 0.52, pos: [8.4,   15.2, -3.5],  tgt: [0.0, 14.0, -32.0], fov: 42, trackFloor: 1 },
    { t: 0.58, pos: [-10.4, 10.7, 11.6],  tgt: [-0.8, 0.35, 0.4],  fov: 40 },
    { t: 0.67, pos: [-8.8,  10.0, 10.4],  tgt: [-0.6, 0.45, 0.3],  fov: 40 },
    { t: 0.75, pos: [8.0,    8.8, 10.4],  tgt: [-0.3, 0.55, 0.0],  fov: 40 },
    { t: 0.80, pos: [4.65,   1.90, 3.65], tgt: [1.65, 1.32, -0.6], fov: 55 },
    { t: 0.86, pos: [0.75,   1.76, 2.95], tgt: [2.25, 1.36,  0.8], fov: 55 },
    { t: 0.91, pos: [-0.35,  1.66, 2.45], tgt: [-3.2, 1.15, -0.8], fov: 54 },
    { t: 0.94, pos: [-2.10,  1.62, 1.70], tgt: [0.2,  1.25, -2.5], fov: 52 },
    { t: 1.00, pos: [9.0,    7.5, 10.2],  tgt: [0.0,  0.95, -0.3], fov: 42 }
  ];

  function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t); return t * t * (3 - 2 * t); }
  function smoother(t) { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); }
  function easeOutCubic(t) { t = clamp(t); return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) {
    t = clamp(t);
    const c1 = 1.25, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function easeInQuad(t) { t = clamp(t); return t * t; }
  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function makeRoundedBox(w, h, d, r = 0.03, segs = 3) {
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
      depth,
      bevelEnabled: true,
      bevelThickness: rad,
      bevelSize: rad,
      bevelSegments: segs,
      curveSegments: 4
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

  // Build crisp procedural PBR texture sets (color map + bumpMap + roughnessMap + emissiveMap!)
  function buildTextures(isMobile) {
    const S = isMobile ? 256 : 512;

    // 1. Smoked European Oak Parquet (albedo + bump + roughness)
    const oak = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#6f553f';
      ctx.fillRect(0, 0, sz, sz);
      const cols = 8, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const ox = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const rnd = hash(r * 37 + c * 19 + 5);
          const lum = 0.80 + rnd * 0.34;
          const R = Math.round(118 * lum), G = Math.round(88 * lum), B = Math.round(62 * lum);
          const x = c * cw + ox, y = r * rh;
          ctx.fillStyle = `rgb(${R},${G},${B})`;
          ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
          // Fine natural oak wood grain fibers
          for (let g = 0; g < 6; g++) {
            const gy = y + 2 + hash(r * 97 + c * 13 + g * 3) * (rh - 4);
            ctx.fillStyle = g % 2 === 0 ? 'rgba(38,24,14,0.14)' : 'rgba(205,168,128,0.08)';
            ctx.fillRect(x + 1, gy, cw - 2, 1 + (g % 2));
          }
          // Plank bevel edge seam
          ctx.strokeStyle = 'rgba(28,18,10,0.42)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, rh - 1);
        }
      }
    }, 3.4, 2.6, true);

    const oakBump = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(0, 0, sz, sz);
      const cols = 8, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const ox = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + ox, y = r * rh;
          for (let g = 0; g < 5; g++) {
            ctx.fillStyle = 'rgba(80,80,80,0.14)';
            ctx.fillRect(x + 1, y + 2 + hash(r * 53 + c * 11 + g) * (rh - 4), cw - 2, 1);
          }
          ctx.strokeStyle = '#383838';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, rh - 1);
        }
      }
    }, 3.4, 2.6, false);

    const oakRough = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#888888'; // satin matte ~0.53
      ctx.fillRect(0, 0, sz, sz);
      const cols = 8, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const ox = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const v = Math.round(115 + hash(r * 23 + c * 41) * 45);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(c * cw + ox + 1, r * rh + 1, cw - 2, rh - 2);
        }
      }
    }, 3.4, 2.6, false);

    // 2. Refined Calacatta Marble (albedo + roughnessMap for subtle satin-polish vein contrast!)
    const marble = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#edeae4';
      ctx.fillRect(0, 0, sz, sz);
      // Soft mineral clouds
      for (let i = 0; i < 28; i++) {
        const x = hash(i * 13.7) * sz, y = hash(i * 29.3) * sz;
        const r = 36 + hash(i * 7.1) * 85;
        const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
        rg.addColorStop(0, i % 2 === 0 ? 'rgba(182,175,165,0.14)' : 'rgba(255,253,250,0.22)');
        rg.addColorStop(1, 'rgba(235,232,226,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, sz, sz);
      }
      // Crisp natural architectural veins
      for (let i = 0; i < 16; i++) {
        ctx.beginPath();
        let x = hash(i * 11) * sz, y = hash(i * 23) * sz;
        ctx.moveTo(x, y);
        for (let st = 0; st < 8; st++) {
          x += (hash(i * 31 + st * 7) - 0.12) * (sz * 0.14);
          y += (hash(i * 19 + st * 13) - 0.36) * (sz * 0.11);
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(128,112,98,0.34)' : 'rgba(110,112,118,0.22)';
        ctx.lineWidth = (sz / 256) * (0.9 + (i % 3) * 1.1);
        ctx.stroke();
      }
    }, 1.35, 1.35, true);

    const marbleRough = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#363636'; // polished ~0.21
      ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        let x = hash(i * 11) * sz, y = hash(i * 23) * sz;
        ctx.moveTo(x, y);
        for (let st = 0; st < 6; st++) {
          x += (hash(i * 31 + st * 7) - 0.12) * (sz * 0.14);
          y += (hash(i * 19 + st * 13) - 0.36) * (sz * 0.11);
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#686868';
        ctx.lineWidth = (sz / 256) * 2.2;
        ctx.stroke();
      }
    }, 1.35, 1.35, false);

    // 3. Architectural Poured Concrete (construction stage: panel seams, tie-holes, micro-pores!)
    const concrete = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#918e89';
      ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 950; i++) {
        const x = hash(i * 5.3) * sz, y = hash(i * 9.7) * sz;
        const rad = (1 + hash(i * 2.1) * 8) * (sz / 256);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(220,218,212,0.06)' : 'rgba(50,48,45,0.08)';
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      }
      const step = sz / 4;
      ctx.strokeStyle = 'rgba(46,44,41,0.36)';
      ctx.lineWidth = 1.5;
      for (let g = 0; g <= sz; g += step) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, sz); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(sz, g); ctx.stroke();
      }
      // Subtle form-tie holes inside each concrete panel
      for (let py = 0; py < 4; py++) {
        for (let px = 0; px < 4; px++) {
          ctx.fillStyle = 'rgba(35,34,32,0.52)';
          ctx.beginPath();
          ctx.arc(px * step + step * 0.22, py * step + step * 0.22, 2.2 * (sz / 256), 0, Math.PI * 2);
          ctx.arc(px * step + step * 0.78, py * step + step * 0.78, 2.2 * (sz / 256), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }, 2.4, 1.8, true);

    const concreteBump = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#a0a0a0';
      ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 800; i++) {
        const v = Math.round(125 + (hash(i * 17.3) - 0.5) * 70);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(hash(i * 3.1) * sz, hash(i * 7.9) * sz, 2.5, 2.5);
      }
      const step = sz / 4;
      ctx.strokeStyle = '#383838';
      ctx.lineWidth = 2;
      for (let g = 0; g <= sz; g += step) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, sz); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(sz, g); ctx.stroke();
      }
    }, 2.4, 1.8, false);

    // 4. Micro-cement / Venetian Lime Plaster (walls!)
    const plaster = makeTex(S, (ctx, sz) => {
      ctx.fillStyle = '#ddd7ce';
      ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 65; i++) {
        const x = hash(i * 14.3) * sz, y = hash(i * 21.1) * sz;
        const r = 28 + hash(i * 5.7) * 70;
        const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
        rg.addColorStop(0, i % 2 === 0 ? 'rgba(255,252,248,0.09)' : 'rgba(148,136,122,0.08)');
        rg.addColorStop(1, 'rgba(221,215,206,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, sz, sz);
      }
    }, 2.0, 1.2, true);

    // 5. Woven Boucle / Linen bump
    const fabricBump = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#909090';
      ctx.fillRect(0, 0, sz, sz);
      for (let y = 0; y < sz; y += 4) {
        for (let x = 0; x < sz; x += 4) {
          const v = Math.round(115 + hash(x * 7 + y * 13) * 70);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, 3, 2);
        }
      }
    }, 5, 5, false);

    // 6. Architectural Mercury City Curtain-Wall Glass (albedo + emissiveMap + roughnessMap!)
    const drawFacade = (mode) => (ctx, sz) => {
      if (mode === 'color') {
        const bg = ctx.createLinearGradient(0, 0, 0, sz);
        bg.addColorStop(0.0, '#725648');
        bg.addColorStop(0.5, '#4c3a34');
        bg.addColorStop(1.0, '#272022');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, sz, sz);
      } else if (mode === 'emissive') {
        ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, sz, sz);
      } else {
        ctx.fillStyle = '#181818'; ctx.fillRect(0, 0, sz, sz); // glassy low roughness ~0.09
      }
      const cols = 10, rows = 16, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        const floorLitBias = hash(r * 7.3) > 0.35 ? 0.56 : 0.80;
        for (let c = 0; c < cols; c++) {
          const rnd = hash(r * 43 + c * 17 + 9);
          const lit = rnd > floorLitBias;
          if (mode === 'color') {
            if (lit) ctx.fillStyle = rnd > 0.84 ? '#d9ab78' : '#8a6852';
            else ctx.fillStyle = rnd > 0.42 ? '#3e3940' : '#252630';
            ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, rh - 5);
            // Subtle architectural venetian blind strip
            if (lit && hash(r * 13 + c * 5) > 0.5) {
              ctx.fillStyle = 'rgba(28,22,20,0.40)';
              ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, (rh - 5) * 0.38);
            }
          } else if (mode === 'emissive') {
            if (lit) {
              const g = ctx.createLinearGradient(0, r * rh, 0, (r + 1) * rh);
              g.addColorStop(0.0, rnd > 0.86 ? '#ffdba6' : '#c98e54');
              g.addColorStop(0.7, '#754e31');
              g.addColorStop(1.0, '#1e140c');
              ctx.fillStyle = g;
              ctx.fillRect(c * cw + 2, r * rh + 4, cw - 4, rh - 6);
            }
          } else {
            ctx.fillStyle = '#141414'; // ultra-reflective glass pane
            ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, rh - 5);
          }
        }
        // Horizontal spandrel slab (anodized dark bronze!)
        if (mode === 'color') {
          ctx.fillStyle = '#241e1c';
          ctx.fillRect(0, r * rh, sz, 4 * (sz / 512));
        } else if (mode === 'rough') {
          ctx.fillStyle = '#707070'; // brushed metal spandrel rougher than glass
          ctx.fillRect(0, r * rh, sz, 4 * (sz / 512));
        }
      }
      // Vertical anodized aluminum mullions
      if (mode !== 'emissive') {
        ctx.fillStyle = mode === 'color' ? '#2c2522' : '#646464';
        for (let c = 0; c < cols; c++) ctx.fillRect(c * cw, 0, 2.5 * (sz / 512), sz);
      }
    };

    const mercuryGlass = makeTex(S, drawFacade('color'), 1, 2.0, true);
    const mercuryEmissive = makeTex(S, drawFacade('emissive'), 1, 2.0, true);
    const mercuryRough = makeTex(S, drawFacade('rough'), 1, 2.0, false);

    // 7. Cool Architectural Slate-Steel Facade for Moscow-City Sibling Towers
    const drawCity = (mode) => (ctx, sz) => {
      ctx.fillStyle = mode === 'emissive' ? '#000' : (mode === 'color' ? '#263042' : '#181818');
      ctx.fillRect(0, 0, sz, sz);
      const cols = 10, rows = 18, cw = sz / cols, rh = sz / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const rnd = hash(r * 51 + c * 23 + 3);
          const lit = rnd > 0.72;
          if (mode === 'color') {
            ctx.fillStyle = lit ? '#a89074' : (rnd > 0.35 ? '#354358' : '#1f2838');
            ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
          } else if (mode === 'emissive' && lit) {
            ctx.fillStyle = rnd > 0.88 ? '#e8c492' : '#6b5c4a';
            ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, rh - 5);
          } else if (mode === 'rough') {
            ctx.fillStyle = '#181818';
            ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
          }
        }
        if (mode === 'color') { ctx.fillStyle = '#1a2230'; ctx.fillRect(0, r * rh, sz, 2.5); }
        else if (mode === 'rough') { ctx.fillStyle = '#7a7a7a'; ctx.fillRect(0, r * rh, sz, 2.5); }
      }
    };
    const cityGlass = makeTex(S, drawCity('color'), 1, 2.4, true);
    const cityEmissive = makeTex(S, drawCity('emissive'), 1, 2.4, true);
    const cityRough = makeTex(S, drawCity('rough'), 1, 2.4, false);

    // 8. Sophisticated Twilight Architectural Sky Dome (slate-navy zenith -> muted rose-champagne horizon)
    const sky = makeTex(512, (ctx, sz) => {
      const g = ctx.createLinearGradient(0, 0, 0, sz);
      g.addColorStop(0.00, '#121928');
      g.addColorStop(0.28, '#283650');
      g.addColorStop(0.49, '#6c5a6c');
      g.addColorStop(0.61, '#c89586');
      g.addColorStop(0.69, '#ebd0b3');
      g.addColorStop(0.79, '#7a6f7e');
      g.addColorStop(1.00, '#222836');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, sz, sz);
      // Crisp understated dusk sun bloom
      const rg = ctx.createRadialGradient(sz * 0.56, sz * 0.63, 4, sz * 0.56, sz * 0.63, sz * 0.22);
      rg.addColorStop(0.0, 'rgba(255,244,224,0.85)');
      rg.addColorStop(0.35, 'rgba(235,184,136,0.34)');
      rg.addColorStop(1.0, 'rgba(210,150,120,0.0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, sz, sz);
    }, 1, 1, true);

    // Soft additive light glow sprite
    const glow = makeTex(128, (ctx, sz) => {
      const rg = ctx.createRadialGradient(sz / 2, sz / 2, 2, sz / 2, sz / 2, sz / 2);
      rg.addColorStop(0.0, 'rgba(255,228,176,0.82)');
      rg.addColorStop(0.42, 'rgba(235,168,88,0.32)');
      rg.addColorStop(1.0, 'rgba(220,130,60,0.0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, sz, sz);
    }, 1, 1, true);

    // Muted architectural gallery painting
    const art = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#ddd4c8'; ctx.fillRect(0, 0, sz, sz);
      ctx.fillStyle = '#9c5a41';
      ctx.beginPath(); ctx.arc(sz * 0.42, sz * 0.46, sz * 0.30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#25262d';
      ctx.fillRect(sz * 0.50, sz * 0.50, sz * 0.30, sz * 0.34);
      ctx.fillStyle = '#c89b72';
      ctx.beginPath(); ctx.arc(sz * 0.66, sz * 0.34, sz * 0.14, 0, Math.PI * 2); ctx.fill();
    }, 1, 1, true);

    // Subtle woven taupe wool rug
    const rug = makeTex(256, (ctx, sz) => {
      ctx.fillStyle = '#b9b0a5'; ctx.fillRect(0, 0, sz, sz);
      for (let y = 0; y < sz; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? 'rgba(65,58,52,0.12)' : 'rgba(245,240,235,0.08)';
        ctx.fillRect(0, y, sz, 1);
      }
      ctx.strokeStyle = 'rgba(72,62,54,0.22)'; ctx.lineWidth = 6;
      ctx.strokeRect(14, 14, sz - 28, sz - 28);
    }, 1, 1, true);

    return {
      oak, oakBump, oakRough,
      marble, marbleRough,
      concrete, concreteBump,
      plaster, fabricBump,
      mercuryGlass, mercuryEmissive, mercuryRough,
      cityGlass, cityEmissive, cityRough,
      sky, glow, art, rug
    };
  }

  // Generate real-time procedural dusk environment map via PMREMGenerator (zero external .hdr!)
  function buildEnvMap(renderer, skyTex) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(
      new THREE.SphereGeometry(50, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
    ));
    // Warm architectural key softbox & cool sky bounce panels for realistic specular highlights!
    const warmBox = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd2a4, side: THREE.DoubleSide })
    );
    warmBox.position.set(-22, 16, 18); warmBox.lookAt(0, 0, 0);
    envScene.add(warmBox);
    const coolBox = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 14),
      new THREE.MeshBasicMaterial({ color: 0x9ab4da, side: THREE.DoubleSide })
    );
    coolBox.position.set(24, 20, -16); coolBox.lookAt(0, 0, 0);
    envScene.add(coolBox);
    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT.texture;
  }

  function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, cast = true, recv = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function buildArchitecturalClouds(scene) {
    const group = new THREE.Group();
    const clouds = [];
    const puffGeo = new THREE.IcosahedronGeometry(1, 2);
    // Muted, realistic architectural dusk cloud shading (champagne highlights, slate-mauve undersides!)
    const matTop = new THREE.MeshStandardMaterial({
      color: 0xd9c2b8, emissive: 0x5c474e, emissiveIntensity: 0.22,
      roughness: 0.96, metalness: 0.0, transparent: true, opacity: 0.88
    });
    const matMid = new THREE.MeshStandardMaterial({
      color: 0x9e929e, emissive: 0x3b3546, emissiveIntensity: 0.20,
      roughness: 0.97, metalness: 0.0, transparent: true, opacity: 0.84
    });
    const matLow = new THREE.MeshStandardMaterial({
      color: 0x5c5d72, emissive: 0x222638, emissiveIntensity: 0.22,
      roughness: 0.98, metalness: 0.0, transparent: true, opacity: 0.78
    });

    const specs = [
      [-17, 40, 12, 5.4], [11, 42, 13, 5.0], [-23, 34, -2, 6.4], [21, 35, -4, 6.2],
      [-7, 36, 4, 4.0], [9, 37, 2, 4.2],
      [-29, 30, -24, 9.2], [29, 31, -26, 8.8], [-35, 24, -44, 11.4], [35, 25, -46, 10.8],
      [-16, 26, -54, 9.8], [16, 27, -56, 9.4], [0, 29, -68, 12.6],
      [-23, 16, -18, 7.6], [23, 17, -19, 7.4],
      [-28, 4, -22, 9.6], [28, 5, -24, 9.4], [-34, 0, -48, 12.4], [34, 1, -48, 12.4],
      [0, -4, -58, 14.5], [-14, 32, -8, 5.2], [16, 31, -10, 5.0],
      [-6, 45, -16, 4.4], [11, 44, -20, 4.6]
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
        m.castShadow = false;
        m.receiveShadow = false;
        cluster.add(m);
      }
      cluster.position.set(x, y, z);
      cluster.userData = { baseX: x, baseY: y, phase: idx * 1.13, speed: 0.18 + (idx % 4) * 0.06 };
      group.add(cluster);
      clouds.push(cluster);
    });

    scene.add(group);
    return { group, clouds, mats: [matTop, matMid, matLow] };
  }

  function buildCityAndMercuryTower(scene, tex) {
    const cityGroup = new THREE.Group();
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, -14, -32);

    // Anodized dark bronze-copper mullions + high-reflection champagne architectural curtain-wall glass!
    const bronzeMetalMat = new THREE.MeshStandardMaterial({
      color: 0x3b2d26, metalness: 0.86, roughness: 0.28, envMapIntensity: 1.4
    });
    const champagneTrimMat = new THREE.MeshStandardMaterial({
      color: 0x9c6b48, metalness: 0.84, roughness: 0.24, envMapIntensity: 1.55
    });
    const mercuryGlassMat = new THREE.MeshPhysicalMaterial({
      map: tex.mercuryGlass,
      roughnessMap: tex.mercuryRough,
      emissive: 0xffb36c,
      emissiveMap: tex.mercuryEmissive,
      emissiveIntensity: 0.62,
      color: 0xd4a483,
      metalness: 0.42,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.95,
      envMapIntensity: 1.75
    });

    // Stepped iconic Mercury City tower shafts
    addMesh(heroGroup, makeRoundedBox(13.2, 34, 10.2, 0.26, 2), mercuryGlassMat, 0, 17, 0, true, true);
    addMesh(heroGroup, makeRoundedBox(11.6, 15, 9.0, 0.24, 2), mercuryGlassMat, 0, 40.5, 0, true, true);
    addMesh(heroGroup, makeRoundedBox(9.6, 9.5, 7.6, 0.22, 2), mercuryGlassMat, 0, 51.5, 0, true, true);
    // Crisp brushed copper-champagne setback crown ledges
    addMesh(heroGroup, makeRoundedBox(10.0, 0.52, 8.0, 0.10, 2), champagneTrimMat, 0, 56.3, 0, false, false);
    addMesh(heroGroup, makeRoundedBox(12.0, 0.50, 9.4, 0.10, 2), champagneTrimMat, 0, 48.0, 0, false, false);
    addMesh(heroGroup, makeRoundedBox(13.6, 0.54, 10.6, 0.10, 2), champagneTrimMat, 0, 34.0, 0, false, false);

    // Anodized vertical facade ribs
    [-6.65, -3.3, 0, 3.3, 6.65].forEach((rx, i) => {
      const h = (i === 0 || i === 4) ? 34.2 : 48.2;
      addMesh(heroGroup, makeRoundedBox(0.26, h, 0.36, 0.04, 1), bronzeMetalMat, rx, h * 0.5, 5.18, false, false);
      addMesh(heroGroup, makeRoundedBox(0.26, h, 0.36, 0.04, 1), bronzeMetalMat, rx, h * 0.5, -5.18, false, false);
    });
    for (let fy = 4; fy <= 32; fy += 4.75) {
      addMesh(heroGroup, makeRoundedBox(13.52, 0.28, 10.52, 0.05, 1), bronzeMetalMat, 0, fy, 0, false, false);
    }

    // 4 CLICK-SELECTABLE ARCHITECTURAL FLOOR BANDS (faint border visible so user clearly sees clickable levels!)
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
      heroGroup.add(band);
      rayTargets.push(band);

      const spMat = new THREE.SpriteMaterial({
        map: tex.glow, color: 0xffbf70, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const sp = new THREE.Sprite(spMat);
      sp.position.set(0, localY, 6.4);
      sp.scale.set(22, 8.2, 1);
      heroGroup.add(sp);

      const rimMat = new THREE.MeshBasicMaterial({
        color: 0xffe4b2, transparent: true, opacity: 0.0
      });
      const rimTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.30, 0.12, d + 0.30), rimMat);
      rimTop.position.set(0, localY + 1.22, 0);
      heroGroup.add(rimTop);
      const rimBot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.30, 0.12, d + 0.30), rimMat);
      rimBot.position.set(0, localY - 1.22, 0);
      heroGroup.add(rimBot);

      floorBands[ft.id] = { band, glowMat, sp, spMat, rimMat, localY, worldY: ft.y, cur: 0, rimCur: 0 };
    });

    const floorLight = new THREE.PointLight(0xffb860, 0, 38, 1.5);
    floorLight.position.set(0, 28, 9.0);
    heroGroup.add(floorLight);
    cityGroup.add(heroGroup);

    // Realistic cool smoked-glass Moscow-City sibling towers with PMREM envMap reflections!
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
    const sibTrim = new THREE.MeshStandardMaterial({
      color: 0x262c38, metalness: 0.78, roughness: 0.34, envMapIntensity: 1.2
    });

    const siblings = [
      { x: -19.5, z: -40, w: 9.5, h: 64, d: 8.2, m: sibMat, twist: false },
      { x: -29.0, z: -48, w: 8.5, h: 52, d: 7.4, m: sibWarmMat, twist: false },
      { x: 18.0,  z: -42, w: 7.6, h: 46, d: 7.6, m: sibWarmMat, twist: true },
      { x: 28.5,  z: -36, w: 10.2, h: 56, d: 8.0, m: sibMat, twist: false },
      { x: -42.0, z: -60, w: 11.0, h: 40, d: 9.0, m: sibMat, twist: false },
      { x: -11.0, z: -64, w: 10.0, h: 36, d: 8.5, m: sibWarmMat, twist: false },
      { x: 12.0,  z: -62, w: 9.0,  h: 39, d: 8.0, m: sibMat, twist: false },
      { x: 40.0,  z: -56, w: 12.0, h: 44, d: 9.0, m: sibWarmMat, twist: false },
      { x: -34.0, z: -18, w: 8.0,  h: 36, d: 7.5, m: sibMat, twist: false },
      { x: -38.0, z: -32, w: 9.5,  h: 48, d: 8.2, m: sibWarmMat, twist: false }
    ];

    const sibGroup = new THREE.Group();
    siblings.forEach(s => {
      if (s.twist) {
        const tg = new THREE.Group();
        tg.position.set(s.x, -14, s.z);
        for (let i = 0; i < 12; i++) {
          const seg = addMesh(tg, makeRoundedBox(s.w, 3.8, s.d, 0.16, 1), s.m, 0, i * 3.7 + 2, 0, false, false);
          seg.rotation.y = i * 0.14;
        }
        sibGroup.add(tg);
      } else {
        addMesh(sibGroup, makeRoundedBox(s.w, s.h, s.d, 0.24, 1), s.m, s.x, -14 + s.h * 0.5, s.z, false, false);
        addMesh(sibGroup, makeRoundedBox(s.w + 0.25, 0.55, s.d + 0.25, 0.08, 1), sibTrim, s.x, -14 + s.h, s.z, false, false);
      }
    });
    cityGroup.add(sibGroup);
    scene.add(cityGroup);

    return { cityGroup, heroGroup, sibGroup, floorBands, rayTargets, floorLight };
  }

  function buildPottedTree(parent, x, z, scale = 1) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    const potMat = new THREE.MeshStandardMaterial({ color: 0xc8c0b4, roughness: 0.78, metalness: 0.02 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.96 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x563f2e, roughness: 0.88 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x45563d, roughness: 0.68, metalness: 0.02 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x34442e, roughness: 0.74, metalness: 0.02 });
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.18, 0.44, 18), potMat, 0, 0.22, 0);
    addMesh(g, new THREE.CylinderGeometry(0.21, 0.21, 0.04, 16), soilMat, 0, 0.43, 0, false, true);
    addMesh(g, new THREE.CylinderGeometry(0.030, 0.045, 0.94, 12), trunkMat, 0, 0.88, 0);
    [[0, 1.48, 0, 0.30, leafMat1], [0.16, 1.32, 0.12, 0.22, leafMat2], [-0.17, 1.36, -0.09, 0.24, leafMat1], [0.06, 1.66, -0.11, 0.20, leafMat2], [-0.10, 1.56, 0.14, 0.18, leafMat1]].forEach(([px, py, pz, r, m]) => {
      addMesh(g, new THREE.IcosahedronGeometry(r, 2), m, px, py, pz);
    });
    parent.add(g);
    return g;
  }

  function buildBuilderFigure(x, z, rotY, suitColor, hatColor) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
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

  function buildApartmentDollhouse(scene, tex) {
    const apt = new THREE.Group();
    const W = 11.2, D = 8.2, H = 2.68, WT = 0.22;

    // Refined ArchDaily / Corona Render PBR Materials!
    const floorMat = new THREE.MeshStandardMaterial({
      map: tex.concrete, bumpMap: tex.concreteBump, bumpScale: 0.018,
      color: 0xbcb9b3, roughness: 0.86, metalness: 0.03, envMapIntensity: 0.7
    });
    const bathFloorMat = new THREE.MeshStandardMaterial({
      map: tex.concrete, bumpMap: tex.concreteBump, bumpScale: 0.014,
      color: 0xc2beb8, roughness: 0.78, metalness: 0.04, envMapIntensity: 0.8
    });
    const wallMainMat = new THREE.MeshStandardMaterial({
      map: tex.plaster, bumpMap: tex.concreteBump, bumpScale: 0.008,
      color: 0xbcb8b1, roughness: 0.88, metalness: 0.0, envMapIntensity: 0.65
    });
    const slabEdgeMat = new THREE.MeshStandardMaterial({
      map: tex.plaster, color: 0xd9d4cc, roughness: 0.76, metalness: 0.02, envMapIntensity: 0.75
    });
    const walnutMat = new THREE.MeshStandardMaterial({
      map: tex.oak, bumpMap: tex.oakBump, bumpScale: 0.016, roughnessMap: tex.oakRough,
      color: 0x563f2e, roughness: 0.56, metalness: 0.04, envMapIntensity: 0.9
    });
    const cabUpperMat = new THREE.MeshStandardMaterial({
      color: 0xcfc7bc, roughness: 0.42, metalness: 0.04, envMapIntensity: 0.95
    });
    const cabLowerMat = new THREE.MeshStandardMaterial({
      map: tex.oak, bumpMap: tex.oakBump, bumpScale: 0.012,
      color: 0x5c4636, roughness: 0.48, metalness: 0.05, envMapIntensity: 0.95
    });
    const marbleMat = new THREE.MeshPhysicalMaterial({
      map: tex.marble, roughnessMap: tex.marbleRough,
      color: 0xf4f0ea, roughness: 0.20, metalness: 0.04,
      clearcoat: 0.72, clearcoatRoughness: 0.14, envMapIntensity: 1.25
    });
    const oakLightMat = new THREE.MeshStandardMaterial({
      map: tex.oak, bumpMap: tex.oakBump, bumpScale: 0.012,
      color: 0xaa8663, roughness: 0.50, metalness: 0.03, envMapIntensity: 0.9
    });
    const boucleMat = new THREE.MeshStandardMaterial({
      bumpMap: tex.fabricBump, bumpScale: 0.009,
      color: 0xdad2c7, roughness: 0.92, metalness: 0.0, envMapIntensity: 0.55
    });
    const taupeMat = new THREE.MeshStandardMaterial({
      bumpMap: tex.fabricBump, bumpScale: 0.007,
      color: 0x8f8275, roughness: 0.88, metalness: 0.0, envMapIntensity: 0.55
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xc79e5b, metalness: 0.90, roughness: 0.22, envMapIntensity: 1.65
    });
    const frameDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1d1e22, metalness: 0.65, roughness: 0.30, envMapIntensity: 1.35
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dfe8, transparent: true, opacity: 0.22,
      roughness: 0.06, metalness: 0.22, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.85
    });
    const ledGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff0d4, emissive: 0xffba63, emissiveIntensity: 0.0, roughness: 0.2
    });
    const darkScreenMat = new THREE.MeshPhysicalMaterial({
      color: 0x14161b, roughness: 0.14, metalness: 0.55, clearcoat: 0.9, envMapIntensity: 1.4
    });
    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: 0xefebe5, roughness: 0.18, metalness: 0.04, clearcoat: 0.65, envMapIntensity: 1.1
    });
    const accentTerra = new THREE.MeshStandardMaterial({
      bumpMap: tex.fabricBump, bumpScale: 0.006, color: 0x9b5a40, roughness: 0.90
    });

    // Floating beveled architectural slab base
    addMesh(apt, makeRoundedBox(W + 1.0, 0.56, D + 1.0, 0.08, 2), slabEdgeMat, 0, -0.28, 0, false, true);
    addMesh(apt, new THREE.BoxGeometry(W, 0.06, D), floorMat, 0, 0.0, 0, false, true);
    addMesh(apt, new THREE.BoxGeometry(3.2, 0.066, 3.3), bathFloorMat, 4.0, 0.004, -2.45, false, true);

    // Architectural cutaway walls
    addMesh(apt, makeRoundedBox(W, H, WT, 0.025, 2), wallMainMat, 0, H * 0.5, -D * 0.5, true, true);
    addMesh(apt, makeRoundedBox(WT, H, D * 0.52, 0.025, 2), wallMainMat, W * 0.5, H * 0.5, -D * 0.24, true, true);
    addMesh(apt, makeRoundedBox(4.0, H * 0.45, WT, 0.025, 1), wallMainMat, 3.6, H * 0.225, D * 0.5, true, true);
    addMesh(apt, makeRoundedBox(WT, H, 3.4, 0.025, 1), wallMainMat, -0.5, H * 0.5, -2.4, true, true);
    addMesh(apt, makeRoundedBox(3.5, H, WT, 0.025, 1), wallMainMat, -2.35, H * 0.5, -0.75, true, true);
    addMesh(apt, makeRoundedBox(WT, H, 3.4, 0.025, 1), wallMainMat, 2.38, H * 0.5, -2.4, true, true);
    addMesh(apt, makeRoundedBox(1.85, H, WT, 0.025, 1), wallMainMat, 4.68, H * 0.5, -0.75, true, true);

    // Reflective anodized panoramic corner glass wall overlooking Moscow-City towers
    const winGroup = new THREE.Group();
    const wx = -W * 0.5;
    addMesh(winGroup, new THREE.BoxGeometry(0.08, 0.10, D), frameDarkMat, wx, 0.05, 0, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(0.08, 0.10, D), frameDarkMat, wx, H - 0.05, 0, false, false);
    [-4.05, -2.0, 0.0, 2.0, 4.05].forEach(pz => {
      addMesh(winGroup, new THREE.BoxGeometry(0.08, H, 0.09), frameDarkMat, wx, H * 0.5, pz, false, false);
    });
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.1, H - 0.15), glassMat);
    gp.rotation.y = Math.PI * 0.5; gp.position.set(wx, H * 0.5, 0); winGroup.add(gp);
    addMesh(winGroup, new THREE.BoxGeometry(3.4, 0.09, 0.08), frameDarkMat, -W * 0.5 + 1.7, 0.05, D * 0.5, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(3.4, 0.09, 0.08), frameDarkMat, -W * 0.5 + 1.7, H - 0.05, D * 0.5, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(0.09, H, 0.08), frameDarkMat, -W * 0.5 + 3.4, H * 0.5, D * 0.5, false, false);
    apt.add(winGroup);

    // ===== CONSTRUCTION GROUP (Stage 4A) =====
    const buildGroup = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.85, roughness: 0.26, envMapIntensity: 1.4 });
    const toolMat = new THREE.MeshStandardMaterial({ color: 0x26282e, roughness: 0.52, metalness: 0.25 });
    const woodStackMat = new THREE.MeshStandardMaterial({ map: tex.oak, color: 0x9b7e5e, roughness: 0.82 });
    const laserMat = new THREE.MeshBasicMaterial({ color: 0xff3b2c });

    const builder1 = buildBuilderFigure(0.55, 0.65, -0.55, 0x2a2f38, 0xeae6e0);
    const builder2 = buildBuilderFigure(-2.25, 1.35, -2.55, 0x353942, 0xeae6e0);
    buildGroup.add(builder1, builder2);

    const lad = new THREE.Group();
    lad.position.set(3.2, 0, 1.9); lad.rotation.y = -0.45;
    [-0.22, 0.22].forEach(lx => {
      const p1 = addMesh(lad, makeRoundedBox(0.04, 1.38, 0.05, 0.01, 1), metalMat, lx, 0.67, 0.16);
      p1.rotation.x = -0.22;
      const p2 = addMesh(lad, makeRoundedBox(0.04, 1.38, 0.05, 0.01, 1), metalMat, lx, 0.67, -0.16);
      p2.rotation.x = 0.22;
    });
    [0.32, 0.64, 0.96, 1.24].forEach(ly => {
      addMesh(lad, makeRoundedBox(0.46, 0.03, 0.14, 0.008, 1), metalMat, 0, ly, 0.16 - (ly - 0.67) * 0.22);
    });
    buildGroup.add(lad);

    const tripod = new THREE.Group();
    tripod.position.set(1.2, 0, 2.3);
    for (let i = 0; i < 3; i++) {
      const leg = addMesh(tripod, new THREE.CylinderGeometry(0.016, 0.016, 1.28, 8), toolMat, Math.sin(i * 2.094) * 0.24, 0.62, Math.cos(i * 2.094) * 0.24);
      leg.rotation.z = -Math.sin(i * 2.094) * 0.34;
      leg.rotation.x = Math.cos(i * 2.094) * 0.34;
    }
    addMesh(tripod, makeRoundedBox(0.18, 0.20, 0.18, 0.04, 1), toolMat, 0, 1.28, 0);
    addMesh(tripod, new THREE.SphereGeometry(0.036, 10, 10), laserMat, 0, 1.30, -0.09, false, false);
    const laserBeam = addMesh(tripod, new THREE.BoxGeometry(5.6, 0.022, 0.022), laserMat, 1.2, 1.30, -3.05, false, false);
    laserBeam.castShadow = false;
    buildGroup.add(tripod);

    addMesh(buildGroup, makeRoundedBox(0.62, 0.28, 0.42, 0.04, 1), toolMat, -1.65, 0.14, 2.5);
    addMesh(buildGroup, makeRoundedBox(1.55, 0.10, 0.50, 0.015, 1), woodStackMat, 4.1, 0.05, 0.2);
    addMesh(buildGroup, makeRoundedBox(1.45, 0.09, 0.42, 0.015, 1), woodStackMat, 4.12, 0.145, 0.22);
    apt.add(buildGroup);

    // ===== FINISHED LUXURY INTERIOR (Stage 4B growth!) =====
    const growItems = [];
    function makeGrow(x = 0, z = 0, delay = 0.0, dur = 0.30) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.userData = { delay, dur };
      apt.add(g);
      growItems.push(g);
      return g;
    }

    const gRug = makeGrow(-2.85, 1.35, 0.00, 0.28);
    addMesh(gRug, makeRoundedBox(3.6, 0.03, 2.5, 0.012, 1), new THREE.MeshStandardMaterial({ map: tex.rug, roughness: 0.96 }), 0, 0.045, 0, false, true);

    const gSofa = makeGrow(-3.65, 1.65, 0.06, 0.32);
    addMesh(gSofa, makeRoundedBox(1.05, 0.36, 2.55, 0.12, 2), boucleMat, 0, 0.22, 0);
    addMesh(gSofa, makeRoundedBox(0.30, 0.72, 2.55, 0.12, 2), boucleMat, -0.42, 0.44, 0);
    addMesh(gSofa, makeRoundedBox(0.95, 0.56, 0.28, 0.10, 2), boucleMat, 0, 0.36, 1.24);
    addMesh(gSofa, makeRoundedBox(0.95, 0.56, 0.28, 0.10, 2), boucleMat, 0, 0.36, -1.24);
    const p1 = addMesh(gSofa, makeRoundedBox(0.16, 0.34, 0.34, 0.07, 2), accentTerra, -0.18, 0.54, 0.78);
    p1.rotation.z = -0.22; p1.rotation.y = 0.24;
    const p2 = addMesh(gSofa, makeRoundedBox(0.16, 0.34, 0.34, 0.07, 2), taupeMat, -0.18, 0.54, -0.74);
    p2.rotation.z = -0.22; p2.rotation.y = -0.22;

    const gCoffee = makeGrow(-2.15, 1.55, 0.11, 0.28);
    addMesh(gCoffee, makeRoundedBox(0.92, 0.09, 1.38, 0.03, 2), marbleMat, 0, 0.36, 0);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 18), walnutMat, 0, 0.17, -0.35);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 18), walnutMat, 0, 0.17, 0.35);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.06, 0.09, 0.22, 14), ceramicMat, 0.05, 0.51, -0.22);
    addMesh(gCoffee, makeRoundedBox(0.28, 0.05, 0.36, 0.01, 1), accentTerra, -0.10, 0.43, 0.26);

    const gChair = makeGrow(-2.15, 3.05, 0.15, 0.28);
    gChair.rotation.y = -2.45;
    addMesh(gChair, makeRoundedBox(0.76, 0.26, 0.72, 0.10, 2), taupeMat, 0, 0.34, 0);
    addMesh(gChair, makeRoundedBox(0.22, 0.54, 0.72, 0.09, 2), taupeMat, -0.32, 0.56, 0);
    [[-0.26, -0.24], [-0.26, 0.24], [0.26, -0.24], [0.26, 0.24]].forEach(([lx, lz]) => {
      addMesh(gChair, new THREE.CylinderGeometry(0.028, 0.022, 0.24, 10), walnutMat, lx, 0.12, lz);
    });

    const gTree1 = makeGrow(-4.65, -0.15, 0.18, 0.30);
    buildPottedTree(gTree1, 0, 0, 1.05);

    const gTv = makeGrow(-2.35, -0.58, 0.12, 0.32);
    for (let i = 0; i < 16; i++) {
      addMesh(gTv, makeRoundedBox(0.065, 2.38, 0.08, 0.012, 1), walnutMat, -1.45 + i * 0.19, 1.24, 0.02);
    }
    addMesh(gTv, makeRoundedBox(2.25, 0.36, 0.42, 0.03, 2), cabUpperMat, 0, 0.46, 0.24);
    addMesh(gTv, makeRoundedBox(1.62, 0.96, 0.05, 0.02, 1), darkScreenMat, 0, 1.44, 0.09);

    // Kitchen Cabinetry + Calacatta Backsplash + Waterfall Island + Barstools
    const gKitBack = makeGrow(2.55, -0.25, 0.08, 0.32);
    addMesh(gKitBack, makeRoundedBox(3.6, 2.55, 0.08, 0.02, 1), marbleMat, 0, 1.28, -0.34, false, true);
    addMesh(gKitBack, makeRoundedBox(0.76, 2.48, 0.66, 0.025, 2), cabUpperMat, -1.42, 1.26, 0.0);
    addMesh(gKitBack, makeRoundedBox(0.74, 2.48, 0.66, 0.025, 2), cabUpperMat, 1.42, 1.26, 0.0);
    addMesh(gKitBack, makeRoundedBox(0.58, 0.56, 0.05, 0.018, 1), darkScreenMat, 1.42, 1.22, 0.33);
    addMesh(gKitBack, makeRoundedBox(0.58, 0.34, 0.05, 0.018, 1), darkScreenMat, 1.42, 1.72, 0.33);
    for (let i = 0; i < 3; i++) {
      addMesh(gKitBack, makeRoundedBox(0.68, 0.86, 0.64, 0.022, 2), cabLowerMat, -0.70 + i * 0.70, 0.45, 0.0);
    }
    addMesh(gKitBack, makeRoundedBox(2.14, 0.06, 0.68, 0.012, 2), marbleMat, 0, 0.90, 0.02);
    for (let i = 0; i < 3; i++) {
      addMesh(gKitBack, makeRoundedBox(0.68, 0.88, 0.40, 0.022, 2), cabUpperMat, -0.70 + i * 0.70, 1.98, -0.10);
    }
    const ledBack = addMesh(gKitBack, new THREE.BoxGeometry(2.06, 0.028, 0.04), ledGlowMat, 0, 1.53, -0.22, false, false);
    ledBack.castShadow = false;
    addMesh(gKitBack, makeRoundedBox(0.64, 0.02, 0.46, 0.008, 1), darkScreenMat, 0, 0.935, 0.02);

    const gIsland = makeGrow(2.35, 1.48, 0.14, 0.34);
    addMesh(gIsland, makeRoundedBox(2.32, 0.88, 0.92, 0.028, 2), cabLowerMat, 0, 0.46, 0.04);
    addMesh(gIsland, makeRoundedBox(2.48, 0.09, 1.04, 0.024, 2), marbleMat, 0, 0.92, 0);
    addMesh(gIsland, makeRoundedBox(0.09, 0.92, 1.04, 0.022, 2), marbleMat, -1.20, 0.46, 0);
    addMesh(gIsland, makeRoundedBox(0.09, 0.92, 1.04, 0.022, 2), marbleMat, 1.20, 0.46, 0);
    addMesh(gIsland, makeRoundedBox(0.56, 0.03, 0.42, 0.01, 1), darkScreenMat, -0.42, 0.96, -0.06);
    addMesh(gIsland, new THREE.CylinderGeometry(0.02, 0.022, 0.32, 12), brassMat, -0.42, 1.12, -0.32);
    const fArc = addMesh(gIsland, new THREE.TorusGeometry(0.11, 0.018, 10, 20, Math.PI), brassMat, -0.42, 1.27, -0.21);
    fArc.rotation.y = Math.PI * 0.5;
    const ledIsl = addMesh(gIsland, new THREE.BoxGeometry(2.26, 0.038, 0.05), ledGlowMat, 0, 0.06, 0.50, false, false);
    ledIsl.castShadow = false;
    [-0.72, 0.0, 0.72].forEach(sx => {
      addMesh(gIsland, new THREE.CylinderGeometry(0.20, 0.19, 0.09, 18), boucleMat, sx, 0.68, 0.76);
      addMesh(gIsland, makeRoundedBox(0.38, 0.22, 0.09, 0.04, 2), boucleMat, sx, 0.80, 0.92);
      addMesh(gIsland, new THREE.CylinderGeometry(0.022, 0.025, 0.66, 12), frameDarkMat, sx, 0.33, 0.76);
      addMesh(gIsland, new THREE.CylinderGeometry(0.18, 0.18, 0.024, 18), brassMat, sx, 0.02, 0.76);
    });

    const gHalo = makeGrow(2.35, 1.48, 0.24, 0.32);
    const halo = addMesh(gHalo, new THREE.TorusGeometry(0.76, 0.030, 14, 56), brassMat, 0, 2.22, 0, false, false);
    halo.rotation.x = Math.PI * 0.5;
    const haloGlow = addMesh(gHalo, new THREE.TorusGeometry(0.76, 0.016, 10, 56), ledGlowMat, 0, 2.19, 0, false, false);
    haloGlow.rotation.x = Math.PI * 0.5;
    addMesh(gHalo, new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6), brassMat, -0.52, 2.50, 0, false, false);
    addMesh(gHalo, new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6), brassMat, 0.52, 2.50, 0, false, false);

    const gDining = makeGrow(3.65, 3.05, 0.20, 0.30);
    addMesh(gDining, makeRoundedBox(1.92, 0.08, 0.98, 0.03, 2), oakLightMat, 0, 0.76, 0);
    addMesh(gDining, makeRoundedBox(0.16, 0.72, 0.62, 0.03, 2), oakLightMat, -0.62, 0.36, 0);
    addMesh(gDining, makeRoundedBox(0.16, 0.72, 0.62, 0.03, 2), oakLightMat, 0.62, 0.36, 0);
    addMesh(gDining, new THREE.CylinderGeometry(0.08, 0.11, 0.28, 16), ceramicMat, 0, 0.94, 0);
    [[-0.46, -0.66, 0], [0.46, -0.66, 0], [-0.46, 0.66, Math.PI], [0.46, 0.66, Math.PI]].forEach(([cx, cz, ry]) => {
      const ch = new THREE.Group(); ch.position.set(cx, 0, cz); ch.rotation.y = ry;
      addMesh(ch, makeRoundedBox(0.46, 0.07, 0.44, 0.03, 1), boucleMat, 0, 0.45, 0);
      addMesh(ch, makeRoundedBox(0.46, 0.34, 0.07, 0.03, 1), walnutMat, 0, 0.66, -0.19);
      [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].forEach(([lx, lz]) => {
        addMesh(ch, new THREE.CylinderGeometry(0.02, 0.018, 0.44, 8), walnutMat, lx, 0.22, lz);
      });
      gDining.add(ch);
    });

    const gArt = makeGrow(0.92, -3.96, 0.24, 0.28);
    addMesh(gArt, makeRoundedBox(1.22, 1.56, 0.05, 0.018, 1), frameDarkMat, 0, 1.48, 0);
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.10, 1.44), new THREE.MeshStandardMaterial({ map: tex.art, roughness: 0.72 }));
    artMesh.position.set(0, 1.48, 0.03); gArt.add(artMesh);
    const gTree2 = makeGrow(0.32, -3.55, 0.28, 0.26);
    buildPottedTree(gTree2, 0, 0, 0.78);

    const gBed = makeGrow(-3.25, -2.55, 0.22, 0.32);
    addMesh(gBed, makeRoundedBox(1.92, 0.30, 2.18, 0.07, 2), taupeMat, 0, 0.22, 0);
    addMesh(gBed, makeRoundedBox(2.08, 1.18, 0.18, 0.07, 2), taupeMat, 0, 0.65, -1.08);
    addMesh(gBed, makeRoundedBox(1.78, 0.28, 1.98, 0.08, 2), boucleMat, 0, 0.46, 0.02);
    addMesh(gBed, makeRoundedBox(0.76, 0.18, 0.46, 0.06, 2), accentTerra, -0.44, 0.66, -0.68);
    addMesh(gBed, makeRoundedBox(0.76, 0.18, 0.46, 0.06, 2), ceramicMat, 0.44, 0.66, -0.68);
    [-1.32, 1.32].forEach(nx => {
      addMesh(gBed, makeRoundedBox(0.50, 0.42, 0.46, 0.03, 2), walnutMat, nx, 0.24, -0.82);
      addMesh(gBed, new THREE.CylinderGeometry(0.055, 0.075, 0.20, 12), brassMat, nx, 0.55, -0.82);
      addMesh(gBed, new THREE.SphereGeometry(0.10, 14, 12), ledGlowMat, nx, 0.69, -0.82, false, false);
    });

    const gBath = makeGrow(4.0, -2.5, 0.26, 0.30);
    addMesh(gBath, makeRoundedBox(0.84, 0.62, 1.66, 0.26, 3), ceramicMat, 0.62, 0.34, -0.42);
    addMesh(gBath, makeRoundedBox(0.64, 0.20, 1.44, 0.18, 2), new THREE.MeshPhysicalMaterial({ color: 0xcbd5de, roughness: 0.10, clearcoat: 1.0 }), 0.62, 0.56, -0.42, false, false);
    addMesh(gBath, new THREE.CylinderGeometry(0.024, 0.028, 0.86, 12), brassMat, 0.62, 0.43, -1.32);
    addMesh(gBath, makeRoundedBox(0.52, 0.46, 1.42, 0.03, 2), walnutMat, -1.28, 0.64, -0.32);
    addMesh(gBath, makeRoundedBox(0.56, 0.06, 1.48, 0.02, 2), marbleMat, -1.28, 0.89, -0.32);
    addMesh(gBath, new THREE.CylinderGeometry(0.16, 0.14, 0.10, 18), ceramicMat, -1.26, 0.96, -0.68);
    addMesh(gBath, new THREE.CylinderGeometry(0.16, 0.14, 0.10, 18), ceramicMat, -1.26, 0.96, 0.04);
    const mirGlow = addMesh(gBath, makeRoundedBox(0.04, 0.94, 1.24, 0.02, 1), ledGlowMat, -1.52, 1.56, -0.32, false, false);
    mirGlow.castShadow = false;
    addMesh(gBath, makeRoundedBox(0.05, 0.82, 1.12, 0.02, 1), new THREE.MeshPhysicalMaterial({ color: 0xcfdbe6, metalness: 0.92, roughness: 0.06, envMapIntensity: 1.8 }), -1.50, 1.56, -0.32, false, false);

    // Subtle glowing renovation scan wave sweeping across apartment
    const scanWaveMat = new THREE.MeshBasicMaterial({
      color: 0xffd08a, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const scanWave = new THREE.Mesh(new THREE.PlaneGeometry(0.24, D + 1.4), scanWaveMat);
    scanWave.rotation.y = Math.PI * 0.5; scanWave.position.set(-W * 0.55, 1.38, 0); apt.add(scanWave);
    const scanFloorMat = new THREE.MeshBasicMaterial({
      color: 0xffbe6b, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const scanFloor = new THREE.Mesh(new THREE.PlaneGeometry(0.58, D + 1.2), scanFloorMat);
    scanFloor.rotation.x = -Math.PI * 0.5; scanFloor.position.set(-W * 0.55, 0.055, 0); apt.add(scanFloor);

    const kitLight = new THREE.PointLight(0xffcb84, 0, 11.5, 1.6);
    kitLight.position.set(2.35, 2.25, 1.2); apt.add(kitLight);
    const livLight = new THREE.PointLight(0xffbe74, 0, 10.5, 1.6);
    livLight.position.set(-2.6, 2.30, 1.3); apt.add(livLight);
    const backLight = new THREE.PointLight(0xffd6a0, 0, 9.5, 1.6);
    backLight.position.set(0.8, 2.25, -2.5); apt.add(backLight);

    scene.add(apt);

    return {
      apt, buildGroup, builder1, builder2, laserBeam, growItems,
      scanWave, scanWaveMat, scanFloor, scanFloorMat,
      mats: { floorMat, bathFloorMat, wallMainMat, cabLowerMat, boucleMat, ledGlowMat },
      lights: { kitLight, livLight, backLight },
      tex
    };
  }

  function sampleCam(p, activeFloorWorldY) {
    const t = clamp(p, 0, 1);
    let i0 = 0;
    for (let i = 0; i < CAM_KEYS.length - 1; i++) {
      if (t >= CAM_KEYS[i].t) i0 = i;
    }
    const i1 = Math.min(CAM_KEYS.length - 1, i0 + 1);
    const a = CAM_KEYS[i0], b = CAM_KEYS[i1];
    const span = Math.max(0.0001, b.t - a.t);
    const lt = smoother((t - a.t) / span);

    const aOff = a.trackFloor ? (activeFloorWorldY - 14.0) : 0;
    const bOff = b.trackFloor ? (activeFloorWorldY - 14.0) : 0;

    return {
      pos: [
        lerp(a.pos[0], b.pos[0], lt),
        lerp(a.pos[1] + aOff, b.pos[1] + bOff, lt),
        lerp(a.pos[2], b.pos[2], lt)
      ],
      tgt: [
        lerp(a.tgt[0], b.tgt[0], lt),
        lerp(a.tgt[1] + aOff, b.tgt[1] + bOff, lt),
        lerp(a.tgt[2], b.tgt[2], lt)
      ],
      fov: lerp(a.fov, b.fov, lt)
    };
  }

  function create(canvas, opts = {}) {
    if (!canvas || typeof THREE === 'undefined') return null;
    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas, antialias: true, alpha: false, powerPreference: 'high-performance'
      });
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
    scene.fog = new THREE.FogExp2(0x746473, 0.0068);

    const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.15, 220);

    const tex = buildTextures(isMobile);

    // Real procedural environment map for realistic glass, brass & marble reflections!
    const envMap = buildEnvMap(renderer, tex.sky);
    scene.environment = envMap;

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(160, 28, 18),
      new THREE.MeshBasicMaterial({ map: tex.sky, side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);

    // Refined architectural dusk lighting
    const hemi = new THREE.HemisphereLight(0xc2c8dc, 0x453b4a, 0.56);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffcf9e, 1.52);
    sun.position.set(-15, 21, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 58;
    const sc = 10.0;
    sun.shadow.camera.left = -sc; sun.shadow.camera.right = sc;
    sun.shadow.camera.top = sc; sun.shadow.camera.bottom = -sc;
    sun.shadow.bias = -0.0004;
    sun.shadow.radius = 2.6;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0x88a4d4, 0.44);
    fill.position.set(16, 12, -12);
    scene.add(fill);

    const clouds = buildArchitecturalClouds(scene);
    const city = buildCityAndMercuryTower(scene, tex);
    const apt = buildApartmentDollhouse(scene, tex);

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

    // Active floor changes ONLY by explicit user CLICK (buttons or clicking the 3D tower!)
    let activeTierId = opts.initialTier || 'city';
    let repairMode = opts.initialMode || 'full';
    let targetProgress = 0;
    let progress = 0;
    let active = true;
    let playing = false;
    let lastStageIdx = -1;
    let mouseX = 0, mouseY = 0;
    let smMouseX = 0, smMouseY = 0;
    let raf = 0;
    let lastNow = performance.now();
    let swappedToOak = false;
    let swappedToMarble = false;
    let camInitialized = false;

    const camPos = new THREE.Vector3();
    const camTgt = new THREE.Vector3();
    const desPos = new THREE.Vector3();
    const desTgt = new THREE.Vector3();
    const projV = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-9, -9);

    function getTierObj(id) {
      return FLOOR_TIERS.find(f => f.id === id) || FLOOR_TIERS[1];
    }

    function applyTierPalette(id) {
      activeTierId = id;
      const f = getTierObj(id);
      cTgtCab.setHex(f.low);
      cTgtSofa.setHex(f.sofa);
    }
    applyTierPalette(activeTierId);

    function resize() {
      const w = Math.max(240, window.innerWidth);
      const h = Math.max(240, window.innerHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    // Pointer parallax + pointer cursor cue ONLY (NO hover floor switching — click only!)
    function onPointerMove(e) {
      mouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      mouseY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerNDC.set(mouseX, -mouseY);

      if (progress > 0.22 && progress < 0.57) {
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(city.rayTargets, false);
        canvas.style.cursor = hits.length ? 'pointer' : 'default';
      } else {
        canvas.style.cursor = 'default';
      }
    }

    // CLICK directly on any floor band on the 3D Mercury Tower to select it!
    function onClick(e) {
      if (progress <= 0.22 || progress >= 0.57) return;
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

      // Smooth fade handoff between exterior tower & apartment origin
      city.heroGroup.visible = p < 0.61;
      apt.apt.visible = p > 0.52;

      const interiorAmt = smooth((p - 0.54) / 0.14);
      scene.fog.density = lerp(0.0068, 0.0036, interiorAmt);

      clouds.group.visible = p < 0.66;
      const cloudFade = 1.0 - smooth((p - 0.44) / 0.16);
      clouds.clouds.forEach(cl => {
        const ud = cl.userData;
        cl.position.y = ud.baseY + Math.sin(elapsed * ud.speed + ud.phase) * 0.42;
        cl.position.x = ud.baseX + Math.sin(elapsed * ud.speed * 0.4 + ud.phase) * 0.80;
        cl.scale.setScalar(Math.max(0.001, lerp(1, 0.01, 1 - cloudFade)));
      });

      // Floor highlight: ONLY activeTierId glows warmly; all 4 floor rims show faintly during Stage 2–3 so user knows they're clickable!
      const focusFloorAmt = smooth((p - 0.22) / 0.12) * (1.0 - smooth((p - 0.55) / 0.06));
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

      // Construction -> Finished Transformation inside Cutaway Dollhouse (0.56–0.76)
      const rawBuild = repairMode === 'refresh' ? 0.35 : 1.0;
      const transP = clamp((p - 0.59) / 0.15, 0, 1);
      const transSmooth = smoother(transP);

      const buildScale = rawBuild > 0 ? Math.max(0, 1.0 - easeInQuad(clamp((transP - 0.04) / 0.28, 0, 1))) : 0;
      apt.buildGroup.visible = buildScale > 0.02 && p < 0.75;
      if (apt.buildGroup.visible) {
        apt.buildGroup.scale.setScalar(buildScale);
        apt.builder1.position.y = Math.abs(Math.sin(elapsed * 2.2)) * 0.028;
        apt.builder2.position.y = Math.abs(Math.sin(elapsed * 1.9 + 1.1)) * 0.022;
        apt.laserBeam.scale.y = 0.85 + Math.sin(elapsed * 5.0) * 0.20;
      }

      const waveEnv = Math.sin(clamp(transP, 0, 1) * Math.PI);
      const wx = lerp(-5.8, 5.8, transSmooth);
      apt.scanWave.position.x = wx; apt.scanFloor.position.x = wx;
      apt.scanWaveMat.opacity = waveEnv * 0.38;
      apt.scanFloorMat.opacity = waveEnv * 0.48;

      // Swap concrete -> crisp smoked European oak parquet & Calacatta marble bath floor!
      if (transSmooth >= 0.24 && !swappedToOak) {
        apt.mats.floorMat.map = apt.tex.oak;
        apt.mats.floorMat.bumpMap = apt.tex.oakBump;
        apt.mats.floorMat.roughnessMap = apt.tex.oakRough;
        apt.mats.floorMat.roughness = 0.52;
        apt.mats.floorMat.needsUpdate = true;
        swappedToOak = true;
      } else if (transSmooth < 0.22 && swappedToOak) {
        apt.mats.floorMat.map = apt.tex.concrete;
        apt.mats.floorMat.bumpMap = apt.tex.concreteBump;
        apt.mats.floorMat.roughnessMap = null;
        apt.mats.floorMat.roughness = 0.86;
        apt.mats.floorMat.needsUpdate = true;
        swappedToOak = false;
      }
      if (transSmooth >= 0.46 && !swappedToMarble) {
        apt.mats.bathFloorMat.map = apt.tex.marble;
        apt.mats.bathFloorMat.roughnessMap = apt.tex.marbleRough;
        apt.mats.bathFloorMat.roughness = 0.24;
        apt.mats.bathFloorMat.needsUpdate = true;
        swappedToMarble = true;
      } else if (transSmooth < 0.44 && swappedToMarble) {
        apt.mats.bathFloorMat.map = apt.tex.concrete;
        apt.mats.bathFloorMat.roughnessMap = null;
        apt.mats.bathFloorMat.roughness = 0.78;
        apt.mats.bathFloorMat.needsUpdate = true;
        swappedToMarble = false;
      }
      apt.mats.floorMat.color.copy(cConcrete).lerp(cOakFloor, easeOutCubic(clamp((transSmooth - 0.14) / 0.36, 0, 1)));
      apt.mats.bathFloorMat.color.copy(cBathCon).lerp(cBathTile, easeOutCubic(clamp((transSmooth - 0.34) / 0.32, 0, 1)));
      apt.mats.wallMainMat.color.copy(cWallRaw).lerp(cWallFin, transSmooth);

      cCurCab.lerp(cTgtCab, Math.min(1, dt * 6));
      cCurSofa.lerp(cTgtSofa, Math.min(1, dt * 6));
      apt.mats.cabLowerMat.color.copy(cCurCab);
      apt.mats.boucleMat.color.copy(cCurSofa);

      apt.growItems.forEach(g => {
        const lt = clamp((transP - g.userData.delay) / g.userData.dur, 0, 1);
        if (lt <= 0.005) {
          g.visible = false;
        } else {
          g.visible = true;
          const s = Math.max(0.001, easeOutBack(lt));
          g.scale.set(s, Math.min(1.08, s), s);
        }
      });

      const warmAmt = smoother(clamp((transP - 0.32) / 0.48, 0, 1));
      apt.mats.ledGlowMat.emissiveIntensity = warmAmt * 1.55;
      apt.lights.kitLight.intensity = warmAmt * 1.85;
      apt.lights.livLight.intensity = warmAmt * 1.50;
      apt.lights.backLight.intensity = warmAmt * 1.25;

      // Buttery cinema-crane camera lerp (~0.05 per frame at 60 FPS, framerate-independent!)
      const camLerp = 1.0 - Math.pow(1.0 - 0.05, Math.min(3.0, dt * 60.0));
      smMouseX += (mouseX - smMouseX) * (1.0 - Math.pow(1.0 - 0.05, dt * 60.0));
      smMouseY += (mouseY - smMouseY) * (1.0 - Math.pow(1.0 - 0.05, dt * 60.0));
      const pxScale = (p > 0.75 && p < 0.95) ? 0.14 : 0.42;

      const s = sampleCam(p, tier.y);
      desPos.set(s.pos[0] + smMouseX * pxScale, s.pos[1] - smMouseY * pxScale * 0.6, s.pos[2]);
      desTgt.set(s.tgt[0], s.tgt[1], s.tgt[2]);

      if (!camInitialized) {
        camPos.copy(desPos);
        camTgt.copy(desTgt);
        camera.fov = s.fov;
        camera.updateProjectionMatrix();
        camInitialized = true;
      } else {
        camPos.lerp(desPos, camLerp);
        camTgt.lerp(desTgt, camLerp);
        if (Math.abs(camera.fov - s.fov) > 0.02) {
          camera.fov = lerp(camera.fov, s.fov, camLerp);
          camera.updateProjectionMatrix();
        }
      }
      camera.position.copy(camPos);
      camera.lookAt(camTgt);
      skyDome.position.copy(camera.position);

      // 3D-projected material hotspot cards (Stage 5)
      if (opts.onHotspots) {
        const vw = window.innerWidth, vh = window.innerHeight;
        const projected = HOTSPOTS.map(h => {
          const vis = p >= h.t0 && p <= h.t1;
          let sx = 0, sy = 0, onScreen = false;
          if (vis) {
            projV.set(h.pos[0], h.pos[1], h.pos[2]).project(camera);
            if (projV.z < 1 && projV.x >= -0.92 && projV.x <= 0.92 && projV.y >= -0.74 && projV.y <= 0.80) {
              sx = (projV.x * 0.5 + 0.5) * vw;
              sy = (-projV.y * 0.5 + 0.5) * vh;
              if (sx < 390 && sy > vh - 275) sy = vh - 285;
              onScreen = true;
            }
          }
          return { id: h.id, title: h.title, desc: h.desc, x: sx, y: sy, flipLeft: sx > vw - 255, visible: onScreen };
        });
        opts.onHotspots(projected);
      }

      let sIdx = 0;
      for (let i = 0; i < STAGES.length; i++) {
        if (p >= STAGES[i].t0) sIdx = i;
      }
      if (sIdx !== lastStageIdx) {
        lastStageIdx = sIdx;
        if (opts.onStage) opts.onStage(sIdx, STAGES[sIdx], p);
      }
      if (opts.onProgress) opts.onProgress(p);
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      if (active) {
        if (playing) {
          targetProgress += dt / 32.0; // slower, cinematic auto-tour pace!
          if (targetProgress >= 1) {
            targetProgress = 1;
            playing = false;
            if (opts.onAutoEnd) opts.onAutoEnd();
          }
        }
        // Smooth progress lerp (~0.05/frame at 60 FPS for buttery continuity!)
        const pLerp = playing
          ? (1.0 - Math.pow(1.0 - 0.12, Math.min(3.0, dt * 60.0)))
          : (1.0 - Math.pow(1.0 - 0.05, Math.min(3.0, dt * 60.0)));
        progress += (targetProgress - progress) * pLerp;
        if (Math.abs(targetProgress - progress) < 0.00025) progress = targetProgress;

        updateScene(progress, now * 0.001, dt);
        renderer.render(scene, camera);
      }
      raf = requestAnimationFrame(loop);
    }

    raf = requestAnimationFrame(loop);

    return {
      FLOOR_TIERS,
      STAGES,
      setProgress(p) { targetProgress = clamp(p, 0, 1); },
      getProgress() { return targetProgress; },
      goStage(idx) {
        const i = Math.max(0, Math.min(STAGES.length - 1, idx));
        playing = false;
        const st = STAGES[i];
        targetProgress = i === 0 ? 0.01 : clamp((st.t0 + Math.min(1, st.t1)) * 0.5, 0, 1);
      },
      setTier(id) { applyTierPalette(id); },
      setRepairMode(m) { repairMode = m || 'full'; },
      setActive(flag) { active = !!flag; },
      play() {
        playing = true;
        if (targetProgress >= 0.97) { progress = 0; targetProgress = 0; }
      },
      pause() { playing = false; },
      isPlaying() { return playing; },
      stop() {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('click', onClick);
        envMap.dispose();
        renderer.dispose();
      }
    };
  }

  return { create, FLOOR_TIERS, STAGES, HOTSPOTS };
})();
