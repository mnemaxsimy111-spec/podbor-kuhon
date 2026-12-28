/* ==========================================================================
   ПРОЦЕДУРНЫЕ PBR-ТЕКСТУРЫ ВЫСОКОГО РАЗРЕШЕНИЯ (512×512 / 256×256, строго POT)
   Работает полностью автономно без внешних картинок и CDN.
   ========================================================================== */

window.TEXTURE_ENGINE = (() => {
  const IS_MOBILE = (typeof navigator !== 'undefined') && (
    /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '') ||
    (navigator.maxTouchPoints > 1 && Math.min(window.screen.width || 1000, window.screen.height || 1000) < 900)
  );
  const HI = IS_MOBILE ? 256 : 512;

  function hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }
  function smoothNoise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy), b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function fbm(x, y, oct = 4) {
    const o = IS_MOBILE ? Math.max(2, oct - 1) : oct;
    let v = 0, amp = 0.5, freq = 1;
    for (let i = 0; i < o; i++) {
      v += amp * smoothNoise(x * freq, y * freq);
      freq *= 2.02;
      amp *= 0.5;
    }
    return v;
  }
  function makeCanvas(w = 512, h = 512) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function isPOT(v) { return (v & (v - 1)) === 0; }

  function createLibrary(gl) {
    const lib = {};
    let aniso = null, maxAniso = 0;
    try {
      aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      if (aniso) maxAniso = Math.min(IS_MOBILE ? 2 : 8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 0);
    } catch {}

    function upload(name, canvas, clamp = false) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      const pot = isPOT(canvas.width) && isPOT(canvas.height);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, (clamp || !pot) ? gl.CLAMP_TO_EDGE : gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, (clamp || !pot) ? gl.CLAMP_TO_EDGE : gl.REPEAT);
      if (pot) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (aniso && maxAniso > 1 && pot) {
        try { gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso); } catch {}
      }
      lib[name] = tex;
    }

    // 1. White fallback
    {
      const c = makeCanvas(4, 4), ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 4, 4);
      upload('white', c);
    }

    // 2. Calacatta luxury marble
    {
      const S = HI, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S * 2.4, v = y / S * 2.4;
          const n = fbm(u + 1.2, v + 0.5, 4);
          const vein = Math.abs(Math.sin((u * 1.6 + v * 1.0 + n * 3.1) * Math.PI));
          const vein2 = Math.abs(Math.sin((u * 0.85 - v * 1.45 + fbm(u + 7, v + 4, 3) * 2.4) * Math.PI));
          let k = Math.pow(Math.min(1, vein), 0.16);
          let k2 = Math.pow(Math.min(1, vein2), 0.10);
          let base = 243 - (1 - k) * 98 - (1 - k2) * 34 + (n - 0.5) * 12;
          base = Math.max(108, Math.min(250, base));
          const i = (y * S + x) * 4;
          d[i] = base; d[i + 1] = base + 1; d[i + 2] = base + 2; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      upload('calacatta', c);
    }

    // 3. Nero Marquina black marble (refined subtle lightning veins)
    {
      const S = HI, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S * 2.0, v = y / S * 2.0;
          const n = fbm(u + 3.1, v + 2.7, 4);
          const v1 = Math.abs(Math.sin((u * 0.9 - v * 0.72 + n * 1.15) * Math.PI));
          const v2 = Math.abs(Math.sin((u * 1.45 + v * 0.45 + fbm(u + 9, v + 1, 3) * 0.95) * Math.PI));
          const w1 = Math.pow(1 - Math.min(1, v1), 48);
          const w2 = Math.pow(1 - Math.min(1, v2), 62);
          let base = 22 + n * 10 + w1 * 175 + w2 * 105;
          base = Math.max(16, Math.min(224, base));
          const i = (y * S + x) * 4;
          d[i] = base; d[i + 1] = base + 1; d[i + 2] = base + 3; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      upload('nero_marquina', c);
    }

    // 4. White Quartz
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#f3f4f4'; ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < 2000; i++) {
        const x = hash2(i, 1.3) * S, y = hash2(i, 7.9) * S;
        const g = Math.floor(206 + hash2(i, 3.7) * 38);
        ctx.fillStyle = `rgb(${g},${g},${g + 2})`;
        ctx.fillRect(x, y, 1.5, 1.5);
      }
      upload('white_quartz', c);
    }

    // 5. Black Matte HPL
    {
      const S = 128, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#1b1d21'; ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < 1600; i++) {
        const x = hash2(i, 2.1) * S, y = hash2(i, 5.4) * S;
        const g = Math.floor(22 + hash2(i, 8.2) * 18);
        ctx.fillStyle = `rgb(${g},${g + 1},${g + 3})`;
        ctx.fillRect(x, y, 1.4, 1.4);
      }
      upload('black_matte', c);
    }

    // 6. Travertine warm stone (banded horizontal strata)
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S * 2.0, v = y / S * 8.0;
          const n = fbm(u * 1.4, v * 0.55, 4);
          const band = Math.sin((v * 0.9 + n * 1.4) * Math.PI) * 0.5 + 0.5;
          const i = (y * S + x) * 4;
          d[i]     = Math.min(242, Math.max(150, 206 + (n - 0.5) * 34 + (band - 0.5) * 18));
          d[i + 1] = Math.min(230, Math.max(138, 193 + (n - 0.5) * 32 + (band - 0.5) * 16));
          d[i + 2] = Math.min(210, Math.max(120, 173 + (n - 0.5) * 28 + (band - 0.5) * 14));
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      upload('travertine', c);
    }

    // 7. Concrete microcement
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const n = fbm(x / 64, y / 64, 4);
          const fine = (hash2(x, y) - 0.5) * 12;
          const v = Math.max(120, Math.min(205, 162 + (n - 0.5) * 42 + fine));
          const i = (y * S + x) * 4;
          d[i] = v; d[i + 1] = v + 1; d[i + 2] = v + 3; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      upload('concrete', c);
    }

    // 8. Terrazzo modern stone speckle
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#e5e0d7'; ctx.fillRect(0, 0, S, S);
      const chips = ['#26272a', '#9ea2a6', '#b88d68', '#c8b6a2', '#52555a', '#ffffff', '#94624c'];
      for (let i = 0; i < 360; i++) {
        const cx = hash2(i, 1.1) * S, cy = hash2(i, 2.9) * S;
        const r = 2.5 + hash2(i, 5.5) * 8.5;
        ctx.fillStyle = chips[i % chips.length];
        ctx.beginPath();
        const sides = 3 + (i % 3);
        for (let k = 0; k < sides; k++) {
          const a = k / sides * Math.PI * 2 + hash2(i, k) * 0.7;
          const rr = r * (0.65 + hash2(i * 3 + k, 7.1) * 0.55);
          if (k === 0) ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
          else ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        }
        ctx.closePath(); ctx.fill();
      }
      upload('terrazzo', c);
    }

    // 9. Kept dining table marble (faithful match to user's real table!)
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S * 5.0, v = y / S * 5.0;
          const n1 = fbm(u, v, 4), n2 = fbm(u * 2.1 + 4.3, v * 2.1 + 1.8, 3);
          const m = n1 * 0.65 + n2 * 0.35;
          const vein = Math.pow(1 - Math.abs(Math.sin((u * 1.4 + v * 0.8 + n1 * 2.9) * Math.PI)), 10);
          let r = 172 + (m - 0.5) * 85 - vein * 42;
          let g = 169 + (m - 0.5) * 80 - vein * 40;
          let b = 163 + (m - 0.5) * 76 - vein * 36;
          if (m > 0.63) { r += 26; g += 26; b += 25; }
          const i = (y * S + x) * 4;
          d[i] = Math.max(95, Math.min(238, r));
          d[i + 1] = Math.max(92, Math.min(235, g));
          d[i + 2] = Math.max(88, Math.min(230, b));
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      upload('table_marble', c);
    }

    // 10. Subway tiles (white, black, sage)
    function buildSubway(name, rgb, grout) {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = grout; ctx.fillRect(0, 0, S, S);
      const rows = 8, cols = 4, rh = S / rows, cw = S / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * cw * 0.5;
        for (let k = -1; k <= cols; k++) {
          const x = k * cw + off + 1.6, y = r * rh + 1.6;
          const t = Math.floor((hash2(r * 7 + k, 4.1) - 0.5) * 14);
          const g = ctx.createLinearGradient(x, y, x, y + rh - 3.2);
          const cl = v => Math.max(0, Math.min(255, v));
          g.addColorStop(0, `rgb(${cl(rgb[0] + t + 14)},${cl(rgb[1] + t + 14)},${cl(rgb[2] + t + 14)})`);
          g.addColorStop(0.18, `rgb(${cl(rgb[0] + t)},${cl(rgb[1] + t)},${cl(rgb[2] + t)})`);
          g.addColorStop(0.86, `rgb(${cl(rgb[0] + t - 8)},${cl(rgb[1] + t - 8)},${cl(rgb[2] + t - 8)})`);
          g.addColorStop(1, `rgb(${cl(rgb[0] + t - 22)},${cl(rgb[1] + t - 22)},${cl(rgb[2] + t - 22)})`);
          ctx.fillStyle = g;
          ctx.fillRect(x, y, cw - 3.2, rh - 3.2);
        }
      }
      upload(name, c);
    }
    buildSubway('subway_white', [240, 240, 239], '#3c3f45');
    buildSubway('subway_black', [34, 36, 40], '#d5d6d8');
    buildSubway('subway_sage',  [124, 145, 124], '#dad8d0');

    // 11. Wood plank floors & walnut veneer
    function buildWood(name, baseRGB, grainDelta, seamRGB, planksX = 4) {
      const S = HI, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const planksY = 2, pw = S / planksX, ph = S / planksY;
      ctx.fillStyle = seamRGB; ctx.fillRect(0, 0, S, S);
      for (let px = 0; px < planksX; px++) {
        const shift = (px % 2) * (ph * 0.48) + ((px === 3) ? 60 : 0);
        for (let py = -1; py <= planksY; py++) {
          const x0 = px * pw + 1.5, y0 = py * ph + shift + 1.5;
          const tone = (hash2(px * 13 + py, 2.7) - 0.5) * 18;
          ctx.save();
          ctx.beginPath(); ctx.rect(x0, y0, pw - 3, ph - 3); ctx.clip();
          const cl = v => Math.max(0, Math.min(255, v | 0));
          ctx.fillStyle = `rgb(${cl(baseRGB[0] + tone)},${cl(baseRGB[1] + tone)},${cl(baseRGB[2] + tone)})`;
          ctx.fillRect(x0, y0, pw - 3, ph - 3);
          for (let g = 0; g < 72; g++) {
            const gx = x0 + hash2(px * 90 + g, py + 1.1) * (pw - 3);
            const alpha = 0.05 + hash2(g, px + 5) * 0.11;
            const d = hash2(g, py + 3) > 0.42 ? -grainDelta : grainDelta * 0.55;
            ctx.strokeStyle = d < 0 ? `rgba(38,28,20,${alpha})` : `rgba(255,250,242,${alpha})`;
            ctx.lineWidth = 1 + hash2(g, 9.2) * 2.2;
            ctx.beginPath();
            ctx.moveTo(gx, y0);
            ctx.bezierCurveTo(gx + (hash2(g, 1) - 0.5) * 10, y0 + ph * 0.35, gx + (hash2(g, 2) - 0.5) * 10, y0 + ph * 0.7, gx, y0 + ph);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      upload(name, c);
    }
    buildWood('oak_grey',    [176, 171, 165], 18, '#6e6963', 4);
    buildWood('oak_white',   [218, 215, 209], 14, '#a6a29a', 4);
    buildWood('oak_warm',    [186, 146, 102], 24, '#705136', 4);
    buildWood('wood_walnut', [102, 72, 50],   28, '#382518', 4);

    // 12. Diagonal B&W Checkerboard
    {
      const S = 512, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#ececec'; ctx.fillRect(0, 0, S, S);
      ctx.save(); ctx.translate(S / 2, S / 2); ctx.rotate(Math.PI / 4);
      const step = S / 4 * Math.SQRT2 * 0.5;
      for (let r = -6; r <= 6; r++) {
        for (let k = -6; k <= 6; k++) {
          ctx.fillStyle = ((r + k) & 1) === 0 ? '#202226' : '#f0f0ed';
          ctx.fillRect(k * step + 1, r * step + 1, step - 2, step - 2);
          ctx.strokeStyle = 'rgba(130,130,135,0.34)'; ctx.lineWidth = 1.5;
          ctx.strokeRect(k * step + 0.75, r * step + 0.75, step - 1.5, step - 1.5);
        }
      }
      ctx.restore();
      upload('checker_bw', c);
    }

    // 13. Porcelain 60x60
    {
      const S = HI, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#7e8186'; ctx.fillRect(0, 0, S, S);
      const tiles = 2, ts = S / tiles;
      for (let ty = 0; ty < tiles; ty++) {
        for (let tx = 0; tx < tiles; tx++) {
          const img = ctx.createImageData(ts - 4, ts - 4), d = img.data;
          const off = hash2(tx * 3 + ty, 8.8) * 14 - 7;
          for (let y = 0; y < ts - 4; y++) {
            for (let x = 0; x < ts - 4; x++) {
              const n = fbm((x + tx * 200) / 140, (y + ty * 200) / 140, 3);
              const v = Math.max(150, Math.min(220, 194 + off + (n - 0.5) * 32));
              const i = (y * (ts - 4) + x) * 4;
              d[i] = v; d[i + 1] = v + 1; d[i + 2] = v + 3; d[i + 3] = 255;
            }
          }
          ctx.putImageData(img, tx * ts + 2, ty * ts + 2);
        }
      }
      upload('porcelain_grey', c);
    }

    // 14. Shaker & Fluted facade relief maps (multiplied with any chosen facade color!)
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#f8f8f8'; ctx.fillRect(0, 0, S, S);
      const p = 32;
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 4;
      ctx.strokeRect(p, p, S - p * 2, S - p * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
      ctx.strokeRect(p - 3, p - 3, S - p * 2 + 6, S - p * 2 + 6);
      ctx.fillStyle = 'rgba(0,0,0,0.065)';
      ctx.fillRect(p + 3, p + 3, S - (p + 3) * 2, S - (p + 3) * 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.10)'; ctx.lineWidth = 10;
      ctx.strokeRect(p + 6, p + 6, S - (p + 6) * 2, S - (p + 6) * 2);
      upload('shaker', c, true);
    }
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const ribs = 16, rw = S / ribs;
      for (let i = 0; i < ribs; i++) {
        const g = ctx.createLinearGradient(i * rw, 0, (i + 1) * rw, 0);
        g.addColorStop(0.0, '#bdbdbd');
        g.addColorStop(0.18, '#f0f0f0');
        g.addColorStop(0.50, '#ffffff');
        g.addColorStop(0.82, '#e4e4e4');
        g.addColorStop(1.0, '#b0b0b0');
        ctx.fillStyle = g;
        ctx.fillRect(i * rw, 0, rw, S);
      }
      upload('fluted', c);
    }
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const slats = 12, sw = S / slats;
      for (let i = 0; i < slats; i++) {
        ctx.fillStyle = '#18191c'; ctx.fillRect(i * sw, 0, sw, S);
        const g = ctx.createLinearGradient(i * sw + 4, 0, (i + 1) * sw - 3, 0);
        g.addColorStop(0, '#5a5e66'); g.addColorStop(0.25, '#868b94');
        g.addColorStop(0.85, '#686d75'); g.addColorStop(1, '#32353b');
        ctx.fillStyle = g; ctx.fillRect(i * sw + 4, 0, sw - 7, S);
      }
      upload('slats', c);
    }

    // 15. Old floral beige wallpaper (for BEFORE comparison scene!)
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#e5cfa9'; ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = '#c47b47';
      for (let i = 0; i < 18; i++) {
        const fx = hash2(i, 1.9) * S, fy = hash2(i, 4.7) * S;
        ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.ellipse(fx, fy, 16 + hash2(i, 2) * 10, 10 + hash2(i, 3) * 6, hash2(i, 6) * 3, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.beginPath(); ctx.arc(fx + 14, fy - 8, 8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 0.25; ctx.fillStyle = '#8b5e34';
      for (let y = 18; y < S; y += 36) ctx.fillRect(10, y, S - 20, 1.5);
      ctx.globalAlpha = 1;
      upload('old_wallpaper', c);
    }

    // 16. Bosch Fridge Front (512x1024? keep 256x512 crisp POT)
    {
      const W = 256, H = 512, c = makeCanvas(W, H), ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, '#e3e5e8'); g.addColorStop(0.08, '#f5f6f7');
      g.addColorStop(0.88, '#f2f3f5'); g.addColorStop(1, '#dde0e4');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const seamY = H * 0.62;
      ctx.fillStyle = '#8d939c'; ctx.fillRect(0, seamY - 2, W, 4);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, seamY + 2, W, 2);
      // Display strip top
      ctx.fillStyle = '#5c6470';
      ctx.beginPath(); ctx.arc(W * 0.5, 42, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b4c6c8';
      ctx.beginPath(); ctx.arc(W * 0.5, 42, 3, 0, Math.PI * 2); ctx.fill();
      // BOSCH logo
      ctx.fillStyle = '#6e757e'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('BOSCH', W * 0.5, 118);
      ctx.strokeStyle = '#7d848e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(W * 0.5 - 48, 111, 8, 0, Math.PI * 2); ctx.stroke();
      // Handle recess shading
      const hg = ctx.createLinearGradient(0, seamY - 30, 0, seamY - 8);
      hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(0.5, 'rgba(0,0,0,0.18)'); hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hg;
      ctx.fillRect(16, seamY - 30, W - 32, 22);
      ctx.fillRect(16, seamY + 12, W - 32, 22);
      ctx.fillStyle = '#c8cdd3'; ctx.fillRect(10, H - 14, W - 20, 6);
      upload('bosch_front', c, true);
    }

    // 17. Induction Cooktop Glass (512x512 crisp!)
    {
      const S = 512, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const bg = ctx.createLinearGradient(0, 0, S, S);
      bg.addColorStop(0, '#0c0d10'); bg.addColorStop(0.5, '#1b1e25'); bg.addColorStop(1, '#0b0c0f');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, S, S);
      const zones = [[148, 168, 76], [364, 168, 64], [148, 336, 62], [364, 336, 84]];
      zones.forEach(([cx, cy, r], i) => {
        ctx.strokeStyle = i === 0 ? 'rgba(255,120,90,0.75)' : 'rgba(235,240,248,0.62)';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(235,240,248,0.28)';
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 14, cy); ctx.lineTo(cx + 14, cy); ctx.moveTo(cx, cy - 14); ctx.lineTo(cx, cy + 14); ctx.stroke();
      });
      ctx.strokeStyle = 'rgba(220,225,235,0.48)'; ctx.lineWidth = 2.5;
      ctx.strokeRect(116, 452, 280, 26);
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(256, 465, 5, 0, Math.PI * 2); ctx.fill();
      upload('cooktop', c, true);
    }

    // 18. Built-in Oven (256x256)
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#111215'; ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = '#1d1f24'; ctx.fillRect(4, 4, S - 8, 52);
      ctx.fillStyle = '#08090b'; ctx.fillRect(92, 16, 72, 26);
      ctx.fillStyle = '#d9eeff'; ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center';
      ctx.fillText('20:28', 128, 35);
      const wg = ctx.createRadialGradient(128, 150, 12, 128, 150, 96);
      wg.addColorStop(0, 'rgba(92,72,48,0.62)'); wg.addColorStop(1, 'rgba(10,11,14,0.96)');
      ctx.fillStyle = wg; ctx.fillRect(20, 74, S - 40, 154);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.strokeRect(20, 74, S - 40, 154);
      ctx.strokeStyle = 'rgba(185,190,198,0.34)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(30, 146); ctx.lineTo(S - 30, 146); ctx.moveTo(30, 184); ctx.lineTo(S - 30, 184); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.065)';
      ctx.beginPath(); ctx.moveTo(40, 74); ctx.lineTo(95, 74); ctx.lineTo(30, 228); ctx.lineTo(20, 228); ctx.closePath(); ctx.fill();
      upload('oven', c, true);
    }

    // 19. Built-in Microwave (POT 256x128)
    {
      const W = 256, H = 128, c = makeCanvas(W, H), ctx = c.getContext('2d');
      ctx.fillStyle = '#141519'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#090a0d'; ctx.fillRect(14, 14, 166, 100);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.strokeRect(14, 14, 166, 100);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.beginPath(); ctx.moveTo(35, 14); ctx.lineTo(72, 14); ctx.lineTo(22, 114); ctx.lineTo(14, 114); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1f2127'; ctx.fillRect(190, 14, 52, 100);
      ctx.fillStyle = '#07080a'; ctx.fillRect(196, 22, 40, 20);
      ctx.fillStyle = '#9fe2ff'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText('12:00', 216, 36);
      ctx.fillStyle = '#8b909a';
      for (let r = 0; r < 3; r++) ctx.fillRect(200, 52 + r * 14, 32, 3.5);
      ctx.beginPath(); ctx.arc(216, 100, 9, 0, Math.PI * 2); ctx.fill();
      upload('microwave', c, true);
    }

    // 20. TV Screen (POT 256x128)
    {
      const W = 256, H = 128, c = makeCanvas(W, H), ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#0d1016'); g.addColorStop(0.5, '#1c222d'); g.addColorStop(1, '#080a0e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(118, 0); ctx.lineTo(48, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(232,44,33,0.9)';
      ctx.beginPath(); ctx.arc(W - 14, H - 8, 2.5, 0, Math.PI * 2); ctx.fill();
      upload('tv_screen', c, true);
    }

    // 21. Fabric weave
    {
      const S = 128, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const weave = ((x + y) % 2) * 8 + (hash2(x * 1.7, y * 1.7) - 0.5) * 28;
          const v = Math.max(192, Math.min(255, 232 + weave));
          const i = (y * S + x) * 4;
          d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      upload('fabric', c);
    }

    // 22. Soft shadows
    {
      const S = 128, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(S / 2, S / 2, 6, S / 2, S / 2, S / 2);
      g.addColorStop(0, 'rgba(0,0,0,0.48)'); g.addColorStop(0.55, 'rgba(0,0,0,0.24)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
      upload('shadow_blob', c, true);
    }
    {
      const S = 128, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) {
        const ay = Math.pow(1 - Math.min(1, Math.abs(y / (S - 1) - 0.5) * 2), 1.5);
        for (let x = 0; x < S; x++) {
          const ax = Math.pow(1 - Math.min(1, Math.abs(x / (S - 1) - 0.5) * 2), 1.5);
          const i = (y * S + x) * 4;
          d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = Math.round(ax * ay * 125);
        }
      }
      ctx.putImageData(img, 0, 0);
      upload('shadow_rect', c, true);
    }

    // 23. Exterior skies
    {
      const W = 256, H = 256, c = makeCanvas(W, H), ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0f172a'); g.addColorStop(0.65, '#1e293b'); g.addColorStop(1, '#334155');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(10, 110, 58, 146); ctx.fillRect(82, 85, 68, 171); ctx.fillRect(168, 128, 76, 128);
      for (let i = 0; i < 46; i++) {
        ctx.fillStyle = hash2(i, 9.3) > 0.35 ? 'rgba(255,220,145,0.72)' : 'rgba(200,225,255,0.48)';
        ctx.fillRect(hash2(i, 1.7) * 230 + 12, 100 + hash2(i, 5.1) * 140, 5, 7);
      }
      upload('sky_night', c, true);
    }
    {
      const W = 256, H = 256, c = makeCanvas(W, H), ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#8ec6f7'); g.addColorStop(0.6, '#d9efff'); g.addColorStop(1, '#f1f5f9');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.76)';
      [[60, 75, 42, 16], [170, 58, 52, 18], [130, 110, 36, 12]].forEach(([x, y, rx, ry]) => {
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(18, 155, 62, 101); ctx.fillRect(102, 140, 72, 116); ctx.fillRect(190, 165, 58, 91);
      upload('sky_day', c, true);
    }

    // 24. Minimalist art prints & clock face
    [0, 1, 2].forEach(idx => {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#f5f4f1'; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = '#18181b'; ctx.fillStyle = '#18181b';
      if (idx === 0) {
        ctx.beginPath(); ctx.arc(128, 126, 62, Math.PI, 0); ctx.lineTo(190, 210); ctx.lineTo(66, 210); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e82c21'; ctx.beginPath(); ctx.arc(146, 120, 18, 0, Math.PI * 2); ctx.fill();
      } else if (idx === 1) {
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(128, 220); ctx.quadraticCurveTo(118, 140, 134, 42); ctx.stroke();
        [[126, 178, -46, -24], [126, 158, 48, -22], [126, 128, -44, -26], [129, 106, 44, -24], [131, 78, -32, -20]].forEach(([x, y, dx, dy]) => {
          ctx.beginPath(); ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + dx * 0.5, y + dy - 18, x + dx, y + dy);
          ctx.quadraticCurveTo(x + dx * 0.5, y + dy + 14, x, y); ctx.fill();
        });
      } else {
        ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(82, 200, 118, -Math.PI * 0.48, 0); ctx.stroke();
        ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(178, 86, 56, Math.PI * 0.35, Math.PI * 1.45); ctx.stroke();
        ctx.beginPath(); ctx.arc(178, 86, 20, 0, Math.PI * 2); ctx.fill();
      }
      upload('art_' + idx, c, true);
    });
    {
      const S = 128, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#f3f3f2'; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = '#18181b'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(64, 64, 56, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        ctx.lineWidth = i % 3 === 0 ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(64 + Math.sin(a) * 42, 64 - Math.cos(a) * 42);
        ctx.lineTo(64 + Math.sin(a) * 49, 64 - Math.cos(a) * 49);
        ctx.stroke();
      }
      ctx.fillStyle = '#e82c21'; ctx.beginPath(); ctx.arc(64, 64, 5, 0, Math.PI * 2); ctx.fill();
      upload('clock_face', c, true);
    }

    // 25. Rich Wallpaper Collection (strictly POT 256x256 for WebGL1 mipmaps!)
    // 25a. Minimalist B&W geometric lines / diamonds
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#f4f3ef'; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = 'rgba(28,30,34,0.22)'; ctx.lineWidth = 2;
      for (let i = -S; i <= S * 2; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + S, S); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i, S); ctx.lineTo(i + S, 0); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(28,30,34,0.10)'; ctx.lineWidth = 1;
      for (let i = 0; i < S; i += 64) {
        ctx.beginPath(); ctx.moveTo(i + 32, 0); ctx.lineTo(i + 32, S); ctx.stroke();
      }
      upload('wp_geom', c);
    }

    // 25b. Subtle Vertical Marble Wall Mural
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const u = x / S * 2.2, v = y / S * 1.4;
          const n = fbm(u + 4.1, v + 0.8, 4);
          const vein = Math.abs(Math.sin((u * 1.8 + v * 0.45 + n * 2.6) * Math.PI));
          const k = Math.pow(Math.min(1, vein), 0.14);
          const base = Math.max(150, Math.min(248, 242 - (1 - k) * 62 + (n - 0.5) * 14));
          const i = (y * S + x) * 4;
          d[i] = base; d[i + 1] = base; d[i + 2] = base + 2; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      upload('wp_marble', c);
    }

    // 25c. Monochrome Botanical Leaves Wallpaper
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#f3f2ee'; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = 'rgba(30,34,38,0.28)'; ctx.fillStyle = 'rgba(30,34,38,0.12)';
      const drawSprig = (ox, oy, sc, flip) => {
        ctx.save(); ctx.translate(ox, oy); ctx.scale(flip * sc, sc);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 95); ctx.quadraticCurveTo(-8, 10, 8, -75); ctx.stroke();
        [[-2, 58, -32, -16], [0, 38, 34, -14], [1, 8, -36, -18], [3, -18, 32, -18], [5, -46, -24, -14]].forEach(([x, y, dx, dy]) => {
          ctx.beginPath(); ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + dx * 0.5, y + dy - 16, x + dx, y + dy);
          ctx.quadraticCurveTo(x + dx * 0.5, y + dy + 12, x, y);
          ctx.fill(); ctx.stroke();
        });
        ctx.restore();
      };
      drawSprig(68, 128, 0.92, 1);
      drawSprig(196, 200, 0.78, -1);
      drawSprig(196, -56, 0.78, -1);
      upload('wp_leaves', c);
    }

    // 25d. Neoclassic Subtle Vertical Stripes
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      for (let x = 0; x < S; x += 32) {
        ctx.fillStyle = (x / 32) % 2 === 0 ? '#f4f3ef' : '#e4e1da';
        ctx.fillRect(x, 0, 32, S);
        ctx.fillStyle = 'rgba(17,17,19,0.05)';
        ctx.fillRect(x, 0, 1.5, S);
      }
      upload('wp_stripes', c);
    }

    // 25e. Brick wall (white loft & dark charcoal loft)
    function buildBrick(name, baseRGB, mortar, delta) {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = mortar; ctx.fillRect(0, 0, S, S);
      const rows = 8, cols = 4, rh = S / rows, cw = S / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let k = -1; k <= cols; k++) {
          const x = k * cw + off + 2.5, y = r * rh + 2.5;
          const t = (hash2(r * 17 + k, 3.3) - 0.5) * delta;
          const cl = v => Math.max(0, Math.min(255, v | 0));
          ctx.fillStyle = `rgb(${cl(baseRGB[0] + t)},${cl(baseRGB[1] + t)},${cl(baseRGB[2] + t)})`;
          ctx.fillRect(x, y, cw - 5, rh - 5);
          ctx.fillStyle = 'rgba(0,0,0,0.06)';
          ctx.fillRect(x, y + rh - 8, cw - 5, 3);
        }
      }
      upload(name, c);
    }
    buildBrick('wp_brick_white', [236, 235, 232], '#c6c4bf', 14);
    buildBrick('wp_brick_dark',  [62, 65, 72],    '#383b41', 18);

    // 25f. Venetian Decorative Plaster
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const n1 = fbm(x / 52, y / 52, 4);
          const n2 = fbm(x / 18 + 6, y / 18 + 3, 2);
          const v = Math.max(180, Math.min(244, 218 + (n1 - 0.5) * 44 + (n2 - 0.5) * 16));
          const i = (y * S + x) * 4;
          d[i] = v; d[i + 1] = v - 1; d[i + 2] = v - 4; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      upload('wp_plaster', c);
    }

    // 25g. Scandinavian Minimalist Arches
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#f3f1ec'; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = 'rgba(130,115,98,0.28)'; ctx.lineWidth = 3;
      const drawArch = (cx, by, r, h) => {
        ctx.beginPath(); ctx.moveTo(cx - r, by); ctx.lineTo(cx - r, by - h);
        ctx.arc(cx, by - h, r, Math.PI, 0); ctx.lineTo(cx + r, by); ctx.stroke();
      };
      drawArch(64, 240, 44, 130);
      drawArch(64, 240, 28, 118);
      drawArch(192, 128, 44, 110);
      drawArch(192, 256, 44, 0);
      upload('wp_arches', c);
    }

    // 25h. Soft Light Terrazzo Wallpaper
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#f1efe9'; ctx.fillRect(0, 0, S, S);
      const chips = ['#26272a', '#a3a7ad', '#c8b39e', '#d5c9bc', '#73767d'];
      for (let i = 0; i < 190; i++) {
        const cx = hash2(i, 4.1) * S, cy = hash2(i, 8.9) * S, r = 2 + hash2(i, 2.5) * 6;
        ctx.fillStyle = chips[i % chips.length];
        ctx.globalAlpha = 0.42;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      upload('wp_terrazzo', c);
    }

    // 25i. Vertical Wood & Graphite Slat Wall Panels
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const n = 12, sw = S / n;
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = '#2d2520'; ctx.fillRect(i * sw, 0, sw, S);
        const g = ctx.createLinearGradient(i * sw + 3, 0, (i + 1) * sw - 2, 0);
        g.addColorStop(0, '#8d6e52'); g.addColorStop(0.35, '#c29e7a'); g.addColorStop(1, '#785a40');
        ctx.fillStyle = g; ctx.fillRect(i * sw + 3, 0, sw - 5, S);
      }
      upload('wp_slats_wood', c);
    }

    // 26. Boucle upholstery (cozy knotted wool texture)
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#ebebea'; ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < 4200; i++) {
        const x = hash2(i, 1.3) * S, y = hash2(i, 4.7) * S;
        const r = 1.4 + hash2(i, 7.2) * 2.2;
        const v = Math.floor(204 + hash2(i, 2.9) * 51);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      upload('boucle', c);
    }

    // 27. Matte Leather grain texture
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const n = fbm(x / 12, y / 12, 3);
          const fine = smoothNoise(x * 0.45, y * 0.45);
          const v = Math.max(210, Math.min(255, 228 + (n - 0.5) * 28 + (fine - 0.5) * 18));
          const i = (y * S + x) * 4;
          d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      upload('leather', c);
    }

    // 28. Woven Rattan lamp shade texture
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#4e3722'; ctx.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 16) {
        const g = ctx.createLinearGradient(0, y, 0, y + 14);
        g.addColorStop(0, '#a67d4f'); g.addColorStop(0.5, '#d7b281'); g.addColorStop(1, '#8c653e');
        ctx.fillStyle = g;
        ctx.fillRect(0, y + 1, S, 11);
      }
      ctx.strokeStyle = 'rgba(65,42,20,0.65)'; ctx.lineWidth = 4;
      for (let x = 8; x < S; x += 24) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
      }
      upload('rattan', c);
    }

    // 29. Exposed Dishwasher Control Panel (black glass + digital timer)
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, S);
      g.addColorStop(0, '#181a1f'); g.addColorStop(0.18, '#101216'); g.addColorStop(1, '#262930');
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
      // Top control fascia bar
      ctx.fillStyle = '#0a0b0e'; ctx.fillRect(8, 8, S - 16, 42);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5; ctx.strokeRect(8, 8, S - 16, 42);
      // Display
      ctx.fillStyle = '#040507'; ctx.fillRect(96, 15, 64, 28);
      ctx.fillStyle = '#7ce0ff'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'center';
      ctx.fillText('0:45', 128, 35);
      // Program icons
      ctx.fillStyle = '#b4bac4';
      [34, 56, 78, 178, 200, 222].forEach((bx, idx) => {
        ctx.fillStyle = idx === 2 ? '#e82c21' : '#8b929d';
        ctx.beginPath(); ctx.arc(bx, 29, 4.5, 0, Math.PI * 2); ctx.fill();
      });
      // Recessed handle pocket
      ctx.fillStyle = '#08090b'; ctx.fillRect(46, 62, S - 92, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(46, 80, S - 92, 2);
      // Stainless accent badge
      ctx.fillStyle = '#6c727d'; ctx.font = 'bold 10px sans-serif';
      ctx.fillText('SILENCE · AUTO', 128, 232);
      upload('dw_panel', c, true);
    }

    // 30. Top-edge integrated dishwasher control strip (seen when door drops open!)
    {
      const W = 256, H = 64, c = makeCanvas(W, H), ctx = c.getContext('2d');
      ctx.fillStyle = '#1b1d22'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#090a0d'; ctx.fillRect(96, 14, 64, 36);
      ctx.fillStyle = '#6be2ff'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
      ctx.fillText('1:28', 128, 38);
      [26, 48, 70, 186, 208, 230].forEach((bx, idx) => {
        ctx.fillStyle = idx === 5 ? '#e82c21' : '#c6ccd6';
        ctx.fillRect(bx - 7, 25, 14, 14);
      });
      upload('dw_edge', c, true);
    }

    // 31. Ceramic plates & clean dishes texture hint for opened cabinets (subtle shelf shadow)
    {
      const S = 128, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#ecebe7'; ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, 0, S, 18); ctx.fillRect(0, S - 10, S, 10);
      upload('cab_inner', c);
    }

    // 32. Extra wallpapers: architectural concrete, soft waves, warm linen weave
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S), d = img.data;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const n = fbm(x / 46, y / 46, 3);
        const pit = (hash2(x * 1.9, y * 1.9) > 0.985) ? -28 : 0;
        const seam = (x % 128 < 2 || y % 128 < 2) ? -18 : 0;
        const v = Math.max(125, Math.min(220, 178 + (n - 0.5) * 38 + pit + seam));
        const i = (y * S + x) * 4;
        d[i] = v; d[i + 1] = v + 1; d[i + 2] = v + 3; d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      upload('wp_concrete', c);
    }
    {
      const S = 256, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#f2efe8'; ctx.fillRect(0, 0, S, S);
      ctx.strokeStyle = 'rgba(120,108,94,0.22)'; ctx.lineWidth = 4;
      for (let y = 16; y < S; y += 32) {
        ctx.beginPath();
        for (let x = 0; x <= S; x += 8) {
          const wy = y + Math.sin((x / S) * Math.PI * 4) * 10;
          if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      upload('wp_waves', c);
    }
    {
      const S = 128, c = makeCanvas(S, S), ctx = c.getContext('2d');
      ctx.fillStyle = '#eae5dc'; ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < S; i += 4) {
        ctx.fillStyle = i % 8 === 0 ? 'rgba(90,78,64,0.06)' : 'rgba(255,255,255,0.25)';
        ctx.fillRect(0, i, S, 1.5);
        ctx.fillRect(i, 0, 1.5, S);
      }
      upload('wp_linen', c);
    }

    return lib;
  }

  // Register any user-uploaded image (dataURL) as a live WebGL texture (auto-resized to 512x512 POT!)
  function registerDataURL(gl, lib, name, dataUrl, onReady) {
    if (!dataUrl) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const S = IS_MOBILE ? 256 : 512;
      const c = makeCanvas(S, S), ctx = c.getContext('2d');
      // Center-crop square so tiling stays proportional
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2, sy = (img.height - side) / 2;
      ctx.drawImage(img, sx, sy, side, side, 0, 0, S, S);
      if (lib[name]) gl.deleteTexture(lib[name]);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      lib[name] = tex;
      if (onReady) onReady();
    };
    img.src = dataUrl;
  }

  return { createLibrary, registerDataURL };
})();
