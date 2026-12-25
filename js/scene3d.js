/* ==========================================================================
   HYPER-DETAILED 3D KITCHEN ENGINE (WebGL1, zero external dependencies)
   Supports:
   - Live configurator with 20+ facade colors, hex picker, 4 facade styles
   - Real 3D sink cutout, swept faucet, filter tap, soap dispenser, knobs
   - BEFORE mode (renders the user's real old kitchen for the red laser slider!)
   - Smart wall cutaway, Day/Evening/Warm/Cool lighting, PNG & OBJ export
   ========================================================================== */

window.KITCHEN_3D = (() => {
  const ROOM = { W: 2.85, H: 2.58, L: 3.65 };

  const Mat4 = {
    perspective(fov, aspect, near, far) {
      const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
      const m = new Float32Array(16);
      m[0] = f / aspect; m[5] = f; m[10] = (far + near) * nf; m[11] = -1; m[14] = 2 * far * near * nf;
      return m;
    },
    lookAt(eye, tgt, up) {
      let zx = eye[0] - tgt[0], zy = eye[1] - tgt[1], zz = eye[2] - tgt[2];
      let l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
      let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
      l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      const m = new Float32Array(16);
      m[0] = xx; m[1] = yx; m[2] = zx; m[4] = xy; m[5] = yy; m[6] = zy; m[8] = xz; m[9] = yz; m[10] = zz;
      m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      m[15] = 1;
      return m;
    },
    multiply(a, b) {
      const o = new Float32Array(16);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++)
        o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3];
      return o;
    },
    project(vp, p, w, h) {
      const cx = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
      const cy = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
      const cw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
      if (cw <= 0.1) return null;
      const nx = cx / cw, ny = cy / cw;
      if (nx < -1.06 || nx > 1.06 || ny < -1.06 || ny > 1.06) return null;
      return { x: (nx * 0.5 + 0.5) * w, y: (1 - (ny * 0.5 + 0.5)) * h };
    }
  };

  class Builder {
    constructor() { this.meshes = []; this.pins = []; this.dims = []; }
    addMesh(o) {
      const m = {
        group: o.group || 'Room', wallTag: o.wallTag || null, tex: o.tex || 'white',
        color: o.color || [1, 1, 1], rough: o.rough !== undefined ? o.rough : 0.65,
        metal: o.metal || 0, emissive: o.emissive || [0, 0, 0],
        opacity: o.opacity !== undefined ? o.opacity : 1,
        doubleSided: !!o.doubleSided, noDepthWrite: !!o.noDepthWrite,
        pos: [], norm: [], uv: [], idx: []
      };
      this.meshes.push(m);
      return m;
    }
    pushQuad(m, p0, p1, p2, p3, uvs, cn) {
      const b = m.pos.length / 3;
      const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
      const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
      let nx = cn ? cn[0] : uy * vz - uz * vy;
      let ny = cn ? cn[1] : uz * vx - ux * vz;
      let nz = cn ? cn[2] : ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      const pts = [p0, p1, p2, p3], tcs = uvs || [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (let i = 0; i < 4; i++) {
        m.pos.push(pts[i][0], pts[i][1], pts[i][2]);
        m.norm.push(nx, ny, nz);
        m.uv.push(tcs[i][0], tcs[i][1]);
      }
      m.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    addBox(o, x0, y0, z0, x1, y1, z1) {
      const m = this.addMesh(o);
      const s = o.uvScale || 1, fit = !!o.fitUV;
      const uX = fit ? 1 : (x1 - x0) * s, uY = fit ? 1 : (y1 - y0) * s, uZ = fit ? 1 : (z1 - z0) * s;
      const uv = (w, h) => [[0, h], [w, h], [w, 0], [0, 0]];
      const f = o.faces || 'all', has = k => f === 'all' || f.includes(k);
      if (has('+z')) this.pushQuad(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], uv(uX, uY), [0, 0, 1]);
      if (has('-z')) this.pushQuad(m, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], uv(uX, uY), [0, 0, -1]);
      if (has('+x')) this.pushQuad(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], uv(uZ, uY), [1, 0, 0]);
      if (has('-x')) this.pushQuad(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], uv(uZ, uY), [-1, 0, 0]);
      if (has('+y')) this.pushQuad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], uv(uX, uZ), [0, 1, 0]);
      if (has('-y')) this.pushQuad(m, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], uv(uX, uZ), [0, -1, 0]);
      return m;
    }
    addPlaneY(o, x0, z0, x1, z1, y, up = true) {
      const m = this.addMesh(o), s = o.uvScale || 1, fit = !!o.fitUV;
      const u = fit ? 1 : (x1 - x0) * s, v = fit ? 1 : (z1 - z0) * s;
      if (up) this.pushQuad(m, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [[0, v], [u, v], [u, 0], [0, 0]], [0, 1, 0]);
      else this.pushQuad(m, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [[0, 0], [u, 0], [u, v], [0, v]], [0, -1, 0]);
      return m;
    }
    addCylinder(o, cx, cy, cz, rT, rB, h, seg = 16, axis = 'y') {
      const m = this.addMesh(o), hf = h / 2, flip = (axis === 'x' || axis === 'z');
      const pt = (r, a, t) => {
        const c = Math.cos(a) * r, s = Math.sin(a) * r;
        return axis === 'y' ? [cx + c, cy + t, cz + s] : axis === 'x' ? [cx + t, cy + c, cz + s] : [cx + c, cy + s, cz + t];
      };
      const nr = a => {
        const c = Math.cos(a), s = Math.sin(a);
        return axis === 'y' ? [c, 0, s] : axis === 'x' ? [0, c, s] : [c, s, 0];
      };
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2, b = m.pos.length / 3;
        const p0 = pt(rB, a0, -hf), p1 = pt(rB, a1, -hf), p2 = pt(rT, a1, hf), p3 = pt(rT, a0, hf);
        const n0 = nr(a0), n1 = nr(a1);
        [p0, p3, p2, p1].forEach((p, k) => {
          const n = k < 2 ? n0 : n1;
          m.pos.push(p[0], p[1], p[2]); m.norm.push(n[0], n[1], n[2]); m.uv.push(k < 2 ? i / seg : (i + 1) / seg, k === 1 || k === 2 ? 0 : 1);
        });
        if (flip) m.idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
        else m.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
      const cap = (r, t, cn, inv) => {
        if (r <= 0.001) return;
        const ci = m.pos.length / 3, cp = pt(0, 0, t);
        m.pos.push(cp[0], cp[1], cp[2]); m.norm.push(cn[0], cn[1], cn[2]); m.uv.push(0.5, 0.5);
        for (let i = 0; i <= seg; i++) {
          const a = i / seg * Math.PI * 2, p = pt(r, a, t);
          m.pos.push(p[0], p[1], p[2]); m.norm.push(cn[0], cn[1], cn[2]);
          m.uv.push(0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a));
        }
        for (let i = 0; i < seg; i++) {
          if (inv) m.idx.push(ci, ci + i + 1, ci + i + 2);
          else m.idx.push(ci, ci + i + 2, ci + i + 1);
        }
      };
      cap(rT, hf, axis === 'y' ? [0, 1, 0] : axis === 'x' ? [1, 0, 0] : [0, 0, 1], flip);
      cap(rB, -hf, axis === 'y' ? [0, -1, 0] : axis === 'x' ? [-1, 0, 0] : [0, 0, -1], !flip);
      return m;
    }
    addSphere(o, cx, cy, cz, rx, ry, rz, lat = 10, lon = 14) {
      const m = this.addMesh(o);
      for (let i = 0; i <= lat; i++) {
        const v = i / lat, phi = v * Math.PI;
        for (let j = 0; j <= lon; j++) {
          const u = j / lon, th = u * Math.PI * 2;
          const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
          m.pos.push(cx + sx * rx, cy + sy * ry, cz + sz * rz);
          const nl = Math.hypot(sx / rx, sy / ry, sz / rz) || 1;
          m.norm.push((sx / rx) / nl, (sy / ry) / nl, (sz / rz) / nl);
          m.uv.push(u, v);
        }
      }
      for (let i = 0; i < lat; i++) for (let j = 0; j < lon; j++) {
        const a = i * (lon + 1) + j, b = a + lon + 1;
        m.idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
      return m;
    }
    addTorus(o, cx, cy, cz, R, r, maj = 36, min = 12) {
      const m = this.addMesh(o);
      for (let i = 0; i <= maj; i++) {
        const u = i / maj * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u);
        for (let j = 0; j <= min; j++) {
          const v = j / min * Math.PI * 2, cv = Math.cos(v), sv = Math.sin(v);
          m.pos.push(cx + (R + r * cv) * cu, cy + r * sv, cz + (R + r * cv) * su);
          m.norm.push(cv * cu, sv, cv * su); m.uv.push(i / maj, j / min);
        }
      }
      for (let i = 0; i < maj; i++) for (let j = 0; j < min; j++) {
        const a = i * (min + 1) + j, b = a + min + 1;
        m.idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
      return m;
    }
    addCurtain(o, x0, x1, y0, y1, zBase, amp = 0.042, waves = 6) {
      const m = this.addMesh({ ...o, doubleSided: true });
      const seg = Math.max(24, waves * 8);
      for (let i = 0; i <= seg; i++) {
        const t = i / seg, x = x0 + (x1 - x0) * t, a = t * waves * Math.PI * 2;
        const z = zBase + Math.sin(a) * amp;
        const dzdx = Math.cos(a) * amp * (waves * Math.PI * 2) / (x1 - x0);
        const nl = Math.hypot(dzdx, 1) || 1;
        m.pos.push(x, y0, z, x, y1, z);
        m.norm.push(-dzdx / nl, 0, 1 / nl, -dzdx / nl, 0, 1 / nl);
        m.uv.push(t, 1, t, 0);
      }
      for (let i = 0; i < seg; i++) { const a = i * 2; m.idx.push(a, a + 2, a + 3, a, a + 3, a + 1); }
    }
    addShadow(x0, z0, x1, z1, opacity = 0.65, blob = false) {
      this.addPlaneY({ group: '_Shadow', tex: blob ? 'shadow_blob' : 'shadow_rect', color: [0, 0, 0], opacity, rough: 1, fitUV: true, noDepthWrite: true }, x0, z0, x1, z1, 0.004, true);
    }
    addFaucet(x, y, z, color, metal, rough, dirX = 1) {
      const grp = 'Sink_And_Faucet';
      this.addCylinder({ group: grp, color, metal, rough }, x, y + 0.022, z, 0.022, 0.026, 0.044, 16, 'y');
      this.addCylinder({ group: grp, color, metal, rough }, x, y + 0.165, z, 0.011, 0.012, 0.25, 14, 'y');
      const rArc = 0.088, rTube = 0.0115, cx = x + dirX * rArc, cy = y + 0.285, segU = 16, segV = 12;
      const m = this.addMesh({ group: grp, color, metal, rough });
      for (let i = 0; i <= segU; i++) {
        const a = Math.PI - (i / segU) * Math.PI;
        const pcx = cx + dirX * Math.cos(a) * rArc, pcy = cy + Math.sin(a) * rArc;
        const rnx = dirX * Math.cos(a), rny = Math.sin(a);
        for (let j = 0; j <= segV; j++) {
          const b = (j / segV) * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b);
          const nx = rnx * cb, ny = rny * cb, nz = sb;
          m.pos.push(pcx + nx * rTube, pcy + ny * rTube, z + nz * rTube);
          m.norm.push(nx, ny, nz); m.uv.push(i / segU, j / segV);
        }
      }
      for (let i = 0; i < segU; i++) for (let j = 0; j < segV; j++) {
        const a0 = i * (segV + 1) + j, b0 = a0 + segV + 1;
        m.idx.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0);
      }
      // Pull-down sprayer head & aerator ring
      this.addCylinder({ group: grp, color, metal, rough }, x + dirX * rArc * 2, y + 0.252, z, 0.0115, 0.016, 0.068, 14, 'y');
      this.addCylinder({ group: grp, color: [0.22, 0.22, 0.24], metal: 0.7, rough: 0.25 }, x + dirX * rArc * 2, y + 0.218, z, 0.014, 0.014, 0.008, 14, 'y');
      // Side mixer lever
      this.addCylinder({ group: grp, color, metal, rough }, x, y + 0.072, z + 0.036, 0.008, 0.008, 0.052, 10, 'z');
      this.addCylinder({ group: grp, color, metal, rough }, x + dirX * 0.025, y + 0.072, z + 0.058, 0.005, 0.005, 0.072, 10, 'x');
      // Second slim drinking-water filter tap
      const fz = z + 0.14;
      this.addCylinder({ group: grp, color, metal, rough }, x, y + 0.09, fz, 0.007, 0.012, 0.18, 10, 'y');
      this.addCylinder({ group: grp, color, metal, rough }, x + dirX * 0.045, y + 0.175, fz, 0.006, 0.006, 0.09, 8, 'x');
      // Matching soap dispenser
      const sz = z - 0.16;
      this.addCylinder({ group: grp, color, metal, rough }, x, y + 0.034, sz, 0.014, 0.017, 0.068, 12, 'y');
      this.addCylinder({ group: grp, color, metal, rough }, x + dirX * 0.028, y + 0.060, sz, 0.005, 0.005, 0.058, 8, 'x');
    }
    addDoorX(info, x0, y0, z0, y1, z1, kind, handleInfo) {
      const th = 0.019, gap = 0.003;
      const isUp = kind.startsWith('upper') || kind.startsWith('mezz');
      const grp = isUp ? 'Kitchen_Upper_Cabinets' : 'Kitchen_Base_Cabinets';
      const color = kind.startsWith('mezz') ? info.mezzRGB : (isUp ? info.upperRGB : info.lowerRGB);
      const rough = isUp ? info.upperRough : info.lowerRough;
      const isCustom = !!info.customFacade;
      const baseTex = isCustom ? 'custom_facade' : (info.style === 'shaker' || info.style === 'vitrine' ? 'shaker' : (info.style === 'fluted' ? 'fluted' : (info.woodLower && !isUp ? 'wood_walnut' : 'white')));
      const doorColor = isCustom ? [1, 1, 1] : color;
      this.addBox({ group: grp, color: doorColor, rough, tex: baseTex, fitUV: baseTex === 'shaker' || isCustom, uvScale: baseTex === 'fluted' ? 3.2 : 1.0 }, x0, y0 + gap, z0 + gap, x0 + th, y1 - gap, z1 - gap);

      // True 3D relief rails for shaker doors
      if (info.style === 'shaker' || info.style === 'vitrine') {
        const rm = 0.042, rx = x0 + th, rf = x0 + th + 0.004;
        const cRail = color.map(v => Math.min(1, v * 1.03));
        this.addBox({ group: grp, color: cRail, rough }, rx, y0 + gap, z0 + gap, rf, y0 + gap + rm, z1 - gap);
        this.addBox({ group: grp, color: cRail, rough }, rx, y1 - gap - rm, z0 + gap, rf, y1 - gap, z1 - gap);
        this.addBox({ group: grp, color: cRail, rough }, rx, y0 + gap + rm, z0 + gap, rf, y1 - gap - rm, z0 + gap + rm);
        this.addBox({ group: grp, color: cRail, rough }, rx, y0 + gap + rm, z1 - gap - rm, rf, y1 - gap - rm, z1 - gap);
      }

      // 3D Bar handles if selected
      if (handleInfo.type === 'bar') {
        const hc = handleInfo.rgb, hm = handleInfo.metal, hr = handleInfo.rough;
        const hx = x0 + th + 0.022;
        if (kind === 'drawer') {
          const my = (y0 + y1) * 0.5, mz = (z0 + z1) * 0.5, len = Math.min(0.18, (z1 - z0) * 0.42);
          this.addCylinder({ group: grp, color: hc, metal: hm, rough: hr }, hx, my, mz, 0.006, 0.006, len, 10, 'z');
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, my - 0.004, mz - len * 0.38, hx, my + 0.004, mz - len * 0.38 + 0.008);
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, my - 0.004, mz + len * 0.38 - 0.008, hx, my + 0.004, mz + len * 0.38);
        } else if (kind === 'lower_left' || kind === 'lower_right') {
          const hz = kind === 'lower_left' ? z0 + 0.052 : z1 - 0.052;
          this.addCylinder({ group: grp, color: hc, metal: hm, rough: hr }, hx, y1 - 0.125, hz, 0.006, 0.006, 0.15, 10, 'y');
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, y1 - 0.18, hz - 0.004, hx, y1 - 0.17, hz + 0.004);
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, y1 - 0.08, hz - 0.004, hx, y1 - 0.07, hz + 0.004);
        } else if (kind === 'upper_left' || kind === 'upper_right') {
          const hz = kind === 'upper_left' ? z0 + 0.052 : z1 - 0.052;
          this.addCylinder({ group: grp, color: hc, metal: hm, rough: hr }, hx, y0 + 0.115, hz, 0.006, 0.006, 0.14, 10, 'y');
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, y0 + 0.06, hz - 0.004, hx, y0 + 0.07, hz + 0.004);
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, y0 + 0.16, hz - 0.004, hx, y0 + 0.17, hz + 0.004);
        }
      }
    }
    addChair(cx, cz, ang, seatRGB, legRGB, legMetal = 0.65) {
      const grp = 'Chairs';
      const cos = Math.cos(ang), sin = Math.sin(ang);
      const tf = (lx, ly, lz) => [cx + lx * cos - lz * sin, ly, cz + lx * sin + lz * cos];
      const obox = (ox, oy, oz, sx, sy, sz, color, rough, tex = 'white') => {
        const hx = sx / 2, hy = sy / 2, hz = sz / 2;
        const cs = [[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz],[-hx,hy,-hz],[hx,hy,-hz],[hx,hy,hz],[-hx,hy,hz]].map(([x,y,z]) => tf(ox+x,oy+y,oz+z));
        const m = this.addMesh({ group: grp, color, rough, tex });
        [[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4],[7,6,5,4],[0,1,2,3]].forEach(q => this.pushQuad(m, cs[q[0]], cs[q[1]], cs[q[2]], cs[q[3]]));
      };
      this.addShadow(cx - 0.25, cz - 0.25, cx + 0.25, cz + 0.25, 0.56, true);
      [[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]].forEach(([lx, lz]) => {
        const p = tf(lx, 0.225, lz);
        this.addCylinder({ group: grp, color: legRGB, metal: legMetal, rough: 0.30 }, p[0], p[1], p[2], 0.014, 0.009, 0.45, 10, 'y');
        const cap = tf(lx, 0.008, lz);
        this.addCylinder({ group: grp, color: [0.1, 0.1, 0.12], rough: 0.7 }, cap[0], cap[1], cap[2], 0.010, 0.010, 0.016, 8, 'y');
      });
      // Underframe cross + thick plush seat + gently reclined contoured back
      obox(0, 0.425, 0, 0.34, 0.022, 0.34, legRGB, 0.35);
      obox(0, 0.456, 0, 0.43, 0.052, 0.42, seatRGB, 0.88, 'fabric');
      obox(-0.188, 0.655, 0, 0.044, 0.37, 0.41, seatRGB, 0.90, 'fabric');
    }
    addPlant(cx, y, cz, sc = 1, potCol = [0.14, 0.14, 0.16]) {
      const grp = 'Curtains_Decor';
      this.addCylinder({ group: grp, color: potCol, rough: 0.55 }, cx, y + 0.055 * sc, cz, 0.056 * sc, 0.042 * sc, 0.11 * sc, 14, 'y');
      this.addCylinder({ group: grp, color: [0.22, 0.16, 0.11], rough: 0.95 }, cx, y + 0.106 * sc, cz, 0.049 * sc, 0.049 * sc, 0.01 * sc, 12, 'y');
      [[0,0.14,0,0.048,0.062,0.044],[-0.042,0.115,0.022,0.042,0.048,0.036],[0.045,0.12,-0.022,0.044,0.048,0.038],[0.012,0.115,0.048,0.038,0.042,0.036],[-0.024,0.13,-0.042,0.038,0.044,0.036],[0.03,0.15,0.02,0.032,0.048,0.03]].forEach(([ox,oy,oz,rx,ry,rz], i) => {
        const g = i % 2 === 0 ? [0.20, 0.35, 0.22] : [0.26, 0.42, 0.27];
        this.addSphere({ group: grp, color: g, rough: 0.72 }, cx + ox * sc, y + oy * sc, cz + oz * sc, rx * sc, ry * sc, rz * sc, 7, 10);
      });
    }
  }

  function buildScene(cfg, opts = {}) {
    const CAT = window.KITCHEN_CATALOG;
    const isOld = !!opts.oldMode;
    const isDay = opts.lighting === 'day';
    const showDecor = opts.decor !== false;
    const sb = new Builder();
    const { W, H, L } = ROOM;
    const dispRoom = opts.room || ROOM;
    const keepFlags = opts.keepFlags || { fridge: true, table: true, tv: true };

    const hex = h => CAT.hexToRGB(h);
    const upperRGB = isOld ? [0.89, 0.79, 0.75] : hex(cfg.upperHex);
    const lowerRGB = isOld ? [0.76, 0.62, 0.50] : hex(cfg.lowerHex);
    const mezzRGB  = isOld ? [0.89, 0.79, 0.75] : hex(cfg.mezzHex || cfg.upperHex);
    const wpObj    = CAT.WALLPAPERS[cfg.wallpaper] || CAT.WALLPAPERS.paint;
    const useCustomWall = !isOld && cfg.wallpaper === 'custom' && !!opts.hasCustomWall;
    const wallTex  = isOld ? 'old_wallpaper' : (useCustomWall ? 'custom_wall' : wpObj.tex);
    const wallScale = isOld ? 1.4 : (useCustomWall ? 0.65 : wpObj.scale);
    const wallRGB  = isOld ? [1, 1, 1] : ((useCustomWall || wpObj.id !== 'paint') ? [1, 1, 1] : hex(cfg.wallHex));
    const ceilRGB  = [0.97, 0.97, 0.96];
    const trimRGB  = [0.95, 0.95, 0.94];
    const counter  = isOld ? { tex: 'table_marble', rough: 0.42, thick: 0.036, scale: 1.0 } : (CAT.COUNTERS[cfg.counter] || CAT.COUNTERS.calacatta);
    const back     = isOld ? { tex: 'table_marble', rough: 0.42, scale: 1.0 } : (CAT.BACKSPLASHES[cfg.backsplash] || CAT.BACKSPLASHES.calacatta);
    const floor    = isOld ? { tex: 'oak_grey', rough: 0.56, scale: 1.25 } : (CAT.FLOORS[cfg.floor] || CAT.FLOORS.oak_grey);
    const sink     = isOld ? { basin: '#8a9097', bRough: 0.30, bMetal: 0.85, faucet: '#aeb4bc', fMetal: 0.88, fRough: 0.22 } : (CAT.SINKS[cfg.sink] || CAT.SINKS.black_quartz);
    const hObj     = CAT.HANDLES[cfg.handle] || CAT.HANDLES.gola_black;
    const handleInfo = isOld
      ? { type: 'bar', rgb: [0.72, 0.74, 0.77], metal: 0.88, rough: 0.24 }
      : { type: hObj.type, rgb: hex(hObj.hex), metal: hObj.metal, rough: hObj.rough };
    const hoodObj  = CAT.HOODS[cfg.hood] || CAT.HOODS.angled_black;
    const style    = isOld ? 'shaker' : cfg.facadeStyle;
    const isTower  = !isOld && cfg.stove === 'tower';
    const tvZone   = isOld ? 'old_fridge' : (cfg.tvZone || 'empty');
    const isLShape = tvZone === 'lshape';
    const lum = c => c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114;
    const bbRGB    = isOld ? [0.92, 0.92, 0.90] : (lum(lowerRGB) < 0.32 ? [0.11, 0.11, 0.13] : trimRGB);

    const doorInfo = {
      style, upperRGB, lowerRGB, mezzRGB,
      upperRough: style === 'flat' ? 0.36 : 0.42,
      lowerRough: style === 'flat' ? 0.40 : 0.44,
      woodLower: !isOld && cfg.lowerHex.toLowerCase() === '#5b3f2b',
      customFacade: !isOld && !!opts.hasCustomFacade && !!cfg.useCustomFacade
    };

    // ------------------- A. ROOM SHELL -------------------
    sb.addPlaneY({ group: 'Room_Shell', tex: floor.tex, color: [1, 1, 1], rough: floor.rough, uvScale: floor.scale }, 0, 0, W, L, 0, true);
    sb.addPlaneY({ group: 'Room_Shell', wallTag: 'ceiling', color: ceilRGB, rough: 0.86 }, 0, 0, W, L, H, false);
    // Subtle ceiling shadow-gap trim
    if (!isOld) {
      sb.addBox({ group: 'Room_Shell', wallTag: 'right', color: [0.10, 0.10, 0.12], rough: 0.6 }, W - 0.015, H - 0.018, 0, W, H, L);
      sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: [0.10, 0.10, 0.12], rough: 0.6 }, 0, H - 0.018, 0, W, H, 0.015);
      sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.10, 0.10, 0.12], rough: 0.6 }, 0, H - 0.018, L - 0.015, W, H, L);
    }
    sb.addBox({ group: 'Room_Shell', wallTag: 'left', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale, faces: '+x' }, 0, 0, 0, 0.001, H, L);
    sb.addBox({ group: 'Room_Shell', wallTag: 'right', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale, faces: '-x' }, W - 0.001, 0, 0, W, H, L);
    sb.addBox({ group: 'Room_Shell', wallTag: 'left', color: [0.80, 0.81, 0.83], rough: 0.9, faces: '-x+y-z+z' }, -0.09, 0, -0.09, 0, H, L + 0.09);
    sb.addBox({ group: 'Room_Shell', wallTag: 'right', color: [0.80, 0.81, 0.83], rough: 0.9, faces: '+x+y-z+z' }, W, 0, -0.09, W + 0.09, H, L + 0.09);

    // Baseboards (uninterrupted under TV!)
    sb.addBox({ group: 'Room_Shell', wallTag: 'right', color: bbRGB, rough: 0.48 }, W - 0.016, 0, 0, W, 0.078, L);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: bbRGB, rough: 0.48 }, 0.62, 0, 0, 1.62, 0.078, 0.016);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: bbRGB, rough: 0.48 }, 2.28, 0, 0, W, 0.078, 0.016);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: bbRGB, rough: 0.48 }, 0.60, 0, L - 0.016, 1.68, 0.078, L);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: bbRGB, rough: 0.48 }, 2.58, 0, L - 0.016, W, 0.078, L);

    // Back wall (Z = 0) with deep reveals for Window & Balcony Door
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, 0, 0, -0.18, 0.72, H, 0);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, 0.72, 0, -0.18, 1.58, 0.85, 0);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, 1.58, 0, -0.18, 1.62, H, 0);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, 2.28, 0, -0.18, W, H, 0);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, 0.72, 2.18, -0.18, 2.28, H, 0);

    // Sky outside
    sb.addBox({ group: '_Exterior', wallTag: 'back', tex: isDay ? 'sky_day' : 'sky_night', emissive: isDay ? [0.68, 0.74, 0.82] : [0.28, 0.32, 0.44], fitUV: true, faces: '+z' }, 0.62, -0.05, -0.28, 2.38, 2.32, -0.27);

    // Window frame, sill overhang, mullion, handle & glass
    const fCol = [0.96, 0.96, 0.96];
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, 0.66, 0.838, -0.18, 1.61, 0.878, 0.058);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, 0.72, 0.85, -0.11, 0.77, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, 1.53, 0.85, -0.11, 1.58, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, 0.72, 2.13, -0.11, 1.58, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, 1.13, 0.85, -0.11, 1.17, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: [0.1, 0.1, 0.12], rough: 0.3, metal: 0.6 }, 1.142, 1.38, -0.045, 1.158, 1.46, -0.02);
    // Balcony door + solid bottom + black handle + threshold
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, 1.62, 0.02, -0.11, 1.68, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, 2.22, 0.02, -0.11, 2.28, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, 1.62, 2.12, -0.11, 2.28, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, 1.62, 0.02, -0.11, 2.28, 0.78, -0.06);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: [0.09, 0.09, 0.10], rough: 0.3, metal: 0.6 }, 1.675, 1.01, -0.04, 1.695, 1.11, 0.005);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: isDay ? [0.85, 0.94, 1] : [0.55, 0.65, 0.82], opacity: 0.18, rough: 0.08, noDepthWrite: true, faces: '+z' }, 0.77, 0.87, -0.08, 1.53, 2.13, -0.078);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: isDay ? [0.85, 0.94, 1] : [0.55, 0.65, 0.82], opacity: 0.18, rough: 0.08, noDepthWrite: true, faces: '+z' }, 1.68, 0.78, -0.08, 2.22, 2.12, -0.078);

    // Detailed Radiator + vertical fins + side pipe valves
    const radCol = isOld ? [0.92, 0.90, 0.86] : (lum(lowerRGB) < 0.3 ? [0.15, 0.16, 0.18] : [0.94, 0.94, 0.94]);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: radCol, rough: 0.36, metal: 0.35 }, 0.80, 0.17, 0.03, 1.48, 0.70, 0.068);
    for (let i = 0; i < 11; i++) {
      const rx = 0.815 + i * 0.061;
      sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: radCol, rough: 0.30, metal: 0.48 }, rx, 0.16, 0.065, rx + 0.042, 0.71, 0.105);
    }
    sb.addCylinder({ group: 'Room_Shell', wallTag: 'back', color: [0.72, 0.74, 0.77], metal: 0.88, rough: 0.22 }, 0.76, 0.40, 0.06, 0.011, 0.011, 0.80, 8, 'y');

    // Curtains (OLD green sheer vs NEW styled drapes + airy sheer tulle)
    if (isOld) {
      sb.addBox({ group: 'Curtains_Decor', wallTag: 'back', color: [0.58, 0.36, 0.20], rough: 0.6 }, 0.60, 2.40, 0.16, W - 0.04, 2.44, 0.20);
      sb.addCurtain({ group: 'Curtains_Decor', wallTag: 'back', color: [0.56, 0.68, 0.46], opacity: 0.74, rough: 0.88, noDepthWrite: true }, 0.62, W - 0.05, 0.01, 2.42, 0.18, 0.042, 12);
    } else {
      const drapeRGB = hex(cfg.curtainHex);
      sb.addBox({ group: 'Curtains_Decor', wallTag: 'back', color: [0.09, 0.09, 0.10], rough: 0.35, metal: 0.5 }, 0.60, 2.53, 0.14, W - 0.04, 2.58, 0.22);
      sb.addCurtain({ group: 'Curtains_Decor', wallTag: 'back', color: drapeRGB, rough: 0.88, tex: 'fabric' }, 0.62, 0.90, 0.01, 2.54, 0.19, 0.040, 4);
      sb.addCurtain({ group: 'Curtains_Decor', wallTag: 'back', color: drapeRGB, rough: 0.88, tex: 'fabric' }, 2.26, 2.80, 0.01, 2.54, 0.19, 0.044, 4);
      sb.addCurtain({ group: 'Curtains_Decor', wallTag: 'back', color: [0.97, 0.97, 0.96], rough: 0.86, opacity: 0.38, noDepthWrite: true }, 0.86, 2.30, 0.01, 2.54, 0.15, 0.025, 10);
    }

    // Front wall (Z = 3.65) + Doorway + Hallway + wall light switch!
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, 0, 0, L, 1.72, H, L + 0.10);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, 2.54, 0, L, W, H, L + 0.10);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, 1.72, 2.08, L, 2.54, H, L + 0.10);
    // Light switch & wall socket near doorway (faithful to Photos 4 & 9!)
    if (!isOld) {
      sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.10, 0.10, 0.12], rough: 0.35 }, 1.56, 0.98, L - 0.014, 1.63, 1.06, L);
    }
    // Door casing
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: trimRGB, rough: 0.40 }, 1.65, 0, L - 0.02, 1.72, 2.15, L + 0.02);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: trimRGB, rough: 0.40 }, 2.54, 0, L - 0.02, 2.61, 2.15, L + 0.02);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: trimRGB, rough: 0.40 }, 1.65, 2.08, L - 0.02, 2.61, 2.15, L + 0.02);
    // Hallway beyond
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.54, 0.57, 0.62], rough: 0.88, faces: '-z' }, 1.35, 0, L + 1.15, 2.95, H, L + 1.17);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.66, 0.68, 0.72], rough: 0.86, faces: '-x' }, 2.93, 0, L + 0.10, 2.95, H, L + 1.15);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.66, 0.68, 0.72], rough: 0.86, faces: '+x' }, 1.35, 0, L + 0.10, 1.37, H, L + 1.15);
    sb.addPlaneY({ group: 'Room_Shell', wallTag: 'front', tex: floor.tex, color: [0.92, 0.92, 0.92], rough: 0.6, uvScale: floor.scale }, 1.35, L, 2.95, L + 1.17, 0, true);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.94, 0.94, 0.95], rough: 0.4 }, 2.00, 0, L + 1.12, 2.58, 2.02, L + 1.15);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.09, 0.09, 0.10], rough: 0.3 }, 2.06, 0.97, L + 1.09, 2.16, 1.00, L + 1.12);
    // Open interior white door leaf with handles on both sides & hinges
    {
      const angle = 72 * Math.PI / 180, hx = 2.53, hz = L - 0.02, len = 0.80, th = 0.04;
      const ex = hx - Math.cos(angle) * len, ez = hz - Math.sin(angle) * len;
      const nx = -Math.sin(angle) * th, nz = Math.cos(angle) * th;
      const dm = sb.addMesh({ group: 'Room_Shell', wallTag: 'front', color: [0.95, 0.95, 0.95], rough: 0.36 });
      const A = [hx, 0.01, hz], B = [ex, 0.01, ez], C = [ex, 2.06, ez], D = [hx, 2.06, hz];
      const A2 = [hx + nx, 0.01, hz + nz], B2 = [ex + nx, 0.01, ez + nz], C2 = [ex + nx, 2.06, ez + nz], D2 = [hx + nx, 2.06, hz + nz];
      sb.pushQuad(dm, B, A, D, C); sb.pushQuad(dm, A2, B2, C2, D2); sb.pushQuad(dm, B2, B, C, C2); sb.pushQuad(dm, D, D2, C2, C);
      const gx = hx - Math.cos(angle) * (len - 0.09), gz = hz - Math.sin(angle) * (len - 0.09);
      const tx = -Math.cos(angle), tz = -Math.sin(angle), ux = -Math.sin(angle), uz = Math.cos(angle);
      [-1, 1].forEach(side => {
        const bx = gx + (side > 0 ? ux * (th + 0.022) : -ux * 0.022);
        const bz = gz + (side > 0 ? uz * (th + 0.022) : -uz * 0.022);
        sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.08, 0.08, 0.09], rough: 0.28, metal: 0.72 },
          Math.min(bx, bx - tx * 0.09) - 0.01, 0.96, Math.min(bz, bz - tz * 0.09) - 0.01,
          Math.max(bx, bx - tx * 0.09) + 0.01, 0.982, Math.max(bz, bz - tz * 0.09) + 0.01);
      });
    }

    // ------------------- B. KEPT ITEMS (Bosch, Table, White TV) -------------------
    // 1. Big White BOSCH Fridge (respects user project keepFlags!)
    if (keepFlags.fridge !== false) {
      sb.addShadow(2.08, 0.36, 2.85, 1.12, 0.72);
      sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.92, 0.93, 0.94], rough: 0.24, metal: 0.08 }, 2.22, 0.018, 0.44, 2.83, 1.98, 1.04);
      sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.95, 0.96, 0.97], rough: 0.20 }, 2.21, 1.96, 0.44, 2.83, 1.99, 1.04);
      sb.addBox({ group: 'Kept_Bosch_Fridge', tex: 'bosch_front', color: [1, 1, 1], rough: 0.18, metal: 0.06, fitUV: true, faces: '-x' }, 2.215, 0.02, 0.442, 2.222, 1.975, 1.038);
      sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.96, 0.96, 0.97], rough: 0.18 }, 2.192, 0.805, 0.48, 2.216, 0.832, 1.00);
      sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.96, 0.96, 0.97], rough: 0.18 }, 2.192, 0.665, 0.48, 2.216, 0.692, 1.00);
      sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.14, 0.14, 0.16], rough: 0.6 }, 2.24, 0, 0.47, 2.80, 0.020, 1.01);
    }

    // Corner next to Bosch fridge: OLD beige chest vs CLEAN tall vase/rack
    if (isOld) {
      sb.addBox({ group: 'Curtains_Decor', color: [0.82, 0.72, 0.60], rough: 0.65 }, 2.40, 0, 0.04, 2.83, 1.56, 0.43);
    } else if (showDecor) {
      sb.addShadow(2.48, 0.08, 2.82, 0.40, 0.45, true);
      sb.addCylinder({ group: 'Curtains_Decor', color: lum(lowerRGB) < 0.35 ? [0.14, 0.14, 0.16] : [0.94, 0.94, 0.92], rough: 0.42 }, 2.66, 0.28, 0.22, 0.125, 0.09, 0.56, 16, 'y');
      sb.addPlant(2.66, 0.54, 0.22, 1.38, [0.14, 0.14, 0.16]);
    }

    // 2. KEPT Marble-Look Dining Table
    if (keepFlags.table !== false) {
      sb.addShadow(1.25, 1.33, 2.19, 2.67, 0.64, true);
      sb.addBox({ group: 'Kept_Dining_Table', tex: 'table_marble', color: [1, 1, 1], rough: 0.26, uvScale: 0.9 }, 1.36, 0.716, 1.44, 2.08, 0.750, 2.56);
      sb.addBox({ group: 'Kept_Dining_Table', color: [0.50, 0.50, 0.52], rough: 0.45 }, 1.41, 0.690, 1.49, 2.03, 0.716, 2.51);
      [[1.43, 1.51], [2.01, 1.51], [1.43, 2.49], [2.01, 2.49]].forEach(([lx, lz]) => {
        sb.addCylinder({ group: 'Kept_Dining_Table', color: [0.76, 0.78, 0.80], metal: 0.88, rough: 0.20 }, lx, 0.355, lz, 0.024, 0.024, 0.71, 14, 'y');
        sb.addCylinder({ group: 'Kept_Dining_Table', color: [0.10, 0.10, 0.12], rough: 0.7 }, lx, 0.008, lz, 0.026, 0.026, 0.016, 12, 'y');
      });
      if (showDecor) {
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.12, 0.12, 0.14], rough: 0.34 }, 1.72, 0.778, 2.02, 0.118, 0.068, 0.056, 20, 'y');
        sb.addSphere({ group: 'Curtains_Decor', color: [0.80, 0.18, 0.16], rough: 0.32 }, 1.69, 0.812, 2.00, 0.032, 0.030, 0.032, 8, 12);
        sb.addSphere({ group: 'Curtains_Decor', color: [0.88, 0.60, 0.18], rough: 0.32 }, 1.75, 0.812, 2.04, 0.031, 0.029, 0.031, 8, 12);
        sb.addSphere({ group: 'Curtains_Decor', color: [0.56, 0.72, 0.24], rough: 0.36 }, 1.74, 0.810, 1.97, 0.030, 0.028, 0.030, 8, 12);
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.95, 0.95, 0.94], rough: 0.26 }, 1.68, 0.778, 1.72, 0.034, 0.050, 0.056, 16, 'y');
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.14, 0.14, 0.16], rough: 0.32 }, 1.68, 0.753, 1.72, 0.068, 0.068, 0.006, 16, 'y');
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.96, 0.96, 0.95], rough: 0.28 }, 1.82, 0.785, 1.62, 0.030, 0.026, 0.070, 12, 'y');
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.16, 0.16, 0.18], rough: 0.30 }, 1.60, 0.785, 2.34, 0.030, 0.026, 0.070, 12, 'y');
      }
    }

    // 3. KEPT White-Bezel TV
    if (keepFlags.tv !== false) {
      sb.addBox({ group: 'Kept_White_TV', wallTag: 'front', color: [0.12, 0.12, 0.14], rough: 0.5 }, 1.00, 1.44, L - 0.035, 1.24, 1.60, L);
      sb.addBox({ group: 'Kept_White_TV', wallTag: 'front', color: [0.96, 0.96, 0.96], rough: 0.24 }, 0.74, 1.30, L - 0.065, 1.50, 1.74, L - 0.035);
      sb.addBox({ group: 'Kept_White_TV', wallTag: 'front', tex: 'tv_screen', color: [1, 1, 1], rough: 0.10, metal: 0.1, fitUV: true, faces: '-z' }, 0.766, 1.326, L - 0.068, 1.474, 1.714, L - 0.064);
      if (isOld) {
        sb.addCylinder({ group: 'Curtains_Decor', wallTag: 'front', color: [0.08, 0.08, 0.09], rough: 0.6 }, 1.34, 1.06, L - 0.015, 0.004, 0.004, 0.52, 6, 'y');
      }
    }

    // ------------------- C. SOFA & CHAIRS -------------------
    const sofaRGB = isOld ? [0.27, 0.44, 0.42] : hex(cfg.sofaHex);
    const cushRGB = isOld ? [0.27, 0.44, 0.42] : hex(cfg.cushionHex || '#efefef');
    const chairRGB = isOld ? [0.93, 0.91, 0.88] : hex(cfg.chairHex || '#23252a');
    sb.addShadow(2.05, 1.08, 2.85, 2.78, 0.68);
    [[2.17, 1.14], [2.76, 1.14], [2.17, 2.68], [2.76, 2.68]].forEach(([lx, lz]) => {
      sb.addCylinder({ group: 'Sofa', color: [0.09, 0.09, 0.10], metal: 0.65, rough: 0.34 }, lx, 0.055, lz, 0.018, 0.012, 0.11, 10, 'y');
    });
    sb.addBox({ group: 'Sofa', color: sofaRGB, rough: 0.90, tex: 'fabric' }, 2.13, 0.11, 1.10, 2.83, 0.31, 2.72);
    sb.addBox({ group: 'Sofa', color: sofaRGB, rough: 0.92, tex: 'fabric' }, 2.11, 0.31, 1.16, 2.69, 0.44, 1.90);
    sb.addBox({ group: 'Sofa', color: sofaRGB, rough: 0.92, tex: 'fabric' }, 2.11, 0.31, 1.91, 2.69, 0.44, 2.66);
    sb.addBox({ group: 'Sofa', color: sofaRGB, rough: 0.92, tex: 'fabric' }, 2.66, 0.31, 1.10, 2.84, 0.87, 2.72);
    sb.addBox({ group: 'Sofa', color: sofaRGB, rough: 0.90, tex: 'fabric' }, 2.13, 0.31, 1.09, 2.83, 0.60, 1.17);
    sb.addBox({ group: 'Sofa', color: sofaRGB, rough: 0.90, tex: 'fabric' }, 2.13, 0.31, 2.65, 2.83, 0.60, 2.73);
    // Segmented vertical back cushions
    for (let i = 0; i < 6; i++) {
      const sz0 = 1.18 + i * 0.246;
      sb.addBox({ group: 'Sofa', color: sofaRGB.map(v => Math.min(1, v * 1.05)), rough: 0.96, tex: 'fabric' }, 2.635, 0.44, sz0 + 0.008, 2.668, 0.855, sz0 + 0.238);
    }
    // Soft throw cushions
    [1.42, 1.91, 2.40].forEach((cz, idx) => {
      const col = idx === 1 ? cushRGB : sofaRGB.map(v => Math.min(1, v * 1.12));
      const tilt = idx === 0 ? -0.08 : (idx === 2 ? 0.08 : 0);
      const pm = sb.addMesh({ group: 'Sofa', color: col, rough: 0.99, tex: 'fabric' });
      const px0 = 2.578, px1 = 2.658, py0 = 0.445, py1 = 0.73, pw = 0.165, lean = 0.032;
      const pts = [
        [px0, py0, cz - pw], [px1, py0, cz - pw], [px1, py0, cz + pw], [px0, py0, cz + pw],
        [px0 + lean, py1, cz - pw + 0.015 + tilt * 0.04], [px1 + lean * 0.5, py1, cz - pw + 0.015 + tilt * 0.04],
        [px1 + lean * 0.5, py1, cz + pw - 0.015 + tilt * 0.04], [px0 + lean, py1, cz + pw - 0.015 + tilt * 0.04]
      ];
      [[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4],[7,6,5,4],[0,1,2,3]].forEach(q => sb.pushQuad(pm, pts[q[0]], pts[q[1]], pts[q[2]], pts[q[3]]));
    });
    // Folded cozy throw blanket draped on far armrest (modern touch!)
    if (!isOld && showDecor) {
      sb.addBox({ group: 'Sofa', color: cushRGB, rough: 0.96, tex: 'fabric' }, 2.18, 0.595, 2.62, 2.48, 0.625, 2.75);
      sb.addBox({ group: 'Sofa', color: cushRGB, rough: 0.96, tex: 'fabric' }, 2.18, 0.34, 2.73, 2.48, 0.62, 2.755);
    }
    const legCol = handleInfo.rgb[0] > 0.6 && handleInfo.rgb[1] > 0.45 && handleInfo.rgb[2] < 0.38 ? [0.12, 0.12, 0.14] : (lum(chairRGB) > 0.7 ? [0.09, 0.09, 0.10] : [0.08, 0.08, 0.10]);
    sb.addChair(1.24, 2.00, 0.0, chairRGB, legCol);
    sb.addChair(1.72, 1.32, Math.PI * 0.5, chairRGB, legCol);
    sb.addChair(1.72, 2.69, -Math.PI * 0.5, chairRGB, legCol);

    // ------------------- D. RIGHT WALL DECOR (Art + 3D Clock + Boiserie) -------------------
    if (!isOld && cfg.wallAccent === 'boiserie') {
      const mCol = wallRGB.map(v => Math.max(0.25, v * 0.88));
      [[1.08, 1.80], [1.94, 2.74]].forEach(([z0, z1]) => {
        sb.addBox({ group: 'Curtains_Decor', wallTag: 'right', color: mCol, rough: 0.6 }, W - 0.015, 1.05, z0, W, 1.07, z1);
        sb.addBox({ group: 'Curtains_Decor', wallTag: 'right', color: mCol, rough: 0.6 }, W - 0.015, 2.15, z0, W, 2.17, z1);
        sb.addBox({ group: 'Curtains_Decor', wallTag: 'right', color: mCol, rough: 0.6 }, W - 0.015, 1.05, z0, W, 2.17, z0 + 0.02);
        sb.addBox({ group: 'Curtains_Decor', wallTag: 'right', color: mCol, rough: 0.6 }, W - 0.015, 1.05, z1 - 0.02, W, 2.17, z1);
      });
    }
    if (showDecor) {
      [1.30, 1.88, 2.46].forEach((cz, idx) => {
        if (isOld) {
          const oldArtCols = [[0.72, 0.80, 0.45], [0.88, 0.72, 0.30], [0.55, 0.72, 0.42]];
          sb.addBox({ group: 'Curtains_Decor', wallTag: 'right', color: oldArtCols[idx], rough: 0.65 }, W - 0.018, 1.28, cz - 0.20, W - 0.002, 1.72, cz + 0.20);
        } else {
          sb.addBox({ group: 'Curtains_Decor', wallTag: 'right', color: [0.10, 0.10, 0.12], rough: 0.35 }, W - 0.024, 1.24, cz - 0.21, W - 0.002, 1.76, cz + 0.21);
          sb.addBox({ group: 'Curtains_Decor', wallTag: 'right', tex: 'art_' + idx, color: [1, 1, 1], rough: 0.65, fitUV: true, faces: '-x' }, W - 0.026, 1.26, cz - 0.19, W - 0.022, 1.74, cz + 0.19);
        }
      });
      // Wall clock with 3D hands!
      sb.addCylinder({ group: 'Curtains_Decor', wallTag: 'right', tex: 'clock_face', color: [1, 1, 1], rough: 0.32 }, W - 0.016, 2.08, 1.88, 0.155, 0.155, 0.026, 28, 'x');
      sb.addBox({ group: 'Curtains_Decor', wallTag: 'right', color: [0.09, 0.09, 0.10], rough: 0.3 }, W - 0.033, 2.075, 1.88, W - 0.028, 2.18, 1.888);
      sb.addBox({ group: 'Curtains_Decor', wallTag: 'right', color: [0.09, 0.09, 0.10], rough: 0.3 }, W - 0.035, 2.072, 1.81, W - 0.030, 2.082, 1.885);
    }

    // ------------------- E. KITCHEN RUN (Wall X = 0) -------------------
    const counterY = 0.86, cTopY = counterY + counter.thick;
    const upperBot = 1.48, upperTop = 2.18, mezzTop = 2.53;
    const cabDepth = 0.58, upperDepth = 0.36, toeH = 0.10;
    const carcassRGB = lum(lowerRGB) < 0.35 ? lowerRGB.map(v => v * 0.9) : lowerRGB.map(v => v * 0.94);
    const sinkZ0 = isLShape ? 2.58 : 2.97, sinkZ1 = isLShape ? 3.12 : 3.53;
    const cookZ0 = isTower ? 0.72 : 0.60, cookZ1 = cookZ0 + 0.60;

    sb.addShadow(0.55, 0.10, 0.72, 3.65, 0.58);
    // Toe-kick + split carcass around sink cutout
    sb.addBox({ group: 'Kitchen_Base_Cabinets', color: handleInfo.type === 'gola' ? handleInfo.rgb : (lum(lowerRGB) < 0.3 ? lowerRGB : [0.14, 0.14, 0.16]), rough: 0.52 }, 0, 0, 0.12, 0.53, toeH, 3.65);
    sb.addBox({ group: 'Kitchen_Base_Cabinets', color: carcassRGB, rough: 0.62 }, 0, toeH, 0.12, cabDepth, counterY, sinkZ0);
    sb.addBox({ group: 'Kitchen_Base_Cabinets', color: carcassRGB, rough: 0.62 }, 0, toeH, sinkZ1, cabDepth, counterY, 3.65);
    sb.addBox({ group: 'Kitchen_Base_Cabinets', color: carcassRGB, rough: 0.62 }, 0, toeH, sinkZ0, cabDepth, 0.665, sinkZ1);

    // Recessed Gola channel strip
    if (!isOld && handleInfo.type === 'gola') {
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: handleInfo.rgb, metal: handleInfo.metal, rough: handleInfo.rough }, 0.562, counterY - 0.028, 0.12, 0.60, counterY, 3.65);
    }

    // Backsplash + rail + sockets + LED strip
    const bsStartZ = isTower ? 0.72 : 0.12;
    sb.addBox({ group: 'Backsplash', tex: back.tex, color: [1, 1, 1], rough: back.rough, uvScale: back.scale, faces: '+x' }, 0, cTopY - 0.004, bsStartZ, 0.016, upperBot + 0.004, 3.65);
    if (!isOld) {
      sb.addBox({ group: 'Backsplash', color: handleInfo.rgb, rough: 0.32, metal: Math.max(0.4, handleInfo.metal) }, 0.018, 1.32, 1.48, 0.036, 1.338, 2.74);
      sb.addBox({ group: 'Backsplash', color: [0.10, 0.10, 0.12], rough: 0.35 }, 0.017, 1.01, 2.12, 0.028, 1.085, 2.28);
      const ledEmit = isDay ? [0.45, 0.42, 0.36] : [1.0, 0.88, 0.68];
      sb.addBox({ group: 'Lighting', color: [1, 0.95, 0.86], emissive: ledEmit, rough: 0.2 }, 0.24, upperBot - 0.012, bsStartZ + 0.06, 0.275, upperBot, 3.56);
    }

    // Countertop with real 4-slab sink cutout
    const cntStartZ = isTower ? 0.72 : 0.12;
    const cntO = { group: 'Countertop', tex: counter.tex, color: [1, 1, 1], rough: counter.rough, uvScale: counter.scale };
    sb.addBox(cntO, 0, counterY, cntStartZ, 0.625, cTopY, sinkZ0);
    sb.addBox(cntO, 0, counterY, sinkZ1, 0.625, cTopY, 3.65);
    sb.addBox(cntO, 0, counterY, sinkZ0, 0.11, cTopY, sinkZ1);
    sb.addBox(cntO, 0.52, counterY, sinkZ0, 0.625, cTopY, sinkZ1);

    // Deep Sink Basin + Drain Basket + Overflow + Swept Faucet + Filter Tap + Soap Dispenser
    const sbBot = 0.67, sCol = hex(sink.basin), fColRGB = hex(sink.faucet);
    sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: sink.bRough, metal: sink.bMetal }, 0.11, sbBot, sinkZ0, 0.52, sbBot + 0.015, sinkZ1);
    sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: sink.bRough, metal: sink.bMetal }, 0.11, sbBot, sinkZ0, 0.125, counterY + 0.002, sinkZ1);
    sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: sink.bRough, metal: sink.bMetal }, 0.505, sbBot, sinkZ0, 0.52, counterY + 0.002, sinkZ1);
    sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: sink.bRough, metal: sink.bMetal }, 0.11, sbBot, sinkZ0, 0.52, counterY + 0.002, sinkZ0 + 0.015);
    sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: sink.bRough, metal: sink.bMetal }, 0.11, sbBot, sinkZ1 - 0.015, 0.52, counterY + 0.002, sinkZ1);
    sb.addCylinder({ group: 'Sink_And_Faucet', color: [0.74, 0.76, 0.79], metal: 0.90, rough: 0.18 }, 0.30, sbBot + 0.018, (sinkZ0 + sinkZ1) * 0.5, 0.044, 0.044, 0.006, 16, 'y');
    if (sink.apron && !isOld) sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: 0.20 }, 0.585, 0.65, sinkZ0 - 0.01, 0.618, cTopY + 0.003, sinkZ1 + 0.01);
    sb.addFaucet(0.075, cTopY, (sinkZ0 + sinkZ1) * 0.5, fColRGB, sink.fMetal, sink.fRough, 1);

    // Cooktop (+ optional sleek matte-black pot!)
    if (isOld) {
      // Old freestanding white 4-burner stove
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.95, 0.95, 0.94], rough: 0.3 }, 0.02, 0.0, cookZ0, 0.61, 0.85, cookZ1);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.12, 0.12, 0.14], rough: 0.35 }, 0.61, 0.16, cookZ0 + 0.06, 0.62, 0.65, cookZ1 - 0.06);
      [[0.18, cookZ0 + 0.17], [0.42, cookZ0 + 0.17], [0.18, cookZ1 - 0.17], [0.42, cookZ1 - 0.17]].forEach(([bx, bz]) => {
        sb.addCylinder({ group: 'Cooktop_Oven_Hood', color: [0.10, 0.10, 0.12], rough: 0.6 }, bx, 0.862, bz, 0.08, 0.08, 0.016, 14, 'y');
      });
    } else {
      sb.addBox({ group: 'Cooktop_Oven_Hood', tex: 'cooktop', color: [1, 1, 1], rough: 0.10, metal: 0.18, fitUV: true, faces: '+y' }, 0.065, cTopY + 0.002, cookZ0 + 0.02, 0.565, cTopY + 0.010, cookZ1 - 0.02);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.06, 0.06, 0.07], rough: 0.18, faces: '+x-x+z-z' }, 0.065, cTopY, cookZ0 + 0.02, 0.565, cTopY + 0.009, cookZ1 - 0.02);
      if (showDecor) {
        // Matte black casserole pot with steel knob lid
        const potX = 0.24, potZ = cookZ0 + 0.20;
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.12, 0.12, 0.14], rough: 0.36, metal: 0.5 }, potX, cTopY + 0.062, potZ, 0.095, 0.092, 0.108, 18, 'y');
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.15, 0.15, 0.17], rough: 0.28, metal: 0.6 }, potX, cTopY + 0.118, potZ, 0.098, 0.098, 0.012, 18, 'y');
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.76, 0.78, 0.80], rough: 0.20, metal: 0.88 }, potX, cTopY + 0.132, potZ, 0.018, 0.012, 0.018, 10, 'y');
      }
    }

    // Lower doors & drawers
    const prepEndZ = isLShape ? 2.09 : 2.35;
    if (isLShape) {
      const sm = (sinkZ0 + sinkZ1) * 0.5;
      sb.addDoorX(doorInfo, cabDepth, toeH, 2.54, sink.apron ? 0.65 : counterY - 0.028, sm, 'lower_right', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, toeH, sm, sink.apron ? 0.65 : counterY - 0.028, 3.18, 'lower_left', handleInfo);
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: lowerRGB, rough: 0.44 }, cabDepth, toeH, 3.18, 0.60, counterY, 3.65);
      sb.addDoorX(doorInfo, cabDepth, toeH, 2.09, counterY - 0.028, 2.54, 'lower_left', handleInfo);
    } else {
      sb.addDoorX(doorInfo, cabDepth, toeH, 2.95, sink.apron && !isOld ? 0.65 : counterY - 0.028, 3.27, 'lower_right', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, toeH, 3.27, sink.apron && !isOld ? 0.65 : counterY - 0.028, 3.60, 'lower_left', handleInfo);
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: lowerRGB, rough: 0.44 }, cabDepth, toeH, 3.60, 0.60, counterY, 3.65);
      sb.addDoorX(doorInfo, cabDepth, toeH, 2.35, counterY - 0.028, 2.95, 'lower_left', handleInfo);
    }

    const addOvenDetail = (ox, oy0, oz0, oz1) => {
      sb.addBox({ group: 'Cooktop_Oven_Hood', tex: 'oven', color: [1, 1, 1], rough: 0.14, fitUV: true, faces: '+x' }, ox, oy0, oz0, ox + 0.018, oy0 + 0.59, oz1);
      // 3D handle + standoffs + 2 cylindrical knobs
      sb.addCylinder({ group: 'Cooktop_Oven_Hood', color: handleInfo.rgb, metal: 0.85, rough: 0.22 }, ox + 0.044, oy0 + 0.46, (oz0 + oz1) * 0.5, 0.008, 0.008, 0.46, 10, 'z');
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: handleInfo.rgb, metal: 0.8, rough: 0.25 }, ox + 0.018, oy0 + 0.454, oz0 + 0.09, ox + 0.044, oy0 + 0.466, oz0 + 0.105);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: handleInfo.rgb, metal: 0.8, rough: 0.25 }, ox + 0.018, oy0 + 0.454, oz1 - 0.105, ox + 0.044, oy0 + 0.466, oz1 - 0.09);
      [oz0 + 0.095, oz1 - 0.095].forEach(kz => {
        sb.addCylinder({ group: 'Cooktop_Oven_Hood', color: [0.76, 0.78, 0.81], metal: 0.9, rough: 0.18 }, ox + 0.025, oy0 + 0.535, kz, 0.018, 0.020, 0.024, 14, 'x');
      });
    };

    if (isTower) {
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: lowerRGB, rough: 0.44 }, 0, 0, 0.12, 0.60, mezzTop, 0.72);
      sb.addDoorX(doorInfo, 0.60, toeH, 0.12, 0.72, 0.72, 'drawer', handleInfo);
      addOvenDetail(0.601, 0.74, 0.135, 0.705);
      sb.addBox({ group: 'Cooktop_Oven_Hood', tex: 'microwave', color: [1, 1, 1], rough: 0.16, fitUV: true, faces: '+x' }, 0.601, 1.37, 0.135, 0.620, 1.74, 0.705);
      sb.addDoorX(doorInfo, 0.60, 1.76, 0.12, upperTop, 0.72, 'upper_left', handleInfo);
      sb.addDoorX(doorInfo, 0.60, upperTop, 0.12, mezzTop, 0.72, 'mezz_upper', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, toeH, 0.72, 0.46, 1.32, 'drawer', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, 0.46, 0.72, counterY - 0.028, 1.32, 'drawer', handleInfo);
      const pm = (1.32 + prepEndZ) * 0.5;
      sb.addDoorX(doorInfo, cabDepth, toeH, 1.32, 0.46, pm, 'drawer', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, 0.46, 1.32, 0.66, pm, 'drawer', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, 0.66, 1.32, counterY - 0.028, pm, 'drawer', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, toeH, pm, 0.46, prepEndZ, 'drawer', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, 0.46, pm, counterY - 0.028, prepEndZ, 'drawer', handleInfo);
    } else {
      sb.addDoorX(doorInfo, cabDepth, toeH, 0.12, counterY - 0.028, 0.60, 'lower_right', handleInfo);
      if (!isOld) {
        sb.addDoorX(doorInfo, cabDepth, toeH, 0.60, 0.22, 1.20, 'drawer', handleInfo);
        addOvenDetail(cabDepth + 0.002, 0.23, 0.605, 1.195);
      }
      const dm = isLShape ? 1.72 : 1.87;
      sb.addDoorX(doorInfo, cabDepth, toeH, 1.20, counterY - 0.028, 1.38, 'lower_right', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, toeH, 1.38, 0.46, dm, 'drawer', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, 0.46, 1.38, counterY - 0.028, dm, 'drawer', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, toeH, dm, 0.34, prepEndZ, 'drawer', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, 0.34, dm, 0.59, prepEndZ, 'drawer', handleInfo);
      sb.addDoorX(doorInfo, cabDepth, 0.59, dm, counterY - 0.028, prepEndZ, 'drawer', handleInfo);
    }

    // UPPER CABINETS + VITRINES + MEZZANINE
    const uStartZ = isTower ? 0.72 : 0.12;
    const upperRanges = isTower
      ? [[1.32, 1.88], [1.88, 2.46], [2.46, 3.05], [3.05, 3.65]]
      : [[0.12, 0.60], [1.20, 1.80], [1.80, 2.40], [2.40, 3.02], [3.02, 3.65]];

    upperRanges.forEach(([z0, z1], idx) => {
      const isVitrine = style === 'vitrine' && (idx === 1 || idx === 2);
      if (isVitrine) {
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: [0.22, 0.21, 0.20], rough: 0.6 }, 0, upperBot, z0, upperDepth - 0.02, upperTop, z1);
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: [0.95, 0.90, 0.80], emissive: [0.30, 0.25, 0.17], rough: 0.5, faces: '+x' }, 0.015, upperBot + 0.03, z0 + 0.03, 0.02, upperTop - 0.03, z1 - 0.03);
        [1.72, 1.94].forEach(sy => {
          sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: [0.9, 0.92, 0.95], opacity: 0.55, rough: 0.1 }, 0.02, sy, z0 + 0.03, upperDepth - 0.03, sy + 0.01, z1 - 0.03);
          sb.addCylinder({ group: 'Curtains_Decor', color: [0.96, 0.96, 0.95], rough: 0.3 }, 0.17, sy + 0.038, (z0 + z1) * 0.5 - 0.09, 0.088, 0.075, 0.056, 14, 'y');
          sb.addCylinder({ group: 'Curtains_Decor', color: [0.96, 0.96, 0.95], rough: 0.3 }, 0.17, sy + 0.055, (z0 + z1) * 0.5 + 0.10, 0.045, 0.042, 0.088, 12, 'y');
        });
        const fx = upperDepth;
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: upperRGB, rough: 0.35 }, fx - 0.02, upperBot, z0, fx + 0.018, upperBot + 0.052, z1);
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: upperRGB, rough: 0.35 }, fx - 0.02, upperTop - 0.052, z0, fx + 0.018, upperTop, z1);
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: upperRGB, rough: 0.35 }, fx - 0.02, upperBot, z0, fx + 0.018, upperTop, z0 + 0.052);
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: upperRGB, rough: 0.35 }, fx - 0.02, upperBot, z1 - 0.052, fx + 0.018, upperTop, z1);
        // Vertical mullion
        const mz = (z0 + z1) * 0.5;
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: upperRGB, rough: 0.35 }, fx, upperBot + 0.052, mz - 0.012, fx + 0.014, upperTop - 0.052, mz + 0.012);
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: [0.86, 0.92, 0.96], opacity: 0.22, rough: 0.08, noDepthWrite: true }, fx + 0.004, upperBot + 0.052, z0 + 0.052, fx + 0.008, upperTop - 0.052, z1 - 0.052);
      } else {
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: carcassRGB, rough: 0.6 }, 0, upperBot, z0, upperDepth, upperTop, z1);
        if (z1 - z0 > 0.56) {
          const mid = (z0 + z1) * 0.5;
          sb.addDoorX(doorInfo, upperDepth, upperBot, z0, upperTop, mid, 'upper_right', handleInfo);
          sb.addDoorX(doorInfo, upperDepth, upperBot, mid, upperTop, z1, 'upper_left', handleInfo);
        } else {
          sb.addDoorX(doorInfo, upperDepth, upperBot, z0, upperTop, z1, 'upper_right', handleInfo);
        }
      }
    });

    // Mezzanine row (skip on OLD kitchen so real difference shines!)
    if (!isOld) {
      const mezzD = (cfg.stove === 'tower' || style === 'flat') ? 0.54 : upperDepth;
      sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: mezzRGB, rough: 0.42 }, 0, upperTop, uStartZ, mezzD, mezzTop, 3.65);
      for (let z = uStartZ; z < 3.60; z += 0.58) {
        sb.addDoorX(doorInfo, mezzD, upperTop, z, mezzTop, Math.min(3.65, z + 0.58), 'mezz_upper', handleInfo);
      }
      sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: style === 'vitrine' || style === 'shaker' ? trimRGB : [0.09, 0.09, 0.11], rough: 0.5 }, 0, mezzTop, 0.12, mezzD - 0.02, H, 3.65);
    }

    // Hood above cooktop
    const hoodRGB = isOld ? [0.95, 0.95, 0.94] : hex(hoodObj.color);
    const hoodType = isOld ? 'chimney' : cfg.hood;
    if (hoodType === 'integrated') {
      sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: carcassRGB, rough: 0.55 }, 0, upperBot + 0.06, cookZ0, upperDepth, upperTop, cookZ1);
      sb.addDoorX(doorInfo, upperDepth, upperBot + 0.06, cookZ0, upperTop, (cookZ0 + cookZ1) * 0.5, 'upper_right', handleInfo);
      sb.addDoorX(doorInfo, upperDepth, upperBot + 0.06, (cookZ0 + cookZ1) * 0.5, upperTop, cookZ1, 'upper_left', handleInfo);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.16, 0.17, 0.19], rough: 0.3, metal: 0.7 }, 0.05, upperBot + 0.045, cookZ0 + 0.04, upperDepth - 0.02, upperBot + 0.062, cookZ1 - 0.04);
    } else if (hoodType === 'angled_black' || hoodType === 'angled_white') {
      const hm = sb.addMesh({ group: 'Cooktop_Oven_Hood', color: hoodRGB, rough: 0.14, metal: 0.22 });
      const xB = 0.22, xT = 0.48, yB = 1.48, yT = 1.98;
      sb.pushQuad(hm, [xB, yB, cookZ0], [xB, yB, cookZ1], [xT, yT, cookZ1], [xT, yT, cookZ0]);
      sb.pushQuad(hm, [0, yB, cookZ0], [xB, yB, cookZ0], [xT, yT, cookZ0], [0, yT, cookZ0]);
      sb.pushQuad(hm, [xB, yB, cookZ1], [0, yB, cookZ1], [0, yT, cookZ1], [xT, yT, cookZ1]);
      sb.pushQuad(hm, [0, yT, cookZ0], [xT, yT, cookZ0], [xT, yT, cookZ1], [0, yT, cookZ1]);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: hoodRGB, rough: 0.34, metal: 0.45 }, 0, 1.88, cookZ0 + 0.16, 0.26, upperTop, cookZ1 - 0.16);
    } else {
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: hoodRGB, rough: 0.34, metal: 0.55 }, 0, 1.50, cookZ0 + 0.01, 0.48, 1.57, cookZ1 - 0.01);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: hoodRGB, rough: 0.34, metal: 0.55 }, 0, 1.57, cookZ0 + 0.16, 0.26, isOld ? H : upperTop, cookZ1 - 0.16);
    }

    // Countertop appliances (espresso machine, gooseneck kettle, canisters, slate board)
    if (showDecor) {
      sb.addBox({ group: 'Curtains_Decor', color: [0.10, 0.10, 0.12], rough: 0.28, metal: 0.30 }, 0.08, cTopY, 2.56, 0.24, cTopY + 0.28, 2.72);
      sb.addBox({ group: 'Curtains_Decor', color: [0.12, 0.12, 0.14], rough: 0.24, metal: 0.35 }, 0.24, cTopY + 0.19, 2.56, 0.33, cTopY + 0.28, 2.72);
      sb.addBox({ group: 'Curtains_Decor', color: [0.76, 0.78, 0.80], rough: 0.20, metal: 0.85 }, 0.24, cTopY, 2.56, 0.35, cTopY + 0.025, 2.72);
      sb.addCylinder({ group: 'Curtains_Decor', color: [0.95, 0.95, 0.94], rough: 0.25 }, 0.29, cTopY + 0.056, 2.64, 0.026, 0.020, 0.062, 12, 'y');
      sb.addCylinder({ group: 'Curtains_Decor', color: [0.10, 0.10, 0.12], rough: 0.28, metal: 0.4 }, 0.25, cTopY + 0.08, 2.26, 0.062, 0.072, 0.16, 16, 'y');
      sb.addBox({ group: 'Curtains_Decor', color: [0.10, 0.10, 0.12], rough: 0.28, metal: 0.4 }, 0.24, cTopY + 0.07, 2.17, 0.26, cTopY + 0.14, 2.20);
      sb.addCylinder({ group: 'Curtains_Decor', color: [0.95, 0.95, 0.94], rough: 0.3 }, 0.16, cTopY + 0.065, 2.02, 0.044, 0.044, 0.13, 12, 'y');
      sb.addCylinder({ group: 'Curtains_Decor', color: [0.13, 0.13, 0.15], rough: 0.35 }, 0.16, cTopY + 0.055, 1.91, 0.044, 0.044, 0.11, 12, 'y');
      sb.addBox({ group: 'Curtains_Decor', color: [0.16, 0.17, 0.19], rough: 0.65 }, 0.025, cTopY, 1.56, 0.038, cTopY + 0.26, 1.77);
    }

    // ------------------- F. UNDER-TV ZONE (EMPTY BY DEFAULT!) -------------------
    if (tvZone === 'old_fridge') {
      // Old small white fridge under the TV (ONLY shown in BEFORE laser scan!)
      sb.addShadow(0.74, 3.04, 1.40, 3.65, 0.65);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.95, 0.95, 0.94], rough: 0.26 }, 0.78, 0.0, 3.08, 1.36, 0.85, 3.63);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.78, 0.80, 0.83], rough: 0.4 }, 0.78, 0.83, 3.07, 1.36, 0.855, 3.09);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.68, 0.72, 0.75], rough: 0.4 }, 0.82, 0.72, 3.06, 1.32, 0.74, 3.08);
    } else if (tvZone === 'console') {
      sb.addShadow(0.66, 3.26, 1.58, 3.65, 0.42);
      sb.addBox({ group: 'Under_TV_Zone', color: lowerRGB, rough: 0.42 }, 0.68, 0.38, 3.31, 1.54, 0.72, 3.65);
      sb.addBox({ group: 'Under_TV_Zone', color: upperRGB, rough: 0.32 }, 0.68, 0.72, 3.30, 1.54, 0.748, 3.65);
      sb.addBox({ group: 'Lighting', color: [1, 0.95, 0.86], emissive: [0.95, 0.84, 0.62], rough: 0.2 }, 0.74, 0.372, 3.44, 1.48, 0.38, 3.48);
      if (showDecor) sb.addPlant(0.84, 0.748, 3.46, 0.82, [0.14, 0.14, 0.16]);
    } else if (tvZone === 'lshape') {
      sb.addShadow(0.60, 3.16, 1.62, 3.65, 0.52);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.12, 0.12, 0.14], rough: 0.55 }, 0.60, 0, 3.28, 1.54, toeH, 3.65);
      sb.addBox({ group: 'Under_TV_Zone', color: lowerRGB, rough: 0.44 }, 0.60, toeH, 3.23, 1.56, counterY, 3.65);
      sb.addBox({ group: 'Under_TV_Zone', tex: style === 'shaker' || style === 'vitrine' ? 'shaker' : 'white', color: lowerRGB, rough: 0.44, fitUV: style === 'shaker' || style === 'vitrine' }, 0.63, toeH + 0.004, 3.21, 1.07, counterY - 0.02, 3.23);
      sb.addBox({ group: 'Under_TV_Zone', tex: style === 'shaker' || style === 'vitrine' ? 'shaker' : 'white', color: lowerRGB, rough: 0.44, fitUV: style === 'shaker' || style === 'vitrine' }, 1.076, toeH + 0.004, 3.21, 1.55, counterY - 0.02, 3.23);
      sb.addBox({ group: 'Under_TV_Zone', tex: counter.tex, color: [1, 1, 1], rough: counter.rough, uvScale: counter.scale }, 0.625, counterY, 3.20, 1.58, cTopY, 3.65);
      sb.addBox({ group: 'Under_TV_Zone', tex: back.tex, color: [1, 1, 1], rough: back.rough, uvScale: back.scale, faces: '-z' }, 0.60, cTopY, 3.634, 1.56, 1.24, 3.65);
      if (showDecor) sb.addPlant(1.40, cTopY, 3.42, 0.85, [0.94, 0.94, 0.94]);
    } else if (tvZone === 'slats') {
      sb.addBox({ group: 'Under_TV_Zone', wallTag: 'front', tex: 'slats', color: [1, 1, 1], rough: 0.55, uvScale: 1.6 }, 0.64, 0.075, 3.615, 1.60, H, 3.65);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.10, 0.10, 0.12], rough: 0.38 }, 0.66, 0.72, 3.36, 1.58, 0.78, 3.62);
      if (showDecor) sb.addPlant(1.42, 0.78, 3.47, 0.78, [0.14, 0.14, 0.16]);
    } else if (tvZone === 'coffeebar') {
      sb.addShadow(0.66, 3.25, 1.58, 3.65, 0.50);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.09, 0.09, 0.11], rough: 0.45 }, 0.69, 0, 3.33, 1.53, 0.09, 3.65);
      sb.addBox({ group: 'Under_TV_Zone', color: upperRGB, rough: 0.36 }, 0.66, 0.09, 3.29, 1.56, 0.84, 3.65);
      sb.addBox({ group: 'Under_TV_Zone', tex: counter.tex, color: [1, 1, 1], rough: counter.rough, uvScale: counter.scale }, 0.66, 0.84, 3.27, 1.56, 0.872, 3.65);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.95, 0.95, 0.94], rough: 0.25 }, 0.78, 0.872, 3.44, 0.94, 1.12, 3.58);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.94, 0.94, 0.93], rough: 0.25 }, 0.78, 1.04, 3.36, 0.94, 1.12, 3.44);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.10, 0.10, 0.12], rough: 0.30, metal: 0.45 }, 0.78, 0.872, 3.35, 0.94, 0.896, 3.44);
      sb.addBox({ group: 'Under_TV_Zone', wallTag: 'front', color: lowerRGB, rough: 0.4 }, 0.72, 1.94, 3.44, 1.52, 1.97, 3.65);
      if (showDecor) sb.addPlant(1.38, 1.97, 3.54, 0.82, [0.95, 0.95, 0.95]);
    }

    // ------------------- G. LIGHTING & PENDANTS -------------------
    const px = 1.72, pz = 2.00;
    const emit = isDay ? [0.18, 0.18, 0.16] : [1.0, 0.88, 0.68];
    const pend = isOld ? 'old_green' : cfg.pendant;
    sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.10], rough: 0.35, metal: 0.6 }, px, H - 0.02, pz, 0.08, 0.08, 0.04, 16, 'y');

    if (pend === 'old_green') {
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.4, 0.4, 0.4], rough: 0.5 }, px, H - 0.32, pz, 0.008, 0.008, 0.62, 8, 'y');
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.68, 0.84, 0.65], emissive: [0.22, 0.34, 0.20], rough: 0.25, opacity: 0.85 }, px, 1.92, pz, 0.06, 0.28, 0.12, 20, 'y');
      sb.addSphere({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.97, 0.9], emissive: [0.95, 0.9, 0.72] }, px, 1.88, pz, 0.055, 0.055, 0.055, 8, 10);
    } else if (pend === 'ring_black' || pend === 'ring_brass') {
      const rCol = pend === 'ring_brass' ? [0.76, 0.60, 0.32] : [0.09, 0.09, 0.11];
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: rCol, rough: 0.4 }, px - 0.25, H - 0.36, pz - 0.25, 0.004, 0.004, 0.70, 6, 'y');
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: rCol, rough: 0.4 }, px + 0.25, H - 0.36, pz + 0.25, 0.004, 0.004, 0.70, 6, 'y');
      sb.addTorus({ group: 'Lighting', wallTag: 'ceiling', color: rCol, rough: 0.24, metal: pend === 'ring_brass' ? 0.88 : 0.6 }, px, 1.88, pz, 0.34, 0.018, 36, 12);
      sb.addTorus({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px, 1.862, pz, 0.34, 0.011, 36, 8);
    } else if (pend === 'globes') {
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.10], rough: 0.3, metal: 0.7 }, px, H - 0.32, pz, 0.009, 0.009, 0.64, 8, 'y');
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.10], rough: 0.3, metal: 0.7 }, px, 1.94, pz, 0.009, 0.009, 0.78, 8, 'z');
      [-0.37, 0, 0.37].forEach(dz => sb.addSphere({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.97, 0.92], emissive: emit, rough: 0.15 }, px, 1.90, pz + dz, 0.092, 0.092, 0.092, 12, 16));
    } else if (pend === 'linear') {
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.1, 0.1, 0.12], rough: 0.4 }, px, H - 0.34, pz - 0.36, 0.004, 0.004, 0.68, 6, 'y');
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.1, 0.1, 0.12], rough: 0.4 }, px, H - 0.34, pz + 0.36, 0.004, 0.004, 0.68, 6, 'y');
      sb.addBox({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.11], rough: 0.35, metal: 0.6 }, px - 0.025, 1.88, pz - 0.50, px + 0.025, 1.92, pz + 0.50);
      sb.addBox({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px - 0.018, 1.872, pz - 0.48, px + 0.018, 1.882, pz + 0.48);
    } else {
      [-0.30, 0, 0.30].forEach((dz, i) => {
        const y = i === 1 ? 1.84 : 1.94;
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.1], rough: 0.4 }, px, (H + y) * 0.5, pz + dz, 0.004, 0.004, H - y, 6, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: i === 1 ? [0.11, 0.11, 0.13] : [0.95, 0.95, 0.94], rough: 0.30 }, px, y + 0.06, pz + dz, 0.036, 0.115, 0.12, 18, 'y');
        sb.addSphere({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px, y, pz + dz, 0.045, 0.04, 0.045, 8, 10);
      });
    }

    // Recessed anti-glare spotlights
    [[0.98, 0.95], [0.98, 1.85], [0.98, 2.85], [2.10, 1.00], [2.10, 2.95]].forEach(([sx, sz]) => {
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: isOld ? [0.94, 0.94, 0.94] : [0.09, 0.09, 0.10], rough: 0.4 }, sx, H - 0.008, sz, 0.052, 0.052, 0.016, 14, 'y');
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: isDay ? [0.22, 0.22, 0.20] : [0.95, 0.88, 0.72], rough: 0.2 }, sx, H - 0.015, sz, 0.034, 0.034, 0.006, 14, 'y');
    });

    sb.pins = [
      { pos: [2.22, 2.08, 0.74], text: 'Bosch (остаётся)', cls: 'pin-keep' },
      { pos: [1.72, 0.96, 2.00], text: 'Стол (остаётся)', cls: 'pin-keep' },
      { pos: [1.12, 1.84, 3.55], text: 'ТВ (остаётся)', cls: 'pin-keep' },
      { pos: [1.12, 0.56, 3.45], text: tvZone === 'empty' ? 'Свободное место' : 'Опция под ТВ', cls: 'pin-free' },
      { pos: [0.32, 1.08, (sinkZ0 + sinkZ1) * 0.5], text: 'Новая раковина', cls: 'pin-new' },
      { pos: [0.32, 1.08, cookZ0 + 0.30], text: isTower ? 'Индукция + пенал' : 'Индукция и духовка', cls: 'pin-new' }
    ];
    sb.dims = [
      { pos: [0.25, 0.08, 1.88], text: `${dispRoom.L.toFixed(2)} м` },
      { pos: [1.42, 0.08, 0.16], text: `${dispRoom.W.toFixed(2)} м` },
      { pos: [2.70, 1.29, 0.12], text: `H ${dispRoom.H.toFixed(2)} м` },
      { pos: [0.98, 0.08, 2.00], text: 'проход ~76 см' },
      { pos: [0.32, 0.96, 0.08], text: '60 см' }
    ];
    return sb;
  }

  const VS = `
    attribute vec3 aPos; attribute vec3 aNorm; attribute vec2 aUv;
    uniform mat4 uVP;
    varying vec3 vPos; varying vec3 vNorm; varying vec2 vUv;
    void main() { vPos = aPos; vNorm = aNorm; vUv = aUv; gl_Position = uVP * vec4(aPos, 1.0); }
  `;
  const FS = `
    precision mediump float;
    varying vec3 vPos; varying vec3 vNorm; varying vec2 vUv;
    uniform sampler2D uTex;
    uniform vec3 uColor, uEmissive, uCamPos, uKeyDir, uKeyCol, uSkyCol, uGndCol;
    uniform float uRough, uMetal, uOpacity, uIsShadow;
    uniform vec3 uPtPos[4], uPtCol[4];
    uniform float uPtPow[4];
    void main() {
      vec4 t = texture2D(uTex, vUv);
      if (uIsShadow > 0.5) { gl_FragColor = vec4(0.02, 0.02, 0.03, t.a * uOpacity); return; }
      vec3 N = normalize(vNorm); if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCamPos - vPos);
      vec3 albedo = uColor * t.rgb;
      float aoX = smoothstep(0.0, 0.34, vPos.x) * smoothstep(0.0, 0.34, 2.85 - vPos.x);
      float aoZ = smoothstep(0.0, 0.34, vPos.z) * smoothstep(0.0, 0.34, 3.65 - vPos.z);
      float aoY = smoothstep(0.0, 0.26, vPos.y) * smoothstep(0.0, 0.26, 2.58 - vPos.y);
      float ao = mix(0.68, 1.0, (aoX * 0.45 + 0.55) * (aoZ * 0.45 + 0.55) * (aoY * 0.55 + 0.45));
      vec3 lit = albedo * mix(uGndCol, uSkyCol, N.y * 0.5 + 0.5) * ao;
      float ndl = max(dot(N, uKeyDir), 0.0);
      vec3 Hk = normalize(uKeyDir + V);
      float shin = mix(104.0, 8.0, clamp(uRough, 0.04, 1.0));
      float spS = mix(0.46, 0.04, uRough) * mix(1.0, 1.85, uMetal);
      vec3 spT = mix(vec3(1.0), albedo, uMetal);
      lit += (albedo * (1.0 - uMetal * 0.65) * ndl + spT * pow(max(dot(N, Hk), 0.0), shin) * spS) * uKeyCol;
      for (int i = 0; i < 4; i++) {
        vec3 Lv = uPtPos[i] - vPos;
        float dist = length(Lv);
        vec3 L = Lv / max(dist, 0.001);
        float att = uPtPow[i] / (1.0 + 0.40 * dist * dist);
        vec3 Hp = normalize(L + V);
        float sp = pow(max(dot(N, Hp), 0.0), shin) * spS * 0.78;
        lit += (albedo * (1.0 - uMetal * 0.55) * max(dot(N, L), 0.0) + spT * sp) * uPtCol[i] * att;
      }
      float fres = pow(1.0 - max(dot(N, V), 0.0), 3.6);
      lit += uSkyCol * fres * mix(0.24, 0.02, uRough) * (1.0 + uMetal * 0.4);
      lit += uEmissive;
      vec3 col = lit / (lit + vec3(0.95)) * 1.32;
      col = pow(max(col, vec3(0.0)), vec3(0.96));
      gl_FragColor = vec4(col, t.a * uOpacity);
    }
  `;

  function createEngine(canvas, pinLayer) {
    const gl = canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true });
    if (!gl) return null;

    const comp = (t, s) => {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, comp(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, comp(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    const L = {
      aPos: gl.getAttribLocation(prog, 'aPos'), aNorm: gl.getAttribLocation(prog, 'aNorm'), aUv: gl.getAttribLocation(prog, 'aUv'),
      uVP: gl.getUniformLocation(prog, 'uVP'), uTex: gl.getUniformLocation(prog, 'uTex'),
      uColor: gl.getUniformLocation(prog, 'uColor'), uEmissive: gl.getUniformLocation(prog, 'uEmissive'),
      uRough: gl.getUniformLocation(prog, 'uRough'), uMetal: gl.getUniformLocation(prog, 'uMetal'),
      uOpacity: gl.getUniformLocation(prog, 'uOpacity'), uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
      uKeyDir: gl.getUniformLocation(prog, 'uKeyDir'), uKeyCol: gl.getUniformLocation(prog, 'uKeyCol'),
      uSkyCol: gl.getUniformLocation(prog, 'uSkyCol'), uGndCol: gl.getUniformLocation(prog, 'uGndCol'),
      uPtPos: gl.getUniformLocation(prog, 'uPtPos[0]'), uPtCol: gl.getUniformLocation(prog, 'uPtCol[0]'),
      uPtPow: gl.getUniformLocation(prog, 'uPtPow[0]'), uIsShadow: gl.getUniformLocation(prog, 'uIsShadow')
    };
    const textures = window.TEXTURE_ENGINE.createLibrary(gl);

    const CAMS = {
      hero:    { target: [1.38, 0.96, 1.75], yaw: 0.04,  pitch: 0.40, dist: 3.38 },
      kitchen: { target: [0.35, 1.24, 1.92], yaw: 1.54,  pitch: 0.18, dist: 2.02 },
      dining:  { target: [1.56, 1.06, 2.58], yaw: -2.74, pitch: 0.18, dist: 2.52 },
      tv:      { target: [1.14, 1.12, 3.55], yaw: 3.14,  pitch: 0.16, dist: 2.02 },
      sink:    { target: [0.30, 0.92, 3.22], yaw: 1.22,  pitch: 0.48, dist: 1.15 },
      stove:   { target: [0.32, 1.02, 0.95], yaw: 1.82,  pitch: 0.34, dist: 1.28 },
      window:  { target: [1.38, 1.04, 3.15], yaw: 3.10,  pitch: 0.26, dist: 3.65 },
      top:     { target: [1.42, 0.25, 1.82], yaw: 0.01,  pitch: 1.24, dist: 5.20 }
    };

    const st = {
      lighting: 'evening', wallMode: 'auto', decor: true, pins: false, dims: false, oldMode: false,
      hasCustomWall: false, hasCustomFacade: false, room: ROOM, keepFlags: { fridge: true, table: true, tv: true },
      gpu: [], scene: null, cfg: null,
      yaw: CAMS.hero.yaw, pitch: CAMS.hero.pitch, dist: CAMS.hero.dist, target: [...CAMS.hero.target],
      tYaw: CAMS.hero.yaw, tPitch: CAMS.hero.pitch, tDist: CAMS.hero.dist, tTarget: [...CAMS.hero.target]
    };

    function rebuildCurrent() {
      if (!st.cfg) return;
      upload(buildScene(st.cfg, {
        lighting: st.lighting, decor: st.decor, oldMode: st.oldMode,
        hasCustomWall: st.hasCustomWall, hasCustomFacade: st.hasCustomFacade,
        room: st.room, keepFlags: st.keepFlags
      }));
    }

    function setCustomTexture(name, dataUrl, cb) {
      if (!dataUrl) {
        if (name === 'custom_wall') st.hasCustomWall = false;
        if (name === 'custom_facade') st.hasCustomFacade = false;
        rebuildCurrent();
        if (cb) cb();
        return;
      }
      window.TEXTURE_ENGINE.registerDataURL(gl, textures, name, dataUrl, () => {
        if (name === 'custom_wall') st.hasCustomWall = true;
        if (name === 'custom_facade') st.hasCustomFacade = true;
        rebuildCurrent();
        if (cb) cb();
      });
    }

    function upload(sb) {
      st.gpu.forEach(g => { gl.deleteBuffer(g.vbP); gl.deleteBuffer(g.vbN); gl.deleteBuffer(g.vbU); gl.deleteBuffer(g.ib); });
      st.gpu = sb.meshes.filter(m => m.idx.length > 0).map(m => {
        const buf = (t, a) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, a, gl.STATIC_DRAW); return b; };
        return {
          ...m, count: m.idx.length,
          vbP: buf(gl.ARRAY_BUFFER, new Float32Array(m.pos)),
          vbN: buf(gl.ARRAY_BUFFER, new Float32Array(m.norm)),
          vbU: buf(gl.ARRAY_BUFFER, new Float32Array(m.uv)),
          ib: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.idx))
        };
      });
      st.scene = sb;
    }

    function setScene(cfg, opts = {}) {
      st.cfg = cfg;
      if (opts.lighting !== undefined) st.lighting = opts.lighting;
      if (opts.wallMode !== undefined) st.wallMode = opts.wallMode;
      if (opts.decor !== undefined) st.decor = opts.decor;
      if (opts.pins !== undefined) st.pins = opts.pins;
      if (opts.dims !== undefined) st.dims = opts.dims;
      if (opts.oldMode !== undefined) st.oldMode = opts.oldMode;
      if (opts.room !== undefined) st.room = opts.room;
      if (opts.keepFlags !== undefined) st.keepFlags = opts.keepFlags;
      rebuildCurrent();
    }

    function setCam(id, instant = false) {
      const p = CAMS[id]; if (!p) return;
      st.tYaw = p.yaw; st.tPitch = p.pitch; st.tDist = p.dist; st.tTarget = [...p.target];
      if (instant) { st.yaw = p.yaw; st.pitch = p.pitch; st.dist = p.dist; st.target = [...p.target]; }
    }

    function hideTag(tag, cp) {
      if (!tag) return false;
      if (st.wallMode === 'closed') return false;
      if (st.wallMode === 'open') return tag === 'ceiling' || tag === 'front';
      if (tag === 'ceiling') return cp[1] > 2.32;
      if (tag === 'front') return cp[2] > ROOM.L + 0.08;
      if (tag === 'back') return cp[2] < -0.08;
      if (tag === 'right') return cp[0] > ROOM.W + 0.12;
      if (tag === 'left') return cp[0] < -0.12;
      return false;
    }

    function drawOnce() {
      if (!st.scene) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rw = Math.max(1, Math.floor((canvas.clientWidth || 800) * dpr));
      const rh = Math.max(1, Math.floor((canvas.clientHeight || 500) * dpr));
      if (canvas.width !== rw || canvas.height !== rh) { canvas.width = rw; canvas.height = rh; }
      gl.viewport(0, 0, rw, rh);
      gl.clearColor(0.91, 0.905, 0.89, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const cp = [
        st.target[0] + Math.sin(st.yaw) * Math.cos(st.pitch) * st.dist,
        st.target[1] + Math.sin(st.pitch) * st.dist,
        st.target[2] + Math.cos(st.yaw) * Math.cos(st.pitch) * st.dist
      ];
      const vp = Mat4.multiply(Mat4.perspective(50 * Math.PI / 180, rw / rh, 0.08, 40), Mat4.lookAt(cp, st.target, [0, 1, 0]));
      gl.useProgram(prog);
      gl.uniformMatrix4fv(L.uVP, false, vp);
      gl.uniform3fv(L.uCamPos, cp);

      if (st.lighting === 'day') {
        gl.uniform3fv(L.uKeyDir, [0.22, 0.56, -0.79]); gl.uniform3fv(L.uKeyCol, [0.72, 0.74, 0.76]);
        gl.uniform3fv(L.uSkyCol, [0.68, 0.72, 0.78]); gl.uniform3fv(L.uGndCol, [0.36, 0.35, 0.33]);
        gl.uniform3fv(L.uPtPos, new Float32Array([1.25, 1.65, 0.55, 1.72, 1.85, 2.00, 0.48, 1.40, 1.60, 0.48, 1.40, 2.95]));
        gl.uniform3fv(L.uPtCol, new Float32Array([0.92, 0.96, 1, 1, 0.96, 0.90, 1, 0.92, 0.78, 1, 0.92, 0.78]));
        gl.uniform1fv(L.uPtPow, new Float32Array([1.35, 0.55, 0.38, 0.38]));
      } else {
        gl.uniform3fv(L.uKeyDir, [0.35, 0.80, 0.48]); gl.uniform3fv(L.uKeyCol, [0.23, 0.22, 0.21]);
        gl.uniform3fv(L.uSkyCol, [0.30, 0.31, 0.35]); gl.uniform3fv(L.uGndCol, [0.17, 0.16, 0.15]);
        gl.uniform3fv(L.uPtPos, new Float32Array([1.72, 1.72, 2.00, 0.52, 1.38, 1.40, 0.52, 1.38, 2.85, 1.12, 1.20, 3.05]));
        gl.uniform3fv(L.uPtCol, new Float32Array([1, 0.84, 0.62, 1, 0.86, 0.65, 1, 0.86, 0.65, 0.92, 0.92, 0.95]));
        gl.uniform1fv(L.uPtPow, new Float32Array([1.68, 0.96, 0.96, 0.48]));
      }

      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const op = [], tr = [];
      for (const m of st.gpu) {
        if (hideTag(m.wallTag, cp)) continue;
        (m.opacity < 0.99 || m.noDepthWrite ? tr : op).push(m);
      }
      const draw = m => {
        gl.uniform1f(L.uIsShadow, m.group === '_Shadow' ? 1 : 0);
        gl.uniform3fv(L.uColor, m.color); gl.uniform3fv(L.uEmissive, m.emissive);
        gl.uniform1f(L.uRough, m.rough); gl.uniform1f(L.uMetal, m.metal); gl.uniform1f(L.uOpacity, m.opacity);
        if (m.doubleSided) gl.disable(gl.CULL_FACE); else { gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); }
        gl.depthMask(!m.noDepthWrite);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textures[m.tex] || textures.white);
        gl.uniform1i(L.uTex, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.vbP); gl.enableVertexAttribArray(L.aPos); gl.vertexAttribPointer(L.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.vbN); gl.enableVertexAttribArray(L.aNorm); gl.vertexAttribPointer(L.aNorm, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.vbU); gl.enableVertexAttribArray(L.aUv); gl.vertexAttribPointer(L.aUv, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
      };
      op.forEach(draw); tr.forEach(draw); gl.depthMask(true);

      if (pinLayer) {
        if (!st.pins && !st.dims) { if (pinLayer.childElementCount) pinLayer.innerHTML = ''; }
        else {
          const items = [];
          if (st.pins) items.push(...st.scene.pins);
          if (st.dims) items.push(...st.scene.dims.map(d => ({ ...d, cls: 'pin-dim' })));
          pinLayer.innerHTML = items.map(it => {
            const p = Mat4.project(vp, it.pos, canvas.clientWidth, canvas.clientHeight);
            return p ? `<div class="pin-badge ${it.cls}" style="left:${p.x.toFixed(1)}px;top:${p.y.toFixed(1)}px">${it.text}</div>` : '';
          }).join('');
        }
      }
    }

    let rafId = 0, running = true;
    function loop() {
      if (!running) return;
      const e = 0.14;
      st.yaw += (st.tYaw - st.yaw) * e;
      st.pitch += (st.tPitch - st.pitch) * e;
      st.dist += (st.tDist - st.dist) * e;
      for (let i = 0; i < 3; i++) st.target[i] += (st.tTarget[i] - st.target[i]) * e;
      drawOnce();
      rafId = requestAnimationFrame(loop);
    }

    // Orbit pointer controls
    if (pinLayer !== false) {
      let drag = false, pan = false, lx = 0, ly = 0, pd = 0;
      canvas.addEventListener('contextmenu', e => e.preventDefault());
      canvas.addEventListener('pointerdown', e => {
        canvas.setPointerCapture(e.pointerId); drag = true; pan = (e.button === 2 || e.shiftKey); lx = e.clientX; ly = e.clientY;
      });
      canvas.addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
        if (pan) {
          const sc = st.tDist * 0.0014, rx = Math.cos(st.tYaw), rz = -Math.sin(st.tYaw);
          st.tTarget[0] = Math.max(-0.5, Math.min(ROOM.W + 0.5, st.tTarget[0] - dx * rx * sc));
          st.tTarget[2] = Math.max(-0.5, Math.min(ROOM.L + 0.5, st.tTarget[2] - dx * rz * sc));
          st.tTarget[1] = Math.max(0.2, Math.min(2.3, st.tTarget[1] + dy * sc));
        } else {
          st.tYaw -= dx * 0.008;
          st.tPitch = Math.max(0.05, Math.min(1.42, st.tPitch + dy * 0.007));
        }
        canvas.dispatchEvent(new CustomEvent('orbitmove'));
      });
      const up = () => { drag = false; pan = false; };
      canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
      canvas.addEventListener('wheel', e => {
        e.preventDefault(); st.tDist = Math.max(0.95, Math.min(8.2, st.tDist + e.deltaY * 0.0032));
      }, { passive: false });
      canvas.addEventListener('touchstart', e => {
        if (e.touches.length === 2) pd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }, { passive: true });
      canvas.addEventListener('touchmove', e => {
        if (e.touches.length === 2) {
          const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          if (pd > 0) st.tDist = Math.max(0.95, Math.min(8.2, st.tDist + (pd - d) * 0.012));
          pd = d;
        }
      }, { passive: true });
      loop();
    }

    function exportOBJ(filename) {
      if (!st.scene) return;
      const lines = ['# Podbor Kuhon - 3D Model Export', `# Room: ${ROOM.W}m x ${ROOM.L}m x ${ROOM.H}m`, ''];
      let vo = 1;
      const grp = new Map();
      for (const m of st.scene.meshes) {
        if (m.group === '_Shadow' || m.group === '_Exterior' || !m.idx.length) continue;
        if (!grp.has(m.group)) grp.set(m.group, []);
        grp.get(m.group).push(m);
      }
      for (const [gn, list] of grp) {
        lines.push(`o ${gn}`);
        for (const m of list) {
          for (let i = 0; i < m.pos.length; i += 3) lines.push(`v ${m.pos[i].toFixed(4)} ${m.pos[i+1].toFixed(4)} ${m.pos[i+2].toFixed(4)}`);
          for (let i = 0; i < m.norm.length; i += 3) lines.push(`vn ${m.norm[i].toFixed(3)} ${m.norm[i+1].toFixed(3)} ${m.norm[i+2].toFixed(3)}`);
          for (let i = 0; i < m.uv.length; i += 2) lines.push(`vt ${m.uv[i].toFixed(3)} ${m.uv[i+1].toFixed(3)}`);
          for (let i = 0; i < m.idx.length; i += 3) {
            const a = m.idx[i] + vo, b = m.idx[i+1] + vo, c = m.idx[i+2] + vo;
            lines.push(`f ${a}/${a}/${a} ${b}/${b}/${b} ${c}/${c}/${c}`);
          }
          vo += m.pos.length / 3;
        }
        lines.push('');
      }
      const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function snapshotPNG() {
      drawOnce();
      return canvas.toDataURL('image/png');
    }

    return { setScene, setCustomTexture, setCam, drawOnce, exportOBJ, snapshotPNG, stop: () => { running = false; cancelAnimationFrame(rafId); } };
  }

  return { createEngine, ROOM };
})();
