/* ==========================================================================
   HERO THREE.JS + GSAP SCROLLTRIGGER («ФАСАД» — STYLIZED ARCHITECTURAL 3D)
   Blender Cycles / Pixar-archviz inspired real-time 3D scroll intro:
     0.00–0.20  Stylized fluffy 3D clouds & warm sunset sky dome
     0.20–0.40  Dive through clouds to warm copper-terracotta Mercury Tower (Moscow-City)
     0.40–0.55  Interactive floor selection (12/18/28/42) with live glowing window band + raycast click/hover
     0.55–0.75  Isometric cutaway apartment: bare concrete & 3D builders + red laser -> glowing wave + staggered furniture growth
     0.75–0.95  Smooth first-person walkthrough across kitchen, island, living room & sunset panoramic glass + 3D-projected material cards
     0.95–1.00  Grand twilight showcase -> «Создай свою кухню» CTA opening catalog & 3D studio
   100% procedural geometry + tiny 256px CanvasTextures. Zero external photos, zero heavy post-processing!
   ========================================================================== */

window.HERO_THREE = (() => {
  'use strict';

  const FLOOR_TIERS = [
    { id: 'start',     num: 12, name: 'СТАРТ',    y: 4.5,  accent: 0xffd08a, wall: 0xf4f0ea, low: 0xd4c6b6, sofa: 0xdfd8cf, rate: 26000 },
    { id: 'city',      num: 18, name: 'СИТИ',     y: 14.0, accent: 0xffbe68, wall: 0xf3eee6, low: 0xc29268, sofa: 0xede5da, rate: 34000 },
    { id: 'atelier',   num: 28, name: 'АТЕЛЬЕ',   y: 23.5, accent: 0xffb154, wall: 0xeee6db, low: 0x8f6241, sofa: 0xe6dcd0, rate: 48000 },
    { id: 'penthouse', num: 42, name: 'ПЕНТХАУС', y: 33.0, accent: 0xffd27a, wall: 0xe4ddd4, low: 0x4b3b32, sofa: 0xc9bbae, rate: 72000 }
  ];

  const STAGES = [
    { id: 'clouds',    t0: 0.00, t1: 0.20, tag: '01 · ОБЛАКА И ЗАКАТ',     title: 'ФАСАД' },
    { id: 'tower',     t0: 0.20, t1: 0.40, tag: '02 · МЕРКУРИЙ СИТИ',      title: 'Высота вашей жизни' },
    { id: 'floor',     t0: 0.40, t1: 0.55, tag: '03 · ВЫБОР ЭТАЖА',        title: 'Подсветка уровня' },
    { id: 'cutaway',   t0: 0.55, t1: 0.75, tag: '04 · ТРАНСФОРМАЦИЯ',      title: 'От бетона — к уюту' },
    { id: 'walk',      t0: 0.75, t1: 0.95, tag: '05 · ВНУТРИ ИНТЕРЬЕРА',   title: 'Свет, дуб и мрамор' },
    { id: 'finale',    t0: 0.95, t1: 1.01, tag: '06 · ВАШ ПРОЕКТ',         title: 'Создай свою кухню' }
  ];

  const HOTSPOTS = [
    { id: 'hs_counter', title: 'Столешница', desc: 'Литой мрамор Calacatta с мягкой фаской и водопадом', pos: [2.25, 1.05, 0.92], t0: 0.75, t1: 0.87 },
    { id: 'hs_facade',  title: 'Фасады',     desc: 'Тёплый матовый шпон дуба и кашемир без ручек',       pos: [3.15, 1.50, -0.70], t0: 0.77, t1: 0.89 },
    { id: 'hs_light',   title: 'Освещение',  desc: 'Латунное кольцо и скрытый LED-контур 2700K',        pos: [2.25, 2.08, 1.48], t0: 0.78, t1: 0.90 },
    { id: 'hs_living',  title: 'Гостиная',   desc: 'Диван букле, рейки ореха и закатный вид на Сити',   pos: [-2.85, 1.08, 0.45], t0: 0.85, t1: 0.95 }
  ];

  // Camera keyframes (smooth Catmull-Rom spline with safe easing)
  const CAM_KEYS = [
    { t: 0.00, pos: [-11.0, 46.5, 26.0],  tgt: [0.0, 39.0, -30.0], fov: 50 },
    { t: 0.16, pos: [-6.0,  38.0, 18.0],  tgt: [0.0, 31.0, -32.0], fov: 50 },
    { t: 0.28, pos: [15.0,  22.5, 13.5],  tgt: [0.0, 18.5, -32.0], fov: 46 },
    { t: 0.40, pos: [11.5,  17.0,  4.0],  tgt: [0.0, 14.0, -32.0], fov: 44, trackFloor: 1 },
    { t: 0.50, pos: [6.8,   14.8, -5.5],  tgt: [0.0, 14.0, -32.0], fov: 42, trackFloor: 1 },
    { t: 0.56, pos: [-10.2, 10.6, 11.4],  tgt: [-0.8, 0.35, 0.4],  fov: 42 },
    { t: 0.65, pos: [-8.8,  10.0, 10.4],  tgt: [-0.6, 0.45, 0.3],  fov: 42 },
    { t: 0.74, pos: [7.8,    8.8, 10.2],  tgt: [-0.3, 0.55, 0.0],  fov: 42 },
    { t: 0.80, pos: [4.65,   1.90, 3.65], tgt: [1.65, 1.32, -0.6], fov: 56 },
    { t: 0.86, pos: [0.75,   1.76, 2.95], tgt: [2.25, 1.36,  0.8], fov: 56 },
    { t: 0.91, pos: [-0.35,  1.66, 2.45], tgt: [-3.2, 1.15, -0.8], fov: 55 },
    { t: 0.95, pos: [-2.10,  1.62, 1.70], tgt: [0.2,  1.25, -2.5], fov: 52 },
    { t: 1.00, pos: [8.8,    7.4,  10.0], tgt: [0.0,  0.95, -0.3], fov: 43 }
  ];

  function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t); return t * t * (3 - 2 * t); }
  function smoother(t) { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); }
  function easeOutBack(t) {
    t = clamp(t);
    const c1 = 1.45, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function easeInQuad(t) { t = clamp(t); return t * t; }
  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  // Crisp beveled rounded box (exact dimensions w x h x d, centered at origin!)
  function makeRoundedBox(w, h, d, r = 0.04, segs = 3) {
    const rad = Math.min(r, w * 0.42, h * 0.42, d * 0.42);
    const hw = Math.max(0.002, w * 0.5 - rad);
    const hh = Math.max(0.002, h * 0.5 - rad);
    const cr = rad * 0.45;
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

  // Tiny crisp procedural textures (256x256, super light VRAM, zero external downloads)
  function makeCanvasTex(size, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    drawFn(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  function buildTextures() {
    // Warm honey-oak herringbone parquet
    const oak = makeCanvasTex(256, (ctx, S) => {
      ctx.fillStyle = '#c89b6e';
      ctx.fillRect(0, 0, S, S);
      const cols = 8, rows = 16, cw = S / cols, rh = S / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const rnd = hash(r * 31 + c * 17 + 7);
          const lum = 0.88 + rnd * 0.22;
          const R = Math.round(196 * lum), G = Math.round(148 * lum), B = Math.round(100 * lum);
          ctx.fillStyle = `rgb(${R},${G},${B})`;
          const ox = (r % 2) * (cw * 0.5);
          ctx.fillRect((c * cw + ox) % S, r * rh, cw - 1, rh - 1);
          ctx.fillStyle = 'rgba(90,56,30,0.08)';
          ctx.fillRect((c * cw + ox) % S, r * rh + rh * 0.3, cw - 1, 1);
          ctx.fillRect((c * cw + ox) % S, r * rh + rh * 0.72, cw - 1, 1);
        }
      }
      ctx.strokeStyle = 'rgba(105,68,38,0.22)';
      ctx.lineWidth = 1;
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(S, r * rh); ctx.stroke();
      }
    }, 3.6, 2.8);

    // Subtle soft Calacatta marble
    const marble = makeCanvasTex(256, (ctx, S) => {
      ctx.fillStyle = '#f6f3ee';
      ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < 14; i++) {
        ctx.beginPath();
        let x = hash(i * 11) * S, y = hash(i * 23) * S;
        ctx.moveTo(x, y);
        for (let s = 0; s < 6; s++) {
          x += (hash(i * 31 + s * 7) - 0.15) * 68;
          y += (hash(i * 19 + s * 13) - 0.35) * 52;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(168,148,128,0.28)' : 'rgba(148,146,144,0.20)';
        ctx.lineWidth = 1 + (i % 3) * 1.4;
        ctx.stroke();
      }
    }, 1.4, 1.4);

    // Warm smooth architectural concrete (construction stage)
    const concrete = makeCanvasTex(256, (ctx, S) => {
      ctx.fillStyle = '#c4c0b9';
      ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < 420; i++) {
        const x = hash(i * 5.3) * S, y = hash(i * 9.7) * S, rad = 2 + hash(i * 2.1) * 9;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,242,0.06)' : 'rgba(92,86,80,0.06)';
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(105,98,90,0.22)';
      ctx.lineWidth = 1;
      for (let g = 0; g < S; g += 64) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, S); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(S, g); ctx.stroke();
      }
    }, 2.4, 1.8);

    // Mercury City copper-terracotta glass curtain-wall window grid
    const mercuryGlass = makeCanvasTex(256, (ctx, S) => {
      const bg = ctx.createLinearGradient(0, 0, 0, S);
      bg.addColorStop(0, '#e89d6b');
      bg.addColorStop(0.5, '#c96f43');
      bg.addColorStop(1, '#78423a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, S, S);
      const cols = 8, rows = 12, cw = S / cols, rh = S / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const rnd = hash(r * 29 + c * 11 + 5);
          if (rnd > 0.72) ctx.fillStyle = 'rgba(255,226,170,0.72)';
          else if (rnd > 0.42) ctx.fillStyle = 'rgba(244,175,126,0.34)';
          else ctx.fillStyle = 'rgba(84,48,46,0.38)';
          ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
        }
        ctx.fillStyle = 'rgba(108,52,32,0.78)';
        ctx.fillRect(0, r * rh, S, 3);
      }
      ctx.fillStyle = 'rgba(130,68,40,0.62)';
      for (let c = 0; c < cols; c++) ctx.fillRect(c * cw, 0, 2, S);
    }, 1, 2.2);

    // Pastel slate-lavender glass facade for surrounding Moscow-City towers
    const cityGlass = makeCanvasTex(256, (ctx, S) => {
      const bg = ctx.createLinearGradient(0, 0, 0, S);
      bg.addColorStop(0, '#b9a8c4');
      bg.addColorStop(0.55, '#6a6a8c');
      bg.addColorStop(1, '#3b3c58');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, S, S);
      const cols = 8, rows = 14, cw = S / cols, rh = S / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const rnd = hash(r * 41 + c * 19 + 2);
          if (rnd > 0.78) ctx.fillStyle = 'rgba(255,212,158,0.65)';
          else ctx.fillStyle = rnd > 0.45 ? 'rgba(235,205,210,0.22)' : 'rgba(35,38,62,0.32)';
          ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
        }
        ctx.fillStyle = 'rgba(46,44,68,0.6)';
        ctx.fillRect(0, r * rh, S, 2.5);
      }
    }, 1, 2.5);

    // Soft sunset gradient sky dome texture
    const sky = makeCanvasTex(512, (ctx, S) => {
      const g = ctx.createLinearGradient(0, 0, 0, S);
      g.addColorStop(0.00, '#2c2548');
      g.addColorStop(0.24, '#6e4d6d');
      g.addColorStop(0.46, '#d98172');
      g.addColorStop(0.60, '#f8b27c');
      g.addColorStop(0.70, '#ffe4be');
      g.addColorStop(0.84, '#d9a49c');
      g.addColorStop(1.00, '#4f4162');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
      // Warm soft sun halo
      const rg = ctx.createRadialGradient(S * 0.56, S * 0.61, 4, S * 0.56, S * 0.61, S * 0.24);
      rg.addColorStop(0.0, 'rgba(255,248,225,0.92)');
      rg.addColorStop(0.35, 'rgba(255,208,150,0.45)');
      rg.addColorStop(1.0, 'rgba(255,176,120,0.0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, S, S);
    }, 1, 1);

    // Soft glowing floor band texture
    const glow = makeCanvasTex(128, (ctx, S) => {
      const rg = ctx.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2);
      rg.addColorStop(0.0, 'rgba(255,232,175,0.85)');
      rg.addColorStop(0.45, 'rgba(255,178,96,0.34)');
      rg.addColorStop(1.0, 'rgba(255,140,68,0.0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, S, S);
    }, 1, 1);

    // Abstract terracotta artwork texture for hallway
    const art = makeCanvasTex(128, (ctx, S) => {
      ctx.fillStyle = '#efe7dc'; ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = '#d47c52';
      ctx.beginPath(); ctx.arc(S * 0.42, S * 0.45, S * 0.34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2d3038';
      ctx.fillRect(S * 0.52, S * 0.52, S * 0.28, S * 0.32);
      ctx.fillStyle = '#e8b384';
      ctx.beginPath(); ctx.arc(S * 0.68, S * 0.34, S * 0.16, 0, Math.PI * 2); ctx.fill();
    }, 1, 1);

    // Woven wool rug texture
    const rug = makeCanvasTex(128, (ctx, S) => {
      ctx.fillStyle = '#e7dfd4'; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = 'rgba(130,115,100,0.20)'; ctx.lineWidth = 2;
      for (let i = 0; i < S; i += 8) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(S, i); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(210,126,78,0.28)'; ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, S - 20, S - 20);
    }, 1, 1);

    return { oak, marble, concrete, mercuryGlass, cityGlass, sky, glow, art, rug };
  }

  function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, cast = true, recv = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function buildStylizedClouds(scene) {
    const group = new THREE.Group();
    const clouds = [];
    const puffGeo = new THREE.IcosahedronGeometry(1, 2);
    const matTop = new THREE.MeshStandardMaterial({
      color: 0xffe0cc, emissive: 0xc27768, emissiveIntensity: 0.22,
      roughness: 0.94, metalness: 0.0
    });
    const matMid = new THREE.MeshStandardMaterial({
      color: 0xf6c2b0, emissive: 0x8f5866, emissiveIntensity: 0.20,
      roughness: 0.96, metalness: 0.0
    });
    const matLow = new THREE.MeshStandardMaterial({
      color: 0xcda4b5, emissive: 0x5c4260, emissiveIntensity: 0.24,
      roughness: 0.97, metalness: 0.0
    });

    // Ring & foreground fluffy sunset clouds framing camera path!
    const specs = [
      // Foreground opening clouds around y=35..46
      [-16, 40, 11, 5.2], [10, 42, 12, 4.8], [-22, 34, -2, 6.2], [20, 35, -4, 6.0],
      [-7, 36, 4, 3.8], [9, 37, 2, 4.1],
      // Mid cloud sea encircling Mercury Tower
      [-28, 30, -24, 9.0], [28, 31, -26, 8.6], [-34, 24, -44, 11.0], [34, 25, -46, 10.5],
      [-16, 26, -54, 9.5], [16, 27, -56, 9.0], [0, 29, -68, 12.0],
      [-22, 16, -18, 7.5], [22, 17, -19, 7.2],
      // Lower dreamy cloud bank far below
      [-26, 4, -22, 9.5], [26, 5, -24, 9.2], [-32, 0, -48, 12.0], [32, 1, -48, 12.0],
      [0, -4, -58, 14.0], [-14, 32, -8, 5.0], [16, 31, -10, 4.8],
      [-6, 45, -16, 4.2], [11, 44, -20, 4.5]
    ];

    specs.forEach(([x, y, z, s], idx) => {
      const cluster = new THREE.Group();
      const count = 5 + (idx % 3);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + hash(idx * 13 + i) * 0.9;
        const dist = i === 0 ? 0 : (0.55 + hash(idx * 7 + i * 3) * 0.68) * s;
        const r = (i === 0 ? 0.65 : 0.42 + hash(idx * 19 + i) * 0.28) * s;
        const py = (i === 0 ? 0.16 : (hash(idx * 23 + i) - 0.55) * 0.28) * s;
        const mat = py > 0.08 * s ? matTop : (y < 24 ? matLow : matMid);
        const m = new THREE.Mesh(puffGeo, mat);
        m.position.set(Math.cos(ang) * dist, py, Math.sin(ang) * dist * 0.68);
        m.scale.set(r * 1.25, r * 0.68, r * 0.98);
        m.castShadow = false;
        m.receiveShadow = false;
        cluster.add(m);
      }
      cluster.position.set(x, y, z);
      cluster.userData = { baseX: x, baseY: y, phase: idx * 1.13, speed: 0.22 + (idx % 4) * 0.07 };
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

    // Warm copper/terracotta Mercury City metallic mullions + tinted golden glass
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xd97948, metalness: 0.62, roughness: 0.30
    });
    const darkCopperMat = new THREE.MeshStandardMaterial({
      color: 0x8a452d, metalness: 0.55, roughness: 0.38
    });
    const mercuryMat = new THREE.MeshStandardMaterial({
      map: tex.mercuryGlass, color: 0xf4ae7d,
      metalness: 0.45, roughness: 0.22,
      emissive: 0x6b2f1c, emissiveIntensity: 0.24
    });

    // Lower main stepped shaft (Mercury City silhouette!)
    addMesh(heroGroup, makeRoundedBox(13.2, 34, 10.2, 0.35, 2), mercuryMat, 0, 17, 0, true, true);
    // Mid setback shoulder
    addMesh(heroGroup, makeRoundedBox(11.6, 15, 9.0, 0.32, 2), mercuryMat, 0, 40.5, 0, true, true);
    // Upper iconic diagonal-bevel crown
    addMesh(heroGroup, makeRoundedBox(9.6, 9.5, 7.6, 0.28, 2), mercuryMat, 0, 51.5, 0, true, true);
    // Glowing terracotta copper crown rim
    addMesh(heroGroup, makeRoundedBox(10.1, 0.7, 8.1, 0.14, 2), copperMat, 0, 56.4, 0, false, false);
    addMesh(heroGroup, makeRoundedBox(12.1, 0.65, 9.5, 0.14, 2), copperMat, 0, 48.0, 0, false, false);
    addMesh(heroGroup, makeRoundedBox(13.7, 0.7, 10.7, 0.14, 2), copperMat, 0, 34.0, 0, false, false);

    // Sculpted vertical copper ribs framing the iconic facade!
    [-6.65, -3.3, 0, 3.3, 6.65].forEach((rx, i) => {
      const h = (i === 0 || i === 4) ? 34.2 : 48.2;
      addMesh(heroGroup, makeRoundedBox(0.32, h, 0.42, 0.06, 2), copperMat, rx, h * 0.5, 5.18, false, false);
      addMesh(heroGroup, makeRoundedBox(0.32, h, 0.42, 0.06, 2), darkCopperMat, rx, h * 0.5, -5.18, false, false);
    });
    // Horizontal copper floor bands
    for (let fy = 4; fy <= 32; fy += 4.75) {
      addMesh(heroGroup, makeRoundedBox(13.55, 0.36, 10.55, 0.08, 2), copperMat, 0, fy, 0, false, false);
    }

    // 4 SELECTABLE INTERACTIVE FLOOR BANDS (live warm amber glow + Raycast targets!)
    const floorBands = {};
    const rayTargets = [];
    FLOOR_TIERS.forEach(ft => {
      const localY = ft.y - heroGroup.position.y;
      const w = localY > 34 ? 12.15 : 13.75;
      const d = localY > 34 ? 9.55 : 10.75;
      const glowMat = new THREE.MeshStandardMaterial({
        color: 0xffd796,
        emissive: 0xffa642,
        emissiveIntensity: 0.0,
        roughness: 0.25,
        metalness: 0.1,
        transparent: true,
        opacity: 0.0
      });
      const band = new THREE.Mesh(makeRoundedBox(w, 2.35, d, 0.16, 2), glowMat);
      band.position.set(0, localY, 0);
      band.userData = { tierId: ft.id };
      heroGroup.add(band);
      rayTargets.push(band);

      // Soft warm halo sprite right in front of the glowing floor
      const spMat = new THREE.SpriteMaterial({
        map: tex.glow, color: 0xffbf70, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const sp = new THREE.Sprite(spMat);
      sp.position.set(0, localY, 6.2);
      sp.scale.set(22, 8.5, 1);
      heroGroup.add(sp);

      // Crisp warm architectural frame border
      const rimMat = new THREE.MeshBasicMaterial({
        color: 0xffe4aa, transparent: true, opacity: 0.0
      });
      const rimTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.14, d + 0.35), rimMat);
      rimTop.position.set(0, localY + 1.24, 0);
      heroGroup.add(rimTop);
      const rimBot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.14, d + 0.35), rimMat);
      rimBot.position.set(0, localY - 1.24, 0);
      heroGroup.add(rimBot);

      floorBands[ft.id] = { band, glowMat, sp, spMat, rimMat, localY, worldY: ft.y, cur: 0 };
    });

    // Dedicated warm PointLight moving smoothly with the selected floor
    const floorLight = new THREE.PointLight(0xffb85f, 0, 34, 1.5);
    floorLight.position.set(0, 28, 8.5);
    heroGroup.add(floorLight);

    cityGroup.add(heroGroup);

    // Surrounding stylized Moscow-City sibling towers (visible both in Act 2 & outside apartment windows in Act 4–5!)
    const sibMat = new THREE.MeshStandardMaterial({
      map: tex.cityGlass, color: 0xb7a6c2, metalness: 0.42, roughness: 0.28,
      emissive: 0x3b2c46, emissiveIntensity: 0.22
    });
    const sibWarmMat = new THREE.MeshStandardMaterial({
      map: tex.cityGlass, color: 0xd9a8a2, metalness: 0.38, roughness: 0.30,
      emissive: 0x5c3742, emissiveIntensity: 0.20
    });
    const sibTrim = new THREE.MeshStandardMaterial({
      color: 0x6f6780, metalness: 0.5, roughness: 0.36
    });

    const siblings = [
      // Federation dual sail left
      { x: -19.5, z: -40, w: 9.5, h: 64, d: 8.2, m: sibMat, twist: false },
      { x: -29.0, z: -48, w: 8.5, h: 52, d: 7.4, m: sibWarmMat, twist: false },
      // Evolution helix right-back
      { x: 18.0,  z: -42, w: 7.6, h: 46, d: 7.6, m: sibWarmMat, twist: true },
      // Oko & Imperia right
      { x: 28.5,  z: -36, w: 10.2, h: 56, d: 8.0, m: sibMat, twist: false },
      // Far horizon silhouettes giving huge depth behind the apartment corner window!
      { x: -42.0, z: -60, w: 11.0, h: 40, d: 9.0, m: sibMat, twist: false },
      { x: -11.0, z: -64, w: 10.0, h: 36, d: 8.5, m: sibWarmMat, twist: false },
      { x: 12.0,  z: -62, w: 9.0,  h: 39, d: 8.0, m: sibMat, twist: false },
      { x: 40.0,  z: -56, w: 12.0, h: 44, d: 9.0, m: sibWarmMat, twist: false },
      // Left-side skyline seen straight out the panoramic living room windows!
      { x: -34.0, z: -18, w: 8.0,  h: 36, d: 7.5, m: sibMat, twist: false },
      { x: -38.0, z: -32, w: 9.5,  h: 48, d: 8.2, m: sibWarmMat, twist: false }
    ];

    const sibGroup = new THREE.Group();
    siblings.forEach(s => {
      if (s.twist) {
        const tg = new THREE.Group();
        tg.position.set(s.x, -14, s.z);
        for (let i = 0; i < 12; i++) {
          const seg = addMesh(tg, makeRoundedBox(s.w, 3.8, s.d, 0.22, 1), s.m, 0, i * 3.7 + 2, 0, false, false);
          seg.rotation.y = i * 0.14;
        }
        sibGroup.add(tg);
      } else {
        const b = addMesh(sibGroup, makeRoundedBox(s.w, s.h, s.d, 0.35, 1), s.m, s.x, -14 + s.h * 0.5, s.z, false, false);
        addMesh(sibGroup, makeRoundedBox(s.w + 0.3, 0.65, s.d + 0.3, 0.12, 1), sibTrim, s.x, -14 + s.h, s.z, false, false);
        b.castShadow = false;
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
    const potMat = new THREE.MeshStandardMaterial({ color: 0xe8ddd0, roughness: 0.72 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x5d4a3d, roughness: 0.95 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7b583f, roughness: 0.85 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x6f8c62, roughness: 0.76 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x56744c, roughness: 0.80 });
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.18, 0.44, 16), potMat, 0, 0.22, 0);
    addMesh(g, new THREE.CylinderGeometry(0.21, 0.21, 0.04, 14), soilMat, 0, 0.43, 0, false, true);
    addMesh(g, new THREE.CylinderGeometry(0.032, 0.048, 0.92, 10), trunkMat, 0, 0.88, 0);
    [[0, 1.48, 0, 0.30, leafMat1], [0.16, 1.32, 0.12, 0.22, leafMat2], [-0.17, 1.36, -0.09, 0.24, leafMat1], [0.06, 1.66, -0.11, 0.20, leafMat2], [-0.10, 1.56, 0.14, 0.18, leafMat1]].forEach(([px, py, pz, r, m]) => {
      addMesh(g, new THREE.IcosahedronGeometry(r, 1), m, px, py, pz);
    });
    parent.add(g);
    return g;
  }

  function buildBuilderFigure(x, z, rotY, suitColor, hatColor) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const suit = new THREE.MeshStandardMaterial({ color: suitColor, roughness: 0.65 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xf1c7a7, roughness: 0.72 });
    const hat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.32, metalness: 0.08 });
    const boot = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.75 });
    const vest = new THREE.MeshStandardMaterial({ color: 0xe6844b, roughness: 0.55 });
    // Legs
    addMesh(g, new THREE.CapsuleGeometry(0.085, 0.50, 4, 10), suit, -0.11, 0.38, 0);
    addMesh(g, new THREE.CapsuleGeometry(0.085, 0.50, 4, 10), suit, 0.11, 0.38, 0);
    addMesh(g, makeRoundedBox(0.14, 0.10, 0.24, 0.03, 1), boot, -0.11, 0.05, 0.04);
    addMesh(g, makeRoundedBox(0.14, 0.10, 0.24, 0.03, 1), boot, 0.11, 0.05, 0.04);
    // Torso + safety vest accent
    addMesh(g, makeRoundedBox(0.38, 0.56, 0.24, 0.09, 2), suit, 0, 0.98, 0);
    addMesh(g, makeRoundedBox(0.39, 0.38, 0.25, 0.08, 2), vest, 0, 1.00, 0);
    // Arms (raised forward measuring!)
    const armL = addMesh(g, new THREE.CapsuleGeometry(0.058, 0.38, 4, 8), suit, -0.24, 1.08, 0.18);
    armL.rotation.x = Math.PI * 0.36; armL.rotation.z = -0.12;
    const armR = addMesh(g, new THREE.CapsuleGeometry(0.058, 0.38, 4, 8), suit, 0.24, 1.08, 0.18);
    armR.rotation.x = Math.PI * 0.36; armR.rotation.z = 0.12;
    // Head + stylized rounded white hard hat
    addMesh(g, new THREE.SphereGeometry(0.155, 16, 14), skin, 0, 1.44, 0);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hat);
    dome.position.set(0, 1.48, 0);
    dome.castShadow = true;
    g.add(dome);
    addMesh(g, new THREE.CylinderGeometry(0.19, 0.20, 0.03, 16), hat, 0, 1.47, 0.03);
    return g;
  }

  function buildApartmentDollhouse(scene, tex) {
    const apt = new THREE.Group();
    const W = 11.2, D = 8.2, H = 2.68, WT = 0.22;

    // Materials (some dynamically lerped during construction -> finished transformation!)
    const floorMat = new THREE.MeshStandardMaterial({
      map: tex.concrete, color: 0xc8c4bd, roughness: 0.78, metalness: 0.04
    });
    const bathFloorMat = new THREE.MeshStandardMaterial({
      map: tex.concrete, color: 0xd0ccc5, roughness: 0.70, metalness: 0.05
    });
    const wallMainMat = new THREE.MeshStandardMaterial({
      color: 0xd6d1ca, roughness: 0.86, metalness: 0.0
    });
    const slabEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xf4eee6, roughness: 0.72, metalness: 0.02
    });
    const accentWoodMat = new THREE.MeshStandardMaterial({
      color: 0x8f6241, roughness: 0.56, metalness: 0.04
    });
    const cabUpperMat = new THREE.MeshStandardMaterial({
      color: 0xf1ebe2, roughness: 0.44, metalness: 0.04
    });
    const cabLowerMat = new THREE.MeshStandardMaterial({
      color: 0xc29268, roughness: 0.48, metalness: 0.04
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      map: tex.marble, color: 0xfbf8f3, roughness: 0.22, metalness: 0.05
    });
    const oakLightMat = new THREE.MeshStandardMaterial({
      color: 0xc89a6e, roughness: 0.52, metalness: 0.02
    });
    const boucleMat = new THREE.MeshStandardMaterial({
      color: 0xede5da, roughness: 0.90, metalness: 0.0
    });
    const taupeMat = new THREE.MeshStandardMaterial({
      color: 0xbfa996, roughness: 0.84, metalness: 0.0
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd6aa62, metalness: 0.82, roughness: 0.26
    });
    const frameDarkMat = new THREE.MeshStandardMaterial({
      color: 0x2c2b30, metalness: 0.45, roughness: 0.36
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xffe4d6, transparent: true, opacity: 0.18, roughness: 0.08, metalness: 0.2
    });
    const ledGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff0d0, emissive: 0xffba63, emissiveIntensity: 0.0, roughness: 0.2
    });
    const darkScreenMat = new THREE.MeshStandardMaterial({
      color: 0x1d2028, roughness: 0.18, metalness: 0.4
    });
    const ceramicMat = new THREE.MeshStandardMaterial({
      color: 0xf9f6f1, roughness: 0.20, metalness: 0.05
    });

    // Floating beveled architectural slab base
    addMesh(apt, makeRoundedBox(W + 1.0, 0.56, D + 1.0, 0.10, 2), slabEdgeMat, 0, -0.28, 0, false, true);
    // Main floor plate (switches smoothly concrete -> oak!)
    const mainFloor = addMesh(apt, new THREE.BoxGeometry(W, 0.06, D), floorMat, 0, 0.0, 0, false, true);
    const bathFloor = addMesh(apt, new THREE.BoxGeometry(3.2, 0.066, 3.3), bathFloorMat, 4.0, 0.004, -2.45, false, true);

    // Outer architectural cutaway walls (back -Z, right +X, half front lip; open panoramic left/front -X & +Z viewing angles!)
    addMesh(apt, makeRoundedBox(W, H, WT, 0.03, 2), wallMainMat, 0, H * 0.5, -D * 0.5, true, true);
    addMesh(apt, makeRoundedBox(WT, H, D * 0.52, 0.03, 2), wallMainMat, W * 0.5, H * 0.5, -D * 0.24, true, true);
    // Short clean accent stub wall on front-right framing kitchen
    addMesh(apt, makeRoundedBox(4.0, H * 0.45, WT, 0.03, 1), wallMainMat, 3.6, H * 0.225, D * 0.5, true, true);
    // Internal partition walls with clean doorways (no ceiling!)
    // Dividing living (left) from kitchen (center-right) & bedroom (back-left)
    addMesh(apt, makeRoundedBox(WT, H, 3.4, 0.03, 1), wallMainMat, -0.5, H * 0.5, -2.4, true, true);
    addMesh(apt, makeRoundedBox(3.5, H, WT, 0.03, 1), wallMainMat, -2.35, H * 0.5, -0.75, true, true);
    // Bathroom partition
    addMesh(apt, makeRoundedBox(WT, H, 3.4, 0.03, 1), wallMainMat, 2.38, H * 0.5, -2.4, true, true);
    addMesh(apt, makeRoundedBox(1.85, H, WT, 0.03, 1), wallMainMat, 4.68, H * 0.5, -0.75, true, true);

    // Sleek matte-dark panoramic corner glass wall on LEFT (-X) & front-left lip overlooking sunset Moscow-City!
    const winGroup = new THREE.Group();
    const wx = -W * 0.5;
    addMesh(winGroup, new THREE.BoxGeometry(0.08, 0.10, D), frameDarkMat, wx, 0.05, 0, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(0.08, 0.10, D), frameDarkMat, wx, H - 0.05, 0, false, false);
    [-4.05, -2.0, 0.0, 2.0, 4.05].forEach(pz => {
      addMesh(winGroup, new THREE.BoxGeometry(0.08, H, 0.09), frameDarkMat, wx, H * 0.5, pz, false, false);
    });
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.1, H - 0.15), glassMat);
    gp.rotation.y = Math.PI * 0.5;
    gp.position.set(wx, H * 0.5, 0);
    winGroup.add(gp);
    // Front panoramic corner return (short half window on front-left)
    addMesh(winGroup, new THREE.BoxGeometry(3.4, 0.09, 0.08), frameDarkMat, -W * 0.5 + 1.7, 0.05, D * 0.5, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(3.4, 0.09, 0.08), frameDarkMat, -W * 0.5 + 1.7, H - 0.05, D * 0.5, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(0.09, H, 0.08), frameDarkMat, -W * 0.5 + 3.4, H * 0.5, D * 0.5, false, false);
    apt.add(winGroup);

    // ===== STAGE 4A: CONSTRUCTION GROUP (visible during 0.55–0.65, shrinks out cleanly!) =====
    const buildGroup = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xc2c6cc, metalness: 0.72, roughness: 0.28 });
    const toolMat = new THREE.MeshStandardMaterial({ color: 0x3b3e46, roughness: 0.55 });
    const woodStackMat = new THREE.MeshStandardMaterial({ color: 0xc59a6e, roughness: 0.85 });
    const laserMat = new THREE.MeshBasicMaterial({ color: 0xff4233 });

    // Two animated stylized Pixar-archviz builders
    const builder1 = buildBuilderFigure(0.55, 0.65, -0.55, 0x383d48, 0xf8f6f2);
    const builder2 = buildBuilderFigure(-2.25, 1.35, -2.55, 0x454a56, 0xf8f6f2);
    buildGroup.add(builder1, builder2);

    // Folding aluminum stepladder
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

    // Sleek tripod + glowing red laser level beam sweeping across the back wall!
    const tripod = new THREE.Group();
    tripod.position.set(1.2, 0, 2.3);
    for (let i = 0; i < 3; i++) {
      const leg = addMesh(tripod, new THREE.CylinderGeometry(0.016, 0.016, 1.28, 6), toolMat, Math.sin(i * 2.094) * 0.24, 0.62, Math.cos(i * 2.094) * 0.24);
      leg.rotation.z = -Math.sin(i * 2.094) * 0.34;
      leg.rotation.x = Math.cos(i * 2.094) * 0.34;
    }
    addMesh(tripod, makeRoundedBox(0.18, 0.20, 0.18, 0.04, 1), toolMat, 0, 1.28, 0);
    const laserEmitter = addMesh(tripod, new THREE.SphereGeometry(0.038, 10, 10), laserMat, 0, 1.30, -0.09, false, false);
    const laserBeam = addMesh(tripod, new THREE.BoxGeometry(5.6, 0.025, 0.025), laserMat, 1.2, 1.30, -3.05, false, false);
    laserBeam.castShadow = false;
    buildGroup.add(tripod);

    // Tool case + neat stacked timber planks
    addMesh(buildGroup, makeRoundedBox(0.62, 0.28, 0.42, 0.04, 1), toolMat, -1.65, 0.14, 2.5);
    addMesh(buildGroup, makeRoundedBox(1.55, 0.10, 0.50, 0.015, 1), woodStackMat, 4.1, 0.05, 0.2);
    addMesh(buildGroup, makeRoundedBox(1.45, 0.09, 0.42, 0.015, 1), woodStackMat, 4.12, 0.145, 0.22);

    apt.add(buildGroup);

    // ===== STAGE 4B: FINISHED FURNITURE & DECOR (staggered Pixar spring growth!) =====
    const growItems = [];
    function makeGrow(x = 0, z = 0, delay = 0.0, dur = 0.30) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.userData = { delay, dur };
      apt.add(g);
      growItems.push(g);
      return g;
    }

    // 1. Living Room — Woven rug + Curved cream boucle sofa + Travertine coffee table + Armchair + Olive tree
    const gRug = makeGrow(-2.85, 1.35, 0.00, 0.28);
    addMesh(gRug, makeRoundedBox(3.6, 0.03, 2.5, 0.012, 1), new THREE.MeshStandardMaterial({ map: tex.rug, roughness: 0.96 }), 0, 0.045, 0, false, true);

    const gSofa = makeGrow(-3.65, 1.65, 0.06, 0.32);
    addMesh(gSofa, makeRoundedBox(1.05, 0.36, 2.55, 0.12, 2), boucleMat, 0, 0.22, 0);
    addMesh(gSofa, makeRoundedBox(0.30, 0.72, 2.55, 0.12, 2), boucleMat, -0.42, 0.44, 0);
    addMesh(gSofa, makeRoundedBox(0.95, 0.56, 0.28, 0.10, 2), boucleMat, 0, 0.36, 1.24);
    addMesh(gSofa, makeRoundedBox(0.95, 0.56, 0.28, 0.10, 2), boucleMat, 0, 0.36, -1.24);
    // Warm terracotta & taupe throw pillows
    const pTerr = new THREE.MeshStandardMaterial({ color: 0xd97d54, roughness: 0.88 });
    const p1 = addMesh(gSofa, makeRoundedBox(0.16, 0.34, 0.34, 0.07, 2), pTerr, -0.18, 0.54, 0.78);
    p1.rotation.z = -0.22; p1.rotation.y = 0.24;
    const p2 = addMesh(gSofa, makeRoundedBox(0.16, 0.34, 0.34, 0.07, 2), taupeMat, -0.18, 0.54, -0.74);
    p2.rotation.z = -0.22; p2.rotation.y = -0.22;

    const gCoffee = makeGrow(-2.15, 1.55, 0.11, 0.28);
    addMesh(gCoffee, makeRoundedBox(0.92, 0.09, 1.38, 0.04, 2), marbleMat, 0, 0.36, 0);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 16), taupeMat, 0, 0.17, -0.35);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 16), taupeMat, 0, 0.17, 0.35);
    // Ceramic vase + book stack
    addMesh(gCoffee, new THREE.CylinderGeometry(0.06, 0.09, 0.22, 14), ceramicMat, 0.05, 0.51, -0.22);
    addMesh(gCoffee, makeRoundedBox(0.28, 0.05, 0.36, 0.01, 1), pTerr, -0.10, 0.43, 0.26);

    const gChair = makeGrow(-2.15, 3.05, 0.15, 0.28);
    gChair.rotation.y = -2.45;
    addMesh(gChair, makeRoundedBox(0.76, 0.26, 0.72, 0.10, 2), taupeMat, 0, 0.34, 0);
    addMesh(gChair, makeRoundedBox(0.22, 0.54, 0.72, 0.09, 2), taupeMat, -0.32, 0.56, 0);
    [[-0.26, -0.24], [-0.26, 0.24], [0.26, -0.24], [0.26, 0.24]].forEach(([lx, lz]) => {
      addMesh(gChair, new THREE.CylinderGeometry(0.028, 0.022, 0.24, 10), accentWoodMat, lx, 0.12, lz);
    });

    const gTree1 = makeGrow(-4.65, -0.15, 0.18, 0.30);
    buildPottedTree(gTree1, 0, 0, 1.05);

    // Fluted walnut TV accent wall + console + sleek screen
    const gTv = makeGrow(-2.35, -0.58, 0.12, 0.32);
    for (let i = 0; i < 16; i++) {
      addMesh(gTv, makeRoundedBox(0.065, 2.38, 0.08, 0.016, 1), accentWoodMat, -1.45 + i * 0.19, 1.24, 0.02);
    }
    addMesh(gTv, makeRoundedBox(2.25, 0.36, 0.42, 0.04, 2), cabUpperMat, 0, 0.46, 0.24);
    addMesh(gTv, makeRoundedBox(1.62, 0.96, 0.05, 0.03, 1), darkScreenMat, 0, 1.44, 0.09);

    // 2. Kitchen Cabinetry + Backsplash LED + Calacatta Waterfall Island + Bar Stools (STAR!)
    const gKitBack = makeGrow(2.55, -0.25, 0.08, 0.32);
    // Warm marble backsplash behind counter
    addMesh(gKitBack, makeRoundedBox(3.6, 2.55, 0.08, 0.02, 1), marbleMat, 0, 1.28, -0.34, false, true);
    // Left tall integrated fridge column + Right oven tall tower
    addMesh(gKitBack, makeRoundedBox(0.76, 2.48, 0.66, 0.035, 2), cabUpperMat, -1.42, 1.26, 0.0);
    addMesh(gKitBack, makeRoundedBox(0.74, 2.48, 0.66, 0.035, 2), cabUpperMat, 1.42, 1.26, 0.0);
    addMesh(gKitBack, makeRoundedBox(0.58, 0.56, 0.05, 0.02, 1), darkScreenMat, 1.42, 1.22, 0.33); // Built-in oven
    addMesh(gKitBack, makeRoundedBox(0.58, 0.34, 0.05, 0.02, 1), darkScreenMat, 1.42, 1.72, 0.33); // Microwave
    // Lower drawers (warm oak/terracotta) + marble counter
    for (let i = 0; i < 3; i++) {
      addMesh(gKitBack, makeRoundedBox(0.68, 0.86, 0.64, 0.03, 2), cabLowerMat, -0.70 + i * 0.70, 0.45, 0.0);
    }
    addMesh(gKitBack, makeRoundedBox(2.14, 0.06, 0.68, 0.015, 2), marbleMat, 0, 0.90, 0.02);
    // Upper matte cream cabinets + glowing warm LED strip underneath!
    for (let i = 0; i < 3; i++) {
      addMesh(gKitBack, makeRoundedBox(0.68, 0.88, 0.40, 0.03, 2), cabUpperMat, -0.70 + i * 0.70, 1.98, -0.10);
    }
    const ledBack = addMesh(gKitBack, new THREE.BoxGeometry(2.06, 0.03, 0.04), ledGlowMat, 0, 1.53, -0.22, false, false);
    ledBack.castShadow = false;
    // Cooktop glass
    addMesh(gKitBack, makeRoundedBox(0.64, 0.02, 0.46, 0.01, 1), darkScreenMat, 0, 0.935, 0.02);

    // Calacatta Marble Waterfall Island!
    const gIsland = makeGrow(2.35, 1.48, 0.14, 0.34);
    addMesh(gIsland, makeRoundedBox(2.32, 0.88, 0.92, 0.04, 2), cabLowerMat, 0, 0.46, 0.04);
    // Thick beveled marble waterfall slab + sides
    addMesh(gIsland, makeRoundedBox(2.48, 0.09, 1.04, 0.03, 2), marbleMat, 0, 0.92, 0);
    addMesh(gIsland, makeRoundedBox(0.09, 0.92, 1.04, 0.025, 2), marbleMat, -1.20, 0.46, 0);
    addMesh(gIsland, makeRoundedBox(0.09, 0.92, 1.04, 0.025, 2), marbleMat, 1.20, 0.46, 0);
    // Minimalist brushed brass sink faucet
    addMesh(gIsland, makeRoundedBox(0.56, 0.03, 0.42, 0.01, 1), darkScreenMat, -0.42, 0.96, -0.06);
    const fPost = addMesh(gIsland, new THREE.CylinderGeometry(0.02, 0.022, 0.32, 10), brassMat, -0.42, 1.12, -0.32);
    const fArc = addMesh(gIsland, new THREE.TorusGeometry(0.11, 0.018, 8, 16, Math.PI), brassMat, -0.42, 1.27, -0.21);
    fArc.rotation.y = Math.PI * 0.5;
    // Warm amber LED under-island toe-kick strip
    const ledIsl = addMesh(gIsland, new THREE.BoxGeometry(2.26, 0.04, 0.05), ledGlowMat, 0, 0.06, 0.50, false, false);
    ledIsl.castShadow = false;
    // 3 sleek cream bar stools
    [-0.72, 0.0, 0.72].forEach(sx => {
      addMesh(gIsland, new THREE.CylinderGeometry(0.20, 0.19, 0.09, 16), boucleMat, sx, 0.68, 0.76);
      addMesh(gIsland, makeRoundedBox(0.38, 0.22, 0.09, 0.04, 2), boucleMat, sx, 0.80, 0.92);
      addMesh(gIsland, new THREE.CylinderGeometry(0.022, 0.025, 0.66, 10), frameDarkMat, sx, 0.33, 0.76);
      addMesh(gIsland, new THREE.CylinderGeometry(0.18, 0.18, 0.025, 16), brassMat, sx, 0.02, 0.76);
    });

    // Brass Halo Ring Chandelier suspended softly above island!
    const gHalo = makeGrow(2.35, 1.48, 0.24, 0.32);
    const halo = addMesh(gHalo, new THREE.TorusGeometry(0.76, 0.032, 12, 48), brassMat, 0, 2.22, 0, false, false);
    halo.rotation.x = Math.PI * 0.5;
    const haloGlow = addMesh(gHalo, new THREE.TorusGeometry(0.76, 0.018, 8, 48), ledGlowMat, 0, 2.19, 0, false, false);
    haloGlow.rotation.x = Math.PI * 0.5;
    addMesh(gHalo, new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6), brassMat, -0.52, 2.50, 0, false, false);
    addMesh(gHalo, new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6), brassMat, 0.52, 2.50, 0, false, false);

    // 3. Dining Area (light honey-oak table + 4 curved chairs + stoneware vase)
    const gDining = makeGrow(3.65, 3.05, 0.20, 0.30);
    addMesh(gDining, makeRoundedBox(1.92, 0.08, 0.98, 0.04, 2), oakLightMat, 0, 0.76, 0);
    addMesh(gDining, makeRoundedBox(0.16, 0.72, 0.62, 0.04, 2), oakLightMat, -0.62, 0.36, 0);
    addMesh(gDining, makeRoundedBox(0.16, 0.72, 0.62, 0.04, 2), oakLightMat, 0.62, 0.36, 0);
    addMesh(gDining, new THREE.CylinderGeometry(0.08, 0.11, 0.28, 14), ceramicMat, 0, 0.94, 0);
    [[-0.46, -0.66, 0], [0.46, -0.66, 0], [-0.46, 0.66, Math.PI], [0.46, 0.66, Math.PI]].forEach(([cx, cz, ry]) => {
      const ch = new THREE.Group(); ch.position.set(cx, 0, cz); ch.rotation.y = ry;
      addMesh(ch, makeRoundedBox(0.46, 0.07, 0.44, 0.03, 1), boucleMat, 0, 0.45, 0);
      addMesh(ch, makeRoundedBox(0.46, 0.34, 0.07, 0.03, 1), oakLightMat, 0, 0.66, -0.19);
      [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].forEach(([lx, lz]) => {
        addMesh(ch, new THREE.CylinderGeometry(0.02, 0.018, 0.44, 8), accentWoodMat, lx, 0.22, lz);
      });
      gDining.add(ch);
    });

    // 4. Hallway terracotta artwork & warm spotlight accent
    const gArt = makeGrow(0.92, -3.96, 0.24, 0.28);
    addMesh(gArt, makeRoundedBox(1.22, 1.56, 0.05, 0.02, 1), frameDarkMat, 0, 1.48, 0);
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.10, 1.44), new THREE.MeshStandardMaterial({ map: tex.art, roughness: 0.72 }));
    artMesh.position.set(0, 1.48, 0.03);
    gArt.add(artMesh);
    const gTree2 = makeGrow(0.32, -3.55, 0.28, 0.26);
    buildPottedTree(gTree2, 0, 0, 0.78);

    // 5. Master Bedroom (back-left)
    const gBed = makeGrow(-3.25, -2.55, 0.22, 0.32);
    addMesh(gBed, makeRoundedBox(1.92, 0.30, 2.18, 0.08, 2), taupeMat, 0, 0.22, 0);
    addMesh(gBed, makeRoundedBox(2.08, 1.18, 0.18, 0.08, 2), taupeMat, 0, 0.65, -1.08);
    addMesh(gBed, makeRoundedBox(1.78, 0.28, 1.98, 0.09, 2), boucleMat, 0, 0.46, 0.02);
    addMesh(gBed, makeRoundedBox(0.76, 0.18, 0.46, 0.07, 2), pTerr, -0.44, 0.66, -0.68);
    addMesh(gBed, makeRoundedBox(0.76, 0.18, 0.46, 0.07, 2), ceramicMat, 0.44, 0.66, -0.68);
    // Twin nightstands + glowing warm table lamps
    [-1.32, 1.32].forEach(nx => {
      addMesh(gBed, makeRoundedBox(0.50, 0.42, 0.46, 0.04, 2), accentWoodMat, nx, 0.24, -0.82);
      addMesh(gBed, new THREE.CylinderGeometry(0.06, 0.08, 0.20, 12), brassMat, nx, 0.55, -0.82);
      addMesh(gBed, new THREE.SphereGeometry(0.11, 14, 12), ledGlowMat, nx, 0.69, -0.82, false, false);
    });

    // 6. Spa Bathroom (back-right)
    const gBath = makeGrow(4.0, -2.5, 0.26, 0.30);
    // Freestanding rounded soaking tub + brass filler
    addMesh(gBath, makeRoundedBox(0.84, 0.62, 1.66, 0.28, 3), ceramicMat, 0.62, 0.34, -0.42);
    addMesh(gBath, makeRoundedBox(0.64, 0.20, 1.44, 0.20, 2), new THREE.MeshStandardMaterial({ color: 0xdfe7ed, roughness: 0.16 }), 0.62, 0.56, -0.42, false, false);
    addMesh(gBath, new THREE.CylinderGeometry(0.025, 0.03, 0.86, 10), brassMat, 0.62, 0.43, -1.32);
    // Floating double marble vanity + glowing backlit mirror
    addMesh(gBath, makeRoundedBox(0.52, 0.46, 1.42, 0.04, 2), accentWoodMat, -1.28, 0.64, -0.32);
    addMesh(gBath, makeRoundedBox(0.56, 0.06, 1.48, 0.02, 2), marbleMat, -1.28, 0.89, -0.32);
    addMesh(gBath, new THREE.CylinderGeometry(0.16, 0.14, 0.10, 16), ceramicMat, -1.26, 0.96, -0.68);
    addMesh(gBath, new THREE.CylinderGeometry(0.16, 0.14, 0.10, 16), ceramicMat, -1.26, 0.96, 0.04);
    const mirGlow = addMesh(gBath, makeRoundedBox(0.04, 0.94, 1.24, 0.02, 1), ledGlowMat, -1.52, 1.56, -0.32, false, false);
    mirGlow.castShadow = false;
    addMesh(gBath, makeRoundedBox(0.05, 0.82, 1.12, 0.02, 1), new THREE.MeshStandardMaterial({ color: 0xcfe0ec, metalness: 0.72, roughness: 0.12 }), -1.50, 1.56, -0.32, false, false);

    // Renovation glowing scan bar sweeping smoothly across the apartment floorplate (0.59–0.74!)
    const scanWaveMat = new THREE.MeshBasicMaterial({
      color: 0xffd088, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const scanWave = new THREE.Mesh(new THREE.PlaneGeometry(0.28, D + 1.4), scanWaveMat);
    scanWave.rotation.y = Math.PI * 0.5;
    scanWave.position.set(-W * 0.55, 1.38, 0);
    apt.add(scanWave);
    const scanFloorMat = new THREE.MeshBasicMaterial({
      color: 0xffbe68, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const scanFloor = new THREE.Mesh(new THREE.PlaneGeometry(0.65, D + 1.2), scanFloorMat);
    scanFloor.rotation.x = -Math.PI * 0.5;
    scanFloor.position.set(-W * 0.55, 0.055, 0);
    apt.add(scanFloor);

    // 3 carefully budgeted warm interior PointLights (off during bare concrete, bloom warmly as transformation completes!)
    const kitLight = new THREE.PointLight(0xffcb84, 0, 11, 1.6);
    kitLight.position.set(2.35, 2.25, 1.2);
    apt.add(kitLight);
    const livLight = new THREE.PointLight(0xffbe74, 0, 10, 1.6);
    livLight.position.set(-2.6, 2.30, 1.3);
    apt.add(livLight);
    const backLight = new THREE.PointLight(0xffd6a0, 0, 9, 1.6);
    backLight.position.set(0.8, 2.25, -2.5);
    apt.add(backLight);

    scene.add(apt);

    return {
      apt, buildGroup, builder1, builder2, laserBeam, laserEmitter,
      growItems, scanWave, scanWaveMat, scanFloor, scanFloorMat,
      mats: { floorMat, bathFloorMat, wallMainMat, cabLowerMat, boucleMat, ledGlowMat },
      lights: { kitLight, livLight, backLight },
      mainFloor, bathFloor, tex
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

    const aFloorOff = a.trackFloor ? (activeFloorWorldY - 14.0) : 0;
    const bFloorOff = b.trackFloor ? (activeFloorWorldY - 14.0) : 0;

    return {
      pos: [
        lerp(a.pos[0], b.pos[0], lt),
        lerp(a.pos[1] + aFloorOff, b.pos[1] + bFloorOff, lt),
        lerp(a.pos[2], b.pos[2], lt)
      ],
      tgt: [
        lerp(a.tgt[0], b.tgt[0], lt),
        lerp(a.tgt[1] + aFloorOff, b.tgt[1] + bFloorOff, lt),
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
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      console.warn('Hero Three.js WebGL unavailable:', err);
      return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xeab5a0, 0.0082);

    const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.15, 220);

    const tex = buildTextures();

    // Stylized warm sunset sky dome
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(155, 28, 18),
      new THREE.MeshBasicMaterial({ map: tex.sky, side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);

    // Baked-style soft architectural lighting (Blender Cycles warmth!)
    const hemi = new THREE.HemisphereLight(0xffd7c2, 0x6f5b72, 0.92);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffcf99, 1.38);
    sun.position.set(-14, 20, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 56;
    const sc = 9.5;
    sun.shadow.camera.left = -sc; sun.shadow.camera.right = sc;
    sun.shadow.camera.top = sc; sun.shadow.camera.bottom = -sc;
    sun.shadow.bias = -0.0005;
    sun.shadow.radius = 2.8;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0x9fb5e6, 0.48);
    fill.position.set(16, 12, -10);
    scene.add(fill);

    const clouds = buildStylizedClouds(scene);
    const city = buildCityAndMercuryTower(scene, tex);
    const apt = buildApartmentDollhouse(scene, tex);

    // Reusable color helpers for smooth material lerps
    const cConcrete = new THREE.Color(0xc8c4bd);
    const cOakFloor = new THREE.Color(0xdcc2a6);
    const cBathCon  = new THREE.Color(0xd0ccc5);
    const cBathTile = new THREE.Color(0xf2ece2);
    const cWallRaw  = new THREE.Color(0xd0cbc4);
    const cWallFin  = new THREE.Color(0xf4eee6);
    const cCurCab   = new THREE.Color(0xc29268);
    const cTgtCab   = new THREE.Color(0xc29268);
    const cCurSofa  = new THREE.Color(0xede5da);
    const cTgtSofa  = new THREE.Color(0xede5da);

    let activeTierId = opts.initialTier || 'city';
    let hoveredTierId = null;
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

    const camPos = new THREE.Vector3();
    const camTgt = new THREE.Vector3();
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

    // Subtle pointer parallax + raycast hover/click directly on the 3D Mercury Tower floor bands!
    function onPointerMove(e) {
      mouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      mouseY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerNDC.set(mouseX, -mouseY);

      if (progress > 0.22 && progress < 0.56) {
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(city.rayTargets, false);
        const nextHover = hits.length ? hits[0].object.userData.tierId : null;
        if (nextHover !== hoveredTierId) {
          hoveredTierId = nextHover;
          canvas.style.cursor = hoveredTierId ? 'pointer' : 'default';
          if (opts.onFloorHover) opts.onFloorHover(hoveredTierId);
        }
      } else if (hoveredTierId) {
        hoveredTierId = null;
        canvas.style.cursor = 'default';
        if (opts.onFloorHover) opts.onFloorHover(null);
      }
    }

    function onClick(e) {
      if (progress <= 0.22 || progress >= 0.56) return;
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
      const tier = getTierObj(hoveredTierId || activeTierId);

      // 1. Visibility handoff between exterior Mercury Tower hero & cutaway apartment origin
      const towerVisible = p < 0.60;
      city.heroGroup.visible = towerVisible;
      apt.apt.visible = p > 0.51;

      // Subtle skyline atmospheric scale/fog transition
      const interiorAmt = smooth((p - 0.54) / 0.14);
      scene.fog.density = lerp(0.0085, 0.0048, interiorAmt);

      // Clouds gently bob and fade gracefully when camera is inside the apartment
      clouds.group.visible = p < 0.66;
      const cloudFade = 1.0 - smooth((p - 0.42) / 0.18);
      clouds.clouds.forEach(cl => {
        const ud = cl.userData;
        cl.position.y = ud.baseY + Math.sin(elapsed * ud.speed + ud.phase) * 0.45;
        cl.position.x = ud.baseX + Math.sin(elapsed * ud.speed * 0.4 + ud.phase) * 0.85;
        cl.scale.setScalar(Math.max(0.001, lerp(1, 0.01, 1 - cloudFade)));
      });

      // 2. Mercury Tower interactive glowing floor band
      const focusFloorAmt = smooth((p - 0.24) / 0.14) * (1.0 - smooth((p - 0.54) / 0.06));
      let litWorldY = tier.y;
      FLOOR_TIERS.forEach(ft => {
        const fb = city.floorBands[ft.id];
        const isSel = ft.id === activeTierId;
        const isHov = ft.id === hoveredTierId;
        const pulse = 0.88 + 0.12 * Math.sin(elapsed * 2.8);
        const tgt = ((isSel ? 1.0 : 0.0) + (isHov ? 0.55 : 0.0)) * Math.max(0.28, focusFloorAmt) * pulse;
        fb.cur += (clamp(tgt, 0, 1.35) - fb.cur) * Math.min(1, dt * 8);
        fb.glowMat.emissiveIntensity = fb.cur * 1.65;
        fb.glowMat.opacity = Math.min(0.68, fb.cur * 0.54);
        fb.spMat.opacity = Math.min(0.75, fb.cur * 0.62);
        fb.rimMat.opacity = Math.min(0.95, fb.cur * 0.82);
        if (isSel) litWorldY = ft.y;
      });
      city.floorLight.position.y += ((litWorldY - city.heroGroup.position.y) - city.floorLight.position.y) * Math.min(1, dt * 7);
      city.floorLight.intensity = focusFloorAmt * 2.6;

      // 3. Construction -> Finished Transformation inside Cutaway Dollhouse (0.55–0.75!)
      const rawBuild = repairMode === 'refresh' ? 0.35 : 1.0;
      const transP = clamp((p - 0.58) / 0.15, 0, 1);
      const transSmooth = smooth(transP);

      // Builders & construction props gently animate then tuck down neatly as renovation wave passes
      const buildScale = rawBuild > 0 ? Math.max(0, 1.0 - easeInQuad(clamp((transP - 0.04) / 0.28, 0, 1))) : 0;
      apt.buildGroup.visible = buildScale > 0.02 && p < 0.74;
      if (apt.buildGroup.visible) {
        apt.buildGroup.scale.setScalar(buildScale);
        apt.builder1.position.y = Math.abs(Math.sin(elapsed * 2.4)) * 0.03;
        apt.builder2.position.y = Math.abs(Math.sin(elapsed * 2.1 + 1.2)) * 0.025;
        apt.laserBeam.scale.y = 0.85 + Math.sin(elapsed * 6.0) * 0.25;
      }

      // Glowing golden scan wave sweeping across apartment (-X -> +X)!
      const waveEnv = Math.sin(clamp(transP, 0, 1) * Math.PI);
      const wx = lerp(-5.8, 5.8, transSmooth);
      apt.scanWave.position.x = wx;
      apt.scanFloor.position.x = wx;
      apt.scanWaveMat.opacity = waveEnv * 0.42;
      apt.scanFloorMat.opacity = waveEnv * 0.52;

      // Smooth material morph: concrete -> oak parquet / travertine bathroom / warm cream walls!
      if (transSmooth >= 0.24 && !swappedToOak) {
        apt.mats.floorMat.map = apt.tex.oak;
        apt.mats.floorMat.roughness = 0.52;
        apt.mats.floorMat.needsUpdate = true;
        swappedToOak = true;
      } else if (transSmooth < 0.22 && swappedToOak) {
        apt.mats.floorMat.map = apt.tex.concrete;
        apt.mats.floorMat.roughness = 0.78;
        apt.mats.floorMat.needsUpdate = true;
        swappedToOak = false;
      }
      if (transSmooth >= 0.46 && !swappedToMarble) {
        apt.mats.bathFloorMat.map = apt.tex.marble;
        apt.mats.bathFloorMat.roughness = 0.26;
        apt.mats.bathFloorMat.needsUpdate = true;
        swappedToMarble = true;
      } else if (transSmooth < 0.44 && swappedToMarble) {
        apt.mats.bathFloorMat.map = apt.tex.concrete;
        apt.mats.bathFloorMat.roughness = 0.70;
        apt.mats.bathFloorMat.needsUpdate = true;
        swappedToMarble = false;
      }
      apt.mats.floorMat.color.copy(cConcrete).lerp(cOakFloor, smooth(clamp((transSmooth - 0.15) / 0.35, 0, 1)));
      apt.mats.bathFloorMat.color.copy(cBathCon).lerp(cBathTile, smooth(clamp((transSmooth - 0.35) / 0.30, 0, 1)));
      apt.mats.wallMainMat.color.copy(cWallRaw).lerp(cWallFin, transSmooth);

      // Smooth tier color lerp on cabinets & sofa
      cCurCab.lerp(cTgtCab, Math.min(1, dt * 8));
      cCurSofa.lerp(cTgtSofa, Math.min(1, dt * 8));
      apt.mats.cabLowerMat.color.copy(cCurCab);
      apt.mats.boucleMat.color.copy(cCurSofa);

      // Staggered Pixar spring growth on every finished furniture/decor group!
      apt.growItems.forEach(g => {
        const lt = clamp((transP - g.userData.delay) / g.userData.dur, 0, 1);
        if (lt <= 0.005) {
          g.visible = false;
        } else {
          g.visible = true;
          const sc = Math.max(0.001, easeOutBack(lt));
          g.scale.set(sc, Math.min(1.12, sc), sc);
        }
      });

      // Warm interior glow ramps smoothly once renovation arrives
      const warmAmt = smooth(clamp((transP - 0.35) / 0.45, 0, 1));
      apt.mats.ledGlowMat.emissiveIntensity = warmAmt * 1.45;
      apt.lights.kitLight.intensity = warmAmt * 1.65;
      apt.lights.livLight.intensity = warmAmt * 1.35;
      apt.lights.backLight.intensity = warmAmt * 1.15;

      // 4. Camera choreography + gentle pointer parallax
      smMouseX += (mouseX - smMouseX) * Math.min(1, dt * 4);
      smMouseY += (mouseY - smMouseY) * Math.min(1, dt * 4);
      const pxScale = (p > 0.74 && p < 0.96) ? 0.14 : 0.42;

      const s = sampleCam(p, tier.y);
      camPos.set(s.pos[0] + smMouseX * pxScale, s.pos[1] - smMouseY * pxScale * 0.6, s.pos[2]);
      camTgt.set(s.tgt[0], s.tgt[1], s.tgt[2]);
      camera.position.copy(camPos);
      camera.lookAt(camTgt);
      if (Math.abs(camera.fov - s.fov) > 0.02) {
        camera.fov = s.fov;
        camera.updateProjectionMatrix();
      }
      skyDome.position.copy(camera.position);

      // 5. Project 3D hotspot anchors into viewport screen coords during Walkthrough (0.75–0.95)!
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
              // Keep clear of the bottom-left caption box!
              if (sx < 390 && sy > vh - 275) {
                sy = vh - 285;
              }
              onScreen = true;
            }
          }
          return { id: h.id, title: h.title, desc: h.desc, x: sx, y: sy, flipLeft: sx > vw - 255, visible: onScreen };
        });
        opts.onHotspots(projected);
      }

      // 6. Stage callback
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
          targetProgress += dt / 24.0;
          if (targetProgress >= 1) {
            targetProgress = 1;
            playing = false;
            if (opts.onAutoEnd) opts.onAutoEnd();
          }
        }
        progress += (targetProgress - progress) * Math.min(1, dt * (playing ? 12 : 20));
        if (Math.abs(targetProgress - progress) < 0.0005) progress = targetProgress;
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
        renderer.dispose();
      }
    };
  }

  return { create, FLOOR_TIERS, STAGES, HOTSPOTS };
})();
