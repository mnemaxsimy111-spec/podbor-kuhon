/* ==========================================================================
   3D-МАКЕТ КВАРТИРЫ, ЧАСТНОГО ДОМА И ГАРАЖА — «ФАСАД» (Three.js WebGL)
   v28: Архитектурная детализация уровня дизайн-студии:
   - Процедурный PMREM environment map (чистые отражения без CanvasTexture!)
   - Фундаментный цоколь, плинтусы, рамы окон со стёклами, двери с ручками
   - Детальный гараж: размеченный пол, секционные ворота с окошками,
     скульптурный 3D-автомобиль (кузов, остекление, фары, диски, зеркала),
     открытые металлические стеллажи с ящиками и шинами, красный тумбовый ящик
   - Детальная мастерская (верстак, тиски, перфопанель с инструментом, табурет)
   - Детальные комнаты: кухня (мойка, кран, варочная, вытяжка, холодильник,
     стол и стулья), гостиная (ковёр, подушки, плед, ТВ, торшер, рейки),
     спальня (мягкая спинка, одеяло, тумбы с лампами, шкаф), ванная (ванна,
     стеклянный душ, тумба, зеркало с LED, полотенцесушитель), прихожая,
     балкон (декинг, ограждение, шкафы со швами, сушилка «Лиана» с бельём,
     кресло, столик, растения), лестницы (тетивы, балясины, поручень)
   - Оптимизировано для телефонов (DPR <= 1.5, 0 CanvasTexture, мягкие тени)
   ========================================================================== */

window.APT_3D = (() => {
  'use strict';

  const FLOOR_H = 2.85;
  const WALL_H_CUT = 1.72;
  const WALL_H_FULL = 2.68;

  const FLOOR_TINTS = {
    kitchen:  0xe2dcd2,
    living:   0xc9ae8c,
    bedroom:  0xc2aa8c,
    bathroom: 0xcad6df,
    hallway:  0xc4c0b8,
    balcony:  0x9a7b58,
    stairs:   0xc7a87e,
    garage:   0x7c838d,
    workshop: 0x9b9287,
    utility:  0x8c939d
  };

  function create(canvas, opts = {}) {
    if (!canvas || !window.THREE) return null;
    const T = window.THREE;

    let renderer = null;
    try {
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      return null;
    }
    const isMobile = window.innerWidth <= 780;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.78;
    renderer.setClearColor(0xe6e3dc, 1);

    const scene = new T.Scene();
    scene.fog = new T.Fog(0xe6e3dc, 36, 90);

    // Balanced low-glare studio PMREM environment (0 CanvasTexture!) for crisp glossy car & metal reflections
    try {
      if (T.PMREMGenerator) {
        const envScene = new T.Scene();
        envScene.background = new T.Color(0x28303b);
        const skyDome = new T.Mesh(
          new T.SphereGeometry(20, 16, 12),
          new T.MeshBasicMaterial({ color: 0x5c6878, side: T.BackSide })
        );
        envScene.add(skyDome);
        const sunCard = new T.Mesh(
          new T.PlaneGeometry(8, 8),
          new T.MeshBasicMaterial({ color: 0xffe8c2 })
        );
        sunCard.position.set(10, 12, 8); sunCard.lookAt(0, 0, 0);
        envScene.add(sunCard);
        const coolCard = new T.Mesh(
          new T.PlaneGeometry(10, 6),
          new T.MeshBasicMaterial({ color: 0x7da5d6 })
        );
        coolCard.position.set(-12, 9, -8); coolCard.lookAt(0, 0, 0);
        envScene.add(coolCard);
        const pmrem = new T.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(envScene, 0.04).texture;
        pmrem.dispose();
      }
    } catch {}

    const camera = new T.PerspectiveCamera(38, 16 / 9, 0.15, 130);

    // Rich contrast architectural studio lighting rig
    const hemi = new T.HemisphereLight(0xfff5e4, 0x3b4048, 0.42);
    scene.add(hemi);
    const key = new T.DirectionalLight(0xffe8c8, 1.38);
    key.position.set(13, 22, 14);
    key.castShadow = true;
    key.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    key.shadow.bias = -0.0005;
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 65;
    const sc = 15;
    key.shadow.camera.left = -sc; key.shadow.camera.right = sc;
    key.shadow.camera.top = sc; key.shadow.camera.bottom = -sc;
    scene.add(key);

    const fill = new T.DirectionalLight(0x9cbbe8, 0.30);
    fill.position.set(-16, 11, -10);
    scene.add(fill);

    const rim = new T.DirectionalLight(0xffdfb0, 0.22);
    rim.position.set(6, 9, -18);
    scene.add(rim);

    // Studio floor + subtle architectural grid ring
    const ground = new T.Mesh(
      new T.PlaneGeometry(90, 90),
      new T.MeshStandardMaterial({ color: 0xe6e3dc, roughness: 0.94, metalness: 0.0 })
    );
    ground.rotation.x = -Math.PI * 0.5;
    ground.position.y = -0.34;
    ground.receiveShadow = true;
    scene.add(ground);

    const grid = new T.GridHelper(32, 32, 0xc9c4b9, 0xd8d4ca);
    grid.position.y = -0.335;
    scene.add(grid);

    const root = new T.Group();
    scene.add(root);

    const state = {
      plan: null,
      cfg: {},
      viewMode: 'all',
      showWalls: true,
      showRoof: false,
      active: true,
      yaw: 0.72, tYaw: 0.72,
      pitch: 0.54, tPitch: 0.54,
      dist: 16, tDist: 16,
      target: new T.Vector3(0, 1.0, 0),
      tTarget: new T.Vector3(0, 1.0, 0),
      center: { cx: 4, cz: 4, span: 10 }
    };

    const pickables = [];
    const raycaster = new T.Raycaster();
    const pointer = new T.Vector2();

    function hexColor(hex, fallback) {
      try { return new T.Color(hex || fallback); } catch { return new T.Color(fallback); }
    }

    function matStd(color, rough = 0.55, metal = 0.0, extra = {}) {
      return new T.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra));
    }

    function matPhys(color, rough = 0.16, metal = 0.5, extra = {}) {
      return new T.MeshPhysicalMaterial(Object.assign({ color, roughness: rough, metalness: metal, clearcoat: 0.85, clearcoatRoughness: 0.08 }, extra));
    }

    function addBox(parent, w, h, d, x, y, z, mat, cast = true) {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    function addCyl(parent, rt, rb, h, seg, x, y, z, mat, rx = 0, rz = 0, cast = true) {
      const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat);
      m.position.set(x, y, z);
      if (rx) m.rotation.x = rx;
      if (rz) m.rotation.z = rz;
      m.castShadow = cast;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    function addPlant(parent, x, yBase, z, scale = 1.0, potColor = 0xc2774f) {
      const mPot = matStd(potColor, 0.72);
      const mSoil = matStd(0x3a2d23, 0.96);
      const mLeaf1 = matStd(0x386641, 0.76);
      const mLeaf2 = matStd(0x4f8050, 0.72);
      addCyl(parent, 0.14 * scale, 0.10 * scale, 0.24 * scale, 14, x, yBase + 0.12 * scale, z, mPot);
      addCyl(parent, 0.125 * scale, 0.125 * scale, 0.02 * scale, 12, x, yBase + 0.24 * scale, z, mSoil, 0, 0, false);
      const leaves = [
        [0, 0.42, 0, 0.16, mLeaf1],
        [0.09, 0.36, 0.06, 0.12, mLeaf2],
        [-0.08, 0.38, -0.05, 0.13, mLeaf2],
        [0.04, 0.50, -0.04, 0.11, mLeaf1]
      ];
      leaves.forEach(([ox, oy, oz, rad, mat]) => {
        const s = new T.Mesh(new T.SphereGeometry(rad * scale, 12, 10), mat);
        s.position.set(x + ox * scale, yBase + oy * scale, z + oz * scale);
        s.scale.set(1, 0.9, 1);
        s.castShadow = true;
        parent.add(s);
      });
    }

    function addWindowOnWall(parent, wall, x, yBase, z, w, h, thickness) {
      const mFrame = matStd(0x23272f, 0.35, 0.45);
      const mGlass = new T.MeshPhysicalMaterial({ color: 0xbde0f7, transparent: true, opacity: 0.36, roughness: 0.06, metalness: 0.1, clearcoat: 1.0, side: T.DoubleSide });
      const mSill = matStd(0xf6f5f2, 0.35);
      const wy = yBase + 1.15;
      if (wall === 'back') {
        addBox(parent, w, h, thickness * 0.35, x, wy, z + 0.005, mGlass, false);
        addBox(parent, w + 0.08, 0.06, thickness + 0.04, x, wy + h * 0.5, z, mFrame);
        addBox(parent, w + 0.10, 0.05, thickness + 0.08, x, wy - h * 0.5, z + 0.02, mSill);
        addBox(parent, 0.05, h, thickness + 0.04, x - w * 0.5, wy, z, mFrame);
        addBox(parent, 0.05, h, thickness + 0.04, x + w * 0.5, wy, z, mFrame);
        addBox(parent, 0.035, h, thickness + 0.02, x, wy, z, mFrame);
      } else {
        addBox(parent, thickness * 0.35, h, w, x + 0.005, wy, z, mGlass, false);
        addBox(parent, thickness + 0.04, 0.06, w + 0.08, x, wy + h * 0.5, z, mFrame);
        addBox(parent, thickness + 0.08, 0.05, w + 0.10, x + 0.02, wy - h * 0.5, z, mSill);
        addBox(parent, thickness + 0.04, h, 0.05, x, wy, z - w * 0.5, mFrame);
        addBox(parent, thickness + 0.04, h, 0.05, x, wy, z + w * 0.5, mFrame);
        addBox(parent, thickness + 0.02, h, 0.035, x, wy, z, mFrame);
      }
    }

    function addCar3D(parent, cx, yBase, cz, cw, cl, bodyHex) {
      const mPaint = matPhys(bodyHex, 0.20, 0.58);
      const mDark = matStd(0x16191f, 0.58, 0.35);
      const mGlass = matPhys(0x1f2f46, 0.05, 0.25, { transparent: true, opacity: 0.92, clearcoat: 1.0 });
      const mTire = matStd(0x14161a, 0.92, 0.0);
      const mRim = matStd(0xd8dde5, 0.24, 0.85);
      const mHead = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8dc, emissiveIntensity: 1.2, roughness: 0.1 });
      const mTail = new T.MeshStandardMaterial({ color: 0xff2222, emissive: 0xe61919, emissiveIntensity: 1.1, roughness: 0.15 });
      const mPlate = matStd(0xf5f5f5, 0.4);
      const mChrome = matStd(0xe4e8ee, 0.16, 0.92);

      // Sleek beveled LOWER hull extruded up to beltline ONLY — keeps windows/glass 100% exposed!
      const halfL = cl * 0.5;
      const gShape = new T.Shape();
      gShape.moveTo(-halfL, 0.25);
      gShape.lineTo(-halfL, 0.68);
      gShape.lineTo(-halfL + 0.12, 0.84);
      gShape.lineTo(halfL - 0.20, 0.84);
      gShape.lineTo(halfL - 0.05, 0.70);
      gShape.lineTo(halfL, 0.54);
      gShape.lineTo(halfL, 0.25);
      gShape.closePath();

      const extr = new T.ExtrudeGeometry(gShape, {
        depth: cw - 0.12,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.055,
        bevelThickness: 0.055
      });
      extr.rotateY(Math.PI * 0.5);
      extr.translate(-(cw - 0.12) * 0.5, 0, 0);
      const body = new T.Mesh(extr, mPaint);
      body.position.set(cx, yBase, cz);
      body.castShadow = true;
      body.receiveShadow = true;
      parent.add(body);

      // Dark matte bumper skirts, wheel-arch trim & rocker panels
      addBox(parent, cw + 0.04, 0.12, cl + 0.08, cx, yBase + 0.25, cz, mDark);

      // Crisp exposed tinted cabin greenhouse (side windows + sloped windshield + rear glass + painted roof!)
      const cabW = cw - 0.24, cabL = cl * 0.44, cabZ = cz - cl * 0.05;
      addBox(parent, cabW, 0.44, cabL, cx, yBase + 1.07, cabZ, mGlass);
      // Sloped glossy front windshield & rear glass
      const ws = new T.Mesh(new T.BoxGeometry(cabW - 0.02, 0.54, 0.05), mGlass);
      ws.position.set(cx, yBase + 1.07, cabZ + cabL * 0.5 + 0.14);
      ws.rotation.x = -0.68;
      parent.add(ws);
      const rw = new T.Mesh(new T.BoxGeometry(cabW - 0.02, 0.48, 0.05), mGlass);
      rw.position.set(cx, yBase + 1.07, cabZ - cabL * 0.5 - 0.12);
      rw.rotation.x = 0.72;
      parent.add(rw);
      // Thin painted roof cap + pillars + chrome roof rails
      addBox(parent, cabW + 0.04, 0.08, cabL + 0.04, cx, yBase + 1.32, cabZ, mPaint);
      [-1, 1].forEach(s => {
        const px = cx + s * (cabW * 0.5 - 0.02);
        addBox(parent, 0.05, 0.46, 0.06, px, yBase + 1.07, cabZ, mDark, false); // B-pillar
        addBox(parent, 0.045, 0.48, 0.06, px, yBase + 1.07, cabZ - cabL * 0.48, mPaint, false); // C-pillar
        addBox(parent, 0.035, 0.04, cabL * 0.78, cx + s * (cabW * 0.40), yBase + 1.39, cabZ, mChrome, false);
      });
      // Sunroof glass inset
      addBox(parent, cabW * 0.58, 0.02, cabL * 0.45, cx, yBase + 1.365, cabZ + 0.06, mGlass, false);
      // Side mirrors
      [-1, 1].forEach(s => {
        addBox(parent, 0.18, 0.09, 0.12, cx + s * (cw * 0.54), yBase + 0.88, cz + cl * 0.20, mPaint);
      });

      // Front grille + chrome bar + headlights + license plate (facing +Z toward gate)
      addBox(parent, cw * 0.52, 0.22, 0.04, cx, yBase + 0.46, cz + halfL + 0.055, mDark, false);
      addBox(parent, cw * 0.48, 0.025, 0.05, cx, yBase + 0.52, cz + halfL + 0.06, mChrome, false);
      addBox(parent, 0.36, 0.09, 0.03, cx, yBase + 0.34, cz + halfL + 0.062, mPlate, false);
      [-1, 1].forEach(s => {
        addBox(parent, 0.26, 0.09, 0.04, cx + s * (cw * 0.35), yBase + 0.62, cz + halfL + 0.05, mHead, false);
        addBox(parent, 0.28, 0.09, 0.04, cx + s * (cw * 0.33), yBase + 0.68, cz - halfL - 0.05, mTail, false);
      });
      // Rear full LED bar + diffuser
      addBox(parent, cw * 0.72, 0.032, 0.04, cx, yBase + 0.68, cz - halfL - 0.052, mTail, false);

      // 4 detailed wheels (tire + alloy hub + 5 spokes)
      const wr = 0.28;
      [[-1, 0.31], [1, 0.31], [-1, -0.31], [1, -0.31]].forEach(([sx, szf]) => {
        const wx = cx + sx * (cw * 0.49);
        const wz = cz + cl * szf;
        addCyl(parent, wr, wr, 0.21, 20, wx, yBase + wr, wz, mTire, 0, Math.PI * 0.5);
        addCyl(parent, wr * 0.62, wr * 0.62, 0.225, 16, wx, yBase + wr, wz, mRim, 0, Math.PI * 0.5, false);
        addCyl(parent, wr * 0.16, wr * 0.16, 0.24, 10, wx, yBase + wr, wz, mDark, 0, Math.PI * 0.5, false);
      });
    }

    function addOpenRack3D(parent, x, yBase, z, w, l, h = 1.92, withTires = false) {
      const mSteel = matStd(0x272c35, 0.36, 0.78);
      const mShelf = matStd(0x4a515c, 0.46, 0.55);
      const mBoxes = [matStd(0xc48f5a, 0.85), matStd(0x2b5f8c, 0.55), matStd(0x525864, 0.6), matStd(0xb54b38, 0.55)];
      const mTire = matStd(0x16181c, 0.92);
      const post = 0.035;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        addBox(parent, post, h, post, x + sx * (w * 0.5 - post), yBase + h * 0.5, z + sz * (l * 0.5 - post), mSteel);
      });
      const levels = [0.10, 0.56, 1.02, 1.48, h - 0.04];
      levels.forEach((ly, idx) => {
        addBox(parent, w - 0.02, 0.032, l - 0.02, x, yBase + ly, z, mShelf);
        if (idx === 1 && withTires) {
          for (let ti = 0; ti < 3; ti++) {
            const tx = w >= l ? x - w * 0.28 + ti * (w * 0.28) : x;
            const tz = w >= l ? z : z - l * 0.28 + ti * (l * 0.28);
            addCyl(parent, 0.20, 0.20, 0.14, 16, tx, yBase + ly + 0.22, tz, mTire, w >= l ? 0 : Math.PI * 0.5, w >= l ? Math.PI * 0.5 : 0);
          }
        } else if (idx > 0 && idx < 4) {
          const cnt = Math.max(2, Math.floor(Math.max(w, l) / 0.52));
          for (let bi = 0; bi < cnt; bi++) {
            const bMat = mBoxes[(idx + bi) % mBoxes.length];
            const bw = w >= l ? (w - 0.16) / cnt - 0.06 : w - 0.10;
            const bl = w >= l ? l - 0.10 : (l - 0.16) / cnt - 0.06;
            const bh = 0.22 + ((idx + bi) % 2) * 0.08;
            const bx = w >= l ? x - (w * 0.5) + 0.11 + (bi + 0.5) * ((w - 0.16) / cnt) : x;
            const bz = w >= l ? z : z - (l * 0.5) + 0.11 + (bi + 0.5) * ((l - 0.16) / cnt);
            addBox(parent, bw, bh, bl, bx, yBase + ly + 0.016 + bh * 0.5, bz, bMat);
          }
        }
      });
    }

    function buildStairs3D(parent, r, yBase, stairStyle) {
      const mStep = matStd(0xc39362, 0.48);
      const mSteel = matStd(0x1e2228, 0.34, 0.78);
      const steps = 12;
      const dh = FLOOR_H / steps;
      const cx = r.x + r.w * 0.5, cz = r.y + r.l * 0.5;
      if (stairStyle === 'u_shape') {
        const half = Math.floor(steps / 2);
        const runW = r.w * 0.43, runL = r.l * 0.70;
        for (let i = 0; i < half; i++) {
          const sy = yBase + dh * (i + 0.5);
          const sz = r.y + runL - (runL / half) * (i + 0.5);
          addBox(parent, runW, 0.07, runL / half + 0.04, r.x + runW * 0.52, sy, sz, mStep);
        }
        addBox(parent, r.w - 0.08, 0.09, r.l * 0.30, cx, yBase + dh * half, r.y + r.l * 0.16, mStep);
        for (let i = 0; i < half; i++) {
          const sy = yBase + dh * (half + i + 0.5);
          const sz = r.y + r.l * 0.30 + (runL / half) * (i + 0.5);
          addBox(parent, runW, 0.07, runL / half + 0.04, r.x + r.w - runW * 0.52, sy, sz, mStep);
        }
        // Slender steel center balusters & rail
        for (let i = 0; i <= 3; i++) {
          const pz = r.y + r.l * (0.34 + i * 0.19);
          addBox(parent, 0.035, FLOOR_H * 0.85, 0.035, cx, yBase + FLOOR_H * 0.425, pz, mSteel);
        }
      } else if (stairStyle === 'l_shape') {
        const p1 = 7, p2 = steps - p1;
        const stepZ = (r.l * 0.66) / p1;
        for (let i = 0; i < p1; i++) {
          addBox(parent, r.w * 0.52, 0.07, stepZ + 0.04, r.x + r.w * 0.28, yBase + dh * (i + 0.5), r.y + r.l - stepZ * (i + 0.5), mStep);
        }
        addBox(parent, r.w * 0.54, 0.09, r.l * 0.36, r.x + r.w * 0.28, yBase + dh * p1, r.y + r.l * 0.19, mStep);
        const stepX = (r.w * 0.48) / p2;
        for (let i = 0; i < p2; i++) {
          addBox(parent, stepX + 0.04, 0.07, r.l * 0.36, r.x + r.w * 0.55 + stepX * (i + 0.5), yBase + dh * (p1 + i + 0.5), r.y + r.l * 0.19, mStep);
        }
        for (let i = 0; i < 4; i++) {
          const t = i / 3;
          const pz = r.y + r.l * (0.94 - t * 0.60);
          const py = yBase + dh * p1 * t;
          addBox(parent, 0.035, 0.88, 0.035, r.x + r.w * 0.55, py + 0.44, pz, mSteel);
        }
        const hLen = Math.hypot(r.l * 0.62, dh * p1);
        const topRail = new T.Mesh(new T.BoxGeometry(0.045, 0.045, hLen), mSteel);
        topRail.position.set(r.x + r.w * 0.55, yBase + dh * p1 * 0.5 + 0.86, r.y + r.l * 0.64);
        topRail.rotation.x = Math.atan2(dh * p1, r.l * 0.62);
        parent.add(topRail);
      } else {
        const vertical = r.l >= r.w;
        for (let i = 0; i < steps; i++) {
          const sy = yBase + dh * (i + 0.5);
          if (vertical) {
            const dz = r.l / steps;
            addBox(parent, r.w - 0.16, 0.07, dz + 0.04, cx, sy, r.y + r.l - dz * (i + 0.5), mStep);
          } else {
            const dx = r.w / steps;
            addBox(parent, dx + 0.04, 0.07, r.l - 0.16, r.x + dx * (i + 0.5), sy, cz, mStep);
          }
        }
        const rLen = vertical ? Math.hypot(r.l, FLOOR_H * 0.72) : Math.hypot(r.w, FLOOR_H * 0.72);
        const rail = new T.Mesh(new T.BoxGeometry(vertical ? 0.045 : rLen, 0.045, vertical ? rLen : 0.045), mSteel);
        rail.position.set(vertical ? r.x + 0.12 : cx, yBase + FLOOR_H * 0.56 + 0.44, vertical ? cz : r.y + 0.12);
        if (vertical) rail.rotation.x = -Math.atan2(FLOOR_H * 0.72, r.l);
        else rail.rotation.z = Math.atan2(FLOOR_H * 0.72, r.w);
        parent.add(rail);
      }
    }

    function buildBalcony3D(parent, r, yBase, cfg) {
      const mDeck = matStd(0xa8825b, 0.62);
      const mDeckGap = matStd(0x6e543b, 0.85);
      const mGlass = new T.MeshPhysicalMaterial({ color: 0xbde0f5, transparent: true, opacity: 0.30, roughness: 0.06, clearcoat: 1.0, side: T.DoubleSide });
      const mMetal = matStd(0x20242a, 0.32, 0.78);
      const mCab = matStd(hexColor(cfg.lowerHex, '#3a3f48'), 0.44);
      const mCabDoor = matStd(hexColor(cfg.upperHex, '#f2f1ed'), 0.38);
      const mChrome = matStd(0xdce1e8, 0.18, 0.90);
      const mRope = matStd(0xfbfbfb, 0.4);
      const mTowels = [matStd(0xf0f4f8, 0.92), matStd(0x6b9ec2, 0.92), matStd(0xe8d9c5, 0.92)];

      // Decking wood slats
      const slatCount = Math.max(4, Math.floor((r.l >= r.w ? r.w : r.l) / 0.22));
      for (let i = 0; i < slatCount; i++) {
        if (r.l >= r.w) {
          const sx = r.x + (i + 0.5) * (r.w / slatCount);
          addBox(parent, r.w / slatCount - 0.015, 0.03, r.l - 0.08, sx, yBase + 0.015, r.y + r.l * 0.5, i % 2 ? mDeck : mDeckGap, false);
        } else {
          const sz = r.y + (i + 0.5) * (r.l / slatCount);
          addBox(parent, r.w - 0.08, 0.03, r.l / slatCount - 0.015, r.x + r.w * 0.5, yBase + 0.015, sz, i % 2 ? mDeck : mDeckGap, false);
        }
      }

      // Glass balustrade + posts + top handrail
      const railH = 1.06;
      addBox(parent, r.w, railH, 0.03, r.x + r.w * 0.5, yBase + railH * 0.5, r.y + 0.025, mGlass, false);
      addBox(parent, r.w, 0.055, 0.075, r.x + r.w * 0.5, yBase + railH, r.y + 0.025, mMetal);
      addBox(parent, 0.03, railH, r.l, r.x + r.w - 0.025, yBase + railH * 0.5, r.y + r.l * 0.5, mGlass, false);
      addBox(parent, 0.075, 0.055, r.l, r.x + r.w - 0.025, yBase + railH, r.y + r.l * 0.5, mMetal);
      addBox(parent, r.w, railH, 0.03, r.x + r.w * 0.5, yBase + railH * 0.5, r.y + r.l - 0.025, mGlass, false);
      addBox(parent, r.w, 0.055, 0.075, r.x + r.w * 0.5, yBase + railH, r.y + r.l - 0.025, mMetal);
      [[0.04, 0.04], [r.w - 0.04, 0.04], [r.w - 0.04, r.l - 0.04], [0.04, r.l - 0.04]].forEach(([px, pz]) => {
        addBox(parent, 0.05, railH + 0.04, 0.05, r.x + px, yBase + railH * 0.5, r.y + pz, mMetal);
      });

      // Detailed balcony wardrobe(s) with split doors & slim handles
      const wardType = cfg.balconyWardrobe || 'tall_closed';
      const addBalCab = (cx, cz, cw, cd, faceZ, faceX = 1) => {
        addBox(parent, cw, 1.96, cd, cx, yBase + 0.98, cz, mCab);
        if (faceZ) {
          addBox(parent, cw * 0.46, 1.88, 0.025, cx - cw * 0.24, yBase + 0.98, cz + (cd * 0.5 + 0.014) * faceZ, mCabDoor);
          addBox(parent, cw * 0.46, 1.88, 0.025, cx + cw * 0.24, yBase + 0.98, cz + (cd * 0.5 + 0.014) * faceZ, mCabDoor);
          addBox(parent, 0.02, 0.34, 0.03, cx - 0.06, yBase + 1.05, cz + (cd * 0.5 + 0.034) * faceZ, mChrome, false);
          addBox(parent, 0.02, 0.34, 0.03, cx + 0.06, yBase + 1.05, cz + (cd * 0.5 + 0.034) * faceZ, mChrome, false);
        } else {
          addBox(parent, 0.025, 1.88, cd * 0.46, cx + (cw * 0.5 + 0.014) * faceX, yBase + 0.98, cz - cd * 0.24, mCabDoor);
          addBox(parent, 0.025, 1.88, cd * 0.46, cx + (cw * 0.5 + 0.014) * faceX, yBase + 0.98, cz + cd * 0.24, mCabDoor);
          addBox(parent, 0.03, 0.34, 0.02, cx + (cw * 0.5 + 0.034) * faceX, yBase + 1.05, cz - 0.06, mChrome, false);
          addBox(parent, 0.03, 0.34, 0.02, cx + (cw * 0.5 + 0.034) * faceX, yBase + 1.05, cz + 0.06, mChrome, false);
        }
      };
      if (wardType !== 'none') {
        if (r.l >= r.w) {
          if (wardType === 'rack') addOpenRack3D(parent, r.x + r.w * 0.5, yBase, r.y + 0.32, r.w - 0.24, 0.46, 1.85, false);
          else {
            addBalCab(r.x + r.w * 0.5, r.y + 0.34, r.w - 0.22, 0.52, 1);
            if (wardType === 'double_wardrobe') addBalCab(r.x + r.w * 0.5, r.y + r.l - 0.34, r.w - 0.22, 0.52, -1);
          }
        } else {
          if (wardType === 'rack') addOpenRack3D(parent, r.x + 0.32, yBase, r.y + r.l * 0.5, 0.46, r.l - 0.24, 1.85, false);
          else {
            addBalCab(r.x + 0.34, r.y + r.l * 0.5, 0.52, r.l - 0.22, 0, 1);
            if (wardType === 'double_wardrobe') addBalCab(r.x + r.w - 0.34, r.y + r.l * 0.5, 0.52, r.l - 0.22, 0, -1);
          }
        }
      }

      // Ceiling laundry ropes («Лиана») with hangers & draped towels
      const ropeType = cfg.balconyRopes || 'liana_5';
      if (ropeType !== 'none') {
        const vertical = r.l >= r.w;
        const ry = yBase + 2.02;
        const rCount = ropeType === 'double_ropes' ? 5 : 3;
        for (let i = 0; i < rCount; i++) {
          const off = -0.34 + i * (0.68 / Math.max(1, rCount - 1));
          const len = Math.max(0.8, (vertical ? r.l : r.w) - (wardType === 'double_wardrobe' ? 1.48 : 1.12));
          if (vertical) {
            addBox(parent, 0.02, 0.02, len, r.x + r.w * 0.5 + off, ry, r.y + r.l * 0.5 + (wardType === 'double_wardrobe' ? 0 : 0.22), mRope, false);
          } else {
            addBox(parent, len, 0.02, 0.02, r.x + r.w * 0.5 + (wardType === 'double_wardrobe' ? 0 : 0.22), ry, r.y + r.l * 0.5 + off, mRope, false);
          }
        }
        const towelCount = ropeType === 'double_ropes' ? 3 : 2;
        for (let ti = 0; ti < towelCount; ti++) {
          const off = -0.26 + ti * 0.26;
          if (vertical) {
            addBox(parent, 0.032, 0.42 - (ti % 2) * 0.06, 0.42, r.x + r.w * 0.5 + off, ry - 0.20, r.y + r.l * (0.46 + ti * 0.09), mTowels[ti % 3], false);
          } else {
            addBox(parent, 0.42, 0.42 - (ti % 2) * 0.06, 0.032, r.x + r.w * (0.46 + ti * 0.09), ry - 0.20, r.y + r.l * 0.5 + off, mTowels[ti % 3], false);
          }
        }
      }

      // Lounge chair + round side table + plants
      const seat = cfg.balconySeating || 'lounge_set';
      if (seat === 'lounge_set') {
        const sx = r.x + r.w - 0.54, sz = r.y + r.l * 0.62;
        addBox(parent, 0.56, 0.36, 0.56, sx, yBase + 0.18, sz, matStd(0x8e7255, 0.85));
        addBox(parent, 0.52, 0.10, 0.52, sx, yBase + 0.40, sz, matStd(0xf0ece3, 0.92));
        addCyl(parent, 0.20, 0.20, 0.03, 16, sx - 0.48, yBase + 0.46, sz - 0.22, mDeck);
        addCyl(parent, 0.025, 0.05, 0.44, 10, sx - 0.48, yBase + 0.22, sz - 0.22, mMetal);
      }
      addPlant(parent, r.x + r.w - 0.28, yBase, r.y + r.l - 0.30, 0.95);
    }

    function buildRoomFurnishings(parent, r, yBase, cfg) {
      const mLow = matStd(hexColor(cfg.lowerHex, '#262930'), 0.44);
      const mUp  = matStd(hexColor(cfg.upperHex, '#f2f1ed'), 0.38);
      const mSofa = matStd(hexColor(cfg.sofaHex, '#3b4252'), 0.90);
      const mCush = matStd(hexColor(cfg.cushionHex, '#ece9e2'), 0.92);
      const mWhite = matStd(0xf6f6f3, 0.26);
      const mWood = matStd(0xbc9163, 0.52);
      const mOakDark = matStd(0x6e4e35, 0.54);
      const mSteel = matStd(0x23272f, 0.34, 0.78);
      const mChrome = matStd(0xe0e4ec, 0.18, 0.92);
      const mBrass = matStd(0xc6a35e, 0.28, 0.86);
      const mGlass = matPhys(0xc9e6fa, 0.06, 0.1, { transparent: true, opacity: 0.42, clearcoat: 1.0 });
      const mGlow = new T.MeshStandardMaterial({ color: 0xfff8e6, emissive: 0xffd996, emissiveIntensity: 1.15, roughness: 0.2 });
      const mLedCool = new T.MeshStandardMaterial({ color: 0xf4f9ff, emissive: 0xdff0ff, emissiveIntensity: 1.25, roughness: 0.18 });
      const mScreen = matPhys(0x131a26, 0.08, 0.25, { emissive: 0x1b2d47, emissiveIntensity: 0.35 });
      const cx = r.x + r.w * 0.5, cz = r.y + r.l * 0.5;

      if (r.type === 'kitchen') {
        const kl = Math.max(1.4, r.l - 0.55);
        // Kickplate + lower cabs + door seams + marble counter + backsplash
        addBox(parent, 0.54, 0.10, kl, r.x + 0.36, yBase + 0.05, cz, mSteel);
        addBox(parent, 0.62, 0.76, kl, r.x + 0.38, yBase + 0.48, cz, mLow);
        addBox(parent, 0.67, 0.05, kl + 0.04, r.x + 0.39, yBase + 0.89, cz, mWhite);
        addBox(parent, 0.04, 0.62, kl, r.x + 0.11, yBase + 1.22, cz, matStd(0xedeae4, 0.30));
        // Warm under-cabinet LED strip
        addBox(parent, 0.03, 0.025, kl - 0.2, r.x + 0.24, yBase + 1.50, cz, mGlow, false);
        // Upper cabinets + slim handles
        addBox(parent, 0.38, 0.72, Math.max(1.0, kl - 0.4), r.x + 0.28, yBase + 1.88, cz - 0.10, mUp);
        // Sink + gooseneck faucet
        addBox(parent, 0.42, 0.03, 0.48, r.x + 0.42, yBase + 0.915, cz - 0.42, mSteel, false);
        addBox(parent, 0.035, 0.26, 0.035, r.x + 0.24, yBase + 1.04, cz - 0.42, mChrome);
        addBox(parent, 0.16, 0.035, 0.035, r.x + 0.32, yBase + 1.16, cz - 0.42, mChrome);
        // Induction cooktop + angled range hood
        addBox(parent, 0.46, 0.015, 0.56, r.x + 0.42, yBase + 0.92, cz + 0.42, matStd(0x111317, 0.12, 0.25), false);
        addBox(parent, 0.32, 0.46, 0.58, r.x + 0.24, yBase + 1.66, cz + 0.42, mSteel);
        // Bosch-style tall white fridge
        addBox(parent, 0.64, 1.98, 0.64, r.x + 0.40, yBase + 0.99, r.y + r.l - 0.42, mWhite);
        addBox(parent, 0.025, 0.58, 0.025, r.x + 0.735, yBase + 1.38, r.y + r.l - 0.20, mChrome, false);
        addBox(parent, 0.025, 0.36, 0.025, r.x + 0.735, yBase + 0.52, r.y + r.l - 0.20, mChrome, false);
        // Dining table + 3 chairs + centerpiece vase
        if (r.w > 2.2) {
          const tx = r.x + r.w - 0.88, tz = cz;
          addBox(parent, 0.78, 0.045, 1.16, tx, yBase + 0.75, tz, mWhite);
          [[-0.32, -0.48], [0.32, -0.48], [-0.32, 0.48], [0.32, 0.48]].forEach(([ox, oz]) => {
            addBox(parent, 0.045, 0.74, 0.045, tx + ox, yBase + 0.37, tz + oz, mOakDark);
          });
          addCyl(parent, 0.06, 0.08, 0.20, 12, tx, yBase + 0.87, tz, mBrass);
          [[tx - 0.52, tz - 0.28], [tx - 0.52, tz + 0.28], [tx + 0.52, tz]].forEach(([chx, chz], idx) => {
            addBox(parent, 0.38, 0.05, 0.38, chx, yBase + 0.45, chz, mCush);
            addBox(parent, 0.05, 0.36, 0.36, chx + (idx === 2 ? 0.17 : -0.17), yBase + 0.65, chz, mSofa);
            addBox(parent, 0.32, 0.43, 0.32, chx, yBase + 0.215, chz, mSteel);
          });
        }
        addPlant(parent, r.x + r.w - 0.28, yBase, r.y + 0.30, 0.9);
      } else if (r.type === 'living') {
        const sw = Math.min(2.35, r.w * 0.58);
        // Area rug with trim
        addBox(parent, sw + 0.8, 0.02, Math.min(2.2, r.l * 0.56), cx, yBase + 0.01, cz + 0.2, matStd(0xe4dfd6, 0.96), false);
        // Multi-part sofa (base, cushions, backrest, armrests, throw pillows)
        const sz = r.y + r.l - 0.66;
        addBox(parent, sw, 0.26, 0.88, cx, yBase + 0.17, sz, mSofa);
        addBox(parent, sw - 0.26, 0.14, 0.72, cx, yBase + 0.36, sz - 0.04, mSofa);
        addBox(parent, sw, 0.44, 0.20, cx, yBase + 0.54, sz + 0.34, mSofa);
        [-1, 1].forEach(s => {
          addBox(parent, 0.15, 0.42, 0.88, cx + s * (sw * 0.5 - 0.075), yBase + 0.36, sz, mSofa);
          addBox(parent, 0.34, 0.28, 0.12, cx + s * (sw * 0.30), yBase + 0.55, sz + 0.14, mCush);
        });
        // Round marble coffee table + brass legs + decor
        addCyl(parent, 0.42, 0.42, 0.04, 22, cx, yBase + 0.38, cz - 0.10, mWhite);
        addCyl(parent, 0.04, 0.14, 0.36, 14, cx, yBase + 0.18, cz - 0.10, mBrass);
        addBox(parent, 0.24, 0.035, 0.17, cx - 0.10, yBase + 0.418, cz - 0.08, mOakDark, false);
        // Slatted accent wall + console + glowing TV
        const tvZ = r.y + 0.24;
        for (let i = -5; i <= 5; i++) {
          addBox(parent, 0.04, 1.55, 0.035, cx + i * 0.14, yBase + 1.05, r.y + 0.11, mWood, false);
        }
        addBox(parent, Math.min(1.85, r.w * 0.52), 0.38, 0.38, cx, yBase + 0.32, tvZ + 0.08, mLow);
        addBox(parent, Math.min(1.42, r.w * 0.42), 0.78, 0.04, cx, yBase + 1.06, tvZ - 0.04, mSteel);
        addBox(parent, Math.min(1.34, r.w * 0.40), 0.72, 0.02, cx, yBase + 1.06, tvZ - 0.015, mScreen, false);
        // Brass floor lamp + lush plant
        addCyl(parent, 0.018, 0.018, 1.56, 10, r.x + r.w - 0.42, yBase + 0.78, sz, mBrass);
        const shade = new T.Mesh(new T.SphereGeometry(0.14, 14, 10), mGlow);
        shade.position.set(r.x + r.w - 0.42, yBase + 1.58, sz);
        parent.add(shade);
        addPlant(parent, r.x + 0.42, yBase, r.y + 0.44, 1.15);
      } else if (r.type === 'bedroom') {
        const bw = Math.min(1.78, r.w * 0.58), bl = Math.min(2.06, r.l * 0.58);
        const bz = r.y + bl * 0.5 + 0.24;
        addBox(parent, bw + 0.85, 0.02, bl + 0.45, cx, yBase + 0.01, bz + 0.12, matStd(0xe4dfd7, 0.96), false);
        // Upholstered bed + vertical panel headboard + duvet + 4 pillows
        addBox(parent, bw + 0.10, 0.28, bl + 0.08, cx, yBase + 0.16, bz, mSofa);
        addBox(parent, bw - 0.08, 0.18, bl - 0.14, cx, yBase + 0.39, bz + 0.02, mWhite);
        addBox(parent, bw + 0.04, 0.14, bl * 0.62, cx, yBase + 0.44, bz + bl * 0.18, mCush);
        for (let i = -2; i <= 2; i++) {
          addBox(parent, (bw + 0.16) / 5 - 0.02, 1.06, 0.11, cx + i * ((bw + 0.16) / 5), yBase + 0.56, r.y + 0.19, mSofa);
        }
        [-1, 1].forEach(s => {
          addBox(parent, bw * 0.38, 0.12, 0.38, cx + s * (bw * 0.24), yBase + 0.52, r.y + 0.48, mWhite);
          // Nightstand + glowing lamp
          const nx = cx + s * (bw * 0.5 + 0.34);
          if (nx > r.x + 0.28 && nx < r.x + r.w - 0.28) {
            addBox(parent, 0.42, 0.42, 0.38, nx, yBase + 0.21, r.y + 0.34, mWood);
            addCyl(parent, 0.075, 0.10, 0.18, 12, nx, yBase + 0.51, r.y + 0.34, mGlow, 0, 0, false);
          }
        });
        // Floor-to-ceiling wardrobe with seams
        const wl = Math.min(1.9, r.l * 0.52);
        addBox(parent, 0.54, 1.96, wl, r.x + 0.36, yBase + 0.98, cz + 0.2, mUp);
        addBox(parent, 0.02, 1.88, wl * 0.48, r.x + 0.635, yBase + 0.98, cz - wl * 0.04, mCush, false);
        addBox(parent, 0.02, 0.36, 0.02, r.x + 0.65, yBase + 1.02, cz + 0.18, mBrass, false);
      } else if (r.type === 'bathroom') {
        // Freestanding oval tub + chrome filler
        const tx = r.x + Math.min(0.95, r.w * 0.48), tz = r.y + 0.48;
        addBox(parent, Math.min(1.52, r.w * 0.72), 0.52, 0.72, tx, yBase + 0.26, tz, mWhite);
        addBox(parent, Math.min(1.36, r.w * 0.62), 0.06, 0.56, tx, yBase + 0.50, tz, matPhys(0x88c8ea, 0.06, 0.08, { transparent: true, opacity: 0.72 }), false);
        addBox(parent, 0.04, 0.74, 0.04, tx - 0.66, yBase + 0.37, tz, mChrome);
        // Glass shower screen
        addBox(parent, 0.03, 1.72, 0.74, r.x + r.w - 0.62, yBase + 0.86, r.y + 0.48, mGlass, false);
        // Floating vanity + ceramic basin + round LED mirror
        addBox(parent, 0.44, 0.52, 0.84, r.x + 0.32, yBase + 0.54, r.y + r.l - 0.58, mWood);
        addCyl(parent, 0.19, 0.15, 0.11, 18, r.x + 0.34, yBase + 0.85, r.y + r.l - 0.58, mWhite);
        addCyl(parent, 0.32, 0.32, 0.03, 24, r.x + 0.125, yBase + 1.38, r.y + r.l - 0.58, mGlow, 0, Math.PI * 0.5, false);
        addCyl(parent, 0.28, 0.28, 0.04, 24, r.x + 0.135, yBase + 1.38, r.y + r.l - 0.58, mChrome, 0, Math.PI * 0.5, false);
        // Heated towel ladder
        addBox(parent, 0.04, 0.90, 0.44, r.x + r.w - 0.13, yBase + 1.15, r.y + r.l - 0.52, mSteel);
      } else if (r.type === 'hallway') {
        const wl = Math.min(2.0, r.l * 0.70);
        addBox(parent, 0.52, 1.96, wl, r.x + 0.36, yBase + 0.98, cz, mUp);
        addBox(parent, 0.02, 1.88, wl * 0.46, r.x + 0.625, yBase + 0.98, cz - wl * 0.24, mLow, false);
        // Upholstered bench + slatted wall
        addBox(parent, 0.40, 0.14, 0.90, r.x + r.w - 0.34, yBase + 0.38, cz, mSofa);
        addBox(parent, 0.36, 0.32, 0.82, r.x + r.w - 0.34, yBase + 0.16, cz, mSteel);
        for (let i = -3; i <= 3; i++) {
          addBox(parent, 0.03, 1.55, 0.04, r.x + r.w - 0.12, yBase + 0.92, cz + i * 0.12, mWood, false);
        }
      } else if (r.type === 'garage') {
        // Dark slate parking bay with crisp yellow safety lines + rubber wheel stops!
        const bayW = Math.min(r.w - 0.6, r.w > 5.0 ? 5.6 : 2.9);
        const mBay = matStd(0x4b525c, 0.64, 0.08);
        const mYellow = matStd(0xeab308, 0.45);
        addBox(parent, bayW, 0.012, r.l - 0.75, cx, yBase + 0.008, cz + 0.15, mBay, false);
        [-1, 1].forEach(s => {
          addBox(parent, 0.07, 0.016, r.l - 0.85, cx + s * (bayW * 0.48), yBase + 0.010, cz + 0.15, mYellow, false);
        });
        addBox(parent, bayW * 0.96, 0.016, 0.07, cx, yBase + 0.010, r.y + 0.62, mYellow, false);

        // Detailed sectional roll-up garage door (horizontal ribbed panels + frosted top windows!)
        const gateW = Math.min(r.w - 0.7, r.w > 5.0 ? 5.0 : 2.9);
        const gx = cx, gz = r.y + r.l - 0.06;
        const mGateFrame = matStd(0x1f242d, 0.35, 0.72);
        const mGatePanel = matStd(0x3a4250, 0.38, 0.55);
        const mGateWin = matPhys(0xc9e4f6, 0.14, 0.15, { transparent: true, opacity: 0.70 });
        addBox(parent, gateW + 0.16, 1.56, 0.11, gx, yBase + 0.78, gz, mGateFrame, false);
        for (let i = 0; i < 4; i++) {
          addBox(parent, gateW, 0.32, 0.07, gx, yBase + 0.22 + i * 0.36, gz + 0.025, mGatePanel, false);
        }
        const winCnt = r.w > 5.0 ? 6 : 4;
        for (let i = 0; i < winCnt; i++) {
          const wx = gx - gateW * 0.42 + i * ((gateW * 0.84) / Math.max(1, winCnt - 1));
          addBox(parent, 0.38, 0.16, 0.09, wx, yBase + 1.30, gz + 0.028, mGateWin, false);
        }

        // Sculptural detailed 3D car(s)!
        const cars = r.w > 5.0 ? 2 : 1;
        const carHexes = [0x991b1b, 0x1e3a5f];
        for (let i = 0; i < cars; i++) {
          const carX = r.x + (i + 0.5) * (r.w / cars);
          const carZ = cz + 0.20;
          const cw = Math.min(1.80, (r.w / cars) - 0.82);
          const cl = Math.min(4.15, r.l - 1.35);
          addCar3D(parent, carX, yBase, carZ, cw, cl, carHexes[i % 2]);
          // Rubber wheel stop
          addBox(parent, cw * 0.72, 0.08, 0.12, carX, yBase + 0.04, carZ - cl * 0.5 - 0.18, mYellow, false);
        }

        // Open steel storage rack with boxes & spare tires at back wall + red rolling tool chest on left wall!
        addOpenRack3D(parent, cx, yBase, r.y + 0.38, Math.min(2.4, r.w * 0.60), 0.48, 1.88, true);
        if (r.l > 4.5) {
          const tx = r.x + 0.38, tz = r.y + 2.65;
          addBox(parent, 0.48, 0.92, 0.84, tx, yBase + 0.46, tz, matStd(0xa8161a, 0.34, 0.52));
          for (let d = 0; d < 4; d++) {
            addBox(parent, 0.025, 0.11, 0.72, tx + 0.25, yBase + 0.24 + d * 0.18, tz, mChrome, false);
          }
          addBox(parent, 0.52, 0.04, 0.88, tx, yBase + 0.94, tz, matStd(0x1f242d, 0.4, 0.6), false);
        }
        // Overhead IP65-style linear LED shop bar floating softly
        addBox(parent, Math.min(2.4, r.w * 0.6), 0.045, 0.10, cx, yBase + 2.38, cz, mLedCool, false);
      } else if (r.type === 'workshop') {
        const mMetal = matStd(0x232830, 0.34, 0.78);
        const mRed = matStd(0xb91c1c, 0.36, 0.50);
        const mBlue = matStd(0x1d4ed8, 0.38, 0.60);
        const mTop = matStd(0xb38452, 0.56);
        const bl = Math.min(2.25, r.l - 0.6);
        // Heavy-duty butcher-block workbench + red drawers + steel frame
        addBox(parent, 0.70, 0.06, bl, r.x + 0.46, yBase + 0.86, cz, mTop);
        [[-0.28, -bl * 0.45], [0.28, -bl * 0.45], [-0.28, bl * 0.45], [0.28, bl * 0.45]].forEach(([ox, oz]) => {
          addBox(parent, 0.05, 0.84, 0.05, r.x + 0.46 + ox, yBase + 0.42, cz + oz, mMetal);
        });
        addBox(parent, 0.60, 0.68, 0.62, r.x + 0.46, yBase + 0.44, cz - bl * 0.24, mRed);
        for (let d = 0; d < 3; d++) {
          addBox(parent, 0.02, 0.12, 0.52, r.x + 0.77, yBase + 0.26 + d * 0.18, cz - bl * 0.24, mChrome, false);
        }
        // Blue bench vise on corner
        addBox(parent, 0.16, 0.14, 0.18, r.x + 0.68, yBase + 0.96, cz + bl * 0.36, mBlue);
        // Pegboard + tool silhouettes
        addBox(parent, 0.04, 0.82, bl - 0.15, r.x + 0.14, yBase + 1.38, cz, mMetal);
        for (let i = -3; i <= 3; i++) {
          addBox(parent, 0.02, 0.26 + (Math.abs(i) % 2) * 0.10, 0.045, r.x + 0.17, yBase + 1.38, cz + i * 0.22, mChrome, false);
        }
        // Workshop stool
        addCyl(parent, 0.18, 0.18, 0.04, 16, r.x + 1.18, yBase + 0.62, cz + 0.20, mTop);
        addCyl(parent, 0.03, 0.03, 0.60, 10, r.x + 1.18, yBase + 0.30, cz + 0.20, mMetal);
      } else if (r.type === 'utility') {
        addOpenRack3D(parent, r.x + 0.36, yBase, cz, 0.46, Math.min(2.2, r.l - 0.35), 1.92, true);
        if (r.w >= 1.9) {
          addBox(parent, 0.52, 1.88, 0.64, r.x + r.w - 0.40, yBase + 0.94, r.y + 0.44, matStd(0x475569, 0.48, 0.42));
        }
      }
    }

    function clearRoot() {
      while (root.children.length) root.remove(root.children[0]);
      pickables.length = 0;
    }

    function rebuild() {
      clearRoot();
      if (!state.plan || !Array.isArray(state.plan.rooms) || !state.plan.rooms.length) return;
      const rooms = state.plan.rooms;
      const floors = Math.max(1, Math.min(3, state.plan.floors || 1));
      const stairStyle = state.plan.stairStyle || 'straight';
      const cfg = state.cfg || {};

      let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
      rooms.filter(r => (r.floor || 1) <= floors).forEach(r => {
        minX = Math.min(minX, r.x); maxX = Math.max(maxX, r.x + r.w);
        minZ = Math.min(minZ, r.y); maxZ = Math.max(maxZ, r.y + r.l);
      });
      const cx = (minX + maxX) * 0.5, cz = (minZ + maxZ) * 0.5;
      const span = Math.max(6, maxX - minX, maxZ - minZ);
      state.center = { cx, cz, span };

      const content = new T.Group();
      content.position.set(-cx, 0, -cz);
      root.add(content);

      // Stepped architectural plinth foundation underneath the whole building!
      const plinthW = (maxX - minX) + 0.52;
      const plinthL = (maxZ - minZ) + 0.52;
      addBox(content, plinthW, 0.22, plinthL, cx, -0.23, cz, matStd(0xd3cfc6, 0.88), false);

      const wallMat = matStd(0xf4f1eb, 0.84);
      const wallCapMat = matStd(0x282c34, 0.65);
      const baseBoardMat = matStd(0x2f333b, 0.58);
      const wallH = state.viewMode === 'all' && floors >= 2 ? WALL_H_CUT : WALL_H_FULL;

      rooms.forEach(r => {
        const rf = r.floor || 1;
        if (rf > floors) return;
        if (typeof state.viewMode === 'number' && rf !== state.viewMode) return;
        const yBase = (rf - 1) * FLOOR_H;

        if (!(r.type === 'stairs' && rf >= 2)) {
          const slabCol = FLOOR_TINTS[r.type] || 0xd4d0c8;
          const slab = addBox(
            content, r.w, 0.14, r.l, r.x + r.w * 0.5, yBase - 0.07, r.y + r.l * 0.5,
            matStd(slabCol, r.type === 'garage' ? 0.62 : 0.72),
            false
          );
          slab.userData = { roomId: r.id, roomType: r.type, roomName: r.name, roomW: r.w, roomL: r.l };
          pickables.push(slab);
        }

        if (r.type === 'stairs') {
          if (rf < floors || floors === 1) buildStairs3D(content, r, yBase, stairStyle);
          return;
        }
        if (r.type === 'balcony') {
          buildBalcony3D(content, r, yBase, cfg);
          return;
        }

        if (state.showWalls) {
          const wt = 0.11;
          // Back wall (Z = r.y) & Left wall (X = r.x) with dark top cutaway cap & baseboards!
          addBox(content, r.w, wallH, wt, r.x + r.w * 0.5, yBase + wallH * 0.5, r.y + wt * 0.5, wallMat);
          addBox(content, r.w, 0.035, wt + 0.01, r.x + r.w * 0.5, yBase + wallH + 0.015, r.y + wt * 0.5, wallCapMat, false);
          addBox(content, wt, wallH, r.l, r.x + wt * 0.5, yBase + wallH * 0.5, r.y + r.l * 0.5, wallMat);
          addBox(content, wt + 0.01, 0.035, r.l, r.x + wt * 0.5, yBase + wallH + 0.015, r.y + r.l * 0.5, wallCapMat, false);
          // Interior dark baseboards
          if (r.type !== 'garage') {
            addBox(content, r.w - wt, 0.09, 0.025, r.x + r.w * 0.5 + wt * 0.5, yBase + 0.045, r.y + wt + 0.012, baseBoardMat, false);
            addBox(content, 0.025, 0.09, r.l - wt, r.x + wt + 0.012, yBase + 0.045, r.y + r.l * 0.5 + wt * 0.5, baseBoardMat, false);
          }
          // Low cutaway front/right walls
          const cutH = Math.min(wallH, 0.34);
          addBox(content, r.w, cutH, wt, r.x + r.w * 0.5, yBase + cutH * 0.5, r.y + r.l - wt * 0.5, wallMat);
          addBox(content, r.w, 0.03, wt + 0.01, r.x + r.w * 0.5, yBase + cutH + 0.015, r.y + r.l - wt * 0.5, wallCapMat, false);
          addBox(content, wt, cutH, r.l, r.x + r.w - wt * 0.5, yBase + cutH * 0.5, r.y + r.l * 0.5, wallMat);
          addBox(content, wt + 0.01, 0.03, r.l, r.x + r.w - wt * 0.5, yBase + cutH + 0.015, r.y + r.l * 0.5, wallCapMat, false);

          // Real recessed windows on larger habitable rooms
          if (wallH >= 2.0 && (r.type === 'living' || r.type === 'bedroom' || r.type === 'kitchen') && r.l >= 3.2) {
            addWindowOnWall(content, 'left', r.x + wt * 0.5, yBase, r.y + r.l * 0.5, 1.35, 1.15, wt);
          }
        }

        buildRoomFurnishings(content, r, yBase, cfg);
      });

      // Architectural pitched gable roof (clean eaves overhang, translucent charcoal standing-seam look)
      if (state.showRoof && state.viewMode === 'all') {
        const topY = floors * FLOOR_H + 0.08;
        const rw = (maxX - minX) + 0.9;
        const rl = (maxZ - minZ) + 0.9;
        const rHeight = 1.65;
        const mRoof = matStd(0x2f3540, 0.48, 0.35, { transparent: true, opacity: 0.90 });
        const slopeLen = Math.hypot(rw * 0.52, rHeight);
        const ang = Math.atan2(rHeight, rw * 0.52);
        const sLeft = new T.Mesh(new T.BoxGeometry(slopeLen, 0.08, rl), mRoof);
        sLeft.position.set(cx - rw * 0.25, topY + rHeight * 0.5, cz);
        sLeft.rotation.z = ang;
        content.add(sLeft);
        const sRight = new T.Mesh(new T.BoxGeometry(slopeLen, 0.08, rl), mRoof);
        sRight.position.set(cx + rw * 0.25, topY + rHeight * 0.5, cz);
        sRight.rotation.z = -ang;
        content.add(sRight);
        addBox(content, 0.14, 0.10, rl + 0.04, cx, topY + rHeight + 0.02, cz, matStd(0x1b1f26, 0.4, 0.6), false);
      }

      const tgtY = typeof state.viewMode === 'number'
        ? (state.viewMode - 1) * FLOOR_H + 0.9
        : (floors === 3 ? 3.8 : floors === 2 ? 2.4 : 0.85);
      state.tTarget.set(0, tgtY, 0);
      state.tDist = Math.max(8.5, span * (state.viewMode === 'all' ? (floors === 3 ? 1.82 : floors === 2 ? 1.56 : 1.28) : 1.28));
    }

    function resize() {
      const w = Math.max(260, canvas.clientWidth || 640);
      const h = Math.max(240, canvas.clientHeight || 400);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    let rafId = 0, alive = true;
    function tick() {
      if (!alive) return;
      rafId = requestAnimationFrame(tick);
      if (!state.active) return;
      state.yaw += (state.tYaw - state.yaw) * 0.12;
      state.pitch += (state.tPitch - state.pitch) * 0.12;
      state.dist += (state.tDist - state.dist) * 0.12;
      state.target.lerp(state.tTarget, 0.12);

      const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      camera.position.set(
        state.target.x + Math.sin(state.yaw) * cp * state.dist,
        state.target.y + sp * state.dist,
        state.target.z + Math.cos(state.yaw) * cp * state.dist
      );
      camera.lookAt(state.target);
      renderer.render(scene, camera);
    }

    let drag = false, moved = false, lx = 0, ly = 0, pd = 0;
    canvas.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      drag = true; moved = false; lx = e.clientX; ly = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      if (Math.hypot(dx, dy) > 2) moved = true;
      lx = e.clientX; ly = e.clientY;
      state.tYaw -= dx * 0.008;
      state.tPitch = Math.max(0.18, Math.min(1.42, state.tPitch + dy * 0.006));
    });
    canvas.addEventListener('pointerup', e => {
      if (drag && !moved) {
        const rect = canvas.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(pickables, false);
        if (hits.length && opts.onSelectRoom) opts.onSelectRoom(hits[0].object.userData);
      }
      drag = false;
    });
    canvas.addEventListener('pointercancel', () => { drag = false; });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      state.tDist = Math.max(4.5, Math.min(34, state.tDist + e.deltaY * 0.012));
    }, { passive: false });
    canvas.addEventListener('touchstart', e => {
      if (e.touches.length === 2) {
        drag = false;
        pd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }
    }, { passive: true });
    canvas.addEventListener('touchmove', e => {
      if (e.touches.length === 2) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (pd > 0) state.tDist = Math.max(4.5, Math.min(34, state.tDist + (pd - d) * 0.03));
        pd = d;
      }
    }, { passive: true });

    window.addEventListener('resize', resize);
    resize();
    tick();

    return {
      update(planState, cfg) {
        state.plan = planState;
        state.cfg = cfg || {};
        rebuild();
      },
      setViewMode(m) {
        state.viewMode = m;
        rebuild();
      },
      setShowWalls(v) {
        state.showWalls = !!v;
        rebuild();
      },
      setShowRoof(v) {
        state.showRoof = !!v;
        rebuild();
      },
      resetCamera() {
        state.tYaw = 0.72; state.tPitch = 0.54;
        rebuild();
      },
      setActive(v) {
        state.active = !!v;
      },
      resize,
      stop() {
        alive = false;
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        renderer.dispose();
      }
    };
  }

  return { create };
})();
