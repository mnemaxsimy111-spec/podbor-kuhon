/* ==========================================================================
   КОНСТРУКТОР ПЛАНИРОВКИ КВАРТИРЫ И 2-/3-ЭТАЖНОГО ДОМА (Canvas 2D)
   - Этажность: 1, 2 или 3 этажа (переключение «1 эт. / 2 эт. / 3 эт.»)
   - Лестницы (прямая, Г-образная, П-образная) — автоматически синхронизируются
     между ВСЕМИ этажами дома!
   - Балконы и лоджии (значок шкафов + верёвки для белья) на любом этаже
   - Шаблоны: С нуля, Студия 28, 1-комн 40, 2-комн 58, 3-комн 78,
     Дом 2 эт. 110 м², Коттедж 2 эт. 165 м², Дом 3 эт. 185 м²
   - Удобное перетаскивание и масштабирование пальцем на телефонах
   ========================================================================== */

window.FLOOR_PLANNER = (() => {
  const ROOM_COLORS = {
    kitchen:  { fill: 'rgba(232,44,33,0.14)',  stroke: '#e82c21', label: 'Кухня' },
    living:   { fill: 'rgba(59,130,246,0.14)', stroke: '#2563eb', label: 'Гостиная' },
    bedroom:  { fill: 'rgba(139,92,246,0.14)', stroke: '#7c3aed', label: 'Спальня' },
    bathroom: { fill: 'rgba(14,165,233,0.18)', stroke: '#0284c7', label: 'Ванная' },
    hallway:  { fill: 'rgba(100,116,139,0.14)',stroke: '#475569', label: 'Прихожая' },
    balcony:  { fill: 'rgba(16,185,129,0.16)', stroke: '#059669', label: 'Балкон' },
    stairs:   { fill: 'rgba(245,158,11,0.20)', stroke: '#d97706', label: 'Лестница' },
    garage:   { fill: 'rgba(51,65,85,0.20)',   stroke: '#334155', label: 'Гараж' },
    workshop: { fill: 'rgba(180,83,9,0.16)',   stroke: '#b45309', label: 'Мастерская' },
    utility:  { fill: 'rgba(71,85,105,0.15)',  stroke: '#475569', label: 'Хозблок' }
  };

  const STAIR_STYLES = {
    straight: { id: 'straight', name: 'Прямая маршевая' },
    l_shape:  { id: 'l_shape',  name: 'Г-образная' },
    u_shape:  { id: 'u_shape',  name: 'П-образная' }
  };

  const TEMPLATES = {
    scratch1: {
      name: 'С нуля · 1 эт.',
      objectType: 'apartment',
      floors: 1,
      stairStyle: 'straight',
      rooms: [
        { id: 's1', type: 'living',  name: 'Комната 1', x: 0.6, y: 0.6, w: 3.6, l: 4.0, floor: 1 },
        { id: 's2', type: 'balcony', name: 'Балкон',    x: 0.6, y: 4.65,w: 3.6, l: 1.5, floor: 1 }
      ]
    },
    studio28: {
      name: 'Студия · 28 м²',
      objectType: 'apartment',
      floors: 1,
      stairStyle: 'straight',
      rooms: [
        { id: 'r1', type: 'kitchen',  name: 'Кухня',    x: 0.4, y: 0.4, w: 2.85, l: 3.65, floor: 1 },
        { id: 'r2', type: 'living',   name: 'Гостиная', x: 3.3, y: 0.4, w: 3.4,  l: 3.65, floor: 1 },
        { id: 'r3', type: 'hallway',  name: 'Прихожая', x: 0.4, y: 4.1, w: 3.2,  l: 1.6,  floor: 1 },
        { id: 'r4', type: 'bathroom', name: 'Ванная',   x: 3.65,y: 4.1, w: 2.2,  l: 1.8,  floor: 1 },
        { id: 'r5', type: 'balcony',  name: 'Балкон',   x: 3.3, y: 5.95,w: 3.4,  l: 1.45, floor: 1 }
      ]
    },
    one40: {
      name: '1-комн · 40 м²',
      objectType: 'apartment',
      floors: 1,
      stairStyle: 'straight',
      rooms: [
        { id: 'r1', type: 'kitchen',  name: 'Кухня',    x: 0.4, y: 0.4, w: 2.85, l: 3.65, floor: 1 },
        { id: 'r2', type: 'bedroom',  name: 'Спальня',  x: 3.3, y: 0.4, w: 3.8,  l: 4.2,  floor: 1 },
        { id: 'r3', type: 'hallway',  name: 'Прихожая', x: 0.4, y: 4.1, w: 2.85, l: 2.2,  floor: 1 },
        { id: 'r4', type: 'bathroom', name: 'Ванная',   x: 3.3, y: 4.65,w: 2.4,  l: 1.9,  floor: 1 },
        { id: 'r5', type: 'balcony',  name: 'Балкон',   x: 0.4, y: 6.35,w: 3.4,  l: 1.45, floor: 1 }
      ]
    },
    two58: {
      name: '2-комн · 58 м² (Пример)',
      objectType: 'apartment',
      floors: 1,
      stairStyle: 'straight',
      rooms: [
        { id: 'r1', type: 'kitchen',  name: 'Кухня',    x: 0.4, y: 0.4, w: 2.85, l: 3.65, floor: 1 },
        { id: 'r2', type: 'living',   name: 'Гостиная', x: 3.3, y: 0.4, w: 4.4,  l: 4.2,  floor: 1 },
        { id: 'r3', type: 'bedroom',  name: 'Спальня',  x: 0.4, y: 4.1, w: 3.4,  l: 3.8,  floor: 1 },
        { id: 'r4', type: 'hallway',  name: 'Прихожая', x: 3.85,y: 4.65,w: 3.2,  l: 2.0,  floor: 1 },
        { id: 'r5', type: 'bathroom', name: 'Ванная',   x: 3.85,y: 6.7, w: 2.4,  l: 1.9,  floor: 1 },
        { id: 'r6', type: 'balcony',  name: 'Балкон',   x: 7.75,y: 0.6, w: 1.5,  l: 3.6,  floor: 1 }
      ]
    },
    three78: {
      name: '3-комн · 78 м²',
      objectType: 'apartment',
      floors: 1,
      stairStyle: 'straight',
      rooms: [
        { id: 'r1', type: 'kitchen',  name: 'Кухня',    x: 0.4, y: 0.4, w: 3.2,  l: 3.8,  floor: 1 },
        { id: 'r2', type: 'living',   name: 'Гостиная', x: 3.65,y: 0.4, w: 4.8,  l: 4.4,  floor: 1 },
        { id: 'r3', type: 'bedroom',  name: 'Спальня 1',x: 0.4, y: 4.25,w: 3.6,  l: 4.0,  floor: 1 },
        { id: 'r4', type: 'bedroom',  name: 'Детская',  x: 4.05,y: 4.85,w: 3.6,  l: 3.8,  floor: 1 },
        { id: 'r5', type: 'hallway',  name: 'Прихожая', x: 0.4, y: 8.3, w: 4.6,  l: 1.9,  floor: 1 },
        { id: 'r6', type: 'bathroom', name: 'Ванная',   x: 5.05,y: 8.7, w: 2.6,  l: 2.0,  floor: 1 },
        { id: 'r7', type: 'balcony',  name: 'Лоджия',   x: 8.5, y: 0.6, w: 1.55, l: 3.8,  floor: 1 }
      ]
    },
    house2_110: {
      name: 'Дом 2 эт. · 110 м²',
      objectType: 'house',
      floors: 2,
      stairStyle: 'l_shape',
      rooms: [
        { id: 'h1_k',  type: 'kitchen',  name: 'Кухня',          x: 0.4, y: 0.4, w: 3.4, l: 3.6, floor: 1 },
        { id: 'h1_lv', type: 'living',   name: 'Гостиная',       x: 3.85,y: 0.4, w: 4.5, l: 4.2, floor: 1 },
        { id: 'h1_hw', type: 'hallway',  name: 'Холл 1 эт.',     x: 0.4, y: 4.05,w: 3.4, l: 2.2, floor: 1 },
        { id: 'h1_bt', type: 'bathroom', name: 'Санузел 1',      x: 3.85,y: 4.65,w: 2.2, l: 2.0, floor: 1 },
        { id: 'h1_st', type: 'stairs',   name: 'Лестница',       x: 6.1, y: 4.65,w: 2.25,l: 3.0, floor: 1 },
        { id: 'h1_bl', type: 'balcony',  name: 'Терраса / балк.',x: 8.4, y: 0.6, w: 1.7, l: 3.8, floor: 1 },
        { id: 'h2_b1', type: 'bedroom',  name: 'Спальня 1',      x: 0.4, y: 0.4, w: 3.9, l: 4.0, floor: 2 },
        { id: 'h2_b2', type: 'bedroom',  name: 'Детская',        x: 4.35,y: 0.4, w: 4.0, l: 4.0, floor: 2 },
        { id: 'h2_hw', type: 'hallway',  name: 'Холл 2 эт.',     x: 0.4, y: 4.45,w: 3.4, l: 2.2, floor: 2 },
        { id: 'h2_bt', type: 'bathroom', name: 'Ванная 2',       x: 3.85,y: 4.45,w: 2.2, l: 2.2, floor: 2 },
        { id: 'h2_st', type: 'stairs',   name: 'Лестница',       x: 6.1, y: 4.65,w: 2.25,l: 3.0, floor: 2 },
        { id: 'h2_bl', type: 'balcony',  name: 'Балкон 2 эт.',   x: 8.4, y: 0.6, w: 1.7, l: 3.6, floor: 2 }
      ]
    },
    house2_165: {
      name: 'Коттедж 2 эт. · 165 м²',
      objectType: 'house',
      floors: 2,
      stairStyle: 'u_shape',
      rooms: [
        { id: 'c1_k',  type: 'kitchen',  name: 'Кухня-столовая', x: 0.4, y: 0.4, w: 4.0, l: 4.4, floor: 1 },
        { id: 'c1_lv', type: 'living',   name: 'Гостиная',       x: 4.45,y: 0.4, w: 5.2, l: 4.8, floor: 1 },
        { id: 'c1_hw', type: 'hallway',  name: 'Прихожая',       x: 0.4, y: 4.85,w: 4.0, l: 2.6, floor: 1 },
        { id: 'c1_bt', type: 'bathroom', name: 'Санузел 1',      x: 4.45,y: 5.25,w: 2.6, l: 2.2, floor: 1 },
        { id: 'c1_st', type: 'stairs',   name: 'Лестница',       x: 7.1, y: 5.25,w: 2.55,l: 3.4, floor: 1 },
        { id: 'c1_bl', type: 'balcony',  name: 'Терраса 1 эт.',  x: 9.7, y: 0.6, w: 1.9, l: 4.4, floor: 1 },
        { id: 'c2_b1', type: 'bedroom',  name: 'Мастер-спальня', x: 0.4, y: 0.4, w: 4.4, l: 4.6, floor: 2 },
        { id: 'c2_b2', type: 'bedroom',  name: 'Спальня 2',      x: 4.85,y: 0.4, w: 3.8, l: 4.2, floor: 2 },
        { id: 'c2_b3', type: 'bedroom',  name: 'Кабинет',        x: 0.4, y: 5.05,w: 3.6, l: 3.2, floor: 2 },
        { id: 'c2_bt', type: 'bathroom', name: 'Ванная 2',       x: 4.05,y: 5.05,w: 3.0, l: 2.6, floor: 2 },
        { id: 'c2_st', type: 'stairs',   name: 'Лестница',       x: 7.1, y: 5.25,w: 2.55,l: 3.4, floor: 2 },
        { id: 'c2_bl', type: 'balcony',  name: 'Балкон 2 эт.',   x: 9.7, y: 0.6, w: 1.85,l: 4.0, floor: 2 },
        { id: 'c2_b4', type: 'balcony',  name: 'Лоджия (каб.)',  x: 0.4, y: 8.3, w: 3.6, l: 1.5, floor: 2 }
      ]
    },
    house3_185: {
      name: 'Дом 3 эт. · 185 м²',
      objectType: 'house',
      floors: 3,
      stairStyle: 'u_shape',
      rooms: [
        // Этаж 1 — дневная зона
        { id: 'd1_k',  type: 'kitchen',  name: 'Кухня-столовая', x: 0.4, y: 0.4, w: 3.8, l: 4.0, floor: 1 },
        { id: 'd1_lv', type: 'living',   name: 'Гостиная',       x: 4.25,y: 0.4, w: 4.8, l: 4.4, floor: 1 },
        { id: 'd1_hw', type: 'hallway',  name: 'Холл 1 эт.',     x: 0.4, y: 4.45,w: 3.8, l: 2.4, floor: 1 },
        { id: 'd1_bt', type: 'bathroom', name: 'Санузел 1',      x: 4.25,y: 4.85,w: 2.2, l: 2.0, floor: 1 },
        { id: 'd1_st', type: 'stairs',   name: 'Лестница',       x: 6.5, y: 4.85,w: 2.55,l: 3.2, floor: 1 },
        { id: 'd1_bl', type: 'balcony',  name: 'Терраса 1 эт.',  x: 9.1, y: 0.6, w: 1.8, l: 4.0, floor: 1 },
        // Этаж 2 — детские и спальни
        { id: 'd2_b1', type: 'bedroom',  name: 'Спальня 1',      x: 0.4, y: 0.4, w: 4.2, l: 4.2, floor: 2 },
        { id: 'd2_b2', type: 'bedroom',  name: 'Детская',        x: 4.65,y: 0.4, w: 4.4, l: 4.2, floor: 2 },
        { id: 'd2_hw', type: 'hallway',  name: 'Холл 2 эт.',     x: 0.4, y: 4.65,w: 3.6, l: 2.2, floor: 2 },
        { id: 'd2_bt', type: 'bathroom', name: 'Ванная 2',       x: 4.05,y: 4.65,w: 2.4, l: 2.2, floor: 2 },
        { id: 'd2_st', type: 'stairs',   name: 'Лестница',       x: 6.5, y: 4.85,w: 2.55,l: 3.2, floor: 2 },
        { id: 'd2_bl', type: 'balcony',  name: 'Балкон 2 эт.',   x: 9.1, y: 0.6, w: 1.8, l: 3.8, floor: 2 },
        // Этаж 3 — мастер-этаж / мансарда
        { id: 'd3_b1', type: 'bedroom',  name: 'Мастер-спальня', x: 0.4, y: 0.4, w: 4.5, l: 4.4, floor: 3 },
        { id: 'd3_lv', type: 'living',   name: 'Кабинет / лаунж',x: 4.95,y: 0.4, w: 4.1, l: 4.0, floor: 3 },
        { id: 'd3_hw', type: 'hallway',  name: 'Холл 3 эт.',     x: 0.4, y: 4.85,w: 3.4, l: 2.0, floor: 3 },
        { id: 'd3_bt', type: 'bathroom', name: 'Санузел 3',      x: 3.85,y: 4.85,w: 2.6, l: 2.0, floor: 3 },
        { id: 'd3_st', type: 'stairs',   name: 'Лестница',       x: 6.5, y: 4.85,w: 2.55,l: 3.2, floor: 3 },
        { id: 'd3_bl', type: 'balcony',  name: 'Лоджия 3 эт.',   x: 9.1, y: 0.6, w: 1.8, l: 3.6, floor: 3 }
      ]
    },
    garage_24: {
      name: 'Гараж 1 авто · 24 м²',
      objectType: 'garage',
      floors: 1,
      stairStyle: 'straight',
      rooms: [
        { id: 'g1_main', type: 'garage',  name: 'Гараж (1 авто)', x: 0.6, y: 0.6, w: 4.0, l: 6.0, floor: 1 },
        { id: 'g1_ut',   type: 'utility', name: 'Стеллажи',       x: 4.65,y: 0.6, w: 1.8, l: 3.0, floor: 1 }
      ]
    },
    garage_48: {
      name: 'Гараж 2 авто + мастерская',
      objectType: 'garage',
      floors: 1,
      stairStyle: 'straight',
      rooms: [
        { id: 'g2_main', type: 'garage',   name: 'Гараж (2 авто)', x: 0.4, y: 0.4, w: 6.4, l: 6.0, floor: 1 },
        { id: 'g2_ws',   type: 'workshop', name: 'Мастерская',     x: 6.85,y: 0.4, w: 2.6, l: 4.0, floor: 1 },
        { id: 'g2_ut',   type: 'utility',  name: 'Хозблок / шины', x: 6.85,y: 4.45,w: 2.6, l: 2.0, floor: 1 }
      ]
    },
    garage_72: {
      name: 'Гараж 2 эт. · 72 м²',
      objectType: 'garage',
      floors: 2,
      stairStyle: 'l_shape',
      rooms: [
        { id: 'g3_main', type: 'garage',   name: 'Гараж (2 авто)',   x: 0.4, y: 0.4, w: 6.2, l: 5.8, floor: 1 },
        { id: 'g3_ws',   type: 'workshop', name: 'Мастерская',       x: 6.65,y: 0.4, w: 2.4, l: 3.2, floor: 1 },
        { id: 'g3_st1',  type: 'stairs',   name: 'Лестница',         x: 6.65,y: 3.65,w: 2.4, l: 2.55,floor: 1 },
        { id: 'g3_lv',   type: 'living',   name: 'Лаунж / кабинет',  x: 0.4, y: 0.4, w: 6.2, l: 4.2, floor: 2 },
        { id: 'g3_ut',   type: 'utility',  name: 'Склад / стеллажи', x: 0.4, y: 4.65,w: 6.2, l: 1.55,floor: 2 },
        { id: 'g3_st2',  type: 'stairs',   name: 'Лестница',         x: 6.65,y: 3.65,w: 2.4, l: 2.55,floor: 2 },
        { id: 'g3_bl',   type: 'balcony',  name: 'Балкон 2 эт.',     x: 6.65,y: 0.4, w: 2.4, l: 3.2, floor: 2 }
      ]
    }
  };

  const DEFAULT_TPL_BY_OBJECT = {
    apartment: 'two58',
    house: 'house2_110',
    garage: 'garage_24'
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function create(canvas, opts = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let objectType = 'apartment';
    let currentTemplateId = 'two58';
    let floors = TEMPLATES.two58.floors;
    let activeFloor = 1;
    let stairStyle = 'straight';
    let rooms = clone(TEMPLATES.two58.rooms);
    let selectedId = 'r1';
    let dragId = null, mode = 'move', dragOff = { x: 0, y: 0 };
    let tf = { ox: 0, oy: 0, sc: 40 };

    function visibleRooms() {
      return rooms.filter(r => (r.floor || 1) === activeFloor);
    }

    function totalArea() {
      return rooms
        .filter(r => (r.floor || 1) <= floors)
        .reduce((s, r) => s + (r.type === 'stairs' ? r.w * r.l * 0.5 : r.w * r.l), 0);
    }

    function floorArea(f) {
      return rooms.filter(r => (r.floor || 1) === f).reduce((s, r) => s + r.w * r.l, 0);
    }

    function projectKind() {
      if (objectType === 'garage') return 'garage';
      if (floors === 3) return 'house3';
      if (floors === 2) return 'house2';
      return 'apartment';
    }

    function exportState() {
      return { objectType, templateId: currentTemplateId, floors, activeFloor, stairStyle, kind: projectKind(), rooms: clone(rooms.filter(r => (r.floor || 1) <= floors)) };
    }

    function notify() {
      if (opts.onChange) opts.onChange(rooms, selectedId, exportState());
    }

    function syncStairTwin(src) {
      if (src.type !== 'stairs' || floors < 2) return;
      for (let f = 1; f <= floors; f++) {
        if (f === (src.floor || 1)) continue;
        let twin = rooms.find(r => r.type === 'stairs' && (r.floor || 1) === f);
        if (!twin) {
          twin = { id: 'st_f' + f + '_' + Date.now(), type: 'stairs', name: 'Лестница', x: src.x, y: src.y, w: src.w, l: src.l, floor: f };
          rooms.push(twin);
        } else {
          twin.x = src.x; twin.y = src.y; twin.w = src.w; twin.l = src.l;
        }
      }
    }

    function fit() {
      const cw = Math.max(280, canvas.clientWidth || 640);
      const ch = Math.max(280, canvas.clientHeight || 390);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const activeList = rooms.filter(r => (r.floor || 1) <= floors);
      const maxX = Math.max(9.5, ...activeList.map(r => r.x + r.w)) + 0.7;
      const maxY = Math.max(7.6, ...activeList.map(r => r.y + r.l)) + 0.7;
      tf.sc = Math.min((cw - 28) / maxX, (ch - 28) / maxY);
      tf.ox = (cw - maxX * tf.sc) * 0.5 + 14;
      tf.oy = (ch - maxY * tf.sc) * 0.5 + 14;
      return { cw, ch };
    }

    function drawStairGlyph(x, y, w, h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(180,83,9,0.58)';
      ctx.lineWidth = 1.4;
      const vertical = h >= w;
      if (stairStyle === 'u_shape') {
        const steps = 6;
        for (let i = 1; i < steps; i++) {
          const yy = y + (h * 0.72) * (i / steps);
          ctx.beginPath(); ctx.moveTo(x + 3, yy); ctx.lineTo(x + w * 0.48, yy); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x + w * 0.52, yy); ctx.lineTo(x + w - 3, yy); ctx.stroke();
        }
        ctx.strokeRect(x + w * 0.48, y + 4, w * 0.04, h * 0.68);
      } else if (stairStyle === 'l_shape') {
        const steps = 7;
        for (let i = 1; i < steps; i++) {
          const px = vertical ? x + 3 : x + w * (i / steps);
          const py = vertical ? y + h * (i / steps) : y + 3;
          ctx.beginPath();
          if (vertical) { ctx.moveTo(px, py); ctx.lineTo(x + w * 0.76, py); }
          else { ctx.moveTo(px, py); ctx.lineTo(px, y + h * 0.76); }
          ctx.stroke();
        }
      } else {
        const steps = 8;
        for (let i = 1; i < steps; i++) {
          ctx.beginPath();
          if (vertical) { const yy = y + h * (i / steps); ctx.moveTo(x + 3, yy); ctx.lineTo(x + w - 3, yy); }
          else { const xx = x + w * (i / steps); ctx.moveTo(xx, y + 3); ctx.lineTo(xx, y + h - 3); }
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawBalconyGlyph(x, y, w, h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(5,150,105,0.55)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      for (let i = 1; i <= 3; i++) {
        if (h >= w) {
          const rx = x + (w * 0.24) + i * (w * 0.16);
          ctx.beginPath(); ctx.moveTo(rx, y + 14); ctx.lineTo(rx, y + h - 14); ctx.stroke();
        } else {
          const ry = y + (h * 0.24) + i * (h * 0.16);
          ctx.beginPath(); ctx.moveTo(x + 16, ry); ctx.lineTo(x + w - 16, ry); ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(5,150,105,0.40)';
      if (h >= w) ctx.fillRect(x + 4, y + 4, w - 8, Math.min(12, h * 0.14));
      else ctx.fillRect(x + 4, y + 4, Math.min(12, w * 0.14), h - 8);
      ctx.restore();
    }

    function drawGarageGlyph(x, y, w, h) {
      ctx.save();
      // Sectional door strip at bottom edge
      ctx.fillStyle = 'rgba(30,41,59,0.72)';
      const dw = Math.min(w - 14, Math.max(26, w * 0.68));
      ctx.fillRect(x + (w - dw) * 0.5, y + h - 5, dw, 5);
      // Car silhouette(s)
      const cars = w > 5.0 * tf.sc ? 2 : 1;
      for (let i = 0; i < cars; i++) {
        const cw2 = Math.min(w / cars - 18, 1.75 * tf.sc);
        const ch2 = Math.min(h - 26, 3.8 * tf.sc);
        if (cw2 < 14 || ch2 < 24) continue;
        const cx = x + (i + 0.5) * (w / cars) - cw2 * 0.5;
        const cy = y + (h - ch2) * 0.5 - 2;
        ctx.strokeStyle = 'rgba(51,65,85,0.45)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(cx, cy, cw2, ch2);
        ctx.fillStyle = 'rgba(51,65,85,0.12)';
        ctx.fillRect(cx + 3, cy + ch2 * 0.24, cw2 - 6, ch2 * 0.42);
      }
      ctx.restore();
    }

    function drawRackGlyph(x, y, w, h, color) {
      ctx.save();
      ctx.fillStyle = color;
      const vertical = h >= w;
      if (vertical) ctx.fillRect(x + 4, y + 6, Math.min(11, w * 0.25), h - 12);
      else ctx.fillRect(x + 6, y + 4, w - 12, Math.min(11, h * 0.25));
      ctx.restore();
    }

    function draw() {
      const { cw, ch } = fit();
      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = '#faf9f5';
      ctx.fillRect(0, 0, cw, ch);

      ctx.strokeStyle = 'rgba(17,17,19,0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < 16; gx++) {
        const px = tf.ox + gx * tf.sc;
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, ch); ctx.stroke();
      }
      for (let gy = 0; gy < 16; gy++) {
        const py = tf.oy + gy * tf.sc;
        ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(cw, py); ctx.stroke();
      }

      // Ghost of previous floor underneath for easy wall/stair alignment
      if (floors >= 2 && activeFloor > 1) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = 'rgba(17,17,19,0.16)';
        ctx.lineWidth = 1.2;
        rooms.filter(r => (r.floor || 1) === activeFloor - 1).forEach(r => {
          ctx.strokeRect(tf.ox + r.x * tf.sc, tf.oy + r.y * tf.sc, r.w * tf.sc, r.l * tf.sc);
        });
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(17,17,19,0.52)';
      ctx.font = '800 11px ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const objLbl = objectType === 'garage' ? 'ПРОЕКТ ГАРАЖА' : (objectType === 'house' || floors >= 2 ? 'ПРОЕКТ ДОМА' : 'КВАРТИРА');
      ctx.fillText(
        floors >= 2
          ? `${objLbl} · ЭТАЖ ${activeFloor} / ${floors} · ${floorArea(activeFloor).toFixed(1)} м²`
          : `${objLbl} · 1 ЭТАЖ · ${floorArea(1).toFixed(1)} м²`,
        12, 10
      );

      visibleRooms().forEach(r => {
        const st = ROOM_COLORS[r.type] || ROOM_COLORS.living;
        const x = tf.ox + r.x * tf.sc, y = tf.oy + r.y * tf.sc;
        const w = r.w * tf.sc, h = r.l * tf.sc;
        const isSel = r.id === selectedId;

        ctx.fillStyle = st.fill;
        ctx.fillRect(x, y, w, h);

        if (r.type === 'stairs') drawStairGlyph(x, y, w, h);
        if (r.type === 'balcony') drawBalconyGlyph(x, y, w, h);
        if (r.type === 'garage') drawGarageGlyph(x, y, w, h);
        if (r.type === 'workshop') drawRackGlyph(x, y, w, h, 'rgba(180,83,9,0.42)');
        if (r.type === 'utility') drawRackGlyph(x, y, w, h, 'rgba(71,85,105,0.42)');

        ctx.strokeStyle = isSel ? '#111113' : st.stroke;
        ctx.lineWidth = isSel ? 3 : 2;
        ctx.strokeRect(x, y, w, h);

        const hs = 12;
        ctx.fillStyle = isSel ? '#e82c21' : st.stroke;
        ctx.fillRect(x + w - hs, y + h - hs, hs, hs);

        const dirTag = r.type === 'stairs'
          ? (activeFloor === 1 ? ' ↑' : activeFloor === floors ? ' ↓' : ' ↕')
          : '';
        ctx.fillStyle = '#111113';
        ctx.font = w < 64 ? '800 9.5px Inter, sans-serif' : '800 11.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(r.name + dirTag, x + w * 0.5, y + h * 0.5 - 7);
        ctx.fillStyle = '#47474e';
        ctx.font = w < 64 ? '700 8.5px ui-monospace, monospace' : '700 10px ui-monospace, monospace';
        ctx.fillText(`${r.w.toFixed(1)}×${r.l.toFixed(1)} м`, x + w * 0.5, y + h * 0.5 + 8);
      });
    }

    function hit(cx, cy) {
      const list = visibleRooms();
      for (let i = list.length - 1; i >= 0; i--) {
        const r = list[i];
        const x = tf.ox + r.x * tf.sc, y = tf.oy + r.y * tf.sc;
        const w = r.w * tf.sc, h = r.l * tf.sc;
        if (cx >= x + w - 24 && cx <= x + w + 10 && cy >= y + h - 24 && cy <= y + h + 10) {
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
      } else {
        selectedId = null;
      }
      draw();
      notify();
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
        const minS = (r.type === 'balcony' || r.type === 'stairs') ? 1.1 : 1.5;
        r.w = Math.max(minS, Math.min(8.0, Math.round((rx - r.x) * 10) / 10));
        r.l = Math.max(minS, Math.min(8.0, Math.round((ry - r.y) * 10) / 10));
      } else {
        r.x = Math.max(0.1, Math.min(12.0, Math.round((rx - dragOff.x) * 10) / 10));
        r.y = Math.max(0.1, Math.min(12.0, Math.round((ry - dragOff.y) * 10) / 10));
      }
      if (r.type === 'stairs') syncStairTwin(r);
      draw();
      notify();
    });
    const end = () => { dragId = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);

    function ensureFloorPopulated(f) {
      if (f >= 2) {
        let st1 = rooms.find(r => r.type === 'stairs' && (r.floor || 1) === 1);
        if (!st1) {
          st1 = { id: 'st_f1_' + Date.now(), type: 'stairs', name: 'Лестница', x: 6.1, y: 4.5, w: 2.3, l: 3.0, floor: 1 };
          rooms.push(st1);
        }
        syncStairTwin(st1);
      }
      if (!rooms.some(r => (r.floor || 1) === f && r.type !== 'stairs')) {
        if (f === 2) {
          rooms.push(
            { id: 'f2_b1_' + Date.now(), type: 'bedroom', name: 'Спальня (2 эт.)', x: 0.4, y: 0.4, w: 3.8, l: 4.0, floor: 2 },
            { id: 'f2_bl_' + Date.now(), type: 'balcony', name: 'Балкон 2 эт.',   x: 4.3, y: 0.4, w: 3.2, l: 1.5, floor: 2 }
          );
        } else if (f === 3) {
          rooms.push(
            { id: 'f3_b1_' + Date.now(), type: 'bedroom', name: 'Мансарда / спальня', x: 0.4, y: 0.4, w: 4.2, l: 4.0, floor: 3 },
            { id: 'f3_lv_' + Date.now(), type: 'living',  name: 'Кабинет / лаунж',    x: 4.7, y: 0.4, w: 3.6, l: 3.8, floor: 3 },
            { id: 'f3_bl_' + Date.now(), type: 'balcony', name: 'Лоджия 3 эт.',       x: 8.4, y: 0.6, w: 1.7, l: 3.4, floor: 3 }
          );
        }
      }
    }

    draw();
    return {
      TEMPLATES,
      STAIR_STYLES,
      setTemplate(id) {
        const tpl = TEMPLATES[id]; if (!tpl) return;
        currentTemplateId = id;
        objectType = tpl.objectType || (tpl.floors >= 2 ? 'house' : 'apartment');
        floors = Math.max(1, Math.min(3, tpl.floors || 1));
        stairStyle = tpl.stairStyle || 'straight';
        activeFloor = 1;
        rooms = clone(tpl.rooms);
        selectedId = rooms[0] ? rooms[0].id : null;
        draw();
        notify();
      },
      setObjectType(type, loadDefault = true) {
        if (!['apartment', 'house', 'garage'].includes(type)) return;
        objectType = type;
        const curTpl = TEMPLATES[currentTemplateId];
        if (loadDefault && (!curTpl || curTpl.objectType !== type)) {
          const defId = DEFAULT_TPL_BY_OBJECT[type] || 'two58';
          const tpl = TEMPLATES[defId];
          currentTemplateId = defId;
          floors = Math.max(1, Math.min(3, tpl.floors || 1));
          stairStyle = tpl.stairStyle || 'straight';
          activeFloor = 1;
          rooms = clone(tpl.rooms);
          selectedId = rooms[0] ? rooms[0].id : null;
        }
        draw();
        notify();
      },
      setState(st) {
        if (!st || !Array.isArray(st.rooms) || !st.rooms.length) return;
        floors = [1, 2, 3].includes(st.floors) ? st.floors : 1;
        objectType = ['apartment', 'house', 'garage'].includes(st.objectType)
          ? st.objectType
          : (st.kind === 'garage' ? 'garage' : (floors >= 2 ? 'house' : 'apartment'));
        currentTemplateId = st.templateId && TEMPLATES[st.templateId] ? st.templateId : (DEFAULT_TPL_BY_OBJECT[objectType] || 'two58');
        stairStyle = STAIR_STYLES[st.stairStyle] ? st.stairStyle : 'straight';
        rooms = clone(st.rooms);
        activeFloor = st.activeFloor >= 1 && st.activeFloor <= floors ? st.activeFloor : 1;
        selectedId = (visibleRooms()[0] || rooms[0]).id;
        draw();
        notify();
      },
      setFloorCount(n) {
        const next = Math.max(1, Math.min(3, Number(n) || 1));
        if (next === floors) return;
        floors = next;
        for (let f = 2; f <= floors; f++) ensureFloorPopulated(f);
        activeFloor = Math.min(activeFloor, floors);
        if (floors >= 2) activeFloor = floors;
        selectedId = (visibleRooms()[0] || rooms[0] || {}).id || null;
        draw();
        notify();
      },
      setActiveFloor(f) {
        activeFloor = Math.max(1, Math.min(floors, Number(f) || 1));
        const vis = visibleRooms();
        if (!vis.some(r => r.id === selectedId)) selectedId = vis[0] ? vis[0].id : null;
        draw();
        notify();
      },
      setStairStyle(s) {
        if (!STAIR_STYLES[s]) return;
        stairStyle = s;
        draw();
        notify();
      },
      addRoom(type) {
        const st = ROOM_COLORS[type] || ROOM_COLORS.living;
        const w = type === 'balcony' ? 3.4 : (type === 'stairs' ? 2.3 : (type === 'garage' ? 4.0 : (type === 'utility' ? 2.2 : 3.0)));
        const l = type === 'balcony' ? 1.5 : (type === 'stairs' ? 3.0 : (type === 'garage' ? 6.0 : (type === 'utility' ? 2.4 : 3.4)));
        const count = rooms.filter(r => r.type === type && (r.floor || 1) === activeFloor).length;
        const nr = {
          id: 'r' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          type,
          name: count ? `${st.label} ${count + 1}` : st.label,
          x: 0.8 + (rooms.length % 4) * 0.65,
          y: 0.8 + (rooms.length % 4) * 0.55,
          w, l,
          floor: activeFloor
        };
        rooms.push(nr);
        if (type === 'stairs' && floors >= 2) syncStairTwin(nr);
        selectedId = nr.id;
        draw();
        notify();
      },
      removeSelected() {
        if (!selectedId) return;
        const target = rooms.find(r => r.id === selectedId);
        if (!target || visibleRooms().length <= 1) return;
        if (target.type === 'stairs') rooms = rooms.filter(r => r.type !== 'stairs');
        else rooms = rooms.filter(r => r.id !== selectedId);
        selectedId = (visibleRooms()[0] || rooms[0] || {}).id || null;
        draw();
        notify();
      },
      getObjectType() { return objectType; },
      getTemplateId() { return currentTemplateId; },
      getTemplatesByObject(type) {
        return Object.entries(TEMPLATES).filter(([, t]) => !type || type === 'all' || t.objectType === type);
      },
      getFloors() { return floors; },
      getActiveFloor() { return activeFloor; },
      getStairStyle() { return stairStyle; },
      projectKind,
      getSelected() { return rooms.find(r => r.id === selectedId) || null; },
      getRooms() { return rooms; },
      exportState,
      totalArea,
      floorArea,
      draw
    };
  }

  return { create, TEMPLATES, ROOM_COLORS, STAIR_STYLES, DEFAULT_TPL_BY_OBJECT };
})();
