/* ==========================================================================
   CINEMATIC JOURNEY ENGINE (Canvas 2D, 60 FPS, zero WebGL overhead!)
   5 плавно связанных глав:
     0: В облаках (полёт сквозь слоистые облака и солнечные лучи)
     1: Москва-Сити / Мегаполис (Эволюция, Федерация, Око, Меркурий, река, огни)
     2: Строители за работой (башенный кран, рабочие в касках, шпаклёвка, свет)
     3: Пустая бетонная комната (лазерный замер, вид на Сити, гофра, радиатор)
     4: Готовый ремонт с лазерной волной (СТАРТ / СИТИ / АТЕЛЬЕ / ПЕНТХАУС
        + живая разница «Освежение интерьера» vs «Капремонт»)
   ========================================================================== */

window.CITY_JOURNEY = (() => {
  const CHAPTERS = [
    { id: 0, label: '01 · В облаках',      title: 'Выше суеты мегаполиса', sub: 'Парим сквозь мягкие облака к будущему дому мечты.' },
    { id: 1, label: '02 · Москва-Сити',    title: 'Силуэты мегаполиса',    sub: 'Пролетаем над рекой и башнями Сити — выберите время суток!' },
    { id: 2, label: '03 · Строители',      title: 'Кипит работа на этаже', sub: 'Кран, лазерный уровень, шпаклёвка и подготовка идеальных стен.' },
    { id: 3, label: '04 · Без ремонта',    title: 'Чистый бетонный холст', sub: 'Замеряем каждую стену, розетки и вид из панорамного окна.' },
    { id: 4, label: '05 · Готовый ремонт', title: 'Включаем магию стиля',  sub: 'Переключайте СТАРТ, СИТИ, АТЕЛЬЕ и ПЕНТХАУС прямо здесь!' }
  ];

  const TIER_VISUALS = {
    start: {
      name: 'СТАРТ',
      wallA: '#f2f1ed', wallB: '#e6e4de', floorA: '#c9b8a4', floorB: '#b5a28c',
      ceil: '#f8f8f6', accent: '#111113', cab: '#f5f5f3', cabLow: '#e5e3dc',
      sofa: '#6e737b', lamp: '#fff7e8', lampType: 'flush', glow: 'rgba(255,244,218,0.35)'
    },
    city: {
      name: 'СИТИ',
      wallA: '#e8e3da', wallB: '#d6cfc4', floorA: '#9e8b76', floorB: '#86735f',
      ceil: '#f5f5f3', accent: '#e82c21', cab: '#f4f4f2', cabLow: '#23252b',
      sofa: '#2b2e36', lamp: '#ffe7b8', lampType: 'ring', glow: 'rgba(255,214,148,0.45)'
    },
    atelier: {
      name: 'АТЕЛЬЕ',
      wallA: '#dfd5c6', wallB: '#c8b9a4', floorA: '#8b6647', floorB: '#6d4d34',
      ceil: '#f1ede4', accent: '#c39a51', cab: '#d3c9ba', cabLow: '#563b28',
      sofa: '#ede8de', lamp: '#ffdca0', lampType: 'molecule', glow: 'rgba(255,204,120,0.52)'
    },
    penthouse: {
      name: 'ПЕНТХАУС',
      wallA: '#262930', wallB: '#181a20', floorA: '#3d342d', floorB: '#26201c',
      ceil: '#1f2228', accent: '#d8b46c', cab: '#1e2026', cabLow: '#111216',
      sofa: '#1f4e45', lamp: '#ffe0a3', lampType: 'double', glow: 'rgba(255,205,112,0.58)'
    }
  };

  function hash(i) {
    const n = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo = 0, hi = 1) { return Math.max(lo, Math.min(hi, v)); }

  function create(canvas, opts = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let W = 0, H = 0, dpr = 1;
    let progress = 0;        // 0..4 continuous chapter value
    let targetProgress = 0;
    let timeMode = 'sunset'; // 'dawn' | 'day' | 'sunset' | 'night'
    let activeTier = 'city';
    let repairMode = 'full'; // 'full' | 'refresh' | 'plan'
    let tierWave = 1;        // 0..1 laser wipe across room when tier/mode changes
    let autoPlay = false;
    let visible = true;
    let lastChapter = -1;
    let raf = 0;
    let startTime = performance.now();

    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '');

    // Pre-generate clouds
    const clouds = Array.from({ length: 22 }, (_, i) => ({
      x: hash(i * 3 + 1),
      y: 0.12 + hash(i * 3 + 2) * 0.78,
      sc: 0.45 + hash(i * 3 + 3) * 1.15,
      sp: 0.008 + hash(i * 5 + 7) * 0.022,
      layer: i % 3
    }));

    // Pre-generate floating golden dust / sparkles
    const motes = Array.from({ length: 42 }, (_, i) => ({
      x: hash(i * 7 + 2),
      y: hash(i * 7 + 5),
      r: 1 + hash(i * 7 + 9) * 2.5,
      sp: 0.02 + hash(i * 11 + 1) * 0.04,
      ph: hash(i * 13) * Math.PI * 2
    }));

    // Pre-generate Moscow-City inspired skyline towers
    const cityTowers = [
      { x: 0.05, w: 0.055, h: 0.34, style: 'box', hue: 0 },
      { x: 0.12, w: 0.048, h: 0.48, style: 'step', hue: 1 },
      { x: 0.19, w: 0.062, h: 0.56, style: 'mercury', hue: 2 }, // Copper-gold Mercury Tower!
      { x: 0.27, w: 0.058, h: 0.64, style: 'twist', hue: 3 },   // Evolution Tower twist!
      { x: 0.35, w: 0.068, h: 0.78, style: 'fed', hue: 4 },     // Federation twin spires!
      { x: 0.44, w: 0.044, h: 0.58, style: 'oko', hue: 1 },     // OKO angled crystal
      { x: 0.50, w: 0.054, h: 0.68, style: 'fed_r', hue: 4 },   // Federation East
      { x: 0.57, w: 0.058, h: 0.52, style: 'arch', hue: 0 },    // Eurasia / Imperia
      { x: 0.65, w: 0.048, h: 0.61, style: 'step', hue: 3 },
      { x: 0.72, w: 0.060, h: 0.47, style: 'box', hue: 1 },
      { x: 0.80, w: 0.052, h: 0.39, style: 'oko', hue: 0 },
      { x: 0.88, w: 0.062, h: 0.32, style: 'box', hue: 2 }
    ];

    function resize() {
      W = Math.max(300, canvas.clientWidth || 800);
      H = Math.max(260, canvas.clientHeight || 460);
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function skyPalette() {
      if (timeMode === 'dawn')   return { top: '#3c5884', mid: '#c68a8a', bot: '#f9d5a7', sun: '#ffe8bd', sunY: 0.62, stars: 0.25, cityLit: 0.55 };
      if (timeMode === 'day')    return { top: '#3b82c4', mid: '#8ac5f0', bot: '#e9f5ff', sun: '#fff9e6', sunY: 0.28, stars: 0.0,  cityLit: 0.18 };
      if (timeMode === 'night')  return { top: '#060914', mid: '#111b36', bot: '#213054', sun: '#dbe8ff', sunY: 0.24, stars: 1.0,  cityLit: 1.0 };
      /* sunset */               return { top: '#1d2748', mid: '#7c4565', bot: '#f29a58', sun: '#ffdf9e', sunY: 0.56, stars: 0.38, cityLit: 0.85 };
    }

    function drawSky(t, pal) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, pal.top);
      g.addColorStop(0.55, pal.mid);
      g.addColorStop(1, pal.bot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Stars / crisp night lights
      if (pal.stars > 0.05) {
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 48; i++) {
          const sx = hash(i * 19 + 1) * W;
          const sy = hash(i * 19 + 3) * H * 0.58;
          const tw = 0.4 + 0.6 * Math.sin(t * 2 + i * 1.3);
          ctx.globalAlpha = pal.stars * tw * 0.85;
          ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1;
      }

      // Sun / Moon glow + crepuscular rays
      const sx = W * 0.64, sy = H * pal.sunY;
      const sg = ctx.createRadialGradient(sx, sy, 6, sx, sy, Math.max(W, H) * 0.42);
      sg.addColorStop(0, pal.sun);
      sg.addColorStop(0.18, timeMode === 'night' ? 'rgba(180,210,255,0.28)' : 'rgba(255,214,148,0.45)');
      sg.addColorStop(1, 'rgba(255,200,130,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);

      ctx.beginPath();
      ctx.arc(sx, sy, Math.min(W, H) * 0.068, 0, Math.PI * 2);
      ctx.fillStyle = pal.sun;
      ctx.fill();
    }

    function drawCloudPuff(cx, cy, r, alpha, tint) {
      const g = ctx.createRadialGradient(cx, cy - r * 0.25, r * 0.1, cx, cy, r);
      g.addColorStop(0, `rgba(${tint}, ${alpha})`);
      g.addColorStop(0.6, `rgba(${tint}, ${alpha * 0.7})`);
      g.addColorStop(1, `rgba(${tint}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.65, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawCloudsScene(t, alpha, zoom = 0) {
      if (alpha <= 0.01) return;
      const pal = skyPalette();
      ctx.save();
      ctx.globalAlpha = alpha;
      drawSky(t, pal);

      // Diagonal sun rays
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const x = W * (0.25 + i * 0.18) + Math.sin(t * 0.3 + i) * 20;
        const rg = ctx.createLinearGradient(W * 0.64, H * pal.sunY, x, H);
        rg.addColorStop(0, 'rgba(255,240,200,0.20)');
        rg.addColorStop(1, 'rgba(255,240,200,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(W * 0.64, H * pal.sunY);
        ctx.lineTo(x - 45, H);
        ctx.lineTo(x + 70, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const tint = timeMode === 'night' ? '155,175,215' : (timeMode === 'sunset' ? '255,232,212' : '255,255,255');
      clouds.forEach(c => {
        const speed = c.sp * (c.layer + 1);
        const px = ((c.x + t * speed * 0.18) % 1.35 - 0.18) * W;
        const zOff = 1 + zoom * (c.layer === 2 ? 0.8 : 0.35);
        const py = c.y * H + zoom * (c.layer - 1) * 40;
        const rr = Math.min(W, H) * 0.12 * c.sc * zOff;
        drawCloudPuff(px, py, rr, (0.36 + c.layer * 0.18) * alpha, tint);
        drawCloudPuff(px - rr * 0.7, py + rr * 0.12, rr * 0.78, (0.28 + c.layer * 0.16) * alpha, tint);
        drawCloudPuff(px + rr * 0.75, py + rr * 0.08, rr * 0.72, (0.30 + c.layer * 0.15) * alpha, tint);
      });

      // Tiny airplane glint with soft contrail
      const ax = ((t * 0.045) % 1.3 - 0.15) * W, ay = H * 0.24;
      const cg = ctx.createLinearGradient(ax - 95, ay, ax, ay);
      cg.addColorStop(0, 'rgba(255,255,255,0)');
      cg.addColorStop(1, 'rgba(255,255,255,0.65)');
      ctx.strokeStyle = cg; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ax - 95, ay + 4); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(ax, ay, 2.5, 0, Math.PI * 2); ctx.fill();

      // Shimmering motes
      motes.slice(0, 22).forEach(m => {
        const mx = ((m.x + t * m.sp * 0.4) % 1) * W;
        const my = (m.y + Math.sin(t * 0.8 + m.ph) * 0.04) * H;
        ctx.fillStyle = `rgba(255,250,235,${(0.25 + 0.35 * Math.sin(t * 2 + m.ph)).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI * 2); ctx.fill();
      });

      ctx.restore();
    }

    function drawCityScene(t, alpha, fly = 0) {
      if (alpha <= 0.01) return;
      const pal = skyPalette();
      ctx.save();
      ctx.globalAlpha = alpha;
      drawSky(t, pal);

      // Soft far haze clouds behind towers
      const tint = timeMode === 'night' ? '70,90,130' : '255,228,204';
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 0.22 + t * 0.012) % 1.3 - 0.15) * W;
        drawCloudPuff(cx, H * 0.36 + (i % 2) * 32, Math.min(W, H) * 0.16, 0.30, tint);
      }

      const horizon = H * 0.77;
      // Distant silhouette blocks
      ctx.fillStyle = timeMode === 'night' ? '#0d1427' : (timeMode === 'day' ? '#95b2cb' : '#3a2d46');
      for (let i = 0; i < 24; i++) {
        const bw = W / 22;
        const bh = (0.08 + hash(i * 4 + 2) * 0.18) * H;
        ctx.fillRect(i * bw - 4, horizon - bh, bw + 2, bh);
      }

      // Moscow-City Hero Towers!
      const towerColors = [
        ['#2a3a52', '#4d6d94'], // cool glass
        ['#1e2d45', '#5d84ad'], // deep blue crystal
        ['#5d3522', '#e09a58'], // Mercury copper-gold!
        ['#2b3e58', '#83c0ea'], // Evolution spiral blue
        ['#1f2c42', '#709bc7']  // Federation towers
      ];
      cityTowers.forEach((tw, idx) => {
        const scale = 1 + fly * 0.26;
        const tx = W * 0.5 + (tw.x + tw.w * 0.5 - 0.5) * W * scale - tw.w * W * 0.5 * scale;
        const twPx = tw.w * W * scale;
        const thPx = tw.h * H * (0.94 + fly * 0.14);
        const topY = horizon - thPx;
        const [darkC, litC] = towerColors[tw.hue % towerColors.length];
        const tg = ctx.createLinearGradient(tx, topY, tx + twPx, topY + thPx * 0.4);
        tg.addColorStop(0, timeMode === 'night' ? '#131d32' : litC);
        tg.addColorStop(0.5, darkC);
        tg.addColorStop(1, timeMode === 'night' ? '#0a101d' : darkC);

        ctx.fillStyle = tg;
        if (tw.style === 'twist') {
          // Evolution Tower iconic helical silhouette!
          ctx.beginPath();
          ctx.moveTo(tx + twPx * 0.1, horizon);
          ctx.bezierCurveTo(tx - twPx * 0.08, topY + thPx * 0.65, tx + twPx * 0.28, topY + thPx * 0.3, tx + twPx * 0.08, topY);
          ctx.lineTo(tx + twPx * 0.92, topY + 6);
          ctx.bezierCurveTo(tx + twPx * 1.1, topY + thPx * 0.35, tx + twPx * 0.72, topY + thPx * 0.65, tx + twPx * 0.95, horizon);
          ctx.closePath(); ctx.fill();
          // Spiral diagonal shimmer ribbons
          ctx.strokeStyle = timeMode === 'night' ? 'rgba(130,205,255,0.45)' : 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 2;
          for (let s = 0; s < 5; s++) {
            const sy = topY + thPx * (s / 5);
            ctx.beginPath(); ctx.moveTo(tx + twPx * 0.1, sy); ctx.lineTo(tx + twPx * 0.9, sy + thPx * 0.16); ctx.stroke();
          }
        } else if (tw.style === 'fed') {
          ctx.beginPath();
          ctx.moveTo(tx, horizon); ctx.lineTo(tx, topY + 26); ctx.lineTo(tx + twPx * 0.65, topY);
          ctx.lineTo(tx + twPx, topY + 12); ctx.lineTo(tx + twPx, horizon); ctx.closePath(); ctx.fill();
        } else if (tw.style === 'oko' || tw.style === 'mercury') {
          ctx.beginPath();
          ctx.moveTo(tx, horizon); ctx.lineTo(tx + twPx * 0.08, topY + 16);
          ctx.lineTo(tx + twPx * 0.52, topY); ctx.lineTo(tx + twPx, topY + 24);
          ctx.lineTo(tx + twPx * 0.94, horizon); ctx.closePath(); ctx.fill();
        } else if (tw.style === 'step') {
          ctx.fillRect(tx, topY + thPx * 0.25, twPx, thPx * 0.75);
          ctx.fillRect(tx + twPx * 0.15, topY + thPx * 0.10, twPx * 0.7, thPx * 0.18);
          ctx.fillRect(tx + twPx * 0.30, topY, twPx * 0.4, thPx * 0.12);
        } else {
          ctx.fillRect(tx, topY, twPx, thPx);
        }

        // Sparkling glass windows
        if (pal.cityLit > 0.15) {
          const cols = Math.max(3, Math.floor(twPx / 8));
          const rows = Math.max(8, Math.floor(thPx / 10));
          for (let r = 2; r < rows; r++) {
            for (let c = 1; c < cols - 1; c++) {
              const h = hash(idx * 97 + r * 17 + c * 31);
              if (h < 0.44) continue;
              const blink = Math.sin(t * 1.4 + h * 20) > 0.85 ? 0.4 : 1;
              ctx.fillStyle = h > 0.78
                ? `rgba(255,214,130,${(pal.cityLit * 0.9 * blink).toFixed(2)})`
                : `rgba(170,220,255,${(pal.cityLit * 0.55 * blink).toFixed(2)})`;
              ctx.fillRect(tx + c * (twPx / cols), topY + r * (thPx / rows), 3, 2.2);
            }
          }
        }

        // Aviation red beacon lights on top of tall towers!
        if (tw.h > 0.45) {
          const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.5 + idx));
          ctx.fillStyle = `rgba(232,44,33,${pulse.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(tx + twPx * 0.5, topY + 2, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(232,44,33,${(pulse * 0.35).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(tx + twPx * 0.5, topY + 2, 9, 0, Math.PI * 2); ctx.fill();
        }
      });

      // Moskva River with shimmering tower reflections!
      const rg = ctx.createLinearGradient(0, horizon, 0, H);
      rg.addColorStop(0, timeMode === 'night' ? '#0b1630' : (timeMode === 'day' ? '#4a8ec2' : '#4a3552'));
      rg.addColorStop(1, timeMode === 'night' ? '#050914' : '#242b3c');
      ctx.fillStyle = rg;
      ctx.fillRect(0, horizon, W, H - horizon);

      for (let i = 0; i < 36; i++) {
        const rx = hash(i * 11 + 5) * W;
        const ry = horizon + 6 + hash(i * 11 + 8) * (H - horizon - 12);
        const rw = 18 + hash(i * 7) * 58 + Math.sin(t * 2.4 + i) * 10;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,212,135,0.22)' : 'rgba(175,218,255,0.18)';
        ctx.fillRect(rx, ry, rw, 2);
      }

      // Bagration-style glass pedestrian bridge + moving car lights!
      const by = horizon + (H - horizon) * 0.24;
      ctx.fillStyle = 'rgba(20,24,34,0.85)';
      ctx.fillRect(0, by, W, 10);
      ctx.strokeStyle = 'rgba(255,235,190,0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, by + 1); ctx.lineTo(W, by + 1); ctx.stroke();
      for (let i = 0; i < 14; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        const lx = (((i * 0.14) + dir * t * (0.08 + (i % 3) * 0.03)) % 1.2 + 1.2) % 1.2 * W - W * 0.1;
        ctx.fillStyle = dir > 0 ? 'rgba(255,244,210,0.92)' : 'rgba(232,44,33,0.92)';
        ctx.fillRect(lx, by + (dir > 0 ? 3 : 6), 14, 2.5);
      }

      // Foreground tower label chip
      ctx.fillStyle = 'rgba(17,17,19,0.58)';
      const lbl = 'МОСКВА-СИТИ · ПАНОРАМА';
      ctx.font = '700 10px ui-monospace, monospace';
      const lw = ctx.measureText(lbl).width + 18;
      ctx.fillRect(16, 16, lw, 24);
      ctx.fillStyle = '#fff';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, 25, 28);

      ctx.restore();
    }

    function drawWindowWithCity(wx, wy, ww, wh, t) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(wx, wy, ww, wh);
      ctx.clip();
      const pal = skyPalette();
      const wg = ctx.createLinearGradient(0, wy, 0, wy + wh);
      wg.addColorStop(0, pal.top); wg.addColorStop(0.6, pal.mid); wg.addColorStop(1, pal.bot);
      ctx.fillStyle = wg; ctx.fillRect(wx, wy, ww, wh);
      // Mini skyline silhouettes right outside the apartment window!
      cityTowers.slice(2, 9).forEach((tw, i) => {
        const tx = wx + (i / 7) * ww;
        const th = tw.h * wh * 0.85;
        ctx.fillStyle = timeMode === 'night' ? '#121b30' : (tw.hue === 2 ? '#805336' : '#3a4e6b');
        ctx.fillRect(tx, wy + wh - th, ww / 7.8, th);
        const p = 0.5 + 0.5 * Math.sin(t * 2.5 + i);
        if (tw.h > 0.5) {
          ctx.fillStyle = `rgba(232,44,33,${p.toFixed(2)})`;
          ctx.fillRect(tx + ww / 16 - 1.5, wy + wh - th - 2, 3, 3);
        }
        ctx.fillStyle = `rgba(255,220,145,${(pal.cityLit * 0.7).toFixed(2)})`;
        for (let r = 0; r < 6; r++) ctx.fillRect(tx + 4, wy + wh - th + 10 + r * 12, ww / 16, 2);
      });
      ctx.restore();
      // Window frame
      ctx.strokeStyle = '#ecece8';
      ctx.lineWidth = 6;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh); ctx.stroke();
    }

    function drawWorker(x, y, scale, t, pose) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const bob = Math.sin(t * 3 + pose * 2) * 2.5;
      // Legs
      ctx.fillStyle = '#253244';
      ctx.fillRect(-10, -24, 8, 24);
      ctx.fillRect(2, -24, 8, 24);
      // High-vis vest torso
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-13, -58 + bob, 26, 36);
      ctx.fillStyle = '#e8f53e';
      ctx.fillRect(-13, -44 + bob, 26, 5);
      ctx.fillRect(-13, -34 + bob, 26, 4);
      // Head
      ctx.fillStyle = '#f1c9a5';
      ctx.beginPath(); ctx.arc(0, -68 + bob, 10, 0, Math.PI * 2); ctx.fill();
      // Yellow/white hard hat!
      ctx.fillStyle = pose === 1 ? '#ffffff' : '#facc15';
      ctx.beginPath(); ctx.arc(0, -71 + bob, 11.5, Math.PI, 0); ctx.fill();
      ctx.fillRect(-13, -72 + bob, 26, 3.5);
      // Animated working arm
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 7; ctx.lineCap = 'round';
      if (pose === 0) {
        // Plastering wall arm moving up & down
        const ay = -50 + Math.sin(t * 4.5) * 18;
        ctx.beginPath(); ctx.moveTo(-10, -52 + bob); ctx.lineTo(-28, ay); ctx.stroke();
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-36, ay - 9, 10, 18); // trowel!
      } else if (pose === 1) {
        // Checking blueprint / laser level
        ctx.beginPath(); ctx.moveTo(10, -50 + bob); ctx.lineTo(24, -44 + bob); ctx.stroke();
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(18, -56 + bob, 16, 12);
      } else {
        // Carrying roller / painting
        const ay = -60 + Math.sin(t * 3.8) * 20;
        ctx.beginPath(); ctx.moveTo(8, -52 + bob); ctx.lineTo(24, ay); ctx.stroke();
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(24, ay); ctx.lineTo(24, ay - 26); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(16, ay - 32, 16, 8);
      }
      ctx.restore();
    }

    function drawConstructionScene(t, alpha) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Raw concrete room shell
      const backX0 = W * 0.14, backX1 = W * 0.86, backY0 = H * 0.12, backY1 = H * 0.72;
      ctx.fillStyle = '#8d8f92'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#a3a5a8'; ctx.fillRect(backX0, backY0, backX1 - backX0, backY1 - backY0);
      // Side perspective walls
      ctx.fillStyle = '#7e8185';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(backX0, backY0); ctx.lineTo(backX0, backY1); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(backX1, backY0); ctx.lineTo(backX1, backY1); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      // Floor raw screed
      ctx.fillStyle = '#6f7174';
      ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(backX0, backY1); ctx.lineTo(backX1, backY1); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

      // Panoramic window overlooking Moscow-City + spinning tower crane!
      const wx = W * 0.32, wy = H * 0.18, ww = W * 0.36, wh = H * 0.42;
      drawWindowWithCity(wx, wy, ww, wh, t);
      // Crane boom moving outside!
      const cx = wx + ww * 0.22, cy = wy + 18;
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, wy + wh); ctx.lineTo(cx, cy); ctx.stroke();
      const sway = Math.sin(t * 0.8) * 14;
      ctx.beginPath(); ctx.moveTo(cx - 18, cy + 4); ctx.lineTo(cx + ww * 0.62, cy + 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(20,20,20,0.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx + ww * 0.45 + sway, cy + 2); ctx.lineTo(cx + ww * 0.45 + sway, cy + 54); ctx.stroke();
      ctx.fillStyle = '#d97706'; ctx.fillRect(cx + ww * 0.40 + sway, cy + 54, 24, 10);

      // Fresh plaster patch being smoothed on left wall!
      ctx.fillStyle = 'rgba(240,238,232,0.55)';
      ctx.fillRect(backX0 + 8, backY0 + 36, W * 0.14, (backY1 - backY0) * 0.72);

      // Construction ladder & cement bags
      const lx = W * 0.76, ly = backY1 + 10;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 18, ly - 95); ctx.moveTo(lx + 38, ly); ctx.lineTo(lx + 20, ly - 95); ctx.stroke();
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath(); ctx.moveTo(lx + i * 3.5, ly - i * 19); ctx.lineTo(lx + 38 - i * 3.5, ly - i * 19); ctx.stroke();
      }
      ctx.fillStyle = '#e5e7eb'; ctx.fillRect(W * 0.18, backY1 - 4, 34, 18); ctx.fillRect(W * 0.19, backY1 - 20, 30, 16);
      ctx.fillStyle = '#e82c21'; ctx.fillRect(W * 0.18, backY1 + 3, 34, 4);

      // Tripod laser level + sweeping red horizontal beam!
      const beamY = backY0 + (backY1 - backY0) * (0.48 + Math.sin(t * 0.9) * 0.04);
      ctx.strokeStyle = 'rgba(232,44,33,0.88)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#e82c21'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(backX0, beamY); ctx.lineTo(backX1, beamY); ctx.stroke();
      ctx.shadowBlur = 0;

      // 3 Animated Workers!
      const sc = clamp(W / 760, 0.7, 1.15);
      drawWorker(W * 0.28, backY1 + 22, sc, t, 0);
      drawWorker(W * 0.56, backY1 + 32, sc, t, 1);
      drawWorker(W * 0.74, backY1 + 20, sc * 0.94, t, 2);

      // Warm work floodlight beam + floating dust motes!
      const fg = ctx.createRadialGradient(W * 0.5, H * 0.88, 10, W * 0.5, H * 0.5, W * 0.55);
      fg.addColorStop(0, 'rgba(255,220,150,0.22)');
      fg.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
      motes.forEach(m => {
        const mx = ((m.x + t * m.sp * 0.2) % 1) * W;
        const my = (m.y + Math.sin(t * 1.2 + m.ph) * 0.03) * H;
        ctx.fillStyle = 'rgba(255,244,218,0.45)';
        ctx.fillRect(mx, my, m.r, m.r);
      });
      ctx.restore();
    }

    function drawRoom(t, isFinished, tierKey) {
      const tv = TIER_VISUALS[tierKey] || TIER_VISUALS.city;
      const bx0 = W * 0.14, bx1 = W * 0.86, by0 = H * 0.12, by1 = H * 0.72;

      // Ceiling
      ctx.fillStyle = isFinished ? tv.ceil : '#94979b';
      ctx.fillRect(0, 0, W, by0 + 4);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bx0, by0); ctx.lineTo(bx1, by0); ctx.lineTo(W, 0); ctx.closePath(); ctx.fill();

      // Back wall
      const wg = ctx.createLinearGradient(0, by0, 0, by1);
      wg.addColorStop(0, isFinished ? tv.wallA : '#b0b2b5');
      wg.addColorStop(1, isFinished ? tv.wallB : '#93969a');
      ctx.fillStyle = wg; ctx.fillRect(bx0, by0, bx1 - bx0, by1 - by0);

      // Left & Right perspective walls
      ctx.fillStyle = isFinished ? tv.wallB : '#8b8e92';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bx0, by0); ctx.lineTo(bx0, by1); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(bx1, by0); ctx.lineTo(bx1, by1); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

      // Floor
      const fg = ctx.createLinearGradient(0, by1, 0, H);
      fg.addColorStop(0, isFinished ? tv.floorA : '#74767a');
      fg.addColorStop(1, isFinished ? tv.floorB : '#5c5f63');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(bx0, by1); ctx.lineTo(bx1, by1); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

      // Wood plank / marble seams
      if (isFinished) {
        ctx.strokeStyle = tierKey === 'penthouse' ? 'rgba(216,180,108,0.16)' : 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 8; i++) {
          const fx = bx0 + (bx1 - bx0) * (i / 8);
          ctx.beginPath(); ctx.moveTo(fx, by1); ctx.lineTo(W * (i / 8), H); ctx.stroke();
        }
      }

      // Window with Moscow-City view
      const wx = W * 0.34, wy = H * 0.18, ww = W * 0.32, wh = H * 0.42;
      drawWindowWithCity(wx, wy, ww, wh, t);

      if (!isFinished) {
        // Bare room: conduit cables, radiator, laser measurement grid!
        ctx.strokeStyle = 'rgba(40,44,50,0.5)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx0 + 40, by0); ctx.lineTo(bx0 + 40, by0 + 130); ctx.lineTo(bx0 + 72, by0 + 130); ctx.stroke();
        ctx.fillStyle = '#dcdde0'; ctx.fillRect(wx + 24, by1 - 44, ww - 48, 34);
        // Laser grid sweep
        const lx = bx0 + ((t * 0.25) % 1) * (bx1 - bx0);
        ctx.strokeStyle = 'rgba(232,44,33,0.65)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(lx, by0); ctx.lineTo(lx, by1); ctx.stroke();
        ctx.font = '700 10px ui-monospace, monospace';
        ctx.fillStyle = '#e82c21';
        ctx.fillText('2.85 × 3.65 м · БЕТОН', bx0 + 14, by0 + 22);
      } else {
        // Finished luxury interior!
        // Drapes
        ctx.fillStyle = tierKey === 'penthouse' ? '#1b2029' : (tierKey === 'atelier' ? '#cbbba5' : (tierKey === 'city' ? '#25272e' : '#e8e6e0'));
        ctx.fillRect(wx - 24, by0, 28, by1 - by0);
        ctx.fillRect(wx + ww - 4, by0, 28, by1 - by0);

        // Kitchen / Cabinet block along left wall
        ctx.fillStyle = tv.cabLow;
        ctx.fillRect(bx0, by1 - H * 0.16, W * 0.16, H * 0.16);
        ctx.fillStyle = tv.cab;
        ctx.fillRect(bx0, by0 + 6, W * 0.15, H * 0.20);
        // Warm LED backsplash line
        ctx.fillStyle = tv.lamp;
        ctx.shadowColor = tv.lamp; ctx.shadowBlur = 12;
        ctx.fillRect(bx0 + 2, by0 + H * 0.21, W * 0.145, 3);
        ctx.shadowBlur = 0;

        // Designer Sofa on right side
        const sx = W * 0.67, sy = by1 - H * 0.12;
        ctx.fillStyle = tv.sofa;
        ctx.fillRect(sx, sy, W * 0.19, H * 0.12);
        ctx.fillRect(sx + 6, sy - H * 0.08, W * 0.18, H * 0.09);
        ctx.fillStyle = tv.accent;
        ctx.fillRect(sx + 20, sy - H * 0.06, 22, 18);

        // Designer chandelier
        const px = W * 0.50, py = by0 + H * 0.09;
        const lg = ctx.createRadialGradient(px, py, 4, px, py, W * 0.34);
        lg.addColorStop(0, tv.glow);
        lg.addColorStop(1, 'rgba(255,220,140,0)');
        ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = tv.accent; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(px, by0); ctx.lineTo(px, py - 8); ctx.stroke();
        if (tv.lampType === 'ring') {
          ctx.beginPath(); ctx.ellipse(px, py, 36, 9, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (tv.lampType === 'double') {
          ctx.beginPath(); ctx.ellipse(px, py - 4, 42, 10, 0.12, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(px, py + 8, 28, 7, -0.14, 0, Math.PI * 2); ctx.stroke();
        } else if (tv.lampType === 'molecule') {
          [-26, -10, 10, 26].forEach((dx, i) => {
            ctx.fillStyle = tv.lamp;
            ctx.beginPath(); ctx.arc(px + dx, py + (i % 2 ? -6 : 6), 6.5, 0, Math.PI * 2); ctx.fill();
          });
        } else {
          ctx.fillStyle = tv.lamp;
          ctx.beginPath(); ctx.ellipse(px, py - 6, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
        }

        // Badge showing class & mode
        ctx.fillStyle = 'rgba(17,17,19,0.72)';
        const modeTxt = repairMode === 'refresh' ? 'ОСВЕЖЕНИЕ' : (repairMode === 'plan' ? 'ПЛАНИРОВКА' : 'КАПРЕМОНТ');
        const txt = `${tv.name} · ${modeTxt}`;
        ctx.font = '800 10px ui-monospace, monospace';
        const tw = ctx.measureText(txt).width + 20;
        ctx.fillRect(16, 16, tw, 24);
        ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, 26, 28);
      }
    }

    function drawFrame(now) {
      const t = (now - startTime) * 0.001;
      const cw = canvas.clientWidth || 800, ch = canvas.clientHeight || 460;
      if (Math.abs(cw - W) > 1 || Math.abs(ch - H) > 1) resize();

      if (autoPlay) {
        targetProgress += 0.0042;
        if (targetProgress >= 4) { targetProgress = 4; autoPlay = false; if (opts.onAutoEnd) opts.onAutoEnd(); }
      }
      progress += (targetProgress - progress) * 0.08;
      if (tierWave < 1) tierWave = Math.min(1, tierWave + 0.045);

      const curCh = Math.min(4, Math.max(0, Math.round(progress)));
      if (curCh !== lastChapter) {
        lastChapter = curCh;
        if (opts.onChapter) opts.onChapter(CHAPTERS[curCh]);
      }

      ctx.clearRect(0, 0, W, H);
      if (progress < 1) {
        drawCloudsScene(t, 1 - progress * 0.35, progress);
        drawCityScene(t, clamp((progress - 0.12) / 0.88), progress * 0.5);
      } else if (progress < 2) {
        const k = progress - 1;
        drawCityScene(t, 1 - k * 0.65, 0.5 + k * 0.6);
        drawConstructionScene(t, clamp((k - 0.15) / 0.85));
      } else if (progress < 3) {
        const k = progress - 2;
        drawConstructionScene(t, 1 - k);
        ctx.save(); ctx.globalAlpha = k; drawRoom(t, false, activeTier); ctx.restore();
      } else {
        const k = clamp(progress - 3);
        const wipe = Math.min(k, tierWave);
        drawRoom(t, false, activeTier);
        if (wipe > 0.005) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, W * wipe, H);
          ctx.clip();
          drawRoom(t, true, activeTier);
          ctx.restore();
          if (wipe < 0.995) {
            ctx.strokeStyle = '#e82c21';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#e82c21'; ctx.shadowBlur = 16;
            ctx.beginPath(); ctx.moveTo(W * wipe, 0); ctx.lineTo(W * wipe, H); ctx.stroke();
            ctx.shadowBlur = 0;
          }
        }
      }
    }

    function loop(now) {
      if (visible) drawFrame(now);
      raf = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        visible = entries.some(e => e.isIntersecting);
      }, { threshold: 0.05 });
      io.observe(canvas);
    }
    raf = requestAnimationFrame(loop);

    return {
      CHAPTERS,
      setChapter(idx) {
        autoPlay = false;
        targetProgress = clamp(idx, 0, 4);
        if (idx === 4) tierWave = 0;
      },
      play() {
        autoPlay = true;
        if (targetProgress >= 3.95) { progress = 0; targetProgress = 0; }
      },
      setTime(m) { timeMode = m; },
      setTier(k) {
        activeTier = k;
        if (targetProgress >= 3.5) tierWave = 0;
        else { targetProgress = 4; tierWave = 0; }
      },
      setRepairMode(m) {
        repairMode = m;
        if (targetProgress >= 3.5) tierWave = 0;
      },
      getChapter() { return Math.min(4, Math.max(0, Math.round(targetProgress))); },
      stop() { cancelAnimationFrame(raf); }
    };
  }

  return { create, CHAPTERS };
})();
