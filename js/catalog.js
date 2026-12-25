/* ==========================================================================
   КАТАЛОГ КУХОНЬ И ПАЛИТР — «подбор кухонь»
   Сейчас загружена 1 кухня (Проект №01 — ваша кухня 10.4 м²).
   Архитектура позволяет добавлять новые проекты прямо в массив PROJECTS.
   ========================================================================== */

window.KITCHEN_CATALOG = (() => {
  const PROJECTS = [
    {
      id: 'kitchen-01',
      code: 'ПРОЕКТ №01',
      title: 'Кухня 10.4 м² (2.85 × 3.65 × 2.58 м)',
      subtitle: 'Панельный дом · выход на балкон · вентканал у окна',
      room: { W: 2.85, H: 2.58, L: 3.65 },
      kept: ['Холодильник Bosch (белый)', 'Стол под серый мрамор', 'Телевизор в белой рамке'],
      removed: ['Маленький холодильник → на балкон', 'Старый комод у окна', 'Обои, гарнитур, мойка, плита, шторы, диван, свет'],
      note: 'Под телевизором оставлено пустое место по умолчанию (дополнительные модули можно включить во вкладке «Конструктор»).',
      active: true
    }
  ];

  // 20 rich curated facade/furniture colors + hex customizer
  const FACADE_COLORS = [
    { id: 'snow',       name: 'Снежный белый',      hex: '#f5f5f3', rough: 0.34 },
    { id: 'ivory',      name: 'Тёплый айвори',      hex: '#eeeae0', rough: 0.38 },
    { id: 'cashmere',   name: 'Кашемир',            hex: '#cfc6ba', rough: 0.44 },
    { id: 'greige',     name: 'Грейдж / тауп',      hex: '#b0a79b', rough: 0.46 },
    { id: 'latte',      name: 'Латте',              hex: '#9d8772', rough: 0.46 },
    { id: 'sand',       name: 'Песочный камень',    hex: '#d9ccb8', rough: 0.44 },
    { id: 'sage',       name: 'Шалфей',             hex: '#7e917e', rough: 0.46 },
    { id: 'olive',      name: 'Олива',              hex: '#5d6b50', rough: 0.46 },
    { id: 'emerald',    name: 'Изумруд',            hex: '#1f4e45', rough: 0.42 },
    { id: 'mist_blue',  name: 'Пыльно-голубой',     hex: '#89a0b2', rough: 0.45 },
    { id: 'indigo',     name: 'Морской индиго',     hex: '#1e2f4d', rough: 0.42 },
    { id: 'petrol',     name: 'Петроль',            hex: '#224552', rough: 0.42 },
    { id: 'powder',     name: 'Пудровый кварц',     hex: '#cfb0ab', rough: 0.44 },
    { id: 'terracotta', name: 'Терракота',          hex: '#a95d46', rough: 0.48 },
    { id: 'burgundy',   name: 'Бордо / мерло',      hex: '#59232c', rough: 0.44 },
    { id: 'light_grey', name: 'Светлый графит',     hex: '#9ea3a9', rough: 0.44 },
    { id: 'graphite',   name: 'Графит',             hex: '#3b3e44', rough: 0.48 },
    { id: 'anthracite', name: 'Антрацит',           hex: '#27292e', rough: 0.48 },
    { id: 'matte_blk',  name: 'Матовый чёрный',     hex: '#181a1d', rough: 0.50 },
    { id: 'walnut',     name: 'Тёмный орех (шпон)', hex: '#5b3f2b', rough: 0.52, tex: 'wood_walnut' }
  ];

  const SOFA_COLORS = [
    { id: 's_black',      name: 'Чёрный велюр',       hex: '#222428' },
    { id: 's_graphite',   name: 'Графит',             hex: '#3e4249' },
    { id: 's_ivory',      name: 'Букле айвори',       hex: '#ece9e2' },
    { id: 's_cashmere',   name: 'Кашемир',            hex: '#c7beb2' },
    { id: 's_sage',       name: 'Шалфей',             hex: '#6d8270' },
    { id: 's_emerald',    name: 'Изумруд',            hex: '#1d4c43' },
    { id: 's_navy',       name: 'Индиго',             hex: '#213352' },
    { id: 's_terracotta', name: 'Терракота',          hex: '#a25641' },
    { id: 's_caramel',    name: 'Карамель',           hex: '#9a6b48' },
    { id: 's_rose',       name: 'Пыльная роза',       hex: '#bfa09c' },
    { id: 's_charcoal',   name: 'Антрацит',           hex: '#2b2d31' },
    { id: 's_cream',      name: 'Сливочный',          hex: '#f1eee6' }
  ];

  const CURTAIN_COLORS = [
    { id: 'c_black',     name: 'Чёрный блэкаут',  hex: '#1f2125' },
    { id: 'c_graphite',  name: 'Графит',          hex: '#464950' },
    { id: 'c_milk',      name: 'Молочный',        hex: '#eceae3' },
    { id: 'c_linen',     name: 'Лён натуральный', hex: '#c8beae' },
    { id: 'c_sage',      name: 'Шалфей',          hex: '#7d8e7c' },
    { id: 'c_navy',      name: 'Индиго',          hex: '#243550' },
    { id: 'c_terracotta',name: 'Терракота',       hex: '#9a5946' },
    { id: 'c_emerald',   name: 'Изумруд',         hex: '#244d45' }
  ];

  const WALL_COLORS = [
    { id: 'w_pure',     name: 'Белоснежный',     hex: '#f3f3f1' },
    { id: 'w_warm',     name: 'Тёплый белый',    hex: '#efede7' },
    { id: 'w_cream',    name: 'Кашемир',         hex: '#e2dcd2' },
    { id: 'w_concrete', name: 'Светлый бетон',   hex: '#d5d6d8' },
    { id: 'w_sage',     name: 'Мягкий шалфей',   hex: '#d4dcd3' },
    { id: 'w_graphite', name: 'Серый графит',    hex: '#575b62' }
  ];

  // Rich Wallpapers & Wall Finishes (procedural 3D textures + custom photo upload!)
  const WALLPAPERS = {
    paint:         { id: 'paint',         name: 'Покраска (гладкие)', tex: 'white',          scale: 1.0, swatch: '#f3f2ee', priceDelta: 0 },
    wp_geom:       { id: 'wp_geom',       name: 'Геометрия Ч/Б',      tex: 'wp_geom',        scale: 0.9, swatch: '#e5e4e0', priceDelta: 14000 },
    wp_stripes:    { id: 'wp_stripes',    name: 'Полоска классика',   tex: 'wp_stripes',     scale: 0.95,swatch: '#e8e5de', priceDelta: 13000 },
    wp_leaves:     { id: 'wp_leaves',     name: 'Листья Ч/Б',         tex: 'wp_leaves',      scale: 0.85,swatch: '#dfe1df', priceDelta: 16000 },
    wp_marble:     { id: 'wp_marble',     name: 'Мраморные обои',     tex: 'wp_marble',      scale: 0.70,swatch: '#eaebed', priceDelta: 18000 },
    wp_plaster:    { id: 'wp_plaster',    name: 'Венециан. штукатурка',tex:'wp_plaster',     scale: 0.90,swatch: '#dad6ce', priceDelta: 22000 },
    wp_brick_white:{ id: 'wp_brick_white',name: 'Белый кирпич лофт',  tex: 'wp_brick_white', scale: 1.05,swatch: '#eae9e5', priceDelta: 24000 },
    wp_brick_dark: { id: 'wp_brick_dark', name: 'Графитовый кирпич',  tex: 'wp_brick_dark',  scale: 1.05,swatch: '#43464d', priceDelta: 26000 },
    wp_arches:     { id: 'wp_arches',     name: 'Сканди-арки',        tex: 'wp_arches',      scale: 0.75,swatch: '#ebe6dc', priceDelta: 17000 },
    wp_terrazzo:   { id: 'wp_terrazzo',   name: 'Терраццо обои',      tex: 'wp_terrazzo',    scale: 1.00,swatch: '#e6e2da', priceDelta: 16000 },
    wp_slats_wood: { id: 'wp_slats_wood', name: 'Деревянные рейки',   tex: 'wp_slats_wood',  scale: 1.35,swatch: '#a98562', priceDelta: 32000 },
    wp_slats_dark: { id: 'wp_slats_dark', name: 'Чёрные 3D-рейки',    tex: 'slats',          scale: 1.45,swatch: '#2a2c31', priceDelta: 34000 }
  };

  // Wishlist tags & choices for user-uploaded kitchens
  const PHOTO_TAGS = ['Оставить', 'Заменить', 'Убрать', 'Холодильник', 'Стол', 'ТВ', 'Раковина', 'Плита', 'Окно', 'Дверь', 'Обои'];
  const KEEP_OPTIONS = ['Большой холодильник', 'Обеденный стол', 'Телевизор', 'Стулья / диван', 'Посудомойка', 'Плита / духовка', 'Дверь', 'Пол'];
  const CHANGE_OPTIONS = ['Весь гарнитур', 'Обои / стены', 'Фартук и столешница', 'Раковина и смеситель', 'Плита и вытяжка', 'Шторы и свет', 'Пол', 'Диван / стулья'];
  const WISH_OPTIONS = ['Подсветка фартука', 'Шкафы до потолка', 'Пусто под ТВ', 'Пенал с духовкой', 'Без ручек (Gola)', 'Стеклянные витрины', 'Посудомойка 60 см', 'Больше выдвижных ящиков'];

  const FACADE_STYLES = {
    flat:     { id: 'flat',     name: 'Гладкий мат',         priceDelta: 0 },
    shaker:   { id: 'shaker',   name: 'Филёнка (классика)',  priceDelta: 42000 },
    fluted:   { id: 'fluted',   name: '3D-рейки (фрезеровка)', priceDelta: 56000 },
    vitrine:  { id: 'vitrine',  name: 'Филёнка + витрины',   priceDelta: 68000 }
  };

  const HANDLES = {
    gola_black: { id: 'gola_black', name: 'Gola чёрный',     hex: '#121316', metal: 0.5, rough: 0.36, type: 'gola', priceDelta: 18000 },
    gola_brass: { id: 'gola_brass', name: 'Gola латунь',     hex: '#b89452', metal: 0.85, rough: 0.25, type: 'gola', priceDelta: 26000 },
    gola_white: { id: 'gola_white', name: 'Gola белый',      hex: '#ecece8', metal: 0.3, rough: 0.40, type: 'gola', priceDelta: 18000 },
    bar_black:  { id: 'bar_black',  name: 'Ручки чёрн. мат', hex: '#141518', metal: 0.65, rough: 0.30, type: 'bar', priceDelta: 9000 },
    bar_brass:  { id: 'bar_brass',  name: 'Ручки латунь',    hex: '#c39a51', metal: 0.88, rough: 0.22, type: 'bar', priceDelta: 16000 },
    bar_chrome: { id: 'bar_chrome', name: 'Ручки хром',      hex: '#c5cad1', metal: 0.90, rough: 0.18, type: 'bar', priceDelta: 11000 }
  };

  const COUNTERS = {
    calacatta:    { id: 'calacatta',    name: 'Мрамор Calacatta',  tex: 'calacatta',    rough: 0.24, thick: 0.038, scale: 1.15, swatch: '#eef0f2', price: 68000 },
    white_quartz: { id: 'white_quartz', name: 'Белый кварц',       tex: 'white_quartz', rough: 0.20, thick: 0.038, scale: 1.0,  swatch: '#f4f4f1', price: 74000 },
    nero:         { id: 'nero',         name: 'Nero Marquina',     tex: 'nero_marquina',rough: 0.22, thick: 0.038, scale: 1.15, swatch: '#1c1e22', price: 72000 },
    black_slim:   { id: 'black_slim',   name: 'Чёрный HPL 20 мм',  tex: 'black_matte',  rough: 0.42, thick: 0.020, scale: 1.25, swatch: '#1a1b1f', price: 54000 },
    travertine:   { id: 'travertine',   name: 'Травертин',         tex: 'travertine',   rough: 0.44, thick: 0.038, scale: 1.1,  swatch: '#d9cbb6', price: 78000 },
    concrete:     { id: 'concrete',     name: 'Микроцемент',       tex: 'concrete',     rough: 0.56, thick: 0.038, scale: 1.0,  swatch: '#9ca0a6', price: 58000 },
    oak_warm:     { id: 'oak_warm',     name: 'Тёплый дуб',        tex: 'oak_warm',     rough: 0.50, thick: 0.038, scale: 1.0,  swatch: '#b88f64', price: 49000 },
    walnut:       { id: 'walnut',       name: 'Тёмный орех',       tex: 'wood_walnut',  rough: 0.46, thick: 0.038, scale: 1.0,  swatch: '#5a3f2b', price: 62000 }
  };

  const BACKSPLASHES = {
    calacatta:    { id: 'calacatta',    name: 'Мрамор Calacatta',  tex: 'calacatta',     rough: 0.20, scale: 1.25, swatch: '#eff1f3', price: 34000 },
    subway_white: { id: 'subway_white', name: 'Белый кабанчик',    tex: 'subway_white',  rough: 0.16, scale: 0.90, swatch: '#f6f6f6', price: 24000 },
    subway_black: { id: 'subway_black', name: 'Чёрный кабанчик',   tex: 'subway_black',  rough: 0.18, scale: 0.90, swatch: '#222428', price: 26000 },
    subway_sage:  { id: 'subway_sage',  name: 'Плитка шалфей',     tex: 'subway_sage',   rough: 0.18, scale: 0.90, swatch: '#7e917e', price: 28000 },
    nero:         { id: 'nero',         name: 'Nero Marquina',     tex: 'nero_marquina', rough: 0.18, scale: 1.25, swatch: '#1d1f23', price: 36000 },
    white_quartz: { id: 'white_quartz', name: 'Белый глянец',      tex: 'white_quartz',  rough: 0.14, scale: 1.10, swatch: '#f3f4f6', price: 32000 },
    travertine:   { id: 'travertine',   name: 'Травертин',         tex: 'travertine',    rough: 0.36, scale: 1.15, swatch: '#d8cab4', price: 38000 },
    terrazzo:     { id: 'terrazzo',     name: 'Терраццо',          tex: 'terrazzo',      rough: 0.30, scale: 1.15, swatch: '#dfd9d0', price: 35000 }
  };

  const FLOORS = {
    oak_grey:       { id: 'oak_grey',       name: 'Светло-серый дуб',  tex: 'oak_grey',       rough: 0.56, scale: 1.25, swatch: '#b9b4ac', price: 36000 },
    oak_white:      { id: 'oak_white',      name: 'Белёный ясень',     tex: 'oak_white',      rough: 0.52, scale: 1.25, swatch: '#dcd9d2', price: 38000 },
    oak_warm:       { id: 'oak_warm',       name: 'Тёплый дуб',        tex: 'oak_warm',       rough: 0.50, scale: 1.20, swatch: '#ba9267', price: 40000 },
    wood_walnut:    { id: 'wood_walnut',    name: 'Тёмный орех',       tex: 'wood_walnut',    rough: 0.48, scale: 1.20, swatch: '#614530', price: 46000 },
    porcelain_grey: { id: 'porcelain_grey', name: 'Керамогранит 60×60',tex: 'porcelain_grey', rough: 0.40, scale: 1.20, swatch: '#c7c9cc', price: 44000 },
    checker_bw:     { id: 'checker_bw',     name: 'Ч/Б шахматка',      tex: 'checker_bw',     rough: 0.24, scale: 0.85, swatch: '#2b2b2e', price: 48000 },
    terrazzo:       { id: 'terrazzo',       name: 'Терраццо',          tex: 'terrazzo',       rough: 0.32, scale: 1.00, swatch: '#d9d4cb', price: 52000 }
  };

  const SINKS = {
    black_quartz:  { id: 'black_quartz',  name: 'Чёрный кварц',      basin: '#0e0f11', bRough: 0.72, bMetal: 0.04, faucet: '#141518', fMetal: 0.55, fRough: 0.32, swatch: '#1c1d20', price: 24000 },
    white_ceramic: { id: 'white_ceramic', name: 'Белая керамика',    basin: '#f0f0ed', bRough: 0.22, bMetal: 0.02, faucet: '#141518', fMetal: 0.50, fRough: 0.30, swatch: '#f2f2ef', price: 29000 },
    gunmetal:      { id: 'gunmetal',      name: 'Графит / сталь',    basin: '#3d4148', bRough: 0.34, bMetal: 0.72, faucet: '#aeb4bc', fMetal: 0.88, fRough: 0.20, swatch: '#565a61', price: 26000 },
    apron_white:   { id: 'apron_white',   name: 'Белая накладная',   basin: '#f2f2ef', bRough: 0.22, bMetal: 0.02, faucet: '#141518', fMetal: 0.50, fRough: 0.30, apron: true, swatch: '#eaeae6', price: 36000 },
    brass_black:   { id: 'brass_black',   name: 'Чёрная + латунь',   basin: '#0f1012', bRough: 0.70, bMetal: 0.05, faucet: '#c39a51', fMetal: 0.88, fRough: 0.22, swatch: '#c39a51', price: 32000 }
  };

  const STOVES = {
    under: { id: 'under', name: 'Духовка внизу',  priceDelta: 0 },
    tower: { id: 'tower', name: 'Пенал у окна',   priceDelta: 48000 }
  };

  const HOODS = {
    angled_black: { id: 'angled_black', name: 'Наклонная чёрная',   color: '#141518', price: 24000 },
    angled_white: { id: 'angled_white', name: 'Наклонная белая',    color: '#f2f2f0', price: 25000 },
    integrated:   { id: 'integrated',   name: 'Скрытая встроенная', color: '#27292e', price: 18000 },
    chimney:      { id: 'chimney',      name: 'Т-образная лофт',    color: '#1a1b1f', price: 29000 }
  };

  const PENDANTS = {
    ring_black: { id: 'ring_black', name: 'Кольцо чёрное',    price: 18000 },
    ring_brass: { id: 'ring_brass', name: 'Кольцо латунь',    price: 22000 },
    globes:     { id: 'globes',     name: 'Опаловые шары',    price: 24000 },
    linear:     { id: 'linear',     name: 'Линейный LED бар', price: 19000 },
    triple:     { id: 'triple',     name: 'Трио куполов',     price: 21000 }
  };

  const TV_ZONES = {
    empty:     { id: 'empty',     name: 'Пусто (свободно)', price: 0 },
    console:   { id: 'console',   name: 'Парящая консоль',  price: 24000 },
    lshape:    { id: 'lshape',    name: 'Угол под ТВ',      price: 46000 },
    slats:     { id: 'slats',     name: 'Рейки + полка',    price: 29000 },
    coffeebar: { id: 'coffeebar', name: 'Кофе-бар',         price: 34000 }
  };

  // 12 COMPLETE CURATED DESIGN STYLES — ALL keep TV zone EMPTY by default per user's mom's request!
  const STYLES = [
    {
      id: 'scandi_bw',
      group: 'Ч/Б',
      name: 'Сканди-Монохром',
      short: 'Белый верх, чёрный низ Gola, Calacatta и чёрная кварцевая мойка.',
      upperHex: '#f5f5f3', lowerHex: '#1f2125', mezzHex: '#f5f5f3',
      facadeStyle: 'flat', handle: 'gola_black',
      counter: 'calacatta', backsplash: 'calacatta', floor: 'oak_grey',
      sink: 'black_quartz', stove: 'under', hood: 'angled_black', pendant: 'ring_black',
      sofaHex: '#25272c', cushionHex: '#efefef', chairHex: '#f1f1ee',
      curtainHex: '#222428', wallHex: '#f1f0ec', wallAccent: 'clean', tvZone: 'empty'
    },
    {
      id: 'neo_bw',
      group: 'Ч/Б',
      name: 'Неоклассика Ч/Б',
      short: 'Филёнка со стеклянными витринами, кабанчик, накладная мойка и шахматка.',
      upperHex: '#f1efe9', lowerHex: '#202227', mezzHex: '#f1efe9',
      facadeStyle: 'vitrine', handle: 'bar_black',
      counter: 'white_quartz', backsplash: 'subway_white', floor: 'checker_bw',
      sink: 'apron_white', stove: 'under', hood: 'integrated', pendant: 'globes',
      sofaHex: '#eae7df', cushionHex: '#222428', chairHex: '#23252a',
      curtainHex: '#1d1f23', wallHex: '#f0eee9', wallpaper: 'wp_stripes', wallAccent: 'boiserie', tvZone: 'empty'
    },
    {
      id: 'loft_bw',
      group: 'Ч/Б',
      name: 'Графит-Лофт',
      short: 'Пенал с духовкой и СВЧ у окна, чёрный Nero Marquina и керамогранит.',
      upperHex: '#2a2c31', lowerHex: '#1a1c20', mezzHex: '#f4f4f2',
      facadeStyle: 'flat', handle: 'gola_black',
      counter: 'calacatta', backsplash: 'nero', floor: 'porcelain_grey',
      sink: 'gunmetal', stove: 'tower', hood: 'chimney', pendant: 'linear',
      sofaHex: '#232529', cushionHex: '#5a5d64', chairHex: '#35383f',
      curtainHex: '#1c1d20', wallHex: '#e7e8ea', wallpaper: 'wp_brick_white', wallAccent: 'clean', tvZone: 'empty'
    },
    {
      id: 'total_white',
      group: 'Ч/Б',
      name: 'Тотал Белый Контур',
      short: 'Максимум света: белый мат с чёрным Gola, тонкой чёрной HPL 20 мм.',
      upperHex: '#f7f7f6', lowerHex: '#f5f5f3', mezzHex: '#f7f7f6',
      facadeStyle: 'flat', handle: 'gola_black',
      counter: 'black_slim', backsplash: 'white_quartz', floor: 'oak_white',
      sink: 'black_quartz', stove: 'under', hood: 'integrated', pendant: 'triple',
      sofaHex: '#f0efe9', cushionHex: '#1c1d21', chairHex: '#1e2024',
      curtainHex: '#292b30', wallHex: '#f4f4f2', wallAccent: 'clean', tvZone: 'empty'
    },
    {
      id: 'sage_piemonte',
      group: 'Природа',
      name: 'Пьемонт Шалфей',
      short: 'Спокойный матовый шалфей, тёплый травертин, латунная фурнитура.',
      upperHex: '#f2efe7', lowerHex: '#7e917e', mezzHex: '#f2efe7',
      facadeStyle: 'shaker', handle: 'bar_brass',
      counter: 'travertine', backsplash: 'subway_sage', floor: 'oak_warm',
      sink: 'brass_black', stove: 'under', hood: 'integrated', pendant: 'ring_brass',
      sofaHex: '#c9c1b5', cushionHex: '#6c806c', chairHex: '#6e816e',
      curtainHex: '#c9bfb0', wallHex: '#efeae0', wallAccent: 'boiserie', tvZone: 'empty'
    },
    {
      id: 'cashmere_walnut',
      group: 'Тёплые',
      name: 'Кашемир и Орех',
      short: 'Тёплый кашемир, шпон тёмного ореха, пенал с техникой и травертин.',
      upperHex: '#cfc6ba', lowerHex: '#5b3f2b', mezzHex: '#cfc6ba',
      facadeStyle: 'fluted', handle: 'gola_brass',
      counter: 'travertine', backsplash: 'travertine', floor: 'oak_warm',
      sink: 'brass_black', stove: 'tower', hood: 'integrated', pendant: 'ring_brass',
      sofaHex: '#c7beb2', cushionHex: '#5f432f', chairHex: '#5a402e',
      curtainHex: '#bfb4a4', wallHex: '#ece6dc', wallAccent: 'clean', tvZone: 'empty'
    },
    {
      id: 'indigo_marine',
      group: 'Акцент',
      name: 'Морской Индиго',
      short: 'Глубокий синий низ, белоснежный верх, хром и белый кварц.',
      upperHex: '#f4f5f6', lowerHex: '#1e2f4d', mezzHex: '#f4f5f6',
      facadeStyle: 'vitrine', handle: 'bar_chrome',
      counter: 'white_quartz', backsplash: 'subway_white', floor: 'oak_grey',
      sink: 'gunmetal', stove: 'under', hood: 'angled_white', pendant: 'globes',
      sofaHex: '#243656', cushionHex: '#edece8', chairHex: '#ecebe7',
      curtainHex: '#23344f', wallHex: '#f0f1f2', wallAccent: 'boiserie', tvZone: 'empty'
    },
    {
      id: 'emerald_deco',
      group: 'Акцент',
      name: 'Изумруд Ар-Деко',
      short: 'Бархатный изумруд, латунь, мрамор Calacatta и эффектный диван.',
      upperHex: '#f3efe6', lowerHex: '#1f4e45', mezzHex: '#1f4e45',
      facadeStyle: 'fluted', handle: 'bar_brass',
      counter: 'calacatta', backsplash: 'calacatta', floor: 'wood_walnut',
      sink: 'brass_black', stove: 'under', hood: 'integrated', pendant: 'ring_brass',
      sofaHex: '#1f4e45', cushionHex: '#d8b774', chairHex: '#1f4e45',
      curtainHex: '#214b42', wallHex: '#efebe2', wallAccent: 'boiserie', tvZone: 'empty'
    },
    {
      id: 'terracotta_milan',
      group: 'Тёплые',
      name: 'Терракота Милан',
      short: 'Пыльная терракота, терраццо, тёплый бетон и чёрный металл.',
      upperHex: '#e9dfd2', lowerHex: '#a95d46', mezzHex: '#e9dfd2',
      facadeStyle: 'flat', handle: 'gola_black',
      counter: 'travertine', backsplash: 'terrazzo', floor: 'terrazzo',
      sink: 'black_quartz', stove: 'under', hood: 'angled_black', pendant: 'triple',
      sofaHex: '#a35742', cushionHex: '#ece6dc', chairHex: '#2b2d31',
      curtainHex: '#c7bcae', wallHex: '#ede7de', wallAccent: 'clean', tvZone: 'empty'
    },
    {
      id: 'nordic_oak',
      group: 'Природа',
      name: 'Нордик Дуб и Бетон',
      short: 'Светлые 3D-рейки, столешница микроцемент, белёный ясень и чёрные детали.',
      upperHex: '#f3f3f1', lowerHex: '#b89267', mezzHex: '#f3f3f1',
      facadeStyle: 'fluted', handle: 'gola_black',
      counter: 'concrete', backsplash: 'subway_white', floor: 'oak_white',
      sink: 'black_quartz', stove: 'tower', hood: 'chimney', pendant: 'linear',
      sofaHex: '#d5cfc6', cushionHex: '#27292e', chairHex: '#26282d',
      curtainHex: '#cac3b8', wallHex: '#efefec', wallpaper: 'wp_arches', wallAccent: 'clean', tvZone: 'empty'
    },
    {
      id: 'powder_quartz',
      group: 'Тёплые',
      name: 'Пудровый Кварц',
      short: 'Нежный пудровый низ, айвори верх, чёрные акценты и мрамор Calacatta.',
      upperHex: '#f4f1ec', lowerHex: '#cfb0ab', mezzHex: '#f4f1ec',
      facadeStyle: 'shaker', handle: 'bar_black',
      counter: 'calacatta', backsplash: 'white_quartz', floor: 'oak_white',
      sink: 'white_ceramic', stove: 'under', hood: 'angled_white', pendant: 'globes',
      sofaHex: '#c5a8a3', cushionHex: '#f3f0eb', chairHex: '#2b2c30',
      curtainHex: '#ece8e1', wallHex: '#f3f0ec', wallAccent: 'boiserie', tvZone: 'empty'
    },
    {
      id: 'japandi_dark',
      group: 'Тёмные',
      name: 'Угольный Джапанди',
      short: 'Тёмный орех и уголь, чёрный кабанчик, тёплый пол и пенал у окна.',
      upperHex: '#27292e', lowerHex: '#5b3f2b', mezzHex: '#27292e',
      facadeStyle: 'fluted', handle: 'gola_black',
      counter: 'nero', backsplash: 'subway_black', floor: 'oak_warm',
      sink: 'black_quartz', stove: 'tower', hood: 'chimney', pendant: 'linear',
      sofaHex: '#282a2f', cushionHex: '#b89468', chairHex: '#27292d',
      curtainHex: '#2f3238', wallHex: '#e2e0db', wallpaper: 'wp_plaster', wallAccent: 'clean', tvZone: 'empty'
    }
  ];

  function hexToRGB(hex) {
    const clean = hex.replace('#', '');
    const n = parseInt(clean.length === 3
      ? clean.split('').map(c => c + c).join('')
      : clean, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function formatRub(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function computeEstimate(cfg, room) {
    const scale = room ? Math.max(0.7, Math.min(1.8, (room.L || 3.65) / 3.65)) : 1;
    const baseCab = Math.round(185000 * scale);
    const fStyle = FACADE_STYLES[cfg.facadeStyle] || FACADE_STYLES.flat;
    const hndl = HANDLES[cfg.handle] || HANDLES.gola_black;
    const cnt = COUNTERS[cfg.counter] || COUNTERS.calacatta;
    const bs = BACKSPLASHES[cfg.backsplash] || BACKSPLASHES.calacatta;
    const fl = FLOORS[cfg.floor] || FLOORS.oak_grey;
    const sk = SINKS[cfg.sink] || SINKS.black_quartz;
    const st = STOVES[cfg.stove] || STOVES.under;
    const hd = HOODS[cfg.hood] || HOODS.angled_black;
    const pn = PENDANTS[cfg.pendant] || PENDANTS.ring_black;
    const tvz = TV_ZONES[cfg.tvZone] || TV_ZONES.empty;
    const wp = WALLPAPERS[cfg.wallpaper] || WALLPAPERS.paint;
    const lenLabel = ((room && room.L ? room.L : 3.65) - 0.1).toFixed(2);

    const lines = [
      { key: 'facade', name: `Гарнитур ${lenLabel} м до потолка (${fStyle.name})`, desc: `Верх ${cfg.upperHex.toUpperCase()} · низ ${cfg.lowerHex.toUpperCase()} · ${hndl.name}`, price: baseCab + fStyle.priceDelta + hndl.priceDelta + st.priceDelta, highlight: true },
      { key: 'counter', name: `Столешница (${cnt.name})`, desc: `Толщина ${Math.round(cnt.thick * 1000)} мм · вырез под мойку и варочную`, price: Math.round(cnt.price * scale) },
      { key: 'back', name: `Фартук (${bs.name})`, desc: 'Стеновая панель / плитка + LED подсветка рабочей зоны', price: Math.round(bs.price * scale) },
      { key: 'sink', name: `Мойка и смеситель (${sk.name})`, desc: 'Глубокая чаша, дозатор мыла, питьевой кран и сифон', price: sk.price },
      { key: 'appliances', name: `Индукция, духовка и вытяжка`, desc: `${st.name} · ${hd.name} (холодильник Bosch остаётся)`, price: 78000 + hd.price },
      { key: 'dining', name: 'Обеденная группа (диван + 3 стула)', desc: 'Стол под серый мрамор и белый ТВ сохраняются', price: 64000 },
      { key: 'finish', name: `Обои, пол, свет и текстиль`, desc: `${wp.name} · ${fl.name} · ${pn.name} · шторы`, price: Math.round(fl.price * scale) + pn.price + 28000 + wp.priceDelta }
    ];
    if (tvz.price > 0) {
      lines.push({ key: 'tvzone', name: `Зона под ТВ (${tvz.name})`, desc: 'Дополнительный модуль (опция)', price: tvz.price });
    }
    const total = lines.reduce((s, r) => s + r.price, 0);
    return { lines, total };
  }

  return {
    PROJECTS, FACADE_COLORS, SOFA_COLORS, CURTAIN_COLORS, WALL_COLORS, WALLPAPERS,
    PHOTO_TAGS, KEEP_OPTIONS, CHANGE_OPTIONS, WISH_OPTIONS,
    FACADE_STYLES, HANDLES, COUNTERS, BACKSPLASHES, FLOORS, SINKS,
    STOVES, HOODS, PENDANTS, TV_ZONES, STYLES,
    hexToRGB, formatRub, computeEstimate
  };
})();
