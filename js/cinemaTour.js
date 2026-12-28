/* ==========================================================================
   CINEMA TOUR ENGINE — «ВЫШЕ ОБЛАКОВ / МОСКВА-СИТИ»
   Полноэкранный автоматизированный и скролл-управляемый кино-тур:
     0: В облаках (золотой рассвет над морем облаков)
     1: Москва-Сити на закате (Эволюция, Федерация, Меркурий, река)
     2: Стеклянный фасад · LEVEL 12/18/28/42 (подсвеченный этаж небоскрёба!)
     3: Строители и бетон (лазерная линия уровня, выбор: освежение / капремонт)
     4: 3D-макет квартиры (белый архитектурный гипс → цветная отделка)
     5: Гостиная (панорамный простор и паркет ёлочкой)
     6: Кухня и столовая (3D-рейки ореха, мрамор Calacatta, LED + Ч/Б вариант)
     7: Прихожая и свет (чистая геометрия с первого шага)
     8: Спальня и ванная (тишина льна, свет, камень → переход в 3D-студию)
   ========================================================================== */

window.CINEMA_TOUR = (() => {
  const FLOOR_MAP = {
    start:     { level: '12', topPct: 74, name: 'СТАРТ',     accent: '#cbd5e1' },
    city:      { level: '18', topPct: 54, name: 'СИТИ',      accent: '#f5b963' },
    atelier:   { level: '28', topPct: 36, name: 'АТЕЛЬЕ',    accent: '#e5a957' },
    penthouse: { level: '42', topPct: 20, name: 'ПЕНТХАУС',  accent: '#d8b46c' }
  };

  const SCENES = [
    {
      id: 'clouds',
      tag: '01 · ВЫШЕ ГОРОДА',
      title: 'Начинаем выше облаков',
      desc: 'Полёт сквозь мягкие облака на закате — от тишины неба к вашему будущему дому.',
      img: 'assets/tour/01_clouds.jpg',
      roomLink: null
    },
    {
      id: 'city',
      tag: '02 · МОСКВА-СИТИ',
      title: 'Силуэты мегаполиса на закате',
      desc: 'Реальные башни Москва-Сити, река и вечерняя подсветка: вдохновляемся масштабом.',
      img: 'assets/tour/02_moscow_city.jpg',
      roomLink: null
    },
    {
      id: 'facade',
      tag: '03 · ВЫБОР ЭТАЖА',
      title: 'Выберите свой этаж и характер',
      desc: 'Светящийся этаж на фасаде меняет стиль всей квартиры: СТАРТ, СИТИ, АТЕЛЬЕ или ПЕНТХАУС.',
      img: 'assets/tour/05_facade_glow.jpg',
      isFacade: true,
      roomLink: null
    },
    {
      id: 'construction',
      tag: '04 · ОТ БЕТОНА',
      title: 'Строители и подготовка пространства',
      desc: 'Вы можете обновить всё с нуля или выбрать «Освежение» без пыли и сноса стен.',
      img: 'assets/tour/06_construction.jpg',
      imgAlt: 'assets/tour/07_bare_room.jpg',
      isConstruction: true,
      roomLink: null
    },
    {
      id: 'dollhouse',
      tag: '05 · 3D-МАКЕТ КВАРТИРЫ',
      title: 'От белого макета к живому цвету',
      desc: 'Вся квартира в разрезе: плавная волна превращает гипсовую модель в тёплый готовый интерьер.',
      isDollhouse: true,
      roomLink: 'custom_plan'
    },
    {
      id: 'living',
      tag: '06 · ГОСТИНАЯ',
      title: 'Свет, паркет ёлочкой и простор',
      desc: 'Мягкие фактуры, продуманная ТВ-зона и живые растения для спокойных вечеров.',
      img: 'assets/tour/09_living.jpg',
      roomLink: 'living'
    },
    {
      id: 'kitchen',
      tag: '07 · КУХНЯ И СТОЛОВАЯ',
      title: 'Ореховые рейки, мрамор и тёплый LED',
      desc: 'Примерьте свой образец №01 в 3D: открывается посудомойка, духовка, СВЧ и холодильник Bosch.',
      img: 'assets/tour/10_kitchen.jpg',
      imgAlt: 'assets/tour/10b_kitchen_bw.jpg',
      isKitchen: true,
      roomLink: 'kitchen'
    },
    {
      id: 'hallway',
      tag: '08 · ПРИХОЖАЯ И СВЕТ',
      title: 'Чистая геометрия с первого шага',
      desc: 'Скульптурные линии потолка, максимум дневного света и лёгкая навигация по квартире.',
      img: 'assets/tour/08_hallway.jpg',
      roomLink: 'hallway'
    },
    {
      id: 'suite',
      tag: '09 · СПАЛЬНЯ И ВАННАЯ',
      title: 'Тишина льна, свет и камень',
      desc: 'Мягкая спальня с подсветкой изголовья и спокойная спа-ванная — теперь настройте всё в 3D!',
      img: 'assets/tour/11_bedroom.jpg',
      imgAlt: 'assets/tour/12_bathroom.jpg',
      isSuite: true,
      roomLink: 'bedroom'
    }
  ];

  function create(root, opts = {}) {
    if (!root) return null;
    const track = root.closest('.tour-track');
    const stage = root.querySelector('.tour-slides');
    const captionCard = root.querySelector('.tour-caption');
    const elTag = root.querySelector('#tourTag');
    const elTitle = root.querySelector('#tourTitle');
    const elDesc = root.querySelector('#tourDesc');
    const elAction = root.querySelector('#tourRoomBtn');
    const elBar = root.querySelector('#tourProgressFill');
    const elPlay = root.querySelector('#btnTourPlay');
    const elNavDots = root.querySelector('#tourDots');
    const elLevelBig = root.querySelector('#tourLevelNum');
    const elLevelName = root.querySelector('#tourLevelName');
    const elFacadeBand = root.querySelector('#tourFacadeBand');
    const elFloorPicker = root.querySelector('#tourFloorBtns');

    let cur = 0;
    let tier = 'city';
    let repairMode = 'full';
    let playing = false;
    let autoTimer = null;
    let wipeTimer = null;
    let subToggle = false;
    let wipePct = 0;

    // Build layered slides once (preloaded, GPU-friendly crossfades + Ken-Burns!)
    stage.innerHTML = SCENES.map((s, i) => {
      if (s.isDollhouse) {
        return `
          <div class="tour-slide tour-dollhouse ${i === 0 ? 'is-active' : ''}" data-idx="${i}">
            <div class="doll-wrap">
              <canvas id="dollClayCanvas" class="doll-canvas" width="960" height="540"></canvas>
              <div id="dollLitClip" class="doll-lit-clip">
                <canvas id="dollLitCanvas" class="doll-canvas" width="960" height="540"></canvas>
              </div>
              <div id="dollLaser" class="doll-laser"></div>
              <span class="doll-lbl left">Белый 3D-макет</span>
              <span class="doll-lbl right">Цветная отделка</span>
            </div>
          </div>`;
      }
      if (s.isFacade) {
        return `
          <div class="tour-slide ${i === 0 ? 'is-active' : ''}" data-idx="${i}">
            <img src="${s.img}" alt="${s.title}" class="tour-img" loading="eager" decoding="async" />
            <div id="tourFacadeBand" class="facade-glow-band" style="top:54%"></div>
            <div class="facade-level-hud">
              <span class="fl-lbl">LEVEL</span>
              <strong id="tourLevelNum">18</strong>
              <small id="tourLevelName">СИТИ</small>
            </div>
          </div>`;
      }
      const altHtml = s.imgAlt
        ? `<img src="${s.imgAlt}" alt="${s.title} — ракурс 2" class="tour-img tour-img-alt" loading="lazy" decoding="async" />`
        : '';
      const laserHtml = s.isConstruction ? `<div class="const-laser-line" aria-hidden="true"></div>` : '';
      return `
        <div class="tour-slide ${i === 0 ? 'is-active' : ''}" data-idx="${i}">
          <img src="${s.img}" alt="${s.title}" class="tour-img" ${i < 3 ? 'loading="eager"' : 'loading="lazy"'} decoding="async" />
          ${altHtml}
          ${laserHtml}
        </div>`;
    }).join('');

    // Re-query dynamic facade nodes
    const bandEl = stage.querySelector('#tourFacadeBand');
    const lvlNumEl = stage.querySelector('#tourLevelNum');
    const lvlNameEl = stage.querySelector('#tourLevelName');
    const dollLitClip = stage.querySelector('#dollLitClip');
    const dollLaser = stage.querySelector('#dollLaser');
    const slides = Array.from(stage.querySelectorAll('.tour-slide'));

    // Build clickable scene dots / chapter strip
    if (elNavDots) {
      elNavDots.innerHTML = SCENES.map((s, i) =>
        `<button type="button" class="tour-dot ${i === 0 ? 'active' : ''}" data-go="${i}" title="${s.tag}">${s.tag.split(' · ')[0]}</button>`
      ).join('');
      elNavDots.querySelectorAll('[data-go]').forEach(btn => {
        btn.addEventListener('click', () => { pause(); go(+btn.dataset.go, true); });
      });
    }

    function setWipe(pct) {
      wipePct = Math.max(0, Math.min(100, pct));
      if (dollLitClip) dollLitClip.style.clipPath = `inset(0 ${(100 - wipePct).toFixed(1)}% 0 0)`;
      if (dollLaser) {
        dollLaser.style.left = wipePct.toFixed(1) + '%';
        dollLaser.style.opacity = (wipePct > 2 && wipePct < 98) ? '1' : '0';
      }
    }

    function runDollhouseWipe() {
      cancelAnimationFrame(wipeTimer);
      const t0 = performance.now();
      const dur = 1900;
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur);
        const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        setWipe(eased * 100);
        if (k < 1) wipeTimer = requestAnimationFrame(tick);
      };
      setWipe(4);
      wipeTimer = requestAnimationFrame(tick);
    }

    function applyTierVisuals() {
      const f = FLOOR_MAP[tier] || FLOOR_MAP.city;
      if (bandEl) {
        bandEl.style.top = f.topPct + '%';
        bandEl.style.setProperty('--band-col', f.accent);
      }
      if (lvlNumEl) lvlNumEl.textContent = f.level;
      if (lvlNameEl) lvlNameEl.textContent = f.name;
      if (elFloorPicker) {
        elFloorPicker.querySelectorAll('[data-tfloor]').forEach(b => b.classList.toggle('active', b.dataset.tfloor === tier));
      }
    }

    function updateCaption(s) {
      if (!captionCard) return;
      captionCard.classList.remove('cap-in');
      void captionCard.offsetWidth;
      if (elTag) elTag.textContent = s.tag;
      if (s.isConstruction && repairMode === 'refresh') {
        if (elTitle) elTitle.textContent = 'Освежение без сноса и пыли';
        if (elDesc) elDesc.textContent = 'Меняем только фасады, свет, обои, шторы и мебель — экономия до 40% и никаких черновых работ.';
      } else {
        if (elTitle) elTitle.textContent = s.title;
        if (elDesc) elDesc.textContent = s.desc;
      }
      if (elAction) {
        if (s.roomLink) {
          elAction.classList.remove('hidden');
          elAction.textContent = s.roomLink === 'custom_plan'
            ? 'Открыть планировку →'
            : (s.roomLink === 'kitchen' ? 'Открыть кухню №01 в 3D →' : 'Открыть комнату в 3D →');
          elAction.dataset.openRoom = s.roomLink;
        } else if (s.isFacade) {
          elAction.classList.remove('hidden');
          elAction.textContent = 'Выбрать уровень ниже ↓';
          elAction.dataset.openRoom = '__tiers';
        } else {
          elAction.classList.add('hidden');
        }
      }
      captionCard.classList.add('cap-in');
    }

    function go(idx, scrollTrack = false) {
      const nextIdx = (idx + SCENES.length) % SCENES.length;
      const changed = nextIdx !== cur || !slides[nextIdx].classList.contains('is-active');
      cur = nextIdx;
      subToggle = false;
      slides.forEach((sl, i) => {
        sl.classList.toggle('is-active', i === cur);
        sl.classList.remove('show-alt');
      });
      if (elNavDots) {
        elNavDots.querySelectorAll('.tour-dot').forEach((d, i) => d.classList.toggle('active', i === cur));
      }
      if (elBar) elBar.style.width = (((cur + 1) / SCENES.length) * 100).toFixed(1) + '%';
      const s = SCENES[cur];
      if (changed) updateCaption(s);
      if (s.isDollhouse) runDollhouseWipe();
      if (s.isFacade) applyTierVisuals();
      if (scrollTrack && track) {
        const total = Math.max(1, track.offsetHeight - window.innerHeight);
        const y = track.offsetTop + (cur / Math.max(1, SCENES.length - 1)) * total;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
      if (opts.onSceneChange) opts.onSceneChange(cur, s);
    }

    function scheduleAuto() {
      clearTimeout(autoTimer);
      if (!playing) return;
      const s = SCENES[cur];
      // Show alternate angle midway through construction / kitchen / suite slides!
      if (s.imgAlt) {
        autoTimer = setTimeout(() => {
          if (!playing) return;
          subToggle = true;
          slides[cur].classList.add('show-alt');
          autoTimer = setTimeout(() => {
            if (!playing) return;
            if (cur >= SCENES.length - 1) { pause(); return; }
            go(cur + 1, false);
            scheduleAuto();
          }, 2400);
        }, 2400);
      } else {
        autoTimer = setTimeout(() => {
          if (!playing) return;
          if (cur >= SCENES.length - 1) { pause(); return; }
          go(cur + 1, false);
          scheduleAuto();
        }, s.isDollhouse ? 3800 : 3400);
      }
    }

    function play() {
      playing = true;
      if (cur >= SCENES.length - 1) go(0, false);
      if (elPlay) elPlay.textContent = '⏸ Пауза';
      scheduleAuto();
    }
    function pause() {
      playing = false;
      clearTimeout(autoTimer);
      if (elPlay) elPlay.textContent = '▶ Авто-тур';
    }

    // Bind toolbar controls
    elPlay?.addEventListener('click', () => playing ? pause() : play());
    root.querySelector('#btnTourPrev')?.addEventListener('click', () => { pause(); go(cur - 1, false); });
    root.querySelector('#btnTourNext')?.addEventListener('click', () => { pause(); go(cur + 1, false); });
    elAction?.addEventListener('click', () => {
      const target = elAction.dataset.openRoom;
      if (target === '__tiers') {
        document.querySelector('#tierPick')?.scrollIntoView({ behavior: 'smooth' });
      } else if (target && opts.onOpenRoom) {
        opts.onOpenRoom(target);
      }
    });
    if (elFloorPicker) {
      elFloorPicker.querySelectorAll('[data-tfloor]').forEach(btn => {
        btn.addEventListener('click', () => {
          tier = btn.dataset.tfloor;
          applyTierVisuals();
          go(2, false); // Jump right to glowing glass facade so user immediately sees their floor light up!
          if (opts.onTierPick) opts.onTierPick(tier);
        });
      });
    }

    // Natural scroll-driven scrub across the sticky cinema track
    let scrollTick = false;
    window.addEventListener('scroll', () => {
      if (!track || playing || scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        const rect = track.getBoundingClientRect();
        const total = Math.max(1, track.offsetHeight - window.innerHeight);
        if (rect.top <= 40 && rect.bottom >= window.innerHeight - 40) {
          const p = Math.max(0, Math.min(1, -rect.top / total));
          const exactIdx = p * (SCENES.length - 1);
          const idx = Math.round(exactIdx);
          const frac = exactIdx - Math.floor(exactIdx);
          if (idx !== cur) go(idx, false);
          // Scrub dollhouse wipe smoothly while scrolling!
          if (SCENES[cur].isDollhouse) setWipe(Math.min(100, Math.max(8, (p * (SCENES.length - 1) - 3.6) * 110)));
          // Toggle alt image halfway through 2-photo scenes
          if (SCENES[cur].imgAlt && idx === Math.floor(exactIdx)) {
            slides[cur].classList.toggle('show-alt', frac > 0.45);
          }
        }
        scrollTick = false;
      });
    }, { passive: true });

    // Pause only if user clicks outside / starts manual scroll on wheel inside stage
    applyTierVisuals();
    go(0, false);

    return {
      play,
      pause,
      go,
      setTier(t) { tier = t; applyTierVisuals(); },
      setRepairMode(m) {
        repairMode = m;
        if (SCENES[cur].isConstruction) updateCaption(SCENES[cur]);
      },
      getDollhouseCanvases() {
        return {
          clay: stage.querySelector('#dollClayCanvas'),
          lit: stage.querySelector('#dollLitCanvas')
        };
      },
      getFloorMeta(t) { return FLOOR_MAP[t] || FLOOR_MAP.city; },
      SCENES
    };
  }

  return { create, SCENES, FLOOR_MAP };
})();
