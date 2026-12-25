/* ==========================================================================
   APP CONTROLLER — «ФАСАД / подбор кухонь»
   - 12 стилей, 20+ цветов фасадов, 12 обоев + загрузка своих обоев/фасада
   - Загрузка своей кухни любым пользователем (фото + комментарии + пожелания)
   - Хранение в localStorage + экспорт / импорт полного проекта в .JSON
   ========================================================================== */

(() => {
  'use strict';
  const CAT = window.KITCHEN_CATALOG;
  const STORAGE_KEY = 'podbor_kuhon_projects_v1';

  const DEFAULT_PROJECT = {
    id: 'kitchen-01',
    builtIn: true,
    code: 'ПРОЕКТ №01',
    title: 'Кухня 10.4 м²',
    room: { W: 2.85, L: 3.65, H: 2.58 },
    keep: ['Большой холодильник', 'Обеденный стол', 'Телевизор'],
    change: ['Весь гарнитур', 'Обои / стены', 'Фартук и столешница', 'Раковина и смеситель', 'Плита и вытяжка', 'Шторы и свет', 'Пол', 'Диван / стулья'],
    wishes: ['Шкафы до потолка', 'Пусто под ТВ', 'Подсветка фартука'],
    note: 'Холодильник Bosch, стол под серый мрамор и белый ТВ остаются. Маленький холодильник перенесён на балкон — под ТВ свободно.',
    photos: []
  };

  function loadUserProjects() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }

  function saveUserProjects() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.userProjects));
      return true;
    } catch (e) {
      toast('Память браузера заполнена — удалите пару старых фото или скачайте .JSON');
      return false;
    }
  }

  const state = {
    userProjects: loadUserProjects(),
    activeProjectId: 'kitchen-01',
    styleId: 'scandi_bw',
    cfg: { ...CAT.STYLES[0], wallpaper: 'paint', useCustomFacade: false },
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
    draft: {
      photos: [], // [{ id, dataUrl, comment, tags: [] }]
      keep: ['Большой холодильник', 'Обеденный стол', 'Телевизор'],
      change: ['Весь гарнитур', 'Обои / стены', 'Раковина и смеситель', 'Плита и вытяжка'],
      wishes: ['Подсветка фартука', 'Шкафы до потолка']
    }
  };

  let engine = null;
  let beforeRendered = false;

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
  }

  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function getAllProjects() {
    return [DEFAULT_PROJECT, ...state.userProjects];
  }

  function getActiveProject() {
    return getAllProjects().find(p => p.id === state.activeProjectId) || DEFAULT_PROJECT;
  }

  function getKeepFlags(proj) {
    if (!proj || proj.builtIn) return { fridge: true, table: true, tv: true };
    const k = proj.keep || [];
    return {
      fridge: k.includes('Большой холодильник'),
      table: k.includes('Обеденный стол'),
      tv: k.includes('Телевизор')
    };
  }

  // Resize uploaded image to lightweight JPEG dataURL (for localStorage & WebGL textures)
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
      if (state.customWallImg) {
        aEng.setCustomTexture('custom_wall', state.customWallImg, () => aEng.drawOnce());
      }
      aEng.setScene(state.cfg, {
        lighting: state.lighting, decor: true, oldMode: false, wallMode: 'auto',
        room: getActiveProject().room, keepFlags: getKeepFlags(getActiveProject())
      });
      aEng.drawOnce();
    }
  }

  function initLaserScanner() {
    const wrap = $('#scanWrap'), clip = $('#scanBeforeClip'), laser = $('#scanLaser');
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
    wrap.addEventListener('pointerdown', e => { drag = true; wrap.setPointerCapture(e.pointerId); update(e); });
    wrap.addEventListener('pointermove', e => { if (drag) update(e); });
    const end = () => { drag = false; };
    wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
  }

  // -------------------- 2. CATALOG (PROJECT №01 + USER KITCHENS) --------------------
  function renderCatalog() {
    const grid = $('#catalogGrid');
    const all = getAllProjects();
    $('#catalogHeading').textContent = all.length === 1
      ? 'Пока загружена 1 кухня'
      : `В каталоге: ${all.length} кухни`;

    const cards = all.map((p, idx) => {
      const isAct = p.id === state.activeProjectId;
      const area = (p.room.W * p.room.L).toFixed(1);
      const cover = p.photos && p.photos.length > 0 ? p.photos[0].dataUrl : null;
      const tags = (p.keep || []).slice(0, 3).map(t => `<span class="cat-tag keep">✓ ${esc(t)}</span>`).join('');
      const wishTag = (p.wishes && p.wishes.length) ? `<span class="cat-tag">${p.wishes.length} пожеланий</span>` : '';
      const photoTag = (p.photos && p.photos.length) ? `<span class="cat-tag">${p.photos.length} фото</span>` : '';
      return `
        <article class="cat-card ${isAct ? 'active' : ''}">
          ${cover ? `<div class="cat-cover"><img src="${cover}" alt="${esc(p.title)}" /></div>` : ''}
          <span class="cat-badge">${p.builtIn ? 'ПРОЕКТ №01 · ПРИМЕР' : `СВОЯ КУХНЯ №0${idx + 1}`}${isAct ? ' · ВЫБРАНА' : ''}</span>
          <h3>${esc(p.title)}</h3>
          <div class="cat-meta">${p.room.W.toFixed(2)} × ${p.room.L.toFixed(2)} × ${p.room.H.toFixed(2)} м (~${area} м²)</div>
          <div class="cat-tags">${tags}${photoTag}${wishTag}</div>
          <div class="cat-actions">
            <button class="pill-btn sm" data-open-proj="${esc(p.id)}">Открыть в 3D →</button>
            ${!p.builtIn ? `<button class="pill-btn ghost sm" data-tab-proj="${esc(p.id)}">Фото и идеи</button>` : ''}
            ${!p.builtIn ? `<button class="pill-btn ghost sm" data-del-proj="${esc(p.id)}" title="Удалить проект">✕</button>` : ''}
          </div>
        </article>`;
    }).join('');

    const addSlot = `
      <a href="#upload" class="cat-card slot slot-btn">
        <div style="font-size:28px;font-weight:300;line-height:1;">+</div>
        <div style="font-weight:800;font-size:15px;">Загрузить свою кухню</div>
        <span style="font-size:12px;">Прикрепите фото, комментарии к каждому снимку и пожелания</span>
      </a>`;

    grid.innerHTML = cards + addSlot;

    grid.querySelectorAll('[data-open-proj]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectProject(btn.dataset.openProj);
        $('#studio').scrollIntoView({ behavior: 'smooth' });
      });
    });
    grid.querySelectorAll('[data-tab-proj]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectProject(btn.dataset.tabProj);
        switchTab('photos');
        $('#studio').scrollIntoView({ behavior: 'smooth' });
      });
    });
    grid.querySelectorAll('[data-del-proj]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.delProj;
        state.userProjects = state.userProjects.filter(p => p.id !== id);
        if (state.activeProjectId === id) state.activeProjectId = 'kitchen-01';
        saveUserProjects();
        renderCatalog();
        syncAll();
        toast('Проект удалён');
      });
    });
  }

  function selectProject(id) {
    const p = getAllProjects().find(x => x.id === id);
    if (!p) return;
    state.activeProjectId = id;
    if (p.savedCfg) {
      state.cfg = { ...CAT.STYLES[0], wallpaper: 'paint', ...p.savedCfg };
      if (p.styleId) state.styleId = p.styleId;
    } else if (p.styleId) {
      const found = CAT.STYLES.find(s => s.id === p.styleId);
      if (found) { state.styleId = found.id; state.cfg = { ...found, wallpaper: found.wallpaper || 'paint' }; }
    }
    renderCatalog();
    syncAll();
    toast(`Открыт проект: ${p.title}`);
  }

  // -------------------- 3. UPLOAD OWN KITCHEN FORM --------------------
  function renderChipSelector(containerId, list, selectedArr, isWish = false) {
    const el = $('#' + containerId);
    if (!el) return;
    el.innerHTML = list.map(lbl => {
      const act = selectedArr.includes(lbl);
      return `<button type="button" class="chip-btn ${isWish ? 'wish' : ''} ${act ? 'active' : ''}" data-chip="${esc(lbl)}">${esc(lbl)}</button>`;
    }).join('');
    el.querySelectorAll('.chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = btn.dataset.chip;
        const idx = selectedArr.indexOf(v);
        if (idx >= 0) selectedArr.splice(idx, 1); else selectedArr.push(v);
        btn.classList.toggle('active');
      });
    });
  }

  function renderDraftPhotos() {
    const list = $('#uploadPhotoList');
    const countEl = $('#uploadPhotoCount');
    if (countEl) countEl.textContent = `${state.draft.photos.length} фото`;
    if (!list) return;

    if (!state.draft.photos.length) {
      list.innerHTML = `<div style="font-size:12px;color:var(--ink-soft);text-align:center;padding:8px 0;">Пока фото не добавлены — загрузите 1 или несколько снимков, чтобы оставить комментарии прямо к ним.</div>`;
      return;
    }

    list.innerHTML = state.draft.photos.map((ph, i) => `
      <div class="photo-item" data-pid="${esc(ph.id)}">
        <div class="photo-thumb-wrap">
          <img src="${ph.dataUrl}" alt="Фото кухни ${i + 1}" />
          <button type="button" class="photo-del" data-del-photo="${esc(ph.id)}" title="Удалить фото">✕</button>
        </div>
        <div class="photo-meta">
          <textarea class="photo-comment" data-cmt-photo="${esc(ph.id)}" placeholder="Комментарий и пожелания к этому фото (например: оставить холодильник справа, заменить обои, хочу чёрную мойку)...">${esc(ph.comment)}</textarea>
          <div class="chip-row">
            ${CAT.PHOTO_TAGS.map(t => `<button type="button" class="chip-btn ${(ph.tags || []).includes(t) ? 'active' : ''}" data-ptag="${esc(t)}" data-pid="${esc(ph.id)}">${esc(t)}</button>`).join('')}
          </div>
        </div>
      </div>`).join('');

    list.querySelectorAll('[data-del-photo]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.draft.photos = state.draft.photos.filter(x => x.id !== btn.dataset.delPhoto);
        renderDraftPhotos();
      });
    });
    list.querySelectorAll('[data-cmt-photo]').forEach(ta => {
      ta.addEventListener('input', () => {
        const ph = state.draft.photos.find(x => x.id === ta.dataset.cmtPhoto);
        if (ph) ph.comment = ta.value;
      });
    });
    list.querySelectorAll('[data-ptag]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ph = state.draft.photos.find(x => x.id === btn.dataset.pid);
        if (!ph) return;
        ph.tags = ph.tags || [];
        const t = btn.dataset.ptag;
        const idx = ph.tags.indexOf(t);
        if (idx >= 0) ph.tags.splice(idx, 1); else ph.tags.push(t);
        btn.classList.toggle('active');
      });
    });
  }

  async function handlePhotoFiles(files) {
    const arr = Array.from(files || []).filter(f => f.type.startsWith('image/')).slice(0, 10);
    if (!arr.length) return;
    toast(`Загружаем и сжимаем ${arr.length} фото...`);
    for (const file of arr) {
      try {
        const dataUrl = await compressImage(file, 760, 0.72);
        state.draft.photos.push({
          id: 'ph_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          dataUrl,
          comment: '',
          tags: []
        });
      } catch {}
    }
    renderDraftPhotos();
    toast(`Добавлено фото: ${arr.length}. Напишите пожелания под каждым!`);
  }

  function initUploadForm() {
    const sel = $('#upStyle');
    if (sel) sel.innerHTML = CAT.STYLES.map(s => `<option value="${s.id}">${s.name} (${s.group})</option>`).join('');
    renderChipSelector('upKeepChips', CAT.KEEP_OPTIONS, state.draft.keep);
    renderChipSelector('upChangeChips', CAT.CHANGE_OPTIONS, state.draft.change);
    renderChipSelector('upWishChips', CAT.WISH_OPTIONS, state.draft.wishes, true);
    renderDraftPhotos();

    const dz = $('#dropzone');
    const inp = $('#photoInput');
    if (inp) inp.addEventListener('change', e => { handlePhotoFiles(e.target.files); inp.value = ''; });
    if (dz) {
      ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('drag'); }));
      ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('drag'); }));
      dz.addEventListener('drop', e => handlePhotoFiles(e.dataTransfer.files));
    }

    $('#btnResetUploadForm').addEventListener('click', () => {
      $('#upTitle').value = ''; $('#upNote').value = '';
      $('#upW').value = '3.00'; $('#upL').value = '3.80'; $('#upH').value = '2.60';
      state.draft.photos = [];
      state.draft.keep = ['Большой холодильник', 'Обеденный стол', 'Телевизор'];
      state.draft.change = ['Весь гарнитур', 'Обои / стены', 'Раковина и смеситель'];
      state.draft.wishes = ['Подсветка фартука', 'Шкафы до потолка'];
      renderChipSelector('upKeepChips', CAT.KEEP_OPTIONS, state.draft.keep);
      renderChipSelector('upChangeChips', CAT.CHANGE_OPTIONS, state.draft.change);
      renderChipSelector('upWishChips', CAT.WISH_OPTIONS, state.draft.wishes, true);
      renderDraftPhotos();
    });

    $('#btnCreateProject').addEventListener('click', () => {
      const title = ($('#upTitle').value || '').trim() || `Моя кухня #${state.userProjects.length + 2}`;
      const W = Math.max(1.8, Math.min(6.0, parseFloat($('#upW').value) || 3.0));
      const L = Math.max(2.2, Math.min(7.0, parseFloat($('#upL').value) || 3.8));
      const H = Math.max(2.2, Math.min(3.8, parseFloat($('#upH').value) || 2.6));
      const stId = $('#upStyle').value || 'scandi_bw';
      const stObj = CAT.STYLES.find(s => s.id === stId) || CAT.STYLES[0];
      const newProj = {
        id: 'user_' + Date.now(),
        builtIn: false,
        title,
        room: { W, L, H },
        styleId: stObj.id,
        savedCfg: { ...stObj, wallpaper: stObj.wallpaper || 'paint' },
        keep: [...state.draft.keep],
        change: [...state.draft.change],
        wishes: [...state.draft.wishes],
        note: ($('#upNote').value || '').trim(),
        photos: state.draft.photos.map(p => ({ ...p, tags: [...(p.tags || [])] })),
        createdAt: new Date().toISOString().slice(0, 10)
      };
      state.userProjects.push(newProj);
      saveUserProjects();
      state.activeProjectId = newProj.id;
      state.styleId = stObj.id;
      state.cfg = { ...newProj.savedCfg };
      renderCatalog();
      syncAll();
      switchTab(newProj.photos.length ? 'photos' : 'colors');
      $('#studio').scrollIntoView({ behavior: 'smooth' });
      toast(`Кухня «${title}» добавлена в каталог и открыта в 3D!`);
    });

    // Import full JSON project
    $('#importJsonInput').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          const proj = data.userProject || {
            id: 'imp_' + Date.now(),
            builtIn: false,
            title: data.project || 'Импортированная кухня',
            room: data.room || { W: 2.85, L: 3.65, H: 2.58 },
            styleId: data.style || 'scandi_bw',
            savedCfg: data.config || { ...CAT.STYLES[0], wallpaper: 'paint' },
            keep: data.keep || ['Большой холодильник', 'Обеденный стол', 'Телевизор'],
            change: data.change || [],
            wishes: data.wishes || [],
            note: data.note || '',
            photos: data.photos || []
          };
          proj.id = 'imp_' + Date.now();
          proj.builtIn = false;
          state.userProjects.push(proj);
          saveUserProjects();
          selectProject(proj.id);
          switchTab('photos');
          $('#studio').scrollIntoView({ behavior: 'smooth' });
          toast(`Импортирован проект «${proj.title}»`);
        } catch {
          toast('Не удалось прочитать .JSON файл');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
  }

  // -------------------- 4. RAIL TIMELINE --------------------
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
    rail.querySelectorAll('.rail-node').forEach(btn => btn.addEventListener('click', () => applyStyle(btn.dataset.style)));
  }

  function applyStyle(id) {
    const found = CAT.STYLES.find(s => s.id === id);
    if (!found) return;
    state.styleId = id;
    state.cfg = { ...found, wallpaper: found.wallpaper || 'paint', useCustomFacade: false };
    persistActiveCfg();
    syncAll();
    toast(`Стиль: ${found.name}`);
  }

  function persistActiveCfg() {
    const p = state.userProjects.find(x => x.id === state.activeProjectId);
    if (p) {
      p.styleId = state.styleId;
      p.savedCfg = { ...state.cfg };
      saveUserProjects();
    }
  }

  // -------------------- 5. INSPECTOR TABS --------------------
  function switchTab(id) {
    state.activeTab = id;
    $$('.ins-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === id));
    $$('.ins-pane').forEach(p => p.classList.toggle('hidden', p.id !== 'pane-' + id));
  }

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
    el.querySelectorAll('.style-card').forEach(btn => btn.addEventListener('click', () => applyStyle(btn.dataset.style)));
  }

  function renderColorSwatches(containerId, list, field, labelValId) {
    const wrap = $('#' + containerId);
    if (!wrap) return;
    const val = (state.cfg[field] || '').toLowerCase();
    const match = list.find(i => i.hex.toLowerCase() === val);
    if (labelValId && $('#' + labelValId)) $('#' + labelValId).textContent = match ? match.name : val.toUpperCase();
    wrap.innerHTML = list.map(c => `<button class="color-dot ${c.hex.toLowerCase() === val ? 'active' : ''}" style="background:${c.hex}" title="${c.name}" data-hex="${c.hex}"></button>`).join('');
    wrap.querySelectorAll('.color-dot').forEach(btn => btn.addEventListener('click', () => {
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
        hexInput.addEventListener('input', e => {
          state.cfg[field] = e.target.value;
          persistActiveCfg(); syncAll(true);
        });
      }
    }
  }

  function renderOptionGrid(containerId, objMap, field) {
    const wrap = $('#' + containerId);
    if (!wrap) return;
    const cur = state.cfg[field];
    wrap.innerHTML = Object.values(objMap).map(item => {
      const sw = item.swatch || item.hex || item.color || '';
      const chip = sw ? `<span class="opt-chip" style="background:${sw}"></span>` : '';
      return `<button class="opt-btn ${item.id === cur ? 'active' : ''}" data-val="${item.id}" title="${item.name}">${chip}<span class="lbl">${item.name}</span></button>`;
    }).join('');
    wrap.querySelectorAll('.opt-btn').forEach(btn => btn.addEventListener('click', () => {
      state.cfg[field] = btn.dataset.val;
      if (field === 'facadeStyle') state.cfg.useCustomFacade = false;
      persistActiveCfg(); syncAll(true);
    }));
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
    renderOptionGrid('optWallpaper', CAT.WALLPAPERS, 'wallpaper');
    renderColorSwatches('swWall', CAT.WALL_COLORS, 'wallHex', 'valWall');
    renderColorSwatches('swSofa', CAT.SOFA_COLORS, 'sofaHex', 'valSofa');
    renderColorSwatches('swChair', CAT.SOFA_COLORS, 'chairHex', 'valChair');
    renderColorSwatches('swCurtain', CAT.CURTAIN_COLORS, 'curtainHex', 'valCurtain');
    const clearWall = $('#btnClearWall');
    if (clearWall) clearWall.style.display = state.customWallImg ? 'inline-flex' : 'none';
    const clearFac = $('#btnClearFacade');
    if (clearFac) clearFac.style.display = state.customFacadeImg ? 'inline-flex' : 'none';
  }

  function renderTechTab() {
    renderOptionGrid('optSink', CAT.SINKS, 'sink');
    renderOptionGrid('optStove', CAT.STOVES, 'stove');
    renderOptionGrid('optHood', CAT.HOODS, 'hood');
    renderOptionGrid('optPendant', CAT.PENDANTS, 'pendant');
    renderOptionGrid('optTvZone', CAT.TV_ZONES, 'tvZone');
  }

  function renderPhotosTab() {
    const el = $('#insPhotosContent');
    if (!el) return;
    const p = getActiveProject();
    const keepHtml = (p.keep || []).map(x => `<span class="cat-tag keep">✓ ${esc(x)}</span>`).join('');
    const changeHtml = (p.change || []).map(x => `<span class="cat-tag">↻ ${esc(x)}</span>`).join('');
    const wishHtml = (p.wishes || []).map(x => `<span class="cat-tag" style="color:var(--red);border-color:rgba(232,44,33,0.3);background:var(--red-soft);">★ ${esc(x)}</span>`).join('');
    const photosHtml = (p.photos && p.photos.length)
      ? p.photos.map((ph, i) => `
          <div class="ins-photo-card">
            <img src="${ph.dataUrl}" alt="Фото ${i + 1}" />
            <div class="ins-photo-body">
              <div style="font-weight:700;font-family:var(--mono);font-size:11px;color:var(--ink-muted);">ФОТО ${i + 1}</div>
              <div>${ph.comment ? esc(ph.comment) : '<span style="color:var(--ink-soft);">Без комментария</span>'}</div>
              ${ph.tags && ph.tags.length ? `<div class="cat-tags">${ph.tags.map(t => `<span class="cat-tag">${esc(t)}</span>`).join('')}</div>` : ''}
            </div>
          </div>`).join('')
      : `<div style="font-size:12px;color:var(--ink-muted);background:var(--bg);border:1px dashed var(--line-strong);border-radius:12px;padding:12px;">
           К проекту <strong>${esc(p.title)}</strong> пока не прикреплены пользовательские фото.
           <div style="margin-top:8px;"><a href="#upload" class="pill-btn sm">Загрузить свою кухню + фото</a></div>
         </div>`;

    el.innerHTML = `
      <div style="background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;">
        <div style="font-weight:800;font-size:13px;">${esc(p.title)}</div>
        <div class="cat-meta">${p.room.W.toFixed(2)} × ${p.room.L.toFixed(2)} × ${p.room.H.toFixed(2)} м</div>
        ${p.note ? `<div style="font-size:12px;color:var(--ink-muted);">${esc(p.note)}</div>` : ''}
        ${keepHtml ? `<div class="cat-tags">${keepHtml}</div>` : ''}
        ${changeHtml ? `<div class="cat-tags">${changeHtml}</div>` : ''}
        ${wishHtml ? `<div class="cat-tags">${wishHtml}</div>` : ''}
      </div>
      ${photosHtml}
    `;
  }

  // -------------------- 6. PRICING & HUD --------------------
  function renderEstimate() {
    const proj = getActiveProject();
    const est = CAT.computeEstimate(state.cfg, proj.room);
    $('#priceList').innerHTML = est.lines.map(r => `
      <div class="price-row ${r.highlight ? 'highlight' : ''}">
        <div><div class="p-name">${esc(r.name)}</div><div class="p-desc">${esc(r.desc)}</div></div>
        <div class="p-val">≈ ${CAT.formatRub(r.price)}</div>
      </div>`).join('');
    $('#priceTotal').textContent = '≈ ' + CAT.formatRub(est.total);
    $('#insPriceMini').innerHTML = `≈ ${CAT.formatRub(est.total)}<small>ориентир под ключ</small>`;
    const stName = (CAT.STYLES.find(s => s.id === state.styleId) || {}).name || 'Своя сборка';
    $('#priceSummaryStyle').textContent = `${stName}`;
    $('#priceSwatches').innerHTML = [
      state.cfg.upperHex, state.cfg.lowerHex,
      (CAT.COUNTERS[state.cfg.counter] || {}).swatch || '#fff',
      (CAT.WALLPAPERS[state.cfg.wallpaper] || {}).swatch || '#fff',
      state.cfg.sofaHex
    ].map(h => `<span class="rail-sw" style="width:24px;height:24px;background:${h}"></span>`).join('');
  }

  function syncHUD() {
    const p = getActiveProject();
    const stObj = CAT.STYLES.find(s => s.id === state.styleId);
    const area = (p.room.W * p.room.L).toFixed(1);
    const wpName = state.cfg.wallpaper === 'custom' ? 'Свои обои' : (CAT.WALLPAPERS[state.cfg.wallpaper] || CAT.WALLPAPERS.paint).name;
    $('#navProjectMeta').textContent = `${area} м² · ${p.title}`;
    $('#hudPill').textContent = p.builtIn ? (stObj ? stObj.group : 'Микс') : 'Своя кухня';
    $('#hudName').textContent = stObj ? `${stObj.name}` : 'Пользовательский дизайн';
    $('#hudSub').textContent = `${p.room.W.toFixed(2)} × ${p.room.L.toFixed(2)} × ${p.room.H.toFixed(2)} м · ${wpName} · ${state.cfg.tvZone === 'empty' ? 'Под ТВ пусто' : CAT.TV_ZONES[state.cfg.tvZone].name}`;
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
    const p = getActiveProject();
    renderRail();
    renderStylesTab();
    renderColorsTab();
    renderTechTab();
    renderPhotosTab();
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
        oldMode: false,
        room: p.room,
        keepFlags: getKeepFlags(p)
      });
    }
    if (!isCustom || refreshScanImages._afterEng) refreshScanImages();
  }

  // -------------------- 7. 3D VOXEL BOARD, FAQ, EXPORTS --------------------
  const DIGITS = {
    1: ['..0110...','..1110...','...110...','...110...','...110...','...110...','..1111...','.........','.........'],
    2: ['.111110..','.000011..','....011..','..11110..','.11000...','.11000...','.111111..','.........','.........'],
    3: ['..11110..','.000011..','....011..','..11110..','....011..','.000011..','..11110..','.........','.........'],
    4: ['.11..11..','.11..11..','.11..11..','.1111111.','.....11..','.....11..','.....11..','.........','.........']
  };
  const SMILEY = ['..00000..','.0000000.','001000100','001000100','000000000','010000010','.0111110.','.0000000.','..00000..'];
  const CMASK  = ['..XXXXX..','.XXXXXXX.','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','.XXXXXXX.','..XXXXX..'];

  function drawVoxel(elId, pat) {
    const el = $('#' + elId); if (!el) return;
    let h = '';
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++)
      h += `<div class="vx ${CMASK[r][c] === 'X' ? (pat[r][c] === '1' ? 'red' : '') : 'off'}"></div>`;
    el.innerHTML = h;
  }

  function initSteps() {
    drawVoxel('stepVoxel', DIGITS[state.activeStep]);
    drawVoxel('smileyVoxel', SMILEY);
    $$('.step-item').forEach(btn => btn.addEventListener('click', () => {
      const n = +btn.dataset.step; state.activeStep = n;
      $$('.step-item').forEach(b => b.classList.toggle('active', +b.dataset.step === n));
      drawVoxel('stepVoxel', DIGITS[n]);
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
    try {
      const p = btoa(unescape(encodeURIComponent(JSON.stringify({ s: state.styleId, c: state.cfg, l: state.lighting }))));
      return '#cfg=' + p;
    } catch { return '#studio'; }
  }

  function loadShareHash() {
    const h = location.hash;
    if (h.startsWith('#cfg=')) {
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob(h.slice(5)))));
        if (d && d.c) {
          state.styleId = d.s || 'scandi_bw';
          state.cfg = { ...CAT.STYLES[0], wallpaper: 'paint', ...d.c };
          if (d.l === 'day' || d.l === 'evening') state.lighting = d.l;
        }
      } catch {}
    } else if (h.includes('style=')) {
      const p = new URLSearchParams(h.slice(1));
      const f = CAT.STYLES.find(s => s.id === p.get('style'));
      if (f) { state.styleId = f.id; state.cfg = { ...f, wallpaper: f.wallpaper || 'paint' }; }
      if (p.get('wp')) state.cfg.wallpaper = p.get('wp');
      if (p.get('light') === 'day' || p.get('light') === 'evening') state.lighting = p.get('light');
      if (p.get('cam')) state.activeCam = p.get('cam');
    }
  }

  function downloadJSON() {
    const p = getActiveProject();
    const name = ($('#clientName')?.value || '').trim() || p.title;
    const est = CAT.computeEstimate(state.cfg, p.room);
    const out = {
      project: name, date: new Date().toISOString().slice(0, 10),
      style: state.styleId, config: state.cfg, estimate: est,
      userProject: { ...p, title: name, styleId: state.styleId, savedCfg: state.cfg }
    };
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'podbor-kuhon-project.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Сохранён полный проект (.JSON) с фото и пожеланиями');
  }

  function downloadPNG() {
    if (!engine) return;
    const a = document.createElement('a'); a.href = engine.snapshotPNG(); a.download = `kitchen-${state.styleId}.png`; a.click();
    toast('Скриншот 3D сохранён (.PNG)');
  }

  function copyLink() {
    history.replaceState(null, '', encodeShareHash());
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(location.href).then(() => toast('Ссылка на вашу сборку скопирована!'), () => toast('Ссылка обновлена в адресной строке'));
    } else toast('Ссылка обновлена в адресной строке');
  }

  // -------------------- 8. BOOTSTRAP --------------------
  function init() {
    loadShareHash();
    window.HERO_3D.init($('#heroCanvas'));
    initLaserScanner();
    initSteps();
    initFAQ();
    initUploadForm();
    renderCatalog();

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
    setTimeout(refreshScanImages, 120);

    // Custom wallpaper upload
    $('#customWallFile').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      const dataUrl = await compressImage(f, 512, 0.85);
      state.customWallImg = dataUrl;
      state.cfg.wallpaper = 'custom';
      if (engine) engine.setCustomTexture('custom_wall', dataUrl);
      syncAll();
      toast('Ваши обои нанесены на 3D-стены!');
      e.target.value = '';
    });
    $('#btnClearWall').addEventListener('click', () => {
      state.customWallImg = null;
      state.cfg.wallpaper = 'paint';
      if (engine) engine.setCustomTexture('custom_wall', null);
      syncAll();
    });

    // Custom facade texture upload
    $('#customFacadeFile').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      const dataUrl = await compressImage(f, 512, 0.85);
      state.customFacadeImg = dataUrl;
      state.cfg.useCustomFacade = true;
      if (engine) engine.setCustomTexture('custom_facade', dataUrl);
      syncAll();
      toast('Ваша текстура фасада применена!');
      e.target.value = '';
    });
    $('#btnClearFacade').addEventListener('click', () => {
      state.customFacadeImg = null;
      state.cfg.useCustomFacade = false;
      if (engine) engine.setCustomTexture('custom_facade', null);
      syncAll();
    });

    $$('.ins-tab').forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
    $$('[data-cam]').forEach(btn => btn.addEventListener('click', () => {
      state.activeCam = btn.dataset.cam;
      if (engine) engine.setCam(state.activeCam);
      syncToolbar();
    }));

    $('#btnLight').addEventListener('click', () => { state.lighting = state.lighting === 'evening' ? 'day' : 'evening'; syncAll(); });
    $('#btnWalls').addEventListener('click', () => { const ord = ['auto', 'open', 'closed']; state.wallMode = ord[(ord.indexOf(state.wallMode) + 1) % ord.length]; syncAll(); });
    $('#btnDecor').addEventListener('click', () => { state.decor = !state.decor; syncAll(); });
    $('#btnPins').addEventListener('click', () => { state.pins = !state.pins; syncAll(); });
    $('#btnDims').addEventListener('click', () => { state.dims = !state.dims; syncAll(); });
    $('#btnShot').addEventListener('click', downloadPNG);
    $('#btnExportObj').addEventListener('click', () => { if (engine) { engine.exportOBJ(`podbor-kuhon-${state.styleId}.obj`); toast('Экспортирована 3D-модель (.OBJ)'); } });
    $('#btnExportObjFoot').addEventListener('click', () => { if (engine) { engine.exportOBJ(`podbor-kuhon-${state.styleId}.obj`); toast('Экспортирована 3D-модель (.OBJ)'); } });
    $('#btnResetStyle').addEventListener('click', () => applyStyle(state.styleId));
    $('#btnSaveJSON').addEventListener('click', downloadJSON);
    $('#btnCopyLink').addEventListener('click', copyLink);
    $('#btnSaveOBJ').addEventListener('click', () => { if (engine) { engine.exportOBJ(`podbor-kuhon-${state.styleId}.obj`); toast('Экспортирована 3D-модель (.OBJ)'); } });
    $('#btnSavePNG').addEventListener('click', downloadPNG);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
