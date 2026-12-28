/* ==========================================================================
   FLYTHROUGH 3D ENGINE — REAL-TIME WebGL1 («ВЫШЕ ОБЛАКОВ / МОСКВА-СИТИ»)
   Один непрерывный 3D-мир (НЕ слайдшоу и НЕ фото!):
     0.00–0.14  Полёт сквозь объёмные 3D-облака над вечерним Москва-Сити
     0.14–0.28  Наезд камеры прямо на светящийся этаж небоскрёба (LEVEL 12/18/28/42)
     0.28–0.42  Стройка/бетон + красная лазерная линия (в режиме «Освежение» — мягкое обновление)
     0.42–0.56  Изометрический 3D-макет всей квартиры: белый гипс → волна цветной отделки
     0.56–0.67  Пролёт внутрь гостиной (панорамные окна прямо на 3D-башни Сити!)
     0.67–0.77  Пролёт через кухню и столовую (остров Calacatta, 3D-рейки, кольцо LED)
     0.77–0.85  Пролёт по коридору-галерее (картина с тёплой подсветкой, рейки)
     0.85–0.92  Спальня (кровать, подсветка изголовья, панорамное окно с видом на Сити)
     0.92–0.97  Спа-ванная (подсвеченное зеркало LED, мраморная тумба, душ и ванна)
     0.97–1.00  Эффектный отлёт обратно на общий светящийся 3D-макет всей квартиры
   GLSL ES 1.00 safe: NO mat3(mat4), safe pow(max(..., 0.0001), ...) — runs smoothly on phones!
   ========================================================================== */

window.FLYTHROUGH_3D = (() => {
  'use strict';

  const FLOOR_TIERS = {
    start:     { level: 12, name: 'СТАРТ',    yPct: 0.36, accent: [0.85, 0.88, 0.92], wall: [0.95, 0.95, 0.94], low: [0.82, 0.80, 0.76], sofa: [0.46, 0.49, 0.54], floorTint: [0.82, 0.76, 0.68], bed: [0.80, 0.78, 0.74] },
    city:      { level: 18, name: 'СИТИ',     yPct: 0.50, accent: [0.95, 0.72, 0.38], wall: [0.93, 0.92, 0.90], low: [0.16, 0.17, 0.20], sofa: [0.22, 0.24, 0.28], floorTint: [0.76, 0.64, 0.52], bed: [0.30, 0.31, 0.35] },
    atelier:   { level: 28, name: 'АТЕЛЬЕ',   yPct: 0.66, accent: [0.88, 0.66, 0.32], wall: [0.90, 0.86, 0.80], low: [0.36, 0.25, 0.17], sofa: [0.90, 0.87, 0.82], floorTint: [0.66, 0.50, 0.36], bed: [0.72, 0.64, 0.55] },
    penthouse: { level: 42, name: 'ПЕНТХАУС', yPct: 0.82, accent: [0.86, 0.70, 0.38], wall: [0.22, 0.24, 0.28], low: [0.10, 0.11, 0.13], sofa: [0.13, 0.31, 0.27], floorTint: [0.42, 0.34, 0.28], bed: [0.15, 0.31, 0.28] }
  };

  const CHAPTERS = [
    { t0: 0.00, t1: 0.14, tag: '01 · ВЫШЕ ОБЛАКОВ',     title: 'Полёт над вечерним Москва-Сити',   desc: 'Реальная 3D-сцена: объёмные облака, закрученная башня Эволюция, Федерация, Меркурий и Око.', roomLink: null },
    { t0: 0.14, t1: 0.28, tag: '02 · ВЫБОР ЭТАЖА',      title: 'Ваш светящийся этаж в небоскрёбе', desc: 'Переключайте LEVEL 12 / 18 / 28 / 42 — камера подлетает прямо к нужному уровню.', roomLink: '__tiers' },
    { t0: 0.28, t1: 0.42, tag: '03 · СТРОЙКА И БЕТОН',  title: 'От бетонной коробки с лазером',    desc: 'Подготовка стен, электрика и лазерный уровень — либо выберите «Освежение» без пыли и сноса.', roomLink: null },
    { t0: 0.42, t1: 0.56, tag: '04 · 3D-МАКЕТ КВАРТИРЫ',title: 'От белого гипса к живому цвету',   desc: 'Волна отделки в реальном времени окрашивает всю квартиру в выбранный стиль и уровень.', roomLink: 'custom_plan' },
    { t0: 0.56, t1: 0.67, tag: '05 · ГОСТИНАЯ',         title: 'Дуб, мягкое букле и панорама Сити',desc: 'Камера залетает внутрь: 3D-рейки, ТВ-зона, журнальный стол и вид на башни прямо за окном.', roomLink: 'living' },
    { t0: 0.67, t1: 0.77, tag: '06 · КУХНЯ И СТОЛОВАЯ', title: 'Мраморный остров и кольцо LED',    desc: 'У вас в 3D-студии сохранён образец №01 с открывающейся посудомойкой и холодильником Bosch.', roomLink: 'kitchen' },
    { t0: 0.77, t1: 0.85, tag: '07 · ПРИХОЖАЯ И СВЕТ',  title: 'Чистая геометрия и арт-галерея',   desc: 'Тёплая подсветка вдоль коридора, скрытые шкафы и картина с направленным светом.', roomLink: 'hallway' },
    { t0: 0.85, t1: 0.92, tag: '08 · СПАЛЬНЯ',          title: 'Тишина фактур и ночной горизонт',  desc: 'Мягкая кровать, тёплые лампы, шкаф до потолка и сияющие небоскрёбы за стеклом.', roomLink: 'bedroom' },
    { t0: 0.92, t1: 1.00, tag: '09 · ВАННАЯ И ОБЗОР',   title: 'Свет, камень и вся квартира в 3D', desc: 'Зеркало с LED-подсветкой, мраморная тумба и душ — теперь настройте свою квартиру в конструкторе!', roomLink: 'bathroom' }
  ];

  // Camera + world choreography keyframes (smooth Catmull-Rom / cubic interpolation!)
  // Apartment sits at WORLD CENTER (X: -6..+6, Z: -4.5..+4.5, Y: 0..3.0), lifted to Y=160?
  // NO! Even cleaner: Apartment sits cleanly at Y=0 (origin!), City skyline wraps around the BACK (-Z) horizon and outer edges!
  // During t=0..0.28 camera views the massive hero skyscraper complex at Z = -28.. -55, then flies straight into the glowing floor at Y=1.4!
  const KEYS = [
    // 0.00: High above clouds looking across twilight Moscow-City skyline!
    { t: 0.00, pos: [-28, 34, -10],   tgt: [0, 14, -46],     fov: 54, wipe: 0.00, build: 0.0, cityA: 1.0, aptA: 0.0 },
    // 0.12: Gliding closer through clouds past Evolution & Federation toward hero Mercury tower!
    { t: 0.12, pos: [-8, 22, -16],    tgt: [0, 16, -44],     fov: 52, wipe: 0.00, build: 0.0, cityA: 1.0, aptA: 0.0 },
    // 0.22: Dramatic straight-on LEVEL 12/18/28/42 glass skyscraper floor approach (tracks live floorY!)
    { t: 0.22, pos: [0, 14, -25],     tgt: [0, 14, -44],     fov: 46, wipe: 0.00, build: 0.0, cityA: 1.0, aptA: 0.0, trackFloor: 1.0 },
    // 0.29: Entering concrete shell mid-renovation (bare room + laser level!)
    { t: 0.29, pos: [-9.2, 7.6, 8.8], tgt: [0, 0.8, 0],      fov: 44, wipe: 0.00, build: 1.0, cityA: 0.5, aptA: 1.0 },
    // 0.40: Holding construction / bare concrete angle as laser beam sweeps across!
    { t: 0.40, pos: [-7.8, 8.2, 7.2], tgt: [0, 0.7, 0],      fov: 44, wipe: 0.00, build: 0.85, cityA: 0.5, aptA: 1.0 },
    // 0.44: Pure crisp WHITE ARCHITECTURAL CLAY MAQUETTE (00:04 of video!)
    { t: 0.44, pos: [7.6, 8.4, 8.4],  tgt: [0, 0.6, 0],      fov: 43, wipe: 0.02, build: 0.0, cityA: 0.35, aptA: 1.0 },
    // 0.54: FULL-COLOR LIT WARM APARTMENT REVEAL WAVE (00:06 of video!)
    { t: 0.54, pos: [4.8, 6.2, 7.4],  tgt: [0.1, 0.8, -0.3], fov: 46, wipe: 1.00, build: 0.0, cityA: 0.6, aptA: 1.0 },
    // 0.62: Swoop inside LIVING ROOM facing sofa, oak slats & panoramic Moscow-City towers!
    { t: 0.62, pos: [-0.8, 1.56, 3.1],tgt: [-3.4, 1.05, 1.2],fov: 58, wipe: 1.00, build: 0.0, cityA: 1.0, aptA: 1.0 },
    // 0.71: Glide into KITCHEN & DINING (marble island + oak slats + glowing halo!)
    { t: 0.71, pos: [0.1, 1.58, 2.9], tgt: [3.8, 1.10, 0.7], fov: 56, wipe: 1.00, build: 0.0, cityA: 1.0, aptA: 1.0 },
    // 0.80: Smooth straight sightline down GALLERY HALLWAY toward glowing art!
    { t: 0.80, pos: [0.0, 1.50, 1.4], tgt: [0.0, 1.36,-3.6], fov: 54, wipe: 1.00, build: 0.0, cityA: 1.0, aptA: 1.0 },
    // 0.88: Enter MASTER BEDROOM overlooking twilight skyscrapers!
    { t: 0.88, pos: [-1.55,1.52,-1.3],tgt: [-4.4, 1.12,-2.1],fov: 56, wipe: 1.00, build: 0.0, cityA: 1.0, aptA: 1.0 },
    // 0.94: Glide into SPA BATHROOM (backlit LED mirror, marble vanity, shower)!
    { t: 0.94, pos: [1.80, 1.52,-1.1],tgt: [4.7, 1.25,-2.2], fov: 56, wipe: 1.00, build: 0.0, cityA: 1.0, aptA: 1.0 },
    // 1.00: Grand twilight isometric pullback over the whole glowing apartment + city behind!
    { t: 1.00, pos: [-6.4, 7.6, 8.6], tgt: [0, 0.7, -0.4],   fov: 46, wipe: 1.00, build: 0.0, cityA: 0.9, aptA: 1.0 }
  ];

  // Minimal 4x4 matrix math (column-major Float32Array)
  const M4 = {
    id() { const m = new Float32Array(16); m[0]=m[5]=m[10]=m[15]=1; return m; },
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
        o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
      }
      return o;
    },
    persp(fov, asp, n, f) {
      const t = 1 / Math.tan(fov * 0.5), m = new Float32Array(16);
      m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = (2 * f * n) / (n - f);
      return m;
    },
    look(eye, tgt, up) {
      let zx = eye[0]-tgt[0], zy = eye[1]-tgt[1], zz = eye[2]-tgt[2];
      let l = Math.hypot(zx, zy, zz) || 1; zx/=l; zy/=l; zz/=l;
      let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx;
      l = Math.hypot(xx, xy, xz) || 1; xx/=l; xy/=l; xz/=l;
      const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
      const m = new Float32Array(16);
      m[0]=xx; m[1]=yx; m[2]=zx; m[3]=0;
      m[4]=xy; m[5]=yy; m[6]=zy; m[7]=0;
      m[8]=xz; m[9]=yz; m[10]=zz; m[11]=0;
      m[12]=-(xx*eye[0]+xy*eye[1]+xz*eye[2]);
      m[13]=-(yx*eye[0]+yy*eye[1]+yz*eye[2]);
      m[14]=-(zx*eye[0]+zy*eye[1]+zz*eye[2]);
      m[15]=1;
      return m;
    },
    rotY(ang, tx, ty, tz) {
      const c = Math.cos(ang), s = Math.sin(ang);
      const m = M4.id();
      m[0]=c; m[2]=-s; m[8]=s; m[10]=c;
      m[12]=tx; m[13]=ty; m[14]=tz;
      return m;
    }
  };

  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // Small crisp procedural POT textures (256x256, tiny VRAM < 2 MB total!)
  function makeTex(gl, size, drawFn, repeat = true) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    drawFn(c.getContext('2d'), size);
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }

  function buildTextures(gl) {
    const white = makeTex(gl, 8, (ctx, S) => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, S, S); });

    // Glowing glass skyscraper facade (cool blue glass + random warm interior offices!)
    const glass = makeTex(gl, 256, (ctx, S) => {
      ctx.fillStyle = '#18243b'; ctx.fillRect(0, 0, S, S);
      const rows = 16, cols = 8, rh = S / rows, cw = S / cols;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const rnd = hash(r * 37 + col * 13 + 3);
          const g = ctx.createLinearGradient(0, r * rh, 0, (r + 1) * rh);
          if (rnd > 0.72) {
            g.addColorStop(0, '#ffdca0'); g.addColorStop(0.55, '#c9884a'); g.addColorStop(1, '#3d3026');
          } else if (rnd > 0.52) {
            g.addColorStop(0, '#5a708f'); g.addColorStop(1, '#1e2c44');
          } else {
            g.addColorStop(0, '#2a3e5e'); g.addColorStop(1, '#0f182a');
          }
          ctx.fillStyle = g;
          ctx.fillRect(col * cw + 2, r * rh + 2, cw - 4, rh - 4);
        }
        // Horizontal spandrel slab
        ctx.fillStyle = '#0c1322';
        ctx.fillRect(0, r * rh, S, 2.5);
      }
      for (let col = 0; col < cols; col++) {
        ctx.fillStyle = '#0d1524';
        ctx.fillRect(col * cw, 0, 2, S);
      }
    });

    // Warm smoked oak floor planks
    const oak = makeTex(gl, 256, (ctx, S) => {
      ctx.fillStyle = '#b4906a'; ctx.fillRect(0, 0, S, S);
      const rows = 8, rh = S / rows;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * 64;
        for (let x = -64; x < S + 64; x += 128) {
          const tone = 162 + (hash(r * 19 + x) - 0.5) * 32;
          ctx.fillStyle = `rgb(${tone|0},${(tone*0.80)|0},${(tone*0.60)|0})`;
          ctx.fillRect(x + off + 1, r * rh + 1, 126, rh - 2);
          ctx.fillStyle = 'rgba(70,46,24,0.12)';
          for (let g = 0; g < 4; g++) ctx.fillRect(x + off + 1, r * rh + 4 + g * 7, 126, 1.5);
        }
      }
    });

    // Calacatta veined marble
    const marble = makeTex(gl, 256, (ctx, S) => {
      ctx.fillStyle = '#f2f2ef'; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = 'rgba(130,136,144,0.28)';
      for (let i = 0; i < 12; i++) {
        ctx.lineWidth = 1 + hash(i * 5) * 3;
        ctx.beginPath();
        let x = hash(i * 11) * S, y = 0;
        ctx.moveTo(x, y);
        for (let k = 1; k <= 8; k++) {
          x += (hash(i * 23 + k * 7) - 0.45) * 58;
          y = k * (S / 8);
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });

    // Walnut vertical slats
    const slats = makeTex(gl, 256, (ctx, S) => {
      ctx.fillStyle = '#241a13'; ctx.fillRect(0, 0, S, S);
      const n = 14, sw = S / n;
      for (let i = 0; i < n; i++) {
        const g = ctx.createLinearGradient(i * sw + 2, 0, (i + 1) * sw - 2, 0);
        g.addColorStop(0, '#6e4e34'); g.addColorStop(0.45, '#a67b56'); g.addColorStop(1, '#583d28');
        ctx.fillStyle = g;
        ctx.fillRect(i * sw + 2.5, 0, sw - 5, S);
      }
    });

    // Soft radial cloud puff
    const cloud = makeTex(gl, 128, (ctx, S) => {
      const g = ctx.createRadialGradient(S/2, S/2, 4, S/2, S/2, S/2);
      g.addColorStop(0, 'rgba(255,244,230,0.88)');
      g.addColorStop(0.48, 'rgba(235,212,208,0.45)');
      g.addColorStop(1, 'rgba(180,190,220,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    }, false);

    // Architectural art print for gallery hallway
    const art = makeTex(gl, 256, (ctx, S) => {
      ctx.fillStyle = '#f4f0e8'; ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = '#1b1d22';
      ctx.beginPath(); ctx.arc(S*0.42, S*0.58, S*0.26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d45a34';
      ctx.beginPath(); ctx.arc(S*0.64, S*0.38, S*0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c89b52';
      ctx.fillRect(S*0.2, S*0.76, S*0.6, S*0.06);
    }, false);

    return { white, glass, oak, marble, slats, cloud, art };
  }

  // Geometry builder supporting batching per (domain, tex, color, rough, emissive, opacity, clayable)
  class GeoBuilder {
    constructor() { this.batches = []; }
    _b(o) {
      const b = {
        pos: [], norm: [], uv: [], idx: [],
        tex: o.tex || 'white',
        color: o.color || [1, 1, 1],
        clay: o.clay || [0.91, 0.91, 0.89],
        emissive: o.emissive || [0, 0, 0],
        rough: o.rough !== undefined ? o.rough : 0.72,
        metal: o.metal || 0,
        opacity: o.opacity !== undefined ? o.opacity : 1,
        domain: o.domain || 'apt',   // 'city' | 'apt' | 'cloud' | 'build' | 'floorglow'
        doubleSided: !!o.doubleSided,
        noDepth: !!o.noDepth
      };
      this.batches.push(b);
      return b;
    }
    _quad(b, p0, p1, p2, p3, n, u1, v1) {
      const o = b.pos.length / 3;
      [p0, p1, p2, p3].forEach(p => b.pos.push(p[0], p[1], p[2]));
      for (let i = 0; i < 4; i++) b.norm.push(n[0], n[1], n[2]);
      b.uv.push(0, v1, u1, v1, u1, 0, 0, 0);
      b.idx.push(o, o+1, o+2, o, o+2, o+3);
    }
    box(o, x0, y0, z0, x1, y1, z1, uvSc = 1) {
      const b = this._b(o);
      const dx = (x1-x0)*uvSc, dy = (y1-y0)*uvSc, dz = (z1-z0)*uvSc;
      const sx = o.fitUV ? 1 : dx, sy = o.fitUV ? 1 : dy, sz = o.fitUV ? 1 : dz;
      this._quad(b,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1], sx, sy);
      this._quad(b,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1], sx, sy);
      this._quad(b,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0], sz, sy);
      this._quad(b,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0], sz, sy);
      this._quad(b,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0], sx, sz);
      this._quad(b,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0], sx, sz);
    }
    rotBox(o, cx, y0, cz, hw, h, hd, yaw, uvSc = 1) {
      const b = this._b(o);
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const tr = (lx, ly, lz) => [cx + lx*c - lz*s, y0 + ly, cz + lx*s + lz*c];
      const rn = (nx, ny, nz) => [nx*c - nz*s, ny, nx*s + nz*c];
      const sx = o.fitUV ? 1 : hw*2*uvSc, sy = o.fitUV ? 1 : h*uvSc, sz = o.fitUV ? 1 : hd*2*uvSc;
      this._quad(b,tr(-hw,0,hd),tr(hw,0,hd),tr(hw,h,hd),tr(-hw,h,hd),rn(0,0,1),sx,sy);
      this._quad(b,tr(hw,0,-hd),tr(-hw,0,-hd),tr(-hw,h,-hd),tr(hw,h,-hd),rn(0,0,-1),sx,sy);
      this._quad(b,tr(hw,0,hd),tr(hw,0,-hd),tr(hw,h,-hd),tr(hw,h,hd),rn(1,0,0),sz,sy);
      this._quad(b,tr(-hw,0,-hd),tr(-hw,0,hd),tr(-hw,h,hd),tr(-hw,h,-hd),rn(-1,0,0),sz,sy);
      this._quad(b,tr(-hw,h,hd),tr(hw,h,hd),tr(hw,h,-hd),tr(-hw,h,-hd),[0,1,0],sx,sz);
    }
    cyl(o, cx, cy, cz, r, h, seg = 16) {
      const b = this._b(o);
      const hy = h * 0.5;
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const o0 = b.pos.length / 3;
        b.pos.push(cx+c0*r,cy-hy,cz+s0*r, cx+c1*r,cy-hy,cz+s1*r, cx+c1*r,cy+hy,cz+s1*r, cx+c0*r,cy+hy,cz+s0*r);
        b.norm.push(c0,0,s0, c1,0,s1, c1,0,s1, c0,0,s0);
        b.uv.push(i/seg,1,(i+1)/seg,1,(i+1)/seg,0,i/seg,0);
        b.idx.push(o0,o0+1,o0+2, o0,o0+2,o0+3);
        const oc = b.pos.length / 3;
        b.pos.push(cx,cy+hy,cz, cx+c1*r,cy+hy,cz+s1*r, cx+c0*r,cy+hy,cz+s0*r);
        b.norm.push(0,1,0,0,1,0,0,1,0); b.uv.push(0.5,0.5,1,0,0,0); b.idx.push(oc,oc+1,oc+2);
      }
    }
    torus(o, cx, cy, cz, R, r, seg = 28, tube = 8) {
      const b = this._b(o);
      const base = b.pos.length / 3;
      for (let i = 0; i <= seg; i++) {
        const u = i / seg * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u);
        for (let j = 0; j <= tube; j++) {
          const v = j / tube * Math.PI * 2, cv = Math.cos(v), sv = Math.sin(v);
          b.pos.push(cx + (R + r*cv)*cu, cy + r*sv, cz + (R + r*cv)*su);
          b.norm.push(cv*cu, sv, cv*su);
          b.uv.push(i/seg, j/tube);
        }
      }
      const stride = tube + 1;
      for (let i = 0; i < seg; i++) for (let j = 0; j < tube; j++) {
        const a = base + i*stride + j, c = a + stride;
        b.idx.push(a, c, c+1, a, c+1, a+1);
      }
    }
    planeY(o, x0, z0, x1, z1, y, uvSc = 1) {
      const b = this._b(o);
      this._quad(b,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],(x1-x0)*uvSc,(z1-z0)*uvSc);
    }
    planeQuad(o, cx, cy, cz, hw, hh) {
      const b = this._b(o);
      this._quad(b,[cx-hw,cy-hh,cz],[cx+hw,cy-hh,cz],[cx+hw,cy+hh,cz],[cx-hw,cy+hh,cz],[0,0,1],1,1);
    }
  }

  function buildWorld(tierKey) {
    const T = FLOOR_TIERS[tierKey] || FLOOR_TIERS.city;
    const g = new GeoBuilder();

    // ================= 1. MOSCOW-CITY 3D SKYSCRAPER COMPLEX (Z = -26 .. -62) =================
    // Ground city deck & reflective Moskva river
    g.planeY({ domain:'city', color:[0.05,0.07,0.12], rough:0.85 }, -120, -130, 120, 40, -1.2, 0.1);
    g.planeY({ domain:'city', color:[0.10,0.16,0.28], rough:0.12, metal:0.7, emissive:[0.04,0.06,0.11] }, -95, -34, 95, -18, -1.12, 0.1);

    // HERO CENTER TOWER (Mercury-inspired stepped copper-gold glass prism!)
    const hH = 34;
    g.box({ domain:'city', tex:'glass', color:[0.86,0.72,0.58], rough:0.20, metal:0.55, emissive:[0.14,0.09,0.05] }, -4.8, -1.2, -48, 4.8, hH - 4, -40, 0.08);
    g.box({ domain:'city', tex:'glass', color:[0.92,0.76,0.60], rough:0.18, metal:0.60, emissive:[0.16,0.10,0.05] }, -3.6, hH - 4, -47, 3.6, hH + 3, -41, 0.09);
    // Warm vertical chamfer fins
    [-4.9, 4.7].forEach(fx => g.box({ domain:'city', color:[0.85,0.62,0.34], metal:0.85, rough:0.22, emissive:[0.22,0.14,0.06] }, fx, -1.2, -40.2, fx+0.25, hH - 3.6, -39.7));

    // GLOWING SELECTED FLOOR BAND (literally slides to LEVEL 12 / 18 / 28 / 42!)
    const fY = 2.0 + T.yPct * (hH - 8.5);
    g.box({ domain:'floorglow', color:[1,0.94,0.78], emissive:T.accent.map(v => v * 1.15), rough:0.15 }, -5.05, fY - 0.9, -48.2, 5.05, fY + 0.9, -39.75);

    // ICONIC HELICAL TWISTED EVOLUTION TOWER (left-front!)
    for (let i = 0; i < 16; i++) {
      const y0 = -1.0 + i * 1.85;
      const twist = i * 0.095;
      g.rotBox({ domain:'city', tex:'glass', color:[0.72,0.82,0.96], rough:0.18, metal:0.65, emissive:[0.07,0.10,0.16] }, -15, y0, -42, 2.9, 1.82, 2.9, twist, 0.14);
    }
    g.box({ domain:'city', color:[0.95,0.97,1.0], emissive:[0.48,0.62,0.88], rough:0.2 }, -15.3, 28.5, -42.3, -14.7, 29.8, -41.7);

    // TWIN FEDERATION TOWERS (right!)
    g.box({ domain:'city', tex:'glass', color:[0.62,0.74,0.92], rough:0.18, metal:0.60, emissive:[0.08,0.10,0.15] }, 9.5, -1.2, -52, 16.5, 42, -44, 0.08);
    g.box({ domain:'city', tex:'glass', color:[0.70,0.78,0.94], rough:0.18, metal:0.60, emissive:[0.08,0.10,0.15] }, 18.2, -1.2, -50, 24.0, 31, -43, 0.08);
    // Red aviation beacons
    [[13.0,42.3,-48],[21.0,31.3,-46.5],[0,hH+3.4,-44]].forEach(([bx,by,bz]) => {
      g.cyl({ domain:'city', color:[1,0.2,0.18], emissive:[1.4,0.2,0.15] }, bx, by, bz, 0.25, 0.6, 8);
    });

    // Surrounding twilight skyline silhouette cluster
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const bx = side * (26 + hash(i*3+1)*46) + (i < 6 ? (i-3)*11 : 0);
      const bz = -58 - hash(i*3+2) * 34;
      const bw = 2.8 + hash(i*5+3) * 3.8;
      const bh = 9 + hash(i*7+4) * 26;
      g.box({ domain:'city', tex:'glass', color:[0.44,0.52,0.70], rough:0.30, metal:0.45, emissive:[0.05,0.06,0.10] }, bx-bw, -1.2, bz-bw, bx+bw, bh, bz+bw, 0.07);
    }

    // Soft drifting volumetric 3D cloud layers!
    for (let i = 0; i < 18; i++) {
      const cx = (hash(i*11+2) - 0.5) * 86;
      const cy = 6 + hash(i*11+5) * 22;
      const cz = -16 - hash(i*11+7) * 22;
      const hw = 7 + hash(i*13) * 9;
      g.planeQuad({ domain:'cloud', tex:'cloud', color:[1,0.92,0.88], opacity:0.34, doubleSided:true, noDepth:true }, cx, cy, cz, hw, hw * 0.42);
    }

    // ================= 2. 5-ROOM CUTAWAY APARTMENT (ORIGIN X:-5.2..+5.2, Z:-3.8..+3.8) =================
    const AW = 5.2, AL = 3.8, AH = 2.55, WT = 0.16;
    const clayWall = [0.92, 0.92, 0.90], clayDark = [0.80, 0.80, 0.78], clayFurn = [0.87, 0.87, 0.85];

    // Base architectural plinth slab
    g.box({ domain:'apt', color:[0.14,0.15,0.18], clay:[0.74,0.74,0.72], rough:0.7 }, -AW-0.25, -0.34, -AL-0.25, AW+0.25, 0, AL+0.25);
    // Smoked oak main floor + cool porcelain bath floor
    g.planeY({ domain:'apt', tex:'oak', color:T.floorTint, clay:[0.90,0.90,0.88], rough:0.44 }, -AW, -AL, AW, AL, 0.01, 0.55);
    g.planeY({ domain:'apt', tex:'marble', color:[0.92,0.90,0.86], clay:[0.87,0.87,0.85], rough:0.22 }, 1.6, -AL, AW, -0.2, 0.015, 0.45);

    // North Panoramic Glass Wall (looking straight OUT at glowing 3D Moscow-City towers!)
    [-AW, -2.6, 0, 2.6, AW].forEach(mx => g.box({ domain:'apt', color:[0.10,0.11,0.13], clay:clayDark, rough:0.35, metal:0.6 }, mx-0.06, 0, -AL-0.04, mx+0.06, AH, -AL+0.06));
    g.box({ domain:'apt', color:[0.10,0.11,0.13], clay:clayDark, rough:0.35, metal:0.6 }, -AW, AH-0.10, -AL-0.05, AW, AH+0.06, -AL+0.08);
    g.box({ domain:'apt', color:[0.10,0.11,0.13], clay:clayDark, rough:0.35, metal:0.6 }, -AW, 0, -AL-0.05, AW, 0.14, -AL+0.08);
    // Subtle translucent glass tint
    g.box({ domain:'apt', color:[0.56,0.72,0.94], clay:[0.88,0.90,0.92], opacity:0.14, rough:0.08, noDepth:true }, -AW, 0.14, -AL-0.01, AW, AH-0.10, -AL+0.01);

    // Side & low front cutaway architectural walls
    g.box({ domain:'apt', color:T.wall, clay:clayWall, rough:0.86 }, -AW-WT, 0, -AL, -AW, AH, AL);
    g.box({ domain:'apt', color:T.wall, clay:clayWall, rough:0.86 }, AW, 0, -AL, AW+WT, AH, AL);
    g.box({ domain:'apt', color:T.wall, clay:clayWall, rough:0.86 }, -AW-WT, 0, AL, AW+WT, 0.28, AL+WT);
    // Interior cutaway partitions with crisp open sightline straight into gallery artwork (X: -0.85..+0.85!)
    g.box({ domain:'apt', color:T.wall, clay:clayWall, rough:0.86 }, -AW, 0, -0.25, -0.95, AH*0.86, -0.10);
    g.box({ domain:'apt', color:T.wall, clay:clayWall, rough:0.86 }, 0.95, 0, -0.25, 1.75, AH*0.86, -0.10);
    g.box({ domain:'apt', color:T.wall, clay:clayWall, rough:0.86 }, 2.95, 0, -0.25, AW, AH*0.86, -0.10);
    g.box({ domain:'apt', color:T.wall, clay:clayWall, rough:0.86 }, -1.55, 0, -AL, -1.40, AH*0.92, -0.95);
    g.box({ domain:'apt', color:T.wall, clay:clayWall, rough:0.86 }, 1.55, 0, -AL, 1.70, AH*0.92, -1.10);
    // Crisp dark architectural top edge cap
    g.box({ domain:'apt', color:[0.12,0.12,0.14], clay:clayDark, rough:0.6 }, -AW-WT, AH, -AL-WT, -AW, AH+0.03, AL);
    g.box({ domain:'apt', color:[0.12,0.12,0.14], clay:clayDark, rough:0.6 }, AW, AH, -AL-WT, AW+WT, AH+0.03, AL);
    // Warm recessed LED cove strip along interior north wall header
    g.box({ domain:'apt', color:[1,0.92,0.74], clay:clayWall, emissive:T.accent.map(v=>v*0.95), rough:0.2 }, -AW+0.15, AH-0.18, -AL+0.09, AW-0.15, AH-0.12, -AL+0.15);

    // --- ZONE A: LIVING ROOM (left-front X:-5.0..-0.2, Z:0.0..3.6) ---
    g.box({ domain:'apt', color:[0.90,0.88,0.84], clay:clayFurn, rough:0.95 }, -4.4, 0.015, 0.6, -1.1, 0.035, 3.2);
    // Curved / L-shaped designer sofa
    g.box({ domain:'apt', color:T.sofa, clay:clayFurn, rough:0.90 }, -3.4, 0.04, 1.45, -2.1, 0.44, 3.05);
    g.box({ domain:'apt', color:T.sofa, clay:clayFurn, rough:0.90 }, -4.5, 0.04, 2.25, -2.1, 0.44, 3.05);
    g.box({ domain:'apt', color:T.sofa, clay:clayDark, rough:0.90 }, -4.55, 0.04, 2.86, -2.05, 0.86, 3.12);
    g.box({ domain:'apt', color:T.sofa, clay:clayDark, rough:0.90 }, -2.28, 0.04, 1.42, -2.02, 0.84, 3.12);
    // Travertine coffee table
    g.cyl({ domain:'apt', tex:'marble', color:[1,1,1], clay:clayWall, rough:0.20 }, -3.2, 0.36, 1.05, 0.56, 0.05, 22);
    g.cyl({ domain:'apt', color:[0.14,0.14,0.16], clay:clayDark, rough:0.4 }, -3.2, 0.18, 1.05, 0.18, 0.34, 14);
    // Walnut vertical 3D slats + TV console on left wall
    g.box({ domain:'apt', tex:'slats', color:[1,1,1], clay:clayFurn, rough:0.52 }, -AW+0.01, 0.08, 0.15, -AW+0.08, AH-0.12, 2.25, 0.8);
    g.box({ domain:'apt', color:T.low, clay:clayFurn, rough:0.42 }, -AW+0.08, 0.24, 0.35, -AW+0.55, 0.56, 2.15);
    g.box({ domain:'apt', color:[0.07,0.08,0.10], clay:clayDark, rough:0.18 }, -AW+0.09, 0.86, 0.55, -AW+0.14, 1.66, 1.95);
    // Minimalist standing floor lamp
    g.cyl({ domain:'apt', color:[0.12,0.12,0.14], clay:clayDark, metal:0.7 }, -1.4, 0.85, 2.6, 0.03, 1.68, 8);
    g.cyl({ domain:'apt', color:[1,0.95,0.82], clay:clayWall, emissive:T.accent, rough:0.2 }, -1.4, 1.72, 2.6, 0.18, 0.24, 12);

    // --- ZONE B: KITCHEN & DINING (right-front X:0.2..5.0, Z:0.0..3.6) ---
    // Tall matte cabinetry run along right wall
    g.box({ domain:'apt', color:T.low, clay:clayFurn, rough:0.40 }, 4.45, 0.01, 0.1, 5.15, 0.90, 3.45);
    g.box({ domain:'apt', tex:'marble', color:[1,1,1], clay:clayWall, rough:0.20 }, 4.38, 0.90, 0.08, 5.18, 0.95, 3.48, 0.5);
    g.box({ domain:'apt', tex:'slats', color:[1,1,1], clay:clayDark, rough:0.48 }, 4.82, 0.95, 0.1, 5.18, 1.52, 3.45, 0.9);
    g.box({ domain:'apt', color:T.wall, clay:clayWall, rough:0.36 }, 4.66, 1.52, 0.1, 5.18, 2.38, 3.45);
    // Sculptural waterfall Calacatta marble island!
    g.box({ domain:'apt', color:T.low, clay:clayFurn, rough:0.40 }, 2.62, 0.01, 0.65, 3.55, 0.90, 2.85);
    g.box({ domain:'apt', tex:'marble', color:[1,1,1], clay:clayWall, rough:0.18 }, 2.55, 0.90, 0.60, 3.62, 0.96, 2.90, 0.5);
    // Glowing brass halo chandelier above island!
    g.torus({ domain:'apt', color:T.accent, clay:clayDark, metal:0.86, rough:0.22, emissive:T.accent.map(v=>v*0.55) }, 3.08, 1.98, 1.75, 0.52, 0.032, 32, 8);
    // Dining table + chairs
    g.box({ domain:'apt', tex:'oak', color:[1,1,1], clay:clayWall, rough:0.44 }, 0.45, 0.74, 0.95, 1.65, 0.79, 2.75, 0.6);
    [[0.58,1.08],[1.52,1.08],[0.58,2.62],[1.52,2.62]].forEach(([lx,lz]) => g.cyl({ domain:'apt', color:[0.14,0.14,0.16], clay:clayDark }, lx, 0.37, lz, 0.035, 0.74, 8));
    [[0.18,1.45],[0.18,2.25],[1.92,1.45],[1.92,2.25]].forEach(([cx,cz]) => g.box({ domain:'apt', color:T.sofa, clay:clayFurn, rough:0.8 }, cx-0.20, 0.42, cz-0.20, cx+0.20, 0.48, cz+0.20));

    // --- ZONE C: GALLERY HALLWAY (center X:-1.4..1.5, Z:-3.7..-0.3) ---
    g.box({ domain:'apt', color:[0.12,0.12,0.14], clay:clayDark }, -0.68, 0.88, -3.66, 0.68, 1.88, -3.60);
    g.box({ domain:'apt', tex:'art', color:[1,1,1], clay:clayFurn, fitUV:true, rough:0.55, emissive:[0.08,0.06,0.04] }, -0.62, 0.94, -3.59, 0.62, 1.82, -3.55);

    // --- ZONE D: MASTER BEDROOM (left-back X:-5.0..-1.6, Z:-3.7..-0.3) ---
    g.box({ domain:'apt', tex:'slats', color:[1,1,1], clay:clayDark, rough:0.5 }, -5.12, 0.04, -3.2, -5.02, 1.48, -0.9, 0.9);
    g.box({ domain:'apt', color:T.bed, clay:clayFurn, rough:0.9 }, -4.96, 0.06, -2.95, -2.85, 0.36, -1.15);
    g.box({ domain:'apt', color:[0.95,0.94,0.92], clay:clayWall, rough:0.9 }, -4.85, 0.36, -2.88, -2.92, 0.56, -1.22);
    g.box({ domain:'apt', color:T.sofa, clay:clayDark, rough:0.9 }, -3.72, 0.38, -2.90, -2.88, 0.59, -1.20);
    [-2.42, -1.62].forEach(pz => g.box({ domain:'apt', color:[0.98,0.98,0.97], clay:clayWall, rough:0.9 }, -4.80, 0.56, pz-0.30, -4.38, 0.72, pz+0.30));
    [-3.25, -0.82].forEach(nz => {
      g.box({ domain:'apt', color:T.low, clay:clayFurn }, -4.98, 0.14, nz-0.22, -4.52, 0.48, nz+0.22);
      g.cyl({ domain:'apt', color:[1,0.94,0.82], clay:clayWall, emissive:T.accent }, -4.74, 0.62, nz, 0.10, 0.20, 10);
    });

    // --- ZONE E: SPA BATHROOM (right-back X:1.7..5.0, Z:-3.7..-0.3) ---
    g.box({ domain:'apt', color:[0.96,0.96,0.95], clay:clayWall, rough:0.16 }, 2.05, 0.02, -3.45, 3.65, 0.58, -2.65);
    g.box({ domain:'apt', color:[0.62,0.84,0.94], clay:clayDark, rough:0.08, opacity:0.80 }, 2.15, 0.46, -3.35, 3.55, 0.59, -2.75);
    g.box({ domain:'apt', tex:'marble', color:[1,1,1], clay:clayFurn, rough:0.20 }, 4.25, 0.36, -2.95, 5.10, 0.84, -1.15, 0.6);
    g.cyl({ domain:'apt', color:[0.98,0.98,0.97], clay:clayWall, rough:0.16 }, 4.65, 0.90, -2.05, 0.24, 0.12, 16);
    // Backlit floating LED mirror!
    g.box({ domain:'apt', color:[1,0.96,0.86], clay:clayWall, emissive:[0.98,0.88,0.68], rough:0.15 }, 5.08, 1.06, -2.85, 5.14, 1.88, -1.25);
    g.box({ domain:'apt', color:[0.80,0.86,0.92], clay:clayDark, metal:0.9, rough:0.08 }, 5.05, 1.12, -2.79, 5.09, 1.82, -1.31);
    // Walk-in glass shower panel
    g.box({ domain:'apt', color:[0.76,0.88,0.96], clay:clayDark, opacity:0.25, noDepth:true }, 1.95, 0.02, -1.55, 3.15, 2.05, -1.48);

    // ================= 3. CONSTRUCTION / BARE PHASE ACCENTS (laser + scaffolding!) =================
    g.box({ domain:'build', color:[0.92,0.16,0.12], emissive:[1.8,0.22,0.15], rough:0.1 }, -AW+0.02, 1.05, -AL+0.05, AW-0.02, 1.11, -AL+0.11);
    g.box({ domain:'build', color:[0.92,0.16,0.12], emissive:[1.8,0.22,0.15], rough:0.1 }, -AW+0.05, 1.05, -AL+0.02, -AW+0.11, 1.11, AL-0.02);
    g.box({ domain:'build', color:[0.92,0.16,0.12], emissive:[1.8,0.22,0.15], rough:0.1 }, AW-0.11, 1.05, -AL+0.02, AW-0.05, 1.11, AL-0.02);
    // Stepladder silhouette
    g.box({ domain:'build', color:[0.78,0.64,0.16], clay:[0.78,0.64,0.16], rough:0.5 }, -0.35, 0.02, 0.4, -0.25, 1.65, 0.50);
    g.box({ domain:'build', color:[0.78,0.64,0.16], clay:[0.78,0.64,0.16], rough:0.5 }, 0.35, 0.02, 0.4, 0.45, 1.65, 0.50);
    [0.45, 0.85, 1.25].forEach(sy => g.box({ domain:'build', color:[0.85,0.72,0.20] }, -0.30, sy, 0.40, 0.40, sy+0.05, 0.50));

    return g.batches;
  }

  const VS = `
    attribute vec3 aPos, aNorm;
    attribute vec2 aUv;
    uniform mat4 uVP;
    varying vec3 vPos, vNorm;
    varying vec2 vUv;
    void main() {
      vPos = aPos;
      vNorm = aNorm;
      vUv = aUv;
      gl_Position = uVP * vec4(aPos, 1.0);
    }
  `;

  const FS = `
    precision mediump float;
    varying vec3 vPos, vNorm;
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform vec3 uColor, uClay, uEmissive, uCamPos, uFogCol, uAccent;
    uniform float uRough, uMetal, uOpacity, uWipe, uIsApt, uIsCity, uIsCloud, uIsGlow, uTime, uBuildMode;
    void main() {
      vec4 t = texture2D(uTex, vUv);
      if (uIsCloud > 0.5) {
        gl_FragColor = vec4(uColor * t.rgb, t.a * uOpacity);
        return;
      }
      if (uIsGlow > 0.5) {
        float pulse = 0.88 + 0.12 * sin(uTime * 2.8);
        gl_FragColor = vec4(uEmissive * pulse, 1.0);
        return;
      }
      vec3 N = normalize(vNorm + vec3(0.0, 0.00001, 0.0));
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCamPos - vPos + vec3(0.00001));

      // Real-time CLAY MAQUETTE -> COLORED LUXURY APARTMENT wipe wave across X!
      float reveal = 1.0;
      float edgeGlow = 0.0;
      if (uIsApt > 0.5) {
        float wx = (vPos.x + 5.8) / 11.6;
        reveal = 1.0 - smoothstep(uWipe - 0.06, uWipe + 0.02, wx);
        if (uWipe > 0.02 && uWipe < 0.98) {
          float distW = abs(wx - uWipe);
          edgeGlow = exp(-distW * distW * 950.0);
        }
      }
      vec3 baseMat = mix(uClay, uColor * t.rgb, reveal);
      // In bare concrete / construction phase, slightly desaturate toward cool plaster concrete
      if (uIsApt > 0.5 && uBuildMode > 0.01) {
        vec3 concrete = vec3(dot(baseMat, vec3(0.3,0.59,0.11))) * vec3(0.92,0.93,0.96);
        baseMat = mix(baseMat, concrete, uBuildMode * 0.72);
      }

      // Dramatic twilight sun + sky/ground ambient hemisphere
      vec3 L = normalize(vec3(0.45, 0.62, 0.64));
      float ndl = max(dot(N, L), 0.0);
      vec3 skyAmb = mix(vec3(0.54,0.56,0.62), vec3(0.30,0.36,0.54), reveal * (1.0 - uIsApt * 0.25));
      vec3 gndAmb = mix(vec3(0.32,0.32,0.34), vec3(0.18,0.15,0.13), reveal);
      vec3 lit = baseMat * (mix(gndAmb, skyAmb, N.y * 0.5 + 0.5) + ndl * mix(vec3(0.62,0.62,0.60), vec3(0.52,0.44,0.38), reveal));

      // Cozy warm interior point pools inside the apartment!
      if (uIsApt > 0.5 && reveal > 0.05) {
        vec3 p0 = vec3(3.08, 1.95, 1.75); // Kitchen island halo
        vec3 p1 = vec3(-2.6, 1.85, 1.2);  // Living room
        vec3 p2 = vec3(-3.8, 1.65, -2.0); // Bedroom
        vec3 p3 = vec3(4.5, 1.65, -2.0);  // Bathroom LED mirror
        float a0 = 1.6 / (1.0 + 0.26 * dot(vPos-p0, vPos-p0));
        float a1 = 1.3 / (1.0 + 0.22 * dot(vPos-p1, vPos-p1));
        float a2 = 1.2 / (1.0 + 0.28 * dot(vPos-p2, vPos-p2));
        float a3 = 1.5 / (1.0 + 0.28 * dot(vPos-p3, vPos-p3));
        lit += baseMat * vec3(1.0, 0.80, 0.52) * (a0 + a1 + a2) * reveal * 0.72;
        lit += baseMat * vec3(0.96, 0.90, 0.78) * a3 * reveal * 0.65;
      }

      // Specular sheen
      vec3 H = normalize(L + V + vec3(0.0,0.00001,0.0));
      float shin = mix(84.0, 8.0, clamp(uRough, 0.06, 1.0));
      float spec = pow(max(dot(N, H), 0.0001), shin) * mix(0.45, 0.04, uRough) * (1.0 + uMetal);
      lit += vec3(1.0, 0.92, 0.80) * spec * reveal;

      lit += uEmissive * reveal;
      // Glowing crimson-gold reveal leading edge!
      lit += vec3(1.0, 0.26, 0.18) * edgeGlow * 1.4;

      // Soft twilight exponential horizon fog (depth on skyscrapers!)
      float dist = length(uCamPos - vPos);
      float fogK = uIsCity > 0.5 ? (1.0 - exp(-dist * dist * 0.00018)) : (1.0 - exp(-dist * dist * 0.00005));
      lit = mix(lit, uFogCol, clamp(fogK, 0.0, 0.82));

      vec3 col = lit / (lit + vec3(0.92)) * 1.30;
      col = pow(max(col, vec3(0.0001)), vec3(0.95));
      gl_FragColor = vec4(col, t.a * uOpacity);
    }
  `;

  function create(canvas, opts = {}) {
    if (!canvas) return null;
    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    const gl = canvas.getContext('webgl', { antialias: !isMobile, alpha: false, failIfMajorPerformanceCaveat: false })
            || canvas.getContext('experimental-webgl', { antialias: false });
    if (!gl) return null;

    const comp = (type, src) => {
      const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error('FT shader:', gl.getShaderInfoLog(sh));
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, comp(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, comp(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error('FT link:', gl.getProgramInfoLog(prog)); return null; }

    // Sky gradient backdrop fullscreen quad
    const skyVS = `attribute vec2 p; varying vec2 v; void main(){ v=p*0.5+0.5; gl_Position=vec4(p,0.999,1.0); }`;
    const skyFS = `
      precision mediump float; varying vec2 v; uniform float uT;
      void main() {
        vec3 zenith = vec3(0.03, 0.05, 0.14);
        vec3 mid    = vec3(0.14, 0.19, 0.36);
        vec3 dusk   = vec3(0.76, 0.42, 0.30);
        vec3 c = v.y > 0.46 ? mix(mid, zenith, (v.y - 0.46) / 0.54) : mix(dusk, mid, v.y / 0.46);
        // Subtle sun glow on right horizon
        float sg = exp(-dot(v - vec2(0.68, 0.34), v - vec2(0.68, 0.34)) * 12.0);
        c += vec3(0.62, 0.34, 0.18) * sg * 0.7;
        gl_FragColor = vec4(c, 1.0);
      }
    `;
    const sProg = gl.createProgram();
    gl.attachShader(sProg, comp(gl.VERTEX_SHADER, skyVS));
    gl.attachShader(sProg, comp(gl.FRAGMENT_SHADER, skyFS));
    gl.linkProgram(sProg);
    const skyBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const sPos = gl.getAttribLocation(sProg, 'p');

    const L = {
      aPos: gl.getAttribLocation(prog, 'aPos'), aNorm: gl.getAttribLocation(prog, 'aNorm'), aUv: gl.getAttribLocation(prog, 'aUv'),
      uVP: gl.getUniformLocation(prog, 'uVP'), uTex: gl.getUniformLocation(prog, 'uTex'),
      uColor: gl.getUniformLocation(prog, 'uColor'), uClay: gl.getUniformLocation(prog, 'uClay'),
      uEmissive: gl.getUniformLocation(prog, 'uEmissive'), uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
      uFogCol: gl.getUniformLocation(prog, 'uFogCol'), uAccent: gl.getUniformLocation(prog, 'uAccent'),
      uRough: gl.getUniformLocation(prog, 'uRough'), uMetal: gl.getUniformLocation(prog, 'uMetal'),
      uOpacity: gl.getUniformLocation(prog, 'uOpacity'), uWipe: gl.getUniformLocation(prog, 'uWipe'),
      uIsApt: gl.getUniformLocation(prog, 'uIsApt'), uIsCity: gl.getUniformLocation(prog, 'uIsCity'),
      uIsCloud: gl.getUniformLocation(prog, 'uIsCloud'), uIsGlow: gl.getUniformLocation(prog, 'uIsGlow'),
      uTime: gl.getUniformLocation(prog, 'uTime'), uBuildMode: gl.getUniformLocation(prog, 'uBuildMode')
    };

    const texLib = buildTextures(gl);
    let gpu = [];
    let tier = 'city';
    let repairMode = 'full';
    let progress = 0;         // 0..1 smooth displayed
    let targetProgress = 0;   // 0..1 commanded
    let autoPlay = false;
    let visible = true;
    let lastChap = -1;
    let raf = 0;
    let lastNow = performance.now();
    let contextLost = false;

    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); contextLost = true; }, false);
    canvas.addEventListener('webglcontextrestored', () => { contextLost = false; upload(tier); }, false);

    function upload(tk) {
      gpu.forEach(b => { gl.deleteBuffer(b.vbP); gl.deleteBuffer(b.vbN); gl.deleteBuffer(b.vbU); gl.deleteBuffer(b.ib); });
      const batches = buildWorld(tk);
      gpu = batches.filter(b => b.idx.length > 0).map(b => {
        const mk = (tgt, arr) => { const buf = gl.createBuffer(); gl.bindBuffer(tgt, buf); gl.bufferData(tgt, arr, gl.STATIC_DRAW); return buf; };
        return { ...b, count: b.idx.length, vbP: mk(gl.ARRAY_BUFFER, new Float32Array(b.pos)), vbN: mk(gl.ARRAY_BUFFER, new Float32Array(b.norm)), vbU: mk(gl.ARRAY_BUFFER, new Float32Array(b.uv)), ib: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(b.idx)) };
      });
    }
    upload(tier);

    function sampleKeys(t) {
      t = clamp(t, 0, 1);
      let a = KEYS[0], b = KEYS[KEYS.length - 1];
      for (let i = 0; i < KEYS.length - 1; i++) {
        if (t >= KEYS[i].t && t <= KEYS[i+1].t) { a = KEYS[i]; b = KEYS[i+1]; break; }
      }
      const k = smooth((t - a.t) / Math.max(0.0001, b.t - a.t));
      const floorY = 2.0 + (FLOOR_TIERS[tier] || FLOOR_TIERS.city).yPct * (34 - 8.5);
      const tf = lerp(a.trackFloor || 0, b.trackFloor || 0, k);
      const py = lerp(lerp(a.pos[1], b.pos[1], k), floorY, tf);
      const ty = lerp(lerp(a.tgt[1], b.tgt[1], k), floorY, tf);
      return {
        pos: [lerp(a.pos[0], b.pos[0], k), py, lerp(a.pos[2], b.pos[2], k)],
        tgt: [lerp(a.tgt[0], b.tgt[0], k), ty, lerp(a.tgt[2], b.tgt[2], k)],
        fov: lerp(a.fov, b.fov, k),
        wipe: lerp(a.wipe, b.wipe, k),
        build: repairMode === 'refresh' ? 0 : lerp(a.build, b.build, k),
        cityA: lerp(a.cityA, b.cityA, k),
        aptA: lerp(a.aptA, b.aptA, k)
      };
    }

    function drawFrame(now) {
      if (contextLost || !visible) { raf = requestAnimationFrame(drawFrame); return; }
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      const tSec = now * 0.001;

      if (autoPlay) {
        targetProgress += dt / 34.0; // 34s cinematic automated film matching reference video!
        if (targetProgress >= 1.0) { targetProgress = 1.0; autoPlay = false; if (opts.onAutoEnd) opts.onAutoEnd(); }
      }
      progress += (targetProgress - progress) * Math.min(1, dt * 6.5);

      const cw = Math.max(240, canvas.clientWidth || 800);
      const ch = Math.max(240, canvas.clientHeight || 500);
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const rw = Math.floor(cw * dpr), rh = Math.floor(ch * dpr);
      if (canvas.width !== rw || canvas.height !== rh) { canvas.width = rw; canvas.height = rh; }
      gl.viewport(0, 0, rw, rh);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // 1) Twilight dusk sky dome
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(sProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
      gl.enableVertexAttribArray(sPos);
      gl.vertexAttribPointer(sPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 2) Live 3D World!
      const cam = sampleKeys(progress);
      // Gentle living breathing drift so hero/frames feel alive even when paused
      const swayX = Math.sin(tSec * 0.35) * (progress < 0.25 ? 0.55 : 0.14);
      const swayY = Math.cos(tSec * 0.28) * (progress < 0.25 ? 0.25 : 0.06);
      const eye = [cam.pos[0] + swayX, cam.pos[1] + swayY, cam.pos[2]];
      const vp = M4.mul(M4.persp(cam.fov * Math.PI / 180, rw / rh, 0.15, 220), M4.look(eye, cam.tgt, [0, 1, 0]));
      const T = FLOOR_TIERS[tier] || FLOOR_TIERS.city;

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(prog);
      gl.uniformMatrix4fv(L.uVP, false, vp);
      gl.uniform3fv(L.uCamPos, eye);
      gl.uniform3fv(L.uFogCol, [0.16, 0.19, 0.32]);
      gl.uniform3fv(L.uAccent, T.accent);
      gl.uniform1f(L.uWipe, cam.wipe);
      gl.uniform1f(L.uTime, tSec);
      gl.uniform1f(L.uBuildMode, cam.build);

      const drawList = gpu.filter(b => {
        if (b.domain === 'apt' && cam.aptA < 0.05) return false;
        if (b.domain === 'build' && cam.build < 0.12) return false;
        if (b.domain === 'city' && cam.cityA < 0.05) return false;
        return true;
      });
      const op = drawList.filter(b => b.opacity >= 0.99 && !b.noDepth);
      const tr = drawList.filter(b => b.opacity < 0.99 || b.noDepth);

      const drawB = b => {
        gl.uniform3fv(L.uColor, b.color);
        gl.uniform3fv(L.uClay, b.clay);
        gl.uniform3fv(L.uEmissive, b.emissive);
        gl.uniform1f(L.uRough, b.rough);
        gl.uniform1f(L.uMetal, b.metal);
        gl.uniform1f(L.uOpacity, b.opacity * (b.domain === 'apt' ? cam.aptA : 1));
        gl.uniform1f(L.uIsApt, b.domain === 'apt' ? 1 : 0);
        gl.uniform1f(L.uIsCity, b.domain === 'city' ? 1 : 0);
        gl.uniform1f(L.uIsCloud, b.domain === 'cloud' ? 1 : 0);
        gl.uniform1f(L.uIsGlow, b.domain === 'floorglow' ? 1 : 0);
        if (b.doubleSided) gl.disable(gl.CULL_FACE); else { gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); }
        gl.depthMask(!b.noDepth);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texLib[b.tex] || texLib.white);
        gl.uniform1i(L.uTex, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.vbP); gl.enableVertexAttribArray(L.aPos); gl.vertexAttribPointer(L.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.vbN); gl.enableVertexAttribArray(L.aNorm); gl.vertexAttribPointer(L.aNorm, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.vbU); gl.enableVertexAttribArray(L.aUv); gl.vertexAttribPointer(L.aUv, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib);
        gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_SHORT, 0);
      };
      op.forEach(drawB);
      tr.forEach(drawB);
      gl.depthMask(true);

      // Emit chapter updates cleanly
      let ci = 0;
      for (let i = 0; i < CHAPTERS.length; i++) if (progress >= CHAPTERS[i].t0) ci = i;
      if (ci !== lastChap) {
        lastChap = ci;
        if (opts.onChapter) opts.onChapter(ci, CHAPTERS[ci], progress);
      }
      if (opts.onProgress) opts.onProgress(progress);

      raf = requestAnimationFrame(drawFrame);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries.some(e => e.isIntersecting);
      }, { threshold: 0.02 }).observe(canvas);
    }
    raf = requestAnimationFrame(drawFrame);

    return {
      CHAPTERS,
      FLOOR_TIERS,
      setProgress(p) { targetProgress = clamp(p, 0, 1); },
      getProgress() { return targetProgress; },
      goChapter(i) {
        const ch = CHAPTERS[clamp(i, 0, CHAPTERS.length - 1)];
        autoPlay = false;
        targetProgress = (ch.t0 + ch.t1) * 0.5;
      },
      play() {
        autoPlay = true;
        if (targetProgress >= 0.98) { progress = 0; targetProgress = 0; }
      },
      pause() { autoPlay = false; },
      isPlaying() { return autoPlay; },
      setTier(t) {
        tier = FLOOR_TIERS[t] ? t : 'city';
        upload(tier);
      },
      setRepairMode(m) { repairMode = m; },
      stop() { cancelAnimationFrame(raf); }
    };
  }

  return { create, CHAPTERS, FLOOR_TIERS };
})();
