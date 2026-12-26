/* ==========================================================================
   ИНТЕРАКТИВНЫЙ 2D-ПЛАНИРОВЩИК (СВЕРХУ) — синхронизирован с 3D в реальном времени!
   - Перетаскивайте холодильник, стол, диван, стулья, ТВ, цветок и люстру пальцем или мышью
   - Автоматический расчёт ширины прохода (зелёный / янтарный / красный)
   - Показывает окно, балконную и входную дверь с дугами открывания, гарнитур, мойку, плиту и ПММ
   ========================================================================== */

window.PLAN_2D = (() => {
  function create(canvas, opts = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let room = { W: 2.85, L: 3.65, H: 2.58 };
    let cfg = {};
    let layout = window.KITCHEN_CATALOG.cloneDefaultLayout();
    let selectedId = null;
    let dragId = null;
    let dragOff = { x: 0, z: 0 };
    let tf = { ox: 0, oy: 0, sc: 100 };

    const ITEM_SIZES = {
      fridge:  { w: 0.60, l: 0.60, color: '#f3f4f6', stroke: '#111113', short: 'Bosch' },
      table:   { w: 0.72, l: 1.12, color: '#d7d5d0', stroke: '#111113', short: 'Стол' },
      sofa:    { w: 0.70, l: 1.62, color: '#2b2d32', stroke: '#111113', short: 'Диван' },
      chair1:  { w: 0.42, l: 0.42, color: '#e8e6e0', stroke: '#33363b', short: 'С1' },
      chair2:  { w: 0.42, l: 0.42, color: '#e8e6e0', stroke: '#33363b', short: 'С2' },
      chair3:  { w: 0.42, l: 0.42, color: '#e8e6e0', stroke: '#33363b', short: 'С3' },
      chair4:  { w: 0.42, l: 0.42, color: '#e8e6e0', stroke: '#33363b', short: 'С4' },
      tv:      { w: 0.76, l: 0.12, color: '#e82c21', stroke: '#111113', short: 'ТВ' },
      plant:   { w: 0.30, l: 0.30, color: '#3b7a4a', stroke: '#1e3e26', short: 'Ваза' },
      pendant: { w: 0.40, l: 0.40, color: '#f59e0b', stroke: '#b45309', short: 'Свет' }
    };

    function getItemSize(id) {
      const CAT = window.KITCHEN_CATALOG;
      if (id === 'sofa') {
        const sm = CAT.SOFA_MODELS[cfg.sofaModel] || CAT.SOFA_MODELS.straight;
        return { ...ITEM_SIZES.sofa, w: sm.w, l: sm.l };
      }
      if (id === 'table') {
        if (cfg.tableModel === 'round_wood') return { ...ITEM_SIZES.table, w: 0.95, l: 0.95, round: true };
        if (cfg.tableModel === 'oval_calacatta') return { ...ITEM_SIZES.table, w: 0.78, l: 1.12, oval: true };
      }
      return ITEM_SIZES[id] || { w: 0.4, l: 0.4, color: '#ddd', stroke: '#111', short: id };
    }

    function toCanvas(x, z) {
      return { cx: tf.ox + x * tf.sc, cy: tf.oy + z * tf.sc };
    }
    function toRoom(cx, cy) {
      return { x: (cx - tf.ox) / tf.sc, z: (cy - tf.oy) / tf.sc };
    }

    function calcAisleCm() {
      const mir = layout.kitchenSide === 'right';
      const cabEdge = mir ? room.W - 0.625 : 0.625;
      const items = layout.items || {};
      let minClear = 2.0;
      ['table', 'sofa', 'chair1', 'chair2', 'chair3', 'chair4'].forEach(id => {
        const it = items[id];
        if (!it || it.visible === false) return;
        const sz = getItemSize(id);
        const rad = ((it.rot || 0) * Math.PI) / 180;
        const hx = Math.abs(Math.cos(rad)) * sz.w * 0.5 + Math.abs(Math.sin(rad)) * sz.l * 0.5;
        const dist = mir ? (cabEdge - (it.x + hx)) : ((it.x - hx) - cabEdge);
        if (dist < minClear) minClear = dist;
      });
      return Math.round(minClear * 100);
    }

    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(240, canvas.clientWidth || 360);
      const ch = Math.max(280, canvas.clientHeight || 420);
      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const pad = 34;
      const sc = Math.min((cw - pad * 2) / room.W, (ch - pad * 2) / room.L);
      tf.sc = sc;
      tf.ox = (cw - room.W * sc) * 0.5;
      tf.oy = (ch - room.L * sc) * 0.5;

      // Blueprint floor
      ctx.fillStyle = '#faf9f5';
      ctx.fillRect(tf.ox, tf.oy, room.W * sc, room.L * sc);

      // Subtle 0.5m grid
      ctx.strokeStyle = 'rgba(17,17,19,0.06)';
      ctx.lineWidth = 1;
      for (let x = 0.5; x < room.W; x += 0.5) {
        const p = toCanvas(x, 0); ctx.beginPath(); ctx.moveTo(p.cx, tf.oy); ctx.lineTo(p.cx, tf.oy + room.L * sc); ctx.stroke();
      }
      for (let z = 0.5; z < room.L; z += 0.5) {
        const p = toCanvas(0, z); ctx.beginPath(); ctx.moveTo(tf.ox, p.cy); ctx.lineTo(tf.ox + room.W * sc, p.cy); ctx.stroke();
      }

      // Kitchen run
      const mir = layout.kitchenSide === 'right';
      const baseLay = cfg.stove || 'under';
      const isTower = baseLay === 'tower' || baseLay === 'dual_towers';
      const isDual = baseLay === 'dual_towers';
      const isPen = baseLay === 'peninsula';
      const isL = cfg.tvZone === 'lshape' || baseLay === 'l_corner';
      const kx0 = mir ? room.W - 0.625 : 0;
      const kw = 0.625 * sc;
      ctx.fillStyle = '#1f2125';
      ctx.globalAlpha = 0.14;
      ctx.fillRect(tf.ox + kx0 * sc, tf.oy + 0.12 * sc, kw, (room.L - 0.12) * sc);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#111113';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(tf.ox + kx0 * sc, tf.oy + 0.12 * sc, kw, (room.L - 0.12) * sc);

      // Zone indicators (Cooktop, Sink, Dishwasher)
      const CAT = window.KITCHEN_CATALOG;
      const dwObj = CAT.DISHWASHERS[cfg.dishwasher || 'none'] || CAT.DISHWASHERS.none;
      const runStart = 0.12 + (isTower ? 0.60 : 0);
      const runEnd = isDual ? (room.L - 0.60) : (isL || isPen ? (room.L - 0.50) : room.L);
      let cookZ0 = isTower ? 0.72 : 0.60;
      let sinkZ0 = 2.97, sinkZ1 = Math.min(room.L - 0.12, 3.53);
      if (isDual || isL || isPen) { cookZ0 = isTower ? 0.72 : 0.60; sinkZ0 = runEnd - 0.58; sinkZ1 = runEnd - 0.02; }
      else if (layout.moduleOrder === 'swapped') { sinkZ0 = runStart + 0.04; sinkZ1 = sinkZ0 + 0.56; cookZ0 = Math.max(sinkZ1 + 0.50, runEnd - 0.66); }
      else if (layout.moduleOrder === 'center_sink') { cookZ0 = runStart + (isTower ? 0 : 0.48); const m = (cookZ0 + 0.60 + runEnd) * 0.5; sinkZ0 = m - 0.28; sinkZ1 = m + 0.28; }

      const drawZone = (z0, z1, fill, lbl) => {
        ctx.fillStyle = fill;
        ctx.fillRect(tf.ox + (kx0 + 0.06) * sc, tf.oy + z0 * sc, 0.50 * sc, (z1 - z0) * sc);
        ctx.fillStyle = '#fff';
        ctx.font = '700 9px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, tf.ox + (kx0 + 0.31) * sc, tf.oy + ((z0 + z1) * 0.5) * sc);
      };
      if (isTower) drawZone(0.12, 0.72, '#3b3e44', 'ПЕН');
      drawZone(cookZ0, cookZ0 + 0.60, '#181a1d', 'ПЛ');
      drawZone(sinkZ0, sinkZ1, '#3b82f6', 'МОЙ');
      if (dwObj.width > 0 && cfg.dishwasher !== 'compact_45') {
        const dz1 = layout.moduleOrder === 'swapped' ? (sinkZ1 + 0.02 + dwObj.width) : (sinkZ0 - 0.02);
        const dz0 = dz1 - dwObj.width;
        drawZone(dz0, dz1, '#e82c21', `ПММ`);
      }
      if (isDual) drawZone(room.L - 0.60, room.L, '#3b3e44', 'ПЕН');
      if (isPen) {
        const px = mir ? (room.W - 1.42) : 0.58;
        ctx.fillStyle = 'rgba(31,33,37,0.18)';
        ctx.fillRect(tf.ox + px * sc, tf.oy + (room.L - 0.54) * sc, 0.84 * sc, 0.48 * sc);
        ctx.strokeStyle = '#111113'; ctx.strokeRect(tf.ox + px * sc, tf.oy + (room.L - 0.54) * sc, 0.84 * sc, 0.48 * sc);
      }
      if (isL) {
        const lx = mir ? (room.W - 1.58) : 0.0;
        ctx.fillStyle = 'rgba(31,33,37,0.18)';
        ctx.fillRect(tf.ox + lx * sc, tf.oy + (room.L - 0.45) * sc, 1.58 * sc, 0.45 * sc);
      }

      // Room walls + Window + Balcony door + Entry door swing arc
      ctx.strokeStyle = '#111113';
      ctx.lineWidth = 4;
      ctx.strokeRect(tf.ox, tf.oy, room.W * sc, room.L * sc);

      const winX0 = Math.min(0.72, room.W * 0.25), winX1 = Math.min(1.58, room.W * 0.56);
      const balX0 = Math.min(1.62, room.W * 0.57), balX1 = Math.min(2.28, room.W * 0.80);
      const doorX0 = Math.min(1.72, room.W * 0.60), doorX1 = Math.min(2.54, room.W * 0.89);

      // Window highlight (sky blue)
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(tf.ox + winX0 * sc, tf.oy); ctx.lineTo(tf.ox + winX1 * sc, tf.oy); ctx.stroke();
      // Balcony door + swing arc
      ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(tf.ox + balX0 * sc, tf.oy); ctx.lineTo(tf.ox + balX1 * sc, tf.oy); ctx.stroke();
      ctx.strokeStyle = 'rgba(14,165,233,0.35)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(tf.ox + balX1 * sc, tf.oy, (balX1 - balX0) * sc, Math.PI * 0.5, Math.PI); ctx.stroke();
      // Hallway door gap + swing arc
      ctx.strokeStyle = '#faf9f5'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(tf.ox + doorX0 * sc, tf.oy + room.L * sc); ctx.lineTo(tf.ox + doorX1 * sc, tf.oy + room.L * sc); ctx.stroke();
      ctx.strokeStyle = 'rgba(17,17,19,0.28)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(tf.ox + doorX1 * sc, tf.oy + room.L * sc, (doorX1 - doorX0) * sc, Math.PI, Math.PI * 1.5); ctx.stroke();

      // Dimension labels
      ctx.fillStyle = '#5b5b62';
      ctx.font = '700 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`ОКНО  ·  ${room.W.toFixed(2)} м`, tf.ox + room.W * 0.5 * sc, tf.oy - 14);
      ctx.fillText(`ВХОД`, tf.ox + (doorX0 + doorX1) * 0.5 * sc, tf.oy + room.L * sc + 16);
      ctx.save();
      ctx.translate(tf.ox - 14, tf.oy + room.L * 0.5 * sc);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(`${room.L.toFixed(2)} м`, 0, 0);
      ctx.restore();

      // Drawable movable items (order so pendant is on top, subtle dashed!)
      const order = ['sofa', 'table', 'fridge', 'chair1', 'chair2', 'chair3', 'chair4', 'plant', 'tv', 'pendant'];
      order.forEach(id => {
        const it = layout.items[id];
        if (!it || it.visible === false) return;
        const sz = getItemSize(id);
        const p = toCanvas(it.x, it.z);
        const isSel = selectedId === id;

        ctx.save();
        ctx.translate(p.cx, p.cy);
        if (id === 'tv') {
          if (it.wall === 'right' || it.wall === 'left') ctx.rotate(Math.PI / 2);
        } else {
          ctx.rotate(((it.rot || 0) * Math.PI) / 180);
        }

        if (id === 'pendant') {
          ctx.strokeStyle = isSel ? '#e82c21' : 'rgba(217,119,6,0.75)';
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = isSel ? 2.5 : 1.5;
          ctx.beginPath(); ctx.arc(0, 0, sz.w * 0.5 * sc, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        } else {
          const rw = sz.w * sc, rl = sz.l * sc;
          ctx.fillStyle = id === 'sofa' ? (cfg.sofaHex || '#2b2d32') : (id.startsWith('chair') ? (cfg.chairHex || '#e8e6e0') : sz.color);
          ctx.strokeStyle = isSel ? '#e82c21' : sz.stroke;
          ctx.lineWidth = isSel ? 2.6 : 1.5;
          if (sz.round) {
            ctx.beginPath(); ctx.arc(0, 0, rw * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          } else if (sz.oval) {
            ctx.beginPath(); ctx.ellipse(0, 0, rw * 0.5, rl * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(-rw * 0.5, -rl * 0.5, rw, rl, 4) : ctx.rect(-rw * 0.5, -rl * 0.5, rw, rl);
            ctx.fill(); ctx.stroke();
          }
          // Direction tick showing "front" of sofa / fridge / chair
          if (id === 'sofa' || id === 'fridge') {
            ctx.fillStyle = '#e82c21';
            ctx.fillRect(-rw * 0.5 - 1, -rl * 0.25, 3.5, rl * 0.5);
          } else if (id.startsWith('chair')) {
            ctx.fillStyle = 'rgba(17,17,19,0.55)';
            ctx.fillRect(-rw * 0.5, -rl * 0.42, 4, rl * 0.84);
          }
          // High-contrast label
          const bgHex = ctx.fillStyle;
          ctx.fillStyle = (id === 'sofa' || id === 'tv') ? '#ffffff' : '#111113';
          if (id === 'sofa') {
            const rgb = CAT.hexToRGB(cfg.sofaHex || '#2b2d32');
            ctx.fillStyle = (rgb[0]*0.3 + rgb[1]*0.59 + rgb[2]*0.11) > 0.56 ? '#111113' : '#ffffff';
          }
          if (id.startsWith('chair')) {
            const rgb = CAT.hexToRGB(cfg.chairHex || '#e8e6e0');
            ctx.fillStyle = (rgb[0]*0.3 + rgb[1]*0.59 + rgb[2]*0.11) > 0.56 ? '#111113' : '#ffffff';
          }
          ctx.font = '800 9px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sz.short, 0, 0);
        }
        ctx.restore();
      });
    }

    function hitTest(cx, cy) {
      const order = ['pendant', 'tv', 'plant', 'chair1', 'chair2', 'chair3', 'chair4', 'fridge', 'table', 'sofa'];
      for (const id of order) {
        const it = layout.items[id];
        if (!it || it.visible === false) continue;
        const sz = getItemSize(id);
        const r = toRoom(cx, cy);
        const dx = r.x - it.x, dz = r.z - it.z;
        const ang = -((it.rot || 0) * Math.PI) / 180;
        const lx = dx * Math.cos(ang) - dz * Math.sin(ang);
        const lz = dx * Math.sin(ang) + dz * Math.cos(ang);
        const pad = id === 'tv' ? 0.14 : 0.05;
        const hw = (id === 'tv' && (it.wall === 'right' || it.wall === 'left') ? 0.16 : sz.w * 0.5 + pad);
        const hl = (id === 'tv' && (it.wall === 'right' || it.wall === 'left') ? 0.42 : sz.l * 0.5 + pad);
        if (Math.abs(lx) <= hw && Math.abs(lz) <= hl) return id;
      }
      return null;
    }

    canvas.addEventListener('pointerdown', e => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
      const hit = hitTest(cx, cy);
      selectedId = hit;
      if (hit) {
        dragId = hit;
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        const r = toRoom(cx, cy);
        dragOff = { x: layout.items[hit].x - r.x, z: layout.items[hit].z - r.z };
        if (opts.onSelect) opts.onSelect(hit);
      } else if (opts.onSelect) {
        opts.onSelect(null);
      }
      draw();
    });

    canvas.addEventListener('pointermove', e => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
      if (!dragId) {
        canvas.style.cursor = hitTest(cx, cy) ? 'grab' : 'default';
        return;
      }
      const r = toRoom(cx, cy);
      const it = layout.items[dragId];
      if (!it) return;
      let nx = Math.max(0.18, Math.min(room.W - 0.18, r.x + dragOff.x));
      let nz = Math.max(0.18, Math.min(room.L - 0.18, r.z + dragOff.z));
      nx = Math.round(nx * 20) / 20;
      nz = Math.round(nz * 20) / 20;
      it.x = nx; it.z = nz;
      if (dragId === 'table') {
        layout.items.pendant = { ...(layout.items.pendant || {}), x: nx, z: nz, visible: true };
      }
      if (dragId === 'tv') {
        const dF = room.L - nz, dR = room.W - nx, dL = nx;
        if (dR < dF && dR < dL) { it.wall = 'right'; it.x = room.W - 0.06; }
        else if (dL < dF && dL < dR) { it.wall = 'left'; it.x = 0.06; }
        else { it.wall = 'front'; it.z = room.L - 0.06; }
      }
      draw();
      if (opts.onChange) opts.onChange(dragId, true);
    });

    const endDrag = () => {
      if (dragId) {
        const d = dragId; dragId = null;
        if (opts.onChange) opts.onChange(d, false);
      }
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    return {
      update(nextRoom, nextCfg, nextLayout, nextSel) {
        if (nextRoom) room = nextRoom;
        if (nextCfg) cfg = nextCfg;
        if (nextLayout) layout = nextLayout;
        if (nextSel !== undefined) selectedId = nextSel;
        draw();
      },
      calcAisleCm,
      draw
    };
  }

  return { create };
})();