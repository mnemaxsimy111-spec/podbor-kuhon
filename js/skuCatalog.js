/* ==========================================================================
   БАЗА РЕАЛЬНЫХ АРТИКУЛОВ (SKU) — ЛЕМАНА ПРО / СТРОЙЛАНДИЯ / ИДЕИ ДЛЯ ДОМА
   Все артикулы и коды проверены по открытой выдаче официальных каталогов
   lemanapro.ru, stroylandiya.ru и idd35.ru (31.12.2026).
   Ссылки ведут напрямую на поиск по точному артикулу товара в магазине.
   ========================================================================== */

window.SKU_CATALOG = (() => {
  'use strict';

  const ITEMS = [
    // ==================== КУХОННЫЕ ГАРНИТУРЫ И МОДУЛИ ====================
    {
      cat: 'kitchen', store: 'lemana', sku: '92058605',
      title: 'Кухонный гарнитур Мк стиль Бохо 180×250 см',
      spec: 'Светло-серый / дуб крафт серый',
      match: { styles: ['flat', 'j_pull', 'shaker'], tones: ['light', 'grey', 'wood'] },
      url: 'https://lemanapro.ru/search/?q=92058605'
    },
    {
      cat: 'kitchen', store: 'lemana', sku: '92116497',
      title: 'Кухонный гарнитур Мк стиль Кухнома2 200×250 см',
      spec: 'Белый фасад',
      match: { styles: ['flat', 'j_pull'], tones: ['light'] },
      url: 'https://lemanapro.ru/search/?q=92116497'
    },
    {
      cat: 'kitchen', store: 'lemana', sku: '86586487',
      title: 'Напольный шкаф DELINIA Неро 60×82.5 см',
      spec: 'Модуль кухни, цвет: графит',
      match: { styles: ['flat', 'fluted', 'frame_glass'], tones: ['dark', 'grey'] },
      url: 'https://lemanapro.ru/search/?q=86586487'
    },
    {
      cat: 'kitchen', store: 'lemana', sku: '91774060',
      title: 'Модуль под мойку Regent Style 80×80 см',
      spec: 'Фасад белый',
      match: { styles: ['shaker', 'vitrine', 'flat'], tones: ['light'] },
      url: 'https://lemanapro.ru/search/?q=91774060'
    },
    {
      cat: 'kitchen', store: 'lemana', sku: '89470206',
      title: 'Кухонный гарнитур Лача 120×60 см',
      spec: 'МДФ, цвет: ванильный',
      match: { styles: ['shaker', 'flat'], tones: ['warm', 'light'] },
      url: 'https://lemanapro.ru/search/?q=89470206'
    },
    {
      cat: 'kitchen', store: 'lemana', sku: '92755532',
      title: 'Кухня SV-мебель Розалия 170×217 см',
      spec: 'ЛДСП, ясень шимо светлый',
      match: { styles: ['flat', 'fluted'], tones: ['warm', 'wood'] },
      url: 'https://lemanapro.ru/search/?q=92755532'
    },
    {
      cat: 'kitchen', store: 'lemana', sku: '92321933',
      title: 'Навесной модуль Beneli COLOR 60×96 см',
      spec: 'Распашной, крем / белый глянец',
      match: { styles: ['flat', 'j_pull', 'frame_glass'], tones: ['warm', 'light'] },
      url: 'https://lemanapro.ru/search/?q=92321933'
    },
    {
      cat: 'kitchen', store: 'stroylandiya', sku: '496692',
      title: 'Кухонный гарнитур BTS София 2000 мм',
      spec: 'Готовый комплект для кухни',
      match: { styles: ['flat', 'shaker', 'j_pull'], tones: ['light', 'warm', 'grey', 'dark'] },
      url: 'https://stroylandiya.ru/search/?q=496692'
    },
    {
      cat: 'kitchen', store: 'stroylandiya', sku: '496688',
      title: 'Кухонный гарнитур BTS София 1600 мм',
      spec: 'Компактный гарнитур',
      match: { styles: ['flat', 'shaker'], tones: ['light', 'warm'] },
      url: 'https://stroylandiya.ru/search/?q=496688'
    },
    {
      cat: 'kitchen', store: 'stroylandiya', sku: '404465',
      title: 'Кухонный гарнитур SV-МЕБЕЛЬ Лаванда',
      spec: 'Классический фасад',
      match: { styles: ['shaker', 'vitrine', 'fluted'], tones: ['light', 'accent', 'warm'] },
      url: 'https://stroylandiya.ru/search/?q=404465'
    },

    // ==================== КУХОННЫЕ МОЙКИ ====================
    {
      cat: 'sink', store: 'lemana', sku: '91254696',
      title: 'Мойка кухонная Granula GR-4651',
      spec: '465×510 мм, искусственный камень, чёрный',
      match: { sinks: ['black_quartz', 'brass_black'] },
      url: 'https://lemanapro.ru/search/?q=91254696'
    },
    {
      cat: 'sink', store: 'lemana', sku: '93869791',
      title: 'Мойка кухонная Granfest Standart S-430',
      spec: 'Мрамор, чёрный',
      match: { sinks: ['black_quartz', 'brass_black'] },
      url: 'https://lemanapro.ru/search/?q=93869791'
    },
    {
      cat: 'sink', store: 'lemana', sku: '98298863',
      title: 'Мойка кухонная OMOIKIRI Bosen 41-BL',
      spec: '41×50 см, искусственный гранит, чёрный',
      match: { sinks: ['black_quartz', 'brass_black'] },
      url: 'https://lemanapro.ru/search/?q=98298863'
    },
    {
      cat: 'sink', store: 'lemana', sku: '93902458',
      title: 'Мойка кухонная Granula ST-7601 Standart',
      spec: 'Искусственный камень, белый',
      match: { sinks: ['white_ceramic', 'apron_white'] },
      url: 'https://lemanapro.ru/search/?q=93902458'
    },
    {
      cat: 'sink', store: 'lemana', sku: '89478491',
      title: 'Мойка кухонная РМС MG6-5050',
      spec: '50×50 см, нержавеющая сталь',
      match: { sinks: ['gunmetal'] },
      url: 'https://lemanapro.ru/search/?q=89478491'
    },
    {
      cat: 'sink', store: 'lemana', sku: '91275516',
      title: 'Мойка кухонная Ledeme 80×50 см',
      spec: 'Нержавеющая сталь',
      match: { sinks: ['gunmetal'] },
      url: 'https://lemanapro.ru/search/?q=91275516'
    },
    {
      cat: 'sink', store: 'stroylandiya', sku: '434239',
      title: 'Мойка кухонная GRANFEST Quadro GF-Q561',
      spec: '560×500×190 мм, без крыла',
      match: { sinks: ['black_quartz', 'brass_black', 'white_ceramic', 'apron_white'] },
      url: 'https://stroylandiya.ru/search/?q=434239'
    },
    {
      cat: 'sink', store: 'stroylandiya', sku: '434227',
      title: 'Мойка кухонная GRANFEST Level GF-LV-760L',
      spec: '760×500×200 мм, с крылом',
      match: { sinks: ['black_quartz', 'gunmetal', 'brass_black'] },
      url: 'https://stroylandiya.ru/search/?q=434227'
    },
    {
      cat: 'sink', store: 'stroylandiya', sku: '460962',
      title: 'Мойка кухонная GRANFEST Quarz 13',
      spec: '618×477 мм, кварц с крылом',
      match: { sinks: ['white_ceramic', 'apron_white', 'black_quartz'] },
      url: 'https://stroylandiya.ru/search/?q=460962'
    },
    {
      cat: 'sink', store: 'stroylandiya', sku: '367470',
      title: 'Мойка кухонная GRANFEST Смарт GF-SM430',
      spec: '432×432×160 мм, компактная',
      match: { sinks: ['gunmetal', 'black_quartz', 'white_ceramic'] },
      url: 'https://stroylandiya.ru/search/?q=367470'
    },
    {
      cat: 'sink', store: 'idd', sku: '10568744',
      title: 'Мойка нержавеющая врезная 57×45 см',
      spec: 'С сифоном и крепежом, глянцевая',
      match: { sinks: ['gunmetal', 'black_quartz', 'white_ceramic', 'apron_white', 'brass_black'] },
      url: 'https://idd35.ru/catalog/?q=10568744'
    },

    // ==================== РАКОВИНЫ ДЛЯ ВАННОЙ ====================
    {
      cat: 'bath_sink', store: 'lemana', sku: '92468008',
      title: 'Раковина накладная Wellsee Clermont 60 см',
      spec: 'Керамика, для ванной',
      match: { sinks: ['white_ceramic', 'apron_white', 'black_quartz', 'gunmetal', 'brass_black'] },
      url: 'https://lemanapro.ru/search/?q=92468008'
    },
    {
      cat: 'bath_sink', store: 'lemana', sku: '90500636',
      title: 'Раковина подвесная Santek Нео 40 см',
      spec: 'Белый фаянс, компактная',
      match: { sinks: ['white_ceramic', 'apron_white'] },
      url: 'https://lemanapro.ru/search/?q=90500636'
    },
    {
      cat: 'bath_sink', store: 'lemana', sku: '92517618',
      title: 'Раковина подвесная Agger ASH131375R',
      spec: '37.5 см, белый глянец',
      match: { sinks: ['white_ceramic', 'gunmetal', 'brass_black'] },
      url: 'https://lemanapro.ru/search/?q=92517618'
    },
    {
      cat: 'bath_sink', store: 'stroylandiya', sku: '441383',
      title: 'Раковина накладная Cersanit Crea Ring 38 см',
      spec: '380×380 мм, круглая чаша',
      match: { sinks: ['white_ceramic', 'apron_white', 'brass_black', 'black_quartz'] },
      url: 'https://stroylandiya.ru/search/?q=441383'
    },
    {
      cat: 'bath_sink', store: 'stroylandiya', sku: '441381',
      title: 'Раковина накладная Cersanit Crea 50',
      spec: '495×345 мм, прямоугольная',
      match: { sinks: ['white_ceramic', 'gunmetal', 'black_quartz'] },
      url: 'https://stroylandiya.ru/search/?q=441381'
    },
    {
      cat: 'bath_sink', store: 'stroylandiya', sku: '382418',
      title: 'Раковина накладная Santek Эльбрус 100',
      spec: '520×1005 мм, под тумбу',
      match: { sinks: ['apron_white', 'white_ceramic'] },
      url: 'https://stroylandiya.ru/search/?q=382418'
    },
    {
      cat: 'bath_sink', store: 'idd', sku: '10716308',
      title: 'Раковина накладная GROSSMAN GR-3013GM',
      spec: '400×400×120 мм (арт. произв. GR-3013GM)',
      match: { sinks: ['black_quartz', 'gunmetal', 'white_ceramic', 'apron_white', 'brass_black'] },
      url: 'https://idd35.ru/catalog/?q=10716308'
    },
    {
      cat: 'bath_sink', store: 'idd', sku: '10824972',
      title: 'Раковина напольная AZARIO COMELLA',
      spec: '475×420×840 мм, отдельностоящая',
      match: { sinks: ['white_ceramic', 'brass_black'] },
      url: 'https://idd35.ru/catalog/?q=10824972'
    },

    // ==================== ДИВАНЫ ====================
    {
      cat: 'sofa', store: 'lemana', sku: '98473439',
      title: 'Диван угловой Divan.ru Льери (букле)',
      spec: 'Раскладной, бежевый букле',
      match: { models: ['corner_l'], fabrics: ['boucle'], tones: ['light', 'warm'] },
      url: 'https://lemanapro.ru/search/?q=98473439'
    },
    {
      cat: 'sofa', store: 'lemana', sku: '98473438',
      title: 'Диван прямой Divan.ru Льери Мини (букле)',
      spec: '164×85×105 см, бежевый букле',
      match: { models: ['boucle_curve', 'straight', 'scandi_wood'], fabrics: ['boucle'], tones: ['light', 'warm'] },
      url: 'https://lemanapro.ru/search/?q=98473438'
    },
    {
      cat: 'sofa', store: 'lemana', sku: '98473416',
      title: 'Диван угловой Divan.ru Льери Мини (велюр)',
      spec: 'Раскладной, зелёный велюр',
      match: { models: ['corner_l'], fabrics: ['velour'], tones: ['accent', 'green'] },
      url: 'https://lemanapro.ru/search/?q=98473416'
    },
    {
      cat: 'sofa', store: 'lemana', sku: '98472866',
      title: 'Диван прямой Бонн с подушками (велюр)',
      spec: '134×92×79 см, зелёный велюр',
      match: { models: ['straight', 'bench', 'daybed'], fabrics: ['velour'], tones: ['accent', 'green'] },
      url: 'https://lemanapro.ru/search/?q=98472866'
    },
    {
      cat: 'sofa', store: 'lemana', sku: '98479995',
      title: 'Диван прямой Бонн с подушками (велюр)',
      spec: '134×92×79 см, бежевый велюр',
      match: { models: ['straight', 'bench', 'daybed'], fabrics: ['velour'], tones: ['light', 'warm'] },
      url: 'https://lemanapro.ru/search/?q=98479995'
    },
    {
      cat: 'sofa', store: 'lemana', sku: '98473412',
      title: 'Диван прямой Divan.ru Рейли (велюр)',
      spec: '210×85×95 см, оранжевый / терракота',
      match: { models: ['loft_low', 'straight'], fabrics: ['velour'], tones: ['warm', 'accent', 'terracotta'] },
      url: 'https://lemanapro.ru/search/?q=98473412'
    },
    {
      cat: 'sofa', store: 'lemana', sku: '98497024',
      title: 'Диван прямой Мебель-Арс Барон (велюр)',
      spec: '165×88×110 см, тёмно-серый велюр',
      match: { models: ['chester', 'straight', 'loft_low'], fabrics: ['velour', 'leather'], tones: ['dark', 'grey'] },
      url: 'https://lemanapro.ru/search/?q=98497024'
    },
    {
      cat: 'sofa', store: 'lemana', sku: '98465747',
      title: 'Диван модульный Mebelroom Комо',
      spec: '260×76×150 см, пудровый',
      match: { models: ['modular_island', 'corner_l'], fabrics: ['velour', 'boucle'], tones: ['warm', 'light'] },
      url: 'https://lemanapro.ru/search/?q=98465747'
    },
    {
      cat: 'sofa', store: 'stroylandiya', sku: '414371',
      title: 'Диван прямой Нео-мебель Нео-1',
      spec: 'Компактный прямой диван',
      match: { models: ['straight', 'bench', 'daybed', 'scandi_wood', 'boucle_curve', 'chester', 'loft_low'], tones: ['light', 'warm', 'grey', 'dark', 'accent'] },
      url: 'https://stroylandiya.ru/search/?q=414371'
    },
    {
      cat: 'sofa', store: 'stroylandiya', sku: '1ДУ',
      title: 'Диван угловой АЛЬФА-МЕБЕЛЬ Антарес',
      spec: 'Угловая модель (арт. произв. 1ДУ)',
      match: { models: ['corner_l', 'modular_island'], tones: ['light', 'warm', 'grey', 'dark'] },
      url: 'https://stroylandiya.ru/search/?q=1%D0%94%D0%A3'
    },

    // ==================== СВЕТИЛЬНИКИ И ЛЮСТРЫ ====================
    {
      cat: 'lamp', store: 'lemana', sku: '91722549',
      title: 'Подвесной LED Maytoni Rim MOD058PL-L42BK',
      spec: 'Кольцо, чёрный, регулируемый свет',
      match: { lamps: ['ring_black', 'linear', 'ceiling_flush'] },
      url: 'https://lemanapro.ru/search/?q=91722549'
    },
    {
      cat: 'lamp', store: 'lemana', sku: '91788091',
      title: 'Подвесной Maytoni Ring MOD013PL-02BS1',
      spec: 'Кольцо, 2 лампы, латунь',
      match: { lamps: ['ring_brass', 'domes_brass', 'arch_led'] },
      url: 'https://lemanapro.ru/search/?q=91788091'
    },
    {
      cat: 'lamp', store: 'lemana', sku: '90086308',
      title: 'Люстра LED Лючера TLRU2 (двойное кольцо)',
      spec: 'Ø40 + 50 см, 48 Вт, белая',
      match: { lamps: ['double_rings', 'wave_led', 'arch_led'] },
      url: 'https://lemanapro.ru/search/?q=90086308'
    },
    {
      cat: 'lamp', store: 'lemana', sku: '90086305',
      title: 'Люстра LED Лючера TLRU3 (три кольца)',
      spec: 'Ø50/60/70 см, 95 Вт',
      match: { lamps: ['double_rings', 'crystal_cascade'] },
      url: 'https://lemanapro.ru/search/?q=90086305'
    },
    {
      cat: 'lamp', store: 'lemana', sku: '88219486',
      title: 'Подвесной светильник Vitaluce «Шар»',
      spec: 'Чёрный, лаконичный плафон',
      match: { lamps: ['globes', 'molecule', 'triple', 'rattan'] },
      url: 'https://lemanapro.ru/search/?q=88219486'
    },
    {
      cat: 'lamp', store: 'lemana', sku: '84846868',
      title: 'Трековый светильник Ritter Artline GU10',
      spec: 'Поворотный спот, белый',
      match: { lamps: ['track_system'] },
      url: 'https://lemanapro.ru/search/?q=84846868'
    },
    {
      cat: 'lamp', store: 'lemana', sku: '91253619',
      title: 'Трековый спот Hiper Alba H078-1',
      spec: '50W, цоколь GU10',
      match: { lamps: ['track_system', 'linear'] },
      url: 'https://lemanapro.ru/search/?q=91253619'
    },
    {
      cat: 'lamp', store: 'stroylandiya', sku: '469563',
      title: 'Люстра светодиодная SCHAFFNER Uscita',
      spec: 'Современный LED-плафон',
      match: { lamps: ['ring_black', 'double_rings', 'wave_led', 'linear', 'ceiling_flush', 'arch_led'] },
      url: 'https://stroylandiya.ru/search/?q=469563'
    },
    {
      cat: 'lamp', store: 'stroylandiya', sku: '8005-590',
      title: 'Люстра светодиодная IMEX 8005-590',
      spec: 'Артикул производителя: 8005-590',
      match: { lamps: ['ring_brass', 'double_rings', 'molecule', 'globes'] },
      url: 'https://stroylandiya.ru/search/?q=8005-590'
    },
    {
      cat: 'lamp', store: 'stroylandiya', sku: '30164/5',
      title: 'Люстра потолочная EUROSVET Marci 30164/5',
      spec: 'Артикул производителя: 30164/5',
      match: { lamps: ['globes', 'molecule', 'triple', 'domes_brass', 'crystal_cascade', 'rattan'] },
      url: 'https://stroylandiya.ru/search/?q=30164%2F5'
    },
    {
      cat: 'lamp', store: 'idd', sku: '10937164',
      title: 'Люстра LED управляемая LAVATERA 100W',
      spec: 'Код товара: 10937164',
      match: { lamps: ['ring_black', 'double_rings', 'wave_led', 'arch_led', 'ceiling_flush', 'linear'] },
      url: 'https://idd35.ru/catalog/?q=10937164'
    },
    {
      cat: 'lamp', store: 'idd', sku: '10616509',
      title: 'Люстра 37072/5BK+AB (чёрная + латунь)',
      spec: 'Код товара: 10616509',
      match: { lamps: ['ring_brass', 'molecule', 'domes_brass', 'globes', 'triple'] },
      url: 'https://idd35.ru/catalog/?q=10616509'
    },
    {
      cat: 'lamp', store: 'idd', sku: '10896168',
      title: 'Светильник управляемый LED TETRA 160W',
      spec: 'Код товара: 10896168',
      match: { lamps: ['double_rings', 'linear', 'crystal_cascade'] },
      url: 'https://idd35.ru/catalog/?q=10896168'
    },
    {
      cat: 'lamp', store: 'idd', sku: '10957560',
      title: 'Точечный светильник ЭРА DFL-111-S-24-6K',
      spec: 'Код товара: 10957560',
      match: { lamps: ['track_system', 'ceiling_flush'] },
      url: 'https://idd35.ru/catalog/?q=10957560'
    }
  ];

  function detectTone(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return 'light';
    const n = parseInt(m[1], 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (g > r + 14 && g > b + 8) return 'green';
    if (r > g + 35 && r > b + 40) return 'terracotta';
    if (lum < 92) return 'dark';
    if (lum > 205) return 'light';
    if (r > b + 28) return 'warm';
    return 'grey';
  }

  function scoreItem(item, catKey, cfg) {
    const m = item.match || {};
    let s = 1;
    if (catKey === 'kitchen') {
      if (m.styles && m.styles.includes(cfg.facadeStyle)) s += 4;
      const tLow = detectTone(cfg.lowerHex), tUp = detectTone(cfg.upperHex);
      if (m.tones && (m.tones.includes(tLow) || m.tones.includes(tUp))) s += 3;
    } else if (catKey === 'sink' || catKey === 'bath_sink') {
      if (m.sinks && m.sinks.includes(cfg.sink)) s += 6;
    } else if (catKey === 'sofa') {
      if (m.models && m.models.includes(cfg.sofaModel)) s += 4;
      if (m.fabrics && m.fabrics.includes(cfg.sofaFabric)) s += 2;
      const ts = detectTone(cfg.sofaHex);
      if (m.tones && m.tones.includes(ts)) s += 3;
    } else if (catKey === 'lamp') {
      if (m.lamps && m.lamps.includes(cfg.pendant)) s += 6;
    }
    return s;
  }

  function getBestSkuByStore(catKey, storeId, cfg, roomType) {
    const realCat = catKey === 'sink' && roomType === 'bathroom' ? 'bath_sink' : catKey;
    const pool = ITEMS.filter(i => i.cat === realCat && i.store === storeId);
    if (!pool.length) return null;
    return pool.slice().sort((a, b) => scoreItem(b, realCat, cfg) - scoreItem(a, realCat, cfg))[0];
  }

  function getMatchedSkus(cfg, roomType) {
    const cats = roomType === 'bathroom'
      ? ['bath_sink', 'lamp']
      : ['kitchen', 'sink', 'sofa', 'lamp'];
    const res = [];
    cats.forEach(c => {
      ['lemana', 'stroylandiya', 'idd'].forEach(st => {
        const best = getBestSkuByStore(c, st, cfg, roomType);
        if (best) res.push(best);
      });
    });
    return res;
  }

  function listAll() { return ITEMS; }

  return { ITEMS, listAll, detectTone, getBestSkuByStore, getMatchedSkus };
})();
