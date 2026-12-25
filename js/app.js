/* ==========================================================================
   APP CONTROLLER — «ФАСАД / подбор кухонь»
   ========================================================================== */

(() => {
  'use strict';
  const CAT = window.KITCHEN_CATALOG;

  const state = {
    styleId: 'scandi_bw',
    cfg: { ...CAT.STYLES[0] },
    lighting: 'evening',
    wallMode: 'auto',
    decor: true,
    pins: false,
    dims: false,
    activeCam: 'hero',
    activeTab: 'styles',
    activeStep: 2
  };

  let engine = null;
  let beforeRendered = false;

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // -------------------- 1. BEFORE / AFTER 3D LASER SCAN --------------------
  function refreshScanImages() {
    const offBefore = $('#scanBeforeCanvas');
    const offAfter = $('#scanAfterCanvas');
    if (!offBefore || !offAfter) return;

    if (!beforeRendered) {
      const bEng = window.KITCHEN_3D.createEngine(offBefore, false);
      if (bEng) {
        bEng.setCam('hero', true);
        bEng.setScene(CAT.STYLES[0], { lighting: 'evening', decor: true, oldMode: true, wallMode: 'auto' });
        bEng.drawOnce();
        beforeRendered = true;
      }
    }
    if (!refreshScanImages._afterEng) {
      refreshScanImages._afterEng = window.KITCHEN_3D.createEngine(offAfter, false);
    }
    const aEng = refreshScanImages._afterEng;
    if (aEng) {
      aEng.setCam('hero', true);
      aEng.setScene(state.cfg, { lighting: state.lighting, decor: true, oldMode: false, wallMode: 'auto' });
      aEng.drawOnce();
    }
  }

  function initLaserScanner() {
    const wrap = $('#scanWrap');
    const clip = $('#scanBeforeClip');
    const laser = $('#scanLaser');
    if (!wrap || !clip || !laser) return;

    let pct = 46;
    const setPct = v => {
      pct = Math.max(4, Math.min(96, v));
      clip.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
      laser.style.left = pct.toFixed(2) + '%';
    };
    setPct(pct);

    let drag = false;
    const update = e => {
      const r = wrap.getBoundingClientRect();
      setPct(((e.clientX - r.left) / r.width) * 100);
    };
    wrap.addEventListener('pointerdown', e => {
      drag = true; wrap.setPointerCapture(e.pointerId); update(e);
    });
    wrap.addEventListener('pointermove', e => { if (drag) update(e); });
    const end = () => { drag = false; };
    wrap.addEventListener('pointerup', end);
    wrap.addEventListener('pointercancel', end);
  }

  // -------------------- 2. RAIL TIMELINE (BRACES-STYLE) --------------------
  function renderRail() {
    const rail = $('#railTrack');
    rail.innerHTML = CAT.STYLES.map(s => {
      const act = s.id === state.styleId ? 'active' : '';
      const cnt = CAT.COUNTERS[s.counter];
      const fl = CAT.FLOORS[s.floor];
      return `
        <button class="rail-node ${act}" data-style="${s.id}">
          <div class="rail-swatches">
            <span class="rail-sw" style="background:${s.upperHex}" title="Верх"></span>
            <span class="rail-sw" style="background:${s.lowerHex}" title="Низ"></span>
            <span class="rail-sw" style="background:${cnt.swatch}" title="Столешница"></span>
            <span class="rail-sw" style="background:${fl.swatch}" title="Пол"></span>
          </div>
          <div class="rail-name">${s.name}</div>
          <div class="rail-sub">${s.group} · ${CAT.FACADE_STYLES[s.facadeStyle].name.split(' ')[0]}</div>
        </button>`;
    }).join('');

    rail.querySelectorAll('.rail-node').forEach(btn => {
      btn.addEventListener('click', () => applyStyle(btn.dataset.style));
    });
  }

  function applyStyle(id) {
    const found = CAT.STYLES.find(s => s.id === id);
    if (!found) return;
    state.styleId = id;
    state.cfg = { ...found };
    syncAll();
    toast(`Стиль: ${found.name}`);
  }

  // -------------------- 3. INSPECTOR CONTROLS --------------------
  function renderStylesTab() {
    const el = $('#stylesList');
    el.innerHTML = CAT.STYLES.map(s => {
      const act = s.id === state.styleId ? 'active' : '';
      const cnt = CAT.COUNTERS[s.counter];
      const bs = CAT.BACKSPLASHES[s.backsplash];
      return `
        <button class="style-card ${act}" data-style="${s.id}">
          <div class="style-card-top">
            <h4>${s.name}</h4>
            <div class="rail-swatches" style="margin:0">
              <span class="rail-sw" style="width:15px;height:15px;background:${s.upperHex}"></span>
              <span class="rail-sw" style="width:15px;height:15px;background:${s.lowerHex}"></span>
              <span class="rail-sw" style="width:15px;height:15px;background:${cnt.swatch}"></span>
              <span class="rail-sw" style="width:15px;height:15px;background:${bs.swatch}"></span>
            </div>
          </div>
          <p>${s.short}</p>
        </button>`;
    }).join('');
    el.querySelectorAll('.style-card').forEach(btn => {
      btn.addEventListener('click', () => applyStyle(btn.dataset.style));
    });
  }

  function renderColorSwatches(containerId, list, field, labelValId) {
    const wrap = $('#' + containerId);
    const val = (state.cfg[field] || '').toLowerCase();
    const match = list.find(i => i.hex.toLowerCase() === val);
    if (labelValId && $('#' + labelValId)) {
      $('#' + labelValId).textContent = match ? match.name : val.toUpperCase();
    }
    wrap.innerHTML = list.map(c => `
      <button class="color-dot ${c.hex.toLowerCase() === val ? 'active' : ''}"
        style="background:${c.hex}" title="${c.name}" data-hex="${c.hex}"></button>
    `).join('');
    wrap.querySelectorAll('.color-dot').forEach(btn => {
      btn.addEventListener('click', () => {
        state.cfg[field] = btn.dataset.hex;
        syncAll(true);
      });
    });
    const hexInput = $('#' + containerId + 'Hex');
    const hexText = $('#' + containerId + 'HexText');
    if (hexInput) {
      hexInput.value = /^#[0-9a-f]{6}$/i.test(val) ? val : '#f5f5f3';
      if (hexText) hexText.textContent = val.toUpperCase();
      if (!hexInput._bound) {
        hexInput._bound = true;
        hexInput.addEventListener('input', e => {
          state.cfg[field] = e.target.value;
          syncAll(true);
        });
      }
    }
  }

  function renderOptionGrid(containerId, objMap, field) {
    const wrap = $('#' + containerId);
    const cur = state.cfg[field];
    wrap.innerHTML = Object.values(objMap).map(item => {
      const sw = item.swatch || item.hex || item.color || '';
      const chip = sw ? `<span class="opt-chip" style="background:${sw}"></span>` : '';
      return `
        <button class="opt-btn ${item.id === cur ? 'active' : ''}" data-val="${item.id}" title="${item.name}">
          ${chip}<span class="lbl">${item.name}</span>
        </button>`;
    }).join('');
    wrap.querySelectorAll('.opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.cfg[field] = btn.dataset.val;
        syncAll(true);
      });
    });
  }

  function renderColorsTab() {
    renderColorSwatches('swUpper', CAT.FACADE_COLORS, 'upperHex', 'valUpper');
    renderColorSwatches('swLower', CAT.FACADE_COLORS, 'lowerHex', 'valLower');
    renderColorSwatches('swMezz', CAT.FACADE_COLORS, 'mezzHex', 'valMezz');
    renderOptionGrid('optFacadeStyle', CAT.FACADE_STYLES, 'facadeStyle');
    renderOptionGrid('optHandles', CAT.HANDLES, 'handle');
    renderOptionGrid('optCounter', CAT.COUNTERS, 'counter');
    renderOptionGrid('optBacksplash', CAT.BACKSPLASHES, 'backsplash');
    renderOptionGrid('optFloor', CAT.FLOORS, 'floor');
    renderColorSwatches('swWall', CAT.WALL_COLORS, 'wallHex', 'valWall');
    renderColorSwatches('swSofa', CAT.SOFA_COLORS, 'sofaHex', 'valSofa');
    renderColorSwatches('swChair', CAT.SOFA_COLORS, 'chairHex', 'valChair');
    renderColorSwatches('swCurtain', CAT.CURTAIN_COLORS, 'curtainHex', 'valCurtain');
  }

  function renderTechTab() {
    renderOptionGrid('optSink', CAT.SINKS, 'sink');
    renderOptionGrid('optStove', CAT.STOVES, 'stove');
    renderOptionGrid('optHood', CAT.HOODS, 'hood');
    renderOptionGrid('optPendant', CAT.PENDANTS, 'pendant');
    renderOptionGrid('optTvZone', CAT.TV_ZONES, 'tvZone');
  }

  // -------------------- 4. PRICING & SPEC LIST --------------------
  function renderEstimate() {
    const est = CAT.computeEstimate(state.cfg);
    $('#priceList').innerHTML = est.lines.map(r => `
      <div class="price-row ${r.highlight ? 'highlight' : ''}">
        <div>
          <div class="p-name">${r.name}</div>
          <div class="p-desc">${r.desc}</div>
        </div>
        <div class="p-val">≈ ${CAT.formatRub(r.price)}</div>
      </div>`).join('');
    $('#priceTotal').textContent = '≈ ' + CAT.formatRub(est.total);
    $('#insPriceMini').innerHTML = `≈ ${CAT.formatRub(est.total)}<small>ориентир под ключ</small>`;
    const stName = (CAT.STYLES.find(s => s.id === state.styleId) || {}).name || 'Своя сборка';
    $('#priceSummaryStyle').textContent = stName;
    $('#priceSwatches').innerHTML = [
      state.cfg.upperHex, state.cfg.lowerHex,
      (CAT.COUNTERS[state.cfg.counter] || {}).swatch || '#fff',
      (CAT.BACKSPLASHES[state.cfg.backsplash] || {}).swatch || '#fff',
      state.cfg.sofaHex
    ].map(h => `<span class="rail-sw" style="width:24px;height:24px;background:${h}"></span>`).join('');
  }

  // -------------------- 5. HUD & SCENE SYNC --------------------
  function syncHUD() {
    const stObj = CAT.STYLES.find(s => s.id === state.styleId);
    const isMix = !stObj || Object.keys(stObj).some(k => k !== 'id' && k !== 'group' && k !== 'name' && k !== 'short' && state.cfg[k] !== stObj[k]);
    $('#hudPill').textContent = isMix ? 'Свой микс' : stObj.group;
    $('#hudName').textContent = stObj ? stObj.name : 'Пользовательский дизайн';
    const tvTxt = state.cfg.tvZone === 'empty' ? 'Под ТВ пусто' : CAT.TV_ZONES[state.cfg.tvZone].name;
    $('#hudSub').textContent = `2.85 × 3.65 × 2.58 м · ${CAT.FACADE_STYLES[state.cfg.facadeStyle].name} · ${tvTxt}`;
    $('#scanStyleName').textContent = stObj ? stObj.name : 'Ваш дизайн';
  }

  function syncToolbar() {
    $$('[data-cam]').forEach(b => b.classList.toggle('active', b.dataset.cam === state.activeCam));
    $('#btnLight').textContent = state.lighting === 'day' ? 'День' : 'Вечер';
    $('#btnWalls').textContent = state.wallMode === 'auto' ? 'Авто-срез' : (state.wallMode === 'open' ? 'Открыта' : 'Внутри');
    $('#btnDecor').classList.toggle('active', state.decor);
    $('#btnPins').classList.toggle('active', state.pins);
    $('#btnDims').classList.toggle('active', state.dims);
  }

  function syncAll(isCustom = false) {
    renderRail();
    renderStylesTab();
    renderColorsTab();
    renderTechTab();
    renderEstimate();
    syncHUD();
    syncToolbar();
    if (engine) {
      engine.setScene(state.cfg, {
        lighting: state.lighting,
        wallMode: state.wallMode,
        decor: state.decor,
        pins: state.pins,
        dims: state.dims,
        oldMode: false
      });
    }
    if (!isCustom || refreshScanImages._afterEng) refreshScanImages();
  }

  // -------------------- 6. 3D VOXEL PIXEL BOARD (STEPS & SMILEY) --------------------
  const DIGITS = {
    1: [
      '..0110...',
      '..1110...',
      '...110...',
      '...110...',
      '...110...',
      '...110...',
      '..1111...',
      '.........',
      '.........'
    ],
    2: [
      '.111110..',
      '.000011..',
      '....011..',
      '..11110..',
      '.11000...',
      '.11000...',
      '.111111..',
      '.........',
      '.........'
    ],
    3: [
      '..11110..',
      '.000011..',
      '....011..',
      '..11110..',
      '....011..',
      '.000011..',
      '..11110..',
      '.........',
      '.........'
    ],
    4: [
      '.11..11..',
      '.11..11..',
      '.11..11..',
      '.1111111.',
      '.....11..',
      '.....11..',
      '.....11..',
      '.........',
      '.........'
    ]
  };
  const SMILEY = [
    '..00000..',
    '.0000000.',
    '001000100',
    '001000100',
    '000000000',
    '010000010',
    '.0111110.',
    '.0000000.',
    '..00000..'
  ];
  const CIRCLE_MASK = [
    '..XXXXX..',
    '.XXXXXXX.',
    'XXXXXXXXX',
    'XXXXXXXXX',
    'XXXXXXXXX',
    'XXXXXXXXX',
    'XXXXXXXXX',
    '.XXXXXXX.',
    '..XXXXX..'
  ];

  function drawVoxel(elId, pattern) {
    const el = $('#' + elId);
    if (!el) return;
    let html = '';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const mask = CIRCLE_MASK[r][c] === 'X';
        const isRed = pattern[r][c] === '1';
        html += `<div class="vx ${mask ? (isRed ? 'red' : '') : 'off'}"></div>`;
      }
    }
    el.innerHTML = html;
  }

  function initSteps() {
    drawVoxel('stepVoxel', DIGITS[state.activeStep]);
    drawVoxel('smileyVoxel', SMILEY);
    $$('.step-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = +btn.dataset.step;
        state.activeStep = n;
        $$('.step-item').forEach(b => b.classList.toggle('active', +b.dataset.step === n));
        drawVoxel('stepVoxel', DIGITS[n]);
      });
    });
  }

  // -------------------- 7. FAQ & EXPORT / SHARE --------------------
  function initFAQ() {
    $$('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const ans = item.querySelector('.faq-a');
        const open = item.classList.toggle('open');
        ans.style.maxHeight = open ? ans.scrollHeight + 'px' : '0px';
      });
    });
  }

  function encodeShareHash() {
    try {
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ s: state.styleId, c: state.cfg, l: state.lighting }))));
      return '#cfg=' + payload;
    } catch { return '#studio'; }
  }

  function loadShareHash() {
    const h = location.hash;
    if (h.startsWith('#cfg=')) {
      try {
        const data = JSON.parse(decodeURIComponent(escape(atob(h.slice(5)))));
        if (data && data.c) {
          state.styleId = data.s || 'scandi_bw';
          state.cfg = { ...CAT.STYLES[0], ...data.c };
          if (data.l === 'day' || data.l === 'evening') state.lighting = data.l;
        }
      } catch {}
    } else if (h.includes('style=')) {
      const p = new URLSearchParams(h.slice(1));
      const found = CAT.STYLES.find(s => s.id === p.get('style'));
      if (found) { state.styleId = found.id; state.cfg = { ...found }; }
      if (p.get('light') === 'day' || p.get('light') === 'evening') state.lighting = p.get('light');
      if (p.get('cam')) state.activeCam = p.get('cam');
    }
  }

  function downloadJSON() {
    const name = ($('#clientName')?.value || '').trim() || 'Проект кухни 10.4 м²';
    const est = CAT.computeEstimate(state.cfg);
    const out = { project: name, date: new Date().toISOString().slice(0, 10), style: state.styleId, config: state.cfg, estimate: est };
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'podbor-kuhon-project.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Сохранено в podbor-kuhon-project.json');
  }

  function downloadPNG() {
    if (!engine) return;
    const url = engine.snapshotPNG();
    const a = document.createElement('a'); a.href = url; a.download = `kitchen-${state.styleId}.png`; a.click();
    toast('Скриншот 3D сохранён (.PNG)');
  }

  function copyLink() {
    const hash = encodeShareHash();
    history.replaceState(null, '', hash);
    const full = location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(full).then(() => toast('Ссылка на вашу сборку скопирована!'), () => toast('Ссылка обновлена в адресной строке'));
    } else toast('Ссылка обновлена в адресной строке');
  }

  // -------------------- 8. BOOTSTRAP --------------------
  function init() {
    loadShareHash();
    window.HERO_3D.init($('#heroCanvas'));
    initLaserScanner();
    initSteps();
    initFAQ();

    const canvas = $('#studioCanvas');
    engine = window.KITCHEN_3D.createEngine(canvas, $('#pinLayer'));
    if (engine) {
      engine.setCam(state.activeCam, true);
      canvas.addEventListener('orbitmove', () => {
        state.activeCam = '';
        $$('[data-cam]').forEach(b => b.classList.remove('active'));
      });
    }

    syncAll();
    // Refresh scan canvases once layout has painted
    setTimeout(refreshScanImages, 120);

    // Tabs
    $$('.ins-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const id = tab.dataset.tab;
        state.activeTab = id;
        $$('.ins-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === id));
        $$('.ins-pane').forEach(p => p.classList.toggle('hidden', p.id !== 'pane-' + id));
      });
    });

    // Camera buttons
    $$('[data-cam]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeCam = btn.dataset.cam;
        if (engine) engine.setCam(state.activeCam);
        syncToolbar();
      });
    });

    // Toolbar buttons
    $('#btnLight').addEventListener('click', () => {
      state.lighting = state.lighting === 'evening' ? 'day' : 'evening';
      syncAll();
    });
    $('#btnWalls').addEventListener('click', () => {
      const ord = ['auto', 'open', 'closed'];
      state.wallMode = ord[(ord.indexOf(state.wallMode) + 1) % ord.length];
      syncAll();
    });
    $('#btnDecor').addEventListener('click', () => { state.decor = !state.decor; syncAll(); });
    $('#btnPins').addEventListener('click', () => { state.pins = !state.pins; syncAll(); });
    $('#btnDims').addEventListener('click', () => { state.dims = !state.dims; syncAll(); });
    $('#btnShot').addEventListener('click', downloadPNG);
    $('#btnExportObj').addEventListener('click', () => {
      if (engine) { engine.exportOBJ(`podbor-kuhon-${state.styleId}.obj`); toast('Экспортирована 3D-модель (.OBJ)'); }
    });
    $('#btnExportObjFoot').addEventListener('click', () => {
      if (engine) { engine.exportOBJ(`podbor-kuhon-${state.styleId}.obj`); toast('Экспортирована 3D-модель (.OBJ)'); }
    });
    $('#btnResetStyle').addEventListener('click', () => applyStyle(state.styleId));
    $('#btnSaveJSON').addEventListener('click', downloadJSON);
    $('#btnCopyLink').addEventListener('click', copyLink);
    $('#btnSaveOBJ').addEventListener('click', () => {
      if (engine) { engine.exportOBJ(`podbor-kuhon-${state.styleId}.obj`); toast('Экспортирована 3D-модель (.OBJ)'); }
    });
    $('#btnSavePNG').addEventListener('click', downloadPNG);
    $('#btnOpenCatalog').addEventListener('click', () => {
      $('#studio').scrollIntoView({ behavior: 'smooth' });
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
