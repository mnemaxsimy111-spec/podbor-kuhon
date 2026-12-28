/* ==========================================================================
   КОНСТРУКТОР ПЛАНИРОВКИ ВСЕЙ КВАРТИРЫ (Canvas 2D)
   - Готовые планировки: Студия 28 м², 1-комн. 40 м², 2-комн. 58 м², 3-комн. 78 м²
   - Перетаскивайте комнаты и меняйте их размер, добавляйте новые зоны
   - Клик по комнате → открывает её в 3D-конструкторе!
   - Живой расчёт общей площади (м²) и бюджета ремонта всей квартиры
   ========================================================================== */

window.FLOOR_PLANNER = (() => {
  const ROOM_COLORS = {
    kitchen:  { fill: 'rgba(232,44,33,0.14)',  stroke: '#e82c21', label: 'Кухня' },
    living:   { fill: 'rgba(59,130,246,0.14)', stroke: '#2563eb', label: 'Гостиная' },
    bedroom:  { fill: 'rgba(139,92,246,0.14)', stroke: '#7c3aed', label: 'Спальня' },
    bathroom: { fill: 'rgba(14,165,233,0.18)', stroke: '#0284c7', label: 'Ванная' },
    hallway:  { fill: 'rgba(100,116,139,0.14)',stroke: '#475569', label: 'Прихожая' }
  };

  const TEMPLATES = {
    studio28: {
      name: 'Студия · ~28 м²',
      rooms: [
        { id: 'r1', type: 'kitchen',  name: 'Кухня',    x: 0.4, y: 0.4, w: 2.85, l: 3.65 },
        { id: 'r2', type: 'living',   name: 'Гостиная', x: 3.3, y: 0.4, w: 3.4,  l: 3.65 },
        { id: 'r3', type: 'hallway',  name: 'Прихожая', x: 0.4, y: 4.1, w: 3.2,  l: 1.6 },
        { id: 'r4', type: 'bathroom', name: 'Ванная',   x: 3.65,y: 4.1, w: 2.2,  l: 1.8 }
      ]
    },
    one40: {
      name: '1-комнатная · ~40 м²',
      rooms: [
        { id: 'r1', type: 'kitchen',  name: 'Кухня',    x: 0.4, y: 0.4, w: 2.85, l: 3.65 },
        { id: 'r2', type: 'bedroom',  name: 'Спальня',  x: 3.3, y: 0.4, w: 3.8,  l: 4.2 },
        { id: 'r3', type: 'hallway',  name: 'Прихожая', x: 0.4, y: 4.1, w: 2.85, l: 2.2 },
        { id: 'r4', type: 'bathroom', name: 'Ванная',   x: 3.3, y: 4.65,w: 2.4,  l: 1.9 }
      ]
    },
    two58: {
      name: '2-комнатная · ~58 м²',
      rooms: [
        { id: 'r1', type: 'kitchen',  name: 'Кухня',    x: 0.4, y: 0.4, w: 2.85, l: 3.65 },
        { id: 'r2', type: 'living',   name: 'Гостиная', x: 3.3, y: 0.4, w: 4.4,  l: 4.2 },
        { id: 'r3', type: 'bedroom',  name: 'Спальня',  x: 0.4, y: 4.1, w: 3.4,  l: 3.8 },
        { id: 'r4', type: 'hallway',  name: 'Прихожая', x: 3.85,y: 4.65,w: 3.2,  l: 2.0 },
        { id: 'r5', type: 'bathroom', name: 'Ванная',   x: 3.85,y: 6.7, w: 2.4,  l: 1.9 }
      ]
    },
    three78: {
      name: '3-комнатная · ~78 м²',
      rooms: [
        { id: 'r1', type: 'kitchen',  name: 'Кухня',      x: 0.4, y: 0.4, w: 3.2,  l: 3.8 },
        { id: 'r2', type: 'living',   name: 'Гостиная',   x: 3.65,y: 0.4, w: 4.8,  l: 4.4 },
        { id: 'r3', type: 'bedroom',  name: 'Спальня 1',  x: 0.4, y: 4.25,w: 3.6,  l: 4.0 },
        { id: 'r4', type: 'bedroom',  name: 'Детская',    x: 4.05,y: 4.85,w: 3.6,  l: 3.8 },
        { id: 'r5', type: 'hallway',  name: 'Прихожая',   x: 0.4, y: 8.3, w: 4.6,  l: 1.9 },
        { id: 'r6', type: 'bathroom', name: 'Ванная',     x: 5.05,y: 8.7, w: 2.6,  l: 2.0 }
      ]
    }
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function create(canvas, opts = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let rooms = clone(TEMPLATES.two58.rooms);
    let selectedId = 'r1';
    let dragId = null, mode = 'move', dragOff = { x: 0, y: 0 };
    let tf = { ox: 0, oy: 0, sc: 44 };

    function totalArea() {
      return rooms.reduce((s, r) => s + r.w * r.l, 0);
    }

    function fit() {
      const cw = Math.max(280, canvas.clientWidth || 640);
      const ch = Math.max(280, canvas.clientHeight || 380);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const maxX = Math.max(8, ...rooms.map(r => r.x + r.w)) + 0.8;
      const maxY = Math.max(7, ...rooms.map(r => r.y + r.l)) + 0.8;
      tf.sc = Math.min((cw - 32) / maxX, (ch - 32) / maxY);
      tf.ox = (cw - maxX * tf.sc) * 0.5 + 16;
      tf.oy = (ch - maxY * tf.sc) * 0.5 + 16;
      return { cw, ch };
    }

    function draw() {
      const { cw, ch } = fit();
      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = '#faf9f5';
      ctx.fillRect(0, 0, cw, ch);

      // 1-meter architectural grid
      ctx.strokeStyle = 'rgba(17,17,19,0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < 14; gx++) {
        const px = tf.ox + gx * tf.sc;
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, ch); ctx.stroke();
      }
      for (let gy = 0; gy < 14; gy++) {
        const py = tf.oy + gy * tf.sc;
        ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(cw, py); ctx.stroke();
      }

      rooms.forEach(r => {
        const st = ROOM_COLORS[r.type] || ROOM_COLORS.living;
        const x = tf.ox + r.x * tf.sc, y = tf.oy + r.y * tf.sc;
        const w = r.w * tf.sc, h = r.l * tf.sc;
        const isSel = r.id === selectedId;

        ctx.fillStyle = st.fill;
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = isSel ? '#111113' : st.stroke;
        ctx.lineWidth = isSel ? 3 : 2;
        ctx.strokeRect(x, y, w, h);

        // Resize corner handle
        ctx.fillStyle = isSel ? '#e82c21' : st.stroke;
        ctx.fillRect(x + w - 10, y + h - 10, 10, 10);

        // Title + area
        ctx.fillStyle = '#111113';
        ctx.font = '800 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(r.name, x + w * 0.5, y + h * 0.5 - 8);
        ctx.fillStyle = '#5b5b62';
        ctx.font = '700 10px ui-monospace, monospace';
        ctx.fillText(`${r.w.toFixed(2)}×${r.l.toFixed(2)} м · ${(r.w * r.l).toFixed(1)} м²`, x + w * 0.5, y + h * 0.5 + 10);
      });
    }

    function hit(cx, cy) {
      for (let i = rooms.length - 1; i >= 0; i--) {
        const r = rooms[i];
        const x = tf.ox + r.x * tf.sc, y = tf.oy + r.y * tf.sc;
        const w = r.w * tf.sc, h = r.l * tf.sc;
        if (cx >= x + w - 16 && cx <= x + w + 6 && cy >= y + h - 16 && cy <= y + h + 6) {
          return { room: r, mode: 'resize' };
        }
        if (cx >= x && cx <= x + w && cy >= y && cy <= y + h) {
          return { room: r, mode: 'move' };
        }
      }
      return null;
    }

    canvas.addEventListener('pointerdown', e => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
      const h = hit(cx, cy);
      if (h) {
        selectedId = h.room.id; dragId = h.room.id; mode = h.mode;
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        dragOff = { x: (cx - tf.ox) / tf.sc - h.room.x, y: (cy - tf.oy) / tf.sc - h.room.y };
        if (opts.onChange) opts.onChange(rooms, selectedId);
      } else {
        selectedId = null;
        if (opts.onChange) opts.onChange(rooms, null);
      }
      draw();
    });
    canvas.addEventListener('pointermove', e => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
      if (!dragId) {
        const h = hit(cx, cy);
        canvas.style.cursor = h ? (h.mode === 'resize' ? 'nwse-resize' : 'grab') : 'default';
        return;
      }
      const r = rooms.find(q => q.id === dragId); if (!r) return;
      const rx = (cx - tf.ox) / tf.sc, ry = (cy - tf.oy) / tf.sc;
      if (mode === 'resize') {
        r.w = Math.max(1.6, Math.min(7.0, Math.round((rx - r.x) * 10) / 10));
        r.l = Math.max(1.6, Math.min(7.0, Math.round((ry - r.y) * 10) / 10));
      } else {
        r.x = Math.max(0.1, Math.min(10, Math.round((rx - dragOff.x) * 10) / 10));
        r.y = Math.max(0.1, Math.min(10, Math.round((ry - dragOff.y) * 10) / 10));
      }
      draw();
      if (opts.onChange) opts.onChange(rooms, selectedId);
    });
    const end = () => { dragId = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);

    draw();
    return {
      TEMPLATES,
      setTemplate(id) {
        const tpl = TEMPLATES[id]; if (!tpl) return;
        rooms = clone(tpl.rooms);
        selectedId = rooms[0] ? rooms[0].id : null;
        draw();
        if (opts.onChange) opts.onChange(rooms, selectedId);
      },
      addRoom(type) {
        const st = ROOM_COLORS[type] || ROOM_COLORS.living;
        const nr = { id: 'r' + Date.now(), type, name: st.label, x: 1.0 + (rooms.length % 3) * 0.6, y: 1.0 + (rooms.length % 3) * 0.5, w: 3.0, l: 3.4 };
        rooms.push(nr); selectedId = nr.id; draw();
        if (opts.onChange) opts.onChange(rooms, selectedId);
      },
      removeSelected() {
        if (!selectedId || rooms.length <= 1) return;
        rooms = rooms.filter(r => r.id !== selectedId);
        selectedId = rooms[0].id; draw();
        if (opts.onChange) opts.onChange(rooms, selectedId);
      },
      getSelected() { return rooms.find(r => r.id === selectedId) || null; },
      getRooms() { return rooms; },
      totalArea,
      draw
    };
  }

  return { create, TEMPLATES, ROOM_COLORS };
})();
