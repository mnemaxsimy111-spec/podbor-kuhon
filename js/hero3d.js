/* ==========================================================================
   HERO 3D ART — Вдохновлено стилем видео «ЭМАЛЬ»:
   Парящая 3D-сфера из белых/красных/чёрных/мраморных плиток вокруг
   стилизованного 3D-модуля кухонного гарнитура + реакция на курсор.
   ========================================================================== */

window.HERO_3D = (() => {
  function init(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mx = 0, my = 0, tmx = 0, tmy = 0, start = performance.now();

    function resize() {
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', e => {
      tmx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      tmy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    });

    // Generate spherical grid of floating material tiles + orbiting swatch debris
    const cubes = [];
    const rings = 9;
    for (let i = 0; i < rings; i++) {
      const phi = (i + 0.5) / rings * Math.PI;
      const count = Math.max(5, Math.round(Math.sin(phi) * 18));
      for (let j = 0; j < count; j++) {
        const theta = (j / count) * Math.PI * 2 + (i % 2) * 0.17;
        const r = 1.0 + Math.sin(i * 3.1 + j * 1.7) * 0.06;
        const x = Math.sin(phi) * Math.cos(theta) * r;
        const y = Math.cos(phi) * r;
        const z = Math.sin(phi) * Math.sin(theta) * r;
        // Skip front-center opening so hero cabinet vignette peeks right out!
        if (z > 0.55 && Math.hypot(x, y) < 0.48) continue;
        const roll = (i * 7 + j * 13) % 10;
        const kind = roll < 2 ? 'red' : (roll === 3 ? 'black' : (roll === 4 ? 'marble' : 'white'));
        cubes.push({ x, y, z, s: 0.13 + (roll % 3) * 0.018, kind, phase: i * 0.7 + j * 0.5, float: 0.025 + (roll % 4) * 0.015 });
      }
    }
    // Outer floating accent cubes (kept neatly below the fixed header!)
    const loose = [
      [-1.58, -0.35, 0.35, 0.16, 'red'], [1.48, -0.52, 0.30, 0.15, 'red'],
      [1.72, 0.24, -0.15, 0.18, 'white'], [-1.38, 0.48, 0.45, 0.14, 'black'],
      [-1.92, 0.04, -0.25, 0.13, 'white'], [1.14, 0.68, 0.35, 0.12, 'red'],
      [0.64, -0.92, 0.35, 0.11, 'black'], [-0.92, -0.82, 0.45, 0.11, 'white']
    ].map(([x, y, z, s, kind], idx) => ({ x, y, z, s, kind, phase: idx * 1.1, float: 0.08 }));
    const all = cubes.concat(loose);

    function rot(p, ay, ax) {
      let x = p.x * Math.cos(ay) + p.z * Math.sin(ay);
      let z = -p.x * Math.sin(ay) + p.z * Math.cos(ay);
      let y = p.y * Math.cos(ax) - z * Math.sin(ax);
      z = p.y * Math.sin(ax) + z * Math.cos(ax);
      return { x, y, z };
    }

    function palette(kind, shade) {
      const f = v => Math.max(0, Math.min(255, Math.round(v * shade)));
      if (kind === 'red') return `rgb(${f(235)},${f(44)},${f(33)})`;
      if (kind === 'black') return `rgb(${f(34)},${f(36)},${f(41)})`;
      if (kind === 'marble') return `rgb(${f(218)},${f(220)},${f(224)})`;
      return `rgb(${f(250)},${f(249)},${f(246)})`;
    }

    function drawCube(cx, cy, size, kind, ay, ax, syScale = 1) {
      const hs = size * 0.5;
      const verts = [
        [-hs,-hs*syScale,-hs],[hs,-hs*syScale,-hs],[hs,hs*syScale,-hs],[-hs,hs*syScale,-hs],
        [-hs,-hs*syScale,hs],[hs,-hs*syScale,hs],[hs,hs*syScale,hs],[-hs,hs*syScale,hs]
      ].map(v => rot({ x: v[0], y: v[1], z: v[2] }, ay, ax));
      // True outward CCW faces in right-handed (X right, Y down, Z toward viewer)
      const faces = [
        [4,5,6,7, 1.00], // front (+Z)
        [1,0,3,2, 0.72], // back  (-Z)
        [5,1,2,6, 0.86], // right (+X)
        [0,4,7,3, 0.76], // left  (-X)
        [0,1,5,4, 1.12], // top   (-Y, lit!)
        [7,6,2,3, 0.62]  // bottom(+Y)
      ];
      const drawn = [];
      for (const f of faces) {
        const a = verts[f[0]], b = verts[f[1]], c = verts[f[2]];
        const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
        const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
        const nz = ux * vy - uy * vx;
        if (nz <= 0) continue; // outward normal points toward viewer (+Z)
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        // Directional studio lighting from top-front-left
        const shade = 0.64 + Math.max(0, (nx * -0.35 + ny * -0.68 + nz * 0.64) / nl) * 0.44;
        const cz = (verts[f[0]].z + verts[f[1]].z + verts[f[2]].z + verts[f[3]].z) * 0.25;
        drawn.push({ f, cz, shade });
      }
      drawn.sort((p, q) => p.cz - q.cz);
      for (const { f, shade } of drawn) {
        ctx.beginPath();
        ctx.moveTo(cx + verts[f[0]].x, cy + verts[f[0]].y);
        ctx.lineTo(cx + verts[f[1]].x, cy + verts[f[1]].y);
        ctx.lineTo(cx + verts[f[2]].x, cy + verts[f[2]].y);
        ctx.lineTo(cx + verts[f[3]].x, cy + verts[f[3]].y);
        ctx.closePath();
        ctx.fillStyle = palette(kind, shade);
        ctx.fill();
        ctx.strokeStyle = kind === 'red' ? 'rgba(110,8,4,0.20)' : 'rgba(17,17,19,0.14)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    // Centerpiece: stylized solid 3D matte-black cabinet + marble countertop + gooseneck faucet!
    function drawCenterKitchen(cx, cy, scale, t, ay, ax) {
      ctx.save();
      ctx.translate(cx, cy + Math.sin(t * 1.4) * 5);
      const s = scale;
      const grad = ctx.createRadialGradient(0, s * 0.45, s * 0.1, 0, s * 0.45, s * 1.0);
      grad.addColorStop(0, 'rgba(17,17,19,0.16)');
      grad.addColorStop(1, 'rgba(17,17,19,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.ellipse(0, s * 0.56, s * 0.85, s * 0.24, 0, 0, Math.PI * 2); ctx.fill();

      const ca = ay * 0.45 + 0.55;
      const cxA = ax * 0.35 - 0.34;
      // Matte black base cabinet
      drawCube(0, s * 0.16, s * 0.78, 'black', ca, cxA, 0.85);
      // Marble countertop slab
      drawCube(0, -s * 0.22, s * 0.86, 'marble', ca, cxA, 0.14);
      // Red signature drawer cube accent
      drawCube(-s * 0.18, s * 0.18, s * 0.20, 'red', ca, cxA, 0.70);
      // Sleek matte black gooseneck faucet
      ctx.strokeStyle = '#111113';
      ctx.lineWidth = Math.max(4, s * 0.055);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s * 0.02, -s * 0.29);
      ctx.lineTo(s * 0.02, -s * 0.68);
      ctx.arc(s * 0.16, -s * 0.68, s * 0.14, Math.PI, 0, false);
      ctx.lineTo(s * 0.30, -s * 0.56);
      ctx.stroke();
      ctx.restore();
    }

    function tick(now) {
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      if (Math.abs(cw - W) > 1 || Math.abs(ch - H) > 1) resize();
      const t = (now - start) * 0.001;
      mx += (tmx - mx) * 0.06;
      my += (tmy - my) * 0.06;
      ctx.clearRect(0, 0, W, H);

      const isMob = window.innerWidth <= 780;
      const cx = W * (isMob ? 0.50 : 0.52);
      const cy = H * (isMob ? 0.50 : 0.44);
      const R = isMob ? Math.min(W, H) * 0.27 : Math.min(W, H) * 0.22;
      const ay = t * 0.16 + mx * 0.35;
      const ax = -0.22 + my * 0.18;

      const list = all.map(c => {
        const fy = c.y + Math.sin(t * 1.15 + c.phase) * c.float;
        const p = rot({ x: c.x, y: fy, z: c.z }, ay, ax);
        const persp = 3.6 / (3.6 - p.z);
        return { ...c, rx: cx + p.x * R * persp, ry: cy + p.y * R * persp, sz: c.s * R * persp, z: p.z };
      });
      list.sort((a, b) => a.z - b.z);

      let drewCenter = false;
      for (const c of list) {
        if (!drewCenter && c.z >= 0) {
          drawCenterKitchen(cx, cy, R * 0.62, t, ay, ax);
          drewCenter = true;
        }
        drawCube(c.rx, c.ry, c.sz, c.kind, ay + c.phase * 0.12, ax + 0.18);
      }
      if (!drewCenter) drawCenterKitchen(cx, cy, R * 0.62, t, ay, ax);

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  return { init };
})();
