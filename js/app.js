/* ==========================================================================
   APP CONTROLLER v2 — «ФАСАД — Выбери идеальный интерьер»
   - Сохранена ваша кухня (Проект №01 · 10.4 м²) как эталонный образец
   - 7 диванов, 12 светильников, 6 верхних + 6 нижних систем шкафов, 5 ПММ
   - Живое 3D-открывание всего (ПММ с корзинами, духовка, СВЧ, Bosch, шкафы...)
   - Перетаскивание мебели в 3D И на интерактивном 2D-плане + готовые расстановки
   - Бюджет-менеджер с автоподбором под бюджет + сохранение и сравнение вариантов
   - Undo/Redo, экспорт .OBJ / .PNG / .JSON, загрузка своей кухни и обоев
   ========================================================================== */

(() => {
  'use strict';
  const CAT = window.KITCHEN_CATALOG;
  const STORAGE_KEY = 'podbor_kuhon_projects_v1';
  const VARIANTS_KEY = 'podbor_kuhon_variants_v1';

  const DEFAULT_PROJECT = {
    id: 'kitchen-01',
    builtIn: true,
    code: 'ПРОЕКТ №01',
    title: 'Кухня 10.4 м² (Образец)',
    room: { W: 2.85, L: 3.65, H: 2.58 },
    keep: ['Большой холодильник', 'Обеденный стол', 'Телевизор'],
    change: ['Весь гарнитур', 'Обои / стены', 'Фартук и столешница', 'Раковина и смеситель', 'Плита и вытяжка', 'Шторы и свет', 'Пол', 'Диван / стулья'],
    wishes: ['Встроенная посудомойка', 'Шкафы до потолка', 'Пусто под ТВ', 'Подсветка фартука'],
    note: 'Холодильник Bosch, стол под серый мрамор и белый ТВ остаются. Маленький холодильник перенесён на балкон — под ТВ свободно.',
    photos: []
  };

  function safeLoad(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const v = JSON.parse(raw);
      return v ?? fallback;
    } catch { return fallback; }
  }
  function safeSave(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch { toast('Память браузера заполнена — скачайте .JSON для резервной копии'); return false; }
  }

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  const state = {
    userProjects: [],
    savedVariants: safeLoad(VARIANTS_KEY, []),
    activeProjectId: 'kitchen-01',
    styleId: 'scandi_bw',
    cfg: {
      ...CAT.STYLES[0], wallpaper: 'paint', useCustomFacade: false,
      balconyGlazing: 'sliding', balconyWardrobe: 'tall_closed', balconyRopes: 'liana_5', balconySeating: 'lounge_set'
    },
    layout: CAT.cloneDefaultLayout(),
    roomOverride: null, // live W/L/H slider tweaks
    openState: { dw: 0, oven: 0, mw: 0, fridge_top: 0, fridge_bot: 0, upper: 0, mezz: 0, sink_cab: 0, drawers: 0, balcony_door: 0, entry_door: 0 },
    budget: { max: 450000, mood: 'all', wantDw: true },
    estimateInc: { dishwasher: true, dining: true, finish: true, install: false },
    mode: 'orbit',
    selectedItem: null,
    customWallImg: null,
    customFacadeImg: null,
    lighting: 'evening',
    wallMode: 'auto',
    decor: true,
    pins: false,
    dims: false,
    activeCam: 'hero',
    activeTab: 'styles',
    activeStep: 2,
    repairMode: 'full',
    tier: 'city',
    objectType: 'apartment',
    roomType: 'kitchen',
    retailer: (safeLoad('fasad_retailer_prefs_v1', {}).store) || 'all',
    region: (safeLoad('fasad_city_v1', {}).id) || (safeLoad('fasad_retailer_prefs_v1', {}).region) || 'vologda',
    cityConfirmed: !!(safeLoad('fasad_city_v1', {}).confirmed),
    quiz: { priority: 'balance', mood: 'light', people: 'family' },
    history: [],
    future: [],
    draft: {
      photos: [],
      keep: ['Большой холодильник', 'Обеденный стол', 'Телевизор'],
      change: ['Весь гарнитур', 'Обои / стены', 'Раковина и смеситель', 'Плита и вытяжка'],
      wishes: ['Встроенная посудомойка', 'Подсветка фартука', 'Шкафы до потолка']
    }
  };

  let engine = null;
  let plan = null;
  let ft = null;
  let aptPlan = null;
  let apt3d = null;
  let apt3dTried = false;
  let flowStep = 'idle'; // 'idle' | 'auth' | 'city' | 'onboard' | 'done'
  let pendingAuthAction = null;
  let beforeRendered = false;

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const esc = s => String(s || '').replace(/[&<>"']/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch]));

  function toast(msg) {
    const el = $('#toast'); if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function pushHistory() {
    state.history.push({ cfg: clone(state.cfg), layout: clone(state.layout), styleId: state.styleId });
    if (state.history.length > 35) state.history.shift();
    state.future = [];
    syncUndoBtns();
  }
  function undo() {
    if (!state.history.length) return;
    state.future.push({ cfg: clone(state.cfg), layout: clone(state.layout), styleId: state.styleId });
    const prev = state.history.pop();
    state.cfg = prev.cfg; state.layout = prev.layout; state.styleId = prev.styleId;
    syncAll(); syncUndoBtns(); toast('Отменено');
  }
  function redo() {
    if (!state.future.length) return;
    state.history.push({ cfg: clone(state.cfg), layout: clone(state.layout), styleId: state.styleId });
    const next = state.future.pop();
    state.cfg = next.cfg; state.layout = next.layout; state.styleId = next.styleId;
    syncAll(); syncUndoBtns(); toast('Возвращено');
  }
  function syncUndoBtns() {
    if ($('#btnUndo')) $('#btnUndo').disabled = !state.history.length;
    if ($('#btnRedo')) $('#btnRedo').disabled = !state.future.length;
  }

  function getAllProjects() { return [DEFAULT_PROJECT, ...state.userProjects]; }
  function getActiveProject() { return getAllProjects().find(p => p.id === state.activeProjectId) || DEFAULT_PROJECT; }
  function getActiveRoom() { return state.roomOverride || getActiveProject().room; }
  function getKeepFlags(proj) {
    if (!proj || proj.builtIn) return { fridge: true, table: true, tv: true };
    const k = proj.keep || [];
    return { fridge: k.includes('Большой холодильник'), table: k.includes('Обеденный стол'), tv: k.includes('Телевизор') };
  }
  function getChairCount() {
    return ['chair1', 'chair2', 'chair3', 'chair4'].filter(id => state.layout.items[id] && state.layout.items[id].visible !== false).length;
  }

  function compressImage(file, maxSide = 760, quality = 0.74) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          let { width, height } = img;
          const sc = Math.min(1, maxSide / Math.max(width, height));
          width = Math.max(1, Math.round(width * sc));
          height = Math.max(1, Math.round(height * sc));
          const c = document.createElement('canvas');
          c.width = width; c.height = height;
          c.getContext('2d').drawImage(img, 0, 0, width, height);
          resolve(c.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getEstOpts(extra = {}) {
    return {
      ...state.estimateInc,
      chairCount: getChairCount(),
      roomType: state.roomType,
      repairMode: state.repairMode,
      tier: state.tier,
      ...extra
    };
  }
  function getActiveTierObj() { return CAT.REPAIR_TIERS.find(t => t.id === state.tier) || CAT.REPAIR_TIERS[1]; }
  function getActiveModeObj() { return CAT.REPAIR_MODES.find(m => m.id === state.repairMode) || CAT.REPAIR_MODES[1]; }
  function getActiveRoomObj() { return CAT.ROOM_TYPES.find(r => r.id === state.roomType) || CAT.ROOM_TYPES[0]; }

  const FLOOR_TIERS = {
    start:     { num: '12', name: 'СТАРТ' },
    city:      { num: '18', name: 'СИТИ' },
    atelier:   { num: '28', name: 'АТЕЛЬЕ' },
    penthouse: { num: '42', name: 'ПЕНТХАУС' }
  };

  function syncHeroFloorCard() {
    const f = FLOOR_TIERS[state.tier] || FLOOR_TIERS.city;
    const tObj = getActiveTierObj();
    if ($('#heroFloorNum')) $('#heroFloorNum').textContent = f.num;
    if ($('#heroFloorBadge')) $('#heroFloorBadge').textContent = f.name;
    if ($('#tourLevelNum')) $('#tourLevelNum').textContent = f.num;
    if ($('#tourLevelName')) $('#tourLevelName').textContent = f.name;
    if ($('#heroFloorRate')) $('#heroFloorRate').textContent = `от ${CAT.formatRub(Math.round(tObj.rateM2 * getActiveModeObj().perM2Bonus))}/м²`;
    $$('#heroFloorTicks [data-hfloor]').forEach(b => b.classList.toggle('active', b.dataset.hfloor === state.tier));
    $$('#tourFloorBtns [data-tfloor]').forEach(b => b.classList.toggle('active', b.dataset.tfloor === state.tier));
    $$('[data-hmode]').forEach(b => b.classList.toggle('active', b.dataset.hmode === state.repairMode));
  }

  function updateJourneyBadge() {
    syncHeroFloorCard();
    if (ft) {
      ft.setTier(state.tier);
      ft.setRepairMode(state.repairMode);
    }
  }

  function switchRoomType(rt, customDims = null, scrollToStudio = true) {
    if (rt === 'custom_plan') {
      $('#apartmentPlanner')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const rObj = CAT.ROOM_TYPES.find(r => r.id === rt);
    if (!rObj) return;
    pushHistory();
    state.roomType = rt;
    if (rt === 'kitchen') {
      state.roomOverride = customDims ? clone(customDims) : null;
      if (!customDims) state.layout = CAT.cloneDefaultLayout();
      state.activeCam = 'hero';
    } else {
      state.roomOverride = clone(customDims || rObj.defRoom);
      state.activeCam = 'hero';
    }
    if (engine) engine.setCam('hero');
    setWorkspace('room');
    renderRoomGrid();
    syncAll();
    if (scrollToStudio) $('#studio')?.scrollIntoView({ behavior: 'smooth' });
    toast(`Открыта комната: ${rObj.name}`);
  }

  function renderModeGrid() {
    const el = $('#modeGrid');
    if (!el) return;
    el.innerHTML = CAT.REPAIR_MODES.map(m => `
      <button type="button" class="mode-card ${m.id === state.repairMode ? 'active' : ''}" data-rmode="${m.id}">
        <div class="mode-icon">${m.icon}</div>
        <span class="mode-tag">${esc(m.tag)}</span>
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.desc)}</p>
      </button>`).join('');
    el.querySelectorAll('[data-rmode]').forEach(btn => btn.addEventListener('click', () => {
      state.repairMode = btn.dataset.rmode;
      updateJourneyBadge();
      renderModeGrid();
      renderAptSummary();
      renderAdvisor();
      renderEstimate();
      renderBudgetBar();
      const mObj = getActiveModeObj();
      toast(`Формат: ${mObj.name} (${mObj.tag})`);
      if (state.repairMode === 'plan') $('#apartmentPlanner')?.scrollIntoView({ behavior: 'smooth' });
    }));
  }

  function renderTierGrid() {
    const el = $('#tierGrid');
    if (!el) return;
    el.innerHTML = CAT.REPAIR_TIERS.map(t => {
      const p = t.preset || {};
      return `
        <button type="button" class="tier-card ${t.id === state.tier ? 'active' : ''}" data-tier="${t.id}" style="--tier-col:${t.color}">
          <div class="tier-top">
            <span class="tier-badge">${esc(t.badge)}</span>
            <span class="tier-rate">от ${CAT.formatRub(t.rateM2)}/м²</span>
          </div>
          <h3>${esc(t.name)}</h3>
          <div class="tier-hint">${esc(t.hint)}</div>
          <p>${esc(t.desc)}</p>
          <div class="tier-sw">
            <span style="background:${p.upperHex || '#f5f5f3'}"></span>
            <span style="background:${p.lowerHex || '#1f2125'}"></span>
            <span style="background:${p.sofaHex || '#25272c'}"></span>
          </div>
        </button>`;
    }).join('');
    el.querySelectorAll('[data-tier]').forEach(btn => btn.addEventListener('click', () => {
      applyTierPreset(btn.dataset.tier, false);
    }));
  }

  function applyTierPreset(id, jumpFacade = false) {
    const tObj = CAT.REPAIR_TIERS.find(t => t.id === id);
    if (!tObj) return;
    pushHistory();
    state.tier = id;
    state.cfg = { ...state.cfg, ...tObj.preset, useCustomFacade: false };
    updateJourneyBadge();
    renderTierGrid();
    renderAptSummary();
    syncAll();
    if (ft && jumpFacade) {
      if (ft.goStage) ft.goStage(2);
      $('#top')?.scrollIntoView({ behavior: 'smooth' });
    }
    toast(`Этаж ${(FLOOR_TIERS[id] || FLOOR_TIERS.city).num} · Уровень: ${tObj.name}`);
  }

  function renderRoomGrid() {
    const el = $('#roomGrid');
    if (!el) return;
    el.innerHTML = CAT.ROOM_TYPES.map(r => {
      const area = (r.defRoom.W * r.defRoom.L).toFixed(1);
      return `
        <button type="button" class="room-card ${r.id === state.roomType ? 'active' : ''}" data-rtype="${r.id}">
          <div class="room-card-top">
            <span class="room-icon">${r.icon}</span>
            <span class="tier-badge">${esc(r.badge)}</span>
          </div>
          <h3>${esc(r.name)}</h3>
          <p>${esc(r.desc)}</p>
          <div class="room-dims">${r.id === 'custom_plan' ? 'Интерактивный конструктор' : `${r.defRoom.W.toFixed(2)} × ${r.defRoom.L.toFixed(2)} м · ~${area} м²`}</div>
        </button>`;
    }).join('');
    el.querySelectorAll('[data-rtype]').forEach(btn => btn.addEventListener('click', () => {
      switchRoomType(btn.dataset.rtype, null, true);
    }));
  }

  function isSignedIn() {
    const SB = window.FASAD_SUPABASE;
    const PF = window.FASAD_PROFILE;
    return !!((SB && SB.getUser()) || (PF && PF.load()));
  }

  function getAccountId() {
    const SB = window.FASAD_SUPABASE;
    const PF = window.FASAD_PROFILE;
    const u = SB && SB.getUser();
    if (u && u.id) return 'sb_' + u.id;
    const p = PF && PF.load();
    if (p && p.contact) return 'loc_' + String(p.contact).replace(/[^a-zA-Z0-9]/g, '').slice(-16);
    return null;
  }

  function getPrivateStorageKey() {
    const aid = getAccountId();
    return aid ? `fasad_priv_${aid}_projects_v1` : null;
  }

  function savePrivateProjects() {
    const key = getPrivateStorageKey();
    if (key) safeSave(key, state.userProjects);
  }

  async function loadAccountProjects() {
    const aid = getAccountId();
    if (!aid) {
      state.userProjects = [];
      state.activeProjectId = 'kitchen-01';
      renderCatalog();
      return;
    }
    const localKey = getPrivateStorageKey();
    let list = safeLoad(localKey, []);
    if (!Array.isArray(list)) list = [];
    const SB = window.FASAD_SUPABASE;
    if (SB && SB.getUser() && SB.loadUserProjects) {
      const res = await SB.loadUserProjects();
      if (res && Array.isArray(res.rows) && res.rows.length) {
        const byId = new Map(list.map(p => [p.id, p]));
        res.rows.forEach(row => {
          byId.set(row.id, {
            id: row.id,
            builtIn: false,
            title: row.title || 'Мой проект',
            kind: row.kind || 'apartment',
            room: (row.notes && row.notes.room) || { W: 3.0, L: 3.8, H: 2.6 },
            floorPlan: row.floor_plan && row.floor_plan.rooms ? row.floor_plan : null,
            savedCfg: row.studio_cfg && Object.keys(row.studio_cfg).length ? row.studio_cfg : null,
            balconyCfg: row.balcony_cfg || null,
            keep: (row.notes && row.notes.keep) || [],
            change: (row.notes && row.notes.change) || [],
            wishes: (row.notes && row.notes.wishes) || [],
            note: (row.notes && row.notes.note) || '',
            photos: (row.notes && row.notes.photos) || []
          });
        });
        list = Array.from(byId.values());
        safeSave(localKey, list);
      }
    }
    state.userProjects = list;
    renderCatalog();
  }

  function requireAuthFor(reasonText, callback = null) {
    if (isSignedIn()) {
      if (callback) callback();
      return true;
    }
    pendingAuthAction = callback || null;
    const reasonEl = $('#authGateReason');
    if (reasonEl) {
      reasonEl.textContent = reasonText || '🔒 Войдите или зарегистрируйтесь, чтобы загружать фото и сохранять личную планировку — её увидите только вы.';
      reasonEl.classList.remove('hidden');
    }
    $('#btnAuthSkip')?.classList.add('hidden');
    openAuthModal();
    return false;
  }

  function openOnboardModal(force = false) {
    const modal = $('#onboardModal');
    if (!modal) return;
    if (!force) {
      const st = safeLoad('fasad_onboard_v1', '');
      if (st === 'done' || st === 'skip' || st === 'later') return;
    }
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeOnboardModal(action = 'later') {
    const modal = $('#onboardModal');
    if (modal) modal.classList.add('hidden');
    document.body.style.overflow = '';
    if (action === 'done' || action === 'skip' || action === 'later') {
      safeSave('fasad_onboard_v1', action);
    }
    flowStep = 'done';
    if (action === 'later') toast('Инструкция отложена — кнопка «📖 Инструкция» всегда сверху');
  }

  function openProjChoiceModal() {
    $('#projChoiceModal')?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
  function closeProjChoiceModal() {
    $('#projChoiceModal')?.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function setWorkspace(ws) {
    const valid = ['house', 'room', 'prices', 'extras', 'all'].includes(ws) ? ws : 'house';
    document.body.dataset.ws = valid;
    safeSave('fasad_ws_v1', valid);
    $$('#hubTabs [data-ws]').forEach(b => b.classList.toggle('active', b.dataset.ws === valid));
    if (valid === 'house' && aptPlan) {
      setTimeout(() => { aptPlan.draw(); ensureApt3D(true); }, 40);
    }
    if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 100);
  }

  function initHubTabs() {
    const saved = safeLoad('fasad_ws_v1', 'house');
    setWorkspace(saved);
    $$('#hubTabs [data-ws]').forEach(b => b.addEventListener('click', () => {
      setWorkspace(b.dataset.ws);
      $('#hubTabs')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }));
    // Route top nav links cleanly to the matching workspace tab!
    const navMap = {
      '#apartmentPlanner': 'house',
      '#roomPicker': 'room',
      '#studio': 'room',
      '#catalog': 'room',
      '#advisor': 'prices',
      '#prices': 'prices',
      '#skuShowcase': 'prices',
      '#upload': 'extras',
      '#modePick': 'extras'
    };
    Object.entries(navMap).forEach(([href, ws]) => {
      document.querySelectorAll(`a[href="${href}"]`).forEach(a => a.addEventListener('click', () => {
        if (document.body.dataset.ws !== 'all') setWorkspace(ws);
      }));
    });
    // Populate inline balcony controls inside 3D studio
    const fillBal = (id, map, key) => {
      const sel = $('#' + id);
      if (!sel || !map) return;
      sel.innerHTML = Object.values(map).map(it =>
        `<option value="${it.id}">${esc(it.name)} · ${it.price ? '+' + CAT.formatRub(it.price) : '0 ₽'}</option>`
      ).join('');
      sel.value = state.cfg[key] || Object.keys(map)[0];
      sel.addEventListener('change', e => {
        state.cfg[key] = e.target.value;
        syncAptControls();
        renderAptSummary();
        if (state.roomType === 'balcony' && engine) syncAll(true);
        else ensureApt3D(true);
      });
    };
    fillBal('sBalGlaze', CAT.BALCONY_GLAZING, 'balconyGlazing');
    fillBal('sBalWard',  CAT.BALCONY_WARDROBES, 'balconyWardrobe');
    fillBal('sBalRopes', CAT.BALCONY_ROPES, 'balconyRopes');
    fillBal('sBalSeat',  CAT.BALCONY_SEATING, 'balconySeating');
    $('#btnBalLowerRopes')?.addEventListener('click', () => toggleDoor('mezz'));
    $('#btnBalOpenWard')?.addEventListener('click', () => toggleDoor('upper'));
  }

  function renderHousePriceBreakdown() {
    const el = $('#housePriceBreakdown');
    if (!el || !aptPlan || !CAT.computeHouseEstimate) return;
    const snap = aptPlan.exportState();
    const CT = window.RF_CITIES;
    const c = CT ? CT.getCity(state.region) : { name: 'Вологда', mult: 1.0 };
    const est = CAT.computeHouseEstimate(snap, state.cfg, getActiveTierObj(), getActiveModeObj(), c.mult || 1.0);
    const kindLbl = snap.objectType === 'garage'
      ? (est.floors >= 2 ? 'Проект 2-этажного гаража' : 'Проект гаража и мастерской')
      : (est.floors === 3 ? 'Проект 3-этажного дома' : (est.floors === 2 ? 'Проект 2-этажного дома' : 'Проект квартиры / 1 этажа'));
    el.innerHTML = `
      <div class="hb-head">
        <div>
          <div class="cat-meta">${esc(kindLbl)} · г. ${esc(c.name)} (×${(c.mult || 1).toFixed(2)})</div>
          <h3>Подробная смета проекта (${est.totalArea.toFixed(1)} м²)</h3>
        </div>
        <span class="hb-m2">≈ ${CAT.formatRub(est.pricePerM2)} / м²</span>
      </div>
      <div class="hb-floors">
        ${est.perFloor.map((sum, idx) => `<div class="hb-floor-pill"><span>Этаж ${idx + 1}</span><strong>≈ ${CAT.formatRub(sum)}</strong></div>`).join('')}
      </div>
      <div class="hb-rows">
        ${est.lines.map(l => `
          <div class="hb-row">
            <div><strong>${esc(l.label)}</strong><small>${esc(l.detail)}</small></div>
            <div class="hb-val">≈ ${CAT.formatRub(l.price)}</div>
          </div>`).join('')}
      </div>
      <div class="hb-total">
        <span>ИТОГО (${esc(getActiveTierObj().name)} · ${esc(getActiveModeObj().name)})</span>
        <span class="hb-val">≈ ${CAT.formatRub(est.total)}</span>
      </div>
      <div style="font-size:11px;color:var(--ink-muted);">Предварительный ориентир с учётом этажности, лестниц, остекления/шкафов/верёвок на балконах и коэффициента города. Нажмите «💰 Смета и артикулы» для прямых ссылок на товары.</div>`;
    if ($('#aptBudgetTotal')) $('#aptBudgetTotal').textContent = `≈ ${CAT.formatRub(est.total)}`;
    if ($('#aptBudgetNote')) $('#aptBudgetNote').textContent = `${kindLbl} · ${CAT.formatRub(est.pricePerM2)}/м² · г. ${c.name}`;
  }

  function activateProjectionMode(mode) {
    closeProjChoiceModal();
    if (mode === 'room') {
      setWorkspace('room');
      document.body.classList.remove('mobile-simple');
      safeSave('fasad_mobile_simple_v1', false);
      $('#roomPicker')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      toast('Выберите любую комнату — включая балкон (шкафы + верёвки)!');
      return;
    }
    setWorkspace('house');
    document.body.classList.add('show-planner');
    if (aptPlan) {
      if (mode === 'garage') {
        aptPlan.setTemplate('garage_24');
        state.objectType = 'garage';
        skuObjFilter = 'garage';
        toast('Открыт проект гаража — каталог переключён на гаражные товары!');
      } else if (mode === 'house3') {
        aptPlan.setTemplate('house3_185');
        state.objectType = 'house';
        skuObjFilter = 'house';
        toast('Открыт проект 3-этажного дома с лестницами и балконами!');
      } else if (mode === 'house2') {
        aptPlan.setTemplate('house2_110');
        state.objectType = 'house';
        skuObjFilter = 'house';
        toast('Открыт проект 2-этажного дома с лестницей и балконами!');
      } else {
        aptPlan.setTemplate('two58');
        state.objectType = 'apartment';
        skuObjFilter = 'apartment';
        toast('Открыт пример квартиры (58 м² + балкон) — меняйте комнаты!');
      }
      renderAptTemplates();
      syncAptControls();
      renderAptSummary();
      renderSkuShowcase();
      ensureApt3D(true);
    }
    $('#apartmentPlanner')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderAptTemplates() {
    const tpls = $('#aptTemplates');
    if (!tpls || !aptPlan) return;
    const obj = aptPlan.getObjectType ? aptPlan.getObjectType() : state.objectType;
    const curId = aptPlan.getTemplateId ? aptPlan.getTemplateId() : '';
    const entries = aptPlan.getTemplatesByObject
      ? aptPlan.getTemplatesByObject(obj)
      : Object.entries(aptPlan.TEMPLATES);
    tpls.innerHTML = entries.map(([id, t]) =>
      `<button type="button" class="chip-btn ${id === curId ? 'wish active' : ''}" data-apt-tpl="${id}">${esc(t.name)}</button>`
    ).join('');
    tpls.querySelectorAll('[data-apt-tpl]').forEach(btn => btn.addEventListener('click', () => {
      aptPlan.setTemplate(btn.dataset.aptTpl);
      state.objectType = aptPlan.getObjectType ? aptPlan.getObjectType() : state.objectType;
      skuObjFilter = state.objectType;
      renderAptTemplates();
      syncAptControls();
      renderAptSummary();
      renderSkuShowcase();
      ensureApt3D(true);
    }));
  }

  function syncAptControls() {
    if (!aptPlan) return;
    const obj = aptPlan.getObjectType ? aptPlan.getObjectType() : state.objectType;
    state.objectType = obj;
    $$('#objTypeBar [data-obj-type]').forEach(b => b.classList.toggle('active', b.dataset.objType === obj));
    const fl = aptPlan.getFloors();
    const af = aptPlan.getActiveFloor();
    $('#btnFloors1')?.classList.toggle('active', fl === 1);
    $('#btnFloors2')?.classList.toggle('active', fl === 2);
    $('#btnFloors3')?.classList.toggle('active', fl === 3);
    $('#aptFloorPickWrap')?.classList.toggle('hidden', fl < 2);
    $('#btnEditFloor3')?.classList.toggle('hidden', fl < 3);
    $$('[data-edit-floor]').forEach(b => b.classList.toggle('active', Number(b.dataset.editFloor) === af));
    if ($('#aptStairSelect')) $('#aptStairSelect').value = aptPlan.getStairStyle();
    if ($('#btnA3dFloor2')) $('#btnA3dFloor2').classList.toggle('hidden', fl < 2);
    if ($('#btnA3dFloor3')) $('#btnA3dFloor3').classList.toggle('hidden', fl < 3);
    if ($('#balGlazeSel')) $('#balGlazeSel').value = state.cfg.balconyGlazing || 'sliding';
    if ($('#balWardSel')) $('#balWardSel').value = state.cfg.balconyWardrobe || 'tall_closed';
    if ($('#balRopesSel')) $('#balRopesSel').value = state.cfg.balconyRopes || 'liana_5';
    if ($('#balSeatSel')) $('#balSeatSel').value = state.cfg.balconySeating || 'lounge_set';
    if ($('#sBalGlaze')) $('#sBalGlaze').value = state.cfg.balconyGlazing || 'sliding';
    if ($('#sBalWard')) $('#sBalWard').value = state.cfg.balconyWardrobe || 'tall_closed';
    if ($('#sBalRopes')) $('#sBalRopes').value = state.cfg.balconyRopes || 'liana_5';
    if ($('#sBalSeat')) $('#sBalSeat').value = state.cfg.balconySeating || 'lounge_set';
    if ($('#aptFloorsBadge')) {
      const cntBal = aptPlan.getRooms().filter(r => r.type === 'balcony' && (r.floor || 1) <= fl).length;
      const cntSt = aptPlan.getRooms().filter(r => r.type === 'stairs' && (r.floor || 1) <= fl).length;
      const flWord = obj === 'garage'
        ? (fl >= 2 ? '2 этажа (гараж)' : '1 этаж (гараж)')
        : (fl === 3 ? '3 этажа (дом)' : (fl === 2 ? '2 этажа (дом)' : '1 этаж (квартира)'));
      $('#aptFloorsBadge').textContent = `${flWord} · балконов: ${cntBal}${cntSt ? ' · лестница' : ''}`;
    }
    if ($('#apt3dEyebrow') && $('#apt3dHeading')) {
      if (obj === 'garage') {
        $('#apt3dEyebrow').textContent = fl >= 2 ? '3D-МАКЕТ 2-ЭТАЖНОГО ГАРАЖА' : '3D-МАКЕТ ГАРАЖА И МАСТЕРСКОЙ';
        $('#apt3dHeading').textContent = 'Автомобиль, секционные ворота, стеллажи и верстак в 3D';
      } else if (obj === 'house' || fl >= 2) {
        $('#apt3dEyebrow').textContent = `3D-МАКЕТ ЧАСТНОГО ДОМА (${fl} ЭТАЖА)`;
        $('#apt3dHeading').textContent = 'Все комнаты, окна, лестница и балконы в объёмном разрезе';
      } else {
        $('#apt3dEyebrow').textContent = '3D-МАКЕТ КВАРТИРЫ';
        $('#apt3dHeading').textContent = 'Кухня, гостиная, спальня, ванная и балкон в объёмном разрезе';
      }
    }
    const curTpl = aptPlan.getTemplateId ? aptPlan.getTemplateId() : '';
    $$('[data-apt-tpl]').forEach(b => {
      const act = b.dataset.aptTpl === curTpl;
      b.classList.toggle('active', act);
      b.classList.toggle('wish', act);
    });
  }

  function ensureApt3D(forceUpdate = false) {
    const cv = $('#apt3dCanvas');
    if (!cv || !aptPlan) return;
    if (!apt3d && !apt3dTried && window.APT_3D) {
      apt3dTried = true;
      apt3d = window.APT_3D.create(cv, {
        onSelectRoom: info => {
          if (!info) return;
          toast(`Выбрано: ${info.roomName} (${Number(info.roomW).toFixed(1)}×${Number(info.roomL).toFixed(1)} м)`);
        }
      });
      if (!apt3d) {
        $('#apt3dFallback')?.classList.remove('hidden');
        return;
      }
    }
    if (apt3d && (forceUpdate || apt3d)) {
      apt3d.resize();
      apt3d.update(aptPlan.exportState(), state.cfg);
    }
  }

  function renderAptSummary() {
    if (!aptPlan) return;
    const area = aptPlan.totalArea();
    const tierObj = getActiveTierObj();
    const modeObj = getActiveModeObj();
    const total = Math.round((area * tierObj.rateM2 * modeObj.perM2Bonus) / 1000) * 1000;
    if ($('#aptAreaTotal')) $('#aptAreaTotal').textContent = `${area.toFixed(1)} м²`;
    if ($('#aptBudgetTotal')) $('#aptBudgetTotal').textContent = `≈ ${CAT.formatRub(total)}`;
    if ($('#aptBudgetNote')) $('#aptBudgetNote').textContent = `${modeObj.name} · уровень «${tierObj.name}» (от ${CAT.formatRub(Math.round(tierObj.rateM2 * modeObj.perM2Bonus))}/м²)`;
    const sel = aptPlan.getSelected();
    if (sel) {
      if ($('#aptSelName')) $('#aptSelName').textContent = sel.name + (aptPlan.getFloors() === 2 ? ` (${sel.floor || 1} эт.)` : '');
      if ($('#aptSelDims')) $('#aptSelDims').textContent = `${sel.w.toFixed(2)} × ${sel.l.toFixed(2)} м · ${(sel.w * sel.l).toFixed(1)} м²`;
      if ($('#btnAptOpen3D')) {
        $('#btnAptOpen3D').disabled = sel.type === 'stairs';
        $('#btnAptOpen3D').textContent = sel.type === 'stairs' ? 'Лестница видна в 3D-доме ↓' : 'Открыть комнату в 3D →';
      }
    } else {
      if ($('#aptSelName')) $('#aptSelName').textContent = 'Не выбрана';
      if ($('#aptSelDims')) $('#aptSelDims').textContent = 'Нажмите на любую комнату на плане';
      if ($('#btnAptOpen3D')) $('#btnAptOpen3D').disabled = true;
    }
    if (apt3d) apt3d.update(aptPlan.exportState(), state.cfg);
    renderHousePriceBreakdown();
  }

  function initFlythrough() {
    const cv = $('#flythroughCanvas');
    const stageEl = $('#h3Stage');
    const heroOv = $('#ftHeroOverlay');
    const floorCard = $('#ftFloorCard');
    const levelHud = $('#ftLevelHud');
    const capEl = $('#ftCaption');
    const finaleEl = $('#h3Finale');
    const hsEl = $('#h3Hotspots');
    const towerListEl = $('#h3TowerList');
    const buildListEl = $('#h3BuildList');
    const floorPills = $('#tourFloorBtns');
    const dotsEl = $('#tourDots');
    const playBtn = $('#btnTourPlay');
    const progFill = $('#tourProgressFill');
    const track = $('#top');
    const nav = $('#siteNav');
    if (!cv || !window.HERO_THREE) return;

    let curStage = 0;
    const stageCopy = [
      { tag: '01 · РОЗОВОЕ НЕБО',    title: 'ФАСАД',                    desc: 'Объёмные розово-закатные облака плавно открывают чистое светло-голубое небо над Москвой.' },
      { tag: '02 · СТРОЙКА СИТИ',    title: 'Москва-Сити и краны',      desc: 'Башни, река, парки, Афимолл и 3 жёлтых башенных крана возводят медный фасад «Меркурий Сити».' },
      { tag: '03 · ВЫБОР ЭТАЖА',     title: 'Выберите свой этаж',       desc: 'Только по клику: нажмите кнопку справа или сам этаж на 3D-башне — загорится тёплый свет.' },
      { tag: '04 · ТРАНСФОРМАЦИЯ',   title: 'От серого бетона к Ч/Б',   desc: 'Голая коробка, строители и лазер сменяются 7-шаговым чёрно-белым ремонтом.' },
      { tag: '05 · ПРОГУЛКА Ч/Б',    title: 'Монохром, свет и панорама',desc: 'Плавный пролёт внутри кухни и гостиной под закрытым потолком со спотами и треком.' },
      { tag: '06 · ВАШ ПРОЕКТ',      title: 'Выбери идеальный интерьер', desc: 'Переходите к готовым примерам квартиры и кухни №01, домам, гаражам и артикулам.' }
    ];

    if (towerListEl && window.HERO_THREE.TOWER_STEPS) {
      towerListEl.innerHTML = `<div class="h3-bl-head">СТРОЙКА ДОМА</div>` +
        window.HERO_THREE.TOWER_STEPS.map((st, i) =>
          `<div class="h3-bl-item" data-tstep="${i}"><span class="h3-bl-num">${i + 1}</span><span>${esc(st.label)}</span></div>`
        ).join('');
    }

    // Prepare animated 7-step renovation checklist («что сначала, что потом»!)
    if (buildListEl && window.HERO_THREE.BUILD_STEPS) {
      buildListEl.innerHTML = `<div class="h3-bl-head">ПОРЯДОК РАБОТ</div>` +
        window.HERO_THREE.BUILD_STEPS.map((st, i) =>
          `<div class="h3-bl-item" data-bstep="${i}"><span class="h3-bl-num">${i + 1}</span><span>${esc(st.label)}</span></div>`
        ).join('');
    }
    // Pooled hotspot DOM nodes (updated cleanly with translate3d!)
    const hsMap = {};
    if (hsEl) {
      hsEl.innerHTML = window.HERO_THREE.HOTSPOTS.map(h =>
        `<div class="h3-hs" id="${h.id}"><span class="h3-hs-dot"></span><div class="h3-hs-body"><strong>${esc(h.title)}</strong><span>${esc(h.desc)}</span></div></div>`
      ).join('');
      window.HERO_THREE.HOTSPOTS.forEach(h => { hsMap[h.id] = document.getElementById(h.id); });
    }

    const syncFloorLabels = () => {
    const f = FLOOR_TIERS[state.tier] || FLOOR_TIERS.city;
    $$('#tourFloorBtns [data-tfloor]').forEach(b => b.classList.toggle('active', b.dataset.tfloor === state.tier));
    $$('#heroFloorTicks [data-hfloor]').forEach(b => b.classList.toggle('active', b.dataset.hfloor === state.tier));
    if ($('#tourLevelNum')) $('#tourLevelNum').textContent = f.num;
    if ($('#tourLevelName')) $('#tourLevelName').textContent = f.name;
  };

    ft = window.HERO_THREE.create(cv, {
      initialTier: state.tier,
      initialMode: state.repairMode,
      onFloorHover: hid => {
        if (!hid) { syncFloorLabels(); return; }
        const f = FLOOR_TIERS[hid];
        if (f && $('#tourLevelNum')) {
          $('#tourLevelNum').textContent = f.num;
          if ($('#tourLevelName')) $('#tourLevelName').textContent = f.name;
        }
      },
      onFloorSelect: tid => {
        applyTierPreset(tid, false);
        syncFloorLabels();
      },
      onHotspots: list => {
        list.forEach(item => {
          const el = hsMap[item.id];
          if (!el) return;
          el.classList.toggle('is-visible', item.visible);
          el.classList.toggle('is-left', !!item.flipLeft);
          if (item.visible) {
            el.style.transform = `translate3d(${Math.round(item.x)}px, ${Math.round(item.y)}px, 0)`;
          }
        });
      },
      onTowerStep: stepIdx => {
        if (!towerListEl) return;
        towerListEl.querySelectorAll('[data-tstep]').forEach(el => {
          const i = +el.dataset.tstep;
          el.classList.toggle('is-done', i < stepIdx);
          el.classList.toggle('is-active', i === stepIdx);
          const badge = el.querySelector('.h3-bl-num');
          if (badge) badge.textContent = i < stepIdx ? '✓' : String(i + 1);
        });
      },
      onBuildStep: stepIdx => {
        if (!buildListEl) return;
        buildListEl.querySelectorAll('[data-bstep]').forEach(el => {
          const i = +el.dataset.bstep;
          el.classList.toggle('is-done', i < stepIdx);
          el.classList.toggle('is-active', i === stepIdx);
          const badge = el.querySelector('.h3-bl-num');
          if (badge) badge.textContent = i < stepIdx ? '✓' : String(i + 1);
        });
      },
      onStage: idx => {
        curStage = idx;
        const c = stageCopy[idx] || stageCopy[0];
        if (dotsEl) dotsEl.querySelectorAll('.tour-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
        if ($('#tourTag')) $('#tourTag').textContent = c.tag;
        if ($('#tourTitle')) $('#tourTitle').textContent = (idx === 3 && state.repairMode === 'refresh') ? 'Освежение без сноса и пыли' : c.title;
        if ($('#tourDesc')) $('#tourDesc').textContent = (idx === 3 && state.repairMode === 'refresh') ? 'Обновляем фасады, столешницу, свет и мебель без черновых работ.' : c.desc;
        const btn = $('#tourRoomBtn');
        const winBtn = $('#btnWindowView');
        if (winBtn) winBtn.classList.toggle('hidden', !(idx === 4 || idx === 3));
        if (btn) {
          if (idx === 4) {
            btn.classList.remove('hidden');
            btn.textContent = 'Перейти к каталогу →';
            btn.dataset.openRoom = '__catalog';
          } else {
            btn.classList.add('hidden');
          }
        }
        if (capEl) { capEl.classList.remove('cap-in'); void capEl.offsetWidth; capEl.classList.add('cap-in'); }
      },
      onProgress: p => {
        if (progFill) progFill.style.width = (Math.max(0.015, p) * 100).toFixed(1) + '%';
        if (cv) cv.classList.toggle('is-floor-pick', p >= 0.36 && p <= 0.56);
        if (heroOv) heroOv.classList.toggle('is-hidden', p > 0.16);
        if (towerListEl) towerListEl.classList.toggle('is-visible', p >= 0.18 && p < 0.36);
        if (floorCard) floorCard.classList.toggle('is-visible', p >= 0.38 && p < 0.55);
        if (floorPills) floorPills.classList.toggle('is-visible', p >= 0.38 && p < 0.55);
        if (levelHud) levelHud.classList.toggle('is-visible', p >= 0.40 && p < 0.54);
        if (buildListEl) buildListEl.classList.toggle('is-visible', p >= 0.57 && p < 0.75);
        if (capEl) capEl.classList.toggle('is-visible', p >= 0.18 && p < 0.946);
        if (finaleEl) finaleEl.classList.toggle('is-visible', p >= 0.960);
        const inWin = p >= 0.902 && p < 0.944;
        if ($('#btnWindowView')) $('#btnWindowView').classList.toggle('hidden', !(p >= 0.56 && p < 0.902));
        if (curStage === 4 && $('#tourTag') && $('#tourTitle') && $('#tourDesc')) {
          if (inWin) {
            $('#tourTag').textContent = '05 · ВИД ИЗ ОКНА';
            $('#tourTitle').textContent = 'Вид как из Москва-Сити';
            $('#tourDesc').textContent = 'Прямо от панорамного стекла: «Федерация», «Империя», Москва-река, лифты и живое небо.';
          } else {
            $('#tourTag').textContent = stageCopy[4].tag;
            $('#tourTitle').textContent = stageCopy[4].title;
            $('#tourDesc').textContent = stageCopy[4].desc;
          }
        }
      },
      onAutoEnd: () => {
        if (playBtn) playBtn.textContent = '↺ Повторить';
        syncScrollToProgress();
        maybeStartPostHeroFlow();
      }
    });

    if (!ft) {
      $('#ftFallback')?.classList.remove('hidden');
      return;
    }

    const jumpStageAndScroll = idx => {
      ft.goStage(idx);
      if (playBtn) playBtn.textContent = '▶ Авто-тур';
      if (track) {
        const total = Math.max(1, track.offsetHeight - window.innerHeight);
        window.scrollTo({ top: Math.round(ft.getProgress() * total), behavior: 'smooth' });
      }
    };

    if (dotsEl) {
      dotsEl.innerHTML = window.HERO_THREE.STAGES.map((s, i) =>
        `<button type="button" class="tour-dot ${i === 0 ? 'active' : ''}" data-ftgo="${i}" title="${esc(s.tag)}">0${i + 1}</button>`
      ).join('');
      dotsEl.querySelectorAll('[data-ftgo]').forEach(btn => btn.addEventListener('click', () => {
        jumpStageAndScroll(+btn.dataset.ftgo);
      }));
    }

    syncFloorLabels();

    const startAuto = () => {
      if (window.scrollY > 40) window.scrollTo({ top: 0, behavior: 'smooth' });
      ft.play();
      if (playBtn) playBtn.textContent = '⏸ Пауза';
    };

    $('#btnHeroAutoTour')?.addEventListener('click', startAuto);
    $('#btnNavAutoTour')?.addEventListener('click', startAuto);
    playBtn?.addEventListener('click', () => {
      if (ft.isPlaying()) { ft.pause(); playBtn.textContent = '▶ Авто-тур'; }
      else { ft.play(); playBtn.textContent = '⏸ Пауза'; }
    });
    $('#btnTourPrev')?.addEventListener('click', () => jumpStageAndScroll(curStage - 1));
    $('#btnTourNext')?.addEventListener('click', () => jumpStageAndScroll(curStage + 1));
    $('#tourRoomBtn')?.addEventListener('click', () => {
      $('#catalog')?.scrollIntoView({ behavior: 'smooth' });
    });
    $('#btnWindowView')?.addEventListener('click', () => {
      if (ft.goProgress) ft.goProgress(0.916);
      else ft.setProgress(0.916);
      if (playBtn) playBtn.textContent = '▶ Авто-тур';
      if (track) {
        const total = Math.max(1, track.offsetHeight - window.innerHeight);
        window.scrollTo({ top: Math.round(0.916 * total), behavior: 'smooth' });
      }
    });

    // Click-ONLY floor selection (no hover auto-switching, no scroll auto-switching!)
    $$('#heroFloorTicks [data-hfloor]').forEach(btn => {
      btn.addEventListener('click', () => {
        applyTierPreset(btn.dataset.hfloor, false);
        syncFloorLabels();
      });
    });
    $$('#tourFloorBtns [data-tfloor]').forEach(btn => {
      btn.addEventListener('click', () => {
        applyTierPreset(btn.dataset.tfloor, false);
        syncFloorLabels();
      });
    });
    $$('[data-hmode]').forEach(btn => btn.addEventListener('click', () => {
      state.repairMode = btn.dataset.hmode;
      updateJourneyBadge();
      renderModeGrid();
      renderAptSummary();
      renderEstimate();
      renderBudgetBar();
      toast(`Формат: ${getActiveModeObj().name}`);
    }));

    const syncScrollToProgress = () => {
      if (!track || !ft) return;
      const total = Math.max(1, track.offsetHeight - window.innerHeight);
      window.scrollTo(0, Math.round(ft.getProgress() * total));
    };

    // Real user wheel pauses hands-free auto-tour & syncs scrollY so scrolling NEVER gets stuck!
    window.addEventListener('wheel', () => {
      if (ft && ft.isPlaying()) {
        ft.pause();
        if (playBtn) playBtn.textContent = '▶ Авто-тур';
        syncScrollToProgress();
      }
    }, { passive: true, capture: true });

    const syncStageVisibility = () => {
      if (!track || !stageEl) return;
      const total = Math.max(1, track.offsetHeight - window.innerHeight);
      const y = window.scrollY;
      const past = y > total + 240;
      stageEl.classList.toggle('is-past', y > total + 40);
      ft.setActive(!past);
      if (nav) nav.classList.toggle('scrolled', y >= total + 60);
      if (y > total + 40) maybeStartPostHeroFlow();
    };

    // GSAP ScrollTrigger scrub (with graceful native scroll fallback!)
    if (window.gsap && window.ScrollTrigger && track) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      window.ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.5,
        onUpdate: self => {
          if (!ft.isPlaying()) ft.setProgress(self.progress);
          syncStageVisibility();
        }
      });
      window.addEventListener('scroll', syncStageVisibility, { passive: true });
      window.addEventListener('load', () => window.ScrollTrigger.refresh(), { once: true });
    } else if (track) {
      let sTick = false;
      window.addEventListener('scroll', () => {
        if (sTick) return;
        sTick = true;
        requestAnimationFrame(() => {
          const total = Math.max(1, track.offsetHeight - window.innerHeight);
          if (window.scrollY <= total + 80 && !ft.isPlaying()) {
            ft.setProgress(Math.max(0, Math.min(1, window.scrollY / total)));
          }
          syncStageVisibility();
          sTick = false;
        });
      }, { passive: true });
    }

    syncStageVisibility();
    updateJourneyBadge();
  }

  function initAptPlanner() {
    const cv = $('#aptPlanCanvas');
    if (!cv || !window.FLOOR_PLANNER) return;
    aptPlan = window.FLOOR_PLANNER.create(cv, {
      onChange: () => {
        syncAptControls();
        renderAptSummary();
      }
    });
    renderAptTemplates();
    $$('#objTypeBar [data-obj-type]').forEach(btn => btn.addEventListener('click', () => {
      if (!aptPlan) return;
      const ot = btn.dataset.objType;
      aptPlan.setObjectType(ot, true);
      state.objectType = ot;
      skuObjFilter = ot;
      renderAptTemplates();
      syncAptControls();
      renderAptSummary();
      renderSkuShowcase();
      ensureApt3D(true);
      const lbl = ot === 'garage' ? 'Гараж' : (ot === 'house' ? 'Частный дом' : 'Квартира');
      toast(`Объект: ${lbl} — шаблоны и каталог обновлены!`);
    }));
    $('#btnDemoApt')?.addEventListener('click', () => {
      setWorkspace('house');
      if (aptPlan) {
        aptPlan.setTemplate('two58');
        state.objectType = 'apartment';
        skuObjFilter = 'apartment';
        renderAptTemplates();
        syncAptControls();
        renderAptSummary();
        renderSkuShowcase();
        ensureApt3D(true);
      }
      $('#apartmentPlanner')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#btnDemoKitchen')?.addEventListener('click', () => {
      selectProject('kitchen-01');
      switchRoomType('kitchen', null, true);
    });
    $('#btnScratchCity')?.addEventListener('click', openCityModal);
    $$('[data-apt-add]').forEach(btn => btn.addEventListener('click', () => {
      if (!aptPlan) return;
      aptPlan.addRoom(btn.dataset.aptAdd);
      syncAptControls();
      renderAptSummary();
      ensureApt3D(true);
    }));
    $('#btnAptDel')?.addEventListener('click', () => {
      if (!aptPlan) return;
      aptPlan.removeSelected();
      syncAptControls();
      renderAptSummary();
      ensureApt3D(true);
    });
    $('#btnFloors1')?.addEventListener('click', () => {
      aptPlan.setFloorCount(1); syncAptControls(); renderAptSummary(); ensureApt3D(true);
      toast('Режим: 1 этаж');
    });
    $('#btnFloors2')?.addEventListener('click', () => {
      aptPlan.setFloorCount(2); syncAptControls(); renderAptSummary(); ensureApt3D(true);
      toast('Проект дома: 2 этажа + лестница!');
    });
    $('#btnFloors3')?.addEventListener('click', () => {
      aptPlan.setFloorCount(3); syncAptControls(); renderAptSummary(); ensureApt3D(true);
      toast('Проект дома: 3 этажа + сквозная лестница и балконы!');
    });
    $$('[data-edit-floor]').forEach(btn => btn.addEventListener('click', () => {
      aptPlan.setActiveFloor(Number(btn.dataset.editFloor)); syncAptControls(); renderAptSummary();
    }));
    $('#aptStairSelect')?.addEventListener('change', e => {
      aptPlan.setStairStyle(e.target.value); renderHousePriceBreakdown(); ensureApt3D(true);
    });
    // Balcony selectors (live sync to both 3D whole-house cutaway, itemized budget & 1-room balcony studio!)
    [
      ['balGlazeSel', 'balconyGlazing'],
      ['balWardSel',  'balconyWardrobe'],
      ['balRopesSel', 'balconyRopes'],
      ['balSeatSel',  'balconySeating']
    ].forEach(([elId, key]) => {
      $('#' + elId)?.addEventListener('change', e => {
        state.cfg[key] = e.target.value;
        syncAptControls();
        renderHousePriceBreakdown();
        ensureApt3D(true);
        if (state.roomType === 'balcony' && engine) syncAll(true);
        toast('Параметры балкона и смета обновлены!');
      });
    });

    $('#btnAptOpen3D')?.addEventListener('click', () => {
      if (!aptPlan) return;
      const sel = aptPlan.getSelected();
      if (!sel || sel.type === 'stairs') return;
      const dims = sel.type === 'balcony'
        ? { W: Math.max(sel.w, sel.l), L: Math.max(1.4, Math.min(sel.w, sel.l)), H: 2.58 }
        : { W: sel.w, L: sel.l, H: sel.type === 'kitchen' ? 2.58 : 2.70 };
      switchRoomType(sel.type, dims, true);
    });

    $('#btnAptSavePrivate')?.addEventListener('click', () => {
      requireAuthFor('🔒 Войдите или зарегистрируйтесь, чтобы сохранить планировку дома/квартиры — её увидите только вы.', async () => {
        const snap = aptPlan.exportState();
        const kind = snap.kind || (snap.objectType === 'garage' ? 'garage' : (snap.floors === 3 ? 'house3' : snap.floors === 2 ? 'house2' : 'apartment'));
        const title = (kind === 'garage' ? 'Мой гараж' : (snap.floors === 3 ? 'Мой 3-эт. дом' : snap.floors === 2 ? 'Мой 2-эт. дом' : 'Моя квартира')) + ` · ${aptPlan.totalArea().toFixed(0)} м²`;
        const pid = 'plan_' + Date.now();
        const proj = {
          id: pid, builtIn: false, title,
          kind,
          room: { W: 3.0, L: 3.8, H: 2.6 },
          floorPlan: snap,
          styleId: state.styleId,
          savedCfg: clone(state.cfg),
          balconyCfg: {
            glazing: state.cfg.balconyGlazing,
            wardrobe: state.cfg.balconyWardrobe,
            ropes: state.cfg.balconyRopes,
            seating: state.cfg.balconySeating
          },
          keep: [], change: [], wishes: [], note: 'Личная планировка', photos: []
        };
        state.userProjects.push(proj);
        savePrivateProjects();
        renderCatalog();
        const SB = window.FASAD_SUPABASE;
        if (SB && SB.getUser() && SB.saveUserProject) {
          const r = await SB.saveUserProject({
            id: pid, title, kind: proj.kind,
            floor_plan: snap, studio_cfg: state.cfg, balcony_cfg: proj.balconyCfg,
            notes: { room: proj.room, note: proj.note }
          });
          if (r && r.missingTable) {
            if ($('#aptPrivateNote')) $('#aptPrivateNote').textContent = '✓ Сохранено в вашем локальном профиле. Чтобы включить облако Supabase — выполните supabase/schema_projects.sql.';
          } else if (r && !r.error) {
            if ($('#aptPrivateNote')) $('#aptPrivateNote').textContent = '✓ Сохранено приватно в облаке Supabase (RLS: только вы)!';
          }
        } else if ($('#aptPrivateNote')) {
          $('#aptPrivateNote').textContent = '✓ Сохранено приватно в вашем профиле!';
        }
        toast('Личная планировка сохранена в профиле!');
      });
    });

    // Whole-apartment 3D controls
    $$('[data-a3d-view]').forEach(btn => btn.addEventListener('click', () => {
      $$('[data-a3d-view]').forEach(b => b.classList.toggle('active', b === btn));
      const v = btn.dataset.a3dView;
      ensureApt3D(true);
      if (apt3d) apt3d.setViewMode(v === 'all' ? 'all' : Number(v));
    }));
    $('#btnA3dWalls')?.addEventListener('click', e => {
      const on = e.currentTarget.classList.toggle('active');
      ensureApt3D(true);
      if (apt3d) apt3d.setShowWalls(on);
    });
    $('#btnA3dRoof')?.addEventListener('click', e => {
      const on = e.currentTarget.classList.toggle('active');
      ensureApt3D(true);
      if (apt3d) apt3d.setShowRoof(on);
    });
    $('#btnA3dReset')?.addEventListener('click', () => {
      ensureApt3D(true);
      if (apt3d) apt3d.resetCamera();
    });

    // Lazy init 3D viewer when visible on screen (saves GPU/WebGL on mobile boot!)
    const card3d = $('#apt3dCard');
    if (card3d && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) ensureApt3D(true);
          if (apt3d) apt3d.setActive(en.isIntersecting);
        });
      }, { threshold: 0.05 });
      io.observe(card3d);
    }

    syncAptControls();
    renderAptSummary();
  }

  function renderAdvisor() {
    const recEl = $('#recList');
    const aisleCm = plan ? plan.calcAisleCm() : 76;
    const recs = CAT.buildRecommendations({
      roomType: state.roomType,
      repairMode: state.repairMode,
      tier: state.tier,
      budgetMax: state.budget.max,
      aisleCm
    });
    if (recEl) {
      recEl.innerHTML = recs.map((r, i) => `
        <article class="rec-card">
          <div class="rec-icon">${r.icon}</div>
          <div class="rec-body">
            <h4>${esc(r.title)}</h4>
            <p>${esc(r.desc)}</p>
            <button type="button" class="pill-btn ghost sm" data-rec-idx="${i}">${esc(r.actionLabel)} →</button>
          </div>
        </article>`).join('');
      recEl.querySelectorAll('[data-rec-idx]').forEach(btn => btn.addEventListener('click', () => {
        const rec = recs[+btn.dataset.recIdx];
        if (!rec) return;
        if (rec.styleId) {
          applyStyle(rec.styleId);
        } else if (rec.patch) {
          pushHistory();
          const { openDw, lighting, ...cfgPatch } = rec.patch;
          state.cfg = { ...state.cfg, ...cfgPatch };
          if (lighting) state.lighting = lighting;
          if (openDw) {
            state.openState.dw = 1;
            if (engine) { engine.setOpenState({ dw: 1 }); engine.setCam('dw'); }
          }
          persistActiveCfg(); syncAll();
        }
        $('#studio')?.scrollIntoView({ behavior: 'smooth' });
        toast(`Применено: ${rec.actionLabel}`);
      }));
    }

    const qr = CAT.solveQuiz(state.quiz);
    if ($('#quizResTitle')) $('#quizResTitle').textContent = qr.title;
    if ($('#quizResDesc')) $('#quizResDesc').textContent = qr.desc;
  }

  function initAdvisor() {
    $$('[data-q]').forEach(btn => btn.addEventListener('click', () => {
      const q = btn.dataset.q, v = btn.dataset.v;
      state.quiz[q] = v;
      $$(`[data-q="${q}"]`).forEach(b => {
        const act = b.dataset.v === v;
        b.classList.toggle('active', act);
        b.classList.toggle('wish', act);
      });
      renderAdvisor();
    }));
    $('#btnApplyQuiz')?.addEventListener('click', () => {
      const qr = CAT.solveQuiz(state.quiz);
      pushHistory();
      state.tier = qr.tier;
      state.styleId = qr.styleId;
      state.cfg = { ...state.cfg, ...qr.cfg };
      if (ft) ft.setTier(qr.tier);
      updateJourneyBadge();
      renderTierGrid();
      renderAptSummary();
      persistActiveCfg();
      syncAll();
      $('#studio')?.scrollIntoView({ behavior: 'smooth' });
      toast(`Подобрано: ${qr.title}`);
    });
    renderAdvisor();
  }

  // -------------------- 1. BEFORE / AFTER 3D LASER SCAN (single WebGL context!) --------------------
  let scanTimer = null;
  function refreshScanImages(immediate = false) {
    if (!engine || !engine.renderSnapshot2D) return;
    const run = () => {
      const offBefore = $('#scanBeforeCanvas');
      const offAfter = $('#scanAfterCanvas');
      if (!offBefore || !offAfter) return;
      try {
        if (!beforeRendered) {
          engine.renderSnapshot2D(offBefore, CAT.STYLES[0], {
            lighting: 'evening', decor: true, oldMode: true,
            room: DEFAULT_PROJECT.room, layout: CAT.cloneDefaultLayout()
          });
          beforeRendered = true;
        }
        engine.renderSnapshot2D(offAfter, state.cfg, {
          lighting: state.lighting, decor: true, oldMode: false, roomType: 'kitchen',
          room: state.roomType === 'kitchen' ? getActiveRoom() : DEFAULT_PROJECT.room,
          layout: state.layout, keepFlags: getKeepFlags(getActiveProject())
        });
      } catch (e) {
        console.warn('Scan snapshot skipped:', e);
      }
    };
    clearTimeout(scanTimer);
    if (immediate) run();
    else scanTimer = setTimeout(run, 180);
  }

  function initLaserScanner() {
    const wrap = $('#scanWrap'), clip = $('#scanBeforeClip'), laser = $('#scanLaser');
    if (!wrap || !clip || !laser) return;
    let pct = 46, userTouched = false;
    const setPct = v => {
      pct = Math.max(4, Math.min(96, v));
      clip.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
      laser.style.left = pct.toFixed(2) + '%';
    };
    setPct(pct);
    let drag = false;
    const update = e => { userTouched = true; const r = wrap.getBoundingClientRect(); setPct(((e.clientX - r.left) / r.width) * 100); };
    wrap.addEventListener('pointerdown', e => { drag = true; userTouched = true; try { wrap.setPointerCapture(e.pointerId); } catch {} update(e); });
    wrap.addEventListener('pointermove', e => { if (drag) update(e); });
    wrap.addEventListener('pointerup', () => { drag = false; });
    wrap.addEventListener('pointercancel', () => { drag = false; });

    // One-time gentle demo sweep when user scrolls to Before/After so it's obviously draggable!
    if ('IntersectionObserver' in window) {
      let swept = false;
      const io = new IntersectionObserver(entries => {
        if (swept || userTouched) return;
        if (entries.some(en => en.isIntersecting)) {
          swept = true;
          io.disconnect();
          const t0 = performance.now();
          const dur = 1600;
          const step = now => {
            if (userTouched) return;
            const k = Math.min(1, (now - t0) / dur);
            const wave = Math.sin(k * Math.PI * 2) * (1 - k * 0.2) * 24;
            setPct(46 + wave);
            if (k < 1) requestAnimationFrame(step);
            else setPct(46);
          };
          setTimeout(() => requestAnimationFrame(step), 300);
        }
      }, { threshold: 0.45 });
      io.observe(wrap);
    }
  }

  // -------------------- 2. CATALOG --------------------
  function renderCatalog() {
    const grid = $('#catalogGrid');
    const all = getAllProjects();
    $('#catalogHeading').textContent = all.length === 1 ? 'Готовый пример: Кухня №01 (Образец 10.4 м²)' : `В каталоге проектов: ${all.length}`;
    const cards = all.map((p, idx) => {
      const isAct = p.id === state.activeProjectId;
      const area = (p.room.W * p.room.L).toFixed(1);
      const cover = p.photos && p.photos.length ? p.photos[0].dataUrl : null;
      const tags = (p.keep || []).slice(0, 3).map(t => `<span class="cat-tag keep">✓ ${esc(t)}</span>`).join('');
      return `
        <article class="cat-card ${isAct ? 'active' : ''}">
          ${cover ? `<div class="cat-cover"><img src="${cover}" alt="${esc(p.title)}" /></div>` : ''}
          <span class="cat-badge">${p.builtIn ? 'ПРОЕКТ №01 · ОБРАЗЕЦ' : `СВОЯ КУХНЯ №0${idx + 1}`}${isAct ? ' · ВЫБРАНА' : ''}</span>
          <h3>${esc(p.title)}</h3>
          <div class="cat-meta">${p.room.W.toFixed(2)} × ${p.room.L.toFixed(2)} × ${p.room.H.toFixed(2)} м (~${area} м²)</div>
          <div class="cat-tags">${tags}</div>
          ${window.RF_CITIES ? (() => {
            const c = window.RF_CITIES.getCity(state.region);
            const hasLp = window.RF_CITIES.STORE_CITIES.lemana.has(c.id);
            const hasSl = window.RF_CITIES.STORE_CITIES.stroylandiya.has(c.id);
            const hasId = window.RF_CITIES.STORE_CITIES.idd.has(c.id);
            const cnt = (hasLp ? 1 : 0) + (hasSl ? 1 : 0) + (hasId ? 1 : 0);
            return `<div class="cat-avail-note"><span>📍 ${esc(c.name)}: ${cnt ? `магазины в городе (${cnt}/3)` : 'онлайн + ближайшие'}</span><button type="button" class="ca-toggle-near" data-kit-proj="${esc(p.id)}">Наличие ↗</button></div>`;
          })() : ''}
          <div class="cat-actions">
            <button class="pill-btn sm" data-open-proj="${esc(p.id)}">Открыть в 3D →</button>
            ${!p.builtIn ? `<button class="pill-btn ghost sm" data-del-proj="${esc(p.id)}">✕</button>` : ''}
          </div>
        </article>`;
    }).join('');
    grid.innerHTML = cards + `
      <a href="#upload" class="cat-card slot slot-btn" id="catUploadLink">
        <div style="font-size:28px;font-weight:300;line-height:1;">+</div>
        <div style="font-weight:800;font-size:15px;">Загрузить свою кухню</div>
        <span style="font-size:12px;">🔒 Нужен вход · фото и личная планировка</span>
      </a>`;
    $('#catUploadLink')?.addEventListener('click', e => {
      document.body.classList.add('show-upload');
      if (!isSignedIn()) {
        e.preventDefault();
        requireAuthFor('🔒 Войдите или зарегистрируйтесь, чтобы загрузить фото и сохранить личную планировку.', () => {
          $('#upload')?.scrollIntoView({ behavior: 'smooth' });
        });
      }
    });
    grid.querySelectorAll('[data-open-proj]').forEach(btn => btn.addEventListener('click', () => {
      selectProject(btn.dataset.openProj);
      $('#studio').scrollIntoView({ behavior: 'smooth' });
    }));
    grid.querySelectorAll('[data-kit-proj]').forEach(btn => btn.addEventListener('click', () => {
      selectProject(btn.dataset.kitProj);
      openKitModal();
    }));
    grid.querySelectorAll('[data-del-proj]').forEach(btn => btn.addEventListener('click', () => {
      const delId = btn.dataset.delProj;
      state.userProjects = state.userProjects.filter(p => p.id !== delId);
      if (state.activeProjectId === delId) state.activeProjectId = 'kitchen-01';
      savePrivateProjects();
      if (window.FASAD_SUPABASE && window.FASAD_SUPABASE.getUser() && window.FASAD_SUPABASE.deleteUserProject) {
        window.FASAD_SUPABASE.deleteUserProject(delId);
      }
      renderCatalog(); syncAll(); toast('Проект удалён');
    }));
  }

  function selectProject(id) {
    const p = getAllProjects().find(x => x.id === id); if (!p) return;
    state.activeProjectId = id;
    state.roomOverride = null;
    if (p.savedCfg) { state.cfg = { ...CAT.STYLES[0], ...state.cfg, ...p.savedCfg }; state.styleId = p.styleId || state.styleId; }
    if (p.balconyCfg) {
      if (p.balconyCfg.glazing) state.cfg.balconyGlazing = p.balconyCfg.glazing;
      if (p.balconyCfg.wardrobe) state.cfg.balconyWardrobe = p.balconyCfg.wardrobe;
      if (p.balconyCfg.ropes) state.cfg.balconyRopes = p.balconyCfg.ropes;
      if (p.balconyCfg.seating) state.cfg.balconySeating = p.balconyCfg.seating;
    }
    if (p.floorPlan && aptPlan) {
      aptPlan.setState(p.floorPlan);
      document.body.classList.add('show-planner');
      syncAptControls();
      renderAptSummary();
      ensureApt3D(true);
    }
    if (p.savedLayout) state.layout = clone(p.savedLayout);
    else state.layout = CAT.cloneDefaultLayout();
    renderCatalog(); syncAll(); toast(`Открыт проект: ${p.title}`);
  }

  // -------------------- 3. BUDGET & SAVED VARIANTS --------------------
  function renderBudgetBar() {
    const chips = $('#budgetChips');
    if (chips) {
      chips.innerHTML = CAT.BUDGET_PRESETS.map(b => {
        const act = state.budget.max === b.max;
        return `<button type="button" class="chip-btn ${act ? 'wish active' : ''}" data-bmax="${b.max}">${b.name}${b.max ? ' · до ' + Math.round(b.max / 1000) + ' тыс' : ''}</button>`;
      }).join('');
      chips.querySelectorAll('[data-bmax]').forEach(btn => btn.addEventListener('click', () => {
        state.budget.max = +btn.dataset.bmax;
        if ($('#budgetSlider') && state.budget.max > 0) $('#budgetSlider').value = state.budget.max;
        renderBudgetBar(); renderEstimate();
      }));
    }
    const RT = window.RETAILERS;
    const estRaw = CAT.computeEstimate(state.cfg, getActiveRoom(), getEstOpts());
    const mult = RT ? RT.getMultiplier(state.retailer, state.region) : 1;
    const est = { total: Math.round((estRaw.total * mult) / 1000) * 1000 };
    const maxB = state.budget.max;
    if ($('#budgetTargetLbl')) $('#budgetTargetLbl').textContent = maxB > 0 ? 'до ' + CAT.formatRub(maxB) : 'Без лимита';
    const stEl = $('#budgetStatus'), fill = $('#budgetMeterFill');
    if (maxB > 0) {
      const diff = maxB - est.total;
      const pct = Math.min(100, Math.round((est.total / maxB) * 100));
      if (fill) { fill.style.width = pct + '%'; fill.classList.toggle('over', diff < 0); }
      if (stEl) {
        stEl.className = 'budget-status ' + (diff >= 0 ? 'ok' : 'over');
        stEl.textContent = diff >= 0 ? `В бюджете · запас ${CAT.formatRub(diff)}` : `Сверх бюджета +${CAT.formatRub(-diff)}`;
      }
    } else {
      if (fill) { fill.style.width = '100%'; fill.classList.remove('over'); }
      if (stEl) { stEl.className = 'budget-status ok'; stEl.textContent = `Сейчас: ≈ ${CAT.formatRub(est.total)}`; }
    }
  }

  function saveCurrentVariant() {
    const est = CAT.computeEstimate(state.cfg, getActiveRoom(), getEstOpts());
    const defaultName = `Вариант #${state.savedVariants.length + 1}`;
    const note = ($('#clientName')?.value || '').trim();
    const v = {
      id: 'v_' + Date.now(),
      name: note || defaultName,
      styleId: state.styleId,
      cfg: clone(state.cfg),
      layout: clone(state.layout),
      room: clone(getActiveRoom()),
      total: est.total
    };
    state.savedVariants.push(v);
    if (state.savedVariants.length > 8) state.savedVariants.shift();
    safeSave(VARIANTS_KEY, state.savedVariants);
    renderVariantsTray();
    toast(`Сохранён «${v.name}» (${CAT.formatRub(v.total)})`);
  }

  function renderVariantsTray() {
    const tray = $('#variantsTray'); if (!tray) return;
    if (!state.savedVariants.length) { tray.classList.add('hidden'); return; }
    tray.classList.remove('hidden');
    tray.innerHTML = state.savedVariants.map(v => `
      <div class="variant-card" data-load-v="${esc(v.id)}">
        <div class="variant-sw">
          <span style="background:${v.cfg.upperHex}"></span>
          <span style="background:${v.cfg.lowerHex}"></span>
          <span style="background:${v.cfg.sofaHex}"></span>
        </div>
        <div class="variant-info">
          <strong>${esc(v.name)}</strong>
          <small>≈ ${CAT.formatRub(v.total)} · ${(CAT.SOFA_MODELS[v.cfg.sofaModel] || {}).name || 'Диван'}</small>
        </div>
        <button type="button" class="variant-del" data-del-v="${esc(v.id)}" title="Удалить">✕</button>
      </div>`).join('');
    tray.querySelectorAll('[data-load-v]').forEach(card => card.addEventListener('click', e => {
      if (e.target.dataset.delV) return;
      const v = state.savedVariants.find(x => x.id === card.dataset.loadV);
      if (!v) return;
      pushHistory();
      state.styleId = v.styleId; state.cfg = clone(v.cfg); state.layout = clone(v.layout);
      if (v.room) state.roomOverride = clone(v.room);
      syncAll(); toast(`Загружен «${v.name}»`);
    }));
    tray.querySelectorAll('[data-del-v]').forEach(btn => btn.addEventListener('click', e => {
      e.stopPropagation();
      state.savedVariants = state.savedVariants.filter(x => x.id !== btn.dataset.delV);
      safeSave(VARIANTS_KEY, state.savedVariants);
      renderVariantsTray();
    }));
  }

  // -------------------- 4. RAIL TIMELINE --------------------
  function renderRail() {
    const rail = $('#railTrack');
    rail.innerHTML = CAT.STYLES.map(s => {
      const act = s.id === state.styleId ? 'active' : '';
      return `
        <button class="rail-node ${act}" data-style="${s.id}">
          <div class="rail-swatches">
            <span class="rail-sw" style="background:${s.upperHex}"></span>
            <span class="rail-sw" style="background:${s.lowerHex}"></span>
            <span class="rail-sw" style="background:${(CAT.COUNTERS[s.counter]||{}).swatch||'#fff'}"></span>
            <span class="rail-sw" style="background:${s.sofaHex}"></span>
          </div>
          <div class="rail-name">${s.name}</div>
          <div class="rail-sub">${s.group} · ${(CAT.SOFA_MODELS[s.sofaModel]||{}).name.split(' ')[0]}</div>
        </button>`;
    }).join('');
    rail.querySelectorAll('.rail-node').forEach(btn => btn.addEventListener('click', () => applyStyle(btn.dataset.style)));
  }

  function applyStyle(id, keepLayout = true) {
    const found = CAT.STYLES.find(s => s.id === id); if (!found) return;
    pushHistory();
    state.styleId = id;
    state.cfg = { ...found, wallpaper: found.wallpaper || 'paint', useCustomFacade: false };
    if (!keepLayout) { state.layout = CAT.cloneDefaultLayout(); state.roomOverride = null; }
    persistActiveCfg(); syncAll(); toast(`Стиль: ${found.name}`);
  }

  function persistActiveCfg() {
    const p = state.userProjects.find(x => x.id === state.activeProjectId);
    if (p) {
      p.styleId = state.styleId;
      p.savedCfg = clone(state.cfg);
      p.savedLayout = clone(state.layout);
      savePrivateProjects();
    }
  }

  // -------------------- 5. OPTION / SWATCH HELPERS --------------------
  function switchTab(id) {
    state.activeTab = id;
    $$('.ins-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === id));
    $$('.ins-pane').forEach(p => p.classList.toggle('hidden', p.id !== 'pane-' + id));
    if (id === 'plan' && plan) setTimeout(() => plan.draw(), 30);
  }

  function renderOptionGrid(containerId, objMap, field, priceField = null, onPick = null) {
    const wrap = $('#' + containerId); if (!wrap) return;
    const cur = state.cfg[field];
    wrap.innerHTML = Object.values(objMap).map(item => {
      const sw = item.swatch || item.hex || item.color || '';
      const chip = sw ? `<span class="opt-chip" style="background:${sw}"></span>` : '';
      let pTag = '';
      if (priceField && item[priceField] !== undefined) {
        const pv = item[priceField];
        if (priceField === 'priceDelta') pTag = pv ? `<span class="opt-price">${CAT.formatShortRub(pv)}</span>` : `<span class="opt-price">база</span>`;
        else pTag = pv > 0 ? `<span class="opt-price">${Math.round(pv / 1000)}к</span>` : `<span class="opt-price">0 ₽</span>`;
      }
      return `<button type="button" class="opt-btn ${item.id === cur ? 'active' : ''}" data-val="${item.id}" title="${esc(item.short || item.name)}"><span class="opt-btn-left">${chip}<span class="lbl">${esc(item.name)}</span></span>${pTag}</button>`;
    }).join('');
    wrap.querySelectorAll('.opt-btn').forEach(btn => btn.addEventListener('click', () => {
      pushHistory();
      state.cfg[field] = btn.dataset.val;
      if (field === 'facadeStyle') state.cfg.useCustomFacade = false;
      if (onPick) onPick(btn.dataset.val);
      persistActiveCfg(); syncAll(true);
    }));
  }

  function renderColorSwatches(containerId, list, field, labelValId) {
    const wrap = $('#' + containerId); if (!wrap) return;
    const val = (state.cfg[field] || '').toLowerCase();
    const match = list.find(i => i.hex.toLowerCase() === val);
    if (labelValId && $('#' + labelValId)) $('#' + labelValId).textContent = match ? match.name : val.toUpperCase();
    wrap.innerHTML = list.map(c => `<button type="button" class="color-dot ${c.hex.toLowerCase() === val ? 'active' : ''}" style="background:${c.hex}" title="${c.name}" data-hex="${c.hex}"></button>`).join('');
    wrap.querySelectorAll('.color-dot').forEach(btn => btn.addEventListener('click', () => {
      pushHistory();
      state.cfg[field] = btn.dataset.hex;
      persistActiveCfg(); syncAll(true);
    }));
    const hexInput = $('#' + containerId + 'Hex');
    const hexText = $('#' + containerId + 'HexText');
    if (hexInput) {
      hexInput.value = /^#[0-9a-f]{6}$/i.test(val) ? val : '#f5f5f3';
      if (hexText) hexText.textContent = val.toUpperCase();
      if (!hexInput._bound) {
        hexInput._bound = true;
        hexInput.addEventListener('input', e => { state.cfg[field] = e.target.value; persistActiveCfg(); syncAll(true); });
      }
    }
  }

  function renderStylesTab() {
    const el = $('#stylesList');
    el.innerHTML = CAT.STYLES.map(s => `
      <button type="button" class="style-card ${s.id === state.styleId ? 'active' : ''}" data-style="${s.id}">
        <div class="style-card-top">
          <h4>${s.name}</h4>
          <div class="rail-swatches" style="margin:0">
            <span class="rail-sw" style="width:14px;height:14px;background:${s.upperHex}"></span>
            <span class="rail-sw" style="width:14px;height:14px;background:${s.lowerHex}"></span>
            <span class="rail-sw" style="width:14px;height:14px;background:${s.sofaHex}"></span>
            <span class="rail-sw" style="width:14px;height:14px;background:${(CAT.COUNTERS[s.counter]||{}).swatch||'#fff'}"></span>
          </div>
        </div>
        <p>${s.short}</p>
      </button>`).join('');
    el.querySelectorAll('.style-card').forEach(btn => btn.addEventListener('click', () => applyStyle(btn.dataset.style)));
  }

  function renderCabinetsTab() {
    renderOptionGrid('optDishwasher', CAT.DISHWASHERS, 'dishwasher', 'price', val => {
      if (val !== 'none') {
        state.openState.dw = 1;
        if (engine) { engine.setOpenState({ dw: 1 }); engine.setCam('dw'); }
        toast('Посудомойка добавлена и открыта! Нажмите на неё, чтобы закрыть.');
      } else {
        state.openState.dw = 0;
        if (engine) engine.setOpenState({ dw: 0 });
      }
    });
    renderOptionGrid('optStove', CAT.BASE_LAYOUTS, 'stove', 'priceDelta');
    renderOptionGrid('optUpperLayout', CAT.UPPER_LAYOUTS, 'upperLayout', 'priceDelta');
    renderOptionGrid('optFacadeStyle', CAT.FACADE_STYLES, 'facadeStyle', 'priceDelta');
    renderOptionGrid('optHandles', CAT.HANDLES, 'handle', 'priceDelta');
    renderOptionGrid('optSink', CAT.SINKS, 'sink', 'price');
    renderOptionGrid('optHood', CAT.HOODS, 'hood', 'price');
    renderOptionGrid('optTvZone', CAT.TV_ZONES, 'tvZone', 'price');
    // Side mirror toggle
    $('#btnSideLeft')?.classList.toggle('active', state.layout.kitchenSide !== 'right');
    $('#btnSideRight')?.classList.toggle('active', state.layout.kitchenSide === 'right');
    // Module order
    const moWrap = $('#optModuleOrder');
    if (moWrap) {
      moWrap.innerHTML = Object.values(CAT.MODULE_ORDERS).map(m =>
        `<button type="button" class="opt-btn ${(state.layout.moduleOrder || 'classic') === m.id ? 'active' : ''}" data-morder="${m.id}"><span class="lbl">${m.name}</span></button>`
      ).join('');
      moWrap.querySelectorAll('[data-morder]').forEach(btn => btn.addEventListener('click', () => {
        pushHistory(); state.layout.moduleOrder = btn.dataset.morder; persistActiveCfg(); syncAll();
      }));
    }
    if ($('#btnClearFacade')) $('#btnClearFacade').style.display = state.customFacadeImg ? 'inline-flex' : 'none';
  }

  function renderColorsTab() {
    renderColorSwatches('swUpper', CAT.FACADE_COLORS, 'upperHex', 'valUpper');
    renderColorSwatches('swLower', CAT.FACADE_COLORS, 'lowerHex', 'valLower');
    renderColorSwatches('swMezz', CAT.FACADE_COLORS, 'mezzHex', 'valMezz');
    renderOptionGrid('optCounter', CAT.COUNTERS, 'counter', 'price');
    renderOptionGrid('optBacksplash', CAT.BACKSPLASHES, 'backsplash', 'price');
    renderOptionGrid('optFloor', CAT.FLOORS, 'floor', 'price');
    renderOptionGrid('optWallpaper', CAT.WALLPAPERS, 'wallpaper', 'priceDelta');
    renderColorSwatches('swWall', CAT.WALL_COLORS, 'wallHex', 'valWall');
    renderColorSwatches('swCurtain', CAT.CURTAIN_COLORS, 'curtainHex', 'valCurtain');
    if ($('#chkLedBack')) $('#chkLedBack').checked = state.cfg.ledBack !== false;
    if ($('#btnClearWall')) $('#btnClearWall').style.display = state.customWallImg ? 'inline-flex' : 'none';
  }

  function renderFurnitureTab() {
    renderOptionGrid('optSofaModel', CAT.SOFA_MODELS, 'sofaModel', 'price');
    renderOptionGrid('optSofaFabric', CAT.SOFA_FABRICS, 'sofaFabric', 'priceDelta');
    renderColorSwatches('swSofa', CAT.SOFA_COLORS, 'sofaHex', 'valSofa');
    renderColorSwatches('swCushion', CAT.SOFA_COLORS, 'cushionHex', 'valCushion');
    renderOptionGrid('optPendant', CAT.PENDANTS, 'pendant', 'price');
    renderOptionGrid('optChairModel', CAT.CHAIR_MODELS, 'chairModel', 'pricePer');
    renderColorSwatches('swChair', CAT.SOFA_COLORS, 'chairHex', 'valChair');
    renderOptionGrid('optTableModel', CAT.TABLE_MODELS, 'tableModel', 'price');

    const lmWrap = $('#optLightMode');
    if (lmWrap) {
      lmWrap.innerHTML = CAT.LIGHT_MODES.map(m =>
        `<button type="button" class="opt-btn ${state.lighting === m.id ? 'active' : ''}" data-lmode="${m.id}"><span class="lbl">${m.name}</span></button>`
      ).join('');
      lmWrap.querySelectorAll('[data-lmode]').forEach(btn => btn.addEventListener('click', () => {
        state.lighting = btn.dataset.lmode; syncAll();
      }));
    }
  }

  function renderPlanTab() {
    const r = getActiveRoom();
    if ($('#rngW')) { $('#rngW').value = r.W; $('#lblW').textContent = r.W.toFixed(2) + ' м'; }
    if ($('#rngL')) { $('#rngL').value = r.L; $('#lblL').textContent = r.L.toFixed(2) + ' м'; }
    if ($('#rngH')) { $('#rngH').value = r.H; $('#lblH').textContent = r.H.toFixed(2) + ' м'; }

    // Presets
    const pg = $('#layoutPresetGrid');
    if (pg) {
      pg.innerHTML = CAT.LAYOUT_PRESETS.map(p =>
        `<button type="button" class="opt-btn" data-lpreset="${p.id}" title="${esc(p.desc)}"><span class="lbl">${esc(p.name)}</span></button>`
      ).join('');
      pg.querySelectorAll('[data-lpreset]').forEach(btn => btn.addEventListener('click', () => {
        const pr = CAT.LAYOUT_PRESETS.find(x => x.id === btn.dataset.lpreset);
        if (!pr) return;
        pushHistory();
        state.layout = pr.build();
        if (pr.id === 'sample') state.roomOverride = null;
        if (pr.id === 'wide_aisle') state.cfg.sofaModel = 'bench';
        syncAll(); toast(`Расстановка: ${pr.name}`);
      }));
    }

    // Visibility chips
    const tc = $('#itemToggleChips');
    if (tc) {
      tc.innerHTML = Object.entries(state.layout.items).map(([id, it]) =>
        `<button type="button" class="chip-btn ${it.visible !== false ? 'active' : ''}" data-togitem="${id}">${esc(it.label || id)}</button>`
      ).join('');
      tc.querySelectorAll('[data-togitem]').forEach(btn => btn.addEventListener('click', () => {
        pushHistory();
        const it = state.layout.items[btn.dataset.togitem];
        if (it) it.visible = it.visible === false ? true : false;
        syncAll();
      }));
    }

    // Selected item controls in plan tab
    const psr = $('#planSelControls');
    const sel = state.selectedItem ? state.layout.items[state.selectedItem] : null;
    if (psr) {
      if (sel) {
        psr.innerHTML = `
          <strong style="font-size:12px;">${esc(sel.label || state.selectedItem)}:</strong>
          <button type="button" class="chip-btn" id="pRotL">↺ -90°</button>
          <button type="button" class="chip-btn" id="pRotR">↻ +90°</button>
          ${state.selectedItem === 'tv' ? `<button type="button" class="chip-btn" id="pWallNext">Сменить стену</button>` : ''}
          <button type="button" class="chip-btn" id="pToggleVis">${sel.visible !== false ? 'Скрыть' : 'Показать'}</button>`;
        $('#pRotL').addEventListener('click', () => rotateSelected(-90));
        $('#pRotR').addEventListener('click', () => rotateSelected(90));
        $('#pToggleVis').addEventListener('click', () => toggleSelectedVis());
        $('#pWallNext')?.addEventListener('click', () => {
          const ord = ['front', 'right', 'left'];
          const w = ord[(ord.indexOf(sel.wall || 'front') + 1) % ord.length];
          sel.wall = w;
          if (w === 'front') { sel.x = 1.12; sel.z = r.L - 0.06; }
          if (w === 'right') { sel.x = r.W - 0.06; sel.z = 1.9; }
          if (w === 'left') { sel.x = 0.06; sel.z = 1.9; }
          syncAll();
        });
      } else {
        psr.innerHTML = `<span style="font-size:11px;color:var(--ink-muted);">Кликните по любому предмету на плане или в 3D (режим «✋ Двигать»), чтобы повернуть или скрыть</span>`;
      }
    }

    if (plan) {
      plan.update(r, state.cfg, state.layout, state.selectedItem);
      const cm = plan.calcAisleCm();
      const ab = $('#aisleBadge');
      if (ab) {
        ab.className = 'aisle-badge ' + (cm >= 72 ? 'ok' : (cm >= 56 ? 'warn' : 'bad'));
        ab.textContent = `Проход: ${cm} см` + (cm >= 72 ? ' · отлично' : (cm >= 56 ? ' · тесновато' : ' · узко!'));
      }
    }
  }

  function rotateSelected(deg) {
    if (!state.selectedItem || !state.layout.items[state.selectedItem]) return;
    pushHistory();
    const it = state.layout.items[state.selectedItem];
    it.rot = ((it.rot || 0) + deg + 360) % 360;
    if (it.rot > 180) it.rot -= 360;
    persistActiveCfg(); syncAll();
  }
  function toggleSelectedVis() {
    if (!state.selectedItem || !state.layout.items[state.selectedItem]) return;
    pushHistory();
    const it = state.layout.items[state.selectedItem];
    it.visible = it.visible === false ? true : false;
    persistActiveCfg(); syncAll();
  }

  function renderSelBar() {
    const bar = $('#selBar'); if (!bar) return;
    const it = state.selectedItem ? state.layout.items[state.selectedItem] : null;
    if (!it) { bar.classList.add('hidden'); return; }
    bar.classList.remove('hidden');
    $('#selBarName').textContent = it.label || state.selectedItem;
    $('#btnSelHide').textContent = it.visible !== false ? 'Скрыть' : 'Показать';
  }

  function renderOpenStrip() {
    $$('.open-toggle').forEach(btn => {
      const k = btn.dataset.open;
      const isOpen = k === 'fridge' ? (state.openState.fridge_top > 0.5 || state.openState.fridge_bot > 0.5) : (state.openState[k] > 0.5);
      btn.classList.toggle('active', isOpen);
    });
  }

  function toggleDoor(id) {
    if (id === 'dw' && state.cfg.dishwasher === 'none') {
      pushHistory();
      state.cfg.dishwasher = 'integrated_60';
      state.openState.dw = 1;
      syncAll();
      if (engine) { engine.setOpenState({ dw: 1 }); engine.setCam('dw'); }
      toast('Добавлена встроенная посудомойка 60 см и открыта!');
      return;
    }
    if (id === 'fridge') {
      const next = state.openState.fridge_top > 0.5 ? 0 : 1;
      state.openState.fridge_top = next; state.openState.fridge_bot = next;
    } else if (id in state.openState) {
      state.openState[id] = state.openState[id] > 0.5 ? 0 : 1;
    }
    if (engine) engine.setOpenState(state.openState);
    renderOpenStrip();
    const names = { dw:'Посудомойка', oven:'Духовка', mw:'СВЧ', fridge:'Холодильник Bosch', upper:'Верхние шкафы', mezz:'Антресоли', drawers:'Ящики', sink_cab:'Шкаф под мойкой', balcony_door:'Балконная дверь', entry_door:'Входная дверь' };
    const opened = id === 'fridge' ? state.openState.fridge_top > 0.5 : state.openState[id] > 0.5;
    if (names[id]) toast(`${names[id]}: ${opened ? 'открыто' : 'закрыто'}`);
  }

  function renderPhotosTab() {
    const el = $('#insPhotosContent'); if (!el) return;
    const p = getActiveProject();
    const keepHtml = (p.keep || []).map(x => `<span class="cat-tag keep">✓ ${esc(x)}</span>`).join('');
    const wishHtml = (p.wishes || []).map(x => `<span class="cat-tag" style="color:var(--red);border-color:rgba(232,44,33,0.3);background:var(--red-soft);">★ ${esc(x)}</span>`).join('');
    const photosHtml = (p.photos && p.photos.length)
      ? p.photos.map((ph, i) => `
          <div class="ins-photo-card">
            <img src="${ph.dataUrl}" alt="Фото ${i + 1}" />
            <div class="ins-photo-body">
              <div style="font-weight:700;font-family:var(--mono);font-size:11px;color:var(--ink-muted);">ФОТО ${i + 1}</div>
              <div>${ph.comment ? esc(ph.comment) : '<span style="color:var(--ink-soft);">Без комментария</span>'}</div>
            </div>
          </div>`).join('')
      : `<div style="font-size:12px;color:var(--ink-muted);background:var(--bg);border:1px dashed var(--line-strong);border-radius:12px;padding:12px;">
           К проекту <strong>${esc(p.title)}</strong> пока не прикреплены фото.
           <div style="margin-top:8px;"><a href="#upload" class="pill-btn sm">Загрузить свою кухню + фото</a></div>
         </div>`;
    el.innerHTML = `<div style="background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;"><div style="font-weight:800;font-size:13px;">${esc(p.title)}</div><div class="cat-meta">${p.room.W.toFixed(2)} × ${p.room.L.toFixed(2)} × ${p.room.H.toFixed(2)} м</div>${p.note ? `<div style="font-size:12px;color:var(--ink-muted);">${esc(p.note)}</div>` : ''}${keepHtml ? `<div class="cat-tags">${keepHtml}</div>` : ''}${wishHtml ? `<div class="cat-tags">${wishHtml}</div>` : ''}</div>${photosHtml}`;
  }

  // -------------------- 6. PRICING, HUD & SYNC --------------------
  let lastShownPrice = 0;
  function animatePrice(el, targetVal, suffix = '', prefix = '≈ ') {
    if (!el) return;
    const startVal = lastShownPrice || targetVal;
    if (Math.abs(targetVal - startVal) < 100) {
      el.innerHTML = `${prefix}${CAT.formatRub(targetVal)}${suffix}`;
      return;
    }
    const cls = targetVal < startVal ? 'price-down' : 'price-up';
    el.classList.remove('price-up', 'price-down');
    void el.offsetWidth;
    el.classList.add(cls);
    const t0 = performance.now(), dur = 360;
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 3);
      const cur = Math.round(startVal + (targetVal - startVal) * ease);
      el.innerHTML = `${prefix}${CAT.formatRub(cur)}${suffix}`;
      if (k < 1) requestAnimationFrame(tick);
      else el.classList.remove('price-up', 'price-down');
    };
    requestAnimationFrame(tick);
  }

  function showModeHint(msg) {
    const el = $('#modeHint');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showModeHint._t);
    showModeHint._t = setTimeout(() => el.classList.add('hidden'), 3600);
  }

  function initVisualPolish() {
    // 1. Fade out splash preloader cleanly
    const sp = $('#appSplash');
    if (sp) setTimeout(() => sp.classList.add('done'), 420);

    // 2. Guide bar dismiss memory
    const guide = $('#guideBar');
    if (guide) {
      try { if (localStorage.getItem('fasad_guide_hidden') === '1') guide.classList.add('hidden'); } catch {}
      $('#btnHideGuide')?.addEventListener('click', () => {
        guide.classList.add('hidden');
        try { localStorage.setItem('fasad_guide_hidden', '1'); } catch {}
      });
    }

    // 3. Remove invitation pulse once user discovers Dishwasher or 2D Plan
    $$('.has-pulse').forEach(el => {
      el.addEventListener('click', () => el.classList.add('seen'), { once: true });
    });

    // 4. Scroll progress bar + active nav link highlight
    const prog = $('#scrollProgress');
    const navLinks = $$('.nav-links a[href^="#"]');
    const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (prog) prog.style.width = Math.min(100, (window.scrollY / docH) * 100).toFixed(1) + '%';
        const mid = window.scrollY + 140;
        let curId = '';
        sections.forEach(s => { if (s.offsetTop <= mid) curId = '#' + s.id; });
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === curId));
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 5. Smooth IntersectionObserver scroll reveals
    const revealTargets = $$('.section-head, .journey-shell, .mode-card, .tier-card, .room-card, .apt-canvas-card, .apt-summary, .quiz-card, .rec-card, .cat-card, .open-strip, .price-summary, .upload-card, .step-item, .faq-item, .cta-card, .scan-wrap');
    revealTargets.forEach(el => el.classList.add('reveal'));
    if ('IntersectionObserver' in window) {
      const rio = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            rio.unobserve(en.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
      $$('.reveal').forEach(el => rio.observe(el));
    } else {
      $$('.reveal').forEach(el => el.classList.add('is-in'));
    }
  }

  let postHeroStarted = false;
  let pendingCityId = null;

  function maybeStartPostHeroFlow() {
    if (postHeroStarted) return;
    postHeroStarted = true;
    const authPromptDone = !!safeLoad('fasad_auth_prompt_done_v1', false);
    if (!isSignedIn() && !authPromptDone) {
      flowStep = 'auth';
      setTimeout(() => {
        const r = $('#authGateReason');
        if (r) {
          r.textContent = 'Шаг 1 из 3 · Войдите или зарегистрируйтесь, чтобы ваши фото, 2-эт. дом и отделка были приватными. Можно пропустить пока.';
          r.classList.remove('hidden');
        }
        $('#btnAuthSkip')?.classList.remove('hidden');
        openAuthModal();
      }, 280);
      return;
    }
    if (!state.cityConfirmed && window.RF_CITIES) {
      flowStep = 'city';
      setTimeout(() => openCityModal(), 280);
      return;
    }
    if (!safeLoad('fasad_onboard_v1', '')) {
      flowStep = 'onboard';
      setTimeout(() => openOnboardModal(false), 320);
    }
  }

  function advancePostHeroFlow(from) {
    if (from === 'auth') {
      safeSave('fasad_auth_prompt_done_v1', true);
      if (flowStep !== 'auth') return;
      if (!state.cityConfirmed && window.RF_CITIES) {
        flowStep = 'city';
        setTimeout(() => openCityModal(), 200);
        return;
      }
      if (!safeLoad('fasad_onboard_v1', '')) {
        flowStep = 'onboard';
        setTimeout(() => openOnboardModal(false), 240);
        return;
      }
      flowStep = 'done';
    } else if (from === 'city') {
      if (flowStep !== 'city') return;
      if (!safeLoad('fasad_onboard_v1', '')) {
        flowStep = 'onboard';
        setTimeout(() => openOnboardModal(false), 240);
      } else {
        flowStep = 'done';
      }
    }
  }

  function syncCityLabels() {
    const CT = window.RF_CITIES;
    if (!CT) return;
    const c = CT.getCity(state.region);
    if ($('#navCityName')) $('#navCityName').textContent = c.name;
    if ($('#scratchCityName')) $('#scratchCityName').textContent = c.name;
    if ($('#rtCityName')) $('#rtCityName').textContent = c.name;
    if ($('#rtCityMult')) $('#rtCityMult').textContent = `×${c.mult.toFixed(2)}`;
  }

  function renderCityAvailGrid() {
    const el = $('#cityAvailGrid');
    const CT = window.RF_CITIES;
    const RT = window.RETAILERS;
    if (!el || !CT || !RT) return;
    const c = CT.getCity(state.region);
    el.innerHTML = RT.STORES.map(st => {
      const av = CT.getStoreAvailability(c.id, st.id);
      if (av.hasStore) {
        return `<div class="ca-card is-ok">
          <div class="ca-head"><i style="background:${st.color}"></i><strong>${esc(st.name)}</strong><span class="ca-badge ok">✓ Есть магазин</span></div>
          <div class="ca-sub">${av.address ? esc(av.address) : `г. ${esc(c.name)}`}</div>
          <a class="ca-act" href="${st.catalogUrl}" target="_blank" rel="noopener noreferrer">Открыть наличие ↗</a>
        </div>`;
      }
      const nearRows = av.nearest.map(n =>
        `<button type="button" class="ca-near-btn" data-jump-city="${n.id}">${esc(n.name)} <span>~${n.distKm} км</span></button>`
      ).join('');
      return `<div class="ca-card is-miss">
        <div class="ca-head"><i style="background:${st.color}"></i><strong>${esc(st.name)}</strong><span class="ca-badge miss">Нет розницы</span></div>
        <div class="ca-sub">В г. ${esc(c.name)} магазина нет — онлайн-доставка или ближайшие:</div>
        <div class="ca-actions-row">
          <button type="button" class="ca-toggle-near" data-toggle-near="${st.id}">Показать ближайшие ▾</button>
          <a class="ca-act" href="${st.catalogUrl}" target="_blank" rel="noopener noreferrer">Онлайн ↗</a>
        </div>
        <div class="ca-near-list hidden" data-near-box="${st.id}">${nearRows}</div>
      </div>`;
    }).join('');
    el.querySelectorAll('[data-toggle-near]').forEach(btn => btn.addEventListener('click', () => {
      const box = el.querySelector(`[data-near-box="${btn.dataset.toggleNear}"]`);
      if (!box) return;
      const open = box.classList.toggle('hidden');
      btn.textContent = open ? 'Показать ближайшие ▾' : 'Скрыть ближайшие ▴';
    }));
    el.querySelectorAll('[data-jump-city]').forEach(btn => btn.addEventListener('click', () => {
      setCity(btn.dataset.jumpCity, true);
    }));
  }

  function renderCityModalPreview(cityId) {
    const box = $('#cityPreviewBox');
    const CT = window.RF_CITIES, RT = window.RETAILERS;
    if (!box || !CT || !RT) return;
    const c = CT.getCity(cityId);
    const lines = RT.STORES.map(st => {
      const av = CT.getStoreAvailability(c.id, st.id);
      if (av.hasStore) return `<div class="cp-line ok"><i style="background:${st.color}"></i><strong>${esc(st.name)}:</strong> есть в г. ${esc(c.name)}${av.address ? ` (${esc(av.address)})` : ''}</div>`;
      const top = av.nearest[0];
      return `<div class="cp-line miss"><i style="background:${st.color}"></i><strong>${esc(st.name)}:</strong> нет · ближайший: ${top ? `<strong>${esc(top.name)}</strong> (~${top.distKm} км)` : 'онлайн'}</div>`;
    }).join('');
    box.innerHTML = `<div class="cp-title">Наличие для г. ${esc(c.name)} (${esc(c.region)} · ×${c.mult.toFixed(2)})</div>${lines}`;
    if ($('#btnConfirmCity')) $('#btnConfirmCity').textContent = `Выбрать ${c.name}`;
  }

  function renderCityModalList(query = '') {
    const listEl = $('#cityList');
    const CT = window.RF_CITIES;
    if (!listEl || !CT) return;
    const matches = CT.search(query);
    if (!matches.length) {
      listEl.innerHTML = `<div class="city-empty">Город не найден — попробуйте областной центр или нажмите «Ближайшие».</div>`;
      return;
    }
    listEl.innerHTML = matches.map(c => {
      const dots = [
        CT.STORE_CITIES.lemana.has(c.id) ? `<i class="cd lp" title="Лемана ПРО"></i>` : `<i class="cd off"></i>`,
        CT.STORE_CITIES.stroylandiya.has(c.id) ? `<i class="cd sl" title="Стройландия"></i>` : `<i class="cd off"></i>`,
        CT.STORE_CITIES.idd.has(c.id) ? `<i class="cd id" title="Идеи для дома"></i>` : `<i class="cd off"></i>`
      ].join('');
      return `<button type="button" class="city-item ${c.id === pendingCityId ? 'active' : ''}" data-pick-city="${c.id}">
        <span class="ci-name">${esc(c.name)} <small>${esc(c.region)}</small></span>
        <span class="ci-dots">${dots}</span>
      </button>`;
    }).join('');
    listEl.querySelectorAll('[data-pick-city]').forEach(btn => btn.addEventListener('click', () => {
      pendingCityId = btn.dataset.pickCity;
      listEl.querySelectorAll('.city-item').forEach(b => b.classList.toggle('active', b === btn));
      renderCityModalPreview(pendingCityId);
    }));
  }

  function openCityModal() {
    const modal = $('#cityModal');
    const CT = window.RF_CITIES;
    if (!modal || !CT) return;
    pendingCityId = state.region;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    const inp = $('#citySearchInput');
    if (inp) {
      inp.value = '';
      // Avoid popping virtual keyboard over the city list on phones!
      if (window.innerWidth > 780) setTimeout(() => inp.focus(), 60);
    }
    const listWrap = $('#cityList');
    if (listWrap) listWrap.scrollTop = 0;
    const qEl = $('#cityQuickChips');
    if (qEl) {
      qEl.innerHTML = CT.QUICK_IDS.map(id => {
        const c = CT.getCity(id);
        return `<button type="button" class="chip-btn ${c.id === pendingCityId ? 'active wish' : ''}" data-qcity="${c.id}">${esc(c.name)}</button>`;
      }).join('');
      qEl.querySelectorAll('[data-qcity]').forEach(btn => btn.addEventListener('click', () => {
        pendingCityId = btn.dataset.qcity;
        qEl.querySelectorAll('[data-qcity]').forEach(b => { b.classList.toggle('active', b === btn); b.classList.toggle('wish', b === btn); });
        renderCityModalList($('#citySearchInput')?.value || '');
        renderCityModalPreview(pendingCityId);
      }));
    }
    renderCityModalList('');
    renderCityModalPreview(pendingCityId);
  }

  function closeCityModal() {
    const modal = $('#cityModal');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    advancePostHeroFlow('city');
  }

  function setCity(cityId, showToast = false) {
    const CT = window.RF_CITIES;
    if (!CT) return;
    const c = CT.getCity(cityId);
    state.region = c.id;
    state.cityConfirmed = true;
    safeSave('fasad_city_v1', { id: c.id, confirmed: true });
    saveRetailPrefs();
    syncCityLabels();
    renderCityAvailGrid();
    renderCatalog();
    renderSelectedKitBar();
    renderInlineAvails();
    renderSkuShowcase();
    renderHousePriceBreakdown();
    syncWizardBar();
    renderEstimate();
    renderBudgetBar();
    if ($('#kitModal') && !$('#kitModal').classList.contains('hidden')) renderKitModal();
    if (window.FASAD_SUPABASE && window.FASAD_SUPABASE.getUser()) {
      window.FASAD_SUPABASE.upsertProfile({ display_name: (window.FASAD_PROFILE && (window.FASAD_PROFILE.load() || {}).name) || '', city_id: c.id, onboarding_done: true });
    }
    if (showToast) toast(`Выбран город: ${c.name} (коэф. ×${c.mult.toFixed(2)})`);
  }

  function formatIaChip(lk) {
    const cls = lk.statusKind === 'ok' ? '' : (lk.statusKind === 'limited' ? 'limited' : 'remote');
    const skuPart = lk.sku ? ` <span class="ia-sku-tag">${lk.storeId === 'idd' ? 'Код ' : 'Арт. '}${esc(lk.sku)}</span>` : '';
    const title = lk.storeId === 'idd'
      ? (lk.sku ? `Открыть карточку idd35.ru: ${lk.skuTitle || lk.sku}` : `Открыть раздел на idd35.ru`)
      : lk.skuTitle
        ? `${lk.name} · поиск «${lk.skuTitle}» (прямая ссылка на артикул в блоке ниже: ${lk.sku})`
        : lk.coverage === 'limited'
          ? `${lk.name}: в осн. сантехника, свет и отделка — проверьте наличие по поиску`
          : lk.hasStore
            ? `Есть магазин ${lk.name}${lk.address ? ' (' + lk.address + ')' : ''} — открыть наличие`
            : `Нет розницы ${lk.name} (ближайший: ${lk.nearest ? lk.nearest.name + ' ~' + lk.nearest.distKm + ' км' : 'онлайн'})`;
    return `<a class="ia-chip ${cls}" href="${lk.url}" target="_blank" rel="noopener noreferrer" title="${esc(title)}"><i style="background:${lk.color}"></i>${esc(lk.short)}${skuPart} <small>${esc(lk.statusText)}</small> ↗</a>`;
  }

  function renderInlineAvail(elId, catKey) {
    const el = $('#' + elId);
    const RT = window.RETAILERS;
    if (!el || !RT) return;
    if (catKey === 'dishwasher' && state.cfg.dishwasher === 'none') {
      el.innerHTML = `<div class="ia-head"><span class="ia-title">Посудомойка не выбрана</span><span class="ia-price">от 26 000 ₽</span></div>`;
      return;
    }
    const card = RT.buildItemCard(catKey, state.cfg, state.roomType, CAT, state.region, state.retailer, getActiveRoom());
    if (!card) return;
    const sw2 = card.swatch2 ? `<span class="ia-sw" style="background:${card.swatch2}"></span>` : '';
    el.innerHTML = `
      <div class="ia-head">
        <span class="ia-title"><span class="ia-sw" style="background:${card.swatch}"></span>${sw2}<span>${esc(card.title)}${card.colorName && !card.title.toLowerCase().includes(card.colorName.toLowerCase()) ? ' · ' + esc(card.colorName) : ''}</span></span>
        <span class="ia-price">≈ ${CAT.formatRub(card.price)}</span>
      </div>
      <div class="ia-links">${card.links.map(formatIaChip).join('')}</div>`;
  }

  function renderInlineAvails() {
    renderInlineAvail('availDwBox', 'dishwasher');
    renderInlineAvail('availSinkBox', 'sink');
    renderInlineAvail('availFacadeBox', 'kitchen');
    renderInlineAvail('availCounterBox', 'counter');
    renderInlineAvail('availSofaBox', 'sofa');
    renderInlineAvail('availLampBox', 'lamp');
  }

  function updateStockFreshLabel() {
    const RT = window.RETAILERS;
    const el = $('#stockFreshLbl');
    if (!el || !RT) return;
    const dt = RT.getStockMeta().updatedAt || '30.12.2026';
    const cnt = window.RF_CITIES ? window.RF_CITIES.LIST.length : 160;
    el.innerHTML = `База цен и категорий: <strong>${esc(dt)}</strong> · ${cnt} городов РФ · проверка наличия по прямым ссылкам`;
  }

  function refreshStockNow() {
    const RT = window.RETAILERS;
    if (!RT) return;
    const btn = $('#btnRefreshStock');
    if (btn) btn.textContent = '⟳ Проверяем...';
    Promise.all([
      RT.loadOverrides('public/prices.json'),
      RT.loadCatalogStock('public/catalog_stock.json')
    ]).then(() => {
      updateStockFreshLabel();
      renderEstimate();
      renderBudgetBar();
      renderInlineAvails();
      renderSelectedKitBar();
      if ($('#kitModal') && !$('#kitModal').classList.contains('hidden')) renderKitModal();
      if (btn) btn.textContent = '⟳ Проверить базу цен';
      toast(`База цен обновлена (${RT.getStockMeta().updatedAt})`);
    });
  }

  function renderSelectedKitBar() {
    const el = $('#selectedKitBar');
    const RT = window.RETAILERS;
    const CT = window.RF_CITIES;
    if (!el || !RT) return;
    const c = CT ? CT.getCity(state.region) : { name: 'Вологда', id: 'vologda' };
    const r = getActiveRoom();
    const keys = state.roomType === 'bathroom'
      ? ['sink', 'backsplash', 'floor', 'lamp']
      : state.roomType === 'kitchen'
        ? ['kitchen', 'sink', 'sofa', 'lamp']
        : ['sofa', 'lamp', 'floor', 'wallpaper'];
    const cards = keys.map(k => RT.buildItemCard(k, state.cfg, state.roomType, CAT, state.region, state.retailer, r)).filter(Boolean);
    const meta = RT.getStockMeta();
    const stObj = CAT.STYLES.find(s => s.id === state.styleId);
    const heading = state.roomType === 'kitchen' ? `Ваш комплект кухни · ${stObj ? stObj.name : 'Своя сборка'}` : `Выбранные позиции (${getActiveRoomObj().name})`;
    el.innerHTML = `
      <div class="kit-bar-head">
        <div class="kit-bar-title">
          <h3>${esc(heading)}</h3>
          <div class="kit-bar-meta">
            <span>📍 Город: <strong>${esc(c.name)}</strong></span>
            <span class="kit-fresh-badge">База: ${esc(meta.updatedAt)}</span>
            <span>При смене цвета, модели или города ссылки и цены обновляются автоматически</span>
          </div>
        </div>
        <div class="kit-bar-actions">
          <button type="button" class="chip-btn" id="btnKitChangeCity">📍 Сменить город</button>
          <button type="button" class="chip-btn" id="btnKitRefresh">⟳ Обновить</button>
          <button type="button" class="pill-btn sm" id="btnOpenKitModal">📋 Наличие и запись на подбор →</button>
        </div>
      </div>
      <div class="kit-grid">
        ${cards.map(card => `
          <div class="kit-card">
            <div class="kit-card-top">
              <span class="kit-cat">${card.icon} ${esc(card.label)}</span>
              <span class="kit-sw-pair">${card.swatch2 ? `<span class="kit-sw" style="background:${card.swatch2}"></span>` : ''}<span class="kit-sw" style="background:${card.swatch}"></span></span>
            </div>
            <div class="kit-name">${esc(card.title)}</div>
            <div class="kit-det">${esc(card.detail)}</div>
            <div class="kit-price">≈ ${CAT.formatRub(card.price)}${card.range ? `<small>рынок: ${esc(card.range)}</small>` : ''}</div>
            <div class="kit-store-row">${card.links.map(formatIaChip).join('')}</div>
          </div>`).join('')}
      </div>`;
    $('#btnKitChangeCity')?.addEventListener('click', openCityModal);
    $('#btnKitRefresh')?.addEventListener('click', refreshStockNow);
    $('#btnOpenKitModal')?.addEventListener('click', openKitModal);
  }

  function renderKitModal() {
    const RT = window.RETAILERS;
    const CT = window.RF_CITIES;
    const listEl = $('#kitModalList');
    if (!RT || !listEl) return;
    const c = CT ? CT.getCity(state.region) : { name: 'Вологда', region: 'Вологодская обл.' };
    const r = getActiveRoom();
    const kit = RT.buildFullKit(state.cfg, state.roomType, CAT, state.region, state.retailer, r);
    const estRaw = CAT.computeEstimate(state.cfg, r, getEstOpts());
    const mult = RT.getMultiplier(state.retailer, state.region);
    const total = Math.round((estRaw.total * mult) / 1000) * 1000;
    const stObj = CAT.STYLES.find(s => s.id === state.styleId);
    if ($('#kitModalSub')) {
      $('#kitModalSub').textContent = `${getActiveProject().title} · ${stObj ? stObj.name : 'Своя сборка'} · г. ${c.name} · ориентир ≈ ${CAT.formatRub(total)} (база ${RT.getStockMeta().updatedAt})`;
    }
    listEl.innerHTML = kit.map(it => `
      <div class="km-row">
        <div class="km-left">
          <div class="km-title">${it.icon} ${esc(it.label)}: ${esc(it.title)} <span class="kit-sw-pair">${it.swatch2 ? `<span class="kit-sw" style="background:${it.swatch2}"></span>` : ''}<span class="kit-sw" style="background:${it.swatch}"></span></span></div>
          <div class="km-sub">${esc(it.detail)}${it.range ? ` · диапазон РФ: ${esc(it.range)}` : ''}</div>
          <div class="ia-links" style="margin-top:3px;">${it.links.map(formatIaChip).join('')}</div>
        </div>
        <div class="km-right">≈ ${CAT.formatRub(it.price)}<small>поиск с цветом</small></div>
      </div>`).join('');
  }

  function openKitModal() {
    const modal = $('#kitModal');
    if (!modal) return;
    renderKitModal();
    const saved = safeLoad('fasad_bookings_v1', []);
    if ($('#kitSavedNote')) {
      $('#kitSavedNote').textContent = saved.length ? `Сохранено заявок: ${saved.length} (посл.: ${saved[saved.length - 1].date})` : '';
    }
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeKitModal() {
    const modal = $('#kitModal');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function getRetailMult() {
    return window.RETAILERS ? window.RETAILERS.getMultiplier(state.retailer, state.region) : 1;
  }
  function saveRetailPrefs() {
    safeSave('fasad_retailer_prefs_v1', { store: state.retailer, region: state.region });
  }
  function initRetailers() {
    const RT = window.RETAILERS;
    if (!RT) return;
    const pillsEl = $('#retailerPills');
    const renderPills = () => {
      if (!pillsEl) return;
      const items = [{ id: 'all', name: 'Все 3 сети', color: '#111113' }, ...RT.STORES];
      pillsEl.innerHTML = items.map(s => `
        <button type="button" class="rt-pill ${state.retailer === s.id ? 'active' : ''}" data-rt="${s.id}">
          <span class="rt-dot" style="background:${s.color}"></span>${esc(s.name)}
        </button>`).join('');
      pillsEl.querySelectorAll('[data-rt]').forEach(btn => btn.addEventListener('click', () => {
        state.retailer = btn.dataset.rt;
        saveRetailPrefs();
        renderPills();
        renderEstimate();
        renderBudgetBar();
        const stObj = RT.getStore(state.retailer);
        toast(stObj ? `Каталог: ${stObj.name} (коэф. ×${stObj.priceMult.toFixed(2)})` : 'Сравнение всех 3 сетей');
      }));
    };
    renderPills();
    syncCityLabels();
    renderCityAvailGrid();

    $('#btnNavCity')?.addEventListener('click', openCityModal);
    $('#btnOpenCity')?.addEventListener('click', openCityModal);
    $('#citySearchInput')?.addEventListener('input', e => renderCityModalList(e.target.value));
    $('#btnConfirmCity')?.addEventListener('click', () => {
      setCity(pendingCityId || state.region, true);
      closeCityModal();
    });
    $$('[data-city-close]').forEach(el => el.addEventListener('click', () => {
      if (!state.cityConfirmed) { state.cityConfirmed = true; safeSave('fasad_city_v1', { id: state.region, confirmed: true }); }
      closeCityModal();
    }));

    $('#btnExportShopCSV')?.addEventListener('click', () => {
      const r = getActiveRoom();
      const est = CAT.computeEstimate(state.cfg, r, getEstOpts());
      RT.exportShoppingCSV(est.lines, est.total, state.retailer, state.region, getActiveProject().title, state.cfg, state.roomType, CAT);
      toast('Список закупки .CSV со ссылками скачан!');
    });
    $('#btnRefreshStock')?.addEventListener('click', refreshStockNow);

    // Kit modal & booking persistence
    $$('[data-kit-close]').forEach(el => el.addEventListener('click', closeKitModal));
    $('#btnKitCSV')?.addEventListener('click', () => {
      const r = getActiveRoom();
      const est = CAT.computeEstimate(state.cfg, r, getEstOpts());
      RT.exportShoppingCSV(est.lines, est.total, state.retailer, state.region, getActiveProject().title, state.cfg, state.roomType, CAT);
      toast('Список закупки .CSV со ссылками скачан!');
    });
    const getCurrentKitText = () => {
      const r = getActiveRoom();
      const kit = RT.buildFullKit(state.cfg, state.roomType, CAT, state.region, state.retailer, r);
      const estRaw = CAT.computeEstimate(state.cfg, r, getEstOpts());
      const total = Math.round((estRaw.total * getRetailMult()) / 1000) * 1000;
      const c = window.RF_CITIES ? window.RF_CITIES.getCity(state.region) : { name: 'Вологда' };
      const stObj = CAT.STYLES.find(s => s.id === state.styleId);
      return RT.buildKitText({
        projectName: getActiveProject().title,
        cityName: c.name,
        styleName: stObj ? stObj.name : 'Своя сборка',
        totalRub: total,
        kit,
        note: ($('#kitBookNote')?.value || '').trim(),
        contact: [($('#kitBookName')?.value || '').trim(), ($('#kitBookContact')?.value || '').trim()].filter(Boolean).join(' · ')
      });
    };
    $('#btnCopyKitText')?.addEventListener('click', () => {
      const txt = getCurrentKitText();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => toast('Подборка со ссылками скопирована!')).catch(() => toast('Не удалось скопировать — скачайте .CSV'));
      } else {
        toast('Буфер обмена недоступен — нажмите «Скачать .CSV»');
      }
    });
    $('#btnSaveKitBooking')?.addEventListener('click', () => {
      const arr = safeLoad('fasad_bookings_v1', []);
      const c = window.RF_CITIES ? window.RF_CITIES.getCity(state.region) : { name: 'Вологда' };
      const now = new Date().toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      const bkEntry = {
        id: 'bk_' + Date.now(),
        date: now,
        city: c.name,
        name: ($('#kitBookName')?.value || '').trim(),
        contact: ($('#kitBookContact')?.value || '').trim(),
        note: ($('#kitBookNote')?.value || '').trim(),
        styleId: state.styleId,
        cfg: clone(state.cfg),
        text: getCurrentKitText()
      };
      arr.push(bkEntry);
      safeSave('fasad_bookings_v1', arr.slice(-15));
      if (window.FASAD_SUPABASE && window.FASAD_SUPABASE.getUser()) {
        window.FASAD_SUPABASE.saveBooking(bkEntry).then(res => {
          if (res && res.error) toast('Локально сохранено, но облако вернуло ошибку');
          else if ($('#kitSavedNote')) $('#kitSavedNote').textContent = `✓ Сохранено в облаке Supabase (${now})`;
        });
      }
      if ($('#kitSavedNote')) $('#kitSavedNote').textContent = `✓ Заявка сохранена (${now})`;
      toast(`Заявка для г. ${c.name} сохранена!`);
    });

    Promise.all([
      RT.loadOverrides('public/prices.json'),
      RT.loadCatalogStock('public/catalog_stock.json')
    ]).then(([pUp, sUp]) => {
      updateStockFreshLabel();
      if (pUp || sUp) {
        renderEstimate();
        renderBudgetBar();
        renderInlineAvails();
        renderSelectedKitBar();
      }
    });
    updateStockFreshLabel();
    renderInlineAvails();
    renderSelectedKitBar();
  }

  function renderEstimate() {
    const r = getActiveRoom();
    const estRaw = CAT.computeEstimate(state.cfg, r, getEstOpts());
    const RT = window.RETAILERS;
    const CT = window.RF_CITIES;
    const mult = getRetailMult();
    const activeStores = RT ? (state.retailer === 'all' ? RT.STORES : RT.STORES.filter(s => s.id === state.retailer)) : [];
    const total = Math.round((estRaw.total * mult) / 1000) * 1000;

    $('#priceList').innerHTML = estRaw.lines.map(row => {
      const adj = row.price < 0 ? -Math.round((-row.price * mult) / 100) * 100 : Math.round((row.price * mult) / 100) * 100;
      let linksHtml = '';
      if (RT && row.price > 0 && activeStores.length) {
        const qs = RT.buildQueries(row.key, state.cfg, state.roomType, CAT);
        if (qs.length) {
          linksHtml = `<div class="p-links">` + qs.map(qObj => `
            <span class="p-link-group">
              ${qs.length > 1 ? `<span class="p-link-lbl">${esc(qObj.label)}:</span>` : ''}
              ${activeStores.map(st => {
                const av = CT ? CT.getStoreAvailability(state.region, st.id) : { hasStore: true, nearest: [] };
                const cov = RT.getCategoryCoverage ? RT.getCategoryCoverage(st.id, qObj.cat) : 'core';
                const tag = cov === 'limited'
                  ? (av.hasStore ? 'под заказ' : 'осн. отд.')
                  : av.hasStore ? '✓' : (av.nearest[0] ? `~${av.nearest[0].distKm} км` : 'онлайн');
                const cls = (cov === 'limited' || !av.hasStore) ? 'is-remote' : '';
                const title = cov === 'limited'
                  ? `${st.name}: в осн. сантехника, свет и отделка — проверьте наличие «${qObj.query}»`
                  : av.hasStore
                    ? `В наличии в г. ${av.city.name} — проверить «${qObj.query}»`
                    : `В г. ${av.city.name} нет розницы (ближайший: ${av.nearest[0] ? av.nearest[0].name + ', ~' + av.nearest[0].distKm + ' км' : 'онлайн'})`;
                const SC = window.SKU_CATALOG;
                const iddSku = (st.id === 'idd' && SC) ? SC.getBestSkuByStore(qObj.cat, 'idd', state.cfg, state.roomType) : null;
                const href = st.id === 'idd'
                  ? (iddSku ? iddSku.url : RT.getCategoryUrl('idd', qObj.cat, ''))
                  : st.searchUrl(qObj.query);
                return `<a class="p-link-chip ${cls}" href="${href}" target="_blank" rel="noopener noreferrer" title="${esc(title)}"><i style="background:${st.color}"></i>${esc(st.short)} <small>${esc(tag)}</small> ↗</a>`;
              }).join('')}
            </span>`).join('') + `</div>`;
        }
      }
      return `
      <div class="price-row ${row.highlight ? 'highlight' : ''}">
        <div><div class="p-name">${esc(row.name)}</div><div class="p-desc">${esc(row.desc)}</div>${linksHtml}</div>
        <div class="p-val">≈ ${CAT.formatRub(adj)}</div>
      </div>`;
    }).join('');
    animatePrice($('#priceTotal'), total, '', '≈ ');
    animatePrice($('#insPriceMini'), total, '<small>ориентир под ключ</small>', '≈ ');
    lastShownPrice = total;
    const stName = (CAT.STYLES.find(s => s.id === state.styleId) || {}).name || 'Своя сборка';
    $('#priceSummaryStyle').textContent = stName;
    $('#priceSwatches').innerHTML = [
      state.cfg.upperHex, state.cfg.lowerHex,
      (CAT.COUNTERS[state.cfg.counter] || {}).swatch || '#fff',
      state.cfg.sofaHex,
      (CAT.PENDANTS[state.cfg.pendant] || {}).swatch || '#111'
    ].map(h => `<span class="rail-sw" style="width:24px;height:24px;background:${h}"></span>`).join('');

    const cmpEl = $('#storeCompareBox');
    if (cmpEl && RT) {
      const reg = RT.getRegion(state.region);
      cmpEl.innerHTML = `<div class="sc-head">СРАВНЕНИЕ ПО СЕТЯМ (${esc(reg.name)})</div>` +
        RT.STORES.map(st => {
          const stTotal = Math.round((estRaw.total * st.priceMult * reg.mult) / 1000) * 1000;
          const isAct = state.retailer === st.id;
          const av = CT ? CT.getStoreAvailability(state.region, st.id) : { hasStore: true, nearest: [] };
          const sub = av.hasStore ? '✓ в городе' : (av.nearest[0] ? `бл.: ${av.nearest[0].name} ~${av.nearest[0].distKm} км` : 'онлайн');
          return `<a class="sc-row ${isAct ? 'active' : ''}" href="${st.catalogUrl}" target="_blank" rel="noopener noreferrer" title="Открыть каталог ${esc(st.name)}">
            <span><i style="background:${st.color}"></i>${esc(st.name)} <em class="sc-city ${av.hasStore ? 'ok' : ''}">${esc(sub)}</em></span>
            <strong>≈ ${CAT.formatRub(stTotal)} ↗</strong>
          </a>`;
        }).join('');
    }

    const noteEl = $('#priceBudgetNote');
    if (noteEl) {
      if (state.budget.max > 0) {
        const diff = state.budget.max - total;
        noteEl.className = 'price-budget-note ' + (diff >= 0 ? 'ok' : 'over');
        noteEl.textContent = diff >= 0 ? `✓ В рамках бюджета ${CAT.formatRub(state.budget.max)} (остаток ${CAT.formatRub(diff)})` : `⚠ Превышает бюджет на ${CAT.formatRub(-diff)}`;
      } else noteEl.textContent = '';
    }
  }

  function syncHUD() {
    const p = getActiveProject(), r = getActiveRoom();
    const stObj = CAT.STYLES.find(s => s.id === state.styleId);
    const rObj = getActiveRoomObj();
    const area = (r.W * r.L).toFixed(1);
    const dwName = (CAT.DISHWASHERS[state.cfg.dishwasher] || CAT.DISHWASHERS.none).name;
    const sfName = (CAT.SOFA_MODELS[state.cfg.sofaModel] || CAT.SOFA_MODELS.straight).name;
    const isK = state.roomType === 'kitchen';
    $('#navProjectMeta').textContent = `${area} м² · ${isK ? p.title : rObj.name}`;
    $('#hudPill').textContent = isK ? (p.builtIn ? (stObj ? stObj.group : 'Микс') : 'Своя кухня') : `${rObj.icon} ${rObj.name}`;
    $('#hudName').textContent = stObj ? stObj.name : 'Своя сборка';
    $('#hudSub').textContent = isK
      ? `${r.W.toFixed(2)}×${r.L.toFixed(2)} м · ${sfName} · ${state.cfg.dishwasher === 'none' ? 'Без ПММ' : 'ПММ: ' + dwName.replace('Встроенная ', '')}`
      : `${r.W.toFixed(2)}×${r.L.toFixed(2)} м · ${getActiveTierObj().name} · ${getActiveModeObj().name}`;
    $('#scanStyleName').textContent = stObj ? stObj.name : 'Ваш дизайн';
    $('#studioBalconyBar')?.classList.toggle('hidden', state.roomType !== 'balcony');
    const nk = $('#nonKitchenNotice');
    if (nk) {
      nk.classList.toggle('hidden', isK);
      if ($('#nonKitchenRoomLbl')) $('#nonKitchenRoomLbl').textContent = rObj.name;
    }
  }

  function syncToolbar() {
    $$('[data-cam]').forEach(b => b.classList.toggle('active', b.dataset.cam === state.activeCam));
    $$('.mode-btn[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === state.mode));
    const lm = CAT.LIGHT_MODES.find(x => x.id === state.lighting) || CAT.LIGHT_MODES[0];
    $('#btnLight').textContent = lm.name;
    $('#btnWalls').textContent = state.wallMode === 'auto' ? 'Авто-срез' : (state.wallMode === 'open' ? 'Открыта' : 'Внутри');
    $('#btnDecor').classList.toggle('active', state.decor);
    $('#btnPins').classList.toggle('active', state.pins);
    $('#btnDims').classList.toggle('active', state.dims);
  }

  function syncAll(isCustom = false) {
    const p = getActiveProject(), r = getActiveRoom();
    renderBudgetBar();
    renderRail();
    renderStylesTab();
    renderCabinetsTab();
    renderColorsTab();
    renderFurnitureTab();
    renderPlanTab();
    renderPhotosTab();
    renderInlineAvails();
    renderSelectedKitBar();
    renderSkuShowcase();
    syncWizardBar();
    renderEstimate();
    if ($('#kitModal') && !$('#kitModal').classList.contains('hidden')) renderKitModal();
    renderSelBar();
    renderOpenStrip();
    syncHUD();
    syncToolbar();
    if (engine) {
      engine.setMode(state.mode);
      engine.setScene(state.cfg, {
        lighting: state.lighting, wallMode: state.wallMode, decor: state.decor,
        pins: state.pins, dims: state.dims, oldMode: false,
        room: r, roomType: state.roomType, layout: state.layout, keepFlags: getKeepFlags(p),
        openState: state.openState, selectedItem: state.selectedItem
      });
    }
    renderAdvisor();
    if (apt3d && aptPlan) apt3d.update(aptPlan.exportState(), state.cfg);
    if (!isCustom || beforeRendered) refreshScanImages(false);
  }

  // -------------------- 7. UPLOAD FORM --------------------
  function renderChipSelector(containerId, list, selectedArr, isWish = false) {
    const el = $('#' + containerId); if (!el) return;
    el.innerHTML = list.map(lbl => `<button type="button" class="chip-btn ${isWish ? 'wish' : ''} ${selectedArr.includes(lbl) ? 'active' : ''}" data-chip="${esc(lbl)}">${esc(lbl)}</button>`).join('');
    el.querySelectorAll('.chip-btn').forEach(btn => btn.addEventListener('click', () => {
      const v = btn.dataset.chip, i = selectedArr.indexOf(v);
      if (i >= 0) selectedArr.splice(i, 1); else selectedArr.push(v);
      btn.classList.toggle('active');
    }));
  }

  function renderDraftPhotos() {
    const list = $('#uploadPhotoList'), cEl = $('#uploadPhotoCount');
    if (cEl) cEl.textContent = `${state.draft.photos.length} фото`;
    if (!list) return;
    if (!state.draft.photos.length) { list.innerHTML = `<div style="font-size:12px;color:var(--ink-soft);text-align:center;padding:8px 0;">Пока фото не добавлены.</div>`; return; }
    list.innerHTML = state.draft.photos.map((ph, i) => `
      <div class="photo-item">
        <div class="photo-thumb-wrap"><img src="${ph.dataUrl}" alt="Фото ${i + 1}" /><button type="button" class="photo-del" data-del-photo="${esc(ph.id)}">✕</button></div>
        <div class="photo-meta">
          <textarea class="photo-comment" data-cmt-photo="${esc(ph.id)}" placeholder="Комментарий к фото...">${esc(ph.comment)}</textarea>
          <div class="chip-row">${CAT.PHOTO_TAGS.map(t => `<button type="button" class="chip-btn ${(ph.tags||[]).includes(t) ? 'active' : ''}" data-ptag="${esc(t)}" data-pid="${esc(ph.id)}">${esc(t)}</button>`).join('')}</div>
        </div>
      </div>`).join('');
    list.querySelectorAll('[data-del-photo]').forEach(b => b.addEventListener('click', () => { state.draft.photos = state.draft.photos.filter(x => x.id !== b.dataset.delPhoto); renderDraftPhotos(); }));
    list.querySelectorAll('[data-cmt-photo]').forEach(ta => ta.addEventListener('input', () => { const ph = state.draft.photos.find(x => x.id === ta.dataset.cmtPhoto); if (ph) ph.comment = ta.value; }));
    list.querySelectorAll('[data-ptag]').forEach(b => b.addEventListener('click', () => {
      const ph = state.draft.photos.find(x => x.id === b.dataset.pid); if (!ph) return;
      ph.tags = ph.tags || []; const idx = ph.tags.indexOf(b.dataset.ptag);
      if (idx >= 0) ph.tags.splice(idx, 1); else ph.tags.push(b.dataset.ptag); b.classList.toggle('active');
    }));
  }

  async function handlePhotoFiles(files) {
    if (!requireAuthFor('🔒 Чтобы загрузить личные фото, сначала войдите или зарегистрируйтесь — снимки увидите только вы.')) return;
    const arr = Array.from(files || []).filter(f => f.type.startsWith('image/')).slice(0, 10);
    if (!arr.length) return;
    for (const f of arr) {
      try { state.draft.photos.push({ id: 'ph_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), dataUrl: await compressImage(f, 760, 0.72), comment: '', tags: [] }); } catch {}
    }
    renderDraftPhotos(); toast(`Добавлено фото: ${arr.length}`);
  }

  function initUploadForm() {
    if ($('#upStyle')) $('#upStyle').innerHTML = CAT.STYLES.map(s => `<option value="${s.id}">${s.name} (${s.group})</option>`).join('');
    renderChipSelector('upKeepChips', CAT.KEEP_OPTIONS, state.draft.keep);
    renderChipSelector('upChangeChips', CAT.CHANGE_OPTIONS, state.draft.change);
    renderChipSelector('upWishChips', CAT.WISH_OPTIONS, state.draft.wishes, true);
    renderDraftPhotos();
    const inp = $('#photoInput'), dz = $('#dropzone');
    if (inp) {
      inp.addEventListener('click', e => {
        if (!isSignedIn()) {
          e.preventDefault();
          requireAuthFor('🔒 Для загрузки фото войдите или зарегистрируйтесь — ваши фото и планировку увидите только вы.');
        }
      });
      inp.addEventListener('change', e => { handlePhotoFiles(e.target.files); inp.value = ''; });
    }
    if (dz) {
      ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('drag'); }));
      ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('drag'); }));
      dz.addEventListener('drop', e => handlePhotoFiles(e.dataTransfer.files));
    }
    $('#btnResetUploadForm').addEventListener('click', () => {
      $('#upTitle').value = ''; $('#upNote').value = ''; state.draft.photos = []; renderDraftPhotos();
    });
    $('#btnCreateProject').addEventListener('click', () => {
      requireAuthFor('🔒 Войдите или зарегистрируйтесь, чтобы создать и сохранить личный проект с фото.', async () => {
        const title = ($('#upTitle').value || '').trim() || `Моя кухня #${state.userProjects.length + 2}`;
        const W = Math.max(2.2, Math.min(5.0, parseFloat($('#upW').value) || 3.0));
        const L = Math.max(2.8, Math.min(5.5, parseFloat($('#upL').value) || 3.8));
        const H = Math.max(2.3, Math.min(3.4, parseFloat($('#upH').value) || 2.6));
        const stObj = CAT.STYLES.find(s => s.id === ($('#upStyle').value || 'scandi_bw')) || CAT.STYLES[0];
        const newProj = {
          id: 'user_' + Date.now(), builtIn: false, kind: 'room', title, room: { W, L, H },
          styleId: stObj.id, savedCfg: { ...state.cfg, ...stObj }, savedLayout: CAT.cloneDefaultLayout(),
          keep: [...state.draft.keep], change: [...state.draft.change], wishes: [...state.draft.wishes],
          note: ($('#upNote').value || '').trim(), photos: clone(state.draft.photos),
          createdAt: new Date().toISOString().slice(0, 10)
        };
        state.userProjects.push(newProj); savePrivateProjects();
        const SB = window.FASAD_SUPABASE;
        if (SB && SB.getUser() && SB.saveUserProject) {
          SB.saveUserProject({
            id: newProj.id, title: newProj.title, kind: 'room',
            floor_plan: aptPlan ? aptPlan.exportState() : {},
            studio_cfg: newProj.savedCfg,
            balcony_cfg: { glazing: state.cfg.balconyGlazing, wardrobe: state.cfg.balconyWardrobe, ropes: state.cfg.balconyRopes, seating: state.cfg.balconySeating },
            notes: { room: newProj.room, keep: newProj.keep, change: newProj.change, wishes: newProj.wishes, note: newProj.note }
          });
        }
        selectProject(newProj.id); switchTab(newProj.photos.length ? 'photos' : 'cabinets');
        $('#studio').scrollIntoView({ behavior: 'smooth' });
      });
    });
    $('#importJsonInput').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      if (!isSignedIn()) {
        e.target.value = '';
        requireAuthFor('🔒 Войдите, чтобы импортировать проект в ваш личный профиль.');
        return;
      }
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const data = JSON.parse(rd.result);
          const proj = data.userProject || { id: 'imp_' + Date.now(), builtIn: false, title: data.project || 'Импорт', room: data.room || DEFAULT_PROJECT.room, styleId: data.style || 'scandi_bw', savedCfg: data.config || { ...CAT.STYLES[0] }, savedLayout: data.layout || CAT.cloneDefaultLayout(), keep: ['Большой холодильник', 'Обеденный стол', 'Телевизор'], photos: [] };
          proj.id = 'imp_' + Date.now(); proj.builtIn = false;
          state.userProjects.push(proj); savePrivateProjects();
          selectProject(proj.id); $('#studio').scrollIntoView({ behavior: 'smooth' });
          toast(`Импортирован проект «${proj.title}»`);
        } catch { toast('Ошибка чтения .JSON'); }
      };
      rd.readAsText(f); e.target.value = '';
    });
  }

  // -------------------- 8. VOXEL, FAQ & EXPORT --------------------
  const DIGITS = {
    1: ['..0110...','..1110...','...110...','...110...','...110...','...110...','..1111...','.........','.........'],
    2: ['.111110..','.000011..','....011..','..11110..','.11000...','.11000...','.111111..','.........','.........'],
    3: ['..11110..','.000011..','....011..','..11110..','....011..','.000011..','..11110..','.........','.........'],
    4: ['.11..11..','.11..11..','.11..11..','.1111111.','.....11..','.....11..','.....11..','.........','.........']
  };
  const SMILEY = ['..00000..','.0000000.','001000100','001000100','000000000','010000010','.0111110.','.0000000.','..00000..'];
  const CMASK  = ['..XXXXX..','.XXXXXXX.','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','.XXXXXXX.','..XXXXX..'];

  function drawVoxel(elId, pat, animate = false) {
    const el = $('#' + elId); if (!el) return;
    let h = '', idx = 0;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
      const isRed = CMASK[r][c] === 'X' && pat[r][c] === '1';
      const delay = isRed && animate ? ` style="animation-delay:${(idx++ * 28)}ms"` : '';
      h += `<div class="vx ${CMASK[r][c] === 'X' ? (isRed ? ('red' + (animate ? ' pop' : '')) : '') : 'off'}"${delay}></div>`;
    }
    el.innerHTML = h;
  }
  function initSteps() {
    drawVoxel('stepVoxel', DIGITS[state.activeStep]);
    drawVoxel('smileyVoxel', SMILEY);
    $$('.step-item').forEach(btn => btn.addEventListener('click', () => {
      const n = +btn.dataset.step; state.activeStep = n;
      $$('.step-item').forEach(b => b.classList.toggle('active', +b.dataset.step === n));
      drawVoxel('stepVoxel', DIGITS[n], true);
    }));
  }
  function initFAQ() {
    $$('.faq-q').forEach(btn => btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item'), ans = item.querySelector('.faq-a');
      const open = item.classList.toggle('open');
      ans.style.maxHeight = open ? ans.scrollHeight + 'px' : '0px';
    }));
  }

  function encodeShareHash() {
    try { return '#cfg=' + btoa(unescape(encodeURIComponent(JSON.stringify({ s: state.styleId, c: state.cfg, ly: state.layout, r: state.roomOverride, l: state.lighting })))); }
    catch { return '#studio'; }
  }
  function loadShareHash() {
    const h = location.hash;
    if (h.startsWith('#cfg=')) {
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob(h.slice(5)))));
        if (d && d.c) { state.styleId = d.s || 'scandi_bw'; state.cfg = { ...CAT.STYLES[0], ...d.c }; if (d.ly) state.layout = d.ly; if (d.r) state.roomOverride = d.r; if (d.l) state.lighting = d.l; }
      } catch {}
    }
  }
  function downloadJSON() {
    const p = getActiveProject(), r = getActiveRoom();
    const name = ($('#clientName')?.value || '').trim() || p.title;
    const est = CAT.computeEstimate(state.cfg, r, getEstOpts());
    const out = { project: name, date: new Date().toISOString().slice(0, 10), style: state.styleId, config: state.cfg, layout: state.layout, room: r, estimate: est, userProject: { ...p, title: name, room: r, styleId: state.styleId, savedCfg: state.cfg, savedLayout: state.layout } };
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'podbor-kuhon-project.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Сохранён полный проект (.JSON)');
  }
  function downloadPNG() {
    if (!engine) return;
    const a = document.createElement('a'); a.href = engine.snapshotPNG(); a.download = `fasad-${state.styleId}.png`; a.click();
    toast('Скриншот 3D сохранён (.PNG)');
  }
  function copyLink() {
    history.replaceState(null, '', encodeShareHash());
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(() => toast('Ссылка на сборку скопирована!'), () => toast('Ссылка обновлена в адресной строке'));
    else toast('Ссылка обновлена в адресной строке');
  }

  // -------------------- 9. BOOTSTRAP --------------------
  function init() {
    loadShareHash();
    initFlythrough();
    initLaserScanner();
    initSteps();
    initFAQ();
    initUploadForm();
    initAptPlanner();
    initHubTabs();
    initAdvisor();
    initRetailers();
    initMobileSimple();
    initWizardBar();
    initSkuShowcase();
    initAuthModal();
    initLegalModal();
    renderModeGrid();
    renderTierGrid();
    renderRoomGrid();
    renderCatalog();
    renderVariantsTray();

    const canvas = $('#studioCanvas');
    try {
      engine = window.KITCHEN_3D.createEngine(canvas, $('#pinLayer'));
    } catch (err) {
      console.error('3D init failed:', err);
      engine = null;
    }
    if (engine) {
      engine.setCam(state.activeCam, true);
      canvas.addEventListener('orbitmove', () => { state.activeCam = ''; $$('[data-cam]').forEach(b => b.classList.remove('active')); });
      canvas.addEventListener('doorclick', e => toggleDoor(e.detail.id));
      canvas.addEventListener('itemselect', e => { state.selectedItem = e.detail.id; renderSelBar(); renderPlanTab(); });
      canvas.addEventListener('layoutmove', e => {
        if (plan) plan.update(getActiveRoom(), state.cfg, state.layout, state.selectedItem);
        renderEstimate();
        if (!e.detail.live) { persistActiveCfg(); renderPlanTab(); }
      });
    } else {
      const fb = $('#webglFallback');
      if (fb) fb.classList.remove('hidden');
      $('#btnOpen2DFallback')?.addEventListener('click', () => {
        switchTab('plan');
        $('#pane-plan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    plan = window.PLAN_2D.create($('#planCanvas'), {
      onSelect: id => { state.selectedItem = id; renderSelBar(); renderPlanTab(); },
      onChange: (id, live) => {
        if (engine) engine.setScene(state.cfg, { room: getActiveRoom(), layout: state.layout, selectedItem: state.selectedItem });
        const cm = plan.calcAisleCm();
        const ab = $('#aisleBadge');
        if (ab) {
          ab.className = 'aisle-badge ' + (cm >= 72 ? 'ok' : (cm >= 56 ? 'warn' : 'bad'));
          ab.textContent = `Проход: ${cm} см` + (cm >= 72 ? ' · отлично' : (cm >= 56 ? ' · тесновато' : ' · узко!'));
        }
        if (!live) { persistActiveCfg(); renderEstimate(); renderBudgetBar(); }
      }
    });

    syncAll();
    initVisualPolish();
    setTimeout(refreshScanImages, 180);

    // Budget bar listeners
    $('#budgetSlider')?.addEventListener('input', e => { state.budget.max = +e.target.value; renderBudgetBar(); renderEstimate(); });
    $('#budgetMood')?.addEventListener('change', e => { state.budget.mood = e.target.value; });
    $('#budgetWantDw')?.addEventListener('change', e => { state.budget.wantDw = e.target.checked; });
    $('#btnAutoBudget')?.addEventListener('click', () => {
      pushHistory();
      const target = state.budget.max > 0 ? state.budget.max : 450000;
      const res = CAT.autoPickForBudget(target, state.budget.mood, state.cfg, getActiveRoom(), { ...state.estimateInc, chairCount: getChairCount(), wantDishwasher: state.budget.wantDw });
      state.cfg = res.cfg; state.styleId = res.styleId;
      persistActiveCfg(); syncAll();
      const bc = $('#budgetBarCard');
      if (bc) { bc.classList.remove('flash-ok'); void bc.offsetWidth; bc.classList.add('flash-ok'); }
      const hc = $('.hud-card');
      if (hc) { hc.classList.remove('hud-pulse'); void hc.offsetWidth; hc.classList.add('hud-pulse'); }
      toast(`✨ Подобрано под ${CAT.formatRub(target)} → ≈ ${CAT.formatRub(res.total)}!`);
    });
    $('#btnSaveVariant')?.addEventListener('click', saveCurrentVariant);
    $('#btnSaveVariantSummary')?.addEventListener('click', saveCurrentVariant);

    // Price inclusion checkboxes
    [['incDw', 'dishwasher'], ['incDining', 'dining'], ['incFinish', 'finish'], ['incInstall', 'install']].forEach(([elId, k]) => {
      $('#' + elId)?.addEventListener('change', e => { state.estimateInc[k] = e.target.checked; renderEstimate(); renderBudgetBar(); });
    });

    // Mode switcher & Undo/Redo
    $$('.mode-btn[data-mode]').forEach(btn => btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      if (engine) engine.setMode(state.mode);
      syncToolbar();
      const hint = state.mode === 'move'
        ? '✋ Тяните стол, диван, холодильник Bosch или стул прямо в 3D!'
        : (state.mode === 'open'
          ? '🚪 Кликните по посудомойке, духовке, шкафу или холодильнику!'
          : '🎥 Одним пальцем/мышью вращайте сцену, двумя приближайте');
      showModeHint(hint);
    }));
    $('#btnUndo')?.addEventListener('click', undo);
    $('#btnRedo')?.addEventListener('click', redo);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && $('#projChoiceModal') && !$('#projChoiceModal').classList.contains('hidden')) {
        closeProjChoiceModal(); return;
      }
      if (e.key === 'Escape' && $('#onboardModal') && !$('#onboardModal').classList.contains('hidden')) {
        closeOnboardModal('later'); return;
      }
      if (e.key === 'Escape' && $('#authModal') && !$('#authModal').classList.contains('hidden')) {
        $('#authModal').classList.add('hidden'); document.body.style.overflow = '';
        advancePostHeroFlow('auth'); return;
      }
      if (e.key === 'Escape' && $('#legalModal') && !$('#legalModal').classList.contains('hidden')) {
        $('#legalModal').classList.add('hidden'); document.body.style.overflow = ''; return;
      }
      if (e.key === 'Escape' && $('#kitModal') && !$('#kitModal').classList.contains('hidden')) {
        closeKitModal();
        return;
      }
      if (e.key === 'Escape' && $('#cityModal') && !$('#cityModal').classList.contains('hidden')) {
        if (!state.cityConfirmed) { state.cityConfirmed = true; safeSave('fasad_city_v1', { id: state.region, confirmed: true }); }
        closeCityModal();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) { e.preventDefault(); redo(); }
    });

    // Floating selected-item bar
    $('#btnSelRotL')?.addEventListener('click', () => rotateSelected(-90));
    $('#btnSelRotR')?.addEventListener('click', () => rotateSelected(90));
    $('#btnSelHide')?.addEventListener('click', toggleSelectedVis);
    $('#btnSelClose')?.addEventListener('click', () => { state.selectedItem = null; renderSelBar(); renderPlanTab(); });

    // Open / close strip
    $('#btnOpenAll')?.addEventListener('click', () => {
      Object.keys(state.openState).forEach(k => state.openState[k] = 1);
      if (engine) engine.setOpenState(state.openState);
      renderOpenStrip(); toast('Все дверцы, ящики, ПММ и Bosch открыты!');
    });
    $('#btnCloseAll')?.addEventListener('click', () => {
      Object.keys(state.openState).forEach(k => state.openState[k] = 0);
      if (engine) engine.setOpenState(state.openState);
      renderOpenStrip(); toast('Всё закрыто');
    });
    $$('.open-toggle').forEach(btn => btn.addEventListener('click', () => toggleDoor(btn.dataset.open)));
    $('#btnQuickOpenDW')?.addEventListener('click', () => {
      if (state.cfg.dishwasher === 'none') { state.cfg.dishwasher = 'integrated_60'; syncAll(); }
      state.openState.dw = state.openState.dw > 0.5 ? 0 : 1;
      if (engine) { engine.setOpenState({ dw: state.openState.dw }); engine.setCam('dw'); }
      renderOpenStrip();
    });

    // Side mirror
    $('#btnSideLeft')?.addEventListener('click', () => { pushHistory(); state.layout.kitchenSide = 'left'; persistActiveCfg(); syncAll(); });
    $('#btnSideRight')?.addEventListener('click', () => { pushHistory(); state.layout.kitchenSide = 'right'; persistActiveCfg(); syncAll(); });

    // LED backsplash toggle
    $('#chkLedBack')?.addEventListener('change', e => { state.cfg.ledBack = e.target.checked; persistActiveCfg(); syncAll(true); });

    // Room W/L/H live sliders
    [['rngW', 'W'], ['rngL', 'L'], ['rngH', 'H']].forEach(([elId, key]) => {
      $('#' + elId)?.addEventListener('input', e => {
        const base = clone(getActiveRoom());
        base[key] = parseFloat(e.target.value);
        state.roomOverride = base;
        syncAll(true);
      });
    });
    $('#btnResetRoom')?.addEventListener('click', () => { state.roomOverride = null; state.layout = CAT.cloneDefaultLayout(); syncAll(); toast('Восстановлен образец 2.85 × 3.65 × 2.58 м'); });
    $('#btnBackToKitchen')?.addEventListener('click', () => switchRoomType('kitchen', null, false));

    // Custom wallpaper & facade uploads (gated behind registration for privacy!)
    $('#customWallFile')?.addEventListener('click', e => {
      if (!isSignedIn()) { e.preventDefault(); requireAuthFor('🔒 Войдите, чтобы загружать свои фото обоев.'); }
    });
    $('#customWallFile')?.addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      if (!isSignedIn()) { e.target.value = ''; requireAuthFor('🔒 Войдите, чтобы загружать свои фото обоев.'); return; }
      const d = await compressImage(f, 512, 0.85);
      state.customWallImg = d; state.cfg.wallpaper = 'custom';
      if (engine) engine.setCustomTexture('custom_wall', d);
      syncAll(); toast('Ваши обои нанесены на 3D-стены!'); e.target.value = '';
    });
    $('#btnClearWall')?.addEventListener('click', () => { state.customWallImg = null; state.cfg.wallpaper = 'paint'; if (engine) engine.setCustomTexture('custom_wall', null); syncAll(); });
    $('#customFacadeFile')?.addEventListener('click', e => {
      if (!isSignedIn()) { e.preventDefault(); requireAuthFor('🔒 Войдите, чтобы загружать свои фото фасадов.'); }
    });
    $('#customFacadeFile')?.addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      if (!isSignedIn()) { e.target.value = ''; requireAuthFor('🔒 Войдите, чтобы загружать свои фото фасадов.'); return; }
      const d = await compressImage(f, 512, 0.85);
      state.customFacadeImg = d; state.cfg.useCustomFacade = true;
      if (engine) engine.setCustomTexture('custom_facade', d);
      syncAll(); toast('Ваша текстура фасада применена!'); e.target.value = '';
    });
    $('#btnClearFacade')?.addEventListener('click', () => { state.customFacadeImg = null; state.cfg.useCustomFacade = false; if (engine) engine.setCustomTexture('custom_facade', null); syncAll(); });

    // Tabs & camera toolbar
    $$('.ins-tab').forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
    $$('[data-cam]').forEach(btn => btn.addEventListener('click', () => { state.activeCam = btn.dataset.cam; if (engine) engine.setCam(state.activeCam); syncToolbar(); }));
    $('#btnLight')?.addEventListener('click', () => {
      const ord = CAT.LIGHT_MODES.map(m => m.id);
      state.lighting = ord[(ord.indexOf(state.lighting) + 1) % ord.length];
      syncAll();
    });
    $('#btnWalls')?.addEventListener('click', () => { const ord = ['auto', 'open', 'closed']; state.wallMode = ord[(ord.indexOf(state.wallMode) + 1) % ord.length]; syncAll(); });
    $('#btnDecor')?.addEventListener('click', () => { state.decor = !state.decor; syncAll(); });
    $('#btnPins')?.addEventListener('click', () => { state.pins = !state.pins; syncAll(); });
    $('#btnDims')?.addEventListener('click', () => { state.dims = !state.dims; syncAll(); });
    $('#btnShot')?.addEventListener('click', downloadPNG);
    $('#btnExportObj')?.addEventListener('click', () => { if (engine) { engine.exportOBJ(`fasad-${state.styleId}.obj`); toast('Экспортирован .OBJ'); } });
    $('#btnExportObjFoot')?.addEventListener('click', () => { if (engine) { engine.exportOBJ(`fasad-${state.styleId}.obj`); toast('Экспортирован .OBJ'); } });
    $('#btnResetStyle')?.addEventListener('click', () => { state.roomType = 'kitchen'; state.layout = CAT.cloneDefaultLayout(); state.roomOverride = null; renderRoomGrid(); applyStyle('scandi_bw', false); toast('Возвращён исходный образец кухни'); });
    $('#btnSaveJSON')?.addEventListener('click', downloadJSON);
    $('#btnCopyLink')?.addEventListener('click', copyLink);
    $('#btnSaveOBJ')?.addEventListener('click', () => { if (engine) { engine.exportOBJ(`fasad-${state.styleId}.obj`); toast('Экспортирован .OBJ'); } });
    $('#btnSavePNG')?.addEventListener('click', downloadPNG);
  }

  // -------------------- 10. v16: MOBILE-FIRST MODE, WIZARD, SKU SHOWCASE, AUTH & LEGAL --------------------
  let skuCatFilter = 'matched';
  let skuStoreFilter = 'all';
  let skuObjFilter = 'all';

  function initMobileSimple() {
    const savedPref = safeLoad('fasad_mobile_simple_v1', null);
    const apply = on => {
      document.body.classList.toggle('mobile-simple', !!on);
      const tBtn = $('#btnToggleMobileSimple');
      if (tBtn) tBtn.textContent = on ? 'Показать всё' : 'Упростить';
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 120);
    };
    const applyForViewport = () => {
      const isPhone = window.innerWidth <= 780;
      const pref = safeLoad('fasad_mobile_simple_v1', null);
      apply(isPhone ? (pref !== null ? pref : true) : false);
    };
    applyForViewport();
    window.addEventListener('resize', () => {
      if (window.innerWidth > 780 && document.body.classList.contains('mobile-simple')) apply(false);
    });
    const toggle = () => {
      const next = !document.body.classList.contains('mobile-simple');
      safeSave('fasad_mobile_simple_v1', next);
      apply(next);
      toast(next ? 'Включён упрощённый вид для телефона' : 'Показаны все разделы сайта');
    };
    $('#btnToggleMobileSimple')?.addEventListener('click', toggle);
    $('#btnExpandMobileAll')?.addEventListener('click', () => {
      safeSave('fasad_mobile_simple_v1', false);
      apply(false);
      toast('Показаны все разделы (планировка, фото, FAQ)');
    });
  }

  function syncWizardBar() {
    const CT = window.RF_CITIES;
    const c = CT ? CT.getCity(state.region) : { name: 'Вологда', id: 'vologda' };
    if ($('#wzCitySub')) {
      const cnt = CT ? (['lemana', 'stroylandiya', 'idd'].filter(s => CT.STORE_CITIES[s].has(c.id)).length) : 0;
      $('#wzCitySub').textContent = cnt ? `${c.name} · ${cnt}/3 в городе` : `${c.name} · ближайшие`;
    }
    if ($('#wzStepCity')) {
      $('#wzStepCity').classList.toggle('is-done', !!state.cityConfirmed);
      $('#wzStepCity').classList.toggle('is-now', !state.cityConfirmed);
    }
    if ($('#wzBudgetSub')) {
      $('#wzBudgetSub').textContent = state.budget.max > 0 ? `до ${Math.round(state.budget.max / 1000)} тыс ₽` : 'Без лимита';
    }
    const PF = window.FASAD_PROFILE;
    const SB = window.FASAD_SUPABASE;
    const sbUser = SB ? SB.getUser() : null;
    const prof = PF ? PF.load() : null;
    const navLbl = sbUser
      ? ((sbUser.user_metadata && sbUser.user_metadata.display_name) || (sbUser.email || '').split('@')[0] || 'Профиль')
      : (PF ? PF.shortLabel(prof) : 'Войти');
    if ($('#navAuthName')) $('#navAuthName').textContent = navLbl.slice(0, 14);
    if ($('#btnWzProfileHint')) $('#btnWzProfileHint').textContent = (sbUser || prof) ? `👤 ${navLbl.slice(0, 14)}` : '👤 Войти / сохранить';
  }

  function initWizardBar() {
    $$('[data-wz]').forEach(btn => btn.addEventListener('click', () => {
      const k = btn.dataset.wz;
      if (k === 'city') { openCityModal(); return; }
      if (k === 'scratch') { openProjChoiceModal(); return; }
      const map = { quiz: '#advisor', budget: '#budgetBarCard', studio: '#studio', skus: '#skuShowcase' };
      const wsMap = { quiz: 'prices', budget: 'room', studio: 'room', skus: 'prices' };
      if (wsMap[k] && document.body.dataset.ws !== 'all') setWorkspace(wsMap[k]);
      const target = document.querySelector(map[k]);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    // Scratch Projection cards & modal + Onboarding guide modal
    $$('[data-proj-mode]').forEach(btn => btn.addEventListener('click', () => {
      activateProjectionMode(btn.dataset.projMode);
    }));
    $('#btnOpenProjChoice')?.addEventListener('click', openProjChoiceModal);
    $$('[data-proj-close]').forEach(el => el.addEventListener('click', closeProjChoiceModal));
    $('#btnOpenOnboard')?.addEventListener('click', () => openOnboardModal(true));
    document.querySelectorAll('a[href="#upload"]').forEach(a => a.addEventListener('click', () => {
      document.body.classList.add('show-upload');
    }));
    $$('[data-ob-action]').forEach(btn => btn.addEventListener('click', () => {
      closeOnboardModal(btn.dataset.obAction);
    }));
    $('#btnWzProfileHint')?.addEventListener('click', openAuthModal);
    $('#btnLegalCity')?.addEventListener('click', openCityModal);
    syncWizardBar();
  }

  function renderSkuShowcase() {
    const grid = $('#skuGrid');
    const SC = window.SKU_CATALOG;
    const CT = window.RF_CITIES;
    const RT = window.RETAILERS;
    if (!grid || !SC || !RT) return;

    const objEl = $('#skuObjPills');
    if (objEl) {
      const objs = [
        { id: 'all', lbl: 'Все объекты' },
        { id: 'apartment', lbl: '🏢 Квартира' },
        { id: 'house', lbl: '🏡 Частный дом' },
        { id: 'garage', lbl: '🚗 Гараж' }
      ];
      objEl.innerHTML = objs.map(o => `<button type="button" class="chip-btn ${skuObjFilter === o.id ? 'wish active' : ''}" data-sobj="${o.id}">${o.lbl}</button>`).join('');
      objEl.querySelectorAll('[data-sobj]').forEach(b => b.addEventListener('click', () => {
        skuObjFilter = b.dataset.sobj;
        if (skuObjFilter === 'garage' && !['matched', 'shelving', 'lamp', 'floor', 'sink', 'backsplash'].includes(skuCatFilter)) {
          skuCatFilter = 'matched';
        }
        renderSkuShowcase();
      }));
    }

    const catEl = $('#skuCatTabs');
    if (catEl) {
      const cats = [
        { id: 'matched', lbl: '✨ Под объект' },
        { id: 'shelving', lbl: '🗄 Стеллажи' },
        { id: 'kitchen', lbl: 'Кухни' },
        { id: 'sink', lbl: 'Мойки' },
        { id: 'bath_sink', lbl: 'Раковины' },
        { id: 'sofa', lbl: 'Диваны' },
        { id: 'lamp', lbl: 'Свет и лампы' },
        { id: 'counter', lbl: 'Столешницы' },
        { id: 'backsplash', lbl: 'Плитка / фартук' },
        { id: 'floor', lbl: 'Пол' },
        { id: 'wallpaper', lbl: 'Обои' },
        { id: 'dishwasher', lbl: 'Посудомойки' },
        { id: 'hood', lbl: 'Вытяжки' },
        { id: 'chair', lbl: 'Стулья' },
        { id: 'table', lbl: 'Столы' }
      ];
      catEl.innerHTML = cats.map(c => `<button type="button" class="chip-btn ${skuCatFilter === c.id ? 'wish active' : ''}" data-scat="${c.id}">${c.lbl}</button>`).join('');
      catEl.querySelectorAll('[data-scat]').forEach(b => b.addEventListener('click', () => { skuCatFilter = b.dataset.scat; renderSkuShowcase(); }));
    }

    const stEl = $('#skuStorePills');
    if (stEl) {
      const stores = [{ id: 'all', name: 'Все 3 сети', color: '#111113' }, ...RT.STORES];
      stEl.innerHTML = stores.map(s => `<button type="button" class="rt-pill ${skuStoreFilter === s.id ? 'active' : ''}" data-sstore="${s.id}"><span class="rt-dot" style="background:${s.color}"></span>${esc(s.name)}</button>`).join('');
      stEl.querySelectorAll('[data-sstore]').forEach(b => b.addEventListener('click', () => { skuStoreFilter = b.dataset.sstore; renderSkuShowcase(); }));
    }

    let list = skuCatFilter === 'matched'
      ? SC.getMatchedSkus(state.cfg, state.roomType, skuObjFilter)
      : SC.listAll().filter(i => i.cat === skuCatFilter);
    if (skuObjFilter !== 'all' && SC.filterByObject) list = SC.filterByObject(list, skuObjFilter);
    if (skuStoreFilter !== 'all') list = list.filter(i => i.store === skuStoreFilter);

    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;padding:18px;border-radius:14px;border:1px dashed var(--line-strong);font-size:13px;color:var(--ink-muted);">Для выбранного объекта и сети в этой категории пока нет карточек. Нажмите <strong>«Все объекты»</strong> или <strong>«Все 3 сети»</strong> / <strong>«✨ Под объект»</strong>.</div>`;
      return;
    }

    const c = CT ? CT.getCity(state.region) : { name: 'Вологда', id: 'vologda' };
    grid.innerHTML = list.map(it => {
      const st = RT.getStore(it.store) || { name: it.store, color: '#111' };
      const av = CT ? CT.getStoreAvailability(c.id, it.store) : { hasStore: true, address: '', nearest: [] };
      const availText = av.hasStore
        ? `✓ Есть магазин в г. ${c.name}${av.address ? ' · ' + av.address : ''}`
        : `Нет розницы в г. ${c.name} · ближайший: ${av.nearest[0] ? av.nearest[0].name + ' (~' + av.nearest[0].distKm + ' км)' : 'онлайн'}`;
      const codePrefix = it.store === 'idd' ? 'Код' : 'Арт.';
      const modelUrl = SC.getModelSearchUrl ? SC.getModelSearchUrl(it) : it.url;
      const catUrl = SC.getCategoryUrl ? SC.getCategoryUrl(it) : modelUrl;
      let actionsHtml = '';
      let hintText = '';
      if (it.store === 'idd') {
        actionsHtml = `
          <a class="sku-go-btn" href="${it.url}" target="_blank" rel="noopener noreferrer">Открыть товар ↗</a>
          <a class="sku-sku-btn" href="${catUrl}" target="_blank" rel="noopener noreferrer" title="Открыть категорию на idd35.ru">Раздел ↗</a>`;
        hintText = 'Прямая карточка idd35.ru + ссылка на весь раздел';
      } else if (it.store === 'lemana') {
        actionsHtml = `
          <a class="sku-go-btn" href="${it.url}" target="_blank" rel="noopener noreferrer" title="Прямая карточка товара Лемана ПРО">Открыть товар ↗</a>
          <a class="sku-sku-btn" href="${modelUrl}" target="_blank" rel="noopener noreferrer" title="Найти похожие модели в наличии">Поиск ↗</a>`;
        hintText = 'Прямая карточка /product/ — если нет в регионе, жмите «Поиск»';
      } else {
        actionsHtml = `
          <a class="sku-go-btn" href="${modelUrl}" target="_blank" rel="noopener noreferrer">Найти в наличии ↗</a>
          <a class="sku-sku-btn" href="${it.url}" target="_blank" rel="noopener noreferrer" title="Открыть напрямую по артикулу (если доступен в вашем регионе)">${codePrefix} ${esc(it.sku)}</a>`;
        hintText = 'Если точный артикул скрыт для вашего города — нажмите «Найти в наличии»';
      }
      return `<article class="sku-card">
        <div class="sku-top">
          <span class="sku-store-badge"><i style="background:${st.color}"></i>${esc(st.name)}</span>
          <button type="button" class="sku-code-btn" data-copy-sku="${esc(it.sku)}" title="Скопировать артикул">${codePrefix} ${esc(it.sku)} ⧉</button>
        </div>
        <div class="sku-title">${esc(it.title)}</div>
        <div class="sku-spec">${esc(it.spec)}</div>
        <div class="sku-obj-tags">${(SC.getItemObjects ? SC.getItemObjects(it) : ['apartment', 'house']).map(o => o === 'garage' ? '<span class="sku-obj-tag is-garage">Гараж</span>' : (o === 'house' ? '<span class="sku-obj-tag is-house">Дом</span>' : '<span class="sku-obj-tag">Кв.</span>')).join('')}</div>
        <div class="sku-avail-line ${av.hasStore ? '' : 'miss'}">${esc(availText)}</div>
        <div class="sku-actions">${actionsHtml}</div>
        <div style="font-size:9.5px;color:var(--ink-muted);">${hintText}</div>
      </article>`;
    }).join('');
    grid.querySelectorAll('[data-copy-sku]').forEach(btn => btn.addEventListener('click', () => {
      const sku = btn.dataset.copySku;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(sku).then(() => toast(`Артикул ${sku} скопирован!`)).catch(() => toast(`Артикул: ${sku}`));
      } else toast(`Артикул: ${sku}`);
    }));
  }

  function initSkuShowcase() {
    renderSkuShowcase();
  }

  let authMethod = 'phone';
  let cloudAuthTab = 'magic';
  function openAuthModal() {
    const modal = $('#authModal');
    const PF = window.FASAD_PROFILE;
    const SB = window.FASAD_SUPABASE;
    if (!modal || !PF) return;
    const sbEnabled = !!(SB && SB.isEnabled());
    const sbUser = sbEnabled ? SB.getUser() : null;
    const prof = PF.load();
    const outBox = $('#authSignedOutBox'), inBox = $('#authSignedInBox');
    const cloudBox = $('#authCloudBox'), banner = $('#authCloudBanner');
    if (banner) {
      if (SB && SB.getLastError()) {
        banner.style.display = 'block';
        banner.textContent = SB.getLastError();
      } else if (sbEnabled) {
        banner.style.display = 'block';
        banner.textContent = '☁ Облако Supabase подключено: вход по email и сохранение заявок защищены RLS.';
      } else {
        banner.style.display = 'none';
      }
    }
    if (sbUser) {
      outBox?.classList.add('hidden');
      cloudBox?.classList.add('hidden');
      inBox?.classList.remove('hidden');
      const CT = window.RF_CITIES;
      const city = CT ? CT.getCity(state.region).name : 'Вологда';
      const bk = safeLoad('fasad_bookings_v1', []);
      const dn = (sbUser.user_metadata && sbUser.user_metadata.display_name) || 'Пользователь';
      if ($('#authProfileCard')) {
        $('#authProfileCard').innerHTML = `
          <div><strong>☁ Supabase аккаунт</strong></div>
          <div><strong>Имя:</strong> ${esc(dn)}</div>
          <div><strong>Email:</strong> ${esc(sbUser.email || '')}</div>
          <div><strong>Город:</strong> ${esc(city)}</div>
          <div><strong>Заявок (локально):</strong> ${bk.length}</div>`;
        SB.loadBookings().then(rows => {
          if (rows && $('#authProfileCard')) {
            $('#authProfileCard').innerHTML = `
              <div><strong>☁ Supabase аккаунт (синхронизировано)</strong></div>
              <div><strong>Имя:</strong> ${esc(dn)}</div>
              <div><strong>Email:</strong> ${esc(sbUser.email || '')}</div>
              <div><strong>Город:</strong> ${esc(city)}</div>
              <div><strong>Заявок в облаке:</strong> ${rows.length}</div>`;
          }
        });
      }
    } else if (sbEnabled) {
      outBox?.classList.add('hidden');
      inBox?.classList.add('hidden');
      cloudBox?.classList.remove('hidden');
    } else if (prof) {
      outBox?.classList.add('hidden');
      cloudBox?.classList.add('hidden');
      inBox?.classList.remove('hidden');
      const CT = window.RF_CITIES;
      const city = CT ? CT.getCity(state.region).name : 'Вологда';
      const bk = safeLoad('fasad_bookings_v1', []);
      if ($('#authProfileCard')) {
        $('#authProfileCard').innerHTML = `
          <div><strong>Имя:</strong> ${esc(prof.name || 'Пользователь')}</div>
          <div><strong>${prof.method === 'phone' ? 'Телефон' : 'Email'}:</strong> ${esc(prof.contact)}</div>
          <div><strong>Город:</strong> ${esc(city)}</div>
          <div><strong>Сохранённых заявок:</strong> ${bk.length}</div>
          <div style="font-size:11px;color:var(--ink-muted);">Профиль хранится локально в этом браузере (без SMS/рассылок).</div>`;
      }
    } else {
      cloudBox?.classList.add('hidden');
      outBox?.classList.remove('hidden');
      inBox?.classList.add('hidden');
    }
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function initAuthModal() {
    const PF = window.FASAD_PROFILE;
    const SB = window.FASAD_SUPABASE;
    if (!PF) return;
    $('#btnNavAuth')?.addEventListener('click', () => {
      $('#authGateReason')?.classList.add('hidden');
      $('#btnAuthSkip')?.classList.add('hidden');
      openAuthModal();
    });
    $$('[data-auth-close]').forEach(el => el.addEventListener('click', () => {
      $('#authModal')?.classList.add('hidden');
      document.body.style.overflow = '';
      advancePostHeroFlow('auth');
    }));
    $('#btnAuthSkip')?.addEventListener('click', () => {
      $('#authModal')?.classList.add('hidden');
      document.body.style.overflow = '';
      advancePostHeroFlow('auth');
    });
    $$('[data-auth-tab]').forEach(tab => tab.addEventListener('click', () => {
      authMethod = tab.dataset.authTab;
      $$('[data-auth-tab]').forEach(t => t.classList.toggle('active', t === tab));
      $('#authPhoneInput')?.classList.toggle('hidden', authMethod !== 'phone');
      $('#authEmailInput')?.classList.toggle('hidden', authMethod !== 'email');
    }));
    $$('[data-cauth-tab]').forEach(tab => tab.addEventListener('click', () => {
      cloudAuthTab = tab.dataset.cauthTab;
      $$('[data-cauth-tab]').forEach(t => t.classList.toggle('active', t === tab));
      const isPass = cloudAuthTab === 'password';
      $('#cAuthPassInput')?.classList.toggle('hidden', !isPass);
      $('#cAuthBtnsMagic')?.classList.toggle('hidden', isPass);
      $('#cAuthBtnsPass')?.classList.toggle('hidden', !isPass);
      if ($('#cAuthStatus')) $('#cAuthStatus').textContent = '';
    }));
    $('#btnCloudMagic')?.addEventListener('click', async () => {
      if (!SB || !SB.isEnabled()) return;
      const email = ($('#cAuthEmailInput')?.value || '').trim();
      const name = ($('#cAuthNameInput')?.value || '').trim();
      if (!PF.isValidEmail(email)) { toast('Введите корректный email'); return; }
      if ($('#cAuthStatus')) $('#cAuthStatus').textContent = 'Отправляем ссылку...';
      if ($('#btnCloudMagic')) $('#btnCloudMagic').disabled = true;
      const res = await SB.sendMagicLink(email, name);
      if ($('#btnCloudMagic')) $('#btnCloudMagic').disabled = false;
      if (res.error) {
        if ($('#cAuthStatus')) $('#cAuthStatus').textContent = `Ошибка: ${res.error}`;
      } else {
        if ($('#cAuthStatus')) $('#cAuthStatus').textContent = '✓ Письмо со ссылкой для входа отправлено! Проверьте почту (и папку «Спам»).';
        toast('Ссылка для входа отправлена на email');
      }
    });
    $('#btnCloudSignIn')?.addEventListener('click', async () => {
      if (!SB || !SB.isEnabled()) return;
      const email = ($('#cAuthEmailInput')?.value || '').trim();
      const pass = ($('#cAuthPassInput')?.value || '');
      if (!PF.isValidEmail(email) || pass.length < 6) { toast('Введите email и пароль (от 6 символов)'); return; }
      if ($('#cAuthStatus')) $('#cAuthStatus').textContent = 'Выполняем вход...';
      const res = await SB.signInPassword(email, pass);
      if (res.error) { if ($('#cAuthStatus')) $('#cAuthStatus').textContent = `Ошибка: ${res.error}`; }
      else {
        toast('Вы вошли в аккаунт!');
        $('#authGateReason')?.classList.add('hidden');
        $('#btnAuthSkip')?.classList.add('hidden');
        await loadAccountProjects();
        syncWizardBar();
        if (pendingAuthAction) { const fn = pendingAuthAction; pendingAuthAction = null; $('#authModal')?.classList.add('hidden'); document.body.style.overflow = ''; fn(); }
        else if (flowStep === 'auth') { $('#authModal')?.classList.add('hidden'); document.body.style.overflow = ''; advancePostHeroFlow('auth'); }
        else openAuthModal();
      }
    });
    $('#btnCloudSignUp')?.addEventListener('click', async () => {
      if (!SB || !SB.isEnabled()) return;
      const email = ($('#cAuthEmailInput')?.value || '').trim();
      const pass = ($('#cAuthPassInput')?.value || '');
      const name = ($('#cAuthNameInput')?.value || '').trim();
      if (!PF.isValidEmail(email) || pass.length < 6) { toast('Введите email и пароль (от 6 символов)'); return; }
      if ($('#cAuthStatus')) $('#cAuthStatus').textContent = 'Регистрируем...';
      const res = await SB.signUpPassword(email, pass, name);
      if (res.error) { if ($('#cAuthStatus')) $('#cAuthStatus').textContent = `Ошибка: ${res.error}`; }
      else {
        if ($('#cAuthStatus')) $('#cAuthStatus').textContent = '✓ Аккаунт создан! Если включено подтверждение почты — перейдите по ссылке из письма.';
        toast('Регистрация выполнена!');
        syncWizardBar();
        if (SB.getUser()) openAuthModal();
      }
    });
    $('#authPhoneInput')?.addEventListener('input', e => {
      e.target.value = PF.formatPhone(e.target.value);
    });
    $('#btnAuthSubmit')?.addEventListener('click', () => {
      const name = ($('#authNameInput')?.value || '').trim();
      const contact = authMethod === 'phone'
        ? ($('#authPhoneInput')?.value || '').trim()
        : ($('#authEmailInput')?.value || '').trim();
      if (authMethod === 'phone' && !PF.isValidPhone(contact)) {
        toast('Введите полный номер телефона (+7 ...)'); return;
      }
      if (authMethod === 'email' && !PF.isValidEmail(contact)) {
        toast('Введите корректный email'); return;
      }
      PF.save({ method: authMethod, contact, name, savedAt: new Date().toISOString() });
      loadAccountProjects();
      syncWizardBar();
      $('#authGateReason')?.classList.add('hidden');
      $('#btnAuthSkip')?.classList.add('hidden');
      if (pendingAuthAction) { const fn = pendingAuthAction; pendingAuthAction = null; $('#authModal')?.classList.add('hidden'); document.body.style.overflow = ''; fn(); }
      else if (flowStep === 'auth') { $('#authModal')?.classList.add('hidden'); document.body.style.overflow = ''; advancePostHeroFlow('auth'); }
      else openAuthModal();
      toast('Профиль сохранён в этом браузере!');
    });
    $('#btnAuthLogout')?.addEventListener('click', async () => {
      if (SB && SB.getUser()) await SB.signOut();
      PF.clear();
      await loadAccountProjects();
      syncWizardBar();
      openAuthModal();
      toast('Вы вышли — личные планировки и фото скрыты');
    });
    $('#btnRestartGuide')?.addEventListener('click', () => {
      try { localStorage.removeItem('fasad_guide_hidden'); localStorage.removeItem('fasad_onboard_v1'); } catch {}
      $('#guideBar')?.classList.remove('hidden');
      $('#authModal')?.classList.add('hidden');
      document.body.style.overflow = '';
      openOnboardModal(true);
    });
    if (SB) {
      SB.onChange(async st => {
        syncWizardBar();
        await loadAccountProjects();
        if (st.user) {
          const profCloud = await SB.loadProfile();
          if (profCloud && profCloud.city_id && profCloud.city_id !== state.region) {
            setCity(profCloud.city_id, false);
          }
          if (flowStep === 'auth') {
            $('#authModal')?.classList.add('hidden');
            document.body.style.overflow = '';
            advancePostHeroFlow('auth');
          }
        }
      });
      SB.init().then(async () => { await loadAccountProjects(); syncWizardBar(); });
    } else {
      loadAccountProjects();
    }
    syncWizardBar();
  }

  function renderLegalTab(kind) {
    const body = $('#legalBody');
    const title = $('#legalModalTitle');
    if (!body) return;
    $$('[data-legal-tab]').forEach(b => b.classList.toggle('active', b.dataset.legalTab === kind));
    if (kind === 'privacy') {
      if (title) title.textContent = 'Политика конфиденциальности';
      const cloudOn = !!(window.FASAD_SUPABASE && window.FASAD_SUPABASE.isEnabled());
      body.innerHTML = `
        <p><strong>1. Приватность планировок и фото:</strong> ${cloudOn
          ? 'загрузка личных фото и сохранение планировок квартир/2-этажных домов доступны только после входа. Данные изолированы по аккаунту: локально (<code>fasad_priv_u_...</code>) и в облаке Supabase (таблицы <code>profiles</code>, <code>bookings</code>, <code>user_projects</code> с жёстким <strong>RLS</strong> — доступ только владельцу). Без входа отображается только общий Образец №01.'
          : 'личные фото и планировки изолированы в профиле пользователя (<code>localStorage</code>).'}</p>
        <p><strong>2. Рассылки и третьи лица:</strong> сайт не делает рекламных рассылок и не передаёт данные третьим лицам. Письма отправляются исключительно при вашем запросе на вход / регистрацию по email.</p>
        <p><strong>3. Удаление данных:</strong> вы в любой момент можете полностью удалить свои сохранённые заявки, профиль и локальные настройки кнопкой <strong>«Очистить мои данные»</strong> ниже.</p>
        <p><strong>4. Переходы в магазины:</strong> при нажатии на артикулы открываются официальные сайты продавцов (<code>lemanapro.ru</code>, <code>stroylandiya.ru</code>, <code>idd35.ru</code>), где действуют их собственные политики обработки данных.</p>`;
    } else if (kind === 'terms') {
      if (title) title.textContent = 'Условия использования';
      body.innerHTML = `
        <p><strong>1. Не является офертой:</strong> вся информация, ориентиры бюджета и диапазоны цен носят справочный характер и не являются публичной офертой.</p>
        <p><strong>2. Проверка артикулов и остатков:</strong> артикулы (SKU) собраны из открытой выдачи официальных каталогов. Точную цену, комплектацию, сроки доставки и фактический остаток в магазине обязательно проверяйте на странице товара у продавца.</p>
        <p><strong>3. Авторские права на бренды:</strong> названия и товарные знаки «Лемана ПРО», «Стройландия», «Идеи для дома» и производителей товаров принадлежат их правообладателям.</p>`;
    } else {
      if (title) title.textContent = 'О проекте «ФАСАД»';
      body.innerHTML = `
        <p><strong>«ФАСАД»</strong> — интерактивный 3D-планировщик квартиры, кухни и подбора ремонта с базой <strong>168 городов РФ</strong> и прямыми ссылками на реальные артикулы.</p>
        <p><strong>Порядок работы:</strong> 1) выберите город → 2) пройдите короткий тест → 3) задайте бюджет → 4) соберите отделку в 3D → 5) откройте нужный артикул и проверьте наличие в магазинах города или ближайшего радиуса.</p>
        <p><strong>Ограничение статики:</strong> при необходимости подключения настоящей SMS-авторизации, серверного хранения заявок или API-выгрузок цен потребуется бэкенд-сервер.</p>`;
    }
  }

  function initLegalModal() {
    $$('[data-open-legal]').forEach(btn => btn.addEventListener('click', () => {
      renderLegalTab(btn.dataset.openLegal);
      $('#legalModal')?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }));
    $$('[data-legal-tab]').forEach(btn => btn.addEventListener('click', () => renderLegalTab(btn.dataset.legalTab)));
    $$('[data-legal-close]').forEach(el => el.addEventListener('click', () => {
      $('#legalModal')?.classList.add('hidden');
      document.body.style.overflow = '';
    }));
    $('#btnClearLocalData')?.addEventListener('click', async () => {
      if (window.FASAD_SUPABASE && window.FASAD_SUPABASE.getUser()) {
        try { await window.FASAD_SUPABASE.clearMyData(); await window.FASAD_SUPABASE.signOut(); } catch {}
      }
      try {
        ['fasad_profile_v1', 'fasad_city_v1', 'fasad_bookings_v1', 'fasad_retailer_prefs_v1', 'fasad_mobile_simple_v1', 'fasad_guide_hidden', 'fasad_onboard_v1', 'fasad_auth_prompt_done_v1', STORAGE_KEY, VARIANTS_KEY].forEach(k => localStorage.removeItem(k));
      } catch {}
      toast('Данные очищены. Перезагрузка...');
      setTimeout(() => location.reload(), 650);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();