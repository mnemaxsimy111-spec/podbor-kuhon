/* ==========================================================================
   HERO THREE.JS + GSAP SCROLLTRIGGER («ФАСАД» — MOSCOW-CITY v6 CLEAN PBR)
   Zero procedural pixel noise / zero CanvasTexture moiré!
     - Infinite ground plane + outer Moscow horizon city ring fading seamlessly
       into FogExp2 matched identically to the analytic GLSL sky-dome horizon.
     - Analytic gradient sky-dome shader: rose-pink sunset clouds (0–20%) ->
       clean bright blue sky (26–100%).
     - Smooth architectural glass + REAL 3D metallic mullions/spandrels
       (MeshStandardMaterial metalness: 0.9, roughness: 0.1) + dual smooth
       PMREMGenerator environments (no pixel grids, no shimmering moiré).
     - Native hardware MSAA antialias: true + ACESFilmicToneMapping +
       PCFSoftShadowMap + anisotropy = 16 (ready for external textures/GLB/HDR).
     - Animated yellow Liebherr/Potain tower cranes + floor-by-floor Mercury build.
     - Click-ONLY floor selection (12/18/28/42) on buttons or directly on tower.
     - Luxury Black & White (Ч/Б) interior cutaway + walkthrough with hidden
       warm 3000K LED strips, white marble-tone satin stone & animated ceiling.
     - Built-in GLTFLoader + RGBELoader hook for public/models/*.glb & *.hdr.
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
    { id: 'clouds',  t0: 0.00, t1: 0.20, tag: '01 · РОЗОВОЕ НЕБО',   title: 'ФАСАД' },
    { id: 'city',    t0: 0.20, t1: 0.40, tag: '02 · СТРОЙКА СИТИ',   title: 'Москва-Сити и краны' },
    { id: 'floor',   t0: 0.40, t1: 0.55, tag: '03 · ВЫБОР ЭТАЖА',    title: 'Выберите свой этаж' },
    { id: 'cutaway', t0: 0.55, t1: 0.75, tag: '04 · ТРАНСФОРМАЦИЯ',  title: 'От серого бетона к Ч/Б' },
    { id: 'walk',    t0: 0.75, t1: 0.95, tag: '05 · ПРОГУЛКА Ч/Б',   title: 'Монохром, свет и панорама' },
    { id: 'finale',  t0: 0.95, t1: 1.01, tag: '06 · ВАШ ПРОЕКТ',     title: 'Создай свою кухню' }
  ];

  const TOWER_STEPS = [
    { id: 0, label: 'Бетонное ядро и котлован' },
    { id: 1, label: 'Этажи, перекрытия и опалубка' },
    { id: 2, label: 'Жёлтые краны и монтаж стекла' },
    { id: 3, label: 'Медная корона и подсветка' }
  ];

  const BUILD_STEPS = [
    { id: 0, label: 'Серая коробка и лазер',         t0: 0.00, t1: 0.14 },
    { id: 1, label: 'Светлый камень и мрамор пола',  t0: 0.14, t1: 0.28 },
    { id: 2, label: 'Белые стены и чёрные рейки',    t0: 0.28, t1: 0.42 },
    { id: 3, label: 'Кухня Ч/Б и тёплая подсветка',  t0: 0.42, t1: 0.57 },
    { id: 4, label: 'Остров Ч/Б, стол и ванная',     t0: 0.57, t1: 0.71 },
    { id: 5, label: 'Белый диван и спальня',         t0: 0.71, t1: 0.84 },
    { id: 6, label: 'Свет, треки и декор Ч/Б',       t0: 0.84, t1: 1.00 }
  ];

  const HOTSPOTS = [
    { id: 'hs_counter', title: 'Остров Ч/Б',   desc: 'Чёрные рейки, светлый камень и тёплый LED',     pos: [2.30, 1.05, 0.95], t0: 0.76, t1: 0.87 },
    { id: 'hs_facade',  title: 'Фасады Ч/Б',   desc: 'Матовый белый верх, чёрный низ и графит Gola',  pos: [3.20, 1.52, -0.60], t0: 0.78, t1: 0.89 },
    { id: 'hs_light',   title: 'Тёплый LED',   desc: 'Скрытая контурная подсветка и чёрный трек',     pos: [2.35, 2.08, 1.48], t0: 0.79, t1: 0.90 },
    { id: 'hs_living',  title: 'Гостиная Ч/Б', desc: 'Белое букле, чёрные рейки ТВ и панорама Сити',  pos: [-2.85, 1.12, 0.55], t0: 0.86, t1: 0.94 }
  ];

  const CAM_KEYS = [
    { t: 0.00, pos: [-18.0, 50.0, 38.0],  tgt: [0.0, 35.0, -32.0], fov: 48 },
    { t: 0.16, pos: [26.0,  36.0, 36.0],  tgt: [0.0, 14.0, -30.0], fov: 50 },
    { t: 0.28, pos: [30.0,  30.0, 44.0],  tgt: [0.0,  9.0, -28.0], fov: 52 },
    { t: 0.37, pos: [-28.0, 40.0, 68.0],  tgt: [1.5,  5.0, -26.0], fov: 54 },
    { t: 0.43, pos: [14.5,  17.5, 10.5],  tgt: [0.0, 14.0, -32.0], fov: 45, trackFloor: 1 },
    { t: 0.50, pos: [5.5,   14.8, -11.0], tgt: [0.0, 14.0, -32.0], fov: 44, trackFloor: 1 },
    { t: 0.545,pos: [0.8,   14.2, -24.5], tgt: [0.0, 14.0, -32.0], fov: 55, trackFloor: 1 },
    // Enter attached skyscraper apartment (ceiling closed!)
    { t: 0.57, pos: [-1.4,   1.85, 3.6],  tgt: [0.5,  1.25, -2.0], fov: 58 },
    // Cutaway grey concrete box (ceiling lifts open!) -> 7-step B&W transformation
    { t: 0.61, pos: [-10.4, 11.2, 12.6],  tgt: [-0.2, -0.3, 0.2],  fov: 43 },
    { t: 0.68, pos: [-9.2,  10.2, 11.4],  tgt: [0.0,  0.20, 0.2],  fov: 42 },
    { t: 0.74, pos: [8.6,    8.8, 11.2],  tgt: [-0.1, 0.55, 0.0],  fov: 41 },
    // Smooth walkthrough inside finished B&W kitchen & living room (ceiling CLOSED!)
    { t: 0.79, pos: [4.65,   1.88, 3.65], tgt: [1.75, 1.28, -0.5], fov: 55 },
    { t: 0.84, pos: [0.65,   1.74, 2.90], tgt: [2.25, 1.32,  0.8], fov: 55 },
    { t: 0.88, pos: [-0.35,  1.66, 2.45], tgt: [-3.3, 1.15, -0.8], fov: 54 },
    // Walk right up to the panoramic corner window -> WNW Moscow-City canyon (Imperia, Federation, Ostankino, birds, airliner!)
    { t: 0.912, pos: [-4.55, 1.66, 1.65], tgt: [-28.0, 2.4, -12.0], fov: 58 },
    // Pan across south corner glass -> breathtaking SW vista: blue sky above, skyline + shimmering Moskva River & Bagration below (rail sits low at bottom!)
    { t: 0.934, pos: [-3.85, 1.82, 2.85], tgt: [-12.0, -2.6, 34.0], fov: 58 },
    // Crisp pullback to finale apartment cutaway by 0.965 (holds steady cleanly at 0.97–1.00!)
    { t: 0.965, pos: [10.8,   8.4, 13.0], tgt: [0.0,  0.25, -0.4], fov: 44 },
    { t: 1.00,  pos: [10.8,   8.4, 13.0], tgt: [0.0,  0.25, -0.4], fov: 44 }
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

  function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, cast = true, recv = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = recv;
    parent.add(m); return m;
  }

  // ===== ANALYTIC GLSL SKY-DOME SHADER (Pink Sunset -> Clean Bright Blue Sky, ZERO textures!) =====
  function createSkyDomeShader(uniforms) {
    return new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      vertexShader: [
        'varying vec3 vDir;',
        'void main() {',
        '  vDir = normalize(position);',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uBlend;',
        'uniform vec3 uPinkZenith;',
        'uniform vec3 uPinkMid;',
        'uniform vec3 uPinkHorizon;',
        'uniform vec3 uBlueZenith;',
        'uniform vec3 uBlueMid;',
        'uniform vec3 uBlueHorizon;',
        'uniform vec3 uSunDirPink;',
        'uniform vec3 uSunDirBlue;',
        'uniform vec3 uSunColPink;',
        'uniform vec3 uSunColBlue;',
        'varying vec3 vDir;',
        'void main() {',
        '  vec3 d = normalize(vDir);',
        '  float h = clamp(d.y, -1.0, 1.0);',
        '  float up = clamp(h, 0.0, 1.0);',
        '  // Pink sunset smooth vertical gradient',
        '  vec3 pSky = mix(uPinkHorizon, uPinkMid, smoothstep(0.0, 0.28, up));',
        '  pSky = mix(pSky, uPinkZenith, smoothstep(0.20, 0.88, up));',
        '  // Clean bright blue smooth vertical gradient',
        '  vec3 bSky = mix(uBlueHorizon, uBlueMid, smoothstep(0.0, 0.30, up));',
        '  bSky = mix(bSky, uBlueZenith, smoothstep(0.22, 0.88, up));',
        '  vec3 sky = mix(pSky, bSky, uBlend);',
        '  // Exact horizon haze lock below y=0 so ground melts seamlessly without grey gaps',
        '  vec3 hor = mix(uPinkHorizon, uBlueHorizon, uBlend);',
        '  float below = smoothstep(0.02, -0.18, h);',
        '  sky = mix(sky, hor * 0.985, below);',
        '  // Smooth atmospheric sun glow + crisp disc',
        '  vec3 sunDir = normalize(mix(uSunDirPink, uSunDirBlue, uBlend));',
        '  vec3 sunCol = mix(uSunColPink, uSunColBlue, uBlend);',
        '  float sd = max(dot(d, sunDir), 0.0);',
        '  sky += sunCol * (pow(max(sd, 0.0001), 7.0) * 0.24 + pow(max(sd, 0.0001), 42.0) * 0.32 + smoothstep(0.9965, 0.9992, sd) * 0.85) * (1.0 - below * 0.9);',
        '  // Subtle wispy high-altitude cloud ribbon (smooth low-frequency cosine, zero noise)',
        '  float band = smoothstep(0.05, 0.18, up) * (1.0 - smoothstep(0.18, 0.42, up));',
        '  float wisp = 0.5 + 0.5 * sin(d.x * 3.1 + d.z * 2.2) * cos(d.z * 1.9 - d.x * 1.4);',
        '  sky = mix(sky, mix(vec3(0.98, 0.56, 0.62), vec3(0.90, 0.96, 1.0), uBlend), band * wisp * 0.18);',
        '  gl_FragColor = vec4(sky, 1.0);',
        '  #include <encodings_fragment>',
        '}'
      ].join('\n')
    });
  }

  // ===== SMOOTH PROCEDURAL PMREM ENVIRONMENT MAPS (ZERO CanvasTexture, pure smooth sky/cloud reflections!) =====
  function buildSmoothEnvMap(renderer, skyParams, groundHex, cloudTintHex, sunPos) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    const envDome = new THREE.Mesh(
      new THREE.SphereGeometry(60, 32, 20),
      createSkyDomeShader(skyParams)
    );
    envScene.add(envDome);

    // Smooth ground bounce hemisphere so glass lower half reflects warm/cool city atmosphere cleanly
    const gBounce = new THREE.Mesh(
      new THREE.SphereGeometry(56, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({ color: groundHex, side: THREE.BackSide })
    );
    envScene.add(gBounce);

    // Soft bright reflection ribbons (restrained opacity so glass keeps crisp dark sky-to-horizon contrast!)
    const cloudMat = new THREE.MeshBasicMaterial({ color: cloudTintHex, side: THREE.DoubleSide, transparent: true, opacity: 0.46 });
    [
      [-28, 18, 22, 34, 11],
      [26,  24, -18, 38, 12],
      [0,   32, 26, 30, 9],
      [-22, 12, -26, 28, 8]
    ].forEach(([x, y, z, w, h]) => {
      const p = new THREE.Mesh(new THREE.CircleGeometry(1, 24), cloudMat);
      p.scale.set(w * 0.5, h * 0.5, 1);
      p.position.set(x, y, z);
      p.lookAt(0, 0, 0);
      envScene.add(p);
    });

    const sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(8.5, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff6e6, side: THREE.DoubleSide })
    );
    sunDisc.position.set(sunPos[0], sunPos[1], sunPos[2]);
    sunDisc.lookAt(0, 0, 0);
    envScene.add(sunDisc);

    const envRT = pmrem.fromScene(envScene, 0.025);
    pmrem.dispose();
    return envRT.texture;
  }

  // ===== REAL 3D CURTAIN-WALL GLASS + METALLIC MULLIONS HELPER (ZERO pixel textures / ZERO moiré!) =====
  function addCurtainMullionsBox(parent, w, h, d, metalMat, vCols, hRows, ribThick = 0.22, ribDepth = 0.16, yCenter = 0) {
    // Horizontal spandrel floor bands wrapping smoothly around all 4 sides
    if (hRows > 0) {
      const hStep = h / hRows;
      for (let r = 0; r <= hRows; r++) {
        const y = yCenter - h * 0.5 + r * hStep;
        const band = new THREE.Mesh(new THREE.BoxGeometry(w + ribDepth * 2, ribThick * 1.15, d + ribDepth * 2), metalMat);
        band.position.set(0, y, 0);
        parent.add(band);
      }
    }
    // Vertical architectural aluminum/bronze ribs along wide faces
    if (vCols > 0) {
      const gx = new THREE.BoxGeometry(ribThick, h, ribDepth);
      const gz = new THREE.BoxGeometry(ribDepth, h, ribThick);
      for (let c = 0; c <= vCols; c++) {
        const tx = -w * 0.5 + (c / vCols) * w;
        const mFront = new THREE.Mesh(gx, metalMat); mFront.position.set(tx, yCenter,  d * 0.5 + ribDepth * 0.35); parent.add(mFront);
        const mBack  = new THREE.Mesh(gx, metalMat); mBack.position.set(tx,  yCenter, -d * 0.5 - ribDepth * 0.35); parent.add(mBack);
      }
      const dCols = Math.max(2, Math.round(vCols * (d / w)));
      for (let c = 1; c < dCols; c++) {
        const tz = -d * 0.5 + (c / dCols) * d;
        const mRight = new THREE.Mesh(gz, metalMat); mRight.position.set( w * 0.5 + ribDepth * 0.35, yCenter, tz); parent.add(mRight);
        const mLeft  = new THREE.Mesh(gz, metalMat); mLeft.position.set(-w * 0.5 - ribDepth * 0.35, yCenter, tz); parent.add(mLeft);
      }
    }
  }

  // ===== REAL DETAILED YELLOW LIEBHERR / POTAIN LATTICE TOWER CRANE =====
  function buildYellowTowerCrane(height, jibLen, baseX, baseZ, initAngle, craneMat, darkMat, concMat, glassCabMat, beaconMat) {
    const root = new THREE.Group();
    root.position.set(baseX, -24, baseZ);

    const mw = 1.65, chordGeo = new THREE.BoxGeometry(0.22, height, 0.22);
    [[-mw/2, -mw/2], [mw/2, -mw/2], [-mw/2, mw/2], [mw/2, mw/2]].forEach(([cx, cz]) => {
      addMesh(root, chordGeo, craneMat, cx, height * 0.5, cz, false, false);
    });
    const braceGeo = new THREE.BoxGeometry(mw, 0.16, 0.16);
    const diagGeo = new THREE.BoxGeometry(mw * 1.28, 0.13, 0.13);
    for (let y = 3.2; y < height - 1.0; y += 3.6) {
      addMesh(root, braceGeo, craneMat, 0, y, mw/2, false, false);
      addMesh(root, braceGeo, craneMat, 0, y, -mw/2, false, false);
      const b1 = addMesh(root, braceGeo, craneMat, mw/2, y, 0, false, false); b1.rotation.y = Math.PI * 0.5;
      const b2 = addMesh(root, braceGeo, craneMat, -mw/2, y, 0, false, false); b2.rotation.y = Math.PI * 0.5;
      const d1 = addMesh(root, diagGeo, craneMat, 0, y + 1.6, mw/2, false, false); d1.rotation.z = (Math.floor(y/3.6) % 2 === 0 ? 1 : -1) * 0.72;
      const d2 = addMesh(root, diagGeo, craneMat, 0, y + 1.6, -mw/2, false, false); d2.rotation.z = (Math.floor(y/3.6) % 2 === 0 ? -1 : 1) * 0.72;
    }

    const collar = new THREE.Group();
    addMesh(collar, new THREE.BoxGeometry(mw + 0.9, 2.2, mw + 0.9), craneMat, 0, 0, 0, false, false);
    collar.position.set(0, height * 0.65, 0);
    root.add(collar);

    const slew = new THREE.Group();
    slew.position.set(0, height, 0);
    slew.rotation.y = initAngle;

    addMesh(slew, makeRoundedBox(2.3, 1.5, 2.3, 0.08, 1), darkMat, 0, 0.75, 0, false, false);
    addMesh(slew, makeRoundedBox(1.8, 2.2, 1.5, 0.08, 1), craneMat, 1.55, 1.4, 0.5, false, false);
    addMesh(slew, new THREE.BoxGeometry(1.5, 1.2, 1.55), glassCabMat, 1.75, 1.65, 0.5, false, false);

    const peakH = 5.4;
    [[-0.7, 0.65], [0.7, 0.65], [-0.7, -0.65], [0.7, -0.65]].forEach(([px, pz]) => {
      const leg = addMesh(slew, new THREE.CylinderGeometry(0.11, 0.14, peakH * 1.08, 8), craneMat, px * 0.55, 1.4 + peakH * 0.5, pz * 0.55, false, false);
      leg.rotation.z = px * 0.19; leg.rotation.x = -pz * 0.19;
    });
    const tipLight = addMesh(slew, new THREE.SphereGeometry(0.28, 12, 12), beaconMat, 0, 1.4 + peakH + 0.3, 0, false, false);

    addMesh(slew, new THREE.BoxGeometry(jibLen, 0.24, 0.24), craneMat, jibLen * 0.5, 1.55, 0.65, false, false);
    addMesh(slew, new THREE.BoxGeometry(jibLen, 0.24, 0.24), craneMat, jibLen * 0.5, 1.55, -0.65, false, false);
    addMesh(slew, new THREE.BoxGeometry(jibLen, 0.26, 0.26), craneMat, jibLen * 0.5, 3.05, 0, false, false);
    for (let x = 2.0; x < jibLen; x += 3.0) {
      const d1 = addMesh(slew, new THREE.BoxGeometry(0.14, 1.75, 0.14), craneMat, x, 2.30, 0.32, false, false); d1.rotation.x = -0.38; d1.rotation.z = (Math.floor(x) % 2 === 0 ? 0.3 : -0.3);
      const d2 = addMesh(slew, new THREE.BoxGeometry(0.14, 1.75, 0.14), craneMat, x, 2.30, -0.32, false, false); d2.rotation.x = 0.38; d2.rotation.z = (Math.floor(x) % 2 === 0 ? -0.3 : 0.3);
    }

    const cjLen = 9.5;
    addMesh(slew, new THREE.BoxGeometry(cjLen, 0.55, 1.75), craneMat, -cjLen * 0.5, 1.65, 0, false, false);
    for (let c = 0; c < 4; c++) addMesh(slew, new THREE.BoxGeometry(1.1, 2.35, 2.05), concMat, -cjLen + 1.4 + c * 1.25, 2.45, 0, false, false);

    const makeCable = (x1, y1, z1, x2, y2, z2) => {
      const v1 = new THREE.Vector3(x1, y1, z1), v2 = new THREE.Vector3(x2, y2, z2);
      const geo = new THREE.CylinderGeometry(0.055, 0.055, v1.distanceTo(v2), 6);
      const m = new THREE.Mesh(geo, darkMat);
      m.position.copy(v1).add(v2).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());
      slew.add(m);
    };
    makeCable(0, 1.4 + peakH, 0, jibLen * 0.58, 3.05, 0);
    makeCable(0, 1.4 + peakH, 0, jibLen * 0.88, 3.05, 0);
    makeCable(0, 1.4 + peakH, 0, -cjLen + 1.0, 2.0, 0.65);
    makeCable(0, 1.4 + peakH, 0, -cjLen + 1.0, 2.0, -0.65);

    const trolley = new THREE.Group();
    trolley.position.set(jibLen * 0.55, 1.35, 0);
    addMesh(trolley, new THREE.BoxGeometry(1.4, 0.42, 1.55), darkMat, 0, 0, 0, false, false);
    const hoistCable = addMesh(trolley, new THREE.CylinderGeometry(0.05, 0.05, 14, 6), darkMat, 0, -7.0, 0, false, false);
    const hookGroup = new THREE.Group();
    hookGroup.position.set(0, -14.0, 0);
    addMesh(hookGroup, makeRoundedBox(0.85, 0.65, 0.45, 0.08, 1), craneMat, 0, 0, 0, false, false);
    addMesh(hookGroup, new THREE.BoxGeometry(3.8, 2.6, 0.14), new THREE.MeshPhysicalMaterial({ color: 0xbf784c, metalness: 0.45, roughness: 0.08, clearcoat: 1.0, envMapIntensity: 2.0 }), 0, -1.9, 0, false, false);
    addMesh(hookGroup, new THREE.BoxGeometry(4.0, 0.16, 0.26), darkMat, 0, -0.62, 0, false, false);
    trolley.add(hookGroup);
    slew.add(trolley);

    root.add(slew);
    return { root, slew, trolley, hoistCable, hookGroup, collar, tipLight, initAngle, jibLen };
  }

  // ===== VOLUMETRIC SOFT PINK -> WHITE CLOUDS (framed to flanks/upper sky so towers stay unobstructed!) =====
  function buildArchitecturalClouds(scene) {
    const group = new THREE.Group();
    const clouds = [];
    const puffGeo = new THREE.IcosahedronGeometry(1, 3);
    const matTop = new THREE.MeshStandardMaterial({ color: 0xffd2d6, emissive: 0x803e56, emissiveIntensity: 0.24, roughness: 0.96, metalness: 0.0, transparent: true, opacity: 0.92 });
    const matMid = new THREE.MeshStandardMaterial({ color: 0xd98aa0, emissive: 0x522e48, emissiveIntensity: 0.20, roughness: 0.97, metalness: 0.0, transparent: true, opacity: 0.88 });
    const matLow = new THREE.MeshStandardMaterial({ color: 0x826286, emissive: 0x2e223d, emissiveIntensity: 0.22, roughness: 0.98, metalness: 0.0, transparent: true, opacity: 0.84 });

    const specs = [
      // Foreground Act 1 sunset cloud bed (below/beside camera at y=36..48)
      [-20, 42, 16, 6.2], [18, 44, 16, 5.8], [-28, 36, 0, 7.2], [28, 38, -2, 7.0],
      [-9, 37, 8, 4.4], [11, 38, 6, 4.6],
      // Flanking high-altitude clouds — NEVER blocking Mercury/Federation/Evolution/OKO crowns!
      [-46, 36, -24, 9.6], [48, 38, -26, 9.2],
      [-58, 30, -48, 12.2], [58, 32, -50, 11.8],
      [-32, 48, -68, 11.0], [34, 50, -70, 10.6],
      [0, 56, -86, 13.5],
      [-42, 16, -20, 7.6], [44, 18, -22, 7.4],
      [-52, 8, -56, 11.5], [52, 9, -56, 11.5]
    ];
    specs.forEach(([x, y, z, s], idx) => {
      const cluster = new THREE.Group();
      const count = 7 + (idx % 3);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + hash(idx * 13 + i) * 0.9;
        const dist = i === 0 ? 0 : (0.56 + hash(idx * 7 + i * 3) * 0.72) * s;
        const r = (i === 0 ? 0.74 : 0.46 + hash(idx * 19 + i) * 0.30) * s;
        const py = (i === 0 ? 0.16 : (hash(idx * 23 + i) - 0.52) * 0.24) * s;
        const m = new THREE.Mesh(puffGeo, py > 0.05 * s ? matTop : (y < 24 ? matLow : matMid));
        m.position.set(Math.cos(ang) * dist, py, Math.sin(ang) * dist * 0.72);
        m.scale.set(r * 1.48, r * 0.52, r * 1.06);
        cluster.add(m);
      }
      cluster.position.set(x, y, z);
      cluster.userData = { baseX: x, baseY: y, phase: idx * 1.13, speed: 0.18 + (idx % 4) * 0.06 };
      group.add(cluster); clouds.push(cluster);
    });
    scene.add(group);
    return { group, clouds, matTop, matMid, matLow };
  }

  // Soft analytic radial glow shader (NO CanvasTexture!)
  function createSoftGlowMaterial(colorHex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(colorHex) },
        uOpacity: { value: 0.0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float a = pow(max(1.0 - d, 0.0), 2.4) * uOpacity; gl_FragColor = vec4(uColor, a); }'
    });
  }

  // ===== MOSCOW-CITY: CLEAN ARCHITECTURAL GEOMETRY, ZERO MOIRÉ, INFINITE HORIZON =====
  function buildMoscowCityWorld(scene) {
    const cityGroup = new THREE.Group();
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, -24, -32);

    // Rich anodized architectural metallic ribs & deep reflective skyscraper glass (zero pixel moire!)
    const steelRibMat     = new THREE.MeshStandardMaterial({ color: 0xc2cbd6, metalness: 0.90, roughness: 0.10, envMapIntensity: 0.95 });
    const copperRibMat    = new THREE.MeshStandardMaterial({ color: 0xb86a38, metalness: 0.90, roughness: 0.10, envMapIntensity: 1.00 });
    const bronzeRibMat    = new THREE.MeshStandardMaterial({ color: 0x241914, metalness: 0.90, roughness: 0.10, envMapIntensity: 0.90 });
    const rawCoreMat      = new THREE.MeshStandardMaterial({ color: 0x6d7279, roughness: 0.90, metalness: 0.04 });
    const stoneTrimMat    = new THREE.MeshStandardMaterial({ color: 0x9aa2ad, roughness: 0.48, metalness: 0.18 });
    const darkMetalMat    = new THREE.MeshStandardMaterial({ color: 0x1a1e26, metalness: 0.90, roughness: 0.12, envMapIntensity: 0.90 });

    // Rich saturated architectural glazing (deep copper Mercury, royal-blue Federation, cool sapphire OKO!)
    const mercuryGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xa64e24, metalness: 0.58, roughness: 0.08,
      ior: 1.5, reflectivity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.05,
      envMapIntensity: 1.05
    });
    const fedGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x2c6ca8, metalness: 0.56, roughness: 0.08,
      ior: 1.5, reflectivity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.05,
      envMapIntensity: 1.00
    });
    const evoGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x4282b8, metalness: 0.56, roughness: 0.07,
      ior: 1.5, reflectivity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.04,
      envMapIntensity: 1.05
    });
    const okoGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x223b58, metalness: 0.60, roughness: 0.08,
      ior: 1.5, reflectivity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.05,
      envMapIntensity: 0.98
    });
    const eurGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x4d382d, metalness: 0.58, roughness: 0.09,
      ior: 1.5, reflectivity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.05,
      envMapIntensity: 0.95
    });
    const warmStripMat = new THREE.MeshBasicMaterial({ color: 0xffe0b0 });
    const beaconMat    = new THREE.MeshBasicMaterial({ color: 0xff4234 });

    // --- Hero Mercury City Tower (built floor-by-floor with real 3D copper mullions!) ---
    const coreH = 66.0;
    const coreMesh = addMesh(heroGroup, makeRoundedBox(6.8, coreH, 5.4, 0.12, 1), rawCoreMat, 0, coreH * 0.5, 0, true, true);

    const totalLevels = 14;
    const slabH = 4.6;
    const buildLevels = [];
    for (let i = 0; i < totalLevels; i++) {
      const yBase = i * slabH + 2.3;
      const taper = i < 8 ? 1.0 : (i < 11 ? 0.88 : 0.74);
      const w = 13.2 * taper, d = 10.2 * taper;
      const lvl = new THREE.Group();
      lvl.position.set(0, yBase, 0);

      // Concrete slab + 4 corner copper-bronze structural columns
      const slab = addMesh(lvl, new THREE.BoxGeometry(w, 0.36, d), rawCoreMat, 0, -slabH * 0.5 + 0.18, 0, false, true);
      [[-w*0.48, -d*0.48], [w*0.48, -d*0.48], [-w*0.48, d*0.48], [w*0.48, d*0.48]].forEach(([cx, cz]) => {
        addMesh(lvl, new THREE.BoxGeometry(0.46, slabH, 0.46), bronzeRibMat, cx, 0, cz, false, false);
      });

      // Smooth reflective copper glass tier + real 3D vertical/horizontal metallic ribs!
      const glassGroup = new THREE.Group();
      addMesh(glassGroup, makeRoundedBox(w + 0.06, slabH - 0.16, d + 0.06, 0.12, 1), mercuryGlassMat, 0, 0, 0, true, true);
      // Generous wide-spaced real mullions (never sub-pixel -> ZERO moiré!)
      addCurtainMullionsBox(glassGroup, w + 0.08, slabH - 0.16, d + 0.08, copperRibMat, 4, 0, 0.24, 0.14, 0);
      // Subtle recessed warm interior ceiling glow band on alternate inhabited tiers
      if (i % 3 === 1 || i === 12) {
        const emBand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.10, 0.22, d + 0.10), warmStripMat);
        emBand.position.set(0, slabH * 0.22, 0);
        glassGroup.add(emBand);
      }
      lvl.add(glassGroup);

      const bandTrim = addMesh(lvl, new THREE.BoxGeometry(w + 0.44, 0.32, d + 0.44), bronzeRibMat, 0, slabH * 0.5 - 0.14, 0, false, false);
      lvl.userData = { glassShell: glassGroup, bandTrim, slab, idx: i };
      heroGroup.add(lvl);
      buildLevels.push(lvl);
    }

    // Blue-grey ACS climbing formwork protective shroud
    const formwork = new THREE.Mesh(
      new THREE.BoxGeometry(13.9, 5.2, 10.9),
      new THREE.MeshStandardMaterial({ color: 0x3b6896, roughness: 0.58, metalness: 0.28, transparent: true, opacity: 0.80 })
    );
    formwork.position.set(0, 12, 0);
    heroGroup.add(formwork);

    // Orange exterior construction elevator hoist
    const hoistRail = addMesh(heroGroup, new THREE.BoxGeometry(0.34, 58, 0.34), bronzeRibMat, -7.1, 29, 0.4, false, false);
    const hoistCab  = addMesh(heroGroup, makeRoundedBox(1.5, 2.4, 1.8, 0.08, 1), new THREE.MeshStandardMaterial({ color: 0xe07026, roughness: 0.42, metalness: 0.45 }), -7.75, 16, 0.4, false, false);

    // Stepped copper crown + clean LED media halo + beacons
    const crownGroup = new THREE.Group();
    addMesh(crownGroup, makeRoundedBox(10.2, 0.62, 8.2, 0.10, 2), copperRibMat, 0, totalLevels * slabH + 0.32, 0, false, false);
    addMesh(crownGroup, makeRoundedBox(9.9, 1.65, 7.9, 0.12, 1), warmStripMat, 0, totalLevels * slabH - 1.15, 0, false, false);
    [-3.6, 3.6].forEach(bx => {
      addMesh(crownGroup, new THREE.CylinderGeometry(0.07, 0.09, 1.8, 8), bronzeRibMat, bx, totalLevels * slabH + 1.3, 2.4, false, false);
      addMesh(crownGroup, new THREE.SphereGeometry(0.22, 10, 10), beaconMat, bx, totalLevels * slabH + 2.2, 2.4, false, false);
    });
    heroGroup.add(crownGroup);

    // 4 click-ONLY selectable floor bands + smooth analytic glow planes (no CanvasTexture!)
    const floorBands = {}; const rayTargets = [];
    FLOOR_TIERS.forEach(ft => {
      const localY = ft.y - heroGroup.position.y;
      const w = localY > 50 ? 10.3 : (localY > 36 ? 12.1 : 13.8);
      const d = localY > 50 ? 8.1  : (localY > 36 ? 9.5  : 10.8);
      const glowMat = new THREE.MeshStandardMaterial({ color: 0xffd796, emissive: 0xffaa44, emissiveIntensity: 0, roughness: 0.16, metalness: 0.15, transparent: true, opacity: 0 });
      const band = new THREE.Mesh(makeRoundedBox(w, 2.55, d, 0.12, 2), glowMat);
      band.position.set(0, localY, 0); band.userData = { tierId: ft.id };
      heroGroup.add(band); rayTargets.push(band);

      const haloMat = createSoftGlowMaterial(0xffc070);
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), haloMat);
      halo.position.set(0, localY, 6.2);
      heroGroup.add(halo);

      const rimMat = new THREE.MeshBasicMaterial({ color: 0xffe8bc, transparent: true, opacity: 0 });
      heroGroup.add(addMesh(heroGroup, new THREE.BoxGeometry(w + 0.36, 0.14, d + 0.36), rimMat, 0, localY + 1.32, 0, false, false));
      heroGroup.add(addMesh(heroGroup, new THREE.BoxGeometry(w + 0.36, 0.14, d + 0.36), rimMat, 0, localY - 1.32, 0, false, false));
      floorBands[ft.id] = { band, glowMat, halo, haloMat, rimMat, localY, worldY: ft.y, cur: 0, rimCur: 0 };
    });
    const floorLight = new THREE.PointLight(0xffb860, 0, 40, 1.5);
    floorLight.position.set(0, 36, 9.8); heroGroup.add(floorLight);
    cityGroup.add(heroGroup);

    // ===== 3 ANIMATED YELLOW LIEBHERR/POTAIN TOWER CRANES =====
    const craneYellow = new THREE.MeshStandardMaterial({ color: 0xf2b418, metalness: 0.45, roughness: 0.30, envMapIntensity: 1.3 });
    const craneConc   = new THREE.MeshStandardMaterial({ color: 0x9ca0a6, roughness: 0.85 });
    const craneCabGl  = new THREE.MeshPhysicalMaterial({ color: 0x9dc6e6, metalness: 0.35, roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.72 });
    const cranes = [
      buildYellowTowerCrane(74, 24,  9.4, -26.2,  2.3, craneYellow, darkMetalMat, craneConc, craneCabGl, beaconMat),
      buildYellowTowerCrane(66, 20, -9.9, -36.5, -0.7, craneYellow, darkMetalMat, craneConc, craneCabGl, beaconMat),
      buildYellowTowerCrane(58, 18,  2.2, -42.8,  1.2, craneYellow, darkMetalMat, craneConc, craneCabGl, beaconMat)
    ];
    cranes.forEach(c => cityGroup.add(c.root));

    // ===== INFINITE HORIZON URBAN BASE (grounded slate fading seamlessly into FogExp2!) =====
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x6c7480, roughness: 0.90, metalness: 0.04, envMapIntensity: 0.25
    });
    const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), groundMat);
    groundPlane.rotation.x = -Math.PI * 0.5;
    groundPlane.position.set(0, -24, 0);
    groundPlane.receiveShadow = true;
    cityGroup.add(groundPlane);

    const groundGroup = new THREE.Group();
    cityGroup.add(groundGroup);

    // ===== EXACT ANALYTIC MOSKVA RIVER (strictly SOUTH of Moscow-City! Zero buildings or apartment on water!) =====
    const riverCenterZ = x => 2.0 + Math.sin(x * 0.018) * 5.0 - x * 0.03;
    const riverHalfW   = x => 9.2 + Math.cos(x * 0.024) * 1.2;
    const isInRiver    = (x, z, pad = 2.5) => Math.abs(z - riverCenterZ(x)) < (riverHalfW(x) + pad);

    const buildRiverShape = (extraW = 0) => {
      const sh = new THREE.Shape();
      const segs = 48, x0 = -240, x1 = 240;
      for (let i = 0; i <= segs; i++) {
        const x = x0 + (i / segs) * (x1 - x0);
        const y = -(riverCenterZ(x) - (riverHalfW(x) + extraW)); // rotation.x=-PI/2 maps (x,y)->(x,0,-y)
        if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
      }
      for (let i = segs; i >= 0; i--) {
        const x = x0 + (i / segs) * (x1 - x0);
        const y = -(riverCenterZ(x) + (riverHalfW(x) + extraW));
        sh.lineTo(x, y);
      }
      sh.closePath();
      return sh;
    };

    const riverMat = new THREE.MeshPhysicalMaterial({
      color: 0x163d60, metalness: 0.48, roughness: 0.07,
      ior: 1.33, reflectivity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.04,
      envMapIntensity: 1.15
    });
    const river = new THREE.Mesh(new THREE.ShapeGeometry(buildRiverShape(0), 24), riverMat);
    river.rotation.x = -Math.PI * 0.5;
    river.position.set(0, -23.42, 0);
    groundGroup.add(river);

    const graniteMat = new THREE.MeshStandardMaterial({ color: 0x6f737a, roughness: 0.72, metalness: 0.14 });
    const embRim = new THREE.Mesh(new THREE.ExtrudeGeometry(buildRiverShape(1.5), { depth: 0.65, bevelEnabled: false }), graniteMat);
    embRim.rotation.x = -Math.PI * 0.5;
    embRim.position.set(0, -24.15, 0);
    groundGroup.add(embRim);

    const embGlow = new THREE.MeshBasicMaterial({ color: 0xffe0aa });
    for (let i = -72; i <= 72; i += 6.5) {
      const cz = riverCenterZ(i), hw = riverHalfW(i);
      addMesh(groundGroup, new THREE.BoxGeometry(0.45, 0.30, 0.45), embGlow, i, -23.22, cz - hw - 1.1, false, false);
      addMesh(groundGroup, new THREE.BoxGeometry(0.45, 0.30, 0.45), embGlow, i, -23.22, cz + hw + 1.1, false, false);
    }

    const boatGroup = new THREE.Group();
    addMesh(boatGroup, makeRoundedBox(6.8, 0.9, 2.0, 0.35, 1), new THREE.MeshStandardMaterial({ color: 0xf0f2f5, roughness: 0.32 }), 0, 0.45, 0, false, false);
    addMesh(boatGroup, makeRoundedBox(4.8, 0.75, 1.6, 0.15, 1), warmStripMat, 0, 1.05, 0, false, false);
    addMesh(boatGroup, new THREE.BoxGeometry(5.1, 0.18, 1.85), darkMetalMat, 0, 1.48, 0, false, false);
    groundGroup.add(boatGroup);

    // 2. Smooth Matte Parks (strictly on dry banks outside river!) + 180+ Instanced 3D Trees
    const parkMat = new THREE.MeshStandardMaterial({ color: 0x316235, roughness: 0.94, metalness: 0.0 });
    const plazaMat = new THREE.MeshStandardMaterial({ color: 0x6f7580, roughness: 0.82, metalness: 0.06 });
    const southPark = new THREE.Mesh(new THREE.BoxGeometry(160, 0.35, 11), parkMat);
    southPark.position.set(0, -23.80, 22.0); groundGroup.add(southPark);
    const northPark = new THREE.Mesh(new THREE.BoxGeometry(140, 0.35, 6.2), parkMat);
    northPark.position.set(0, -23.80, -16.8); groundGroup.add(northPark);
    const westPark = new THREE.Mesh(new THREE.BoxGeometry(36, 0.35, 38), parkMat);
    westPark.position.set(-60, -23.80, -40); groundGroup.add(westPark);
    const eastPark = new THREE.Mesh(new THREE.BoxGeometry(34, 0.35, 36), parkMat);
    eastPark.position.set(58, -23.80, -40); groundGroup.add(eastPark);
    // Solid granite Moscow-City plaza (z in [-61, -25] — completely NORTH of river & northPark!)
    const cityPlaza = new THREE.Mesh(new THREE.BoxGeometry(92, 0.55, 36), plazaMat);
    cityPlaza.position.set(0, -23.75, -43); groundGroup.add(cityPlaza);

    const treeCoords = [];
    for (let i = 0; i < 68; i++) {
      const tx = -64 + hash(i * 11.3) * 128, tz = 17.5 + hash(i * 19.7) * 8.0;
      if (!isInRiver(tx, tz, 2.2)) treeCoords.push([tx, tz, 0.95 + hash(i * 7.1) * 1.15]);
    }
    for (let i = 0; i < 42; i++) {
      const tx = -54 + hash(i * 13.9) * 108, tz = -19.2 + hash(i * 23.1) * 4.8;
      if (!isInRiver(tx, tz, 2.2)) treeCoords.push([tx, tz, 0.85 + hash(i * 5.3) * 0.95]);
    }
    for (let i = 0; i < 44; i++) {
      const tx = -72 + hash(i * 17.1) * 26, tz = -56 + hash(i * 29.3) * 32;
      if (!isInRiver(tx, tz, 2.2)) treeCoords.push([tx, tz, 1.0 + hash(i * 3.7) * 1.3]);
    }
    for (let i = 0; i < 28; i++) {
      const tx = 44 + hash(i * 7.7) * 28, tz = -56 + hash(i * 31.1) * 32;
      if (!isInRiver(tx, tz, 2.2)) treeCoords.push([tx, tz, 0.9 + hash(i * 9.3) * 1.2]);
    }
    const crownGeo = new THREE.IcosahedronGeometry(1.45, 2);
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.2, 8);
    const treeCrownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0.0 });
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x524034, roughness: 0.92 });
    const crownInst = new THREE.InstancedMesh(crownGeo, treeCrownMat, treeCoords.length);
    const trunkInst = new THREE.InstancedMesh(trunkGeo, treeTrunkMat, treeCoords.length);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    treeCoords.forEach(([tx, tz, ts], i) => {
      dummy.position.set(tx, -22.8, tz); dummy.scale.setScalar(ts); dummy.updateMatrix(); trunkInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(tx, -21.2 + ts * 0.6, tz);
      dummy.scale.set(ts * (0.9 + hash(i) * 0.3), ts * (0.85 + hash(i + 7) * 0.4), ts * (0.9 + hash(i + 3) * 0.3));
      dummy.rotation.y = hash(i * 3.3) * Math.PI; dummy.updateMatrix(); crownInst.setMatrixAt(i, dummy.matrix);
      const tone = 0.78 + hash(i * 5.9) * 0.38;
      tmpCol.setRGB(0.14 * tone, 0.34 * tone, 0.16 * tone);
      crownInst.setColorAt(i, tmpCol);
    });
    crownInst.instanceMatrix.needsUpdate = true; if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
    trunkInst.instanceMatrix.needsUpdate = true;
    groundGroup.add(crownInst, trunkInst);

    // 3. Smooth Asphalt Avenues strictly outside river embankments + Moving Cars
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.78, metalness: 0.08 });
    const kutuzRoad = new THREE.Mesh(new THREE.BoxGeometry(240, 0.25, 7.2), roadMat);
    kutuzRoad.position.set(0, -23.78, 30.5); groundGroup.add(kutuzRoad);
    const nabRoad = new THREE.Mesh(new THREE.BoxGeometry(240, 0.25, 5.2), roadMat);
    nabRoad.position.set(0, -23.78, -22.5); groundGroup.add(nabRoad);

    const carGeo = new THREE.BoxGeometry(1.6, 0.34, 0.58);
    const carWhite = new THREE.MeshBasicMaterial({ color: 0xfff4de });
    const carRed   = new THREE.MeshBasicMaterial({ color: 0xff5a48 });
    const cars = [];
    for (let i = 0; i < 28; i++) {
      const onKutuz = i < 16;
      const dir = i % 2 === 0 ? 1 : -1;
      const m = new THREE.Mesh(carGeo, dir > 0 ? carWhite : carRed);
      m.position.set(-76 + hash(i * 17.3) * 152, -23.42, (onKutuz ? 30.5 : -22.5) + dir * 1.4);
      groundGroup.add(m);
      cars.push({ mesh: m, dir, speed: 12 + hash(i * 9.1) * 10, baseZ: onKutuz ? 30.5 : -22.5, slope: 0.0, lane: dir * 1.4, x: m.position.x });
    }

    // 4. Clean Architectural Midground Residential Blocks (strictly DRY LAND — zero blocks on river!)
    const blockMats = [
      new THREE.MeshStandardMaterial({ color: 0x8f857b, roughness: 0.76, metalness: 0.06 }),
      new THREE.MeshStandardMaterial({ color: 0x6d7785, roughness: 0.74, metalness: 0.12 }),
      new THREE.MeshStandardMaterial({ color: 0x8a7066, roughness: 0.78, metalness: 0.06 })
    ];
    const bandGlassDark = new THREE.MeshStandardMaterial({ color: 0x26394e, metalness: 0.82, roughness: 0.14, envMapIntensity: 0.9 });
    for (let i = 0; i < 56; i++) {
      const zone = i < 24 ? 'south' : (i < 40 ? 'east' : 'west');
      let bx, bz;
      if (zone === 'south') { bx = -80 + hash(i * 11.7) * 160; bz = 38 + hash(i * 23.3) * 38; }
      else if (zone === 'east') { bx = 48 + hash(i * 13.1) * 46; bz = -68 + hash(i * 29.7) * 120; }
      else { bx = -94 + hash(i * 17.9) * 42; bz = -68 + hash(i * 31.3) * 120; }
      const bw = 6.5 + hash(i * 5.7) * 9.0, bd = 6.0 + hash(i * 8.9) * 8.0, bh = 7.0 + hash(i * 3.1) * 15.0;
      if (isInRiver(bx, bz, Math.max(bw, bd) * 0.5 + 4.5)) continue;
      if (Math.abs(bz - 30.5) < bd * 0.5 + 4.5 || Math.abs(bz + 22.5) < bd * 0.5 + 3.5) continue;
      addMesh(groundGroup, makeRoundedBox(bw, bh, bd, 0.14, 1), blockMats[i % 3], bx, -24 + bh * 0.5, bz, false, false);
      const bands = Math.max(2, Math.floor(bh / 5.2));
      for (let b = 0; b < bands; b++) {
        addMesh(groundGroup, new THREE.BoxGeometry(bw + 0.14, 0.85, bd + 0.14), bandGlassDark, bx, -24 + (b + 0.65) * (bh / bands), bz, false, false);
      }
      addMesh(groundGroup, new THREE.BoxGeometry(bw + 0.45, 0.48, bd + 0.45), graniteMat, bx, -24 + bh + 0.24, bz, false, false);
    }

    // 4b. Infinite Horizon Moscow City Ring (220 blocks, strictly excluded from river bend!)
    const ringGeo = new THREE.BoxGeometry(1, 1, 1);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.12 });
    const ringCoords = [];
    for (let i = 0; i < 320 && ringCoords.length < 220; i++) {
      const ang = (i / 320) * Math.PI * 2 + hash(i * 4.3) * 0.12;
      const dist = 100 + hash(i * 19.1) * 320;
      const rx = Math.cos(ang) * dist;
      const rz = Math.sin(ang) * dist - 24;
      const rw = 8 + hash(i * 7.3) * 20;
      const rd = 8 + hash(i * 11.9) * 18;
      const rh = 6 + Math.pow(hash(i * 23.7), 1.6) * 34;
      if (isInRiver(rx, rz, Math.max(rw, rd) * 0.55 + 6.0)) continue;
      ringCoords.push([rx, rz, rw, rd, rh, i]);
    }
    const ringInst = new THREE.InstancedMesh(ringGeo, ringMat, ringCoords.length);
    ringCoords.forEach(([rx, rz, rw, rd, rh, srcIdx], idx) => {
      dummy.position.set(rx, -24 + rh * 0.5, rz);
      dummy.scale.set(rw, rh, rd);
      dummy.rotation.y = hash(srcIdx * 3.1) * Math.PI * 0.5;
      dummy.updateMatrix();
      ringInst.setMatrixAt(idx, dummy.matrix);
      const t = 0.46 + hash(srcIdx * 13.3) * 0.20;
      tmpCol.setRGB(t * 0.90, t * 0.96, t * 1.04);
      ringInst.setColorAt(idx, tmpCol);
    });
    ringInst.instanceMatrix.needsUpdate = true; if (ringInst.instanceColor) ringInst.instanceColor.needsUpdate = true;
    groundGroup.add(ringInst);

    // 5. Bagration Bridge (exact span over analytic river centerline!)
    const brX = -14, brZ = riverCenterZ(brX);
    const bridge = new THREE.Group();
    bridge.position.set(brX, -20.5, brZ);
    addMesh(bridge, makeRoundedBox(5.2, 2.2, 25.5, 0.45, 2), new THREE.MeshPhysicalMaterial({ color: 0xc2d8ec, metalness: 0.35, roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.86, envMapIntensity: 1.6 }), 0, 0, 0, false, false);
    addMesh(bridge, new THREE.BoxGeometry(5.6, 0.42, 26.2), copperRibMat, 0, -1.15, 0, false, false);
    addMesh(bridge, new THREE.BoxGeometry(5.6, 0.42, 26.2), copperRibMat, 0,  1.15, 0, false, false);
    [-6.5, 0, 6.5].forEach(pz => addMesh(bridge, new THREE.CylinderGeometry(0.95, 1.15, 4.2, 14), graniteMat, 0, -2.5, pz, false, false));
    [-12.2, 12.2].forEach(pz => addMesh(bridge, new THREE.BoxGeometry(5.8, 3.8, 1.8), graniteMat, 0, -2.2, pz, false, false));
    for (let bz = -10; bz <= 10; bz += 4) addMesh(bridge, new THREE.BoxGeometry(5.9, 2.7, 0.30), bronzeRibMat, 0, 0, bz, false, false);
    groundGroup.add(bridge);

    // 6. Afimall City Podium + Smooth Geodesic Glass Dome (real metallic arch ribs, zero wireframe!)
    const afimall = new THREE.Group();
    afimall.position.set(-1.5, -23.5, -49.5);
    addMesh(afimall, makeRoundedBox(36, 7.5, 20, 0.4, 1), new THREE.MeshStandardMaterial({ color: 0x565e6d, metalness: 0.55, roughness: 0.32 }), 0, 3.75, 0, false, false);
    addMesh(afimall, new THREE.BoxGeometry(36.8, 0.52, 20.8), steelRibMat, 0, 7.5, 0, false, false);
    const domeGlass = new THREE.Mesh(
      new THREE.SphereGeometry(8.5, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.46),
      new THREE.MeshPhysicalMaterial({ color: 0x9ac6e8, emissive: 0xffd59e, emissiveIntensity: 0.16, metalness: 0.35, roughness: 0.06, clearcoat: 1.0, transparent: true, opacity: 0.90, envMapIntensity: 2.1 })
    );
    domeGlass.position.set(0, 7.0, 0); domeGlass.scale.set(1.55, 0.42, 0.92); afimall.add(domeGlass);
    for (let a = 0; a < 6; a++) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(8.55, 0.14, 8, 28, Math.PI), steelRibMat);
      arch.position.set(0, 7.0, 0); arch.rotation.y = (a / 6) * Math.PI; arch.scale.set(1.55, 0.42, 0.92);
      afimall.add(arch);
    }
    groundGroup.add(afimall);

    // 7. ICONIC MOSCOW-CITY SKYSCRAPERS (ALL clean smooth glass + REAL 3D metallic ribs metalness 0.9, roughness 0.1!)
    const sibGroup = new THREE.Group();

    // Federation Vostok & Zapad (sky-blue rounded sails + real horizontal aluminum belt rings + spires!)
    addMesh(sibGroup, makeRoundedBox(24, 6.5, 14, 0.4, 1), stoneTrimMat, -24, -20.8, -42, false, false);
    const vEast = addMesh(sibGroup, new THREE.CylinderGeometry(5.4, 6.0, 76, 32), fedGlassMat, -19.5, 14, -40, false, false); vEast.scale.set(1.0, 1.0, 0.72);
    for (let ry = -16; ry <= 51; ry += 7.4) {
      addMesh(sibGroup, new THREE.CylinderGeometry(5.58 + (51 - ry) * 0.008, 5.58 + (51 - ry) * 0.008, 0.42, 32), steelRibMat, -19.5, ry, -40, false, false).scale.set(1.0, 1.0, 0.72);
    }
    addMesh(sibGroup, new THREE.CylinderGeometry(5.72, 5.72, 0.8, 32), warmStripMat, -19.5, 48.2, -40, false, false).scale.set(1.0, 1.0, 0.72);

    const vWest = addMesh(sibGroup, new THREE.CylinderGeometry(4.8, 5.4, 55, 30), fedGlassMat, -29.5, 3.5, -44, false, false); vWest.scale.set(1.0, 1.0, 0.74);
    for (let ry = -18; ry <= 30; ry += 7.4) {
      addMesh(sibGroup, new THREE.CylinderGeometry(4.95 + (30 - ry) * 0.01, 4.95 + (30 - ry) * 0.01, 0.40, 30), steelRibMat, -29.5, ry, -44, false, false).scale.set(1.0, 1.0, 0.74);
    }
    [-19.5, -29.5].forEach((mx, i) => {
      const mh = i === 0 ? 52.5 : 31.5;
      addMesh(sibGroup, new THREE.CylinderGeometry(0.11, 0.18, 4.8, 8), steelRibMat, mx, mh + 2.4, i === 0 ? -40 : -44, false, false);
      addMesh(sibGroup, new THREE.SphereGeometry(0.24, 10, 10), beaconMat, mx, mh + 4.8, i === 0 ? -40 : -44, false, false);
    });

    // Evolution Tower (true 90° twisted smooth glass + silver steel double-helix corner ribs + crown arch!)
    const evo = new THREE.Group(); evo.position.set(18.5, -24, -39);
    for (let i = 0; i < 18; i++) {
      const ang = (i / 17) * (Math.PI * 0.5);
      const seg = addMesh(evo, makeRoundedBox(7.8, 3.05, 7.8, 0.22, 1), evoGlassMat, 0, i * 2.95 + 1.5, 0, false, false);
      seg.rotation.y = ang;
      if (i % 2 === 0) {
        const rim = addMesh(evo, new THREE.BoxGeometry(8.1, 0.26, 8.1), steelRibMat, 0, i * 2.95 + 2.95, 0, false, false);
        rim.rotation.y = ang;
      }
      [[-4.05, -4.05], [4.05, -4.05], [-4.05, 4.05], [4.05, 4.05]].forEach(([rx, rz]) => {
        const rib = addMesh(evo, new THREE.BoxGeometry(0.42, 3.18, 0.42), steelRibMat,
          rx * Math.cos(ang) + rz * Math.sin(ang), i * 2.95 + 1.5, -rx * Math.sin(ang) + rz * Math.cos(ang), false, false);
        rib.rotation.y = ang;
      });
    }
    const evoCrown = addMesh(evo, new THREE.TorusGeometry(4.2, 0.38, 10, 28, Math.PI), steelRibMat, 0, 53.5, 0, false, false);
    evoCrown.rotation.y = Math.PI * 0.25;
    sibGroup.add(evo);

    // OKO South & North (smooth faceted crystal glass + real 3D steel curtain mullions + glowing sky rim!)
    const okoSGroup = new THREE.Group(); okoSGroup.position.set(31, 10, -35); okoSGroup.rotation.y = -0.18;
    addMesh(okoSGroup, makeRoundedBox(10.5, 68, 8.2, 0.16, 1), okoGlassMat, 0, 0, 0, false, false);
    addCurtainMullionsBox(okoSGroup, 10.5, 68, 8.2, steelRibMat, 4, 9, 0.26, 0.15, 0);
    addMesh(okoSGroup, new THREE.BoxGeometry(10.9, 0.9, 8.6), warmStripMat, 0, 33.2, 0, false, false);
    sibGroup.add(okoSGroup);

    const okoNGroup = new THREE.Group(); okoNGroup.position.set(36.5, 0, -45); okoNGroup.rotation.y = 0.25;
    addMesh(okoNGroup, makeRoundedBox(8.6, 48, 7.6, 0.16, 1), okoGlassMat, 0, 0, 0, false, false);
    addCurtainMullionsBox(okoNGroup, 8.6, 48, 7.6, steelRibMat, 3, 6, 0.26, 0.14, 0);
    sibGroup.add(okoNGroup);

    // Imperia Tower (shifted cleanly north of river & west of panoramic window canyon!)
    const imp = addMesh(sibGroup, new THREE.CylinderGeometry(5.6, 5.6, 50, 32), fedGlassMat, -22.5, 1, -30, false, false); imp.scale.set(1.35, 1, 0.65);
    for (let ly = -20; ly <= 25; ly += 6.4) {
      addMesh(sibGroup, new THREE.CylinderGeometry(5.80, 5.80, 0.46, 32), steelRibMat, -22.5, ly, -30, false, false).scale.set(1.35, 1, 0.65);
    }
    [-5.8, -2.9, 0, 2.9, 5.8].forEach(ox => addMesh(sibGroup, new THREE.BoxGeometry(0.58, 50.8, 0.48), stoneTrimMat, -22.5 + ox, 1, -26.2, false, false));

    // Eurasia Tower & Naberezhnaya Tower C (smooth glass + real 3D bronze/steel mullions!)
    const eurG = new THREE.Group(); eurG.position.set(25.5, 7, -50);
    addMesh(eurG, makeRoundedBox(9.2, 62, 8.0, 0.16, 1), eurGlassMat, 0, 0, 0, false, false);
    addCurtainMullionsBox(eurG, 9.2, 62, 8.0, copperRibMat, 3, 8, 0.26, 0.14, 0);
    addMesh(eurG, makeRoundedBox(7.2, 12, 6.4, 0.14, 1), eurGlassMat, 0, 36, 0, false, false);
    addMesh(eurG, new THREE.BoxGeometry(0.32, 62, 0.32), warmStripMat, -4.5, 0, 4.0, false, false);
    sibGroup.add(eurG);

    const nabG = new THREE.Group(); nabG.position.set(-3.5, 4, -56);
    addMesh(nabG, makeRoundedBox(8.6, 56, 7.6, 0.20, 1), okoGlassMat, 0, 0, 0, false, false);
    addCurtainMullionsBox(nabG, 8.6, 56, 7.6, steelRibMat, 3, 7, 0.24, 0.14, 0);
    addMesh(nabG, makeRoundedBox(6.8, 12, 6.0, 0.16, 1), okoGlassMat, 0, 32, 0, false, false);
    sibGroup.add(nabG);

    // Flank smooth architectural towers — ALL strictly NORTH of river & nabRoad (z <= -29)!
    [
      [-44, -56, 11, 46, 9, okoGlassMat], [-11, -64, 10, 44, 8.5, fedGlassMat],
      [12, -62, 9, 46, 8, okoGlassMat], [44, -58, 12, 52, 9, evoGlassMat],
      [-48, -36, 8.5, 42, 7.5, okoGlassMat], [-40, -32, 9.5, 52, 8.2, fedGlassMat],
      [42, -31, 8.5, 28, 7.5, okoGlassMat], [-34, -30, 7.2, 24, 6.5, evoGlassMat]
    ].forEach(([x, z, w, h, d, m]) => {
      const g = new THREE.Group(); g.position.set(x, -24 + h * 0.5, z);
      addMesh(g, makeRoundedBox(w, h, d, 0.20, 1), m, 0, 0, 0, false, false);
      addCurtainMullionsBox(g, w, h, d, steelRibMat, 0, Math.max(4, Math.round(h / 7.5)), 0.28, 0.14, 0);
      sibGroup.add(g);
    });

    // Subtle inhabited warm office horizon glow bands on Imperia & Federation facing the apartment canyon
    const officeBandMat = new THREE.MeshBasicMaterial({ color: 0xffe4be, transparent: true, opacity: 0.48 });
    [-8, 0, 8, 16].forEach(oy => {
      const ib = new THREE.Mesh(new THREE.CylinderGeometry(5.68, 5.68, 0.36, 32), officeBandMat);
      ib.position.set(-22.5, oy, -30); ib.scale.set(1.35, 1, 0.65); sibGroup.add(ib);
    });
    [-4, 10, 24, 38].forEach(oy => {
      const fb = new THREE.Mesh(new THREE.CylinderGeometry(5.52, 5.52, 0.42, 32), officeBandMat);
      fb.position.set(-19.5, oy, -40); fb.scale.set(1.0, 1, 0.72); sibGroup.add(fb);
    });

    // Iconic distant Ostankino TV Tower silhouette on northern horizon (same clean moire-free 3D style!)
    const ost = new THREE.Group(); ost.position.set(-48, -24, -145);
    addMesh(ost, new THREE.CylinderGeometry(0.95, 3.8, 62, 16), stoneTrimMat, 0, 31, 0, false, false);
    addMesh(ost, new THREE.CylinderGeometry(2.6, 2.2, 4.0, 16), stoneTrimMat, 0, 46, 0, false, false);
    addMesh(ost, new THREE.CylinderGeometry(0.18, 0.72, 24, 12), steelRibMat, 0, 74, 0, false, false);
    addMesh(ost, new THREE.SphereGeometry(0.45, 10, 10), beaconMat, 0, 86, 0, false, false);
    sibGroup.add(ost);

    // ===== LIVE MOSCOW-CITY EXTERIOR PANORAMIC ELEVATORS (visible right outside kitchen & living-room windows!) =====
    const mediaLedMat = new THREE.MeshBasicMaterial({ color: 0xffecd0 });
    const elevCabMat  = new THREE.MeshStandardMaterial({ color: 0xffe4b8, emissive: 0xffb85e, emissiveIntensity: 1.55, roughness: 0.20, metalness: 0.25 });
    const elevRailMat = new THREE.MeshStandardMaterial({ color: 0x20242c, metalness: 0.85, roughness: 0.22 });
    const elevators = [];
    [
      // Imperia east facade (directly visible outside west living-room window at 90%!)
      { x: -14.7, z: -30.0, yMin: -20, yMax: 23, speed: 0.44, phase: 0.2 },
      // Federation Vostok east facade (visible through left/north corner window at 90%!)
      { x: -13.6, z: -40.0, yMin: -18, yMax: 48, speed: 0.36, phase: 1.8 },
      // Evolution west facade (visible straight outside east kitchen window at 85%!)
      { x:  13.4, z: -39.0, yMin: -20, yMax: 26, speed: 0.48, phase: 3.1 },
      // OKO South west facade (also visible outside east kitchen window!)
      { x:  25.2, z: -35.0, yMin: -18, yMax: 40, speed: 0.32, phase: 4.5 }
    ].forEach(cfg => {
      const h = cfg.yMax - cfg.yMin;
      addMesh(sibGroup, new THREE.BoxGeometry(0.14, h, 0.14), elevRailMat, cfg.x, (cfg.yMin + cfg.yMax) * 0.5, cfg.z - 0.55, false, false);
      addMesh(sibGroup, new THREE.BoxGeometry(0.14, h, 0.14), elevRailMat, cfg.x, (cfg.yMin + cfg.yMax) * 0.5, cfg.z + 0.55, false, false);
      const cab = new THREE.Group();
      addMesh(cab, makeRoundedBox(0.95, 1.55, 1.25, 0.14, 1), elevCabMat, 0, 0, 0, false, false);
      addMesh(cab, new THREE.BoxGeometry(1.06, 0.14, 1.38), elevRailMat, 0,  0.80, 0, false, false);
      addMesh(cab, new THREE.BoxGeometry(1.06, 0.14, 1.38), elevRailMat, 0, -0.80, 0, false, false);
      cab.position.set(cfg.x, (cfg.yMin + cfg.yMax) * 0.5, cfg.z);
      sibGroup.add(cab);
      elevators.push({ cab, ...cfg });
    });

    // Subtle animated LED media-facade accent strips pulsing gently across Moscow-City crowns
    const mediaRing1 = addMesh(sibGroup, new THREE.TorusGeometry(4.32, 0.12, 8, 28, Math.PI), mediaLedMat, 18.5, 29.5, -39, false, false);
    mediaRing1.rotation.y = Math.PI * 0.25;
    addMesh(sibGroup, new THREE.BoxGeometry(0.40, 62, 0.40), mediaLedMat, 21.0, 7, -46.0, false, false);
    addMesh(sibGroup, new THREE.CylinderGeometry(5.78, 5.78, 0.44, 32), mediaLedMat, -19.5, 49.4, -40, false, false).scale.set(1.0, 1.0, 0.72);

    // Animated shimmering specular wave glints gliding along Moskva River
    const riverGlints = [];
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.24, depthWrite: false });
    for (let i = 0; i < 7; i++) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(5.5 + (i % 3) * 2.2, 0.42), glintMat.clone());
      g.rotation.x = -Math.PI * 0.5;
      groundGroup.add(g);
      riverGlints.push({ mesh: g, offset: i * 18.5, lane: (i % 2 === 0 ? -2.8 : 2.6), speed: 2.2 + (i % 3) * 0.65, phase: i * 1.3 });
    }

    groundGroup.add(sibGroup);
    scene.add(cityGroup);

    return {
      cityGroup, heroGroup, groundGroup, sibGroup, groundPlane, groundMat, river, riverCenterZ, riverGlints, bridge, boatGroup, cars,
      elevators, mediaLedMat,
      coreMesh, buildLevels, formwork, hoistCab, hoistRail, crownGroup,
      floorBands, rayTargets, floorLight, beaconMat, cranes,
      mercuryGlassMat, bronzeMetalMat: bronzeRibMat, champagneTrimMat: copperRibMat, steelRibMat, slabH, totalLevels
    };
  }

  function buildPottedPlant(parent, x, z, scale = 1, potMat) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.86 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x3e523d, roughness: 0.68 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x2b3b29, roughness: 0.74 });
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.18, 0.44, 20), potMat, 0, 0.22, 0);
    addMesh(g, new THREE.CylinderGeometry(0.028, 0.045, 0.94, 12), trunkMat, 0, 0.88, 0);
    [[0, 1.48, 0, 0.30, leafMat1], [0.16, 1.32, 0.12, 0.22, leafMat2], [-0.17, 1.36, -0.09, 0.24, leafMat1], [0.06, 1.66, -0.11, 0.20, leafMat2], [-0.10, 1.56, 0.14, 0.18, leafMat1]].forEach(([px, py, pz, r, m]) => {
      addMesh(g, new THREE.IcosahedronGeometry(r, 2), m, px, py, pz);
    });
    parent.add(g); return g;
  }

  function buildBuilderFigure(x, z, rotY) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
    const suit = new THREE.MeshStandardMaterial({ color: 0x2a2d34, roughness: 0.76 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xd4ad8f, roughness: 0.68 });
    const hat  = new THREE.MeshStandardMaterial({ color: 0xf2f2ef, roughness: 0.26 });
    const vest = new THREE.MeshStandardMaterial({ color: 0xeea41c, roughness: 0.56 });
    addMesh(g, new THREE.CapsuleGeometry(0.082, 0.50, 4, 12), suit, -0.11, 0.38, 0);
    addMesh(g, new THREE.CapsuleGeometry(0.082, 0.50, 4, 12), suit, 0.11, 0.38, 0);
    addMesh(g, makeRoundedBox(0.38, 0.56, 0.24, 0.08, 2), suit, 0, 0.98, 0);
    addMesh(g, makeRoundedBox(0.39, 0.38, 0.25, 0.07, 2), vest, 0, 1.00, 0);
    const armL = addMesh(g, new THREE.CapsuleGeometry(0.055, 0.38, 4, 10), suit, -0.24, 1.08, 0.18); armL.rotation.x = Math.PI * 0.36;
    const armR = addMesh(g, new THREE.CapsuleGeometry(0.055, 0.38, 4, 10), suit, 0.24, 1.08, 0.18); armR.rotation.x = Math.PI * 0.36;
    addMesh(g, new THREE.SphereGeometry(0.15, 18, 14), skin, 0, 1.44, 0);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hat);
    dome.position.set(0, 1.48, 0); dome.castShadow = true; g.add(dome);
    addMesh(g, new THREE.CylinderGeometry(0.185, 0.195, 0.028, 18), hat, 0, 1.47, 0.03);
    return g;
  }

  // ===== APARTMENT: RAW SMOOTH CONCRETE BOX -> CHIC BLACK & WHITE (Ч/Б) INTERIOR (ZERO CanvasTexture!) =====
  function buildApartmentDollhouse(scene, towerMats) {
    const apt = new THREE.Group();
    const W = 11.4, D = 8.4, H = 2.72, WT = 0.22;

    // Attached Mercury City Tower shaft right underneath apartment slab
    const shaftGroup = new THREE.Group();
    const shaftH = 26.0;
    addMesh(shaftGroup, makeRoundedBox(W + 0.9, shaftH, D + 0.9, 0.14, 1), towerMats.mercuryGlassMat, 0, -shaftH * 0.5 - 0.56, 0, false, true);
    addCurtainMullionsBox(shaftGroup, W + 0.92, shaftH, D + 0.92, towerMats.champagneTrimMat, 4, 6, 0.26, 0.16, -shaftH * 0.5 - 0.56);
    addMesh(shaftGroup, makeRoundedBox(W + 1.38, 0.34, D + 1.38, 0.06, 2), towerMats.champagneTrimMat, 0, -0.48, 0, false, true);
    addMesh(shaftGroup, makeRoundedBox(W + 1.24, 0.26, D + 1.24, 0.05, 1), towerMats.bronzeMetalMat, 0, -0.18, 0, false, true);
    const railGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xdcebf8, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.24, clearcoat: 1.0, envMapIntensity: 2.0 });
    addMesh(shaftGroup, new THREE.BoxGeometry(W + 1.0, 0.06, 0.06), towerMats.bronzeMetalMat, 0, 0.96, D * 0.5 + 0.56, false, false);
    shaftGroup.add(addMesh(shaftGroup, new THREE.BoxGeometry(W + 0.9, 0.94, 0.03), railGlassMat, 0, 0.48, D * 0.5 + 0.56, false, false));
    addMesh(shaftGroup, new THREE.BoxGeometry(0.06, 0.06, D + 1.0), towerMats.bronzeMetalMat, W * 0.5 + 0.56, 0.96, 0, false, false);
    shaftGroup.add(addMesh(shaftGroup, new THREE.BoxGeometry(0.03, 0.94, D + 0.9), railGlassMat, W * 0.5 + 0.56, 0.48, 0, false, false));
    // West-side glass terrace railing outside panoramic living-room window (finishes real skyscraper balcony!)
    addMesh(shaftGroup, new THREE.BoxGeometry(0.06, 0.06, D + 1.0), towerMats.bronzeMetalMat, -W * 0.5 - 0.56, 0.96, 0, false, false);
    shaftGroup.add(addMesh(shaftGroup, new THREE.BoxGeometry(0.03, 0.94, D + 0.9), railGlassMat, -W * 0.5 - 0.56, 0.48, 0, false, false));
    apt.add(shaftGroup);

    // ===== TRUE HIGH-CONTRAST BLACK & WHITE (Ч/Б) PBR MATERIALS (#111111–#1c1c1c blacks, #d8d8d8–#e5e5e5 whites!) =====
    const floorMat      = new THREE.MeshStandardMaterial({ color: 0x6c7076, roughness: 0.90, metalness: 0.02, envMapIntensity: 0.16 });
    const bathFloorMat  = new THREE.MeshStandardMaterial({ color: 0x70747a, roughness: 0.86, metalness: 0.02, envMapIntensity: 0.18 });
    const wallMainMat   = new THREE.MeshStandardMaterial({ color: 0x747880, roughness: 0.92, metalness: 0.02, envMapIntensity: 0.14 });
    const wallCapMat    = new THREE.MeshStandardMaterial({ color: 0x121212, emissive: 0x000000, roughness: 0.44, metalness: 0.15, envMapIntensity: 0.18 });
    const slabEdgeMat   = new THREE.MeshStandardMaterial({ color: 0xc2c5ca, roughness: 0.65, envMapIntensity: 0.20 });

    const whiteMatteMat = new THREE.MeshStandardMaterial({ color: 0xdedede, roughness: 0.46, metalness: 0.02, envMapIntensity: 0.20 });
    const blackMatteMat = new THREE.MeshStandardMaterial({ color: 0x121212, emissive: 0x000000, roughness: 0.42, metalness: 0.06, envMapIntensity: 0.16 });
    const charcMatteMat = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, emissive: 0x000000, roughness: 0.46, metalness: 0.08, envMapIntensity: 0.18 });
    const lightStoneMat = new THREE.MeshPhysicalMaterial({ color: 0xe0e0e0, roughness: 0.18, metalness: 0.02, clearcoat: 0.62, clearcoatRoughness: 0.12, envMapIntensity: 0.30 });
    const whiteBoucle   = new THREE.MeshStandardMaterial({ color: 0xdadada, roughness: 0.92, metalness: 0.0, envMapIntensity: 0.16 });
    const greyFabric    = new THREE.MeshStandardMaterial({ color: 0x2c2e33, roughness: 0.90, metalness: 0.0, envMapIntensity: 0.16 });
    const graphiteMat   = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, emissive: 0x000000, metalness: 0.78, roughness: 0.36, envMapIntensity: 0.38 });
    const steelMat      = new THREE.MeshStandardMaterial({ color: 0xb0b6be, metalness: 0.88, roughness: 0.16, envMapIntensity: 0.72 });
    const blackMetal    = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x000000, metalness: 0.70, roughness: 0.38, envMapIntensity: 0.26 });
    const ledWarmMat    = new THREE.MeshStandardMaterial({ color: 0xffe4be, emissive: 0xffc070, emissiveIntensity: 0.0, roughness: 0.18 });
    const ledWhiteMat   = new THREE.MeshStandardMaterial({ color: 0xe4e8ee, emissive: 0xd8e2f0, emissiveIntensity: 0.0, roughness: 0.18 });
    const darkScreenMat = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, emissive: 0x000000, roughness: 0.10, metalness: 0.65, clearcoat: 0.95, clearcoatRoughness: 0.05, envMapIntensity: 0.62 });
    const ceramicWhite  = new THREE.MeshPhysicalMaterial({ color: 0xe2e2e2, roughness: 0.18, metalness: 0.02, clearcoat: 0.62, envMapIntensity: 0.28 });
    const glassMat      = new THREE.MeshPhysicalMaterial({ color: 0xc8def4, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.20, ior: 1.5, reflectivity: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 0.85 });
    const sheerWhite    = new THREE.MeshStandardMaterial({ color: 0xdcdcdc, transparent: true, opacity: 0.56, roughness: 0.94, side: THREE.DoubleSide });

    addMesh(apt, makeRoundedBox(W + 0.92, 0.26, D + 0.92, 0.06, 2), slabEdgeMat, 0, -0.14, 0, false, true);
    addMesh(apt, new THREE.BoxGeometry(W, 0.06, D), floorMat, 0, 0.0, 0, false, true);
    addMesh(apt, new THREE.BoxGeometry(3.25, 0.066, 3.4), bathFloorMat, 4.08, 0.004, -2.5, false, true);

    // Subtle geometric architectural floor stone slab seam grooves (oversized clean slabs, zero moiré!)
    const floorSeams = new THREE.Group();
    const seamMat = new THREE.MeshBasicMaterial({ color: 0x9fa4ad, transparent: true, opacity: 0.65 });
    for (let sx = -4.2; sx <= 4.2; sx += 2.1) addMesh(floorSeams, new THREE.BoxGeometry(0.018, 0.008, D - 0.15), seamMat, sx, 0.034, 0, false, false);
    for (let sz = -2.8; sz <= 2.8; sz += 2.1) addMesh(floorSeams, new THREE.BoxGeometry(W - 0.15, 0.008, 0.018), seamMat, 0, 0.034, sz, false, false);
    floorSeams.visible = false;
    apt.add(floorSeams);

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

    // Panoramic corner glass wall + steel floor convector
    const winGroup = new THREE.Group(), wx = -W * 0.5;
    addMesh(winGroup, new THREE.BoxGeometry(0.10, 0.10, D), blackMetal, wx, 0.05, 0, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(0.10, 0.10, D), blackMetal, wx, H - 0.04, 0, false, false);
    [-4.1, -2.05, 0.0, 2.05, 4.1].forEach(pz => addMesh(winGroup, new THREE.BoxGeometry(0.09, H, 0.09), blackMetal, wx, H * 0.5, pz, false, false));
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.1, H - 0.15), glassMat); gp.rotation.y = Math.PI * 0.5; gp.position.set(wx, H * 0.5, 0); winGroup.add(gp);
    addMesh(winGroup, new THREE.BoxGeometry(0.24, 0.025, D - 0.4), graphiteMat, wx + 0.22, 0.04, 0, false, true);
    addMesh(winGroup, new THREE.BoxGeometry(3.4, 0.09, 0.09), blackMetal, -W * 0.5 + 1.7, 0.05, D * 0.5, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(3.4, 0.09, 0.09), blackMetal, -W * 0.5 + 1.7, H - 0.04, D * 0.5, false, false);
    addMesh(winGroup, new THREE.BoxGeometry(0.09, H, 0.09), blackMetal, -W * 0.5 + 3.4, H * 0.5, D * 0.5, false, false);
    apt.add(winGroup);

    // ===== STEP 0: RAW CONCRETE CONSTRUCTION CREW =====
    const buildGroup = new THREE.Group();
    const toolMat = new THREE.MeshStandardMaterial({ color: 0x24262b, roughness: 0.48 });
    const yellowCable = new THREE.MeshStandardMaterial({ color: 0xf2b418, roughness: 0.50 });
    const drywallMat = new THREE.MeshStandardMaterial({ color: 0xd6d8dc, roughness: 0.88 });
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

    // Drafting blueprint table using clean 3D CAD border strips (no CanvasTexture!)
    const bpTable = new THREE.Group(); bpTable.position.set(-0.2, 0, 2.65); bpTable.rotation.y = 0.22;
    addMesh(bpTable, makeRoundedBox(1.5, 0.05, 0.85, 0.01, 1), drywallMat, 0, 0.78, 0);
    addMesh(bpTable, new THREE.BoxGeometry(0.95, 0.012, 0.62), new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.85 }), 0, 0.812, 0, false, true);
    const cadBlue = new THREE.MeshBasicMaterial({ color: 0x264b75 });
    addMesh(bpTable, new THREE.BoxGeometry(0.84, 0.015, 0.018), cadBlue, 0, 0.818, -0.24, false, false);
    addMesh(bpTable, new THREE.BoxGeometry(0.84, 0.015, 0.018), cadBlue, 0, 0.818,  0.24, false, false);
    addMesh(bpTable, new THREE.BoxGeometry(0.018, 0.015, 0.48), cadBlue, -0.42, 0.818, 0, false, false);
    addMesh(bpTable, new THREE.BoxGeometry(0.018, 0.015, 0.48), cadBlue,  0.42, 0.818, 0, false, false);
    addMesh(bpTable, new THREE.BoxGeometry(0.016, 0.015, 0.48), cadBlue,  0.02, 0.818, 0, false, false);
    [-0.55, 0.55].forEach(tx => addMesh(bpTable, makeRoundedBox(0.08, 0.76, 0.68, 0.01, 1), steelMat, tx, 0.38, 0));
    buildGroup.add(bpTable);
    addMesh(buildGroup, new THREE.TorusGeometry(0.24, 0.028, 8, 22), yellowCable, 2.2, 0.06, 2.8).rotation.x = Math.PI * 0.5;
    addMesh(buildGroup, new THREE.CylinderGeometry(0.18, 0.16, 0.36, 16), drywallMat, -1.85, 0.20, 1.9);
    addMesh(buildGroup, makeRoundedBox(0.62, 0.28, 0.42, 0.04, 1), toolMat, -1.75, 0.14, 2.55);
    addMesh(buildGroup, makeRoundedBox(0.08, 1.95, 1.15, 0.01, 1), drywallMat, 5.28, 0.96, 1.3).rotation.z = 0.12;
    apt.add(buildGroup);

    // ===== 7-STEP BLACK & WHITE (Ч/Б) FIT-OUT =====
    const growItems = [];
    function makeGrow(x = 0, z = 0, stepStart = 0.28, dur = 0.14, fromTop = false) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = { start: stepStart, dur, fromTop }; apt.add(g); growItems.push(g); return g;
    }

    // STEP 2: White walls, matte black baseboards, door frames, sheer white curtains, black TV slats
    const gTrim = makeGrow(0, 0, 0.28, 0.14);
    addMesh(gTrim, new THREE.BoxGeometry(W - 0.3, 0.09, 0.04), blackMetal, 0, 0.075, -D * 0.5 + 0.13, false, false);
    addMesh(gTrim, new THREE.BoxGeometry(0.04, 0.09, D * 0.5), blackMetal, W * 0.5 - 0.13, 0.075, -D * 0.24, false, false);
    [[-0.5, -0.45], [2.42, -0.45]].forEach(([dx, dz]) => addMesh(gTrim, makeRoundedBox(0.28, 2.24, 0.08, 0.01, 1), blackMetal, dx, 1.14, dz - 0.22));
    addMesh(gTrim, new THREE.BoxGeometry(0.06, 0.02, 3.3), graphiteMat, 2.46, 0.038, -2.5, false, false);
    // Panoramic sheer white curtains (collect folds for ultra-gentle window breeze!)
    const curtainFolds = [];
    [-3.7, 3.65].forEach(cz => {
      for (let f = 0; f < 4; f++) {
        const cf = addMesh(gTrim, new THREE.CylinderGeometry(0.09, 0.11, H - 0.16, 12), sheerWhite, -W * 0.5 + 0.20, H * 0.5, cz + (f - 1.5) * 0.15, false, false);
        cf.scale.set(0.65, 1, 1);
        curtainFolds.push({ mesh: cf, baseX: -W * 0.5 + 0.20, phase: cz + f * 0.7 });
      }
    });

    const gTv = makeGrow(-2.35, -0.58, 0.30, 0.14);
    for (let i = 0; i < 16; i++) addMesh(gTv, makeRoundedBox(0.068, 2.42, 0.08, 0.012, 1), blackMatteMat, -1.50 + i * 0.20, 1.24, 0.02);
    addMesh(gTv, new THREE.BoxGeometry(3.25, 0.036, 0.036), ledWarmMat, 0, 2.44, 0.06, false, false);
    addMesh(gTv, makeRoundedBox(2.28, 0.38, 0.44, 0.03, 2), whiteMatteMat, 0, 0.46, 0.24);
    [-0.76, 0, 0.76].forEach(cx => addMesh(gTv, new THREE.BoxGeometry(0.016, 0.32, 0.022), graphiteMat, cx, 0.46, 0.46, false, false));
    addMesh(gTv, makeRoundedBox(1.66, 0.98, 0.05, 0.02, 1), blackMetal, 0, 1.44, 0.08);
    gTv.add(addMesh(gTv, new THREE.PlaneGeometry(1.56, 0.88), darkScreenMat, 0, 1.44, 0.11, false, false));
    addMesh(gTv, makeRoundedBox(0.95, 0.06, 0.09, 0.015, 1), graphiteMat, 0, 0.72, 0.22);

    // STEP 3: Iconic B&W Kitchen (matte white uppers, matte black lowers, graphite Gola hardware, smooth white stone, hidden warm LED!)
    const gKitBack = makeGrow(2.55, -0.25, 0.42, 0.15);
    addMesh(gKitBack, makeRoundedBox(3.7, 2.60, 0.08, 0.02, 1), lightStoneMat, 0, 1.30, -0.34, false, true);
    addMesh(gKitBack, new THREE.BoxGeometry(3.52, 0.10, 0.56), graphiteMat, 0, 0.07, -0.04, false, true);
    addMesh(gKitBack, makeRoundedBox(0.76, 2.50, 0.66, 0.022, 2), whiteMatteMat, -1.44, 1.30, 0.0);
    addMesh(gKitBack, new THREE.BoxGeometry(0.024, 2.40, 0.022), graphiteMat, -1.07, 1.30, 0.33, false, false);
    addMesh(gKitBack, makeRoundedBox(0.74, 2.50, 0.66, 0.022, 2), whiteMatteMat, 1.44, 1.30, 0.0);
    addMesh(gKitBack, makeRoundedBox(0.60, 0.58, 0.05, 0.016, 1), darkScreenMat, 1.44, 1.18, 0.33);
    addMesh(gKitBack, new THREE.BoxGeometry(0.46, 0.022, 0.032), graphiteMat, 1.44, 1.39, 0.37, false, false);
    addMesh(gKitBack, makeRoundedBox(0.60, 0.36, 0.05, 0.016, 1), darkScreenMat, 1.44, 1.72, 0.33);
    for (let i = 0; i < 3; i++) {
      const lx = -0.70 + i * 0.70;
      addMesh(gKitBack, makeRoundedBox(0.68, 0.78, 0.64, 0.02, 2), blackMatteMat, lx, 0.49, 0.0);
      addMesh(gKitBack, new THREE.BoxGeometry(0.66, 0.018, 0.024), graphiteMat, lx, 0.52, 0.326, false, false);
      addMesh(gKitBack, new THREE.BoxGeometry(0.66, 0.028, 0.028), graphiteMat, lx, 0.87, 0.322, false, false);
    }
    addMesh(gKitBack, makeRoundedBox(2.14, 0.055, 0.68, 0.012, 2), lightStoneMat, 0, 0.91, 0.02);
    addMesh(gKitBack, makeRoundedBox(0.66, 0.018, 0.46, 0.008, 1), darkScreenMat, 0, 0.945, 0.02);
    [[-0.16, -0.09], [0.16, -0.09], [-0.16, 0.09], [0.16, 0.09]].forEach(([rx, rz]) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.068, 22), new THREE.MeshBasicMaterial({ color: 0xc2c8d0, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI * 0.5; ring.position.set(rx, 0.958, rz + 0.02); gKitBack.add(ring);
    });
    for (let i = 0; i < 3; i++) addMesh(gKitBack, makeRoundedBox(0.68, 0.90, 0.40, 0.02, 2), whiteMatteMat, -0.70 + i * 0.70, 2.02, -0.10);
    // Hidden warm 3000K LED strip under upper cabinets!
    addMesh(gKitBack, new THREE.BoxGeometry(2.06, 0.032, 0.045), ledWarmMat, 0, 1.56, -0.22, false, false);
    addMesh(gKitBack, new THREE.BoxGeometry(0.56, 0.02, 0.24), graphiteMat, 0, 1.56, -0.06, false, false);

    // STEP 4: Fluted Obsidian Waterfall Island + Hidden Warm LED Plinth + B&W Dining + Spa Bath
    const gIsland = makeGrow(2.35, 1.48, 0.57, 0.14);
    addMesh(gIsland, new THREE.BoxGeometry(2.26, 0.08, 0.86), graphiteMat, 0, 0.06, 0.04, false, true);
    addMesh(gIsland, makeRoundedBox(2.32, 0.82, 0.92, 0.025, 2), blackMatteMat, 0, 0.49, 0.04);
    for (let i = 0; i < 14; i++) addMesh(gIsland, new THREE.BoxGeometry(0.055, 0.80, 0.032), charcMatteMat, -1.04 + i * 0.16, 0.49, 0.51, false, false);
    addMesh(gIsland, makeRoundedBox(2.50, 0.09, 1.06, 0.022, 2), lightStoneMat, 0, 0.92, 0);
    addMesh(gIsland, makeRoundedBox(0.09, 0.93, 1.06, 0.02, 2), lightStoneMat, -1.21, 0.465, 0);
    addMesh(gIsland, makeRoundedBox(0.09, 0.93, 1.06, 0.02, 2), lightStoneMat, 1.21, 0.465, 0);
    addMesh(gIsland, makeRoundedBox(0.56, 0.025, 0.42, 0.01, 1), darkScreenMat, -0.45, 0.96, -0.06);
    addMesh(gIsland, new THREE.CylinderGeometry(0.02, 0.022, 0.34, 14), graphiteMat, -0.45, 1.12, -0.32);
    const fArc = addMesh(gIsland, new THREE.TorusGeometry(0.11, 0.018, 10, 22, Math.PI), graphiteMat, -0.45, 1.28, -0.21); fArc.rotation.y = Math.PI * 0.5;
    addMesh(gIsland, new THREE.BoxGeometry(2.26, 0.04, 0.05), ledWarmMat, 0, 0.08, 0.50, false, false);
    [-0.74, 0.0, 0.74].forEach(sx => {
      addMesh(gIsland, new THREE.CylinderGeometry(0.20, 0.19, 0.09, 20), whiteBoucle, sx, 0.68, 0.78);
      addMesh(gIsland, makeRoundedBox(0.38, 0.22, 0.09, 0.04, 2), whiteBoucle, sx, 0.80, 0.94);
      addMesh(gIsland, new THREE.CylinderGeometry(0.022, 0.025, 0.66, 12), graphiteMat, sx, 0.33, 0.78);
      const foot = addMesh(gIsland, new THREE.TorusGeometry(0.15, 0.013, 8, 22), steelMat, sx, 0.22, 0.78, false, false); foot.rotation.x = Math.PI * 0.5;
      addMesh(gIsland, new THREE.CylinderGeometry(0.18, 0.18, 0.024, 20), blackMetal, sx, 0.02, 0.78);
    });

    const gDining = makeGrow(3.65, 3.05, 0.60, 0.14);
    addMesh(gDining, makeRoundedBox(1.94, 0.08, 1.00, 0.03, 2), lightStoneMat, 0, 0.76, 0);
    addMesh(gDining, makeRoundedBox(0.16, 0.72, 0.62, 0.03, 2), blackMatteMat, -0.62, 0.36, 0);
    addMesh(gDining, makeRoundedBox(0.16, 0.72, 0.62, 0.03, 2), blackMatteMat, 0.62, 0.36, 0);
    [[-0.46, -0.68, 0], [0.46, -0.68, 0], [-0.46, 0.68, Math.PI], [0.46, 0.68, Math.PI]].forEach(([cx, cz, ry]) => {
      const ch = new THREE.Group(); ch.position.set(cx, 0, cz); ch.rotation.y = ry;
      addMesh(ch, makeRoundedBox(0.46, 0.07, 0.44, 0.03, 1), whiteBoucle, 0, 0.45, 0);
      addMesh(ch, makeRoundedBox(0.46, 0.34, 0.07, 0.03, 1), blackMatteMat, 0, 0.66, -0.19);
      [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].forEach(([lx, lz]) => addMesh(ch, new THREE.CylinderGeometry(0.02, 0.018, 0.44, 10), graphiteMat, lx, 0.22, lz));
      gDining.add(ch);
    });

    const gBath = makeGrow(4.08, -2.5, 0.62, 0.14);
    addMesh(gBath, makeRoundedBox(0.84, 0.62, 1.66, 0.26, 3), ceramicWhite, 0.62, 0.34, -0.42);
    addMesh(gBath, makeRoundedBox(0.64, 0.20, 1.44, 0.18, 2), new THREE.MeshPhysicalMaterial({ color: 0xe2eaf2, roughness: 0.06, clearcoat: 1.0 }), 0.62, 0.56, -0.42, false, false);
    addMesh(gBath, new THREE.CylinderGeometry(0.024, 0.028, 0.86, 12), graphiteMat, 0.62, 0.43, -1.32);
    gBath.add(addMesh(gBath, new THREE.BoxGeometry(0.03, 2.15, 0.95), railGlassMat, 0.05, 1.10, -1.10, false, false));
    addMesh(gBath, new THREE.BoxGeometry(0.04, 2.16, 0.04), graphiteMat, 0.05, 1.10, -0.62, false, false);
    addMesh(gBath, new THREE.CylinderGeometry(0.02, 0.02, 2.05, 10), graphiteMat, 1.25, 1.05, -1.55, false, false);
    addMesh(gBath, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 18), graphiteMat, 1.05, 2.08, -1.55, false, false);
    addMesh(gBath, makeRoundedBox(0.52, 0.46, 1.42, 0.03, 2), blackMatteMat, -1.28, 0.64, -0.32);
    addMesh(gBath, makeRoundedBox(0.56, 0.06, 1.48, 0.02, 2), lightStoneMat, -1.28, 0.89, -0.32);
    addMesh(gBath, new THREE.CylinderGeometry(0.16, 0.14, 0.10, 20), ceramicWhite, -1.26, 0.96, -0.68);
    addMesh(gBath, new THREE.CylinderGeometry(0.16, 0.14, 0.10, 20), ceramicWhite, -1.26, 0.96, 0.04);
    addMesh(gBath, makeRoundedBox(0.04, 0.94, 1.24, 0.02, 1), ledWarmMat, -1.52, 1.56, -0.32, false, false);
    addMesh(gBath, makeRoundedBox(0.05, 0.82, 1.12, 0.02, 1), new THREE.MeshPhysicalMaterial({ color: 0xd8e2ec, metalness: 0.92, roughness: 0.05, envMapIntensity: 2.0 }), -1.50, 1.56, -0.32, false, false);

    // Clean solid bordered rug in calm monochrome (#d8d8d8 & #161616)
    const gRug = makeGrow(-2.85, 1.35, 0.71, 0.12);
    addMesh(gRug, makeRoundedBox(3.6, 0.026, 2.5, 0.012, 1), new THREE.MeshStandardMaterial({ color: 0xbcbec2, roughness: 0.94, envMapIntensity: 0.14 }), 0, 0.044, 0, false, true);
    addMesh(gRug, new THREE.BoxGeometry(3.3, 0.029, 2.2), new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.94, envMapIntensity: 0.12 }), 0, 0.044, 0, false, true);
    addMesh(gRug, new THREE.BoxGeometry(3.16, 0.031, 2.06), new THREE.MeshStandardMaterial({ color: 0xdadada, roughness: 0.94, envMapIntensity: 0.14 }), 0, 0.044, 0, false, true);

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
    addMesh(gCoffee, makeRoundedBox(0.92, 0.09, 1.38, 0.03, 2), lightStoneMat, 0, 0.36, 0);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 20), blackMatteMat, 0, 0.17, -0.35);
    addMesh(gCoffee, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 20), blackMatteMat, 0, 0.17, 0.35);

    const gChair = makeGrow(-2.15, 3.05, 0.78, 0.12); gChair.rotation.y = -2.45;
    addMesh(gChair, makeRoundedBox(0.76, 0.26, 0.72, 0.10, 2), greyFabric, 0, 0.34, 0);
    addMesh(gChair, makeRoundedBox(0.22, 0.54, 0.72, 0.09, 2), blackMatteMat, -0.32, 0.56, 0);
    [[-0.26, -0.24], [-0.26, 0.24], [0.26, -0.24], [0.26, 0.24]].forEach(([lx, lz]) => addMesh(gChair, new THREE.CylinderGeometry(0.028, 0.022, 0.24, 10), graphiteMat, lx, 0.12, lz));

    const gBed = makeGrow(-3.25, -2.55, 0.75, 0.14);
    addMesh(gBed, makeRoundedBox(1.92, 0.30, 2.18, 0.07, 2), blackMatteMat, 0, 0.22, 0);
    for (let i = 0; i < 6; i++) addMesh(gBed, makeRoundedBox(0.34, 1.18, 0.18, 0.05, 2), charcMatteMat, -0.87 + i * 0.348, 0.65, -1.08);
    addMesh(gBed, makeRoundedBox(1.78, 0.28, 1.98, 0.08, 2), whiteBoucle, 0, 0.46, 0.02);
    addMesh(gBed, makeRoundedBox(1.80, 0.08, 0.65, 0.03, 1), blackMatteMat, 0, 0.60, 0.64);
    addMesh(gBed, makeRoundedBox(0.76, 0.18, 0.46, 0.06, 2), greyFabric, -0.44, 0.66, -0.68);
    addMesh(gBed, makeRoundedBox(0.76, 0.18, 0.46, 0.06, 2), ceramicWhite, 0.44, 0.66, -0.68);
    [-1.32, 1.32].forEach(nx => {
      addMesh(gBed, makeRoundedBox(0.50, 0.42, 0.46, 0.03, 2), blackMatteMat, nx, 0.24, -0.82);
      addMesh(gBed, new THREE.CylinderGeometry(0.055, 0.075, 0.20, 14), graphiteMat, nx, 0.55, -0.82);
      addMesh(gBed, new THREE.SphereGeometry(0.10, 16, 12), ledWarmMat, nx, 0.69, -0.82, false, false);
    });

    // STEP 6: Halo Ring Chandelier, Arched Lamp, 3D Sculptural B&W Gallery Art & Props
    const gHalo = makeGrow(2.35, 1.48, 0.84, 0.14, true);
    addMesh(gHalo, new THREE.TorusGeometry(0.76, 0.032, 14, 56), blackMetal, 0, 2.22, 0, false, false).rotation.x = Math.PI * 0.5;
    addMesh(gHalo, new THREE.TorusGeometry(0.76, 0.017, 10, 56), ledWarmMat, 0, 2.19, 0, false, false).rotation.x = Math.PI * 0.5;
    addMesh(gHalo, new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6), blackMetal, -0.52, 2.50, 0, false, false);
    addMesh(gHalo, new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6), blackMetal, 0.52, 2.50, 0, false, false);

    const gLamp = makeGrow(-4.15, 2.95, 0.86, 0.12);
    addMesh(gLamp, new THREE.CylinderGeometry(0.18, 0.18, 0.05, 18), lightStoneMat, 0, 0.05, 0);
    const archCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.05, 0), new THREE.Vector3(0, 1.65, -0.15), new THREE.Vector3(0.45, 2.02, -0.68), new THREE.Vector3(0.95, 1.88, -0.95)]);
    addMesh(gLamp, new THREE.TubeGeometry(archCurve, 24, 0.018, 10, false), blackMetal, 0, 0, 0, false, false);
    addMesh(gLamp, new THREE.SphereGeometry(0.11, 16, 12), ledWarmMat, 0.95, 1.80, -0.95, false, false);

    const gProps = makeGrow(0, 0, 0.88, 0.12);
    addMesh(gProps, makeRoundedBox(0.28, 0.30, 0.30, 0.03, 1), graphiteMat, 1.82, 1.09, -0.22);
    addMesh(gProps, new THREE.CylinderGeometry(0.04, 0.035, 0.08, 12), ceramicWhite, 1.82, 0.98, -0.02);
    addMesh(gProps, new THREE.CylinderGeometry(0.20, 0.11, 0.08, 20), blackMatteMat, 2.75, 1.00, 1.48);
    [[2.70, 1.06, 1.45, 0xf0f0ee], [2.80, 1.05, 1.52, 0x26282c], [2.74, 1.06, 1.56, 0x9ea2a8]].forEach(([fx, fy, fz, col]) => addMesh(gProps, new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.32 }), fx, fy, fz, false, false));
    addMesh(gProps, new THREE.CylinderGeometry(0.08, 0.11, 0.28, 18), ceramicWhite, 3.65, 0.94, 3.05);
    addMesh(gProps, new THREE.CylinderGeometry(0.06, 0.09, 0.22, 16), blackMatteMat, -2.10, 0.51, 1.33);
    addMesh(gProps, makeRoundedBox(0.28, 0.05, 0.36, 0.01, 1), blackMatteMat, -2.25, 0.43, 1.81);
    addMesh(gProps, makeRoundedBox(0.24, 0.04, 0.30, 0.01, 1), ceramicWhite, -2.25, 0.475, 1.81);

    const gTree1 = makeGrow(-4.65, -0.15, 0.86, 0.14); buildPottedPlant(gTree1, 0, 0, 1.08, blackMatteMat);

    // 3D Sculptural B&W Minimalist Relief Artwork (ZERO CanvasTexture!)
    const gArt = makeGrow(0.92, -4.06, 0.88, 0.12);
    addMesh(gArt, makeRoundedBox(1.24, 1.58, 0.055, 0.018, 1), blackMetal, 0, 1.48, 0);
    addMesh(gArt, new THREE.BoxGeometry(1.10, 1.44, 0.03), whiteMatteMat, 0, 1.48, 0.02, false, true);
    const artCircle = addMesh(gArt, new THREE.CylinderGeometry(0.32, 0.32, 0.022, 32), blackMatteMat, -0.10, 1.62, 0.04, false, false);
    artCircle.rotation.x = Math.PI * 0.5;
    addMesh(gArt, new THREE.BoxGeometry(0.42, 0.54, 0.024), charcMatteMat, 0.18, 1.18, 0.04, false, false);
    const gTree2 = makeGrow(0.32, -3.55, 0.90, 0.10); buildPottedPlant(gTree2, 0, 0, 0.78, blackMatteMat);

    // Crisp ice-white scan wave sweeping grey concrete -> B&W interior
    const scanWaveMat = new THREE.MeshBasicMaterial({ color: 0xffe8c8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const scanWave = new THREE.Mesh(new THREE.PlaneGeometry(0.26, D + 1.4), scanWaveMat);
    scanWave.rotation.y = Math.PI * 0.5; scanWave.position.set(-W * 0.55, 1.38, 0); apt.add(scanWave);
    const scanFloorMat = new THREE.MeshBasicMaterial({ color: 0xffdfba, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const scanFloor = new THREE.Mesh(new THREE.PlaneGeometry(0.62, D + 1.2), scanFloorMat);
    scanFloor.rotation.x = -Math.PI * 0.5; scanFloor.position.set(-W * 0.55, 0.055, 0); apt.add(scanFloor);

    // Warm hidden architectural interior PointLights!
    const kitLight  = new THREE.PointLight(0xffdfba, 0, 12.5, 1.5); kitLight.position.set(2.35, 2.25, 1.2); apt.add(kitLight);
    const livLight  = new THREE.PointLight(0xffe8cc, 0, 11.0, 1.5); livLight.position.set(-2.6, 2.30, 1.3); apt.add(livLight);
    const backLight = new THREE.PointLight(0xffe2be, 0, 10.0, 1.5); backLight.position.set(0.8, 2.25, -2.5); apt.add(backLight);

    // Smart Animated Ceiling Slab (closed during fly-in & walkthrough, opens smoothly on cutaway!)
    const ceilGroup = new THREE.Group();
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x90949a, roughness: 0.84, transparent: true, opacity: 1.0 });
    addMesh(ceilGroup, new THREE.BoxGeometry(W + 0.3, 0.16, D + 0.3), ceilMat, 0, H + 0.09, 0, false, true);
    [-2.4, 2.4].forEach(tx => {
      addMesh(ceilGroup, new THREE.BoxGeometry(0.08, 0.04, D - 1.2), blackMetal, tx, H - 0.01, 0, false, false);
      [-2.2, 0.0, 2.2].forEach(tz => addMesh(ceilGroup, new THREE.CylinderGeometry(0.06, 0.06, 0.04, 14), ledWhiteMat, tx, H - 0.025, tz, false, false));
    });
    // Hidden warm perimeter floating LED shadow-gap coves!
    addMesh(ceilGroup, new THREE.BoxGeometry(W - 0.8, 0.025, 0.05), ledWarmMat, 0, H - 0.005, -D * 0.5 + 0.32, false, false);
    addMesh(ceilGroup, new THREE.BoxGeometry(0.05, 0.025, D - 0.8), ledWarmMat, -W * 0.5 + 0.32, H - 0.005, 0, false, false);
    addMesh(ceilGroup, new THREE.BoxGeometry(0.05, 0.025, D - 0.8), ledWarmMat,  W * 0.5 - 0.32, H - 0.005, 0, false, false);
    addMesh(ceilGroup, new THREE.BoxGeometry(0.32, 0.06, D - 0.2), blackMetal, -W * 0.5 + 0.24, H - 0.02, 0, false, false);
    apt.add(ceilGroup);

    scene.add(apt);

    return {
      apt, ceilGroup, ceilMat, floorSeams, curtainFolds, buildGroup, builder1, builder2, laserBeam, growItems,
      scanWave, scanWaveMat, scanFloor, scanFloorMat,
      mats: { floorMat, bathFloorMat, wallMainMat, ledWarmMat, ledWhiteMat },
      lights: { kitLight, livLight, backLight }
    };
  }

  function applyAnisotropyRecursive(root, maxAniso) {
    const A = Math.min(16, maxAniso || 16);
    root.traverse(obj => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach(m => {
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'].forEach(k => {
          if (m[k]) { m[k].anisotropy = A; m[k].needsUpdate = true; }
        });
      });
    });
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
    renderer.toneMappingExposure = 0.78;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const maxAniso = renderer.capabilities.getMaxAnisotropy ? Math.min(16, renderer.capabilities.getMaxAnisotropy()) : 16;
    const scene = new THREE.Scene();

    // Restrained FogExp2 (0.0012 outdoors -> 0.0 completely off inside apartment rooms!)
    const fogPink = new THREE.Color(0xf5b8b8);
    const fogBlue = new THREE.Color(0xc4e2fc);
    scene.background = fogPink.clone();
    scene.fog = new THREE.FogExp2(fogPink.getHex(), 0.0012);

    const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.15, 1600);

    const skyUniforms = {
      uBlend:       { value: 0.0 },
      uPinkZenith:  { value: new THREE.Color(0x2f2354) },
      uPinkMid:     { value: new THREE.Color(0xb85484) },
      uPinkHorizon: { value: fogPink.clone() },
      uBlueZenith:  { value: new THREE.Color(0x1e60b8) },
      uBlueMid:     { value: new THREE.Color(0x4a9ae8) },
      uBlueHorizon: { value: fogBlue.clone() },
      uSunDirPink:  { value: new THREE.Vector3(-0.45, 0.24, -0.86).normalize() },
      uSunDirBlue:  { value: new THREE.Vector3(-0.36, 0.56, -0.74).normalize() },
      uSunColPink:  { value: new THREE.Color(0xffb88c) },
      uSunColBlue:  { value: new THREE.Color(0xfff4d6) }
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(1100, 40, 24),
      createSkyDomeShader(skyUniforms)
    );
    scene.add(skyDome);

    // Dual smooth PMREM environment maps (grounded dark lower hemisphere -> crisp specular sky/horizon contrast!)
    const envPink = buildSmoothEnvMap(renderer, { ...skyUniforms, uBlend: { value: 0.0 } }, 0x3b2c3d, 0xf2bac4, [-28, 18, -44]);
    const envBlue = buildSmoothEnvMap(renderer, { ...skyUniforms, uBlend: { value: 1.0 } }, 0x2c3c4f, 0xd8eafc, [-24, 34, -40]);
    let customEnvTex = null;
    scene.environment = envPink;
    let usingBlueEnv = false;

    const hemi = new THREE.HemisphereLight(0xf2bcc8, 0x262830, 0.30);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffcb9c, 1.48);
    sun.position.set(-16, 26, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    sun.shadow.camera.near = 2; sun.shadow.camera.far = 70;
    const sc = 11.5;
    sun.shadow.camera.left = -sc; sun.shadow.camera.right = sc; sun.shadow.camera.top = sc; sun.shadow.camera.bottom = -sc;
    sun.shadow.bias = -0.0004; sun.shadow.radius = 2.6;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0x88bef2, 0.20);
    fill.position.set(16, 14, -16);
    scene.add(fill);

    const cHemiPink = new THREE.Color(0xf2bcc8), cHemiBlue = new THREE.Color(0xbce0ff);
    const cSunPink  = new THREE.Color(0xffcb9c), cSunBlue  = new THREE.Color(0xfff0d4);
    const cGndPink  = new THREE.Color(0x5c4f5e), cGndBlue  = new THREE.Color(0x647282);
    const cClTopP = new THREE.Color(0xffd2d6), cClTopB = new THREE.Color(0xf8fbff);
    const cClMidP = new THREE.Color(0xd98aa0), cClMidB = new THREE.Color(0xd4e5f7);
    const cClLowP = new THREE.Color(0x826286), cClLowB = new THREE.Color(0x98b6d4);

    const clouds = buildArchitecturalClouds(scene);
    const city = buildMoscowCityWorld(scene);
    const apt = buildApartmentDollhouse(scene, city);

    // ===== LIVING SKY LIFE OUTSIDE WINDOWS (drifting cumulus clouds, soaring birds, airliner & helicopter!) =====
    const winLife = new THREE.Group();
    const wCloudMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, emissive: 0x9abbe0, emissiveIntensity: 0.16, roughness: 0.96, transparent: true, opacity: 0.86 });
    const winClouds = [];
    const wcGeo = new THREE.IcosahedronGeometry(1, 2);
    [
      [-48, 8.5, -34, 5.2], [-28, 12.0, -56, 6.4], [-4, 14.0, -68, 7.6],
      [24, 10.5, -52, 6.2], [46, 9.0, -32, 5.4], [-62, 6.0, -10, 5.8], [58, 7.0, -8, 5.6]
    ].forEach(([cx, cy, cz, cs], idx) => {
      const cl = new THREE.Group();
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2 + idx * 0.7;
        const p = new THREE.Mesh(wcGeo, wCloudMat);
        p.position.set(Math.cos(ang) * cs * 0.7, (i === 0 ? 0.3 : -0.2), Math.sin(ang) * cs * 0.45);
        p.scale.set(cs * (i === 0 ? 1.15 : 0.72), cs * 0.34, cs * 0.62);
        cl.add(p);
      }
      cl.position.set(cx, cy, cz);
      cl.userData = { baseX: cx, baseY: cy, speed: 0.85 + (idx % 3) * 0.25 };
      winLife.add(cl); winClouds.push(cl);
    });

    // Flapping V-wing bird silhouettes soaring smoothly past living room & kitchen panoramic windows!
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x1e2430, side: THREE.DoubleSide });
    const birdGeo = new THREE.PlaneGeometry(0.46, 0.14);
    const birds = [];
    for (let i = 0; i < 9; i++) {
      const b = new THREE.Group();
      const lWing = new THREE.Mesh(birdGeo, birdMat); lWing.position.set(-0.22, 0, 0);
      const rWing = new THREE.Mesh(birdGeo, birdMat); rWing.position.set( 0.22, 0, 0);
      b.add(lWing, rWing);
      const side = i < 5 ? -1 : 1; // 5 outside west living window, 4 outside east kitchen window!
      b.userData = { lWing, rWing, side, rad: 4.5 + (i % 4) * 2.1, spd: 0.55 + (i % 3) * 0.14, ph: i * 0.92, yOff: 2.2 + (i % 4) * 1.15 };
      winLife.add(b); birds.push(b);
    }

    // Distant passenger airliner + blinking wingtip strobe + silky contrail gliding across blue sky!
    const planeGroup = new THREE.Group();
    addMesh(planeGroup, new THREE.CylinderGeometry(0.18, 0.26, 2.8, 10), new THREE.MeshBasicMaterial({ color: 0xf0f4fa }), 0, 0, 0, false, false).rotation.z = Math.PI * 0.5;
    addMesh(planeGroup, new THREE.BoxGeometry(0.55, 0.06, 3.0), new THREE.MeshBasicMaterial({ color: 0xe4eaf4 }), -0.1, 0, 0, false, false);
    addMesh(planeGroup, new THREE.BoxGeometry(0.42, 0.65, 0.08), new THREE.MeshBasicMaterial({ color: 0xc8d4e4 }), -1.25, 0.35, 0, false, false);
    const contrail = new THREE.Mesh(new THREE.PlaneGeometry(18, 0.28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false }));
    contrail.position.set(-10.4, 0, 0); planeGroup.add(contrail);
    const planeStrobe = new THREE.MeshBasicMaterial({ color: 0xff4234 });
    addMesh(planeGroup, new THREE.SphereGeometry(0.14, 8, 8), planeStrobe, 0, 0, 1.55, false, false);
    winLife.add(planeGroup);

    // City helicopter cruising past east kitchen window (spinning rotor + blinking beacon!)
    const heliGroup = new THREE.Group();
    addMesh(heliGroup, makeRoundedBox(1.35, 0.55, 0.58, 0.20, 1), new THREE.MeshStandardMaterial({ color: 0x242a34, roughness: 0.42, metalness: 0.4 }), 0, 0, 0, false, false);
    addMesh(heliGroup, new THREE.BoxGeometry(1.1, 0.14, 0.14), new THREE.MeshStandardMaterial({ color: 0x242a34, roughness: 0.45 }), -1.0, 0.06, 0, false, false);
    const rotor = addMesh(heliGroup, new THREE.BoxGeometry(2.3, 0.04, 0.12), new THREE.MeshBasicMaterial({ color: 0x16181e }), 0, 0.38, 0, false, false);
    addMesh(heliGroup, new THREE.SphereGeometry(0.09, 8, 8), city.beaconMat, -1.52, 0.18, 0, false, false);
    winLife.add(heliGroup);
    scene.add(winLife);

    // ===== EXTERNAL GLTFLoader / RGBELoader SUPPORT (public/models/*.glb & public/hdri/*.hdr) =====
    const externalCityGroup = new THREE.Group(); externalCityGroup.visible = false; scene.add(externalCityGroup);
    const externalAptGroup = new THREE.Group();  externalAptGroup.visible = false;  scene.add(externalAptGroup);

    function loadCustomModels(cfg = {}) {
      if (cfg.hdrUrl && typeof THREE.RGBELoader === 'function') {
        try {
          const rgbe = new THREE.RGBELoader();
          const pmrem = new THREE.PMREMGenerator(renderer);
          pmrem.compileEquirectangularShader();
          rgbe.load(cfg.hdrUrl, hdrTex => {
            const rt = pmrem.fromEquirectangular(hdrTex);
            customEnvTex = rt.texture;
            scene.environment = customEnvTex;
            hdrTex.dispose();
            pmrem.dispose();
          }, undefined, err => console.warn('RGBELoader skipped:', err));
        } catch (err) { console.warn('RGBELoader error:', err); }
      }
      if (typeof THREE.GLTFLoader === 'function') {
        const gltf = new THREE.GLTFLoader();
        if (cfg.cityUrl) {
          gltf.load(cfg.cityUrl, res => {
            externalCityGroup.clear();
            const root = res.scene;
            root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
            applyAnisotropyRecursive(root, maxAniso);
            externalCityGroup.add(root);
            externalCityGroup.visible = true;
            city.sibGroup.visible = false;
          }, undefined, err => console.warn('moscow_city.glb skipped:', err));
        }
        if (cfg.aptUrl) {
          gltf.load(cfg.aptUrl, res => {
            externalAptGroup.clear();
            const root = res.scene;
            root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
            applyAnisotropyRecursive(root, maxAniso);
            externalAptGroup.add(root);
            externalAptGroup.visible = true;
          }, undefined, err => console.warn('apartment_bw.glb skipped:', err));
        }
      }
    }

    // Opt-in manifest check (returns 200 OK with zero 404 console errors when unused!)
    if (window.HERO_ASSETS && window.HERO_ASSETS.enabled) {
      loadCustomModels(window.HERO_ASSETS);
    } else if (typeof fetch === 'function') {
      fetch('public/assets-manifest.json', { cache: 'no-cache' })
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (data && data.enabled) {
            loadCustomModels({
              cityUrl: data.moscow_city || null,
              aptUrl: data.apartment_bw || null,
              hdrUrl: data.sky_sunset_hdr || null
            });
          }
        })
        .catch(() => {});
    }

    const cGreyConcrete = new THREE.Color(0x6c7076);
    const cStoneWhite   = new THREE.Color(0xdadada);
    const cBathGrey     = new THREE.Color(0x70747a);
    const cBathWhite    = new THREE.Color(0xe2e2e2);
    const cWallGrey     = new THREE.Color(0x747880);
    const cWallWhite    = new THREE.Color(0xdedede);

    let activeTierId = opts.initialTier || 'city';
    let repairMode = opts.initialMode || 'full';
    let targetProgress = 0, progress = 0, active = true, playing = false;
    let lastStageIdx = -1, lastBuildStep = -1, lastTowerStep = -1;
    let mouseX = 0, mouseY = 0, smMouseX = 0, smMouseY = 0;
    let raf = 0, lastNow = performance.now();
    let camInitialized = false, curCityDrop = 0;

    const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), desPos = new THREE.Vector3(), desTgt = new THREE.Vector3();
    const projV = new THREE.Vector3(), raycaster = new THREE.Raycaster(), pointerNDC = new THREE.Vector2(-9, -9);

    function getTierObj(id) { return FLOOR_TIERS.find(f => f.id === id) || FLOOR_TIERS[1]; }
    function resize() {
      const w = Math.max(240, window.innerWidth), h = Math.max(240, window.innerHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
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

      // Smooth sky transition: rose-pink sunset (0..16%) -> clean bright light-blue sky (26..100%)
      const skyBlend = smooth(clamp((p - 0.10) / 0.16, 0, 1));
      skyUniforms.uBlend.value = skyBlend;
      scene.fog.color.copy(fogPink).lerp(fogBlue, skyBlend);
      scene.background.copy(scene.fog.color);
      hemi.color.copy(cHemiPink).lerp(cHemiBlue, skyBlend);
      sun.color.copy(cSunPink).lerp(cSunBlue, skyBlend);
      city.groundMat.color.copy(cGndPink).lerp(cGndBlue, skyBlend);
      clouds.matTop.color.copy(cClTopP).lerp(cClTopB, skyBlend);
      clouds.matMid.color.copy(cClMidP).lerp(cClMidB, skyBlend);
      clouds.matLow.color.copy(cClLowP).lerp(cClLowB, skyBlend);
      if (!customEnvTex) {
        if (skyBlend > 0.45 && !usingBlueEnv) { scene.environment = envBlue; usingBlueEnv = true; }
        else if (skyBlend < 0.35 && usingBlueEnv) { scene.environment = envPink; usingBlueEnv = false; }
      }

      const blink = Math.sin(elapsed * 3.2) > 0.30;
      city.beaconMat.color.setRGB(1.0, blink ? 0.28 : 0.04, blink ? 0.22 : 0.03);

      // ===== ACT 2: ANIMATED FLOOR-BY-FLOOR MERCURY CONSTRUCTION =====
      const buildP = clamp((p - 0.14) / 0.22, 0, 1);
      const tStep = buildP < 0.22 ? 0 : (buildP < 0.55 ? 1 : (buildP < 0.86 ? 2 : 3));
      if (tStep !== lastTowerStep) { lastTowerStep = tStep; if (opts.onTowerStep) opts.onTowerStep(tStep, buildP); }

      const coreScale = Math.max(0.08, easeOutCubic(clamp(buildP / 0.42, 0, 1)));
      city.coreMesh.scale.y = coreScale;
      city.coreMesh.position.y = (coreScale * 66.0) * 0.5;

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

      const fwVis = buildP > 0.06 && buildP < 0.94;
      city.formwork.visible = fwVis;
      if (fwVis) {
        city.formwork.position.y = lerp(6.0, city.totalLevels * city.slabH - 2.0, clamp(buildP / 0.85, 0, 1));
        city.formwork.scale.setScalar(1.0 - easeInQuad(clamp((buildP - 0.84) / 0.10, 0, 1)));
      }
      city.hoistCab.visible = buildP > 0.10 && buildP < 0.96;
      city.hoistRail.visible = buildP > 0.06 && buildP < 0.96;
      if (city.hoistCab.visible) {
        const maxH = Math.max(8, topDeckY - 4);
        city.hoistCab.position.y = 4 + (0.5 + 0.5 * Math.sin(elapsed * 0.75)) * maxH;
      }

      const crT = clamp((buildP - 0.84) / 0.14, 0, 1);
      city.crownGroup.visible = crT > 0.01;
      if (city.crownGroup.visible) {
        city.crownGroup.scale.setScalar(Math.max(0.01, easeOutBack(crT)));
        city.crownGroup.position.y = lerp(6.0, 0.0, easeOutCubic(crT));
      }

      // 3 YELLOW TOWER CRANES slew, slide trolleys, hoist copper panels, then retract once built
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

      // Cruise boat follows exact analytic river centerline!
      const bX = -68 + ((elapsed * 3.8) % 136);
      const bZ = city.riverCenterZ(bX);
      const bDz = Math.cos(bX * 0.018) * 5.0 * 0.018 - 0.03;
      city.boatGroup.position.set(bX, -23.36, bZ);
      city.boatGroup.rotation.y = -Math.atan2(bDz, 1);
      city.cars.forEach(c => {
        c.x += c.dir * c.speed * dt;
        if (c.x > 88) c.x = -88;
        if (c.x < -88) c.x = 88;
        c.mesh.position.set(c.x, -23.42, c.baseZ - c.x * c.slope + c.lane);
      });

      // Animated panoramic glass elevators riding up/down Moscow-City facades outside BOTH windows!
      city.elevators.forEach(el => {
        const u = 0.5 + 0.5 * Math.sin(elapsed * el.speed + el.phase);
        el.cab.position.y = lerp(el.yMin + 1.5, el.yMax - 1.5, u);
      });
      // Subtle architectural media-facade LED wave across Moscow-City crowns & spines
      const mw = 0.5 + 0.5 * Math.sin(elapsed * 0.9);
      city.mediaLedMat.color.setRGB(lerp(1.0, 0.68, mw), lerp(0.86, 0.88, mw), lerp(0.64, 1.0, mw));
      // Shimmering specular wave glints gliding gently along Moskva River
      city.riverGlints.forEach(rg => {
        const gx = -76 + ((elapsed * rg.speed + rg.offset) % 152);
        rg.mesh.position.set(gx, -23.38, city.riverCenterZ(gx) + rg.lane);
        rg.mesh.material.opacity = 0.14 + 0.14 * Math.sin(elapsed * 2.2 + rg.phase);
      });

      // Living Sky Life visible outside apartment panoramic windows (clouds, birds, airliner, helicopter!)
      winLife.visible = p >= 0.34;
      const winYBase = p >= 0.54 ? 0.0 : 28.0;
      winClouds.forEach(cl => {
        let cx = cl.userData.baseX + ((elapsed * cl.userData.speed) % 130);
        if (cx > 68) cx -= 136;
        cl.position.set(cx, cl.userData.baseY + (p >= 0.54 ? -4.5 : 22.0), cl.position.z);
      });
      birds.forEach(b => {
        const ud = b.userData;
        const a = elapsed * ud.spd + ud.ph;
        const bx = ud.side === -1 ? (-18.5 + Math.cos(a) * ud.rad) : (16.5 + Math.cos(a) * ud.rad);
        const bz = -6.0 + Math.sin(a * 1.4) * (ud.rad * 0.85);
        b.position.set(bx, winYBase + ud.yOff + Math.sin(a * 2.0) * 0.45, bz);
        b.rotation.y = Math.atan2(Math.cos(a * 1.4) * ud.rad * 1.2, -Math.sin(a) * ud.rad);
        const flap = Math.sin(elapsed * 8.5 + ud.ph * 2.0) * 0.58;
        ud.lWing.rotation.z = flap;
        ud.rWing.rotation.z = -flap;
      });
      const px = -78 + ((elapsed * 5.2) % 156);
      planeGroup.position.set(px, winYBase + 7.2, -46);
      planeStrobe.color.setRGB(1.0, Math.sin(elapsed * 6.5) > 0.4 ? 0.95 : 0.16, Math.sin(elapsed * 6.5) > 0.4 ? 0.95 : 0.12);
      const hx = 42 - ((elapsed * 2.6) % 84);
      heliGroup.position.set(hx, winYBase + 4.4 + Math.sin(elapsed * 1.4) * 0.25, -18 + Math.sin(elapsed * 0.35) * 4.0);
      heliGroup.rotation.y = Math.PI;
      rotor.rotation.y = elapsed * 24.0;
      // Gentle living window breeze swaying sheer white panoramic curtains
      apt.curtainFolds.forEach(cf => {
        cf.mesh.rotation.z = Math.sin(elapsed * 1.3 + cf.phase) * 0.018;
        cf.mesh.position.x = cf.baseX + Math.sin(elapsed * 1.3 + cf.phase) * 0.025;
      });

      const inApt = smooth((p - 0.52) / 0.08);
      curCityDrop += ((inApt * tier.cityDrop) - curCityDrop) * Math.min(1, dt * 4);
      city.groundGroup.position.y = curCityDrop;
      // Align Mercury Tower's dry-land plaza (z=-32) directly underneath the apartment (0,0) on window entry!
      // Eliminates apartment sitting over the river AND frames Federation/Imperia/Evolution/OKO outside every window!
      city.groundGroup.position.z = (p >= 0.545) ? 32.0 : 0.0;
      city.groundPlane.position.y = -24 + curCityDrop;

      const openCutaway = smooth(clamp((p - 0.57) / 0.035, 0, 1)) * (1.0 - smooth(clamp((p - 0.75) / 0.035, 0, 1)));
      const openFinale  = smooth(clamp((p - 0.938) / 0.025, 0, 1));
      const ceilOpen = Math.max(openCutaway, openFinale);
      apt.ceilGroup.visible = ceilOpen < 0.98;
      apt.ceilGroup.position.y = ceilOpen * 3.8;
      apt.ceilMat.opacity = Math.max(0.0, 1.0 - ceilOpen * 1.15);
      apt.ceilMat.color.copy(cWallGrey).lerp(cWallWhite, easeOutCubic(clamp((p - 0.65) / 0.08, 0, 1)));

      city.heroGroup.visible = p < 0.57;
      apt.apt.visible = p > 0.535;
      externalCityGroup.visible = externalCityGroup.children.length > 0 && p < 0.57;
      externalAptGroup.visible  = externalAptGroup.children.length > 0 && p > 0.535;

      // Restrained outdoor fog (0.0012), completely disabled inside apartment rooms (0.0)!
      scene.fog.density = lerp(0.0012, 0.0, inApt);

      clouds.group.visible = p < 0.48;
      const cloudFade = 1.0 - smooth((p - 0.24) / 0.16);
      clouds.clouds.forEach(cl => {
        const ud = cl.userData;
        cl.position.y = ud.baseY + Math.sin(elapsed * ud.speed + ud.phase) * 0.42;
        cl.position.x = ud.baseX + Math.sin(elapsed * ud.speed * 0.4 + ud.phase) * 0.80;
        cl.scale.setScalar(Math.max(0.001, lerp(1, 0.01, 1 - cloudFade)));
      });

      // Click-only warm golden-amber glowing floor bands on Mercury Tower (restrained, never clipping white!)
      const focusFloorAmt = smooth((p - 0.35) / 0.06) * (1.0 - smooth((p - 0.54) / 0.04));
      FLOOR_TIERS.forEach(ft => {
        const fb = city.floorBands[ft.id];
        const isSel = ft.id === activeTierId;
        const pulse = 0.90 + 0.10 * Math.sin(elapsed * 2.4);
        const tgt = isSel ? Math.max(0.30, focusFloorAmt) * pulse : 0.0;
        const rimTgt = isSel ? Math.max(0.42, focusFloorAmt) * 0.92 : focusFloorAmt * 0.18;
        fb.cur += (tgt - fb.cur) * Math.min(1, dt * 6);
        fb.rimCur += (rimTgt - fb.rimCur) * Math.min(1, dt * 6);
        fb.glowMat.emissiveIntensity = fb.cur * 1.05;
        fb.glowMat.opacity = Math.min(0.62, fb.cur * 0.54);
        fb.haloMat.uniforms.uOpacity.value = Math.min(0.38, fb.cur * 0.34);
        fb.rimMat.opacity = Math.min(0.95, fb.rimCur);
      });
      city.floorLight.color.setHex(0xffa43c);
      city.floorLight.position.y += ((tier.y - city.heroGroup.position.y) - city.floorLight.position.y) * Math.min(1, dt * 5);
      city.floorLight.intensity = focusFloorAmt * 1.50;

      // ===== STAGE 4: RAW GREY BOX (58–63%) -> 7-STEP BLACK & WHITE (Ч/Б) INTERIOR (63–75%) =====
      const transP = clamp((p - 0.615) / 0.135, 0, 1);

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

      // Smooth architectural transition: raw concrete -> clean bright light stone/marble!
      apt.floorSeams.visible = waveP >= 0.34;
      const stoneBlend = easeOutCubic(clamp((waveP - 0.15) / 0.55, 0, 1));
      apt.mats.floorMat.color.copy(cGreyConcrete).lerp(cStoneWhite, stoneBlend);
      apt.mats.floorMat.roughness = lerp(0.88, 0.26, stoneBlend);
      apt.mats.bathFloorMat.color.copy(cBathGrey).lerp(cBathWhite, easeOutCubic(clamp((waveP - 0.40) / 0.45, 0, 1)));
      apt.mats.bathFloorMat.roughness = lerp(0.82, 0.14, stoneBlend);
      const wallBlend = easeOutCubic(clamp((transP - 0.24) / 0.18, 0, 1));
      apt.mats.wallMainMat.color.copy(cWallGrey).lerp(cWallWhite, wallBlend);
      apt.mats.wallMainMat.roughness = lerp(0.90, 0.58, wallBlend);

      apt.growItems.forEach(g => {
        const lt = clamp((transP - g.userData.start) / g.userData.dur, 0, 1);
        if (lt <= 0.005) g.visible = false;
        else {
          g.visible = true;
          if (g.userData.fromTop) { g.scale.set(1, 1, 1); g.position.y = lerp(2.2, 0.0, easeOutCubic(lt)); }
          else { const s = Math.max(0.001, easeOutBack(lt)); g.scale.set(s, Math.min(1.06, s), s); g.position.y = 0; }
        }
      });

      const lightAmt = smoother(clamp((transP - 0.72) / 0.28, 0, 1));
      apt.mats.ledWarmMat.emissiveIntensity = lightAmt * 1.35;
      apt.mats.ledWhiteMat.emissiveIntensity = lightAmt * 1.05;
      apt.lights.kitLight.intensity = lightAmt * 0.95;
      apt.lights.livLight.intensity = lightAmt * 0.72;
      apt.lights.backLight.intensity = lightAmt * 0.60;

      // Damped cinema-crane camera lerp (~0.05/frame)
      const camLerp = 1.0 - Math.pow(0.95, Math.min(3.0, dt * 60.0));
      smMouseX += (mouseX - smMouseX) * camLerp;
      smMouseY += (mouseY - smMouseY) * camLerp;
      const pxScale = (p > 0.80 && p < 0.95) ? 0.12 : 0.36;

      const s = sampleCam(p, tier.y);
      desPos.set(s.pos[0] + smMouseX * pxScale, s.pos[1] - smMouseY * pxScale * 0.6, s.pos[2]);
      desTgt.set(s.tgt[0], s.tgt[1], s.tgt[2]);
      if (!camInitialized) {
        camPos.copy(desPos); camTgt.copy(desTgt);
        camera.fov = s.fov; camera.updateProjectionMatrix();
        camInitialized = true;
      } else {
        camPos.lerp(desPos, camLerp);
        camTgt.lerp(desTgt, camLerp);
        if (Math.abs(camera.fov - s.fov) > 0.02) { camera.fov = lerp(camera.fov, s.fov, camLerp); camera.updateProjectionMatrix(); }
      }
      camera.position.copy(camPos);
      camera.lookAt(camTgt);
      skyDome.position.copy(camera.position);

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
        renderer.render(scene, camera);
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return {
      FLOOR_TIERS, STAGES, TOWER_STEPS, BUILD_STEPS, HOTSPOTS,
      setProgress(p) { targetProgress = clamp(p, 0, 1); },
      goProgress(p) { playing = false; targetProgress = clamp(p, 0, 1); },
      getProgress() { return targetProgress; },
      goStage(idx) {
        const i = Math.max(0, Math.min(STAGES.length - 1, idx));
        playing = false;
        const st = STAGES[i];
        targetProgress = i === 0 ? 0.01 : clamp((st.t0 + Math.min(1, st.t1)) * 0.5, 0, 1);
      },
      setTier(id) { activeTierId = id; },
      setRepairMode(m) { repairMode = m || 'full'; },
      setActive(flag) { active = !!flag; },
      loadCustomModels,
      play() { playing = true; if (targetProgress >= 0.97) { progress = 0; targetProgress = 0; } },
      pause() { playing = false; },
      isPlaying() { return playing; },
      stop() {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('click', onClick);
        envPink.dispose(); envBlue.dispose();
        if (customEnvTex) customEnvTex.dispose();
        renderer.dispose();
      }
    };
  }

  return { create, FLOOR_TIERS, STAGES, TOWER_STEPS, BUILD_STEPS, HOTSPOTS };
})();
