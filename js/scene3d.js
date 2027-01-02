/* ==========================================================================
   UPGRADED 3D KITCHEN ENGINE v2 (WebGL1, zero external dependencies)
   - Silky pivot/slide animations: dishwasher + basket, oven, microwave,
     Bosch fridge upper/lower doors, upper cabinets (swing & Aventos lift),
     mezzanine, base sink cabinet, drawers, pantry tower, balcony/entry door
   - Direct 3D raycast clicking to open/close & drag-and-drop furniture moving
   - Mirroring (left/right kitchen run), dynamic room W/L/H, module swapping
   - 7 Sofa models, 4 Chair models, 3 Table models, 12 Light fixtures
   - 6 Upper layouts, 6 Base layouts, 6 Facade styles, 5 Dishwasher options
   ========================================================================== */

window.KITCHEN_3D = (() => {
  const DEFAULT_ROOM = { W: 2.85, H: 2.58, L: 3.65 };

  const Mat4 = {
    identity() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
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
    invert(m) {
      const out = new Float32Array(16);
      const a00=m[0],a01=m[1],a02=m[2],a03=m[3],a10=m[4],a11=m[5],a12=m[6],a13=m[7];
      const a20=m[8],a21=m[9],a22=m[10],a23=m[11],a30=m[12],a31=m[13],a32=m[14],a33=m[15];
      const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11;
      const b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,b06=a20*a31-a21*a30,b07=a20*a32-a22*a30;
      const b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
      let det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;
      if (!det) return null;
      det = 1 / det;
      out[0]=(a11*b11-a12*b10+a13*b09)*det; out[1]=(a02*b10-a01*b11-a03*b09)*det;
      out[2]=(a31*b05-a32*b04+a33*b03)*det; out[3]=(a22*b04-a21*b05-a23*b03)*det;
      out[4]=(a12*b08-a10*b11-a13*b07)*det; out[5]=(a00*b11-a02*b08+a03*b07)*det;
      out[6]=(a32*b02-a30*b05-a33*b01)*det; out[7]=(a20*b05-a22*b02+a23*b01)*det;
      out[8]=(a10*b10-a11*b08+a13*b06)*det; out[9]=(a01*b08-a00*b10-a03*b06)*det;
      out[10]=(a30*b04-a31*b02+a33*b00)*det; out[11]=(a21*b02-a20*b04-a23*b00)*det;
      out[12]=(a11*b07-a10*b09-a12*b06)*det; out[13]=(a00*b09-a01*b07+a02*b06)*det;
      out[14]=(a31*b01-a30*b03-a32*b00)*det; out[15]=(a20*b03-a21*b01+a22*b00)*det;
      return out;
    },
    project(vp, p, w, h) {
      const cx = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
      const cy = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
      const cw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
      if (cw <= 0.1) return null;
      const nx = cx / cw, ny = cy / cw;
      if (nx < -1.06 || nx > 1.06 || ny < -1.06 || ny > 1.06) return null;
      return { x: (nx * 0.5 + 0.5) * w, y: (1 - (ny * 0.5 + 0.5)) * h };
    },
    // Build rigid transform rotating around pivot (px,py,pz) or translating
    fromAnim(anim, t) {
      const m = Mat4.identity();
      if (!anim || t <= 0.0005) return m;
      const k = Math.max(0, Math.min(1, t));
      if (anim.type === 'trans') {
        m[12] = (anim.dx || 0) * k;
        m[13] = (anim.dy || 0) * k;
        m[14] = (anim.dz || 0) * k;
        return m;
      }
      const ang = (anim.angle || 0) * k;
      const c = Math.cos(ang), s = Math.sin(ang);
      const px = anim.pivot[0], py = anim.pivot[1], pz = anim.pivot[2];
      let r00=1,r01=0,r02=0, r10=0,r11=1,r12=0, r20=0,r21=0,r22=1;
      if (anim.type === 'rotY') { r00=c; r02=s; r20=-s; r22=c; }
      else if (anim.type === 'rotZ') { r00=c; r01=-s; r10=s; r11=c; }
      else if (anim.type === 'rotX') { r11=c; r12=-s; r21=s; r22=c; }
      // Additional slide if combined (e.g. pull-out rack)
      const tx = (anim.dx || 0) * k, ty = (anim.dy || 0) * k, tz = (anim.dz || 0) * k;
      m[0]=r00; m[1]=r10; m[2]=r20;
      m[4]=r01; m[5]=r11; m[6]=r21;
      m[8]=r02; m[9]=r12; m[10]=r22;
      m[12] = px - (r00*px + r01*py + r02*pz) + tx;
      m[13] = py - (r10*px + r11*py + r12*pz) + ty;
      m[14] = pz - (r20*px + r21*py + r22*pz) + tz;
      return m;
    },
    screenRay(invVP, nx, ny) {
      const unproj = z => {
        const x = invVP[0]*nx + invVP[4]*ny + invVP[8]*z + invVP[12];
        const y = invVP[1]*nx + invVP[5]*ny + invVP[9]*z + invVP[13];
        const zz = invVP[2]*nx + invVP[6]*ny + invVP[10]*z + invVP[14];
        const w = invVP[3]*nx + invVP[7]*ny + invVP[11]*z + invVP[15];
        return [x / w, y / w, zz / w];
      };
      const p0 = unproj(-1), p1 = unproj(1);
      const dx = p1[0]-p0[0], dy = p1[1]-p0[1], dz = p1[2]-p0[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      return { o: p0, d: [dx/l, dy/l, dz/l] };
    }
  };

  function rayAABB(ray, b) {
    let tmin = -1e9, tmax = 1e9;
    const o = ray.o, d = ray.d;
    const lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y1, b.z1];
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-6) {
        if (o[i] < lo[i] || o[i] > hi[i]) return null;
      } else {
        let t1 = (lo[i] - o[i]) / d[i], t2 = (hi[i] - o[i]) / d[i];
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) return null;
      }
    }
    return tmin > 0 ? tmin : (tmax > 0 ? tmax : null);
  }

  class Builder {
    constructor(roomW) {
      this.meshes = [];
      this.pins = [];
      this.dims = [];
      this.hitBoxes = []; // { id, kind: 'open'|'move', label, x0,y0,z0,x1,y1,z1 }
      this.roomW = roomW || 2.85;
      this.mirror = false;
      this.curAnim = null;
      this.curTransform = null; // local transform fn for rotated furniture
    }
    setMirror(on) { this.mirror = !!on; }
    setAnim(anim) { this.curAnim = anim || null; }
    addHit(id, kind, label, x0, y0, z0, x1, y1, z1) {
      let ax0 = Math.min(x0, x1), ax1 = Math.max(x0, x1);
      if (this.mirror) { const t = this.roomW - ax1; ax1 = this.roomW - ax0; ax0 = t; }
      this.hitBoxes.push({ id, kind, label, x0: ax0, y0: Math.min(y0, y1), z0: Math.min(z0, z1), x1: ax1, y1: Math.max(y0, y1), z1: Math.max(z0, z1) });
    }
    _cloneAnim(anim) {
      if (!anim) return null;
      const a = { ...anim };
      if (this.mirror) {
        if (a.pivot) a.pivot = [this.roomW - a.pivot[0], a.pivot[1], a.pivot[2]];
        if (a.type === 'rotY' || a.type === 'rotZ') a.angle = -(a.angle || 0);
        if (a.dx) a.dx = -a.dx;
      }
      return a;
    }
    addMesh(o) {
      const m = {
        group: o.group || 'Room', wallTag: o.wallTag || null, tex: o.tex || 'white',
        color: o.color || [1, 1, 1], rough: o.rough !== undefined ? o.rough : 0.65,
        metal: o.metal || 0, emissive: o.emissive || [0, 0, 0],
        opacity: o.opacity !== undefined ? o.opacity : 1,
        doubleSided: !!o.doubleSided, noDepthWrite: !!o.noDepthWrite,
        anim: o.anim !== undefined ? this._cloneAnim(o.anim) : this._cloneAnim(this.curAnim),
        _mirrored: this.mirror,
        pos: [], norm: [], uv: [], idx: []
      };
      this.meshes.push(m);
      return m;
    }
    // Transform a point/normal if mirroring or local transform active
    _pt(p) {
      let x = p[0], y = p[1], z = p[2];
      if (this.curTransform) { const q = this.curTransform(x, y, z); x = q[0]; y = q[1]; z = q[2]; }
      if (this.mirror) x = this.roomW - x;
      return [x, y, z];
    }
    _nr(n) {
      let x = n[0], y = n[1], z = n[2];
      if (this.curTransform && this.curTransform.norm) { const q = this.curTransform.norm(x, y, z); x = q[0]; y = q[1]; z = q[2]; }
      if (this.mirror) x = -x;
      return [x, y, z];
    }
    pushQuad(m, p0, p1, p2, p3, uvs, cn) {
      const b = m.pos.length / 3;
      const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
      const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
      let nx = cn ? cn[0] : uy * vz - uz * vy;
      let ny = cn ? cn[1] : uz * vx - ux * vz;
      let nz = cn ? cn[2] : ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      const nrm = this._nr([nx / nl, ny / nl, nz / nl]);
      const pts = [p0, p1, p2, p3].map(p => this._pt(p));
      const tcs = uvs || [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (let i = 0; i < 4; i++) {
        m.pos.push(pts[i][0], pts[i][1], pts[i][2]);
        m.norm.push(nrm[0], nrm[1], nrm[2]);
        m.uv.push(tcs[i][0], tcs[i][1]);
      }
      if (m._mirrored) m.idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
      else m.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    addBox(o, x0, y0, z0, x1, y1, z1) {
      if (x1 < x0) { const t = x0; x0 = x1; x1 = t; }
      if (y1 < y0) { const t = y0; y0 = y1; y1 = t; }
      if (z1 < z0) { const t = z0; z0 = z1; z1 = t; }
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
    // Helper to append boxes into an existing mesh (cuts draw calls massively for racks/grids!)
    appendBoxTo(m, x0, y0, z0, x1, y1, z1) {
      const uv = [[0, 1], [1, 1], [1, 0], [0, 0]];
      this.pushQuad(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], uv, [0, 0, 1]);
      this.pushQuad(m, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], uv, [0, 0, -1]);
      this.pushQuad(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], uv, [1, 0, 0]);
      this.pushQuad(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], uv, [-1, 0, 0]);
      this.pushQuad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], uv, [0, 1, 0]);
      this.pushQuad(m, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], uv, [0, -1, 0]);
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
        const p = axis === 'y' ? [cx + c, cy + t, cz + s] : axis === 'x' ? [cx + t, cy + c, cz + s] : [cx + c, cy + s, cz + t];
        return this._pt(p);
      };
      const nr = a => {
        const c = Math.cos(a), s = Math.sin(a);
        const n = axis === 'y' ? [c, 0, s] : axis === 'x' ? [0, c, s] : [c, s, 0];
        return this._nr(n);
      };
      const invW = m._mirrored;
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2, b = m.pos.length / 3;
        const p0 = pt(rB, a0, -hf), p1 = pt(rB, a1, -hf), p2 = pt(rT, a1, hf), p3 = pt(rT, a0, hf);
        const n0 = nr(a0), n1 = nr(a1);
        [p0, p3, p2, p1].forEach((p, k) => {
          const n = k < 2 ? n0 : n1;
          m.pos.push(p[0], p[1], p[2]); m.norm.push(n[0], n[1], n[2]); m.uv.push(k < 2 ? i / seg : (i + 1) / seg, k === 1 || k === 2 ? 0 : 1);
        });
        if (flip !== invW) m.idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
        else m.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
      const cap = (r, t, cn, inv) => {
        if (r <= 0.001) return;
        const ci = m.pos.length / 3;
        const cp = this._pt(axis === 'y' ? [cx, cy + t, cz] : axis === 'x' ? [cx + t, cy, cz] : [cx, cy, cz + t]);
        const nrm = this._nr(cn);
        m.pos.push(cp[0], cp[1], cp[2]); m.norm.push(nrm[0], nrm[1], nrm[2]); m.uv.push(0.5, 0.5);
        for (let i = 0; i <= seg; i++) {
          const a = i / seg * Math.PI * 2, p = pt(r, a, t);
          m.pos.push(p[0], p[1], p[2]); m.norm.push(nrm[0], nrm[1], nrm[2]);
          m.uv.push(0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a));
        }
        for (let i = 0; i < seg; i++) {
          if (inv !== invW) m.idx.push(ci, ci + i + 1, ci + i + 2);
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
          const p = this._pt([cx + sx * rx, cy + sy * ry, cz + sz * rz]);
          m.pos.push(p[0], p[1], p[2]);
          const nl = Math.hypot(sx / rx, sy / ry, sz / rz) || 1;
          const n = this._nr([(sx / rx) / nl, (sy / ry) / nl, (sz / rz) / nl]);
          m.norm.push(n[0], n[1], n[2]);
          m.uv.push(u, v);
        }
      }
      for (let i = 0; i < lat; i++) for (let j = 0; j < lon; j++) {
        const a = i * (lon + 1) + j, b = a + lon + 1;
        if (m._mirrored) m.idx.push(a, b, a + 1, a + 1, b, b + 1);
        else m.idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
      return m;
    }
    addTorus(o, cx, cy, cz, R, r, maj = 36, min = 12, tiltX = 0, tiltZ = 0) {
      const m = this.addMesh(o);
      const cxT = Math.cos(tiltX), sxT = Math.sin(tiltX), czT = Math.cos(tiltZ), szT = Math.sin(tiltZ);
      const rotP = (x, y, z) => {
        let y1 = y * cxT - z * sxT, z1 = y * sxT + z * cxT;
        let x2 = x * czT - y1 * szT, y2 = x * szT + y1 * czT;
        return [x2, y2, z1];
      };
      for (let i = 0; i <= maj; i++) {
        const u = i / maj * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u);
        for (let j = 0; j <= min; j++) {
          const v = j / min * Math.PI * 2, cv = Math.cos(v), sv = Math.sin(v);
          const lp = rotP((R + r * cv) * cu, r * sv, (R + r * cv) * su);
          const ln = rotP(cv * cu, sv, cv * su);
          const p = this._pt([cx + lp[0], cy + lp[1], cz + lp[2]]);
          const n = this._nr(ln);
          m.pos.push(p[0], p[1], p[2]);
          m.norm.push(n[0], n[1], n[2]); m.uv.push(i / maj, j / min);
        }
      }
      for (let i = 0; i < maj; i++) for (let j = 0; j < min; j++) {
        const a = i * (min + 1) + j, b = a + min + 1;
        if (m._mirrored) m.idx.push(a, b, a + 1, a + 1, b, b + 1);
        else m.idx.push(a, a + 1, b, a + 1, b + 1, b);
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
    addShadow(x0, z0, x1, z1, opacity = 0.60, blob = false) {
      const prev = this.curAnim; this.curAnim = null;
      this.addPlaneY({ group: '_Shadow', tex: blob ? 'shadow_blob' : 'shadow_rect', color: [0, 0, 0], opacity, rough: 1, fitUV: true, noDepthWrite: true }, x0, z0, x1, z1, 0.004, true);
      this.curAnim = prev;
    }
    addFaucet(x, y, z, color, metal, rough, dirX = 1) {
      const grp = 'Sink_And_Faucet';
      this.addCylinder({ group: grp, color, metal, rough }, x, y + 0.022, z, 0.022, 0.026, 0.044, 16, 'y');
      this.addCylinder({ group: grp, color, metal, rough }, x, y + 0.165, z, 0.011, 0.012, 0.25, 14, 'y');
      const rArc = 0.088, rTube = 0.0115, cx = x + dirX * rArc, cy = y + 0.285, segU = 16, segV = 10;
      const m = this.addMesh({ group: grp, color, metal, rough });
      for (let i = 0; i <= segU; i++) {
        const a = Math.PI - (i / segU) * Math.PI;
        const pcx = cx + dirX * Math.cos(a) * rArc, pcy = cy + Math.sin(a) * rArc;
        const rnx = dirX * Math.cos(a), rny = Math.sin(a);
        for (let j = 0; j <= segV; j++) {
          const b = (j / segV) * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b);
          const nx = rnx * cb, ny = rny * cb, nz = sb;
          const p = this._pt([pcx + nx * rTube, pcy + ny * rTube, z + nz * rTube]);
          const n = this._nr([nx, ny, nz]);
          m.pos.push(p[0], p[1], p[2]); m.norm.push(n[0], n[1], n[2]); m.uv.push(i / segU, j / segV);
        }
      }
      for (let i = 0; i < segU; i++) for (let j = 0; j < segV; j++) {
        const a0 = i * (segV + 1) + j, b0 = a0 + segV + 1;
        if (m._mirrored) m.idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1);
        else m.idx.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0);
      }
      this.addCylinder({ group: grp, color, metal, rough }, x + dirX * rArc * 2, y + 0.252, z, 0.0115, 0.016, 0.068, 14, 'y');
      this.addCylinder({ group: grp, color: [0.22, 0.22, 0.24], metal: 0.7, rough: 0.25 }, x + dirX * rArc * 2, y + 0.218, z, 0.014, 0.014, 0.008, 14, 'y');
      this.addCylinder({ group: grp, color, metal, rough }, x, y + 0.072, z + 0.036, 0.008, 0.008, 0.052, 10, 'z');
      this.addCylinder({ group: grp, color, metal, rough }, x + dirX * 0.025, y + 0.072, z + 0.058, 0.005, 0.005, 0.072, 10, 'x');
      const fz = z + 0.14;
      this.addCylinder({ group: grp, color, metal, rough }, x, y + 0.09, fz, 0.007, 0.012, 0.18, 10, 'y');
      this.addCylinder({ group: grp, color, metal, rough }, x + dirX * 0.045, y + 0.175, fz, 0.006, 0.006, 0.09, 8, 'x');
      const sz = z - 0.16;
      this.addCylinder({ group: grp, color, metal, rough }, x, y + 0.034, sz, 0.014, 0.017, 0.068, 12, 'y');
      this.addCylinder({ group: grp, color, metal, rough }, x + dirX * 0.028, y + 0.060, sz, 0.005, 0.005, 0.058, 8, 'x');
    }
    addDoorX(info, x0, y0, z0, y1, z1, kind, handleInfo, animOverride) {
      const th = 0.019, gap = 0.003;
      const isUp = kind.startsWith('upper') || kind.startsWith('mezz');
      const grp = isUp ? 'Kitchen_Upper_Cabinets' : 'Kitchen_Base_Cabinets';
      const color = kind.startsWith('mezz') ? info.mezzRGB : (isUp ? info.upperRGB : info.lowerRGB);
      const rough = isUp ? info.upperRough : info.lowerRough;
      const isCustom = !!info.customFacade;
      const prevAnim = this.curAnim;
      if (animOverride !== undefined) this.curAnim = animOverride;

      const baseTex = isCustom ? 'custom_facade'
        : (info.style === 'shaker' || info.style === 'vitrine' ? 'shaker'
        : (info.style === 'fluted' ? 'fluted'
        : (info.woodLower && !isUp ? 'wood_walnut' : 'white')));
      const doorColor = isCustom ? [1, 1, 1] : color;
      this.addBox({ group: grp, color: doorColor, rough, tex: baseTex, fitUV: baseTex === 'shaker' || isCustom, uvScale: baseTex === 'fluted' ? 3.2 : 1.0 },
        x0, y0 + gap, z0 + gap, x0 + th, y1 - gap, z1 - gap);

      // J-Pull milled lip groove
      if (info.style === 'j_pull') {
        const gy = isUp ? y0 + gap + 0.012 : y1 - gap - 0.026;
        this.addBox({ group: grp, color: color.map(v => v * 0.62), rough: 0.55 }, x0 + th - 0.002, gy, z0 + gap + 0.01, x0 + th + 0.006, gy + 0.014, z1 - gap - 0.01);
      }

      // Shaker 3D relief rails
      if (info.style === 'shaker' || info.style === 'vitrine') {
        const rm = 0.042, rx = x0 + th, rf = x0 + th + 0.004;
        const cRail = color.map(v => Math.min(1, v * 1.03));
        this.addBox({ group: grp, color: cRail, rough }, rx, y0 + gap, z0 + gap, rf, y0 + gap + rm, z1 - gap);
        this.addBox({ group: grp, color: cRail, rough }, rx, y1 - gap - rm, z0 + gap, rf, y1 - gap, z1 - gap);
        this.addBox({ group: grp, color: cRail, rough }, rx, y0 + gap + rm, z0 + gap, rf, y1 - gap - rm, z0 + gap + rm);
        this.addBox({ group: grp, color: cRail, rough }, rx, y0 + gap + rm, z1 - gap - rm, rf, y1 - gap - rm, z1 - gap);
      }

      // 3D Bar handles (skip on j_pull unless user picked brass/chrome explicitly)
      if (handleInfo.type === 'bar' && info.style !== 'j_pull') {
        const hc = handleInfo.rgb, hm = handleInfo.metal, hr = handleInfo.rough;
        const hx = x0 + th + 0.022;
        if (kind === 'drawer' || kind === 'mezz_upper' || kind === 'upper_lift') {
          const my = kind === 'upper_lift' || kind === 'mezz_upper' ? y0 + 0.048 : (y0 + y1) * 0.5;
          const mz = (z0 + z1) * 0.5, len = Math.min(0.18, (z1 - z0) * 0.42);
          this.addCylinder({ group: grp, color: hc, metal: hm, rough: hr }, hx, my, mz, 0.006, 0.006, len, 8, 'z');
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, my - 0.004, mz - len * 0.38, hx, my + 0.004, mz - len * 0.38 + 0.008);
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, my - 0.004, mz + len * 0.38 - 0.008, hx, my + 0.004, mz + len * 0.38);
        } else if (kind === 'lower_left' || kind === 'lower_right') {
          const hz = kind === 'lower_left' ? z0 + 0.052 : z1 - 0.052;
          this.addCylinder({ group: grp, color: hc, metal: hm, rough: hr }, hx, y1 - 0.125, hz, 0.006, 0.006, 0.15, 8, 'y');
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, y1 - 0.18, hz - 0.004, hx, y1 - 0.17, hz + 0.004);
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, y1 - 0.08, hz - 0.004, hx, y1 - 0.07, hz + 0.004);
        } else if (kind === 'upper_left' || kind === 'upper_right') {
          const hz = kind === 'upper_left' ? z0 + 0.052 : z1 - 0.052;
          this.addCylinder({ group: grp, color: hc, metal: hm, rough: hr }, hx, y0 + 0.115, hz, 0.006, 0.006, 0.14, 8, 'y');
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, y0 + 0.06, hz - 0.004, hx, y0 + 0.07, hz + 0.004);
          this.addBox({ group: grp, color: hc, metal: hm, rough: hr }, x0 + th, y0 + 0.16, hz - 0.004, hx, y0 + 0.17, hz + 0.004);
        }
      }
      this.curAnim = prevAnim;
    }

    // Run geometry in local rotated space around (cx, 0, cz)
    withLocal(cx, cz, angRad, fn) {
      const cos = Math.cos(angRad), sin = Math.sin(angRad);
      const prev = this.curTransform;
      const tf = (lx, ly, lz) => [cx + lx * cos - lz * sin, ly, cz + lx * sin + lz * cos];
      tf.norm = (nx, ny, nz) => [nx * cos - nz * sin, ny, nx * sin + nz * cos];
      this.curTransform = tf;
      fn();
      this.curTransform = prev;
    }

    // 7 distinct 3D Sofa Models (local: back at +x, faces -x, centered at (0,0,0))
    addSofa(cx, cz, rotDeg, modelId, sofaRGB, cushRGB, fabricInfo, showDecor) {
      const grp = 'Sofa';
      const tex = fabricInfo ? fabricInfo.tex : 'fabric';
      const rgh = fabricInfo ? fabricInfo.rough : 0.90;
      const darker = sofaRGB.map(v => v * 0.84);
      const lighter = sofaRGB.map(v => Math.min(1, v * 1.12));
      const wood = [0.56, 0.39, 0.24];
      const ang = (rotDeg || 0) * Math.PI / 180;
      const hw = modelId === 'bench' ? 0.30 : (modelId === 'corner_l' ? 0.62 : 0.42);
      const hl = 0.88;
      const hxR = Math.abs(Math.cos(ang)) * hw + Math.abs(Math.sin(ang)) * hl;
      const hzR = Math.abs(Math.sin(ang)) * hw + Math.abs(Math.cos(ang)) * hl;
      this.addHit('sofa', 'move', 'Диван (перетащить)', cx - hxR, 0, cz - hzR, cx + hxR, 0.90, cz + hzR);

      this.withLocal(cx, cz, ang, () => {
        if (modelId === 'bench') {
          this.addShadow(-0.34, -0.82, 0.34, 0.82, 0.56, true);
          [[-0.22, -0.70], [0.22, -0.70], [-0.22, 0.70], [0.22, 0.70], [0.0, 0.0]].forEach(([lx, lz]) => {
            this.addCylinder({ group: grp, color: [0.11, 0.11, 0.13], metal: 0.5, rough: 0.35 }, lx, 0.16, lz, 0.018, 0.011, 0.32, 8, 'y');
          });
          this.addBox({ group: grp, color: darker, rough: 0.65 }, -0.25, 0.32, -0.76, 0.25, 0.36, 0.76);
          // Tufted thin seat cushions
          [-0.50, 0, 0.50].forEach(sz => {
            this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.26, 0.36, sz - 0.245, 0.24, 0.45, sz + 0.245);
          });
          // Slim slanted backrest + thin metal posts
          [-0.60, 0, 0.60].forEach(bz => this.addCylinder({ group: grp, color: [0.11, 0.11, 0.13], metal: 0.6, rough: 0.3 }, 0.23, 0.52, bz, 0.012, 0.012, 0.34, 8, 'y'));
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, 0.17, 0.58, -0.76, 0.27, 0.82, 0.76);
          this.addBox({ group: grp, color: cushRGB, rough: rgh, tex }, 0.08, 0.45, -0.56, 0.16, 0.68, -0.28);
          this.addBox({ group: grp, color: cushRGB, rough: rgh, tex }, 0.08, 0.45, 0.28, 0.16, 0.68, 0.56);
        } else if (modelId === 'corner_l') {
          this.addShadow(-0.84, -0.88, 0.42, 0.88, 0.65);
          [[-0.30, -0.74], [0.30, -0.74], [-0.30, 0.74], [0.30, 0.74], [-0.76, 0.74], [-0.76, 0.22]].forEach(([lx, lz]) => {
            this.addCylinder({ group: grp, color: [0.10, 0.10, 0.12], metal: 0.6, rough: 0.34 }, lx, 0.05, lz, 0.02, 0.014, 0.10, 8, 'y');
          });
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.34, 0.10, -0.80, 0.36, 0.30, 0.80);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.84, 0.10, 0.20, -0.34, 0.30, 0.80); // chaise L-wing!
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.36, 0.30, -0.72, 0.22, 0.44, -0.02);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.36, 0.30, 0.00, 0.22, 0.44, 0.72);
          this.addBox({ group: grp, color: lighter, rough: rgh, tex }, -0.85, 0.30, 0.21, -0.36, 0.44, 0.73);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, 0.20, 0.30, -0.80, 0.37, 0.86, 0.80);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.34, 0.30, -0.81, 0.36, 0.60, -0.73);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.84, 0.30, 0.73, 0.36, 0.62, 0.81);
          [-0.48, 0.0, 0.46].forEach((cz2, i) => {
            this.addBox({ group: grp, color: i === 1 ? cushRGB : lighter, rough: rgh, tex }, 0.11, 0.44, cz2 - 0.18, 0.21, 0.76, cz2 + 0.18);
          });
          this.addBox({ group: grp, color: cushRGB, rough: rgh, tex }, -0.58, 0.44, 0.56, -0.30, 0.66, 0.71);
        } else if (modelId === 'chester') {
          this.addShadow(-0.44, -0.88, 0.42, 0.88, 0.68);
          [[-0.30, -0.74], [0.28, -0.74], [-0.30, 0.74], [0.28, 0.74]].forEach(([lx, lz]) => {
            this.addCylinder({ group: grp, color: [0.24, 0.16, 0.10], rough: 0.45 }, lx, 0.055, lz, 0.026, 0.016, 0.11, 10, 'y');
          });
          this.addBox({ group: grp, color: darker, rough: rgh, tex }, -0.35, 0.11, -0.80, 0.35, 0.30, 0.80);
          // Deep seat cushions
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.37, 0.30, -0.68, 0.21, 0.45, -0.01);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.37, 0.30, 0.01, 0.21, 0.45, 0.68);
          // High tufted backrest + top roll cylinder!
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, 0.19, 0.30, -0.80, 0.37, 0.78, 0.80);
          this.addCylinder({ group: grp, color: lighter, rough: rgh, tex }, 0.28, 0.80, 0, 0.095, 0.095, 1.62, 12, 'z');
          // Rolled barrel armrests
          [-0.76, 0.76].forEach(az => {
            this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.36, 0.30, az - 0.065, 0.35, 0.62, az + 0.065);
            this.addCylinder({ group: grp, color: lighter, rough: rgh, tex }, -0.01, 0.66, az, 0.09, 0.09, 0.72, 12, 'x');
          });
          // Diamond button tufts
          const m = this.addMesh({ group: grp, color: darker, rough: 0.7 });
          for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) {
            const ty = 0.54 + r * 0.16, tz = -0.56 + c * 0.22;
            this.appendBoxTo(m, 0.175, ty - 0.014, tz - 0.014, 0.195, ty + 0.014, tz + 0.014);
          }
          this.addBox({ group: grp, color: cushRGB, rough: rgh, tex }, 0.06, 0.45, -0.50, 0.17, 0.70, -0.22);
          this.addBox({ group: grp, color: cushRGB, rough: rgh, tex }, 0.06, 0.45, 0.22, 0.17, 0.70, 0.50);
        } else if (modelId === 'boucle_curve') {
          this.addShadow(-0.42, -0.84, 0.40, 0.84, 0.60, true);
          // Hidden recessed plinth
          this.addBox({ group: grp, color: darker, rough: 0.7 }, -0.26, 0, -0.72, 0.30, 0.06, 0.72);
          // Plump rounded capsule body
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.34, 0.06, -0.56, 0.32, 0.42, 0.56);
          this.addCylinder({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.01, 0.24, -0.56, 0.33, 0.33, 0.36, 18, 'y');
          this.addCylinder({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.01, 0.24, 0.56, 0.33, 0.33, 0.36, 18, 'y');
          // Wraparound curved backrest
          this.addBox({ group: grp, color: lighter, rough: rgh, tex }, 0.14, 0.40, -0.54, 0.35, 0.80, 0.54);
          this.addCylinder({ group: grp, color: lighter, rough: rgh, tex }, 0.11, 0.60, -0.52, 0.22, 0.24, 0.40, 14, 'y');
          this.addCylinder({ group: grp, color: lighter, rough: rgh, tex }, 0.11, 0.60, 0.52, 0.22, 0.24, 0.40, 14, 'y');
          this.addCylinder({ group: grp, color: sofaRGB, rough: rgh, tex }, 0.245, 0.80, 0, 0.105, 0.105, 1.08, 12, 'z');
          this.addSphere({ group: grp, color: cushRGB, rough: 0.96, tex: 'boucle' }, 0.02, 0.54, -0.30, 0.11, 0.13, 0.14, 10, 12);
          this.addSphere({ group: grp, color: cushRGB, rough: 0.96, tex: 'boucle' }, 0.02, 0.54, 0.30, 0.11, 0.13, 0.14, 10, 12);
        } else if (modelId === 'loft_low') {
          this.addShadow(-0.46, -0.90, 0.42, 0.90, 0.68);
          this.addBox({ group: grp, color: [0.09, 0.09, 0.11], rough: 0.55 }, -0.32, 0, -0.78, 0.34, 0.07, 0.78);
          this.addBox({ group: grp, color: darker, rough: rgh, tex }, -0.38, 0.07, -0.84, 0.36, 0.25, 0.84);
          // Deep chunky floor-hugging cushions
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.40, 0.25, -0.68, 0.22, 0.40, -0.01);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.40, 0.25, 0.01, 0.22, 0.40, 0.68);
          // Wide blocky arms & low lounge back
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.39, 0.25, -0.85, 0.37, 0.54, -0.68);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.39, 0.25, 0.68, 0.37, 0.54, 0.85);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, 0.16, 0.25, -0.84, 0.37, 0.70, 0.84);
          // Loose oversized back pillows
          this.addBox({ group: grp, color: lighter, rough: rgh, tex }, 0.04, 0.40, -0.62, 0.19, 0.78, -0.04);
          this.addBox({ group: grp, color: lighter, rough: rgh, tex }, 0.04, 0.40, 0.04, 0.19, 0.78, 0.62);
          this.addBox({ group: grp, color: cushRGB, rough: rgh, tex }, -0.06, 0.40, 0.26, 0.05, 0.64, 0.56);
        } else if (modelId === 'scandi_wood') {
          this.addShadow(-0.40, -0.84, 0.38, 0.84, 0.58, true);
          // Exposed oak tapered legs + open side rail arms!
          [[-0.28, -0.74], [0.28, -0.74], [-0.28, 0.74], [0.28, 0.74]].forEach(([lx, lz]) => {
            this.addCylinder({ group: grp, color: wood, rough: 0.48, tex: 'oak_warm' }, lx, 0.10, lz, 0.022, 0.014, 0.20, 8, 'y');
          });
          this.addBox({ group: grp, color: wood, rough: 0.48, tex: 'oak_warm' }, -0.32, 0.20, -0.78, 0.32, 0.26, 0.78);
          [-0.76, 0.76].forEach(az => {
            this.addBox({ group: grp, color: wood, rough: 0.48, tex: 'oak_warm' }, -0.30, 0.26, az - 0.025, -0.24, 0.58, az + 0.025);
            this.addBox({ group: grp, color: wood, rough: 0.48, tex: 'oak_warm' }, 0.24, 0.26, az - 0.025, 0.30, 0.62, az + 0.025);
            this.addBox({ group: grp, color: wood, rough: 0.46, tex: 'oak_warm' }, -0.32, 0.58, az - 0.036, 0.32, 0.62, az + 0.036);
          });
          // Crisp floating seat & back pillows
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.33, 0.26, -0.70, 0.24, 0.42, -0.01);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.33, 0.26, 0.01, 0.24, 0.42, 0.70);
          this.addBox({ group: grp, color: lighter, rough: rgh, tex }, 0.14, 0.42, -0.70, 0.30, 0.84, -0.01);
          this.addBox({ group: grp, color: lighter, rough: rgh, tex }, 0.14, 0.42, 0.01, 0.30, 0.84, 0.70);
          this.addBox({ group: grp, color: cushRGB, rough: rgh, tex }, 0.04, 0.42, -0.46, 0.14, 0.68, -0.18);
          this.addBox({ group: grp, color: cushRGB, rough: rgh, tex }, 0.04, 0.42, 0.18, 0.14, 0.68, 0.46);
        } else if (modelId === 'modular_island') {
          // Showroom puffy deep modular island sofa + matching ottoman!
          this.addShadow(-0.56, -0.96, 0.46, 0.96, 0.70);
          this.addBox({ group: grp, color: [0.09, 0.09, 0.11], rough: 0.55 }, -0.36, 0, -0.86, 0.38, 0.06, 0.86);
          [-0.58, 0, 0.58].forEach(sz => {
            this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.44, 0.06, sz - 0.295, 0.39, 0.32, sz + 0.295);
            this.addBox({ group: grp, color: lighter, rough: rgh, tex }, -0.45, 0.32, sz - 0.285, 0.24, 0.46, sz + 0.285);
            this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, 0.18, 0.32, sz - 0.285, 0.40, 0.78, sz + 0.285);
          });
          // Detached plush corner pouf
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.86, 0.06, 0.30, -0.46, 0.32, 0.88);
          this.addBox({ group: grp, color: lighter, rough: rgh, tex }, -0.87, 0.32, 0.31, -0.47, 0.44, 0.87);
          this.addBox({ group: grp, color: cushRGB, rough: rgh, tex }, -0.02, 0.46, -0.54, 0.14, 0.72, -0.22);
          this.addBox({ group: grp, color: cushRGB, rough: rgh, tex }, -0.02, 0.46, 0.24, 0.14, 0.72, 0.54);
        } else if (modelId === 'daybed') {
          // Airy minimalist lounge daybed with bolster cushions!
          this.addShadow(-0.36, -0.88, 0.36, 0.88, 0.52, true);
          [[-0.24, -0.74], [0.24, -0.74], [-0.24, 0.74], [0.24, 0.74]].forEach(([lx, lz]) => {
            this.addCylinder({ group: grp, color: wood, rough: 0.46, tex: 'oak_warm' }, lx, 0.13, lz, 0.020, 0.013, 0.26, 8, 'y');
          });
          this.addBox({ group: grp, color: wood, rough: 0.48, tex: 'oak_warm' }, -0.31, 0.26, -0.82, 0.31, 0.31, 0.82);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.32, 0.31, -0.80, 0.32, 0.45, 0.80);
          // Cylindrical bolsters on both ends + low rear rail cushion
          this.addCylinder({ group: grp, color: cushRGB, rough: rgh, tex }, 0, 0.53, -0.68, 0.095, 0.095, 0.58, 12, 'x');
          this.addCylinder({ group: grp, color: cushRGB, rough: rgh, tex }, 0, 0.53, 0.68, 0.095, 0.095, 0.58, 12, 'x');
          this.addBox({ group: grp, color: lighter, rough: rgh, tex }, 0.16, 0.45, -0.56, 0.31, 0.70, 0.56);
        } else {
          // 'straight' — faithful sample kitchen sofa
          this.addShadow(-0.43, -0.83, 0.37, 0.87, 0.66);
          [[-0.31, -0.77], [0.28, -0.77], [-0.31, 0.77], [0.28, 0.77]].forEach(([lx, lz]) => {
            this.addCylinder({ group: grp, color: [0.09, 0.09, 0.10], metal: 0.65, rough: 0.34 }, lx, 0.055, lz, 0.018, 0.012, 0.11, 10, 'y');
          });
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.35, 0.11, -0.81, 0.35, 0.31, 0.81);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.37, 0.31, -0.75, 0.21, 0.44, -0.01);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.37, 0.31, 0.00, 0.21, 0.44, 0.75);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, 0.18, 0.31, -0.81, 0.36, 0.87, 0.81);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.35, 0.31, -0.82, 0.35, 0.60, -0.74);
          this.addBox({ group: grp, color: sofaRGB, rough: rgh, tex }, -0.35, 0.31, 0.74, 0.35, 0.60, 0.82);
          for (let i = 0; i < 6; i++) {
            const sz0 = -0.73 + i * 0.246;
            this.addBox({ group: grp, color: lighter, rough: rgh, tex }, 0.155, 0.44, sz0 + 0.008, 0.188, 0.855, sz0 + 0.238);
          }
          [-0.49, 0.0, 0.49].forEach((cz2, idx) => {
            const col = idx === 1 ? cushRGB : lighter;
            const tilt = idx === 0 ? -0.08 : (idx === 2 ? 0.08 : 0);
            const pm = this.addMesh({ group: grp, color: col, rough: 0.99, tex });
            const px0 = 0.098, px1 = 0.178, py0 = 0.445, py1 = 0.73, pw = 0.165, lean = 0.032;
            const pts = [
              [px0, py0, cz2 - pw], [px1, py0, cz2 - pw], [px1, py0, cz2 + pw], [px0, py0, cz2 + pw],
              [px0 + lean, py1, cz2 - pw + 0.015 + tilt * 0.04], [px1 + lean * 0.5, py1, cz2 - pw + 0.015 + tilt * 0.04],
              [px1 + lean * 0.5, py1, cz2 + pw - 0.015 + tilt * 0.04], [px0 + lean, py1, cz2 + pw - 0.015 + tilt * 0.04]
            ];
            [[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4],[7,6,5,4],[0,1,2,3]].forEach(q => this.pushQuad(pm, pts[q[0]], pts[q[1]], pts[q[2]], pts[q[3]]));
          });
          if (showDecor) {
            this.addBox({ group: grp, color: cushRGB, rough: 0.96, tex: 'fabric' }, -0.30, 0.595, 0.71, 0.0, 0.625, 0.84);
            this.addBox({ group: grp, color: cushRGB, rough: 0.96, tex: 'fabric' }, -0.30, 0.34, 0.82, 0.0, 0.62, 0.845);
          }
        }
      });
    }

    // 4 distinct 3D Chair Models
    addChair(hitId, cx, cz, rotDeg, modelId, seatRGB, legRGB, legMetal = 0.65) {
      const grp = 'Chairs';
      const ang = (rotDeg || 0) * Math.PI / 180;
      this.addHit(hitId, 'move', 'Стул (перетащить)', cx - 0.24, 0, cz - 0.24, cx + 0.24, 0.84, cz + 0.24);
      this.addShadow(cx - 0.25, cz - 0.25, cx + 0.25, cz + 0.25, 0.54, true);
      this.withLocal(cx, cz, ang, () => {
        [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([lx, lz]) => {
          this.addCylinder({ group: grp, color: legRGB, metal: legMetal, rough: 0.30 }, lx, 0.225, lz, 0.014, 0.009, 0.45, 8, 'y');
          this.addCylinder({ group: grp, color: [0.1, 0.1, 0.12], rough: 0.7 }, lx, 0.008, lz, 0.010, 0.010, 0.016, 6, 'y');
        });
        this.addBox({ group: grp, color: legRGB, rough: 0.35 }, -0.17, 0.414, -0.17, 0.17, 0.436, 0.17);
        if (modelId === 'scandi_arc') {
          this.addCylinder({ group: grp, color: seatRGB, rough: 0.88, tex: 'fabric' }, 0, 0.456, 0, 0.22, 0.21, 0.052, 16, 'y');
          this.addBox({ group: grp, color: seatRGB, rough: 0.90, tex: 'fabric' }, -0.21, 0.54, -0.20, -0.16, 0.78, 0.20);
          this.addBox({ group: grp, color: seatRGB, rough: 0.90, tex: 'fabric' }, -0.18, 0.62, -0.22, 0.06, 0.74, -0.17);
          this.addBox({ group: grp, color: seatRGB, rough: 0.90, tex: 'fabric' }, -0.18, 0.62, 0.17, 0.06, 0.74, 0.22);
        } else if (modelId === 'armchair') {
          this.addBox({ group: grp, color: seatRGB, rough: 0.90, tex: 'fabric' }, -0.22, 0.43, -0.23, 0.22, 0.49, 0.23);
          this.addBox({ group: grp, color: seatRGB, rough: 0.90, tex: 'fabric' }, -0.23, 0.48, -0.23, -0.15, 0.85, 0.23);
          this.addBox({ group: grp, color: seatRGB, rough: 0.90, tex: 'fabric' }, -0.20, 0.49, -0.24, 0.16, 0.66, -0.18);
          this.addBox({ group: grp, color: seatRGB, rough: 0.90, tex: 'fabric' }, -0.20, 0.49, 0.18, 0.16, 0.66, 0.24);
        } else if (modelId === 'minimal_slim') {
          this.addBox({ group: grp, color: seatRGB, rough: 0.70 }, -0.19, 0.44, -0.19, 0.19, 0.47, 0.19);
          [-0.14, 0.14].forEach(bz => this.addCylinder({ group: grp, color: legRGB, metal: legMetal, rough: 0.3 }, -0.18, 0.63, bz, 0.008, 0.008, 0.36, 6, 'y'));
          this.addBox({ group: grp, color: seatRGB, rough: 0.72 }, -0.20, 0.72, -0.19, -0.15, 0.82, 0.19);
        } else {
          this.addBox({ group: grp, color: seatRGB, rough: 0.88, tex: 'fabric' }, -0.215, 0.43, -0.21, 0.215, 0.482, 0.21);
          this.addBox({ group: grp, color: seatRGB, rough: 0.90, tex: 'fabric' }, -0.210, 0.47, -0.205, -0.166, 0.84, 0.205);
        }
      });
    }

    addPlant(cx, y, cz, sc = 1, potCol = [0.14, 0.14, 0.16]) {
      const grp = 'Curtains_Decor';
      this.addCylinder({ group: grp, color: potCol, rough: 0.55 }, cx, y + 0.055 * sc, cz, 0.056 * sc, 0.042 * sc, 0.11 * sc, 12, 'y');
      this.addCylinder({ group: grp, color: [0.22, 0.16, 0.11], rough: 0.95 }, cx, y + 0.106 * sc, cz, 0.049 * sc, 0.049 * sc, 0.01 * sc, 10, 'y');
      [[0,0.14,0,0.048,0.062,0.044],[-0.042,0.115,0.022,0.042,0.048,0.036],[0.045,0.12,-0.022,0.044,0.048,0.038],[0.012,0.115,0.048,0.038,0.042,0.036],[-0.024,0.13,-0.042,0.038,0.044,0.036],[0.03,0.15,0.02,0.032,0.048,0.03]].forEach(([ox,oy,oz,rx,ry,rz], i) => {
        const g = i % 2 === 0 ? [0.20, 0.35, 0.22] : [0.26, 0.42, 0.27];
        this.addSphere({ group: grp, color: g, rough: 0.72 }, cx + ox * sc, y + oy * sc, cz + oz * sc, rx * sc, ry * sc, rz * sc, 6, 8);
      });
    }

    // Miniature dishes helper (stacked plates, bowls, cups) inside opened cabinets/shelves
    addDishes(cx, shelfY, cz, count = 3) {
      const m = this.addMesh({ group: 'Curtains_Decor', color: [0.96, 0.96, 0.95], rough: 0.26 });
      for (let i = 0; i < count; i++) {
        this.appendBoxTo(m, cx - 0.08, shelfY + 0.01 + i * 0.019, cz - 0.08, cx + 0.08, shelfY + 0.023 + i * 0.019, cz + 0.08);
      }
      this.addCylinder({ group: 'Curtains_Decor', color: [0.94, 0.94, 0.93], rough: 0.28 }, cx, shelfY + 0.048, cz + 0.14, 0.036, 0.032, 0.075, 10, 'y');
    }
  }

  function buildScene(cfg, opts = {}) {
    const CAT = window.KITCHEN_CATALOG;
    const isOld = !!opts.oldMode;
    const lightMode = opts.lighting || 'evening';
    const isDay = lightMode === 'day';
    const isBright = lightMode === 'bright';
    const isCozy = lightMode === 'cozy';
    const showDecor = opts.decor !== false;
    const room = opts.room || DEFAULT_ROOM;
    const roomType = isOld ? 'kitchen' : (opts.roomType || 'kitchen');
    const clayMode = !!opts.clayMode;
    const W = room.W, H = room.H, L = room.L;
    const layout = opts.layout || CAT.cloneDefaultLayout();
    const items = layout.items || CAT.cloneDefaultLayout().items;
    const isMirror = !isOld && layout.kitchenSide === 'right';
    const moduleOrder = isOld ? 'classic' : (layout.moduleOrder || 'classic');
    const keepFlags = opts.keepFlags || { fridge: true, table: true, tv: true };

    const sb = new Builder(W);
    const hex = h => CAT.hexToRGB(h);
    const upperRGB = isOld ? [0.89, 0.79, 0.75] : hex(cfg.upperHex || '#f5f5f3');
    const lowerRGB = isOld ? [0.76, 0.62, 0.50] : hex(cfg.lowerHex || '#1f2125');
    const mezzRGB  = isOld ? [0.89, 0.79, 0.75] : hex(cfg.mezzHex || cfg.upperHex || '#f5f5f3');
    const wpObj    = CAT.WALLPAPERS[cfg.wallpaper] || CAT.WALLPAPERS.paint;
    const useCustomWall = !isOld && cfg.wallpaper === 'custom' && !!opts.hasCustomWall;
    const wallTex  = isOld ? 'old_wallpaper' : (useCustomWall ? 'custom_wall' : wpObj.tex);
    const wallScale = isOld ? 1.4 : (useCustomWall ? 0.65 : wpObj.scale);
    const wallRGB  = isOld ? [1, 1, 1] : ((useCustomWall || wpObj.id !== 'paint') ? [1, 1, 1] : hex(cfg.wallHex || '#f1f0ec'));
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
    const style    = isOld ? 'shaker' : (cfg.facadeStyle || 'flat');
    const upperLayout = isOld ? 'standard' : (cfg.upperLayout || 'full_mezz');
    const baseLayout  = isOld ? 'under' : (cfg.stove || 'under');
    const isTower     = baseLayout === 'tower' || baseLayout === 'dual_towers';
    const isDualTower = baseLayout === 'dual_towers';
    const isCargo     = baseLayout === 'cargo_drawers';
    const isPeninsula = baseLayout === 'peninsula';
    const tvZone      = isOld ? 'old_fridge' : (cfg.tvZone || 'empty');
    const isLShape    = tvZone === 'lshape' || baseLayout === 'l_corner';
    const dwId        = isOld ? 'none' : (cfg.dishwasher || 'none');
    const dwObj       = CAT.DISHWASHERS[dwId] || CAT.DISHWASHERS.none;
    const lum = c => c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114;
    const bbRGB       = isOld ? [0.92, 0.92, 0.90] : (lum(lowerRGB) < 0.32 ? [0.11, 0.11, 0.13] : trimRGB);

    const doorInfo = {
      style, upperRGB, lowerRGB, mezzRGB,
      upperRough: style === 'flat' || style === 'j_pull' ? 0.36 : 0.42,
      lowerRough: style === 'flat' || style === 'j_pull' ? 0.40 : 0.44,
      woodLower: !isOld && (cfg.lowerHex || '').toLowerCase() === '#5b3f2b',
      customFacade: !isOld && !!opts.hasCustomFacade && !!cfg.useCustomFacade
    };

    // ------------------- A0. ISOMETRIC 5-ROOM APARTMENT DOLLHOUSE (CLAY -> LIT COLOR!) -------------------
    if (roomType === 'dollhouse') {
      const AW = 7.4, AL = 5.4, AH = 2.05, WT = 0.14;
      const cPlaster = [0.94, 0.94, 0.93];
      const cWallCut = [0.86, 0.86, 0.84];
      const cFurnA   = [0.89, 0.89, 0.87];
      const cFurnB   = [0.78, 0.78, 0.76];
      const cAccent  = [0.72, 0.72, 0.70];
      const pick = (mat, clayCol, extra = {}) => clayMode
        ? { ...extra, color: clayCol, rough: 0.88, metal: 0, emissive: [0, 0, 0] }
        : { ...extra, ...mat };

      // Architectural base plinth
      sb.addBox(pick({ color: [0.22, 0.22, 0.24], rough: 0.7 }, [0.76, 0.76, 0.74]), -0.18, -0.26, -0.18, AW + 0.18, 0, AL + 0.18);
      // Floors per room zone
      sb.addPlaneY(pick({ tex: floor.tex, color: [1, 1, 1], rough: floor.rough, uvScale: 0.8 }, [0.91, 0.91, 0.90]), 0, 0, 3.6, AL, 0.005, true);
      sb.addPlaneY(pick({ tex: floor.tex, color: [0.95, 0.93, 0.90], rough: floor.rough, uvScale: 0.8 }, [0.89, 0.89, 0.87]), 3.6, 2.3, AW, AL, 0.005, true);
      sb.addPlaneY(pick({ tex: 'oak_warm', color: [1, 1, 1], rough: 0.55, uvScale: 0.9 }, [0.90, 0.90, 0.88]), 3.0, 0, 4.7, 2.35, 0.005, true);
      sb.addPlaneY(pick({ tex: 'porcelain_grey', color: [1, 1, 1], rough: 0.32, uvScale: 1.0 }, [0.87, 0.87, 0.85]), 4.7, 0, AW, 2.35, 0.005, true);

      // Exterior back (Z=0) & left (X=0) & right (X=AW) cutaway walls + low front sill
      const wMat = pick({ color: wallRGB, rough: 0.86 }, cPlaster);
      const cutMat = pick({ color: [0.16, 0.16, 0.18], rough: 0.7 }, cWallCut);
      sb.addBox(wMat, -WT, 0, -WT, AW + WT, AH, 0);
      sb.addBox(cutMat, -WT, AH, -WT, AW + WT, AH + 0.025, 0.01);
      sb.addBox(wMat, -WT, 0, 0, 0, AH, AL);
      sb.addBox(cutMat, -WT, AH, 0, 0.01, AH + 0.025, AL);
      sb.addBox(wMat, AW, 0, 0, AW + WT, AH * 0.72, AL);
      // Low front border reveal
      sb.addBox(wMat, -WT, 0, AL, AW + WT, 0.22, AL + WT);
      // Interior clean cutaway partitions with open doorways
      sb.addBox(wMat, 0, 0, 2.28, 1.45, AH * 0.82, 2.40);
      sb.addBox(wMat, 2.45, 0, 2.28, 3.05, AH * 0.82, 2.40);
      sb.addBox(wMat, 3.00, 0, 0, 3.12, AH * 0.86, 1.45);
      sb.addBox(wMat, 4.65, 0, 0, 4.77, AH * 0.86, 1.65);
      sb.addBox(wMat, 5.55, 0, 2.28, AW, AH * 0.78, 2.40);
      // Recessed warm strip accent along back wall (visible only in lit color mode!)
      if (!clayMode) {
        sb.addBox({ color: [1, 0.90, 0.70], emissive: [0.95, 0.76, 0.45], rough: 0.2 }, 0.2, AH - 0.14, 0.02, AW - 0.2, AH - 0.09, 0.06);
      }

      // 1) MASTER BEDROOM (X 0.1..2.9, Z 0.1..2.2)
      const bedCol = hex(cfg.sofaHex || '#2b2e36');
      const cushCol = hex(cfg.cushionHex || '#eae6de');
      sb.addBox(pick({ tex: 'oak_warm', color: [1, 1, 1], rough: 0.55 }, cFurnB), 0.55, 0.02, 0.04, 2.55, 1.38, 0.11);
      sb.addBox(pick({ color: bedCol, rough: 0.88, tex: 'fabric' }, cFurnA), 0.72, 0.06, 0.12, 2.38, 0.34, 1.98);
      sb.addBox(pick({ color: [0.96, 0.96, 0.95], rough: 0.88, tex: 'fabric' }, cPlaster), 0.76, 0.34, 0.18, 2.34, 0.54, 1.92);
      sb.addBox(pick({ color: cushCol, rough: 0.92, tex: 'fabric' }, cFurnB), 0.75, 0.36, 1.12, 2.35, 0.57, 1.94);
      [1.16, 1.94].forEach(px => sb.addBox(pick({ color: [0.98, 0.98, 0.97], rough: 0.9 }, cPlaster), px - 0.28, 0.54, 0.22, px + 0.28, 0.70, 0.58));
      [0.36, 2.74].forEach(nx => {
        sb.addBox(pick({ color: lowerRGB, rough: 0.45 }, cFurnB), nx - 0.22, 0.12, 0.16, nx + 0.22, 0.46, 0.56);
        sb.addCylinder(pick({ color: [1, 0.94, 0.80], emissive: [0.95, 0.78, 0.48], rough: 0.25 }, cPlaster), nx, 0.58, 0.36, 0.09, 0.09, 0.16, 10, 'y');
      });

      // 2) HALLWAY GALLERY (X 3.15..4.60, Z 0.1..2.3)
      sb.addBox(pick({ color: [0.12, 0.12, 0.14], rough: 0.4 }, cFurnB), 3.45, 0.78, 0.03, 4.30, 1.56, 0.08);
      sb.addBox(pick({ tex: 'art_0', color: [1, 1, 1], rough: 0.6, fitUV: true, faces: '+z' }, cFurnA), 3.49, 0.82, 0.08, 4.26, 1.52, 0.09);

      // 3) SPA BATHROOM (X 4.8..7.3, Z 0.1..2.2)
      sb.addBox(pick({ color: [0.96, 0.96, 0.96], rough: 0.18 }, cPlaster), 5.05, 0.01, 0.20, 6.45, 0.56, 0.92);
      sb.addBox(pick({ color: [0.76, 0.90, 0.96], opacity: clayMode ? 1 : 0.75, rough: 0.1 }, cFurnB), 5.15, 0.46, 0.30, 6.35, 0.57, 0.82);
      sb.addBox(pick({ tex: 'travertine', color: [1, 1, 1], rough: 0.3 }, cFurnA), 6.55, 0.36, 0.45, 7.28, 0.82, 1.75);
      sb.addCylinder(pick({ color: [0.97, 0.97, 0.96], rough: 0.18 }, cPlaster), 6.92, 0.87, 1.10, 0.22, 0.18, 0.10, 16, 'y');
      if (!clayMode) sb.addBox({ color: [1, 0.95, 0.84], emissive: [0.95, 0.86, 0.66], rough: 0.2 }, 7.26, 1.05, 0.55, 7.31, 1.72, 1.65);
      sb.addBox(pick({ color: [0.84, 0.92, 0.98], opacity: clayMode ? 1 : 0.26, rough: 0.08, noDepthWrite: !clayMode }, cAccent), 5.10, 0.01, 1.38, 6.00, 1.80, 1.43);

      // 4) LIVING ROOM (X 0.2..3.5, Z 2.5..5.2)
      sb.addBox(pick({ color: [0.90, 0.87, 0.82], rough: 0.96, tex: 'fabric' }, cFurnA), 0.75, 0.012, 2.95, 3.10, 0.025, 4.75);
      // Curved / L-shaped sofa
      sb.addBox(pick({ color: bedCol, rough: 0.9, tex: 'boucle' }, cFurnB), 0.78, 0.05, 3.45, 1.62, 0.44, 4.95);
      sb.addBox(pick({ color: bedCol, rough: 0.9, tex: 'boucle' }, cFurnB), 0.78, 0.05, 4.25, 2.65, 0.44, 4.98);
      sb.addBox(pick({ color: bedCol, rough: 0.9, tex: 'boucle' }, cFurnA), 0.68, 0.05, 3.42, 0.94, 0.82, 4.98);
      sb.addBox(pick({ color: bedCol, rough: 0.9, tex: 'boucle' }, cFurnA), 0.68, 0.05, 4.78, 2.66, 0.82, 5.04);
      // Round marble coffee table
      sb.addCylinder(pick({ tex: counter.tex, color: [1, 1, 1], rough: 0.24 }, cPlaster), 2.02, 0.36, 3.92, 0.46, 0.46, 0.04, 22, 'y');
      sb.addCylinder(pick({ color: [0.14, 0.14, 0.16], rough: 0.4 }, cAccent), 2.02, 0.18, 3.92, 0.12, 0.18, 0.34, 14, 'y');
      // Wood slats + TV console on left wall
      sb.addBox(pick({ tex: 'wp_slats_wood', color: [1, 1, 1], rough: 0.55, uvScale: 1.2 }, cFurnB), 0.02, 0.08, 2.65, 0.08, AH - 0.15, 3.95);
      sb.addBox(pick({ color: lowerRGB, rough: 0.44 }, cFurnB), 0.04, 0.20, 2.60, 0.46, 0.52, 4.10);
      sb.addBox(pick({ color: [0.09, 0.09, 0.11], rough: 0.2 }, cAccent), 0.08, 0.78, 2.85, 0.12, 1.48, 3.85);
      // Lush indoor plant
      if (!clayMode) sb.addPlant(3.25, 0.01, 2.85, 1.45, [0.16, 0.16, 0.18]);
      else sb.addCylinder({ color: cFurnB, rough: 0.9 }, 3.25, 0.36, 2.85, 0.16, 0.10, 0.72, 10, 'y');

      // 5) KITCHEN & DINING (X 3.8..7.3, Z 2.5..5.2)
      // Back cabinet wall run along right X=6.7..7.3
      sb.addBox(pick({ color: lowerRGB, rough: 0.42 }, cFurnB), 6.72, 0.01, 2.60, 7.36, 0.88, 5.05);
      sb.addBox(pick({ tex: counter.tex, color: [1, 1, 1], rough: 0.22 }, cPlaster), 6.68, 0.88, 2.58, 7.36, 0.92, 5.07);
      sb.addBox(pick({ color: upperRGB, rough: 0.38 }, cFurnA), 6.95, 1.42, 2.60, 7.36, 2.02, 5.05);
      // Sculptural waterfall Calacatta island!
      sb.addBox(pick({ color: lowerRGB, rough: 0.42 }, cFurnB), 5.25, 0.01, 2.95, 6.08, 0.88, 4.72);
      sb.addBox(pick({ tex: 'calacatta', color: [1, 1, 1], rough: 0.22 }, cPlaster), 5.20, 0.88, 2.90, 6.14, 0.93, 4.77);
      // Dining table + 4 chairs near front-center right
      sb.addBox(pick({ tex: 'oak_warm', color: [1, 1, 1], rough: 0.46 }, cPlaster), 3.72, 0.72, 3.25, 4.72, 0.76, 4.65);
      [[3.80, 3.32], [4.64, 3.32], [3.80, 4.58], [4.64, 4.58]].forEach(([lx, lz]) => {
        sb.addCylinder(pick({ color: [0.14, 0.14, 0.16], rough: 0.4 }, cAccent), lx, 0.36, lz, 0.025, 0.025, 0.72, 8, 'y');
      });
      [[3.48, 3.65], [3.48, 4.25], [4.95, 3.65], [4.95, 4.25]].forEach(([cx, cz]) => {
        sb.addBox(pick({ color: cushCol, rough: 0.85 }, cFurnA), cx - 0.18, 0.42, cz - 0.18, cx + 0.18, 0.47, cz + 0.18);
      });
      // Glowing halo pendant above island
      if (!clayMode) {
        sb.addTorus({ color: [0.82, 0.66, 0.36], metal: 0.85, rough: 0.22 }, 5.66, 1.82, 3.84, 0.42, 0.022, 28, 8);
        sb.addTorus({ color: [1, 0.96, 0.86], emissive: [1.0, 0.86, 0.56], rough: 0.2 }, 5.66, 1.80, 3.84, 0.40, 0.014, 28, 6);
      }

      sb.pins = []; sb.dims = [];
      return sb;
    }

    // ------------------- A. ROOM SHELL -------------------
    sb.addPlaneY({ group: 'Room_Shell', tex: floor.tex, color: [1, 1, 1], rough: floor.rough, uvScale: floor.scale }, 0, 0, W, L, 0, true);
    sb.addPlaneY({ group: 'Room_Shell', wallTag: 'ceiling', color: ceilRGB, rough: 0.86 }, 0, 0, W, L, H, false);
    if (!isOld) {
      sb.addBox({ group: 'Room_Shell', wallTag: 'right', color: [0.10, 0.10, 0.12], rough: 0.6 }, W - 0.015, H - 0.018, 0, W, H, L);
      sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: [0.10, 0.10, 0.12], rough: 0.6 }, 0, H - 0.018, 0, W, H, 0.015);
      sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.10, 0.10, 0.12], rough: 0.6 }, 0, H - 0.018, L - 0.015, W, H, L);
    }
    sb.addBox({ group: 'Room_Shell', wallTag: 'left', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale, faces: '+x' }, 0, 0, 0, 0.001, H, L);
    sb.addBox({ group: 'Room_Shell', wallTag: 'right', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale, faces: '-x' }, W - 0.001, 0, 0, W, H, L);
    sb.addBox({ group: 'Room_Shell', wallTag: 'left', color: [0.80, 0.81, 0.83], rough: 0.9, faces: '-x+y-z+z' }, -0.09, 0, -0.09, 0, H, L + 0.09);
    sb.addBox({ group: 'Room_Shell', wallTag: 'right', color: [0.80, 0.81, 0.83], rough: 0.9, faces: '+x+y-z+z' }, W, 0, -0.09, W + 0.09, H, L + 0.09);

    const winX0 = Math.min(0.72, W * 0.25), winX1 = Math.min(1.58, W * 0.56);
    const balX0 = Math.min(1.62, W * 0.57), balX1 = Math.min(2.28, W * 0.80);
    const doorX0 = Math.min(1.72, W * 0.60), doorX1 = Math.min(2.54, W * 0.89);

    sb.addBox({ group: 'Room_Shell', wallTag: 'right', color: bbRGB, rough: 0.48 }, W - 0.016, 0, 0, W, 0.078, L);
    sb.addBox({ group: 'Room_Shell', wallTag: 'left', color: bbRGB, rough: 0.48 }, 0, 0, 0, 0.016, 0.078, L);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: bbRGB, rough: 0.48 }, winX0 - 0.1, 0, 0, balX0, 0.078, 0.016);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: bbRGB, rough: 0.48 }, balX1, 0, 0, W, 0.078, 0.016);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: bbRGB, rough: 0.48 }, 0.60, 0, L - 0.016, doorX0 - 0.04, 0.078, L);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: bbRGB, rough: 0.48 }, doorX1 + 0.04, 0, L - 0.016, W, 0.078, L);

    // Back wall (Z = 0) with deep reveals for Window & Balcony Door
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, 0, 0, -0.18, winX0, H, 0);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, winX0, 0, -0.18, winX1, 0.85, 0);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, winX1, 0, -0.18, balX0, H, 0);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, balX1, 0, -0.18, W, H, 0);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, winX0, 2.18, -0.18, balX1, H, 0);

    sb.addBox({ group: '_Exterior', wallTag: 'back', tex: isDay ? 'sky_day' : 'sky_night', emissive: isDay ? [0.68, 0.74, 0.82] : [0.28, 0.32, 0.44], fitUV: true, faces: '+z' }, winX0 - 0.1, -0.05, -0.28, balX1 + 0.1, 2.32, -0.27);

    // Window frame & glass
    const fCol = [0.96, 0.96, 0.96];
    const winMid = (winX0 + winX1) * 0.5;
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, winX0 - 0.06, 0.838, -0.18, winX1 + 0.03, 0.878, 0.058);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, winX0, 0.85, -0.11, winX0 + 0.05, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, winX1 - 0.05, 0.85, -0.11, winX1, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, winX0, 2.13, -0.11, winX1, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, winMid - 0.02, 0.85, -0.11, winMid + 0.02, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: [0.1, 0.1, 0.12], rough: 0.3, metal: 0.6 }, winMid - 0.008, 1.38, -0.045, winMid + 0.008, 1.46, -0.02);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: isDay ? [0.85, 0.94, 1] : [0.55, 0.65, 0.82], opacity: 0.18, rough: 0.08, noDepthWrite: true, faces: '+z' }, winX0 + 0.05, 0.87, -0.08, winX1 - 0.05, 2.13, -0.078);

    // Animated Balcony door leaf!
    sb.setAnim({ key: 'balcony_door', type: 'rotY', pivot: [balX1, 0, -0.05], angle: 0.95 });
    sb.addHit('balcony_door', 'open', 'Балконная дверь', balX0, 0.02, -0.12, balX1, 2.18, 0.04);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, balX0, 0.02, -0.11, balX0 + 0.06, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, balX1 - 0.06, 0.02, -0.11, balX1, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, balX0, 2.12, -0.11, balX1, 2.18, -0.05);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: fCol, rough: 0.32 }, balX0, 0.02, -0.11, balX1, 0.78, -0.06);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: [0.09, 0.09, 0.10], rough: 0.3, metal: 0.6 }, balX0 + 0.055, 1.01, -0.04, balX0 + 0.075, 1.11, 0.005);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: isDay ? [0.85, 0.94, 1] : [0.55, 0.65, 0.82], opacity: 0.18, rough: 0.08, noDepthWrite: true, faces: '+z' }, balX0 + 0.06, 0.78, -0.08, balX1 - 0.06, 2.12, -0.078);
    sb.setAnim(null);

    // Radiator under window
    const radCol = isOld ? [0.92, 0.90, 0.86] : (lum(lowerRGB) < 0.3 ? [0.15, 0.16, 0.18] : [0.94, 0.94, 0.94]);
    sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: radCol, rough: 0.36, metal: 0.35 }, winX0 + 0.08, 0.17, 0.03, winX1 - 0.10, 0.70, 0.068);
    const fins = Math.max(6, Math.floor((winX1 - winX0 - 0.18) / 0.061));
    for (let i = 0; i < fins; i++) {
      const rx = winX0 + 0.095 + i * 0.061;
      sb.addBox({ group: 'Room_Shell', wallTag: 'back', color: radCol, rough: 0.30, metal: 0.48 }, rx, 0.16, 0.065, rx + 0.042, 0.71, 0.105);
    }
    sb.addCylinder({ group: 'Room_Shell', wallTag: 'back', color: [0.72, 0.74, 0.77], metal: 0.88, rough: 0.22 }, winX0 + 0.04, 0.40, 0.06, 0.011, 0.011, 0.80, 8, 'y');

    // Curtains
    if (isOld) {
      sb.addBox({ group: 'Curtains_Decor', wallTag: 'back', color: [0.58, 0.36, 0.20], rough: 0.6 }, 0.60, 2.40, 0.16, W - 0.04, 2.44, 0.20);
      sb.addCurtain({ group: 'Curtains_Decor', wallTag: 'back', color: [0.56, 0.68, 0.46], opacity: 0.74, rough: 0.88, noDepthWrite: true }, 0.62, W - 0.05, 0.01, 2.42, 0.18, 0.042, 12);
    } else {
      const drapeRGB = hex(cfg.curtainHex || '#222428');
      sb.addBox({ group: 'Curtains_Decor', wallTag: 'back', color: [0.09, 0.09, 0.10], rough: 0.35, metal: 0.5 }, 0.60, H - 0.05, 0.14, W - 0.04, H, 0.22);
      sb.addCurtain({ group: 'Curtains_Decor', wallTag: 'back', color: drapeRGB, rough: 0.88, tex: 'fabric' }, 0.62, 0.90, 0.01, H - 0.04, 0.19, 0.040, 4);
      sb.addCurtain({ group: 'Curtains_Decor', wallTag: 'back', color: drapeRGB, rough: 0.88, tex: 'fabric' }, balX1 - 0.02, W - 0.05, 0.01, H - 0.04, 0.19, 0.044, 4);
      sb.addCurtain({ group: 'Curtains_Decor', wallTag: 'back', color: [0.97, 0.97, 0.96], rough: 0.86, opacity: 0.38, noDepthWrite: true }, 0.86, balX1 + 0.02, 0.01, H - 0.04, 0.15, 0.025, 10);
    }

    // Front wall + Doorway + Hallway + Animated interior door
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, 0, 0, L, doorX0, H, L + 0.10);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, doorX1, 0, L, W, H, L + 0.10);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', tex: wallTex, color: wallRGB, rough: 0.88, uvScale: wallScale }, doorX0, 2.08, L, doorX1, H, L + 0.10);
    if (!isOld) {
      sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.10, 0.10, 0.12], rough: 0.35 }, doorX0 - 0.16, 0.98, L - 0.014, doorX0 - 0.09, 1.06, L);
    }
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: trimRGB, rough: 0.40 }, doorX0 - 0.07, 0, L - 0.02, doorX0, 2.15, L + 0.02);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: trimRGB, rough: 0.40 }, doorX1, 0, L - 0.02, doorX1 + 0.07, 2.15, L + 0.02);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: trimRGB, rough: 0.40 }, doorX0 - 0.07, 2.08, L - 0.02, doorX1 + 0.07, 2.15, L + 0.02);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.54, 0.57, 0.62], rough: 0.88, faces: '-z' }, doorX0 - 0.35, 0, L + 1.15, doorX1 + 0.35, H, L + 1.17);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.66, 0.68, 0.72], rough: 0.86, faces: '-x' }, doorX1 + 0.33, 0, L + 0.10, doorX1 + 0.35, H, L + 1.15);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.66, 0.68, 0.72], rough: 0.86, faces: '+x' }, doorX0 - 0.35, 0, L + 0.10, doorX0 - 0.33, H, L + 1.15);
    sb.addPlaneY({ group: 'Room_Shell', wallTag: 'front', tex: floor.tex, color: [0.92, 0.92, 0.92], rough: 0.6, uvScale: floor.scale }, doorX0 - 0.35, L, doorX1 + 0.35, L + 1.17, 0, true);
    sb.addBox({ group: 'Room_Shell', wallTag: 'front', color: [0.94, 0.94, 0.95], rough: 0.4 }, doorX0 + 0.25, 0, L + 1.12, doorX1 + 0.04, 2.02, L + 1.15);

    {
      const hx = doorX1 - 0.01, hz = L - 0.02, len = 0.80, th = 0.04;
      sb.setAnim({ key: 'entry_door', type: 'rotY', pivot: [hx, 0, hz], angle: 1.10 });
      sb.addHit('entry_door', 'open', 'Входная дверь', hx - 0.35, 0, hz - 0.82, hx + 0.06, 2.08, hz + 0.04);
      const angle = 72 * Math.PI / 180;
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
      sb.setAnim(null);
    }

    // Reusable 14-fixture pendant helper (used by ALL 5 room types!)
    const drawPendant = (px, pz, pendId) => {
      const emit = isDay ? [0.20, 0.20, 0.18] : (isCozy ? [1.0, 0.78, 0.48] : (isBright ? [1.0, 0.98, 0.95] : [1.0, 0.88, 0.68]));
      sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.10], rough: 0.35, metal: 0.6 }, px, H - 0.02, pz, 0.08, 0.08, 0.04, 14, 'y');
      if (pendId === 'old_green') {
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.4, 0.4, 0.4], rough: 0.5 }, px, H - 0.32, pz, 0.008, 0.008, 0.62, 8, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.68, 0.84, 0.65], emissive: [0.22, 0.34, 0.20], rough: 0.25, opacity: 0.85 }, px, 1.92, pz, 0.06, 0.28, 0.12, 18, 'y');
        sb.addSphere({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.97, 0.9], emissive: [0.95, 0.9, 0.72] }, px, 1.88, pz, 0.055, 0.055, 0.055, 8, 10);
      } else if (pendId === 'ring_black' || pendId === 'ring_brass') {
        const rCol = pendId === 'ring_brass' ? [0.76, 0.60, 0.32] : [0.09, 0.09, 0.11];
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: rCol, rough: 0.4 }, px - 0.25, H - 0.36, pz - 0.25, 0.004, 0.004, 0.70, 6, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: rCol, rough: 0.4 }, px + 0.25, H - 0.36, pz + 0.25, 0.004, 0.004, 0.70, 6, 'y');
        sb.addTorus({ group: 'Lighting', wallTag: 'ceiling', color: rCol, rough: 0.24, metal: pendId === 'ring_brass' ? 0.88 : 0.6 }, px, 1.88, pz, 0.34, 0.018, 32, 10);
        sb.addTorus({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px, 1.862, pz, 0.34, 0.011, 32, 8);
      } else if (pendId === 'double_rings') {
        const rCol = [0.14, 0.15, 0.17];
        [[-0.32, -0.10], [0.32, 0.10], [0, -0.22], [0, 0.22]].forEach(([dx, dz]) => {
          sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: rCol, rough: 0.4 }, px + dx, H - 0.35, pz + dz, 0.004, 0.004, 0.72, 6, 'y');
        });
        sb.addTorus({ group: 'Lighting', wallTag: 'ceiling', color: rCol, rough: 0.26, metal: 0.7 }, px, 1.98, pz, 0.38, 0.017, 32, 10, 0.10, -0.06);
        sb.addTorus({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px, 1.964, pz, 0.38, 0.010, 32, 8, 0.10, -0.06);
        sb.addTorus({ group: 'Lighting', wallTag: 'ceiling', color: [0.76, 0.60, 0.32], rough: 0.24, metal: 0.88 }, px, 1.80, pz, 0.25, 0.016, 28, 10, -0.14, 0.10);
        sb.addTorus({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px, 1.785, pz, 0.25, 0.010, 28, 8, -0.14, 0.10);
      } else if (pendId === 'globes') {
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.10], rough: 0.3, metal: 0.7 }, px, H - 0.32, pz, 0.009, 0.009, 0.64, 8, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.10], rough: 0.3, metal: 0.7 }, px, 1.94, pz, 0.009, 0.009, 0.78, 8, 'z');
        [-0.37, 0, 0.37].forEach(dz => sb.addSphere({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.97, 0.92], emissive: emit, rough: 0.15 }, px, 1.90, pz + dz, 0.092, 0.092, 0.092, 10, 14));
      } else if (pendId === 'molecule') {
        const brass = [0.78, 0.62, 0.34];
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: brass, metal: 0.88, rough: 0.22 }, px, H - 0.30, pz, 0.010, 0.010, 0.60, 8, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: brass, metal: 0.88, rough: 0.22 }, px, 1.98, pz, 0.008, 0.008, 0.88, 8, 'z');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: brass, metal: 0.88, rough: 0.22 }, px, 1.92, pz, 0.008, 0.008, 0.68, 8, 'x');
        [[0, 0, -0.44], [0, 0, 0.44], [-0.34, -0.06, 0], [0.34, -0.06, 0], [-0.18, 0.08, -0.22], [0.18, 0.08, 0.22]].forEach(([dx, dy, dz]) => {
          sb.addSphere({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.97, 0.92], emissive: emit, rough: 0.14 }, px + dx, 1.96 + dy, pz + dz, 0.072, 0.072, 0.072, 8, 12);
        });
      } else if (pendId === 'linear') {
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.1, 0.1, 0.12], rough: 0.4 }, px, H - 0.34, pz - 0.36, 0.004, 0.004, 0.68, 6, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.1, 0.1, 0.12], rough: 0.4 }, px, H - 0.34, pz + 0.36, 0.004, 0.004, 0.68, 6, 'y');
        sb.addBox({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.11], rough: 0.35, metal: 0.6 }, px - 0.025, 1.88, pz - 0.50, px + 0.025, 1.92, pz + 0.50);
        sb.addBox({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px - 0.018, 1.872, pz - 0.48, px + 0.018, 1.882, pz + 0.48);
      } else if (pendId === 'domes_brass') {
        [-0.28, 0.28].forEach(dz => {
          sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.10], rough: 0.4 }, px, H - 0.36, pz + dz, 0.004, 0.004, 0.72, 6, 'y');
          sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.11, 0.11, 0.13], rough: 0.32, metal: 0.45 }, px, 1.92, pz + dz, 0.032, 0.19, 0.16, 18, 'y');
          sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.85, 0.68, 0.36], emissive: emit.map(v => v * 0.45), rough: 0.26, metal: 0.8 }, px, 1.842, pz + dz, 0.175, 0.185, 0.012, 18, 'y');
        });
      } else if (pendId === 'wave_led') {
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.14, 0.15, 0.17], rough: 0.4 }, px, H - 0.34, pz - 0.34, 0.004, 0.004, 0.68, 6, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.14, 0.15, 0.17], rough: 0.4 }, px, H - 0.34, pz + 0.34, 0.004, 0.004, 0.68, 6, 'y');
        for (let i = 0; i < 14; i++) {
          const z0 = pz - 0.56 + i * 0.08, y0 = 1.92 + Math.sin(i * 0.65) * 0.075;
          sb.addBox({ group: 'Lighting', wallTag: 'ceiling', color: [0.14, 0.15, 0.17], rough: 0.3, metal: 0.65 }, px - 0.022, y0, z0, px + 0.022, y0 + 0.026, z0 + 0.088);
          sb.addBox({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px - 0.016, y0 - 0.008, z0, px + 0.016, y0 + 0.002, z0 + 0.088);
        }
      } else if (pendId === 'track_system') {
        sb.addBox({ group: 'Lighting', wallTag: 'ceiling', color: [0.08, 0.08, 0.10], rough: 0.35, metal: 0.6 }, px - 0.03, H - 0.045, pz - 0.95, px + 0.03, H - 0.002, pz + 0.95);
        [-0.70, -0.24, 0.24, 0.70].forEach((dz, i) => {
          sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.10, 0.10, 0.12], rough: 0.30, metal: 0.65 }, px + (i % 2 === 0 ? -0.05 : 0.05), H - 0.11, pz + dz, 0.028, 0.030, 0.11, 12, 'y');
          sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px + (i % 2 === 0 ? -0.05 : 0.05), H - 0.166, pz + dz, 0.022, 0.022, 0.008, 12, 'y');
        });
      } else if (pendId === 'rattan') {
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.12, 0.11, 0.10], rough: 0.5 }, px, H - 0.32, pz, 0.006, 0.006, 0.64, 6, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', tex: 'rattan', color: [1, 1, 1], rough: 0.78, doubleSided: true }, px, 1.94, pz, 0.24, 0.32, 0.22, 22, 'y');
        sb.addSphere({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.94, 0.82], emissive: emit, rough: 0.2 }, px, 1.90, pz, 0.068, 0.068, 0.068, 8, 10);
      } else if (pendId === 'ceiling_flush') {
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.14, 0.14, 0.16], rough: 0.4 }, px, H - 0.045, pz, 0.26, 0.26, 0.055, 24, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.97, 0.92], emissive: emit, rough: 0.2 }, px, H - 0.074, pz, 0.23, 0.23, 0.012, 24, 'y');
      } else if (pendId === 'crystal_cascade') {
        // Luxury cascading crystal drops spiral!
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.82, 0.68, 0.38], metal: 0.88, rough: 0.2 }, px, H - 0.03, pz, 0.28, 0.28, 0.03, 24, 'y');
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2, rad = 0.10 + (i % 3) * 0.075;
          const dy = 1.76 + (i % 4) * 0.11;
          const cx2 = px + Math.cos(a) * rad, cz2 = pz + Math.sin(a) * rad;
          sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.85, 0.72, 0.42], metal: 0.9, rough: 0.2 }, cx2, (H + dy) * 0.5, cz2, 0.002, 0.002, H - dy, 4, 'y');
          sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.95, 0.98, 1.0], emissive: emit.map(v => v * 0.85), opacity: 0.82, rough: 0.08 }, cx2, dy, cz2, 0.018, 0.028, 0.13, 8, 'y');
        }
      } else if (pendId === 'arch_led') {
        // Floating brushed-brass LED halo arc!
        const brass = [0.80, 0.65, 0.36];
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: brass, metal: 0.86, rough: 0.24 }, px, H - 0.34, pz - 0.42, 0.004, 0.004, 0.68, 6, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: brass, metal: 0.86, rough: 0.24 }, px, H - 0.34, pz + 0.42, 0.004, 0.004, 0.68, 6, 'y');
        sb.addTorus({ group: 'Lighting', wallTag: 'ceiling', color: brass, metal: 0.86, rough: 0.22 }, px, 1.94, pz, 0.42, 0.016, 30, 10, Math.PI * 0.5, 0);
        sb.addTorus({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px, 1.92, pz, 0.40, 0.010, 30, 8, Math.PI * 0.5, 0);
      } else {
        [-0.30, 0, 0.30].forEach((dz, i) => {
          const y = i === 1 ? 1.84 : 1.94;
          sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [0.09, 0.09, 0.1], rough: 0.4 }, px, (H + y) * 0.5, pz + dz, 0.004, 0.004, H - y, 6, 'y');
          sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: i === 1 ? [0.11, 0.11, 0.13] : [0.95, 0.95, 0.94], rough: 0.30 }, px, y + 0.06, pz + dz, 0.036, 0.115, 0.12, 16, 'y');
          sb.addSphere({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: emit, rough: 0.2 }, px, y, pz + dz, 0.045, 0.04, 0.045, 8, 10);
        });
      }
    };

    // ------------------- NON-KITCHEN 3D ROOMS (Living, Bedroom, Bathroom, Hallway!) -------------------
    if (roomType !== 'kitchen') {
      const sofaRGB = hex(cfg.sofaHex || '#25272c');
      const cushRGB = hex(cfg.cushionHex || '#efefef');
      const sofaModel = cfg.sofaModel || 'straight';
      const sofaFabric = CAT.SOFA_FABRICS[cfg.sofaFabric] || CAT.SOFA_FABRICS.velour;
      const pendId = cfg.pendant || 'ring_black';

      if (roomType === 'living') {
        // Cozy area rug
        sb.addBox({ group: 'Room_Decor', color: cushRGB.map(v => v * 0.92), rough: 0.96, tex: 'fabric' }, W * 0.22, 0.003, L * 0.22, W * 0.82, 0.014, L * 0.78);
        // Any of the 9 sofa models!
        sb.addSofa(W - 0.72, L * 0.48, 0, sofaModel, sofaRGB, cushRGB, sofaFabric, showDecor);
        // Designer Coffee Table (Calacatta / oak)
        sb.addShadow(W * 0.38, L * 0.38, W * 0.62, L * 0.62, 0.56, true);
        sb.addCylinder({ group: 'Coffee_Table', tex: counter.tex, color: [1, 1, 1], rough: 0.24 }, W * 0.48, 0.38, L * 0.48, 0.44, 0.44, 0.036, 24, 'y');
        sb.addCylinder({ group: 'Coffee_Table', color: [0.12, 0.12, 0.14], metal: 0.6, rough: 0.32 }, W * 0.48, 0.19, L * 0.48, 0.08, 0.14, 0.36, 16, 'y');
        // Media console + wide TV on left wall!
        sb.addBox({ group: 'TV_Console', color: lowerRGB, rough: 0.44 }, 0.02, 0.26, L * 0.24, 0.46, 0.60, L * 0.74);
        sb.addBox({ group: 'TV_Console', tex: counter.tex, color: [1, 1, 1], rough: 0.26 }, 0.02, 0.60, L * 0.23, 0.48, 0.635, L * 0.75);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'left', color: [0.09, 0.09, 0.11], rough: 0.24 }, 0.04, 0.92, L * 0.30, 0.08, 1.72, L * 0.68);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'left', tex: 'tv_screen', color: [1, 1, 1], rough: 0.10, fitUV: true, faces: '+x' }, 0.08, 0.95, L * 0.315, 0.085, 1.69, L * 0.665);
        // Vertical 3D slats behind TV
        sb.addBox({ group: 'Wall_Slats', wallTag: 'left', tex: 'wp_slats_wood', color: [1, 1, 1], rough: 0.55, uvScale: 1.4 }, 0.002, 0.08, L * 0.18, 0.032, H - 0.02, L * 0.80);
        // Tall bookshelf & floor lamp & plant
        sb.addBox({ group: 'Bookshelf', color: lowerRGB, rough: 0.48 }, 0.02, 0, 0.24, 0.40, 2.18, 0.86);
        [0.45, 0.90, 1.35, 1.80].forEach(sy => sb.addBox({ group: 'Bookshelf', tex: 'oak_warm', color: [1, 1, 1], rough: 0.5 }, 0.04, sy, 0.26, 0.39, sy + 0.025, 0.84));
        sb.addCylinder({ group: 'Floor_Lamp', color: [0.12, 0.12, 0.14], metal: 0.7, rough: 0.3 }, W - 0.42, 0.85, L - 0.60, 0.016, 0.016, 1.65, 10, 'y');
        sb.addSphere({ group: 'Floor_Lamp', color: [1, 0.95, 0.82], emissive: [0.95, 0.82, 0.58], rough: 0.2 }, W - 0.42, 1.68, L - 0.60, 0.14, 0.14, 0.14, 10, 12);
        sb.addPlant(W - 0.42, 0, 0.52, 1.5, [0.16, 0.16, 0.18]);
        sb.pins = [{ pos: [W - 0.72, 1.0, L * 0.48], text: 'Диван', cls: 'pin-new' }, { pos: [0.35, 1.35, L * 0.49], text: 'ТВ-зона + рейки', cls: 'pin-new' }];
      } else if (roomType === 'bedroom') {
        // Rug + King-size upholstered bed!
        sb.addBox({ group: 'Room_Decor', color: cushRGB.map(v => v * 0.92), rough: 0.96, tex: 'fabric' }, W * 0.16, 0.003, L * 0.18, W * 0.88, 0.014, L * 0.72);
        const bx = W * 0.52, bz = L * 0.40;
        sb.addShadow(bx - 1.0, bz - 1.08, bx + 1.0, bz + 1.08, 0.58, true);
        // Bed frame & tall headboard
        sb.addBox({ group: 'Bed', color: sofaRGB, rough: 0.88, tex: sofaFabric.tex }, bx - 0.90, 0.08, bz - 1.04, bx + 0.90, 0.36, bz + 0.98);
        sb.addBox({ group: 'Bed', color: sofaRGB, rough: 0.90, tex: sofaFabric.tex }, bx - 0.98, 0.08, bz - 1.08, bx + 0.98, 1.18, bz - 0.94);
        // Crisp mattress + blanket throw + pillows
        sb.addBox({ group: 'Bed', color: [0.96, 0.96, 0.95], rough: 0.85, tex: 'fabric' }, bx - 0.84, 0.36, bz - 0.92, bx + 0.84, 0.58, bz + 0.92);
        sb.addBox({ group: 'Bed', color: cushRGB, rough: 0.92, tex: 'fabric' }, bx - 0.86, 0.38, bz + 0.18, bx + 0.86, 0.60, bz + 0.94);
        [-0.42, 0.42].forEach(dx => sb.addBox({ group: 'Bed', color: [0.98, 0.98, 0.97], rough: 0.9 }, bx + dx - 0.32, 0.58, bz - 0.84, bx + dx + 0.32, 0.74, bz - 0.42));
        // Nightstands + warm bedside lamps
        [-1.18, 1.18].forEach(dx => {
          sb.addBox({ group: 'Nightstand', color: lowerRGB, rough: 0.46 }, bx + dx - 0.22, 0.18, bz - 0.94, bx + dx + 0.22, 0.50, bz - 0.54);
          sb.addCylinder({ group: 'Nightstand', color: [1, 0.95, 0.82], emissive: [0.9, 0.75, 0.5], rough: 0.3 }, bx + dx, 0.64, bz - 0.74, 0.09, 0.12, 0.18, 12, 'y');
        });
        // Floor-to-ceiling wardrobe with animated swinging doors (`key: 'upper'`)!
        sb.addHit('upper', 'open', 'Шкаф-купе (открыть)', 0, 0.05, 0.30, 0.64, H - 0.06, 2.20);
        sb.addBox({ group: 'Wardrobe', color: [0.92, 0.91, 0.89], rough: 0.6 }, 0, 0.05, 0.30, 0.56, H - 0.06, 0.34);
        sb.addBox({ group: 'Wardrobe', color: [0.92, 0.91, 0.89], rough: 0.6 }, 0, 0.05, 2.16, 0.56, H - 0.06, 2.20);
        sb.addBox({ group: 'Wardrobe', color: [0.90, 0.89, 0.87], rough: 0.6 }, 0, 0.05, 0.30, 0.04, H - 0.06, 2.20);
        [0.6, 1.1, 1.6, 2.0].forEach(sy => sb.addBox({ group: 'Wardrobe', tex: 'oak_warm', color: [1, 1, 1], rough: 0.5 }, 0.04, sy, 0.34, 0.54, sy + 0.025, 2.16));
        sb.addDoorX(doorInfo, 0.56, 0.06, 0.30, H - 0.06, 1.24, 'upper_right', handleInfo, { key: 'upper', type: 'rotY', pivot: [0.57, 0.06, 0.31], angle: 1.35 });
        sb.addDoorX(doorInfo, 0.56, 0.06, 1.24, H - 0.06, 2.20, 'upper_left', handleInfo, { key: 'upper', type: 'rotY', pivot: [0.57, 0.06, 2.19], angle: -1.35 });
        sb.pins = [{ pos: [bx, 0.95, bz], text: 'Кровать', cls: 'pin-new' }, { pos: [0.55, 1.4, 1.25], text: 'Шкаф (открыть)', cls: 'pin-free' }];
      } else if (roomType === 'bathroom') {
        // Freestanding spa bathtub along back wall
        sb.addBox({ group: 'Bathtub', color: [0.96, 0.96, 0.96], rough: 0.16 }, 0.18, 0, 0.18, 1.68, 0.58, 0.86);
        sb.addBox({ group: 'Bathtub', color: [0.80, 0.92, 0.98], rough: 0.08, opacity: 0.72 }, 0.28, 0.44, 0.28, 1.58, 0.59, 0.76);
        // Glass shower screen
        sb.addBox({ group: 'Shower', color: [0.85, 0.93, 0.98], opacity: 0.26, rough: 0.08, noDepthWrite: true }, 0.88, 0, 1.05, 0.91, 2.08, 1.88);
        sb.addBox({ group: 'Shower', color: [0.10, 0.10, 0.12], metal: 0.75, rough: 0.28 }, 0.87, 0, 1.04, 0.92, 2.10, 1.07);
        // Floating vanity with countertop, basin & LED backlit mirror!
        sb.addHit('sink_cab', 'open', 'Тумба (открыть)', 0.02, 0.36, 1.05, 0.56, 0.84, 2.00);
        sb.addBox({ group: 'Vanity', color: lowerRGB, rough: 0.42 }, 0.02, 0.36, 1.05, 0.48, 0.82, 2.00);
        sb.addBox({ group: 'Vanity', tex: counter.tex, color: [1, 1, 1], rough: 0.22 }, 0.02, 0.82, 1.03, 0.52, 0.86, 2.02);
        sb.addCylinder({ group: 'Vanity', color: [0.96, 0.96, 0.95], rough: 0.18 }, 0.28, 0.91, 1.52, 0.22, 0.18, 0.11, 20, 'y');
        sb.addFaucet(0.09, 0.86, 1.52, hex(sink.faucet), sink.fMetal, sink.fRough, 1);
        sb.addDoorX(doorInfo, 0.48, 0.36, 1.05, 0.82, 1.52, 'lower_right', handleInfo, { key: 'sink_cab', type: 'rotY', pivot: [0.49, 0.36, 1.06], angle: 1.35 });
        sb.addDoorX(doorInfo, 0.48, 0.36, 1.52, 0.82, 2.00, 'lower_left', handleInfo, { key: 'sink_cab', type: 'rotY', pivot: [0.49, 0.36, 1.99], angle: -1.35 });
        // Backlit round mirror
        sb.addCylinder({ group: 'Mirror', color: [1, 0.95, 0.82], emissive: [0.95, 0.88, 0.68], rough: 0.2 }, 0.015, 1.48, 1.52, 0.40, 0.40, 0.02, 28, 'x');
        sb.addCylinder({ group: 'Mirror', color: [0.80, 0.86, 0.90], metal: 0.92, rough: 0.08 }, 0.030, 1.48, 1.52, 0.37, 0.37, 0.018, 28, 'x');
        // Wall-hung toilet + heated towel rail
        sb.addBox({ group: 'Toilet', color: [0.96, 0.96, 0.96], rough: 0.18 }, W - 0.56, 0.24, 1.15, W - 0.02, 0.46, 1.54);
        sb.addBox({ group: 'TowelRail', color: [0.10, 0.10, 0.12], metal: 0.78, rough: 0.28 }, W - 0.08, 0.92, 0.30, W - 0.02, 1.82, 0.78);
        sb.pins = [{ pos: [0.90, 0.70, 0.52], text: 'Ванна', cls: 'pin-new' }, { pos: [0.32, 1.48, 1.52], text: 'Зеркало LED', cls: 'pin-keep' }];
      } else if (roomType === 'balcony') {
        const bGlaze = cfg.balconyGlazing || 'sliding';
        const bWard  = cfg.balconyWardrobe || 'tall_closed';
        const bRopes = cfg.balconyRopes || 'liana_5';
        const bSeat  = cfg.balconySeating || 'lounge_set';

        // 1) Wide exterior glazing / panoramic window / open railing along back edge (Z = 0)
        sb.addBox({ group: '_Exterior', wallTag: 'back', tex: isDay ? 'sky_day' : 'sky_night', emissive: isDay ? [0.76, 0.82, 0.90] : [0.30, 0.36, 0.48], fitUV: true, faces: '+z' }, -0.05, -0.05, -0.32, W + 0.05, H + 0.05, -0.30);
        if (bGlaze === 'panoramic') {
          sb.addBox({ group: 'Balcony_Glazing', wallTag: 'back', color: [0.80, 0.90, 0.98], opacity: 0.20, rough: 0.06, noDepthWrite: true }, 0.08, 0.06, 0.01, W - 0.08, H - 0.06, 0.025);
          [0.06, W * 0.33, W * 0.66, W - 0.06].forEach(mx => {
            sb.addBox({ group: 'Balcony_Glazing', wallTag: 'back', color: [0.12, 0.13, 0.15], metal: 0.65, rough: 0.30 }, mx - 0.022, 0.02, 0.0, mx + 0.022, H - 0.02, 0.05);
          });
          sb.addBox({ group: 'Balcony_Glazing', wallTag: 'back', color: [0.12, 0.13, 0.15], metal: 0.65, rough: 0.30 }, 0.04, 0.96, 0.0, W - 0.04, 1.00, 0.055);
        } else if (bGlaze === 'open') {
          sb.addBox({ group: 'Balcony_Glazing', wallTag: 'back', color: [0.14, 0.15, 0.17], metal: 0.72, rough: 0.34 }, 0.02, 1.00, 0.01, W - 0.02, 1.045, 0.065);
          for (let i = 0; i <= 10; i++) {
            const rx = 0.06 + (W - 0.12) * (i / 10);
            sb.addBox({ group: 'Balcony_Glazing', wallTag: 'back', color: [0.16, 0.17, 0.19], metal: 0.7, rough: 0.36 }, rx - 0.012, 0.02, 0.02, rx + 0.012, 1.00, 0.05);
          }
          sb.addBox({ group: 'Balcony_Glazing', wallTag: 'back', color: [0.80, 0.90, 0.98], opacity: 0.18, rough: 0.08, noDepthWrite: true }, 0.05, 0.12, 0.03, W - 0.05, 0.98, 0.042);
        } else {
          sb.addBox({ group: 'Balcony_Glazing', wallTag: 'back', color: [0.95, 0.95, 0.96], rough: 0.35 }, 0.02, 0.88, 0.0, W - 0.02, 0.92, 0.18);
          sb.addBox({ group: 'Balcony_Glazing', wallTag: 'back', color: [0.82, 0.91, 0.98], opacity: 0.22, rough: 0.08, noDepthWrite: true }, 0.05, 0.92, 0.02, W - 0.05, H - 0.10, 0.035);
          [0.04, W * 0.28, W * 0.52, W * 0.76, W - 0.04].forEach(mx => {
            sb.addBox({ group: 'Balcony_Glazing', wallTag: 'back', color: [0.94, 0.94, 0.95], rough: 0.34 }, mx - 0.022, 0.90, 0.0, mx + 0.022, H - 0.06, 0.065);
          });
        }

        // 2) Balcony Wardrobe / Bench / Rack (left wall X = 0)
        const wD = Math.min(0.56, W * 0.20), wL = Math.min(L - 0.24, 1.38), wZ0 = 0.14, wZ1 = wZ0 + wL;
        if (bWard === 'tall_closed' || bWard === 'double_wardrobe') {
          sb.addHit('upper', 'open', 'Шкаф на балконе (открыть)', 0, 0.02, wZ0, wD + 0.06, H - 0.08, wZ1);
          sb.addBox({ group: 'Balcony_Wardrobe', color: [0.90, 0.89, 0.86], rough: 0.6 }, 0.01, 0.02, wZ0, 0.04, H - 0.08, wZ1);
          sb.addBox({ group: 'Balcony_Wardrobe', color: lowerRGB, rough: 0.48 }, 0.01, 0.02, wZ0, wD, H - 0.08, wZ0 + 0.03);
          sb.addBox({ group: 'Balcony_Wardrobe', color: lowerRGB, rough: 0.48 }, 0.01, 0.02, wZ1 - 0.03, wD, H - 0.08, wZ1);
          [0.48, 0.94, 1.40, 1.88].forEach(sy => {
            sb.addBox({ group: 'Balcony_Wardrobe', tex: 'oak_warm', color: [1, 1, 1], rough: 0.5 }, 0.04, sy, wZ0 + 0.03, wD - 0.02, sy + 0.025, wZ1 - 0.03);
            sb.addBox({ group: 'Curtains_Decor', color: [0.92, 0.72, 0.46], rough: 0.55 }, 0.16, sy + 0.025, wZ0 + 0.16, 0.40, sy + 0.22, wZ0 + 0.42);
            sb.addCylinder({ group: 'Curtains_Decor', color: [0.80, 0.90, 0.82], rough: 0.35 }, 0.28, sy + 0.12, wZ1 - 0.28, 0.07, 0.07, 0.18, 10, 'y');
          });
          const wZm = (wZ0 + wZ1) * 0.5;
          sb.addDoorX(doorInfo, wD, 0.04, wZ0, H - 0.08, wZm, 'upper_right', handleInfo, { key: 'upper', type: 'rotY', pivot: [wD + 0.01, 0.04, wZ0 + 0.01], angle: 1.32 });
          sb.addDoorX(doorInfo, wD, 0.04, wZm, H - 0.08, wZ1, 'upper_left', handleInfo, { key: 'upper', type: 'rotY', pivot: [wD + 0.01, 0.04, wZ1 - 0.01], angle: -1.32 });
          if (bWard === 'double_wardrobe') {
            // Second tall balcony cabinet on the RIGHT wall (clickable too!)
            const rX0 = W - wD;
            sb.addBox({ group: 'Balcony_Wardrobe', color: [0.90, 0.89, 0.86], rough: 0.6 }, W - 0.04, 0.02, wZ0, W - 0.01, H - 0.08, wZ1);
            sb.addBox({ group: 'Balcony_Wardrobe', color: lowerRGB, rough: 0.48 }, rX0, 0.02, wZ0, W - 0.01, H - 0.08, wZ0 + 0.03);
            sb.addBox({ group: 'Balcony_Wardrobe', color: lowerRGB, rough: 0.48 }, rX0, 0.02, wZ1 - 0.03, W - 0.01, H - 0.08, wZ1);
            [0.60, 1.22, 1.84].forEach(sy => {
              sb.addBox({ group: 'Balcony_Wardrobe', tex: 'oak_warm', color: [1, 1, 1], rough: 0.5 }, rX0 + 0.02, sy, wZ0 + 0.03, W - 0.04, sy + 0.025, wZ1 - 0.03);
            });
            sb.addBox({ group: 'Balcony_Wardrobe', color: upperRGB, rough: 0.42 }, rX0 - 0.018, 0.04, wZ0 + 0.01, rX0, H - 0.08, wZ1 - 0.01);
          }
        } else if (bWard === 'half_bench') {
          sb.addBox({ group: 'Balcony_Wardrobe', color: lowerRGB, rough: 0.46 }, 0.02, 0.02, wZ0, wD + 0.06, 0.46, wZ1);
          sb.addBox({ group: 'Balcony_Wardrobe', color: cushRGB, rough: 0.90, tex: 'fabric' }, 0.04, 0.46, wZ0 + 0.03, wD + 0.05, 0.54, wZ1 - 0.03);
          sb.addBox({ group: 'Balcony_Wardrobe', tex: 'oak_warm', color: [1, 1, 1], rough: 0.52 }, 0.02, 1.18, wZ0 + 0.05, 0.30, 1.22, wZ1 - 0.05);
          sb.addBox({ group: 'Balcony_Wardrobe', tex: 'oak_warm', color: [1, 1, 1], rough: 0.52 }, 0.02, 1.62, wZ0 + 0.05, 0.30, 1.66, wZ1 - 0.05);
        } else if (bWard === 'rack') {
          [[0.06, wZ0 + 0.04], [wD - 0.04, wZ0 + 0.04], [0.06, wZ1 - 0.04], [wD - 0.04, wZ1 - 0.04]].forEach(([px, pz]) => {
            sb.addBox({ group: 'Balcony_Wardrobe', color: [0.14, 0.14, 0.16], metal: 0.72, rough: 0.35 }, px - 0.015, 0, pz - 0.015, px + 0.015, 2.04, pz + 0.015);
          });
          [0.14, 0.62, 1.10, 1.58, 2.00].forEach((sy, idx) => {
            sb.addBox({ group: 'Balcony_Wardrobe', tex: 'oak_warm', color: [1, 1, 1], rough: 0.52 }, 0.04, sy, wZ0 + 0.02, wD - 0.02, sy + 0.028, wZ1 - 0.02);
            if (idx === 1 || idx === 2) sb.addPlant(wD * 0.52, sy + 0.028, wZ0 + 0.36 + (idx * 0.18), 0.92, [0.76, 0.42, 0.28]);
            if (idx === 0) sb.addBox({ group: 'Curtains_Decor', color: [0.90, 0.90, 0.88], rough: 0.4 }, 0.10, sy + 0.028, wZ0 + 0.20, 0.44, sy + 0.36, wZ1 - 0.25);
          });
        }

        // 3) Hanging Laundry Ropes / Liana Ceiling Drying Rack (clickable lower/raise via key: 'mezz'!)
        if (bRopes === 'liana_5' || bRopes === 'double_ropes' || bRopes === 'wall_ropes') {
          const x0 = bWard === 'none' ? 0.18 : 0.74, x1 = bWard === 'double_wardrobe' ? W - 0.74 : W - 0.22;
          const baseY = bRopes === 'liana_5' ? H - 0.22 : H - 0.46;
          sb.addHit('mezz', 'open', 'Верёвки / сушилка (опустить)', x0, baseY - 0.65, 0.22, x1, H - 0.04, 1.24);
          [x0, x1].forEach(bx => {
            sb.addBox({ group: 'Balcony_Ropes', color: [0.95, 0.95, 0.95], rough: 0.32 }, bx - 0.02, H - 0.08, 0.26, bx + 0.02, H - 0.01, 1.18);
          });
          sb.setAnim({ key: 'mezz', type: 'trans', dy: -0.58 });
          const ropeCount = bRopes === 'double_ropes' ? 7 : (bRopes === 'liana_5' ? 5 : 4);
          for (let i = 0; i < ropeCount; i++) {
            const rz = 0.34 + i * (0.80 / Math.max(1, ropeCount - 1));
            sb.addCylinder({ group: 'Balcony_Ropes', color: [0.96, 0.96, 0.96], rough: 0.35 }, (x0 + x1) * 0.5, baseY, rz, 0.006, 0.006, x1 - x0, 8, 'x');
            if (bRopes === 'liana_5' || bRopes === 'double_ropes') {
              sb.addCylinder({ group: 'Balcony_Ropes', color: [0.80, 0.80, 0.82], rough: 0.55 }, x0 + 0.04, (H + baseY) * 0.5, rz, 0.0025, 0.0025, H - baseY, 5, 'y');
              sb.addCylinder({ group: 'Balcony_Ropes', color: [0.80, 0.80, 0.82], rough: 0.55 }, x1 - 0.04, (H + baseY) * 0.5, rz, 0.0025, 0.0025, H - baseY, 5, 'y');
            }
          }
          if (showDecor) {
            sb.addBox({ group: 'Balcony_Ropes', color: [0.95, 0.95, 0.96], rough: 0.92, tex: 'fabric' }, x0 + 0.25, baseY - 0.42, 0.33, x0 + 0.65, baseY + 0.015, 0.36);
            sb.addBox({ group: 'Balcony_Ropes', color: [0.56, 0.72, 0.84], rough: 0.92, tex: 'fabric' }, x0 + 0.82, baseY - 0.36, 0.53, x0 + 1.18, baseY + 0.015, 0.56);
            sb.addBox({ group: 'Balcony_Ropes', color: [0.88, 0.78, 0.66], rough: 0.92, tex: 'fabric' }, x0 + 1.32, baseY - 0.48, 0.73, x0 + 1.72, baseY + 0.015, 0.76);
            [x0 + 0.30, x0 + 0.60, x0 + 0.88, x0 + 1.12].forEach(cx => {
              sb.addBox({ group: 'Balcony_Ropes', color: [0.86, 0.66, 0.36], rough: 0.55 }, cx - 0.01, baseY, 0.32, cx + 0.01, baseY + 0.04, 0.37);
            });
          }
          sb.setAnim(null);
          sb.addBox({ group: 'Balcony_Ropes', color: [0.92, 0.92, 0.92], rough: 0.35 }, W - 0.05, 1.30, 0.42, W - 0.01, 1.56, 0.60);
        } else if (bRopes === 'folding') {
          const rx = W * 0.52, rz = L * 0.56;
          sb.addBox({ group: 'Balcony_Ropes', color: [0.88, 0.90, 0.92], metal: 0.7, rough: 0.3 }, rx - 0.62, 0.92, rz - 0.28, rx + 0.62, 0.94, rz + 0.28);
          for (let i = 0; i < 6; i++) {
            sb.addCylinder({ group: 'Balcony_Ropes', color: [0.94, 0.94, 0.96], rough: 0.3 }, rx, 0.94, rz - 0.24 + i * 0.096, 0.004, 0.004, 1.22, 6, 'x');
          }
          sb.addBox({ group: 'Balcony_Ropes', color: [0.82, 0.84, 0.86], metal: 0.7, rough: 0.3 }, rx - 0.48, 0.0, rz - 0.24, rx - 0.45, 0.94, rz - 0.21);
          sb.addBox({ group: 'Balcony_Ropes', color: [0.82, 0.84, 0.86], metal: 0.7, rough: 0.3 }, rx + 0.45, 0.0, rz + 0.21, rx + 0.48, 0.94, rz + 0.24);
          sb.addBox({ group: 'Balcony_Ropes', color: [0.82, 0.84, 0.86], metal: 0.7, rough: 0.3 }, rx - 0.48, 0.0, rz + 0.21, rx - 0.45, 0.94, rz + 0.24);
          sb.addBox({ group: 'Balcony_Ropes', color: [0.82, 0.84, 0.86], metal: 0.7, rough: 0.3 }, rx + 0.45, 0.0, rz - 0.24, rx + 0.48, 0.94, rz - 0.21);
        }

        // 4) Lounge Seating + Side Table + Plants
        if (bSeat === 'lounge_set') {
          sb.addChair('chair1', W - 0.56, L * 0.62, 145, 'armchair', sofaRGB, [0.52, 0.36, 0.22], 0.15);
          sb.addCylinder({ group: 'Coffee_Table', tex: 'oak_warm', color: [1, 1, 1], rough: 0.46 }, W - 1.18, 0.48, L * 0.54, 0.24, 0.24, 0.03, 18, 'y');
          sb.addCylinder({ group: 'Coffee_Table', color: [0.14, 0.14, 0.16], metal: 0.6, rough: 0.32 }, W - 1.18, 0.24, L * 0.54, 0.025, 0.06, 0.46, 10, 'y');
          sb.addCylinder({ group: 'Curtains_Decor', color: [0.96, 0.95, 0.92], rough: 0.25 }, W - 1.14, 0.53, L * 0.52, 0.038, 0.032, 0.08, 10, 'y');
        } else if (bSeat === 'pouf') {
          sb.addCylinder({ group: 'Sofa', color: sofaRGB, rough: 0.94, tex: 'boucle' }, W - 0.62, 0.22, L * 0.58, 0.30, 0.32, 0.44, 18, 'y');
        }
        sb.addPlant(W - 0.24, 0, 0.24, 1.25, [0.76, 0.42, 0.28]);
        sb.addPlant(W - 0.85, 0.92, 0.10, 0.72, [0.92, 0.92, 0.90]);
        sb.pins = [
          { pos: [0.40, 1.25, 0.82], text: 'Шкаф (открыть)', cls: 'pin-free' },
          { pos: [W * 0.52, H - 0.30, 0.72], text: 'Верёвки (опустить)', cls: 'pin-new' },
          { pos: [W - 0.56, 0.65, L * 0.62], text: 'Зона отдыха', cls: 'pin-keep' }
        ];
      } else if (roomType === 'garage') {
        // Epoxy floor + dark parking bay + yellow safety striping + rubber wheel stop
        sb.addBox({ group: 'Floor', color: [0.56, 0.58, 0.61], rough: 0.52 }, 0.02, 0.002, 0.02, W - 0.02, 0.010, L - 0.02);
        const bx0 = W * 0.17, bx1 = W * 0.83, bz0 = 0.45, bz1 = L - 0.45;
        sb.addBox({ group: 'Floor', color: [0.30, 0.33, 0.37], rough: 0.46, metal: 0.08 }, bx0, 0.010, bz0, bx1, 0.016, bz1);
        sb.addBox({ group: 'Floor', color: [0.93, 0.72, 0.08], rough: 0.45 }, bx0 - 0.05, 0.012, bz0, bx0 + 0.01, 0.019, bz1);
        sb.addBox({ group: 'Floor', color: [0.93, 0.72, 0.08], rough: 0.45 }, bx1 - 0.01, 0.012, bz0, bx1 + 0.05, 0.019, bz1);
        sb.addBox({ group: 'Floor', color: [0.93, 0.72, 0.08], rough: 0.45 }, bx0 - 0.05, 0.012, bz1 - 0.06, bx1 + 0.05, 0.019, bz1);
        // Rubber wheel stop
        sb.addBox({ group: 'Floor', color: [0.12, 0.12, 0.14], rough: 0.85 }, W * 0.5 - 0.75, 0.016, L - 0.88, W * 0.5 + 0.75, 0.095, L - 0.74);
        sb.addBox({ group: 'Floor', color: [0.93, 0.72, 0.08], rough: 0.45 }, W * 0.5 - 0.55, 0.02, L - 0.885, W * 0.5 - 0.25, 0.097, L - 0.735);
        sb.addBox({ group: 'Floor', color: [0.93, 0.72, 0.08], rough: 0.45 }, W * 0.5 + 0.25, 0.02, L - 0.885, W * 0.5 + 0.55, 0.097, L - 0.735);

        // Sectional roll-up gate on back wall (Z = 0) with frosted top window row, steel tracks & motor rail!
        const gateW = Math.min(W - 0.65, 3.05);
        const gx0 = (W - gateW) * 0.5;
        sb.addBox({ group: 'Garage_Gate', wallTag: 'back', color: [0.13, 0.15, 0.18], metal: 0.72, rough: 0.34 }, gx0 - 0.08, 0.0, 0.0, gx0 + gateW + 0.08, 2.34, 0.09);
        for (let i = 0; i < 6; i++) {
          const sy = 0.04 + i * 0.38;
          sb.addBox({ group: 'Garage_Gate', wallTag: 'back', color: [0.22, 0.25, 0.30], metal: 0.52, rough: 0.38 }, gx0, sy, 0.012, gx0 + gateW, sy + 0.35, 0.10);
          sb.addBox({ group: 'Garage_Gate', wallTag: 'back', color: [0.14, 0.16, 0.20], metal: 0.65, rough: 0.35 }, gx0, sy + 0.35, 0.02, gx0 + gateW, sy + 0.365, 0.105);
        }
        // Top frosted window row across the gate
        for (let wi = 0; wi < 4; wi++) {
          const wx0 = gx0 + 0.20 + wi * ((gateW - 0.40) / 4) + 0.04;
          const wx1 = gx0 + 0.20 + (wi + 1) * ((gateW - 0.40) / 4) - 0.04;
          sb.addBox({ group: 'Garage_Gate', wallTag: 'back', color: [0.76, 0.88, 0.96], emissive: [0.42, 0.52, 0.64], opacity: 0.82, rough: 0.14 }, wx0, 1.98, 0.092, wx1, 2.22, 0.112);
        }
        // Vertical side tracks + overhead ceiling opener rail
        [gx0 - 0.04, gx0 + gateW + 0.04].forEach(tx => {
          sb.addBox({ group: 'Garage_Gate', color: [0.72, 0.75, 0.80], metal: 0.82, rough: 0.28 }, tx - 0.025, 0.02, 0.06, tx + 0.025, 2.34, 0.12);
          sb.addBox({ group: 'Garage_Gate', wallTag: 'ceiling', color: [0.72, 0.75, 0.80], metal: 0.82, rough: 0.28 }, tx - 0.025, 2.32, 0.08, tx + 0.025, 2.37, 2.2);
        });
        sb.addBox({ group: 'Garage_Gate', wallTag: 'ceiling', color: [0.16, 0.18, 0.22], metal: 0.6, rough: 0.36 }, W * 0.5 - 0.12, H - 0.28, 2.05, W * 0.5 + 0.12, H - 0.12, 2.35);

        // Detailed multi-part SUV/crossover in parking bay (chassis, bumpers, cabin, glass, mirrors, headlights, taillights, 5-spoke rims!)
        const carX = W * 0.5, carZ = L * 0.52;
        const carW = Math.min(1.80, W - 1.55), carL = Math.min(4.15, L - 1.35);
        sb.addShadow(carX - carW * 0.58, carZ - carL * 0.54, carX + carW * 0.58, carZ + carL * 0.54, 0.62, true);
        // Dark lower sills & bumpers
        sb.addBox({ group: 'Garage_Car', color: [0.10, 0.11, 0.13], rough: 0.62 }, carX - carW * 0.51, 0.22, carZ - carL * 0.51, carX + carW * 0.51, 0.34, carZ + carL * 0.51);
        // Glossy metallic body lower hull
        sb.addBox({ group: 'Garage_Car', color: [0.74, 0.11, 0.11], metal: 0.62, rough: 0.20 }, carX - carW * 0.49, 0.34, carZ - carL * 0.49, carX + carW * 0.49, 0.84, carZ + carL * 0.49);
        // Sculpted hood & trunk steps
        sb.addBox({ group: 'Garage_Car', color: [0.78, 0.12, 0.12], metal: 0.64, rough: 0.18 }, carX - carW * 0.45, 0.84, carZ - carL * 0.46, carX + carW * 0.45, 0.90, carZ - carL * 0.20);
        // Cabin body + tinted glass wrap + roof + silver roof rails
        sb.addBox({ group: 'Garage_Car', color: [0.10, 0.14, 0.20], metal: 0.82, rough: 0.10 }, carX - carW * 0.43, 0.86, carZ - carL * 0.26, carX + carW * 0.43, 1.36, carZ + carL * 0.30);
        sb.addBox({ group: 'Garage_Car', color: [0.74, 0.11, 0.11], metal: 0.62, rough: 0.20 }, carX - carW * 0.44, 1.35, carZ - carL * 0.25, carX + carW * 0.44, 1.42, carZ + carL * 0.28);
        [-1, 1].forEach(s => {
          sb.addBox({ group: 'Garage_Car', color: [0.80, 0.82, 0.86], metal: 0.88, rough: 0.22 }, carX + s * (carW * 0.34) - 0.02, 1.42, carZ - carL * 0.18, carX + s * (carW * 0.34) + 0.02, 1.46, carZ + carL * 0.22);
          // Side mirrors
          sb.addBox({ group: 'Garage_Car', color: [0.74, 0.11, 0.11], metal: 0.6, rough: 0.22 }, carX + s * (carW * 0.50) - 0.06, 0.86, carZ - carL * 0.19, carX + s * (carW * 0.50) + 0.08, 0.95, carZ - carL * 0.09);
          // White LED headlights (facing gate Z = 0) + red LED taillights (facing room rear Z = L)
          sb.addBox({ group: 'Garage_Car', color: [1, 1, 1], emissive: [1, 0.97, 0.84], rough: 0.1 }, carX + s * (carW * 0.34) - 0.14, 0.60, carZ - carL * 0.505, carX + s * (carW * 0.34) + 0.14, 0.70, carZ - carL * 0.485);
          sb.addBox({ group: 'Garage_Car', color: [0.95, 0.12, 0.12], emissive: [0.85, 0.08, 0.08], rough: 0.14 }, carX + s * (carW * 0.34) - 0.15, 0.62, carZ + carL * 0.485, carX + s * (carW * 0.34) + 0.15, 0.72, carZ + carL * 0.505);
        });
        // Front grille + chrome bar + license plate
        sb.addBox({ group: 'Garage_Car', color: [0.09, 0.10, 0.12], metal: 0.4, rough: 0.5 }, carX - carW * 0.26, 0.38, carZ - carL * 0.505, carX + carW * 0.26, 0.60, carZ - carL * 0.49);
        sb.addBox({ group: 'Garage_Car', color: [0.88, 0.90, 0.94], metal: 0.9, rough: 0.16 }, carX - carW * 0.24, 0.52, carZ - carL * 0.51, carX + carW * 0.24, 0.55, carZ - carL * 0.495);
        sb.addBox({ group: 'Garage_Car', color: [0.96, 0.96, 0.96], rough: 0.35 }, carX - 0.18, 0.35, carZ + carL * 0.495, carX + 0.18, 0.44, carZ + carL * 0.515);
        // 4 rubber tires + silver alloy rims
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
          const wx = carX + sx * (carW * 0.48), wz = carZ + sz * (carL * 0.30);
          sb.addCylinder({ group: 'Garage_Car', color: [0.08, 0.08, 0.10], rough: 0.92 }, wx, 0.31, wz, 0.31, 0.31, 0.22, 20, 'x');
          sb.addCylinder({ group: 'Garage_Car', color: [0.82, 0.85, 0.90], metal: 0.88, rough: 0.22 }, wx + sx * 0.02, 0.31, wz, 0.19, 0.19, 0.21, 14, 'x');
        });

        // Open steel shelving rack loaded with storage boxes & spare tires (left wall X = 0)
        [[0.06, 0.50], [0.46, 0.50], [0.06, 2.38], [0.46, 2.38]].forEach(([px, pz]) => {
          sb.addBox({ group: 'Garage_Racks', color: [0.14, 0.16, 0.19], metal: 0.78, rough: 0.32 }, px - 0.022, 0, pz - 0.022, px + 0.022, 2.02, pz + 0.022);
        });
        [0.14, 0.62, 1.12, 1.60, 1.98].forEach((sy, idx) => {
          sb.addBox({ group: 'Garage_Racks', color: [0.34, 0.37, 0.42], metal: 0.55, rough: 0.44 }, 0.05, sy, 0.48, 0.48, sy + 0.032, 2.40);
          if (idx === 0) {
            // 3 spare winter tires on bottom shelf!
            [0.85, 1.42, 1.98].forEach(tz => {
              sb.addCylinder({ group: 'Garage_Racks', color: [0.09, 0.09, 0.11], rough: 0.92 }, 0.27, sy + 0.24, tz, 0.22, 0.22, 0.16, 16, 'z');
            });
          } else if (idx === 1) {
            sb.addBox({ group: 'Curtains_Decor', color: [0.18, 0.38, 0.62], rough: 0.48 }, 0.09, sy + 0.032, 0.62, 0.44, sy + 0.32, 1.18);
            sb.addBox({ group: 'Curtains_Decor', color: [0.76, 0.54, 0.32], rough: 0.85 }, 0.09, sy + 0.032, 1.28, 0.44, sy + 0.36, 1.82);
            sb.addBox({ group: 'Curtains_Decor', color: [0.70, 0.22, 0.18], rough: 0.48 }, 0.09, sy + 0.032, 1.92, 0.42, sy + 0.28, 2.30);
          } else if (idx === 2) {
            sb.addBox({ group: 'Curtains_Decor', color: [0.76, 0.54, 0.32], rough: 0.85 }, 0.10, sy + 0.032, 0.72, 0.43, sy + 0.34, 1.32);
            sb.addBox({ group: 'Curtains_Decor', color: [0.28, 0.31, 0.36], rough: 0.52 }, 0.10, sy + 0.032, 1.48, 0.43, sy + 0.30, 2.15);
          }
        });
        // Red rolling tool chest next to the rack
        sb.addBox({ group: 'Garage_Racks', color: [0.74, 0.12, 0.12], metal: 0.55, rough: 0.34 }, 0.06, 0.08, 2.66, 0.52, 0.92, 3.42);
        for (let di = 0; di < 4; di++) {
          sb.addBox({ group: 'Garage_Racks', color: [0.85, 0.87, 0.90], metal: 0.88, rough: 0.22 }, 0.52, 0.20 + di * 0.18, 2.74, 0.54, 0.24 + di * 0.18, 3.34);
        }

        // Heavy-duty butcher-block workbench + blue vise + tool pegboard (right wall X = W)
        const wb0 = L * 0.24, wb1 = L * 0.72;
        [[W - 0.60, wb0 + 0.06], [W - 0.08, wb0 + 0.06], [W - 0.60, wb1 - 0.06], [W - 0.08, wb1 - 0.06]].forEach(([px, pz]) => {
          sb.addBox({ group: 'Garage_Bench', color: [0.16, 0.18, 0.22], metal: 0.75, rough: 0.34 }, px - 0.025, 0.0, pz - 0.025, px + 0.025, 0.86, pz + 0.025);
        });
        sb.addBox({ group: 'Garage_Bench', color: [0.22, 0.25, 0.30], metal: 0.55, rough: 0.44 }, W - 0.58, 0.22, wb0 + 0.06, W - 0.08, 0.25, wb1 - 0.06);
        sb.addBox({ group: 'Garage_Bench', tex: 'oak_warm', color: [1, 1, 1], rough: 0.54 }, W - 0.65, 0.86, wb0, W - 0.02, 0.915, wb1);
        sb.addBox({ group: 'Garage_Bench', color: [0.12, 0.32, 0.76], metal: 0.65, rough: 0.34 }, W - 0.56, 0.915, wb0 + 0.22, W - 0.38, 1.07, wb0 + 0.40);
        // Pegboard + hanging tools
        sb.addBox({ group: 'Garage_Bench', color: [0.20, 0.23, 0.27], metal: 0.6, rough: 0.42 }, W - 0.055, 0.98, wb0 + 0.06, W - 0.01, 1.82, wb1 - 0.06);
        for (let ti = 0; ti < 7; ti++) {
          const tz = wb0 + 0.26 + ti * ((wb1 - wb0 - 0.52) / 6);
          const th = 0.24 + (ti % 3) * 0.12;
          sb.addBox({ group: 'Garage_Bench', color: [0.80, 0.84, 0.88], metal: 0.9, rough: 0.20 }, W - 0.075, 1.40 - th * 0.5, tz - 0.025, W - 0.055, 1.40 + th * 0.5, tz + 0.025);
        }

        // Twin cool-white suspended LED shop bars (4000K workshop lighting)
        [W * 0.28, W * 0.72].forEach(lx => {
          sb.addBox({ group: 'Lighting', wallTag: 'ceiling', color: [0.95, 0.98, 1.0], emissive: [0.92, 0.97, 1.0], rough: 0.16 }, lx - 0.045, H - 0.10, L * 0.20, lx + 0.045, H - 0.04, L * 0.78);
        });
        sb.pins = [
          { pos: [W * 0.5, 1.45, 0.25], text: 'Секционные ворота', cls: 'pin-keep' },
          { pos: [0.35, 1.35, 1.45], text: 'Стеллаж и шины', cls: 'pin-new' },
          { pos: [W - 0.36, 1.25, L * 0.48], text: 'Верстак + инструмент', cls: 'pin-new' },
          { pos: [carX, 1.45, carZ], text: 'Машиноместо', cls: 'pin-free' }
        ];
      } else {
        // Hallway: floor-to-ceiling wardrobe + bench + mirror + console!
        sb.addHit('upper', 'open', 'Шкаф прихожей (открыть)', 0, 0.05, 0.22, 0.62, H - 0.06, 2.30);
        sb.addBox({ group: 'Wardrobe', color: [0.90, 0.89, 0.87], rough: 0.6 }, 0, 0.05, 0.22, 0.04, H - 0.06, 2.30);
        sb.addBox({ group: 'Wardrobe', color: lowerRGB, rough: 0.48 }, 0, 0.05, 0.22, 0.54, H - 0.06, 0.25);
        sb.addBox({ group: 'Wardrobe', color: lowerRGB, rough: 0.48 }, 0, 0.05, 2.27, 0.54, H - 0.06, 2.30);
        sb.addDoorX(doorInfo, 0.54, 0.06, 0.22, H - 0.06, 1.26, 'upper_right', handleInfo, { key: 'upper', type: 'rotY', pivot: [0.55, 0.06, 0.23], angle: 1.35 });
        sb.addDoorX(doorInfo, 0.54, 0.06, 1.26, H - 0.06, 2.30, 'upper_left', handleInfo, { key: 'upper', type: 'rotY', pivot: [0.55, 0.06, 2.29], angle: -1.35 });
        // Upholstered bench
        sb.addBox({ group: 'Bench', color: sofaRGB, rough: 0.90, tex: sofaFabric.tex }, W - 0.48, 0.34, 0.80, W - 0.04, 0.48, 1.78);
        [0.86, 1.72].forEach(bz => sb.addCylinder({ group: 'Bench', color: [0.11, 0.11, 0.13], metal: 0.6, rough: 0.3 }, W - 0.26, 0.17, bz, 0.018, 0.012, 0.34, 8, 'y'));
        // Tall backlit mirror + slats behind bench
        sb.addBox({ group: 'Hall_Mirror', wallTag: 'right', tex: 'wp_slats_wood', color: [1, 1, 1], rough: 0.55, uvScale: 1.4 }, W - 0.032, 0.08, 0.62, W - 0.002, H - 0.04, 1.98);
        sb.addBox({ group: 'Hall_Mirror', wallTag: 'right', color: [0.82, 0.88, 0.92], metal: 0.92, rough: 0.08 }, W - 0.04, 0.20, 2.08, W - 0.01, 2.05, 2.78);
        sb.addPlant(W - 0.28, 0, 0.34, 1.15, [0.14, 0.14, 0.16]);
        sb.pins = [{ pos: [0.55, 1.35, 1.26], text: 'Шкаф (открыть)', cls: 'pin-free' }, { pos: [W - 0.26, 0.60, 1.30], text: 'Банкетка', cls: 'pin-new' }];
      }

      drawPendant(W * 0.5, L * 0.48, pendId);
      sb.dims = [
        { pos: [0.25, 0.08, L * 0.5], text: `${L.toFixed(2)} м` },
        { pos: [W * 0.5, 0.08, 0.16], text: `${W.toFixed(2)} м` },
        { pos: [W - 0.15, H * 0.5, 0.12], text: `H ${H.toFixed(2)} м` }
      ];
      return sb;
    }

    // ------------------- B. MOVABLE KEPT ITEMS (Bosch Fridge, Table, TV, Plant) -------------------
    const fridgeIt = items.fridge || { x: 2.525, z: 0.74, rot: 0, visible: true };
    if (keepFlags.fridge !== false && fridgeIt.visible !== false) {
      const fx = fridgeIt.x, fz = fridgeIt.z, fRot = (fridgeIt.rot || 0) * Math.PI / 180;
      sb.addHit('fridge', 'open', 'Холодильник Bosch (открыть)', fx - 0.34, 0, fz - 0.34, fx + 0.34, 2.00, fz + 0.34);
      sb.withLocal(fx, fz, fRot, () => {
        sb.addShadow(-0.36, -0.36, 0.34, 0.36, 0.70);
        // Carcass shell (hollow front so shelves gleam inside when doors open!)
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.92, 0.93, 0.94], rough: 0.24 }, -0.27, 0.018, -0.30, 0.305, 1.98, -0.27);
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.92, 0.93, 0.94], rough: 0.24 }, -0.27, 0.018, 0.27, 0.305, 1.98, 0.30);
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.92, 0.93, 0.94], rough: 0.24 }, 0.26, 0.018, -0.30, 0.305, 1.98, 0.30);
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.95, 0.96, 0.97], rough: 0.20 }, -0.30, 1.95, -0.30, 0.305, 1.99, 0.30);
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.90, 0.91, 0.93], rough: 0.35 }, -0.27, 0.76, -0.28, 0.27, 0.80, 0.28);
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.14, 0.14, 0.16], rough: 0.6 }, -0.28, 0, -0.27, 0.28, 0.020, 0.27);

        // Cool lit interior + shelves + groceries + freezer bins!
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.92, 0.96, 1.0], emissive: [0.42, 0.48, 0.56], rough: 0.4, faces: '-x' }, 0.25, 0.82, -0.26, 0.26, 1.94, 0.26);
        [1.06, 1.32, 1.58, 1.80].forEach(sy => {
          sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.80, 0.92, 0.98], opacity: 0.55, rough: 0.12 }, -0.22, sy, -0.26, 0.25, sy + 0.012, 0.26);
        });
        // Groceries: milk carton, orange juice, crisp veggie drawer, apples
        sb.addBox({ group: 'Curtains_Decor', color: [0.95, 0.96, 0.98], rough: 0.4 }, -0.10, 1.072, -0.15, -0.02, 1.28, -0.06);
        sb.addBox({ group: 'Curtains_Decor', color: [0.22, 0.54, 0.88], rough: 0.4 }, -0.102, 1.15, -0.152, -0.018, 1.22, -0.058);
        sb.addBox({ group: 'Curtains_Decor', color: [0.94, 0.62, 0.16], rough: 0.35 }, -0.08, 1.072, 0.08, 0.0, 1.26, 0.16);
        sb.addBox({ group: 'Curtains_Decor', color: [0.85, 0.93, 0.96], opacity: 0.65, rough: 0.25 }, -0.20, 0.81, -0.24, 0.22, 1.00, 0.24);
        sb.addSphere({ group: 'Curtains_Decor', color: [0.84, 0.18, 0.16], rough: 0.3 }, -0.06, 1.37, 0.02, 0.042, 0.04, 0.042, 6, 8);
        sb.addSphere({ group: 'Curtains_Decor', color: [0.42, 0.72, 0.24], rough: 0.35 }, -0.12, 1.37, 0.12, 0.04, 0.038, 0.04, 6, 8);
        // Freezer drawers
        [0.08, 0.32, 0.54].forEach(fy => {
          sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.88, 0.93, 0.97], rough: 0.35 }, -0.24, fy, -0.25, 0.24, fy + 0.19, 0.25);
        });

        // Animated Upper Bosch Door (hinged on back-edge +z side, swings outward!)
        const pivTop = [fx - 0.28 * Math.cos(fRot) - 0.295 * Math.sin(fRot), 0, fz - 0.28 * Math.sin(fRot) + 0.295 * Math.cos(fRot)];
        sb.setAnim({ key: 'fridge_top', type: 'rotY', pivot: pivTop, angle: 1.55 });
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.94, 0.95, 0.96], rough: 0.20 }, -0.312, 0.785, -0.298, -0.27, 1.975, 0.298);
        sb.addBox({ group: 'Kept_Bosch_Fridge', tex: 'bosch_front', color: [1, 1, 1], rough: 0.18, metal: 0.06, fitUV: true, faces: '-x' }, -0.316, 0.788, -0.296, -0.312, 1.972, 0.296);
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.96, 0.96, 0.97], rough: 0.18 }, -0.335, 0.805, -0.26, -0.312, 0.832, 0.26);

        // Animated Lower Freezer Door
        sb.setAnim({ key: 'fridge_bot', type: 'rotY', pivot: pivTop, angle: 1.38 });
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.94, 0.95, 0.96], rough: 0.20 }, -0.312, 0.02, -0.298, -0.27, 0.775, 0.298);
        sb.addBox({ group: 'Kept_Bosch_Fridge', tex: 'bosch_front', color: [1, 1, 1], rough: 0.18, metal: 0.06, fitUV: true, faces: '-x' }, -0.316, 0.022, -0.296, -0.312, 0.772, 0.296);
        sb.addBox({ group: 'Kept_Bosch_Fridge', color: [0.96, 0.96, 0.97], rough: 0.18 }, -0.335, 0.665, -0.26, -0.312, 0.692, 0.26);
        sb.setAnim(null);
      });
    }

    // Plant / vase
    const plantIt = items.plant || { x: 2.66, z: 0.22, visible: true };
    if (isOld) {
      sb.addBox({ group: 'Curtains_Decor', color: [0.82, 0.72, 0.60], rough: 0.65 }, W - 0.45, 0, 0.04, W - 0.02, 1.56, 0.43);
    } else if (showDecor && plantIt.visible !== false) {
      sb.addHit('plant', 'move', 'Цветок в вазе', plantIt.x - 0.18, 0, plantIt.z - 0.18, plantIt.x + 0.18, 0.88, plantIt.z + 0.18);
      sb.addShadow(plantIt.x - 0.18, plantIt.z - 0.16, plantIt.x + 0.16, plantIt.z + 0.18, 0.44, true);
      sb.addCylinder({ group: 'Curtains_Decor', color: lum(lowerRGB) < 0.35 ? [0.14, 0.14, 0.16] : [0.94, 0.94, 0.92], rough: 0.42 }, plantIt.x, 0.28, plantIt.z, 0.125, 0.09, 0.56, 14, 'y');
      sb.addPlant(plantIt.x, 0.54, plantIt.z, 1.38, [0.14, 0.14, 0.16]);
    }

    // 2. Dining Table (kept marble default, OR round wood, OR oval Calacatta!)
    const tableIt = items.table || { x: 1.72, z: 2.00, rot: 0, visible: true };
    const tableModel = isOld ? 'kept' : (cfg.tableModel || 'kept');
    if (keepFlags.table !== false && tableIt.visible !== false) {
      const tx = tableIt.x, tz = tableIt.z, tRot = (tableIt.rot || 0) * Math.PI / 180;
      const hw = tableModel === 'round_wood' ? 0.48 : 0.38, hl = tableModel === 'round_wood' ? 0.48 : 0.58;
      const thx = Math.abs(Math.cos(tRot)) * hw + Math.abs(Math.sin(tRot)) * hl;
      const thz = Math.abs(Math.sin(tRot)) * hw + Math.abs(Math.cos(tRot)) * hl;
      sb.addHit('table', 'move', 'Обеденный стол (перетащить)', tx - thx, 0, tz - thz, tx + thx, 0.78, tz + thz);
      sb.withLocal(tx, tz, tRot, () => {
        if (tableModel === 'round_wood') {
          sb.addShadow(-0.56, -0.56, 0.56, 0.56, 0.62, true);
          sb.addCylinder({ group: 'Kept_Dining_Table', tex: 'oak_warm', color: [1, 1, 1], rough: 0.46 }, 0, 0.735, 0, 0.475, 0.475, 0.036, 26, 'y');
          sb.addCylinder({ group: 'Kept_Dining_Table', color: [0.14, 0.14, 0.16], metal: 0.45, rough: 0.35 }, 0, 0.365, 0, 0.065, 0.12, 0.71, 18, 'y');
          sb.addCylinder({ group: 'Kept_Dining_Table', color: [0.14, 0.14, 0.16], metal: 0.5, rough: 0.32 }, 0, 0.015, 0, 0.28, 0.30, 0.030, 22, 'y');
        } else if (tableModel === 'oval_calacatta') {
          sb.addShadow(-0.46, -0.66, 0.46, 0.66, 0.64, true);
          sb.addCylinder({ group: 'Kept_Dining_Table', tex: 'calacatta', color: [1, 1, 1], rough: 0.22 }, 0, 0.735, 0, 0.39, 0.38, 0.034, 24, 'y');
          sb.addCylinder({ group: 'Kept_Dining_Table', tex: 'calacatta', color: [1, 1, 1], rough: 0.22 }, 0, 0.735, -0.22, 0.36, 0.35, 0.034, 20, 'y');
          sb.addCylinder({ group: 'Kept_Dining_Table', tex: 'calacatta', color: [1, 1, 1], rough: 0.22 }, 0, 0.735, 0.22, 0.36, 0.35, 0.034, 20, 'y');
          [-0.26, 0.26].forEach(pz => sb.addCylinder({ group: 'Kept_Dining_Table', tex: 'fluted', color: [0.16, 0.17, 0.19], rough: 0.45 }, 0, 0.36, pz, 0.09, 0.10, 0.72, 16, 'y'));
        } else {
          sb.addShadow(-0.47, -0.67, 0.47, 0.67, 0.64, true);
          sb.addBox({ group: 'Kept_Dining_Table', tex: 'table_marble', color: [1, 1, 1], rough: 0.26, uvScale: 0.9 }, -0.36, 0.716, -0.56, 0.36, 0.750, 0.56);
          sb.addBox({ group: 'Kept_Dining_Table', color: [0.50, 0.50, 0.52], rough: 0.45 }, -0.31, 0.690, -0.51, 0.31, 0.716, 0.51);
          [[-0.29, -0.49], [0.29, -0.49], [-0.29, 0.49], [0.29, 0.49]].forEach(([lx, lz]) => {
            sb.addCylinder({ group: 'Kept_Dining_Table', color: [0.76, 0.78, 0.80], metal: 0.88, rough: 0.20 }, lx, 0.355, lz, 0.024, 0.024, 0.71, 12, 'y');
            sb.addCylinder({ group: 'Kept_Dining_Table', color: [0.10, 0.10, 0.12], rough: 0.7 }, lx, 0.008, lz, 0.026, 0.026, 0.016, 10, 'y');
          });
        }
        if (showDecor) {
          sb.addCylinder({ group: 'Curtains_Decor', color: [0.12, 0.12, 0.14], rough: 0.34 }, 0, 0.778, 0.02, 0.118, 0.068, 0.056, 18, 'y');
          sb.addSphere({ group: 'Curtains_Decor', color: [0.80, 0.18, 0.16], rough: 0.32 }, -0.03, 0.812, 0.0, 0.032, 0.030, 0.032, 7, 10);
          sb.addSphere({ group: 'Curtains_Decor', color: [0.88, 0.60, 0.18], rough: 0.32 }, 0.03, 0.812, 0.04, 0.031, 0.029, 0.031, 7, 10);
          sb.addCylinder({ group: 'Curtains_Decor', color: [0.95, 0.95, 0.94], rough: 0.26 }, -0.04, 0.778, -0.26, 0.034, 0.050, 0.056, 14, 'y');
          sb.addCylinder({ group: 'Curtains_Decor', color: [0.96, 0.96, 0.95], rough: 0.28 }, 0.10, 0.785, -0.34, 0.030, 0.026, 0.070, 10, 'y');
          sb.addCylinder({ group: 'Curtains_Decor', color: [0.16, 0.16, 0.18], rough: 0.30 }, -0.12, 0.785, 0.32, 0.030, 0.026, 0.070, 10, 'y');
        }
      });
    }

    // 3. Wall-mounted White-Bezel TV (snaps to ANY wall!)
    const tvIt = items.tv || { x: 1.12, z: L - 0.06, wall: 'front', y: 1.52, visible: true };
    if (keepFlags.tv !== false && tvIt.visible !== false) {
      const tw = tvIt.wall || 'front', ty = tvIt.y || 1.52;
      if (tw === 'right') {
        sb.addHit('tv', 'move', 'Белый ТВ', W - 0.10, ty - 0.24, tvIt.z - 0.40, W, ty + 0.24, tvIt.z + 0.40);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'right', color: [0.12, 0.12, 0.14], rough: 0.5 }, W - 0.035, ty - 0.08, tvIt.z - 0.12, W, ty + 0.08, tvIt.z + 0.12);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'right', color: [0.96, 0.96, 0.96], rough: 0.24 }, W - 0.065, ty - 0.22, tvIt.z - 0.38, W - 0.035, ty + 0.22, tvIt.z + 0.38);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'right', tex: 'tv_screen', color: [1, 1, 1], rough: 0.10, fitUV: true, faces: '-x' }, W - 0.068, ty - 0.195, tvIt.z - 0.354, W - 0.064, ty + 0.195, tvIt.z + 0.354);
      } else if (tw === 'left') {
        sb.addHit('tv', 'move', 'Белый ТВ', 0, ty - 0.24, tvIt.z - 0.40, 0.10, ty + 0.24, tvIt.z + 0.40);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'left', color: [0.12, 0.12, 0.14], rough: 0.5 }, 0, ty - 0.08, tvIt.z - 0.12, 0.035, ty + 0.08, tvIt.z + 0.12);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'left', color: [0.96, 0.96, 0.96], rough: 0.24 }, 0.035, ty - 0.22, tvIt.z - 0.38, 0.065, ty + 0.22, tvIt.z + 0.38);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'left', tex: 'tv_screen', color: [1, 1, 1], rough: 0.10, fitUV: true, faces: '+x' }, 0.064, ty - 0.195, tvIt.z - 0.354, 0.068, ty + 0.195, tvIt.z + 0.354);
      } else {
        const tx = Math.max(0.45, Math.min(doorX0 - 0.42, tvIt.x || 1.12));
        sb.addHit('tv', 'move', 'Белый ТВ', tx - 0.40, ty - 0.24, L - 0.10, tx + 0.40, ty + 0.24, L);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'front', color: [0.12, 0.12, 0.14], rough: 0.5 }, tx - 0.12, ty - 0.08, L - 0.035, tx + 0.12, ty + 0.08, L);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'front', color: [0.96, 0.96, 0.96], rough: 0.24 }, tx - 0.38, ty - 0.22, L - 0.065, tx + 0.38, ty + 0.22, L - 0.035);
        sb.addBox({ group: 'Kept_White_TV', wallTag: 'front', tex: 'tv_screen', color: [1, 1, 1], rough: 0.10, fitUV: true, faces: '-z' }, tx - 0.354, ty - 0.195, L - 0.068, tx + 0.354, ty + 0.195, L - 0.064);
        if (isOld) sb.addCylinder({ group: 'Curtains_Decor', wallTag: 'front', color: [0.08, 0.08, 0.09], rough: 0.6 }, tx + 0.22, 1.06, L - 0.015, 0.004, 0.004, 0.52, 6, 'y');
      }
    }

    // ------------------- C. SOFA & CHAIRS -------------------
    const sofaRGB = isOld ? [0.27, 0.44, 0.42] : hex(cfg.sofaHex || '#25272c');
    const cushRGB = isOld ? [0.27, 0.44, 0.42] : hex(cfg.cushionHex || '#efefef');
    const chairRGB = isOld ? [0.93, 0.91, 0.88] : hex(cfg.chairHex || '#f1f1ee');
    const sofaModel = isOld ? 'straight' : (cfg.sofaModel || 'straight');
    const sofaFabric = CAT.SOFA_FABRICS[cfg.sofaFabric] || CAT.SOFA_FABRICS.velour;
    const chairModel = isOld ? 'classic' : (cfg.chairModel || 'classic');
    const sofaIt = items.sofa || { x: 2.48, z: 1.91, rot: 0, visible: true };
    if (sofaIt.visible !== false) {
      sb.addSofa(sofaIt.x, sofaIt.z, sofaIt.rot || 0, sofaModel, sofaRGB, cushRGB, sofaFabric, showDecor && !isOld);
    }
    const legCol = lum(chairRGB) > 0.7 ? [0.09, 0.09, 0.10] : [0.08, 0.08, 0.10];
    ['chair1', 'chair2', 'chair3', 'chair4'].forEach(cid => {
      const ch = items[cid];
      if (ch && ch.visible !== false) sb.addChair(cid, ch.x, ch.z, ch.rot || 0, chairModel, chairRGB, legCol);
    });

    // ------------------- D. WALL DECOR (Art + 3D Clock + Boiserie) -------------------
    const artWallX = isMirror ? 0.002 : W;
    const artDir = isMirror ? 1 : -1;
    const artTag = isMirror ? 'left' : 'right';
    if (!isOld && cfg.wallAccent === 'boiserie') {
      const mCol = wallRGB.map(v => Math.max(0.25, v * 0.88));
      [[1.08, 1.80], [1.94, 2.74]].forEach(([z0, z1]) => {
        const ax0 = isMirror ? 0 : W - 0.015, ax1 = isMirror ? 0.015 : W;
        sb.addBox({ group: 'Curtains_Decor', wallTag: artTag, color: mCol, rough: 0.6 }, ax0, 1.05, z0, ax1, 1.07, z1);
        sb.addBox({ group: 'Curtains_Decor', wallTag: artTag, color: mCol, rough: 0.6 }, ax0, 2.15, z0, ax1, 2.17, z1);
        sb.addBox({ group: 'Curtains_Decor', wallTag: artTag, color: mCol, rough: 0.6 }, ax0, 1.05, z0, ax1, 2.17, z0 + 0.02);
        sb.addBox({ group: 'Curtains_Decor', wallTag: artTag, color: mCol, rough: 0.6 }, ax0, 1.05, z1 - 0.02, ax1, 2.17, z1);
      });
    }
    if (showDecor) {
      [1.30, 1.88, 2.46].forEach((cz, idx) => {
        const x0 = isMirror ? 0.002 : W - 0.024, x1 = isMirror ? 0.024 : W - 0.002;
        if (isOld) {
          const oldArtCols = [[0.72, 0.80, 0.45], [0.88, 0.72, 0.30], [0.55, 0.72, 0.42]];
          sb.addBox({ group: 'Curtains_Decor', wallTag: artTag, color: oldArtCols[idx], rough: 0.65 }, x0, 1.28, cz - 0.20, x1, 1.72, cz + 0.20);
        } else {
          sb.addBox({ group: 'Curtains_Decor', wallTag: artTag, color: [0.10, 0.10, 0.12], rough: 0.35 }, x0, 1.24, cz - 0.21, x1, 1.76, cz + 0.21);
          const px0 = isMirror ? 0.024 : W - 0.026, px1 = isMirror ? 0.028 : W - 0.022;
          sb.addBox({ group: 'Curtains_Decor', wallTag: artTag, tex: 'art_' + idx, color: [1, 1, 1], rough: 0.65, fitUV: true, faces: isMirror ? '+x' : '-x' }, px0, 1.26, cz - 0.19, px1, 1.74, cz + 0.19);
        }
      });
      const clkX = isMirror ? 0.016 : W - 0.016;
      sb.addCylinder({ group: 'Curtains_Decor', wallTag: artTag, tex: 'clock_face', color: [1, 1, 1], rough: 0.32 }, clkX, 2.08, 1.88, 0.155, 0.155, 0.026, 24, 'x');
      sb.addBox({ group: 'Curtains_Decor', wallTag: artTag, color: [0.09, 0.09, 0.10], rough: 0.3 }, clkX + artDir * 0.016, 2.075, 1.88, clkX + artDir * 0.02, 2.18, 1.888);
    }

    // ------------------- E. KITCHEN RUN (MIRRORABLE! Left X=0 or Right X=W!) -------------------
    sb.setMirror(isMirror);
    const counterY = 0.86, cTopY = counterY + counter.thick;
    const upperBot = 1.48, upperTop = 2.18, mezzTop = Math.min(H - 0.04, 2.53);
    const cabDepth = 0.58, upperDepth = 0.36, toeH = 0.10;
    const carcassRGB = lum(lowerRGB) < 0.35 ? lowerRGB.map(v => v * 0.9) : lowerRGB.map(v => v * 0.94);

    // Smart collision-free zone allocator along the kitchen run
    const runStart = 0.12 + (isTower ? 0.60 : 0);
    const runEnd = isDualTower ? (L - 0.60) : (isLShape || isPeninsula ? (L - 0.50) : L);
    let cookZ0 = runStart, cookZ1 = cookZ0 + 0.60;
    let sinkZ0 = runEnd - 0.60, sinkZ1 = runEnd - 0.05;
    if (isDualTower) { cookZ0 = 0.72; cookZ1 = 1.32; sinkZ0 = runEnd - 0.58; sinkZ1 = runEnd - 0.02; }
    else if (isLShape || isPeninsula) { sinkZ0 = runEnd - 0.58; sinkZ1 = runEnd - 0.02; }
    else if (moduleOrder === 'swapped') {
      sinkZ0 = runStart + 0.04; sinkZ1 = sinkZ0 + 0.56;
      cookZ0 = Math.max(sinkZ1 + 0.50, runEnd - 0.66); cookZ1 = cookZ0 + 0.60;
    } else if (moduleOrder === 'center_sink') {
      cookZ0 = runStart + (isTower ? 0 : 0.48); cookZ1 = cookZ0 + 0.60;
      const mid = (cookZ1 + runEnd) * 0.5;
      sinkZ0 = mid - 0.28; sinkZ1 = mid + 0.28;
    } else {
      // Exact classic sample kitchen!
      cookZ0 = isTower ? 0.72 : 0.60; cookZ1 = cookZ0 + 0.60;
      sinkZ0 = 2.97; sinkZ1 = Math.min(L - 0.12, 3.53);
    }

    // Dishwasher slot (right beside sink toward cooktop, OR under sink for compact_45!)
    let dwZ0 = -1, dwZ1 = -1;
    const isCompactDW = dwId === 'compact_45';
    if (dwObj.width > 0 && !isCompactDW) {
      if (moduleOrder === 'swapped') {
        dwZ0 = sinkZ1 + 0.02; dwZ1 = dwZ0 + dwObj.width;
        if (dwZ1 > cookZ0 - 0.02) { dwZ1 = Math.max(dwZ0 + 0.42, cookZ0 - 0.02); }
      } else {
        dwZ1 = sinkZ0 - 0.02; dwZ0 = dwZ1 - dwObj.width;
        if (dwZ0 < cookZ1 + 0.02) { dwZ0 = cookZ1 + 0.02; }
      }
    }

    sb.addShadow(0.55, 0.10, 0.72, L, 0.58);
    // Toe-kick + split carcass around sink & dishwasher & oven cavities!
    sb.addBox({ group: 'Kitchen_Base_Cabinets', color: handleInfo.type === 'gola' ? handleInfo.rgb : (lum(lowerRGB) < 0.3 ? lowerRGB : [0.14, 0.14, 0.16]), rough: 0.52 }, 0, 0, 0.12, 0.53, toeH, L);

    // Base cabinet inner back/floor blocks avoiding sink/dw/oven cutouts
    sb.addBox({ group: 'Kitchen_Base_Cabinets', color: carcassRGB, rough: 0.62 }, 0, toeH, 0.12, 0.04, counterY, L);
    // Carcass segments (left of sink, right of sink, low floor under sink)
    const addSolidBase = (z0, z1, hollowTop) => {
      if (z1 - z0 < 0.02) return;
      if (hollowTop) {
        sb.addBox({ group: 'Kitchen_Base_Cabinets', color: [0.90, 0.90, 0.89], rough: 0.7 }, 0.02, toeH, z0, cabDepth, toeH + 0.02, z1);
        sb.addBox({ group: 'Kitchen_Base_Cabinets', color: carcassRGB, rough: 0.62 }, 0.02, toeH, z0, cabDepth, counterY, z0 + 0.02);
        sb.addBox({ group: 'Kitchen_Base_Cabinets', color: carcassRGB, rough: 0.62 }, 0.02, toeH, z1 - 0.02, cabDepth, counterY, z1);
      } else {
        sb.addBox({ group: 'Kitchen_Base_Cabinets', color: carcassRGB, rough: 0.62 }, 0, toeH, z0, cabDepth, counterY, z1);
      }
    };
    const holes = [[sinkZ0, sinkZ1, 'sink']];
    if (dwZ1 > dwZ0) holes.push([dwZ0, dwZ1, 'dw']);
    if (!isOld && !isTower) holes.push([cookZ0, cookZ1, 'oven']);
    holes.sort((a, b) => a[0] - b[0]);
    let curZ = 0.12;
    holes.forEach(([hz0, hz1, kind]) => {
      addSolidBase(curZ, Math.max(curZ, hz0), false);
      if (kind === 'sink') {
        addSolidBase(hz0, hz1, true);
        // Siphon U-trap & twin water filters + trash bin inside sink cabinet!
        sb.addCylinder({ group: 'Sink_And_Faucet', color: [0.92, 0.92, 0.91], rough: 0.4 }, 0.30, 0.56, (hz0 + hz1) * 0.5, 0.025, 0.025, 0.22, 10, 'y');
        sb.addCylinder({ group: 'Sink_And_Faucet', color: [0.85, 0.87, 0.90], rough: 0.3 }, 0.14, 0.32, hz0 + 0.12, 0.045, 0.045, 0.28, 10, 'y');
        sb.addCylinder({ group: 'Sink_And_Faucet', color: [0.22, 0.48, 0.86], rough: 0.35 }, 0.14, 0.32, hz0 + 0.23, 0.045, 0.045, 0.28, 10, 'y');
        if (!isCompactDW) {
          sb.addBox({ group: 'Curtains_Decor', color: [0.34, 0.36, 0.40], rough: 0.55 }, 0.26, toeH + 0.02, hz1 - 0.26, 0.50, toeH + 0.36, hz1 - 0.06);
        }
      } else if (kind === 'dw') {
        // FULL BUILT-IN DISHWASHER STAINLESS INTERIOR + BASKETS + PLATES + SPRAY ARM!
        const dm = (hz0 + hz1) * 0.5;
        const dwHitLabel = `Посудомойка ${dwObj.width * 100 | 0} см (открыть)`;
        sb.addHit('dw', 'open', dwHitLabel, 0.02, toeH, hz0, 0.64, counterY, hz1);
        // Stainless tub walls
        sb.addBox({ group: 'Dishwasher', color: [0.62, 0.65, 0.69], metal: 0.82, rough: 0.28 }, 0.04, toeH, hz0, 0.58, toeH + 0.02, hz1);
        sb.addBox({ group: 'Dishwasher', color: [0.58, 0.61, 0.65], metal: 0.85, rough: 0.26 }, 0.04, counterY - 0.02, hz0, 0.58, counterY, hz1);
        sb.addBox({ group: 'Dishwasher', color: [0.56, 0.59, 0.64], metal: 0.85, rough: 0.26 }, 0.04, toeH, hz0, 0.58, counterY, hz0 + 0.02);
        sb.addBox({ group: 'Dishwasher', color: [0.56, 0.59, 0.64], metal: 0.85, rough: 0.26 }, 0.04, toeH, hz1 - 0.02, 0.58, counterY, hz1);
        sb.addBox({ group: 'Dishwasher', color: [0.52, 0.55, 0.60], metal: 0.85, rough: 0.28, faces: '+x' }, 0.04, toeH, hz0, 0.06, counterY, hz1);
        // Blue subtle interior salt/eco LED glow
        sb.addBox({ group: 'Dishwasher', color: [0.75, 0.90, 1.0], emissive: [0.18, 0.28, 0.36], rough: 0.2 }, 0.20, counterY - 0.026, dm - 0.08, 0.26, counterY - 0.018, dm + 0.08);
        // Spray arm
        sb.addCylinder({ group: 'Dishwasher', color: [0.85, 0.19, 0.15], rough: 0.4 }, 0.31, toeH + 0.055, dm, 0.018, 0.018, hz1 - hz0 - 0.12, 8, 'z');
        // Pull-out Lower Dish Basket (slides forward +0.34m when opened!)
        sb.setAnim({ key: 'dw', type: 'trans', dx: 0.34, dy: 0, dz: 0 });
        const rack = sb.addMesh({ group: 'Dishwasher', color: [0.78, 0.80, 0.84], metal: 0.72, rough: 0.30 });
        sb.appendBoxTo(rack, 0.10, toeH + 0.09, hz0 + 0.05, 0.54, toeH + 0.105, hz0 + 0.065);
        sb.appendBoxTo(rack, 0.10, toeH + 0.09, hz1 - 0.065, 0.54, toeH + 0.105, hz1 - 0.05);
        sb.appendBoxTo(rack, 0.53, toeH + 0.09, hz0 + 0.05, 0.545, toeH + 0.21, hz1 - 0.05);
        for (let rz = hz0 + 0.09; rz < hz1 - 0.08; rz += 0.065) {
          sb.appendBoxTo(rack, 0.10, toeH + 0.09, rz, 0.53, toeH + 0.10, rz + 0.01);
        }
        // Ceramic white dinner plates standing in the basket!
        const pm = sb.addMesh({ group: 'Dishwasher', color: [0.96, 0.96, 0.95], rough: 0.22 });
        for (let pz = hz0 + 0.10; pz < hz1 - 0.10; pz += 0.062) {
          sb.appendBoxTo(pm, 0.17, toeH + 0.105, pz, 0.38, toeH + 0.32, pz + 0.014);
        }
        sb.addBox({ group: 'Dishwasher', color: [0.22, 0.24, 0.28], rough: 0.5 }, 0.42, toeH + 0.10, hz0 + 0.07, 0.51, toeH + 0.23, hz0 + 0.17); // cutlery caddy
        // Upper rack + mugs & glasses (slides out less!)
        sb.setAnim({ key: 'dw', type: 'trans', dx: 0.14, dy: 0, dz: 0 });
        const urack = sb.addMesh({ group: 'Dishwasher', color: [0.78, 0.80, 0.84], metal: 0.72, rough: 0.30 });
        sb.appendBoxTo(urack, 0.10, toeH + 0.43, hz0 + 0.05, 0.53, toeH + 0.445, hz1 - 0.05);
        sb.appendBoxTo(urack, 0.52, toeH + 0.43, hz0 + 0.05, 0.535, toeH + 0.51, hz1 - 0.05);
        [hz0 + 0.14, hz0 + 0.28, hz1 - 0.14].forEach(gz => {
          if (gz > hz0 + 0.08 && gz < hz1 - 0.08) {
            sb.addCylinder({ group: 'Dishwasher', color: [0.85, 0.95, 1.0], opacity: 0.58, rough: 0.1 }, 0.36, toeH + 0.50, gz, 0.036, 0.032, 0.10, 10, 'y');
            sb.addCylinder({ group: 'Dishwasher', color: [0.95, 0.95, 0.94], rough: 0.25 }, 0.22, toeH + 0.49, gz, 0.04, 0.034, 0.085, 10, 'y');
          }
        });
        // Dropping hinged Dishwasher Door (rotates down +82° around bottom front edge!)
        const dwAnim = { key: 'dw', type: 'rotZ', pivot: [0.585, toeH + 0.02, dm], angle: -1.42 };
        sb.setAnim(dwAnim);
        if (dwObj.openPanel) {
          sb.addBox({ group: 'Dishwasher', color: [0.10, 0.11, 0.13], rough: 0.20, metal: 0.35 }, 0.578, toeH + 0.004, hz0 + 0.004, 0.60, counterY - 0.006, hz1 - 0.004);
          sb.addBox({ group: 'Dishwasher', tex: 'dw_panel', color: [1, 1, 1], rough: 0.14, fitUV: true, faces: '+x' }, 0.600, toeH + 0.006, hz0 + 0.006, 0.603, counterY - 0.008, hz1 - 0.006);
        } else {
          sb.addDoorX(doorInfo, cabDepth, toeH, hz0, counterY - 0.028, hz1, 'drawer', handleInfo, dwAnim);
        }
        // Stainless inner door liner + top edge control strip + detergent dispenser!
        sb.addBox({ group: 'Dishwasher', color: [0.68, 0.71, 0.75], metal: 0.85, rough: 0.26, faces: '-x' }, 0.574, toeH + 0.008, hz0 + 0.008, 0.582, counterY - 0.032, hz1 - 0.008);
        sb.addBox({ group: 'Dishwasher', color: [0.92, 0.93, 0.94], rough: 0.35, faces: '-x' }, 0.562, counterY - 0.22, dm - 0.09, 0.576, counterY - 0.13, dm + 0.05);
        sb.addBox({ group: 'Dishwasher', tex: 'dw_edge', color: [1, 1, 1], rough: 0.2, fitUV: true, faces: '+y' }, 0.574, counterY - 0.030, hz0 + 0.01, 0.600, counterY - 0.024, hz1 - 0.01);
        sb.setAnim(null);
      } else if (kind === 'oven') {
        // Built-in oven hollow glowing cavity!
        sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.10, 0.10, 0.12], rough: 0.5 }, 0.06, 0.23, hz0, cabDepth, 0.82, hz1);
        sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.22, 0.20, 0.19], emissive: [0.36, 0.20, 0.06], rough: 0.45, faces: '+x' }, 0.09, 0.28, hz0 + 0.04, 0.11, 0.74, hz1 - 0.04);
        sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.08, 0.08, 0.10], rough: 0.35, metal: 0.4 }, 0.12, 0.42, hz0 + 0.05, 0.52, 0.44, hz1 - 0.05);
        sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.76, 0.78, 0.80], metal: 0.85, rough: 0.24 }, 0.12, 0.56, hz0 + 0.05, 0.52, 0.57, hz1 - 0.05);
      }
      curZ = Math.max(curZ, hz1);
    });
    addSolidBase(curZ, runEnd, false);

    // Compact 45cm dishwasher directly underneath sink basin!
    if (isCompactDW) {
      const cz0 = sinkZ0 + 0.05, cz1 = sinkZ1 - 0.05, cm = (cz0 + cz1) * 0.5;
      sb.addHit('dw', 'open', 'Компактная посудомойка (открыть)', 0.14, 0.14, cz0, 0.62, 0.60, cz1);
      sb.addBox({ group: 'Dishwasher', color: [0.60, 0.63, 0.67], metal: 0.82, rough: 0.28 }, 0.14, 0.14, cz0, 0.58, 0.59, cz1);
      sb.setAnim({ key: 'dw', type: 'rotZ', pivot: [0.585, 0.15, cm], angle: -1.36 });
      sb.addBox({ group: 'Dishwasher', tex: 'dw_panel', color: [1, 1, 1], rough: 0.14, fitUV: true, faces: '+x' }, 0.582, 0.15, cz0, 0.604, 0.59, cz1);
      sb.setAnim(null);
    }

    // Gola strip
    if (!isOld && handleInfo.type === 'gola') {
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: handleInfo.rgb, metal: handleInfo.metal, rough: handleInfo.rough }, 0.562, counterY - 0.028, runStart, 0.60, counterY, runEnd);
    }

    // Backsplash + rail + sockets + LED strip
    sb.addBox({ group: 'Backsplash', tex: back.tex, color: [1, 1, 1], rough: back.rough, uvScale: back.scale, faces: '+x' }, 0, cTopY - 0.004, runStart, 0.016, upperBot + 0.004, runEnd);
    if (!isOld) {
      sb.addBox({ group: 'Backsplash', color: handleInfo.rgb, rough: 0.32, metal: Math.max(0.4, handleInfo.metal) }, 0.018, 1.32, Math.max(runStart + 0.4, 1.38), 0.036, 1.338, Math.min(runEnd - 0.4, 2.74));
      sb.addBox({ group: 'Backsplash', color: [0.10, 0.10, 0.12], rough: 0.35 }, 0.017, 1.01, 2.12, 0.028, 1.085, 2.28);
      if (cfg.ledBack !== false) {
        const ledEmit = isDay ? [0.45, 0.42, 0.36] : (isCozy ? [1.0, 0.78, 0.52] : [1.0, 0.88, 0.68]);
        sb.addBox({ group: 'Lighting', color: [1, 0.95, 0.86], emissive: ledEmit, rough: 0.2 }, 0.24, upperBot - 0.012, runStart + 0.06, 0.275, upperBot, runEnd - 0.08);
      }
    }

    // Countertop with real 4-slab sink cutout
    const cntO = { group: 'Countertop', tex: counter.tex, color: [1, 1, 1], rough: counter.rough, uvScale: counter.scale };
    sb.addBox(cntO, 0, counterY, runStart, 0.625, cTopY, sinkZ0);
    sb.addBox(cntO, 0, counterY, sinkZ1, 0.625, cTopY, runEnd);
    sb.addBox(cntO, 0, counterY, sinkZ0, 0.11, cTopY, sinkZ1);
    sb.addBox(cntO, 0.52, counterY, sinkZ0, 0.625, cTopY, sinkZ1);

    // Sink + Swept Faucet
    const sbBot = 0.67, sCol = hex(sink.basin), fColRGB = hex(sink.faucet);
    sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: sink.bRough, metal: sink.bMetal }, 0.11, sbBot, sinkZ0, 0.52, sbBot + 0.015, sinkZ1);
    sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: sink.bRough, metal: sink.bMetal }, 0.11, sbBot, sinkZ0, 0.125, counterY + 0.002, sinkZ1);
    sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: sink.bRough, metal: sink.bMetal }, 0.505, sbBot, sinkZ0, 0.52, counterY + 0.002, sinkZ1);
    sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: sink.bRough, metal: sink.bMetal }, 0.11, sbBot, sinkZ0, 0.52, counterY + 0.002, sinkZ0 + 0.015);
    sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: sink.bRough, metal: sink.bMetal }, 0.11, sbBot, sinkZ1 - 0.015, 0.52, counterY + 0.002, sinkZ1);
    sb.addCylinder({ group: 'Sink_And_Faucet', color: [0.74, 0.76, 0.79], metal: 0.90, rough: 0.18 }, 0.30, sbBot + 0.018, (sinkZ0 + sinkZ1) * 0.5, 0.044, 0.044, 0.006, 14, 'y');
    if (sink.apron && !isOld) sb.addBox({ group: 'Sink_And_Faucet', color: sCol, rough: 0.20 }, 0.585, 0.65, sinkZ0 - 0.01, 0.618, cTopY + 0.003, sinkZ1 + 0.01);
    sb.addFaucet(0.075, cTopY, (sinkZ0 + sinkZ1) * 0.5, fColRGB, sink.fMetal, sink.fRough, 1);

    // Cooktop
    if (isOld) {
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.95, 0.95, 0.94], rough: 0.3 }, 0.02, 0.0, cookZ0, 0.61, 0.85, cookZ1);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.12, 0.12, 0.14], rough: 0.35 }, 0.61, 0.16, cookZ0 + 0.06, 0.62, 0.65, cookZ1 - 0.06);
      [[0.18, cookZ0 + 0.17], [0.42, cookZ0 + 0.17], [0.18, cookZ1 - 0.17], [0.42, cookZ1 - 0.17]].forEach(([bx, bz]) => {
        sb.addCylinder({ group: 'Cooktop_Oven_Hood', color: [0.10, 0.10, 0.12], rough: 0.6 }, bx, 0.862, bz, 0.08, 0.08, 0.016, 12, 'y');
      });
    } else {
      sb.addBox({ group: 'Cooktop_Oven_Hood', tex: 'cooktop', color: [1, 1, 1], rough: 0.10, metal: 0.18, fitUV: true, faces: '+y' }, 0.065, cTopY + 0.002, cookZ0 + 0.02, 0.565, cTopY + 0.010, cookZ1 - 0.02);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.06, 0.06, 0.07], rough: 0.18, faces: '+x-x+z-z' }, 0.065, cTopY, cookZ0 + 0.02, 0.565, cTopY + 0.009, cookZ1 - 0.02);
      if (showDecor) {
        const potX = 0.24, potZ = cookZ0 + 0.20;
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.12, 0.12, 0.14], rough: 0.36, metal: 0.5 }, potX, cTopY + 0.062, potZ, 0.095, 0.092, 0.108, 14, 'y');
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.15, 0.15, 0.17], rough: 0.28, metal: 0.6 }, potX, cTopY + 0.118, potZ, 0.098, 0.098, 0.012, 14, 'y');
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.76, 0.78, 0.80], rough: 0.20, metal: 0.88 }, potX, cTopY + 0.132, potZ, 0.018, 0.012, 0.018, 8, 'y');
      }
    }

    // Animated Oven Door helper!
    const addOvenDetail = (ox, oy0, oz0, oz1) => {
      sb.addHit('oven', 'open', 'Духовка (открыть)', ox - 0.08, oy0, oz0, ox + 0.12, oy0 + 0.59, oz1);
      const oAnim = { key: 'oven', type: 'rotZ', pivot: [ox + 0.01, oy0 + 0.02, (oz0 + oz1) * 0.5], angle: -1.32 };
      sb.setAnim(oAnim);
      sb.addBox({ group: 'Cooktop_Oven_Hood', tex: 'oven', color: [1, 1, 1], rough: 0.14, fitUV: true, faces: '+x' }, ox, oy0, oz0, ox + 0.018, oy0 + 0.59, oz1);
      sb.addCylinder({ group: 'Cooktop_Oven_Hood', color: handleInfo.rgb, metal: 0.85, rough: 0.22 }, ox + 0.044, oy0 + 0.46, (oz0 + oz1) * 0.5, 0.008, 0.008, 0.46, 8, 'z');
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: handleInfo.rgb, metal: 0.8, rough: 0.25 }, ox + 0.018, oy0 + 0.454, oz0 + 0.09, ox + 0.044, oy0 + 0.466, oz0 + 0.105);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: handleInfo.rgb, metal: 0.8, rough: 0.25 }, ox + 0.018, oy0 + 0.454, oz1 - 0.105, ox + 0.044, oy0 + 0.466, oz1 - 0.09);
      [oz0 + 0.095, oz1 - 0.095].forEach(kz => {
        sb.addCylinder({ group: 'Cooktop_Oven_Hood', color: [0.76, 0.78, 0.81], metal: 0.9, rough: 0.18 }, ox + 0.025, oy0 + 0.535, kz, 0.018, 0.020, 0.024, 12, 'x');
      });
      sb.setAnim(null);
    };

    // Animated Sink Cabinet Doors!
    const smid = (sinkZ0 + sinkZ1) * 0.5;
    sb.addHit('sink_cab', 'open', 'Шкаф под мойкой (открыть)', cabDepth - 0.04, toeH, sinkZ0, cabDepth + 0.08, counterY, sinkZ1);
    const sTop = (isCompactDW ? 0.60 : (sink.apron && !isOld ? 0.65 : counterY - 0.028));
    if (!isCompactDW) {
      sb.addDoorX(doorInfo, cabDepth, toeH, sinkZ0, sTop, smid, 'lower_right', handleInfo, { key: 'sink_cab', type: 'rotY', pivot: [cabDepth + 0.01, toeH, sinkZ0 + 0.01], angle: 1.48 });
      sb.addDoorX(doorInfo, cabDepth, toeH, smid, sTop, sinkZ1, 'lower_left', handleInfo, { key: 'sink_cab', type: 'rotY', pivot: [cabDepth + 0.01, toeH, sinkZ1 - 0.01], angle: -1.48 });
    }
    if (sinkZ1 < runEnd - 0.02) {
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: lowerRGB, rough: 0.44 }, cabDepth, toeH, sinkZ1, 0.60, counterY, runEnd);
    }

    // Animated Drawers builder (box + contents slide out +0.28m!)
    const addAnimatedDrawer = (z0, z1, y0, y1, contentsKind) => {
      if (z1 - z0 < 0.08) return;
      sb.addHit('drawers', 'open', 'Выдвижные ящики (открыть)', cabDepth - 0.02, y0, z0, cabDepth + 0.08, y1, z1);
      const dAnim = { key: 'drawers', type: 'trans', dx: 0.30, dy: 0, dz: 0 };
      sb.addDoorX(doorInfo, cabDepth, y0, z0, y1, z1, 'drawer', handleInfo, dAnim);
      sb.setAnim(dAnim);
      // Inner drawer box
      const bw = 0.44;
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: [0.84, 0.84, 0.82], rough: 0.65 }, cabDepth - bw, y0 + 0.02, z0 + 0.025, cabDepth, y0 + 0.036, z1 - 0.025);
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: [0.76, 0.77, 0.79], metal: 0.3, rough: 0.45 }, cabDepth - bw, y0 + 0.03, z0 + 0.02, cabDepth, Math.min(y1 - 0.03, y0 + 0.14), z0 + 0.034);
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: [0.76, 0.77, 0.79], metal: 0.3, rough: 0.45 }, cabDepth - bw, y0 + 0.03, z1 - 0.034, cabDepth, Math.min(y1 - 0.03, y0 + 0.14), z1 - 0.02);
      if (contentsKind === 'cutlery') {
        sb.addBox({ group: 'Curtains_Decor', color: [0.68, 0.54, 0.38], rough: 0.6 }, cabDepth - 0.34, y0 + 0.038, z0 + 0.05, cabDepth - 0.04, y0 + 0.068, z1 - 0.05);
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.78, 0.80, 0.83], metal: 0.9, rough: 0.2 }, cabDepth - 0.18, y0 + 0.075, (z0 + z1) * 0.5, 0.008, 0.008, Math.min(0.24, z1 - z0 - 0.14), 6, 'z');
      } else if (contentsKind === 'pots') {
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.16, 0.17, 0.19], metal: 0.6, rough: 0.32 }, cabDepth - 0.22, y0 + 0.10, (z0 + z1) * 0.5, 0.095, 0.092, 0.11, 12, 'y');
      } else {
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.95, 0.95, 0.94], rough: 0.25 }, cabDepth - 0.22, y0 + 0.065, (z0 + z1) * 0.5, 0.095, 0.08, 0.06, 12, 'y');
      }
      sb.setAnim(null);
    };

    // Fill remaining lower gaps automatically with realistic drawers / cargo / doors!
    const occupied = [[sinkZ0, sinkZ1]];
    if (dwZ1 > dwZ0) occupied.push([dwZ0, dwZ1]);
    if (!isOld && !isTower) {
      occupied.push([cookZ0, cookZ1]);
      addAnimatedDrawer(cookZ0, cookZ1, toeH, 0.22, 'pots');
      addOvenDetail(cabDepth + 0.002, 0.23, cookZ0 + 0.005, cookZ1 - 0.005);
    } else if (isOld) {
      occupied.push([cookZ0, cookZ1]);
    }
    occupied.sort((a, b) => a[0] - b[0]);
    let fz = runStart;
    const fillGap = (z0, z1) => {
      const len = z1 - z0;
      if (len < 0.06) return;
      if (len <= 0.28 || (isCargo && len <= 0.34)) {
        // Cargo pull-out bottle rack!
        addAnimatedDrawer(z0, z1, toeH, counterY - 0.028, 'pots');
      } else if (len >= 0.85) {
        const mid = z0 + len * 0.5;
        addAnimatedDrawer(z0, mid, toeH, 0.46, 'pots');
        addAnimatedDrawer(z0, mid, 0.46, counterY - 0.028, 'plates');
        addAnimatedDrawer(mid, z1, toeH, 0.36, 'pots');
        addAnimatedDrawer(mid, z1, 0.36, 0.62, 'plates');
        addAnimatedDrawer(mid, z1, 0.62, counterY - 0.028, 'cutlery');
      } else {
        addAnimatedDrawer(z0, z1, toeH, 0.46, 'pots');
        addAnimatedDrawer(z0, z1, 0.46, isCargo ? 0.66 : counterY - 0.028, 'plates');
        if (isCargo) addAnimatedDrawer(z0, z1, 0.66, counterY - 0.028, 'cutlery');
      }
    };
    occupied.forEach(([oz0, oz1]) => { fillGap(fz, oz0); fz = Math.max(fz, oz1); });
    fillGap(fz, runEnd);

    // Tall Oven+MW Tower at window end (`tower` or `dual_towers`)
    if (isTower) {
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: lowerRGB, rough: 0.44 }, 0, 0, 0.12, 0.60, 0.72, 0.72);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: lowerRGB, rough: 0.44 }, 0, 1.75, 0.12, 0.60, mezzTop, 0.72);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: lowerRGB, rough: 0.44 }, 0, 0.72, 0.12, 0.08, 1.75, 0.72);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.10, 0.10, 0.12], rough: 0.45 }, 0.08, 0.74, 0.135, 0.59, 1.33, 0.705);
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.16, 0.16, 0.18], emissive: [0.32, 0.22, 0.10], rough: 0.4, faces: '+x' }, 0.10, 0.79, 0.18, 0.12, 1.24, 0.66);
      // Animated MW chamber + door!
      sb.addBox({ group: 'Cooktop_Oven_Hood', color: [0.14, 0.15, 0.17], emissive: [0.22, 0.26, 0.30], rough: 0.35 }, 0.12, 1.37, 0.14, 0.59, 1.74, 0.70);
      sb.addCylinder({ group: 'Cooktop_Oven_Hood', color: [0.90, 0.94, 0.96], opacity: 0.75, rough: 0.15 }, 0.36, 1.40, 0.42, 0.14, 0.14, 0.012, 14, 'y');
      sb.addHit('mw', 'open', 'СВЧ / микроволновка (открыть)', 0.56, 1.37, 0.135, 0.66, 1.74, 0.705);
      sb.setAnim({ key: 'mw', type: 'rotY', pivot: [0.61, 1.37, 0.145], angle: 1.50 });
      sb.addBox({ group: 'Cooktop_Oven_Hood', tex: 'microwave', color: [1, 1, 1], rough: 0.16, fitUV: true, faces: '+x' }, 0.601, 1.37, 0.135, 0.620, 1.74, 0.705);
      sb.setAnim(null);
      addAnimatedDrawer(0.12, 0.72, toeH, 0.72, 'pots');
      addOvenDetail(0.601, 0.74, 0.135, 0.705);
      sb.addDoorX(doorInfo, 0.60, 1.76, 0.12, upperTop, 0.72, 'upper_left', handleInfo, { key: 'upper', type: 'rotY', pivot: [0.61, 1.76, 0.71], angle: -1.35 });
      if (upperLayout !== 'standard') sb.addDoorX(doorInfo, 0.60, upperTop, 0.12, mezzTop, 0.72, 'mezz_upper', handleInfo, { key: 'mezz', type: 'rotZ', pivot: [0.61, mezzTop - 0.01, 0.42], angle: 1.25 });
    }

    // Second Tall Pantry Column (`dual_towers`)
    if (isDualTower) {
      const p0 = L - 0.60, p1 = L;
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: carcassRGB, rough: 0.6 }, 0, toeH, p0, 0.04, mezzTop, p1);
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: lowerRGB, rough: 0.44 }, 0, toeH, p0, 0.60, mezzTop, p0 + 0.02);
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: lowerRGB, rough: 0.44 }, 0, toeH, p1 - 0.02, 0.60, mezzTop, p1);
      [0.48, 0.88, 1.28, 1.68, 2.08].forEach(sy => {
        sb.addBox({ group: 'Kitchen_Base_Cabinets', color: [0.92, 0.91, 0.89], rough: 0.5 }, 0.04, sy, p0 + 0.02, 0.56, sy + 0.02, p1 - 0.02);
        sb.addDishes(0.32, sy + 0.02, (p0 + p1) * 0.5, 2);
      });
      sb.addHit('sink_cab', 'open', 'Шкаф-кладовая (открыть)', 0.56, toeH, p0, 0.64, upperTop, p1);
      sb.addDoorX(doorInfo, 0.60, toeH, p0, upperTop, p1, 'lower_right', handleInfo, { key: 'sink_cab', type: 'rotY', pivot: [0.61, toeH, p0 + 0.01], angle: 1.45 });
      if (upperLayout !== 'standard') sb.addDoorX(doorInfo, 0.60, upperTop, p0, mezzTop, p1, 'mezz_upper', handleInfo, { key: 'mezz', type: 'rotZ', pivot: [0.61, mezzTop - 0.01, (p0 + p1) * 0.5], angle: 1.25 });
    }

    // Peninsula Breakfast Bar (`peninsula`)
    if (isPeninsula) {
      const pz0 = L - 0.52, pz1 = L - 0.06;
      sb.addShadow(0.60, pz0 - 0.06, 1.44, pz1 + 0.04, 0.54);
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: lowerRGB, rough: 0.44 }, 0.58, toeH, pz0, 1.18, counterY, pz1);
      sb.addBox({ group: 'Kitchen_Base_Cabinets', color: [0.12, 0.12, 0.14], rough: 0.55 }, 0.58, 0, pz0 + 0.03, 1.14, toeH, pz1 - 0.03);
      sb.addBox({ group: 'Countertop', tex: counter.tex, color: [1, 1, 1], rough: counter.rough, uvScale: counter.scale }, 0.58, counterY, pz0 - 0.04, 1.42, cTopY, pz1 + 0.04);
      sb.addBox({ group: 'Countertop', tex: counter.tex, color: [1, 1, 1], rough: counter.rough, uvScale: counter.scale }, 1.38, 0, pz0 - 0.04, 1.42, cTopY, pz1 + 0.04); // waterfall leg!
    }

    // UPPER CABINETS — 6 distinct configurations!
    const uStartZ = runStart;
    const uEndZ = runEnd;
    const hoodGap0 = cookZ0, hoodGap1 = cookZ1;
    const upperRanges = [];
    if (hoodGap0 - uStartZ > 0.25) upperRanges.push([uStartZ, hoodGap0]);
    const spanR = uEndZ - hoodGap1;
    const nMods = Math.max(1, Math.round(spanR / 0.58));
    for (let i = 0; i < nMods; i++) {
      upperRanges.push([hoodGap1 + i * (spanR / nMods), hoodGap1 + (i + 1) * (spanR / nMods)]);
    }

    sb.addHit('upper', 'open', upperLayout === 'horizontal_lift' ? 'Подъёмные шкафы Aventos' : 'Верхние шкафы (открыть)', 0, upperBot, uStartZ, upperDepth + 0.06, upperTop, uEndZ);
    upperRanges.forEach(([z0, z1], idx) => {
      const isOpenShelf = upperLayout === 'open_shelves' && (idx === upperRanges.length - 1 || idx === upperRanges.length - 2);
      const isVit = (style === 'vitrine' && (idx === 1 || idx === 2)) || upperLayout === 'vitrines_all' || style === 'frame_glass';
      const isLift = upperLayout === 'horizontal_lift';

      if (isOpenShelf) {
        // Warm floating wood open shelves with ceramics & herbs!
        [upperBot + 0.02, 1.76, 2.04].forEach((sy, sIdx) => {
          sb.addBox({ group: 'Kitchen_Upper_Cabinets', tex: 'oak_warm', color: [1, 1, 1], rough: 0.48 }, 0.015, sy, z0 + 0.01, upperDepth - 0.06, sy + 0.032, z1 - 0.01);
          if (showDecor && sIdx < 2) {
            sb.addDishes(0.16, sy + 0.032, (z0 + z1) * 0.5, 3);
            if (sIdx === 0 && idx === upperRanges.length - 1) sb.addPlant(0.16, sy + 0.032, z1 - 0.14, 0.72, [0.95, 0.95, 0.94]);
          }
        });
      } else {
        // Hollow interior cabinet box with shelves & dishes!
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', tex: 'cab_inner', color: isVit ? [0.24, 0.22, 0.20] : [0.94, 0.94, 0.93], rough: 0.6 }, 0, upperBot, z0, 0.025, upperTop, z1);
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: carcassRGB, rough: 0.55 }, 0, upperBot, z0, upperDepth, upperBot + 0.02, z1);
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: carcassRGB, rough: 0.55 }, 0, upperTop - 0.02, z0, upperDepth, upperTop, z1);
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: carcassRGB, rough: 0.55 }, 0, upperBot, z0, upperDepth, upperTop, z0 + 0.02);
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: carcassRGB, rough: 0.55 }, 0, upperBot, z1 - 0.02, upperDepth, upperTop, z1);
        if (isVit) {
          sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: [0.95, 0.90, 0.80], emissive: [0.32, 0.26, 0.16], rough: 0.5, faces: '+x' }, 0.026, upperBot + 0.03, z0 + 0.03, 0.032, upperTop - 0.03, z1 - 0.03);
        }
        [1.72, 1.94].forEach(sy => {
          sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: isVit ? [0.88, 0.92, 0.95] : [0.93, 0.92, 0.90], opacity: isVit ? 0.55 : 1, rough: 0.2 }, 0.03, sy, z0 + 0.025, upperDepth - 0.03, sy + 0.012, z1 - 0.025);
          if (showDecor || isVit) sb.addDishes(0.17, sy + 0.012, (z0 + z1) * 0.5, 2);
        });

        if (isLift) {
          // Aventos double horizontal lift-up doors!
          const my = (upperBot + upperTop) * 0.5;
          sb.addDoorX(doorInfo, upperDepth, my, z0, upperTop, z1, 'upper_lift', handleInfo, { key: 'upper', type: 'rotZ', pivot: [upperDepth + 0.01, upperTop - 0.01, (z0 + z1) * 0.5], angle: 1.32 });
          sb.addDoorX(doorInfo, upperDepth, upperBot, z0, my, z1, 'upper_lift', handleInfo, { key: 'upper', type: 'rotZ', pivot: [upperDepth + 0.01, my - 0.01, (z0 + z1) * 0.5], angle: 1.25 });
        } else if (isVit) {
          const isAlum = style === 'frame_glass';
          const fRgb = isAlum ? [0.10, 0.10, 0.12] : upperRGB;
          const mid = (z0 + z1) * 0.5;
          sb.setAnim({ key: 'upper', type: 'rotY', pivot: [upperDepth + 0.01, upperBot, z0 + 0.01], angle: 1.42 });
          const fw = isAlum ? 0.026 : 0.048;
          sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: fRgb, rough: 0.30, metal: isAlum ? 0.7 : 0 }, upperDepth, upperBot, z0, upperDepth + 0.018, upperBot + fw, z1);
          sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: fRgb, rough: 0.30, metal: isAlum ? 0.7 : 0 }, upperDepth, upperTop - fw, z0, upperDepth + 0.018, upperTop, z1);
          sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: fRgb, rough: 0.30, metal: isAlum ? 0.7 : 0 }, upperDepth, upperBot, z0, upperDepth + 0.018, upperTop, z0 + fw);
          sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: fRgb, rough: 0.30, metal: isAlum ? 0.7 : 0 }, upperDepth, upperBot, z1 - fw, upperDepth + 0.018, upperTop, z1);
          if (!isAlum) sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: fRgb, rough: 0.35 }, upperDepth, upperBot + fw, mid - 0.012, upperDepth + 0.014, upperTop - fw, mid + 0.012);
          sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: isAlum ? [0.22, 0.25, 0.28] : [0.86, 0.92, 0.96], opacity: isAlum ? 0.38 : 0.22, rough: 0.08, noDepthWrite: true }, upperDepth + 0.004, upperBot + fw, z0 + fw, upperDepth + 0.008, upperTop - fw, z1 - fw);
          sb.setAnim(null);
        } else {
          if (z1 - z0 > 0.56) {
            const mid = (z0 + z1) * 0.5;
            sb.addDoorX(doorInfo, upperDepth, upperBot, z0, upperTop, mid, 'upper_right', handleInfo, { key: 'upper', type: 'rotY', pivot: [upperDepth + 0.01, upperBot, z0 + 0.01], angle: 1.42 });
            sb.addDoorX(doorInfo, upperDepth, upperBot, mid, upperTop, z1, 'upper_left', handleInfo, { key: 'upper', type: 'rotY', pivot: [upperDepth + 0.01, upperBot, z1 - 0.01], angle: -1.42 });
          } else {
            sb.addDoorX(doorInfo, upperDepth, upperBot, z0, upperTop, z1, 'upper_right', handleInfo, { key: 'upper', type: 'rotY', pivot: [upperDepth + 0.01, upperBot, z0 + 0.01], angle: 1.42 });
          }
        }
      }
    });

    // Mezzanine row (animated upward lift-up!)
    if (!isOld && upperLayout !== 'standard') {
      const mezzD = (upperLayout === 'deep_mezz' || isTower) ? 0.56 : upperDepth;
      sb.addHit('mezz', 'open', 'Антресоли (открыть вверх)', 0, upperTop, uStartZ, mezzD + 0.06, mezzTop, uEndZ);
      sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: [0.92, 0.91, 0.89], rough: 0.6 }, 0, upperTop, uStartZ, 0.025, mezzTop, uEndZ);
      sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: mezzRGB, rough: 0.42 }, 0, upperTop, uStartZ, mezzD, upperTop + 0.02, uEndZ);
      sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: mezzRGB, rough: 0.42 }, 0, mezzTop - 0.02, uStartZ, mezzD, mezzTop, uEndZ);
      for (let z = uStartZ; z < uEndZ - 0.08; z += 0.58) {
        const mz1 = Math.min(uEndZ, z + 0.58);
        sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: mezzRGB, rough: 0.48 }, 0, upperTop, z, mezzD, mezzTop, z + 0.02);
        sb.addBox({ group: 'Curtains_Decor', color: [0.78, 0.72, 0.64], rough: 0.75 }, 0.08, upperTop + 0.025, z + 0.08, Math.min(mezzD - 0.06, 0.34), mezzTop - 0.08, mz1 - 0.08);
        sb.addDoorX(doorInfo, mezzD, upperTop, z, mezzTop, mz1, 'mezz_upper', handleInfo, { key: 'mezz', type: 'rotZ', pivot: [mezzD + 0.01, mezzTop - 0.01, (z + mz1) * 0.5], angle: 1.25 });
      }
      sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: style === 'vitrine' || style === 'shaker' ? trimRGB : [0.09, 0.09, 0.11], rough: 0.5 }, 0, mezzTop, 0.12, mezzD - 0.02, H, uEndZ);
    }

    // Hood above cooktop
    const hoodRGB = isOld ? [0.95, 0.95, 0.94] : hex(hoodObj.color);
    const hoodType = isOld ? 'chimney' : cfg.hood;
    if (hoodType === 'integrated') {
      sb.addBox({ group: 'Kitchen_Upper_Cabinets', color: carcassRGB, rough: 0.55 }, 0, upperBot + 0.06, cookZ0, upperDepth, upperTop, cookZ1);
      sb.addDoorX(doorInfo, upperDepth, upperBot + 0.06, cookZ0, upperTop, (cookZ0 + cookZ1) * 0.5, 'upper_right', handleInfo, { key: 'upper', type: 'rotY', pivot: [upperDepth + 0.01, upperBot + 0.06, cookZ0 + 0.01], angle: 1.35 });
      sb.addDoorX(doorInfo, upperDepth, upperBot + 0.06, (cookZ0 + cookZ1) * 0.5, upperTop, cookZ1, 'upper_left', handleInfo, { key: 'upper', type: 'rotY', pivot: [upperDepth + 0.01, upperBot + 0.06, cookZ1 - 0.01], angle: -1.35 });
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

    // Countertop decor (espresso machine, kettle, canisters)
    if (showDecor) {
      const decZ = Math.max(cookZ1 + 0.30, Math.min(sinkZ0 - 0.35, 2.02));
      if (Math.abs(decZ - sinkZ0) > 0.28 && Math.abs(decZ - cookZ1) > 0.22) {
        sb.addBox({ group: 'Curtains_Decor', color: [0.10, 0.10, 0.12], rough: 0.28, metal: 0.30 }, 0.08, cTopY, decZ, 0.24, cTopY + 0.28, decZ + 0.16);
        sb.addBox({ group: 'Curtains_Decor', color: [0.76, 0.78, 0.80], rough: 0.20, metal: 0.85 }, 0.24, cTopY, decZ, 0.35, cTopY + 0.025, decZ + 0.16);
        sb.addCylinder({ group: 'Curtains_Decor', color: [0.10, 0.10, 0.12], rough: 0.28, metal: 0.4 }, 0.25, cTopY + 0.08, decZ - 0.20, 0.062, 0.072, 0.16, 14, 'y');
      }
      sb.addCylinder({ group: 'Curtains_Decor', color: [0.95, 0.95, 0.94], rough: 0.3 }, 0.16, cTopY + 0.065, Math.min(cookZ1 + 0.22, sinkZ0 - 0.50), 0.044, 0.044, 0.13, 10, 'y');
    }

    // ------------------- F. UNDER-TV ZONE (EMPTY BY DEFAULT!) -------------------
    if (tvZone === 'old_fridge') {
      sb.addShadow(0.74, L - 0.61, 1.40, L, 0.65);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.95, 0.95, 0.94], rough: 0.26 }, 0.78, 0.0, L - 0.57, 1.36, 0.85, L - 0.02);
    } else if (tvZone === 'console') {
      sb.addShadow(0.66, L - 0.39, 1.58, L, 0.42);
      sb.addBox({ group: 'Under_TV_Zone', color: lowerRGB, rough: 0.42 }, 0.68, 0.38, L - 0.34, 1.54, 0.72, L);
      sb.addBox({ group: 'Under_TV_Zone', color: upperRGB, rough: 0.32 }, 0.68, 0.72, L - 0.35, 1.54, 0.748, L);
      sb.addBox({ group: 'Lighting', color: [1, 0.95, 0.86], emissive: [0.95, 0.84, 0.62], rough: 0.2 }, 0.74, 0.372, L - 0.21, 1.48, 0.38, L - 0.17);
    } else if (isLShape) {
      sb.addShadow(0.0, L - 0.49, 1.62, L, 0.52);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.12, 0.12, 0.14], rough: 0.55 }, 0.0, 0, L - 0.37, 1.54, toeH, L);
      sb.addBox({ group: 'Under_TV_Zone', color: lowerRGB, rough: 0.44 }, 0.0, toeH, L - 0.42, 1.56, counterY, L);
      sb.addBox({ group: 'Under_TV_Zone', tex: counter.tex, color: [1, 1, 1], rough: counter.rough, uvScale: counter.scale }, 0.0, counterY, L - 0.45, 1.58, cTopY, L);
      sb.addBox({ group: 'Under_TV_Zone', tex: back.tex, color: [1, 1, 1], rough: back.rough, uvScale: back.scale, faces: '-z' }, 0.0, cTopY, L - 0.016, 1.56, 1.24, L);
    } else if (tvZone === 'slats') {
      sb.addBox({ group: 'Under_TV_Zone', wallTag: 'front', tex: 'slats', color: [1, 1, 1], rough: 0.55, uvScale: 1.6 }, 0.64, 0.075, L - 0.035, 1.60, H, L);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.10, 0.10, 0.12], rough: 0.38 }, 0.66, 0.72, L - 0.29, 1.58, 0.78, L - 0.03);
    } else if (tvZone === 'coffeebar') {
      sb.addShadow(0.66, L - 0.40, 1.58, L, 0.50);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.09, 0.09, 0.11], rough: 0.45 }, 0.69, 0, L - 0.32, 1.53, 0.09, L);
      sb.addBox({ group: 'Under_TV_Zone', color: upperRGB, rough: 0.36 }, 0.66, 0.09, L - 0.36, 1.56, 0.84, L);
      sb.addBox({ group: 'Under_TV_Zone', tex: counter.tex, color: [1, 1, 1], rough: counter.rough, uvScale: counter.scale }, 0.66, 0.84, L - 0.38, 1.56, 0.872, L);
      sb.addBox({ group: 'Under_TV_Zone', color: [0.95, 0.95, 0.94], rough: 0.25 }, 0.78, 0.872, L - 0.21, 0.94, 1.12, L - 0.07);
      sb.addBox({ group: 'Under_TV_Zone', wallTag: 'front', color: lowerRGB, rough: 0.4 }, 0.72, 1.94, L - 0.21, 1.52, 1.97, L);
    }
    sb.setMirror(false);

    // ------------------- G. 14 DISTINCT 3D LIGHT FIXTURES -------------------
    const pIt = items.pendant || { x: tableIt.x, z: tableIt.z, visible: true };
    const px = pIt.x, pz = pIt.z;
    const pend = isOld ? 'old_green' : (cfg.pendant || 'ring_black');
    if (pIt.visible !== false) drawPendant(px, pz, pend);

    // Recessed anti-glare ceiling spots
    [[0.98, 0.95], [0.98, 1.85], [0.98, 2.85], [2.10, 1.00], [2.10, 2.95]].forEach(([sx, sz]) => {
      if (sx < W - 0.25 && sz < L - 0.25) {
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: isOld ? [0.94, 0.94, 0.94] : [0.09, 0.09, 0.10], rough: 0.4 }, sx, H - 0.008, sz, 0.052, 0.052, 0.016, 12, 'y');
        sb.addCylinder({ group: 'Lighting', wallTag: 'ceiling', color: [1, 0.96, 0.88], emissive: isDay ? [0.22, 0.22, 0.20] : [0.95, 0.88, 0.72], rough: 0.2 }, sx, H - 0.015, sz, 0.034, 0.034, 0.006, 12, 'y');
      }
    });

    // Pins & Dims
    const sideX = isMirror ? W - 0.32 : 0.32;
    sb.pins = [
      { pos: [fridgeIt.x, 2.08, fridgeIt.z], text: 'Bosch (остаётся)', cls: 'pin-keep' },
      { pos: [tableIt.x, 0.96, tableIt.z], text: 'Стол', cls: 'pin-keep' },
      { pos: [sofaIt.x, 0.98, sofaIt.z], text: CAT.SOFA_MODELS[sofaModel].name, cls: 'pin-new' },
      { pos: [sideX, 1.08, (sinkZ0 + sinkZ1) * 0.5], text: 'Мойка', cls: 'pin-new' },
      { pos: [sideX, 1.08, cookZ0 + 0.30], text: isTower ? 'Индукция + пенал' : 'Индукция и духовка', cls: 'pin-new' }
    ];
    if (dwObj.width > 0) {
      const dz = isCompactDW ? (sinkZ0 + sinkZ1) * 0.5 : (dwZ0 + dwZ1) * 0.5;
      sb.pins.push({ pos: [sideX + (isMirror ? -0.15 : 0.15), 0.72, dz], text: `ПММ ${dwObj.width * 100 | 0} см`, cls: 'pin-free' });
    }
    sb.dims = [
      { pos: [0.25, 0.08, L * 0.5], text: `${L.toFixed(2)} м` },
      { pos: [W * 0.5, 0.08, 0.16], text: `${W.toFixed(2)} м` },
      { pos: [W - 0.15, H * 0.5, 0.12], text: `H ${H.toFixed(2)} м` },
      { pos: [sideX, 0.96, 0.08], text: '60 см' }
    ];
    return sb;
  }

  const VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUv;
    uniform mat4 uVP;
    uniform mat4 uModel;
    varying vec3 vPos;
    varying vec3 vNorm;
    varying vec2 vUv;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vPos = wp.xyz;
      vNorm = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * aNorm;
      vUv = aUv;
      gl_Position = uVP * wp;
    }
  `;
  const FS = `
    precision mediump float;
    varying vec3 vPos;
    varying vec3 vNorm;
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform vec3 uColor, uEmissive, uCamPos, uKeyDir, uKeyCol, uSkyCol, uGndCol, uRoom;
    uniform float uRough, uMetal, uOpacity, uIsShadow;
    uniform vec3 uPtPos[4], uPtCol[4];
    uniform float uPtPow[4];
    void main() {
      vec4 t = texture2D(uTex, vUv);
      if (uIsShadow > 0.5) { gl_FragColor = vec4(0.02, 0.02, 0.03, t.a * uOpacity); return; }
      vec3 N = normalize(vNorm + vec3(0.0, 0.00001, 0.0));
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCamPos - vPos + vec3(0.00001, 0.00001, 0.00001));
      vec3 albedo = uColor * t.rgb;
      float aoX = smoothstep(0.0, 0.34, vPos.x) * smoothstep(0.0, 0.34, uRoom.x - vPos.x);
      float aoZ = smoothstep(0.0, 0.34, vPos.z) * smoothstep(0.0, 0.34, uRoom.z - vPos.z);
      float aoY = smoothstep(0.0, 0.26, vPos.y) * smoothstep(0.0, 0.26, uRoom.y - vPos.y);
      float ao = mix(0.68, 1.0, (aoX * 0.45 + 0.55) * (aoZ * 0.45 + 0.55) * (aoY * 0.55 + 0.45));
      vec3 lit = albedo * mix(uGndCol, uSkyCol, N.y * 0.5 + 0.5) * ao;
      float ndl = max(dot(N, uKeyDir), 0.0);
      vec3 Hk = normalize(uKeyDir + V + vec3(0.0, 0.00001, 0.0));
      float shin = mix(104.0, 8.0, clamp(uRough, 0.04, 1.0));
      float spS = mix(0.46, 0.04, uRough) * mix(1.0, 1.85, uMetal);
      vec3 spT = mix(vec3(1.0), albedo, uMetal);
      lit += (albedo * (1.0 - uMetal * 0.65) * ndl + spT * pow(max(dot(N, Hk), 0.0001), shin) * spS) * uKeyCol;
      for (int i = 0; i < 4; i++) {
        vec3 Lv = uPtPos[i] - vPos;
        float dist = length(Lv);
        vec3 L = Lv / max(dist, 0.001);
        float att = uPtPow[i] / (1.0 + 0.40 * dist * dist);
        vec3 Hp = normalize(L + V + vec3(0.0, 0.00001, 0.0));
        float sp = pow(max(dot(N, Hp), 0.0001), shin) * spS * 0.78;
        lit += (albedo * (1.0 - uMetal * 0.55) * max(dot(N, L), 0.0) + spT * sp) * uPtCol[i] * att;
      }
      float fres = pow(max(1.0 - max(dot(N, V), 0.0), 0.0001), 3.6);
      lit += uSkyCol * fres * mix(0.24, 0.02, uRough) * (1.0 + uMetal * 0.4);
      lit += uEmissive;
      vec3 col = lit / (lit + vec3(0.95)) * 1.32;
      col = pow(max(col, vec3(0.0001)), vec3(0.96));
      gl_FragColor = vec4(col, t.a * uOpacity);
    }
  `;

  function createEngine(canvas, pinLayer) {
    const isMobile = (typeof navigator !== 'undefined') && (
      /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '') ||
      (navigator.maxTouchPoints > 1 && Math.min(window.screen.width || 1000, window.screen.height || 1000) < 900)
    );
    const glOptsList = [
      ['webgl', { antialias: !isMobile, alpha: false, preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: false }],
      ['webgl', { antialias: false, preserveDrawingBuffer: true }],
      ['webgl', { antialias: false }],
      ['experimental-webgl', { antialias: false, preserveDrawingBuffer: true }],
      ['experimental-webgl', { antialias: false }]
    ];
    let gl = null;
    for (let i = 0; i < glOptsList.length; i++) {
      try { gl = canvas.getContext(glOptsList[i][0], glOptsList[i][1]); } catch {}
      if (gl) break;
    }
    if (!gl) return null;

    let lastShaderErr = '';
    const comp = (t, s) => {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        lastShaderErr = gl.getShaderInfoLog(sh) || 'Shader compile failed';
        console.error('Shader error:', lastShaderErr);
      }
      return sh;
    };
    const prog = gl.createProgram();
    const vs = comp(gl.VERTEX_SHADER, VS);
    const fs = comp(gl.FRAGMENT_SHADER, FS);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog) || lastShaderErr);
      return null;
    }
    const L = {
      aPos: gl.getAttribLocation(prog, 'aPos'), aNorm: gl.getAttribLocation(prog, 'aNorm'), aUv: gl.getAttribLocation(prog, 'aUv'),
      uVP: gl.getUniformLocation(prog, 'uVP'), uModel: gl.getUniformLocation(prog, 'uModel'),
      uTex: gl.getUniformLocation(prog, 'uTex'), uColor: gl.getUniformLocation(prog, 'uColor'),
      uEmissive: gl.getUniformLocation(prog, 'uEmissive'), uRough: gl.getUniformLocation(prog, 'uRough'),
      uMetal: gl.getUniformLocation(prog, 'uMetal'), uOpacity: gl.getUniformLocation(prog, 'uOpacity'),
      uCamPos: gl.getUniformLocation(prog, 'uCamPos'), uKeyDir: gl.getUniformLocation(prog, 'uKeyDir'),
      uKeyCol: gl.getUniformLocation(prog, 'uKeyCol'), uSkyCol: gl.getUniformLocation(prog, 'uSkyCol'),
      uGndCol: gl.getUniformLocation(prog, 'uGndCol'), uRoom: gl.getUniformLocation(prog, 'uRoom'),
      uPtPos: gl.getUniformLocation(prog, 'uPtPos[0]') || gl.getUniformLocation(prog, 'uPtPos'),
      uPtCol: gl.getUniformLocation(prog, 'uPtCol[0]') || gl.getUniformLocation(prog, 'uPtCol'),
      uPtPow: gl.getUniformLocation(prog, 'uPtPow[0]') || gl.getUniformLocation(prog, 'uPtPow'),
      uIsShadow: gl.getUniformLocation(prog, 'uIsShadow')
    };
    const textures = window.TEXTURE_ENGINE.createLibrary(gl);
    const IDENT = Mat4.identity();
    let contextLost = false;
    let lastPinHtml = '';
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); contextLost = true; }, false);
    canvas.addEventListener('webglcontextrestored', () => { contextLost = false; rebuildCurrent(); }, false);

    const CAMS = {
      hero:    { target: [1.38, 0.96, 1.75], yaw: 0.04,  pitch: 0.40, dist: 3.38 },
      kitchen: { target: [0.35, 1.24, 1.92], yaw: 1.54,  pitch: 0.18, dist: 2.02 },
      dw:      { target: [0.46, 0.52, 2.65], yaw: 1.15,  pitch: 0.28, dist: 1.48 },
      dining:  { target: [1.56, 1.06, 2.58], yaw: -2.74, pitch: 0.18, dist: 2.52 },
      tv:      { target: [1.14, 1.12, 3.55], yaw: 3.14,  pitch: 0.16, dist: 2.02 },
      sink:    { target: [0.30, 0.92, 3.22], yaw: 1.22,  pitch: 0.48, dist: 1.15 },
      stove:   { target: [0.32, 1.02, 0.95], yaw: 1.82,  pitch: 0.34, dist: 1.28 },
      window:  { target: [1.38, 1.04, 3.15], yaw: 3.10,  pitch: 0.26, dist: 3.65 },
      top:     { target: [1.42, 0.25, 1.82], yaw: 0.01,  pitch: 1.24, dist: 5.20 }
    };

    const st = {
      lighting: 'evening', wallMode: 'auto', decor: true, pins: false, dims: false, oldMode: false,
      mode: 'orbit', // 'orbit' | 'move' | 'open'
      hasCustomWall: false, hasCustomFacade: false,
      room: DEFAULT_ROOM,
      roomType: 'kitchen',
      layout: window.KITCHEN_CATALOG.cloneDefaultLayout(),
      keepFlags: { fridge: true, table: true, tv: true },
      openTargets: { dw: 0, oven: 0, mw: 0, fridge_top: 0, fridge_bot: 0, upper: 0, mezz: 0, sink_cab: 0, drawers: 0, balcony_door: 0, entry_door: 0 },
      openCurr:    { dw: 0, oven: 0, mw: 0, fridge_top: 0, fridge_bot: 0, upper: 0, mezz: 0, sink_cab: 0, drawers: 0, balcony_door: 0, entry_door: 0 },
      gpu: [], scene: null, cfg: null, lastVP: null, lastInvVP: null,
      yaw: CAMS.hero.yaw, pitch: CAMS.hero.pitch, dist: CAMS.hero.dist, target: [...CAMS.hero.target],
      tYaw: CAMS.hero.yaw, tPitch: CAMS.hero.pitch, tDist: CAMS.hero.dist, tTarget: [...CAMS.hero.target],
      hoverLabel: '', hoverX: 0, hoverY: 0, selectedItem: null
    };

    function rebuildCurrent() {
      if (!st.cfg) return;
      upload(buildScene(st.cfg, {
        lighting: st.lighting, decor: st.decor, oldMode: st.oldMode,
        hasCustomWall: st.hasCustomWall, hasCustomFacade: st.hasCustomFacade,
        room: st.room, roomType: st.roomType, layout: st.layout, keepFlags: st.keepFlags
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
      if (opts.roomType !== undefined) st.roomType = opts.roomType;
      if (opts.layout !== undefined) st.layout = opts.layout;
      if (opts.keepFlags !== undefined) st.keepFlags = opts.keepFlags;
      if (opts.mode !== undefined) st.mode = opts.mode;
      if (opts.openState) {
        Object.keys(opts.openState).forEach(k => {
          if (k in st.openTargets) st.openTargets[k] = opts.openState[k];
        });
      }
      if (opts.selectedItem !== undefined) st.selectedItem = opts.selectedItem;
      rebuildCurrent();
    }

    function setOpenState(map, instant = false) {
      Object.keys(map).forEach(k => {
        if (k in st.openTargets) {
          st.openTargets[k] = Math.max(0, Math.min(1, map[k]));
          if (instant) st.openCurr[k] = st.openTargets[k];
        }
      });
    }

    function setMode(m) {
      st.mode = m;
      canvas.style.cursor = m === 'move' ? 'move' : (m === 'open' ? 'pointer' : 'grab');
    }

    function setCam(id, instant = false) {
      const p = CAMS[id]; if (!p) return;
      const mir = st.layout && st.layout.kitchenSide === 'right';
      const W = st.room.W;
      let yaw = p.yaw;
      let tx = p.target[0];
      if (mir && (id === 'kitchen' || id === 'dw' || id === 'sink' || id === 'stove')) {
        tx = W - tx; yaw = -yaw;
      }
      st.tYaw = yaw; st.tPitch = p.pitch; st.tDist = p.dist; st.tTarget = [tx, p.target[1], p.target[2]];
      if (instant) { st.yaw = yaw; st.pitch = p.pitch; st.dist = p.dist; st.target = [tx, p.target[1], p.target[2]]; }
    }

    function hideTag(tag, cp) {
      if (!tag) return false;
      if (st.wallMode === 'closed') return false;
      if (st.wallMode === 'open') return tag === 'ceiling' || tag === 'front';
      if (tag === 'ceiling') return cp[1] > st.room.H - 0.22;
      if (tag === 'front') return cp[2] > st.room.L + 0.08;
      if (tag === 'back') return cp[2] < -0.08;
      if (tag === 'right') return cp[0] > st.room.W + 0.12;
      if (tag === 'left') return cp[0] < -0.12;
      return false;
    }

    function drawOnce(skipPins = false, customSize = null) {
      if (!st.scene || contextLost) return;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const cw = customSize ? customSize[0] : (canvas.clientWidth || 360);
      const ch = customSize ? customSize[1] : (canvas.clientHeight || 420);
      const maxDim = isMobile ? 1280 : 2560;
      const scaleCap = Math.min(1, maxDim / Math.max(cw * dpr, ch * dpr));
      const rw = Math.max(1, Math.floor(cw * dpr * scaleCap));
      const rh = Math.max(1, Math.floor(ch * dpr * scaleCap));
      if (canvas.width !== rw || canvas.height !== rh) { canvas.width = rw; canvas.height = rh; }
      gl.viewport(0, 0, rw, rh);
      const cc = st.clearColor || [0.91, 0.905, 0.89];
      gl.clearColor(cc[0], cc[1], cc[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const cp = [
        st.target[0] + Math.sin(st.yaw) * Math.cos(st.pitch) * st.dist,
        st.target[1] + Math.sin(st.pitch) * st.dist,
        st.target[2] + Math.cos(st.yaw) * Math.cos(st.pitch) * st.dist
      ];
      const vp = Mat4.multiply(Mat4.perspective(50 * Math.PI / 180, rw / rh, 0.08, 40), Mat4.lookAt(cp, st.target, [0, 1, 0]));
      st.lastVP = vp;
      st.lastInvVP = Mat4.invert(vp);

      gl.useProgram(prog);
      gl.uniformMatrix4fv(L.uVP, false, vp);
      gl.uniform3fv(L.uCamPos, cp);
      gl.uniform3fv(L.uRoom, [st.room.W, st.room.H, st.room.L]);

      const lm = st.lighting;
      if (lm === 'day') {
        gl.uniform3fv(L.uKeyDir, [0.22, 0.56, -0.79]); gl.uniform3fv(L.uKeyCol, [0.76, 0.78, 0.80]);
        gl.uniform3fv(L.uSkyCol, [0.72, 0.76, 0.82]); gl.uniform3fv(L.uGndCol, [0.38, 0.37, 0.35]);
        gl.uniform3fv(L.uPtPos, new Float32Array([1.25, 1.65, 0.55, 1.72, 1.85, 2.00, 0.48, 1.40, 1.60, 0.48, 1.40, 2.95]));
        gl.uniform3fv(L.uPtCol, new Float32Array([0.92, 0.96, 1, 1, 0.96, 0.90, 1, 0.92, 0.78, 1, 0.92, 0.78]));
        gl.uniform1fv(L.uPtPow, new Float32Array([1.35, 0.55, 0.38, 0.38]));
      } else if (lm === 'cozy') {
        gl.uniform3fv(L.uKeyDir, [0.35, 0.80, 0.48]); gl.uniform3fv(L.uKeyCol, [0.16, 0.14, 0.12]);
        gl.uniform3fv(L.uSkyCol, [0.24, 0.22, 0.21]); gl.uniform3fv(L.uGndCol, [0.14, 0.12, 0.10]);
        gl.uniform3fv(L.uPtPos, new Float32Array([1.72, 1.72, 2.00, 0.52, 1.38, 1.40, 0.52, 1.38, 2.85, 1.12, 1.20, 3.05]));
        gl.uniform3fv(L.uPtCol, new Float32Array([1.0, 0.72, 0.42, 1.0, 0.74, 0.44, 1.0, 0.74, 0.44, 0.85, 0.74, 0.60]));
        gl.uniform1fv(L.uPtPow, new Float32Array([1.85, 1.05, 1.05, 0.55]));
      } else if (lm === 'bright') {
        gl.uniform3fv(L.uKeyDir, [0.25, 0.86, 0.42]); gl.uniform3fv(L.uKeyCol, [0.58, 0.59, 0.62]);
        gl.uniform3fv(L.uSkyCol, [0.64, 0.66, 0.70]); gl.uniform3fv(L.uGndCol, [0.34, 0.34, 0.34]);
        gl.uniform3fv(L.uPtPos, new Float32Array([1.72, 1.78, 2.00, 0.55, 1.42, 1.40, 0.55, 1.42, 2.85, 1.40, 1.40, 3.00]));
        gl.uniform3fv(L.uPtCol, new Float32Array([1.0, 0.98, 0.96, 0.98, 0.98, 1.0, 0.98, 0.98, 1.0, 0.96, 0.97, 1.0]));
        gl.uniform1fv(L.uPtPow, new Float32Array([1.50, 0.92, 0.92, 0.55]));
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
        const mod = m.anim ? Mat4.fromAnim(m.anim, st.openCurr[m.anim.key] || 0) : IDENT;
        gl.uniformMatrix4fv(L.uModel, false, mod);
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

      if (pinLayer && !skipPins) {
        let html = '';
        if (st.pins || st.dims || st.hoverLabel) {
          const items = [];
          if (st.pins) items.push(...st.scene.pins);
          if (st.dims) items.push(...st.scene.dims.map(d => ({ ...d, cls: 'pin-dim' })));
          html = items.map(it => {
            const p = Mat4.project(vp, it.pos, canvas.clientWidth, canvas.clientHeight);
            return p ? `<div class="pin-badge ${it.cls}" style="left:${p.x.toFixed(1)}px;top:${p.y.toFixed(1)}px">${it.text}</div>` : '';
          }).join('');
          if (st.hoverLabel) {
            html += `<div class="pin-hover" style="left:${st.hoverX.toFixed(0)}px;top:${(st.hoverY - 18).toFixed(0)}px">${st.hoverLabel}</div>`;
          }
        }
        if (html !== lastPinHtml) {
          pinLayer.innerHTML = html;
          lastPinHtml = html;
        }
      }
    }

    function pickAt(clientX, clientY, kindFilter) {
      if (!st.scene || !st.lastInvVP) return null;
      const r = canvas.getBoundingClientRect();
      const nx = ((clientX - r.left) / r.width) * 2 - 1;
      const ny = 1 - ((clientY - r.top) / r.height) * 2;
      const ray = Mat4.screenRay(st.lastInvVP, nx, ny);
      let best = null, bestT = 1e9;
      for (const b of st.scene.hitBoxes) {
        if (kindFilter && b.kind !== kindFilter) continue;
        const t = rayAABB(ray, b);
        if (t !== null && t < bestT) { bestT = t; best = b; }
      }
      return best;
    }

    function floorHit(clientX, clientY, planeY = 0) {
      if (!st.lastInvVP) return null;
      const r = canvas.getBoundingClientRect();
      const nx = ((clientX - r.left) / r.width) * 2 - 1;
      const ny = 1 - ((clientY - r.top) / r.height) * 2;
      const ray = Mat4.screenRay(st.lastInvVP, nx, ny);
      if (Math.abs(ray.d[1]) < 1e-4) return null;
      const t = (planeY - ray.o[1]) / ray.d[1];
      if (t <= 0) return null;
      return [ray.o[0] + ray.d[0] * t, ray.o[2] + ray.d[2] * t];
    }

    let rafId = 0, running = true;
    function loop() {
      if (!running) return;
      const e = 0.14;
      st.yaw += (st.tYaw - st.yaw) * e;
      st.pitch += (st.tPitch - st.pitch) * e;
      st.dist += (st.tDist - st.dist) * e;
      for (let i = 0; i < 3; i++) st.target[i] += (st.tTarget[i] - st.target[i]) * e;
      // Smoothly animate every door / drawer / dishwasher / fridge!
      const ae = 0.12;
      Object.keys(st.openTargets).forEach(k => {
        const diff = st.openTargets[k] - st.openCurr[k];
        st.openCurr[k] = Math.abs(diff) < 0.002 ? st.openTargets[k] : st.openCurr[k] + diff * ae;
      });
      drawOnce();
      rafId = requestAnimationFrame(loop);
    }

    // Orbit + Direct 3D Open/Close + Direct 3D Move!
    if (pinLayer !== false) {
      let drag = false, pan = false, draggingItem = null, dragOff = [0, 0];
      let downX = 0, downY = 0, lx = 0, ly = 0, pd = 0, moved = false;

      canvas.addEventListener('contextmenu', e => e.preventDefault());
      canvas.addEventListener('pointerdown', e => {
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        downX = lx = e.clientX; downY = ly = e.clientY; moved = false;
        if (st.mode === 'move' && e.button === 0) {
          const hit = pickAt(e.clientX, e.clientY, 'move');
          if (hit) {
            draggingItem = hit.id;
            const fp = floorHit(e.clientX, e.clientY, hit.id === 'tv' ? 1.52 : 0);
            const it = st.layout.items[hit.id];
            if (fp && it) dragOff = [it.x - fp[0], it.z - fp[1]];
            canvas.dispatchEvent(new CustomEvent('itemselect', { detail: { id: hit.id } }));
            return;
          }
        }
        drag = true; pan = (e.button === 2 || e.shiftKey);
      });

      canvas.addEventListener('pointermove', e => {
        const rect = canvas.getBoundingClientRect();
        if (draggingItem) {
          const fp = floorHit(e.clientX, e.clientY, draggingItem === 'tv' ? 1.52 : 0);
          if (fp && st.layout.items[draggingItem]) {
            const nx = Math.max(0.22, Math.min(st.room.W - 0.22, fp[0] + dragOff[0]));
            const nz = Math.max(0.22, Math.min(st.room.L - 0.22, fp[1] + dragOff[1]));
            const it = st.layout.items[draggingItem];
            it.x = Math.round(nx * 20) / 20;
            it.z = Math.round(nz * 20) / 20;
            if (draggingItem === 'table') {
              st.layout.items.pendant = { ...(st.layout.items.pendant || {}), x: it.x, z: it.z, visible: true };
            }
            if (draggingItem === 'tv') {
              const dF = st.room.L - it.z, dR = st.room.W - it.x, dL = it.x;
              if (dR < dF && dR < dL) { it.wall = 'right'; it.x = st.room.W - 0.06; }
              else if (dL < dF && dL < dR) { it.wall = 'left'; it.x = 0.06; }
              else { it.wall = 'front'; it.z = st.room.L - 0.06; }
            }
            rebuildCurrent();
            canvas.dispatchEvent(new CustomEvent('layoutmove', { detail: { id: draggingItem, live: true } }));
          }
          return;
        }
        if (drag) {
          const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
          if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) moved = true;
          if (pan) {
            const sc = st.tDist * 0.0014, rx = Math.cos(st.tYaw), rz = -Math.sin(st.tYaw);
            st.tTarget[0] = Math.max(-0.5, Math.min(st.room.W + 0.5, st.tTarget[0] - dx * rx * sc));
            st.tTarget[2] = Math.max(-0.5, Math.min(st.room.L + 0.5, st.tTarget[2] - dx * rz * sc));
            st.tTarget[1] = Math.max(0.2, Math.min(2.3, st.tTarget[1] + dy * sc));
          } else {
            st.tYaw -= dx * 0.008;
            st.tPitch = Math.max(0.05, Math.min(1.42, st.tPitch + dy * 0.007));
          }
          canvas.dispatchEvent(new CustomEvent('orbitmove'));
          return;
        }
        // Hover tooltip hint in open / move modes
        if (st.mode === 'open' || st.mode === 'move') {
          const hit = pickAt(e.clientX, e.clientY, st.mode === 'move' ? 'move' : 'open');
          st.hoverLabel = hit ? hit.label : '';
          st.hoverX = e.clientX - rect.left;
          st.hoverY = e.clientY - rect.top;
          canvas.style.cursor = hit ? (st.mode === 'move' ? 'grab' : 'pointer') : 'default';
        } else {
          st.hoverLabel = '';
        }
      });

      const up = e => {
        if (draggingItem) {
          const doneId = draggingItem;
          draggingItem = null;
          canvas.dispatchEvent(new CustomEvent('layoutmove', { detail: { id: doneId, live: false } }));
          return;
        }
        if (drag && !moved && e && e.button === 0) {
          // Single click toggles open/close in 'open' mode (or smart quick-click on doors/DW/fridge in orbit mode!)
          const hitOpen = pickAt(e.clientX, e.clientY, 'open');
          if (hitOpen && (st.mode === 'open' || ['dw', 'fridge', 'oven', 'mw'].includes(hitOpen.id))) {
            canvas.dispatchEvent(new CustomEvent('doorclick', { detail: { id: hitOpen.id, label: hitOpen.label } }));
          }
        }
        drag = false; pan = false;
      };
      canvas.addEventListener('pointerup', up);
      canvas.addEventListener('pointercancel', () => { drag = false; pan = false; draggingItem = null; });
      canvas.addEventListener('pointerleave', () => { st.hoverLabel = ''; });
      canvas.addEventListener('wheel', e => {
        e.preventDefault(); st.tDist = Math.max(0.95, Math.min(8.2, st.tDist + e.deltaY * 0.0032));
      }, { passive: false });
      canvas.addEventListener('touchstart', e => {
        if (e.touches.length === 2) {
          drag = false; pan = false; draggingItem = null;
          pd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        }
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
      const lines = ['# Podbor Kuhon - 3D Model Export', `# Room: ${st.room.W}m x ${st.room.L}m x ${st.room.H}m`, ''];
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
      drawOnce(true);
      return canvas.toDataURL('image/png');
    }

    // Render any snapshot (Before/After laser scan) using THIS single WebGL context!
    function renderSnapshot2D(targetCanvas, snapCfg, snapOpts = {}) {
      if (!targetCanvas || contextLost) return;
      const ctx2 = targetCanvas.getContext('2d');
      if (!ctx2) return;
      const prevScene = st.scene, prevGpu = st.gpu;
      const prev = {
        cfg: st.cfg, lighting: st.lighting, wallMode: st.wallMode, decor: st.decor, oldMode: st.oldMode,
        room: st.room, roomType: st.roomType, layout: st.layout, keepFlags: st.keepFlags,
        yaw: st.yaw, pitch: st.pitch, dist: st.dist, target: [...st.target],
        openCurr: { ...st.openCurr }, clearColor: st.clearColor
      };
      // Build temp scene cleanly without deleting prevGpu yet
      st.gpu = [];
      const sb = buildScene(snapCfg, {
        lighting: snapOpts.lighting || 'evening',
        decor: snapOpts.decor !== false,
        oldMode: !!snapOpts.oldMode,
        clayMode: !!snapOpts.clayMode,
        hasCustomWall: st.hasCustomWall,
        hasCustomFacade: st.hasCustomFacade,
        room: snapOpts.room || DEFAULT_ROOM,
        roomType: snapOpts.roomType || 'kitchen',
        layout: snapOpts.layout || window.KITCHEN_CATALOG.cloneDefaultLayout(),
        keepFlags: snapOpts.keepFlags || { fridge: true, table: true, tv: true }
      });
      const tempGpu = sb.meshes.filter(m => m.idx.length > 0).map(m => {
        const buf = (t, a) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, a, gl.STATIC_DRAW); return b; };
        return {
          ...m, count: m.idx.length,
          vbP: buf(gl.ARRAY_BUFFER, new Float32Array(m.pos)),
          vbN: buf(gl.ARRAY_BUFFER, new Float32Array(m.norm)),
          vbU: buf(gl.ARRAY_BUFFER, new Float32Array(m.uv)),
          ib: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.idx))
        };
      });
      st.scene = sb; st.gpu = tempGpu;
      st.lighting = snapOpts.lighting || 'evening';
      st.wallMode = snapOpts.wallMode || 'auto'; st.oldMode = !!snapOpts.oldMode;
      st.clearColor = snapOpts.clearColor || null;
      st.room = snapOpts.room || DEFAULT_ROOM;
      st.layout = snapOpts.layout || window.KITCHEN_CATALOG.cloneDefaultLayout();
      Object.keys(st.openCurr).forEach(k => st.openCurr[k] = 0);
      const hc = snapOpts.cam || CAMS.hero;
      st.yaw = hc.yaw; st.pitch = hc.pitch; st.dist = hc.dist; st.target = [...hc.target];
      const tw = snapOpts.width || (isMobile ? 640 : 960), th = snapOpts.height || (isMobile ? 360 : 540);
      if (targetCanvas.width !== tw || targetCanvas.height !== th) { targetCanvas.width = tw; targetCanvas.height = th; }
      drawOnce(true, [tw, th]);
      ctx2.clearRect(0, 0, tw, th);
      ctx2.drawImage(canvas, 0, 0, tw, th);
      // Cleanup temp buffers & restore live state instantly
      tempGpu.forEach(g => { gl.deleteBuffer(g.vbP); gl.deleteBuffer(g.vbN); gl.deleteBuffer(g.vbU); gl.deleteBuffer(g.ib); });
      st.scene = prevScene; st.gpu = prevGpu;
      st.cfg = prev.cfg; st.lighting = prev.lighting; st.wallMode = prev.wallMode; st.decor = prev.decor; st.oldMode = prev.oldMode;
      st.room = prev.room; st.roomType = prev.roomType; st.layout = prev.layout; st.keepFlags = prev.keepFlags;
      st.yaw = prev.yaw; st.pitch = prev.pitch; st.dist = prev.dist; st.target = prev.target;
      st.openCurr = prev.openCurr; st.clearColor = prev.clearColor;
      drawOnce(true);
    }

    return { setScene, setCustomTexture, setOpenState, setMode, setCam, drawOnce, renderSnapshot2D, exportOBJ, snapshotPNG, stop: () => { running = false; cancelAnimationFrame(rafId); } };
  }

  return { createEngine, ROOM: DEFAULT_ROOM };
})();