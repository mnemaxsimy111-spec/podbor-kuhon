/* ==========================================================================
   3D-ПРОЕКЦИЯ ВСЕЙ КВАРТИРЫ И 2-ЭТАЖНОГО ДОМА — «ФАСАД» (Three.js WebGL)
   - Строится напрямую из данных floorPlanner.exportState() (1 или 2 этажа!)
   - Реальные 3D-лестницы (прямая, Г-образная, П-образная) с перилами
   - Балконы и лоджии с ограждением, шкафом, верёвками/бельём и растениями
   - Разрез стен, переключение «Все этажи / 1 этаж / 2 этаж», «Крыша»
   - Оптимизировано для телефонов (DPR <= 1.5, 0 CanvasTexture, пауза вне экрана)
   ========================================================================== */

window.APT_3D = (() => {
  'use strict';

  const FLOOR_H = 2.85;
  const WALL_H_CUT = 1.65;
  const WALL_H_FULL = 2.65;

  const FLOOR_TINTS = {
    kitchen:  0xd9d2c7,
    living:   0xc6b094,
    bedroom:  0xbda98e,
    bathroom: 0xcbd4dc,
    hallway:  0xbdbab3,
    balcony:  0x9ca79f,
    stairs:   0xc5aa82,
    garage:   0x8e959e,
    workshop: 0xb6a894,
    utility:  0x9ca3ad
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
    renderer.toneMappingExposure = 0.92;
    renderer.setClearColor(0xebe9e3, 1);

    const scene = new T.Scene();
    scene.fog = new T.Fog(0xebe9e3, 28, 70);

    const camera = new T.PerspectiveCamera(40, 16 / 9, 0.2, 120);

    // Balanced daylight studio rig
    const hemi = new T.HemisphereLight(0xfffaf2, 0x7b828e, 0.85);
    scene.add(hemi);
    const key = new T.DirectionalLight(0xfff3de, 1.35);
    key.position.set(14, 22, 16);
    key.castShadow = true;
    key.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 60;
    const sc = 14;
    key.shadow.camera.left = -sc; key.shadow.camera.right = sc;
    key.shadow.camera.top = sc; key.shadow.camera.bottom = -sc;
    scene.add(key);
    const rim = new T.DirectionalLight(0xc2d4f5, 0.45);
    rim.position.set(-14, 10, -12);
    scene.add(rim);

    // Clean architectural ground plane
    const ground = new T.Mesh(
      new T.PlaneGeometry(80, 80),
      new T.MeshStandardMaterial({ color: 0xe3e0d8, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI * 0.5;
    ground.position.y = -0.14;
    ground.receiveShadow = true;
    scene.add(ground);

    const root = new T.Group();
    scene.add(root);

    const state = {
      plan: null,
      cfg: {},
      viewMode: 'all', // 'all' | 1 | 2
      showWalls: true,
      showRoof: false,
      active: true,
      yaw: 0.68, tYaw: 0.68,
      pitch: 0.58, tPitch: 0.58,
      dist: 17, tDist: 17,
      target: new T.Vector3(0, 1.2, 0),
      tTarget: new T.Vector3(0, 1.2, 0),
      center: { cx: 4, cz: 4, span: 10 }
    };

    const pickables = [];
    const raycaster = new T.Raycaster();
    const pointer = new T.Vector2();

    function hexColor(hex, fallback) {
      try { return new T.Color(hex || fallback); } catch { return new T.Color(fallback); }
    }

    function addBox(parent, w, h, d, x, y, z, mat, cast = true) {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    function buildStairs3D(parent, r, yBase, stairStyle) {
      const matStep = new T.MeshStandardMaterial({ color: 0xb68b60, roughness: 0.52 });
      const matRail = new T.MeshStandardMaterial({ color: 0x1c1e22, metalness: 0.65, roughness: 0.35 });
      const steps = 12;
      const dh = FLOOR_H / steps;
      const cx = r.x + r.w * 0.5, cz = r.y + r.l * 0.5;
      if (stairStyle === 'u_shape') {
        const half = Math.floor(steps / 2);
        const runW = r.w * 0.44, runL = r.l * 0.72;
        for (let i = 0; i < half; i++) {
          const sy = yBase + dh * (i + 0.5);
          const sz = r.y + runL - (runL / half) * (i + 0.5);
          addBox(parent, runW, 0.08, runL / half + 0.03, r.x + runW * 0.52, sy, sz, matStep);
        }
        // Landing at top
        addBox(parent, r.w - 0.1, 0.10, r.l * 0.28, cx, yBase + dh * half, r.y + r.l * 0.15, matStep);
        for (let i = 0; i < half; i++) {
          const sy = yBase + dh * (half + i + 0.5);
          const sz = r.y + r.l * 0.28 + (runL / half) * (i + 0.5);
          addBox(parent, runW, 0.08, runL / half + 0.03, r.x + r.w - runW * 0.52, sy, sz, matStep);
        }
        addBox(parent, 0.05, FLOOR_H * 0.9, 0.05, cx, yBase + FLOOR_H * 0.45, cz, matRail);
      } else if (stairStyle === 'l_shape') {
        const p1 = 7, p2 = steps - p1;
        const stepZ = (r.l * 0.68) / p1;
        for (let i = 0; i < p1; i++) {
          addBox(parent, r.w * 0.52, 0.08, stepZ + 0.03, r.x + r.w * 0.28, yBase + dh * (i + 0.5), r.y + r.l - stepZ * (i + 0.5), matStep);
        }
        addBox(parent, r.w * 0.54, 0.10, r.l * 0.34, r.x + r.w * 0.28, yBase + dh * p1, r.y + r.l * 0.18, matStep);
        const stepX = (r.w * 0.50) / p2;
        for (let i = 0; i < p2; i++) {
          addBox(parent, stepX + 0.03, 0.08, r.l * 0.34, r.x + r.w * 0.54 + stepX * (i + 0.5), yBase + dh * (p1 + i + 0.5), r.y + r.l * 0.18, matStep);
        }
        // Slender posts + angled top handrail bar (no solid wall slab!)
        addBox(parent, 0.04, 0.85, 0.04, r.x + r.w * 0.54, yBase + 0.42, r.y + r.l * 0.94, matRail);
        addBox(parent, 0.04, 0.85, 0.04, r.x + r.w * 0.54, yBase + dh * p1 + 0.35, r.y + r.l * 0.34, matRail);
        const hLen = Math.hypot(r.l * 0.62, dh * p1);
        const topRail = new T.Mesh(new T.BoxGeometry(0.045, 0.045, hLen), matRail);
        topRail.position.set(r.x + r.w * 0.54, yBase + dh * p1 * 0.5 + 0.78, r.y + r.l * 0.64);
        topRail.rotation.x = Math.atan2(dh * p1, r.l * 0.62);
        parent.add(topRail);
      } else {
        const vertical = r.l >= r.w;
        for (let i = 0; i < steps; i++) {
          const sy = yBase + dh * (i + 0.5);
          if (vertical) {
            const dz = r.l / steps;
            addBox(parent, r.w - 0.16, 0.08, dz + 0.03, cx, sy, r.y + r.l - dz * (i + 0.5), matStep);
          } else {
            const dx = r.w / steps;
            addBox(parent, dx + 0.03, 0.08, r.l - 0.16, r.x + dx * (i + 0.5), sy, cz, matStep);
          }
        }
        // Angled handrail bar
        const rGeo = new T.BoxGeometry(vertical ? 0.045 : Math.hypot(r.w, FLOOR_H * 0.72), 0.045, vertical ? Math.hypot(r.l, FLOOR_H * 0.72) : 0.045);
        const rail = new T.Mesh(rGeo, matRail);
        rail.position.set(vertical ? r.x + 0.12 : cx, yBase + FLOOR_H * 0.58 + 0.42, vertical ? cz : r.y + 0.12);
        if (vertical) rail.rotation.x = -Math.atan2(FLOOR_H * 0.72, r.l);
        else rail.rotation.z = Math.atan2(FLOOR_H * 0.72, r.w);
        parent.add(rail);
      }
    }

    function buildBalcony3D(parent, r, yBase, cfg) {
      const matGlass = new T.MeshPhysicalMaterial({ color: 0xbfe2f5, transparent: true, opacity: 0.30, roughness: 0.08, side: T.DoubleSide });
      const matMetal = new T.MeshStandardMaterial({ color: 0x22252b, metalness: 0.7, roughness: 0.35 });
      const matCab = new T.MeshStandardMaterial({ color: hexColor(cfg.lowerHex, '#3a3d42'), roughness: 0.45 });
      const matRope = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
      const matTowelA = new T.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.9 });
      const matTowelB = new T.MeshStandardMaterial({ color: 0x6ea0c0, roughness: 0.9 });
      const matPlant = new T.MeshStandardMaterial({ color: 0x3b6e3f, roughness: 0.8 });
      const matPot = new T.MeshStandardMaterial({ color: 0xb86d48, roughness: 0.65 });

      const railH = cfg.balconyGlazing === 'open' ? 1.05 : 1.05;
      // Glass/metal parapet around exposed perimeter
      addBox(parent, r.w, railH, 0.05, r.x + r.w * 0.5, yBase + railH * 0.5, r.y + 0.03, matGlass, false);
      addBox(parent, r.w, 0.06, 0.08, r.x + r.w * 0.5, yBase + railH, r.y + 0.03, matMetal);
      addBox(parent, 0.05, railH, r.l, r.x + r.w - 0.03, yBase + railH * 0.5, r.y + r.l * 0.5, matGlass, false);
      addBox(parent, 0.08, 0.06, r.l, r.x + r.w - 0.03, yBase + railH, r.y + r.l * 0.5, matMetal);
      addBox(parent, r.w, railH, 0.05, r.x + r.w * 0.5, yBase + railH * 0.5, r.y + r.l - 0.03, matGlass, false);
      addBox(parent, r.w, 0.06, 0.08, r.x + r.w * 0.5, yBase + railH, r.y + r.l - 0.03, matMetal);

      // Balcony Wardrobe(s) — 1 cabinet OR 2 cabinets (left & right!)
      const wardType = cfg.balconyWardrobe || 'tall_closed';
      if (wardType !== 'none') {
        if (r.l >= r.w) {
          addBox(parent, r.w - 0.24, 1.92, 0.52, r.x + r.w * 0.5, yBase + 0.96, r.y + 0.34, matCab);
          if (wardType === 'double_wardrobe') {
            addBox(parent, r.w - 0.24, 1.92, 0.52, r.x + r.w * 0.5, yBase + 0.96, r.y + r.l - 0.34, matCab);
          }
        } else {
          addBox(parent, 0.52, 1.92, r.l - 0.24, r.x + 0.34, yBase + 0.96, r.y + r.l * 0.5, matCab);
          if (wardType === 'double_wardrobe') {
            addBox(parent, 0.52, 1.92, r.l - 0.24, r.x + r.w - 0.34, yBase + 0.96, r.y + r.l * 0.5, matCab);
          }
        }
      }

      // Hanging Laundry Ropes + draped towels! (supports double_ropes = 5 rods + extra towels)
      const ropeType = cfg.balconyRopes || 'liana_5';
      if (ropeType !== 'none') {
        const vertical = r.l >= r.w;
        const ry = yBase + 2.02;
        const rCount = ropeType === 'double_ropes' ? 5 : 3;
        for (let i = 0; i < rCount; i++) {
          const off = -0.34 + i * (0.68 / Math.max(1, rCount - 1));
          if (vertical) {
            const len = Math.max(0.8, r.l - (wardType === 'double_wardrobe' ? 1.45 : 1.15));
            addBox(parent, 0.018, 0.018, len, r.x + r.w * 0.5 + off, ry, r.y + r.l * 0.5 + (wardType === 'double_wardrobe' ? 0 : 0.22), matRope, false);
          } else {
            const len = Math.max(0.8, r.w - (wardType === 'double_wardrobe' ? 1.45 : 1.15));
            addBox(parent, len, 0.018, 0.018, r.x + r.w * 0.5 + (wardType === 'double_wardrobe' ? 0 : 0.22), ry, r.y + r.l * 0.5 + off, matRope, false);
          }
        }
        if (vertical) {
          addBox(parent, 0.03, 0.42, 0.44, r.x + r.w * 0.5 - 0.28, ry - 0.21, r.y + r.l * 0.52, matTowelA, false);
          addBox(parent, 0.03, 0.38, 0.40, r.x + r.w * 0.5, ry - 0.19, r.y + r.l * 0.62, matTowelB, false);
          if (ropeType === 'double_ropes') {
            addBox(parent, 0.03, 0.40, 0.40, r.x + r.w * 0.5 + 0.28, ry - 0.20, r.y + r.l * 0.46, matTowelA, false);
          }
        } else {
          addBox(parent, 0.44, 0.42, 0.03, r.x + r.w * 0.50, ry - 0.21, r.y + r.l * 0.5 - 0.28, matTowelA, false);
          addBox(parent, 0.40, 0.38, 0.03, r.x + r.w * 0.62, ry - 0.19, r.y + r.l * 0.5, matTowelB, false);
          if (ropeType === 'double_ropes') {
            addBox(parent, 0.40, 0.40, 0.03, r.x + r.w * 0.44, ry - 0.20, r.y + r.l * 0.5 + 0.28, matTowelA, false);
          }
        }
      }

      // Potted greenery corner
      const px = r.x + r.w - 0.32, pz = r.y + r.l - 0.32;
      const pot = new T.Mesh(new T.CylinderGeometry(0.14, 0.10, 0.22, 10), matPot);
      pot.position.set(px, yBase + 0.11, pz);
      parent.add(pot);
      const bush = new T.Mesh(new T.SphereGeometry(0.20, 10, 8), matPlant);
      bush.position.set(px, yBase + 0.34, pz);
      parent.add(bush);
    }

    function buildRoomFurnishings(parent, r, yBase, cfg) {
      const mLow = new T.MeshStandardMaterial({ color: hexColor(cfg.lowerHex, '#262930'), roughness: 0.46 });
      const mUp  = new T.MeshStandardMaterial({ color: hexColor(cfg.upperHex, '#f2f1ed'), roughness: 0.38 });
      const mSofa = new T.MeshStandardMaterial({ color: hexColor(cfg.sofaHex, '#3b4252'), roughness: 0.88 });
      const mWhite = new T.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.25 });
      const mWood = new T.MeshStandardMaterial({ color: 0xb79067, roughness: 0.52 });
      const cx = r.x + r.w * 0.5, cz = r.y + r.l * 0.5;

      if (r.type === 'kitchen') {
        addBox(parent, 0.62, 0.86, Math.max(1.2, r.l - 0.4), r.x + 0.38, yBase + 0.43, cz, mLow);
        addBox(parent, 0.66, 0.05, Math.max(1.2, r.l - 0.38), r.x + 0.38, yBase + 0.89, cz, mWhite);
        addBox(parent, 0.38, 0.72, Math.max(1.0, r.l - 0.8), r.x + 0.25, yBase + 1.82, cz, mUp);
        // Dining table
        if (r.w > 2.3) addBox(parent, 0.76, 0.74, 1.10, r.x + r.w - 0.85, yBase + 0.37, cz, mWood);
      } else if (r.type === 'living') {
        addBox(parent, Math.min(2.2, r.w * 0.55), 0.76, 0.88, cx, yBase + 0.38, r.y + r.l - 0.65, mSofa);
        addBox(parent, 1.0, 0.36, 0.56, cx, yBase + 0.18, r.y + r.l - 1.55, mWood);
        addBox(parent, 1.4, 0.44, 0.40, cx, yBase + 0.22, r.y + 0.30, mLow);
      } else if (r.type === 'bedroom') {
        const bw = Math.min(1.75, r.w * 0.58), bl = Math.min(2.05, r.l * 0.60);
        addBox(parent, bw, 0.44, bl, cx, yBase + 0.22, r.y + bl * 0.5 + 0.20, mSofa);
        addBox(parent, bw - 0.12, 0.14, bl - 0.18, cx, yBase + 0.48, r.y + bl * 0.5 + 0.24, mWhite);
        addBox(parent, bw + 0.12, 1.05, 0.12, cx, yBase + 0.52, r.y + 0.16, mSofa);
        addBox(parent, 0.54, 1.86, Math.min(1.8, r.l * 0.5), r.x + 0.34, yBase + 0.93, cz, mUp);
      } else if (r.type === 'bathroom') {
        addBox(parent, Math.min(1.55, r.w * 0.72), 0.52, 0.72, r.x + r.w * 0.46, yBase + 0.26, r.y + 0.44, mWhite);
        addBox(parent, 0.46, 0.80, 0.88, r.x + 0.30, yBase + 0.40, r.y + r.l - 0.55, mLow);
      } else if (r.type === 'hallway') {
        addBox(parent, 0.52, 1.88, Math.min(1.9, r.l * 0.72), r.x + 0.32, yBase + 0.94, cz, mLow);
      } else if (r.type === 'garage') {
        const mMetal = new T.MeshStandardMaterial({ color: 0x2a2f38, metalness: 0.65, roughness: 0.35 });
        const mDoor = new T.MeshStandardMaterial({ color: 0x3b4252, metalness: 0.55, roughness: 0.42 });
        const mCar = new T.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.55, roughness: 0.28 });
        const mGlass = new T.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.15 });
        const mTire = new T.MeshStandardMaterial({ color: 0x111317, roughness: 0.9 });
        // Sectional roll-up gate on front wall (Z = r.y + r.l)
        const gateW = Math.min(r.w - 0.6, r.w > 5.0 ? 4.8 : 2.8);
        addBox(parent, gateW, 1.25, 0.08, cx, yBase + 0.625, r.y + r.l - 0.05, mDoor, false);
        // Car silhouette(s)
        const cars = r.w > 5.0 ? 2 : 1;
        for (let i = 0; i < cars; i++) {
          const carX = r.x + (i + 0.5) * (r.w / cars);
          const carZ = cz + 0.15;
          const cw = Math.min(1.75, (r.w / cars) - 0.75);
          const cl = Math.min(4.0, r.l - 1.35);
          addBox(parent, cw, 0.58, cl, carX, yBase + 0.48, carZ, i === 1 ? mDoor : mCar);
          addBox(parent, cw * 0.84, 0.48, cl * 0.52, carX, yBase + 0.96, carZ - cl * 0.06, mGlass);
          [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
            addBox(parent, 0.20, 0.50, 0.54, carX + sx * (cw * 0.46), yBase + 0.25, carZ + sz * (cl * 0.30), mTire, false);
          });
        }
        // Wall storage rack at back edge
        addBox(parent, Math.min(2.2, r.w - 0.6), 1.85, 0.45, cx, yBase + 0.925, r.y + 0.32, mMetal);
      } else if (r.type === 'workshop') {
        const mMetal = new T.MeshStandardMaterial({ color: 0x262b33, metalness: 0.7, roughness: 0.35 });
        const mTop = new T.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.58 });
        // Workbench + pegboard
        addBox(parent, 0.68, 0.84, Math.min(2.2, r.l - 0.6), r.x + 0.42, yBase + 0.42, cz, mMetal);
        addBox(parent, 0.74, 0.06, Math.min(2.3, r.l - 0.5), r.x + 0.42, yBase + 0.87, cz, mTop);
        addBox(parent, 0.04, 0.75, Math.min(2.0, r.l - 0.8), r.x + 0.14, yBase + 1.32, cz, mMetal);
      } else if (r.type === 'utility') {
        const mRack = new T.MeshStandardMaterial({ color: 0x374151, metalness: 0.65, roughness: 0.4 });
        const mBox = new T.MeshStandardMaterial({ color: 0xc29563, roughness: 0.85 });
        const rw = Math.min(0.50, r.w * 0.32), rl = Math.min(r.l - 0.4, 2.2);
        addBox(parent, rw, 1.85, rl, r.x + rw * 0.5 + 0.14, yBase + 0.925, cz, mRack);
        addBox(parent, rw * 0.75, 0.36, 0.50, r.x + rw * 0.5 + 0.16, yBase + 1.15, cz - 0.32, mBox);
        addBox(parent, rw * 0.75, 0.34, 0.48, r.x + rw * 0.5 + 0.16, yBase + 1.62, cz + 0.24, mBox);
      }
    }

    function clearRoot() {
      while (root.children.length) {
        const ch = root.children[0];
        root.remove(ch);
      }
      pickables.length = 0;
    }

    function rebuild() {
      clearRoot();
      if (!state.plan || !Array.isArray(state.plan.rooms) || !state.plan.rooms.length) return;
      const rooms = state.plan.rooms;
      const floors = Math.max(1, Math.min(3, state.plan.floors || 1));
      const stairStyle = state.plan.stairStyle || 'straight';
      const cfg = state.cfg || {};

      // Compute center bounds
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

      const wallMat = new T.MeshStandardMaterial({ color: 0xf1eee8, roughness: 0.85 });
      const wallH = state.viewMode === 'all' && floors >= 2 ? WALL_H_CUT : WALL_H_FULL;

      rooms.forEach(r => {
        const rf = r.floor || 1;
        if (rf > floors) return;
        if (typeof state.viewMode === 'number' && rf !== state.viewMode) return;

        const yBase = (rf - 1) * FLOOR_H;

        // Slab (leave open hole for stairs on Floors 2 and 3!)
        if (!(r.type === 'stairs' && rf >= 2)) {
          const slabCol = FLOOR_TINTS[r.type] || 0xcac6be;
          const slab = addBox(
            content, r.w, 0.14, r.l, r.x + r.w * 0.5, yBase - 0.07, r.y + r.l * 0.5,
            new T.MeshStandardMaterial({ color: slabCol, roughness: 0.72 }),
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

        // Low/cutaway perimeter walls (only when showWalls enabled)
        if (state.showWalls) {
          const wt = 0.09;
          addBox(content, r.w, wallH, wt, r.x + r.w * 0.5, yBase + wallH * 0.5, r.y + wt * 0.5, wallMat);
          addBox(content, wt, wallH, r.l, r.x + wt * 0.5, yBase + wallH * 0.5, r.y + r.l * 0.5, wallMat);
          const cutH = Math.min(wallH, 0.42);
          addBox(content, r.w, cutH, wt, r.x + r.w * 0.5, yBase + cutH * 0.5, r.y + r.l - wt * 0.5, wallMat);
          addBox(content, wt, cutH, r.l, r.x + r.w - wt * 0.5, yBase + cutH * 0.5, r.y + r.l * 0.5, wallMat);
        }

        buildRoomFurnishings(content, r, yBase, cfg);
      });

      if (state.showRoof && state.viewMode === 'all') {
        const topY = floors * FLOOR_H + 0.1;
        const roofMat = new T.MeshStandardMaterial({ color: 0x3a3e46, roughness: 0.65, transparent: true, opacity: 0.88 });
        const rw = maxX - minX + 0.6, rl = maxZ - minZ + 0.6;
        const roof = new T.Mesh(new T.ConeGeometry(Math.max(rw, rl) * 0.72, 2.3, 4), roofMat);
        roof.rotation.y = Math.PI * 0.25;
        roof.scale.set(rw / Math.max(rw, rl), 1, rl / Math.max(rw, rl));
        roof.position.set(cx, topY + 1.05, cz);
        content.add(roof);
      }

      const tgtY = typeof state.viewMode === 'number'
        ? (state.viewMode - 1) * FLOOR_H + 0.85
        : (floors === 3 ? 3.8 : floors === 2 ? 2.4 : 0.9);
      state.tTarget.set(0, tgtY, 0);
      state.tDist = Math.max(9, span * (state.viewMode === 'all' ? (floors === 3 ? 1.82 : floors === 2 ? 1.56 : 1.32) : 1.32));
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

    // Mouse + touch orbit + pinch-zoom + click room selection!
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
        if (hits.length && opts.onSelectRoom) {
          opts.onSelectRoom(hits[0].object.userData);
        }
      }
      drag = false;
    });
    canvas.addEventListener('pointercancel', () => { drag = false; });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      state.tDist = Math.max(5, Math.min(34, state.tDist + e.deltaY * 0.012));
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
        if (pd > 0) state.tDist = Math.max(5, Math.min(34, state.tDist + (pd - d) * 0.03));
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
        state.tYaw = 0.68; state.tPitch = 0.58;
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
