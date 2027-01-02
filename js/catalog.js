/* ==========================================================================
   КАТАЛОГ КУХОНЬ, МЕБЕЛИ, СВЕТИЛЬНИКОВ, ШКАФОВ, ПММ И БЮДЖЕТА — «ФАСАД»
   Проект №01 (10.4 м²) сохранён как эталонный образец по умолчанию.
   ========================================================================== */

window.KITCHEN_CATALOG = (() => {
  const PROJECTS = [
    {
      id: 'kitchen-01',
      code: 'ПРОЕКТ №01',
      title: 'Кухня 10.4 м² (Образец)',
      subtitle: 'Панельный дом · выход на балкон · вентканал у окна',
      room: { W: 2.85, H: 2.58, L: 3.65 },
      kept: ['Холодильник Bosch (белый)', 'Стол под серый мрамор', 'Телевизор в белой рамке'],
      removed: ['Маленький холодильник → на балкон', 'Старый комод у окна', 'Обои, гарнитур, мойка, плита, шторы, диван, свет'],
      note: 'Под телевизором оставлено пустое место по умолчанию. В 3D можно открывать все шкафы/посудомойку/холодильник и двигать любую мебель!',
      active: true
    }
  ];

  // 20 curated facade colors + hex customizer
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
    { id: 'walnut',     name: 'Тёмный орех (шпон)', hex: '#5b3f2b', rough: 0.52, tex: 'wood_walnut' },
    { id: 'warm_milk',  name: 'Топлёное молоко',    hex: '#efe8da', rough: 0.38 },
    { id: 'dust_mint',  name: 'Пыльная мята',       hex: '#9bb3a8', rough: 0.44 },
    { id: 'asphalt',    name: 'Мокрый асфальт',     hex: '#4f545c', rough: 0.48 },
    { id: 'wine_red',   name: 'Винный',             hex: '#6d2430', rough: 0.42 },
    { id: 'dark_choc',  name: 'Горький шоколад',    hex: '#3b2a22', rough: 0.50 }
  ];

  // Early-stage Renovation Mode options!
  const REPAIR_MODES = [
    {
      id: 'refresh',
      icon: '✨',
      name: 'Освежение интерьера',
      tag: 'Без грязи и сноса',
      desc: 'Новые обои/краска, шторы, диван, светильник, декор и обновление фасадов без капитальной стройки.',
      workMult: 0.38,
      perM2Bonus: 0.35
    },
    {
      id: 'full',
      icon: '🔨',
      name: 'Обновление ремонта',
      tag: 'Под ключ с нуля',
      desc: 'Демонтаж, выравнивание стен, электрика, пол, потолок, новая техника и полная меблировка.',
      workMult: 1.0,
      perM2Bonus: 1.0
    },
    {
      id: 'plan',
      icon: '🧩',
      name: 'Свободная планировка',
      tag: 'Разработать проект',
      desc: 'Создайте схему всей квартиры: комнаты, размеры, бюджет по каждой зоне и переход в 3D.',
      workMult: 1.15,
      perM2Bonus: 1.1
    }
  ];

  // 4 signature Renovation Tiers (refined custom names!)
  const REPAIR_TIERS = [
    {
      id: 'start',
      name: 'СТАРТ',
      hint: 'рациональный',
      desc: 'Светлая практичная отделка, гладкие фасады, удобная база без переплат.',
      rateM2: 18000,
      color: '#6b7280',
      badge: 'Базовый комфорт',
      preset: { facadeStyle: 'flat', upperLayout: 'standard', handle: 'bar_black', counter: 'oak_warm', backsplash: 'subway_white', floor: 'oak_grey', sink: 'black_quartz', hood: 'integrated', dishwasher: 'compact_45', pendant: 'ceiling_flush', sofaModel: 'bench', sofaFabric: 'velour', chairModel: 'minimal_slim', wallpaper: 'paint', upperHex: '#f5f5f3', lowerHex: '#dcd7cd', sofaHex: '#6e737b' }
    },
    {
      id: 'city',
      name: 'СИТИ',
      hint: 'современный городской',
      desc: 'Баланс стиля и цены: Gola-профиль, керамогранит, LED-подсветка, встроенная ПММ.',
      rateM2: 34000,
      color: '#e82c21',
      badge: 'Хит выбора',
      preset: { facadeStyle: 'flat', upperLayout: 'full_mezz', handle: 'gola_black', counter: 'calacatta', backsplash: 'calacatta', floor: 'oak_grey', sink: 'black_quartz', hood: 'angled_black', dishwasher: 'integrated_60', pendant: 'ring_black', sofaModel: 'straight', sofaFabric: 'velour', chairModel: 'classic', wallpaper: 'wp_stripes', upperHex: '#f5f5f3', lowerHex: '#1f2125', sofaHex: '#25272c' }
    },
    {
      id: 'atelier',
      name: 'АТЕЛЬЕ',
      hint: 'авторский премиум',
      desc: 'Шпон ореха, 3D-рейки, травертин, латунная фурнитура, диван букле и молекула.',
      rateM2: 58000,
      color: '#b89452',
      badge: 'Дизайн-студия',
      preset: { facadeStyle: 'fluted', upperLayout: 'deep_mezz', handle: 'gola_brass', counter: 'travertine', backsplash: 'travertine', floor: 'oak_warm', sink: 'brass_black', hood: 'integrated', dishwasher: 'integrated_60', pendant: 'molecule', sofaModel: 'boucle_curve', sofaFabric: 'boucle', chairModel: 'armchair', wallpaper: 'wp_waves', upperHex: '#cfc6ba', lowerHex: '#5b3f2b', sofaHex: '#ece9e2' }
    },
    {
      id: 'penthouse',
      name: 'ПЕНТХАУС',
      hint: 'коллекционный абсолют',
      desc: 'Эстетика Москва-Сити: камень Nero Marquina, витрины в рамке, кожа и двойной LED.',
      rateM2: 95000,
      color: '#111113',
      badge: 'Абсолют роскоши',
      preset: { facadeStyle: 'frame_glass', upperLayout: 'vitrines_all', handle: 'gola_brass', counter: 'nero', backsplash: 'nero', floor: 'wood_walnut', sink: 'brass_black', hood: 'chimney', dishwasher: 'integrated_60', pendant: 'double_rings', sofaModel: 'chester', sofaFabric: 'leather', chairModel: 'armchair', wallpaper: 'wp_concrete', upperHex: '#27292e', lowerHex: '#181a1d', sofaHex: '#1f4e45' }
    }
  ];

  // 6 Room Types (not just kitchen!)
  const ROOM_TYPES = [
    { id: 'kitchen',     icon: '🍳', name: 'Кухня',         badge: 'ОБРАЗЕЦ №01', desc: 'Полный гарнитур, мойка, плита, Bosch, ПММ с открыванием и обеденная зона.', defRoom: { W: 2.85, L: 3.65, H: 2.58 } },
    { id: 'living',      icon: '🛋', name: 'Гостиная',      badge: '3D-СЦЕНА',    desc: 'Диваны (9 моделей), ТВ-зона, журнальный столик, ковёр, стеллаж и свет.', defRoom: { W: 3.80, L: 5.00, H: 2.75 } },
    { id: 'bedroom',     icon: '🛏', name: 'Спальня',       badge: '3D-СЦЕНА',    desc: 'Мягкая кровать, шкаф до потолка (открывается!), тумбы, комод, шторы и свет.', defRoom: { W: 3.40, L: 4.20, H: 2.70 } },
    { id: 'bathroom',    icon: '🚿', name: 'Ванная',        badge: '3D-СЦЕНА',    desc: 'Ванна, душевое стекло, тумба с раковиной, зеркало с LED и плитка.', defRoom: { W: 2.20, L: 2.40, H: 2.65 } },
    { id: 'hallway',     icon: '🚪', name: 'Прихожая',       badge: '3D-СЦЕНА',      desc: 'Шкаф во всю стену, банкетка, консоль, ростовое зеркало и трековый свет.', defRoom: { W: 1.90, L: 3.40, H: 2.65 } },
    { id: 'balcony',     icon: '🌿', name: 'Балкон / лоджия',badge: 'ШКАФ + ВЕРЁВКИ',desc: 'Шкаф хранения, потолочная сушилка и верёвки для белья, кресло, растения и остекление.', defRoom: { W: 3.40, L: 1.70, H: 2.58 } },
    { id: 'garage',      icon: '🚗', name: 'Гараж',          badge: 'НОВОЕ · 3D',    desc: 'Секционные ворота, металлические стеллажи, верстак, наливной пол и свет IP65.', defRoom: { W: 4.00, L: 6.00, H: 2.80 } },
    { id: 'custom_plan', icon: '🧩', name: 'Дом / Гараж 2D', badge: '2D + 3D',       desc: 'Квартира, 2-/3-этажный частный дом с лестницами или гараж на 1–2 авто.', defRoom: { W: 3.20, L: 4.00, H: 2.70 } }
  ];

  // 16 rich sofa/chair upholstery colors
  const SOFA_COLORS = [
    { id: 's_black',      name: 'Чёрный велюр',       hex: '#222428' },
    { id: 's_graphite',   name: 'Графит',             hex: '#3e4249' },
    { id: 's_ivory',      name: 'Букле айвори',       hex: '#ece9e2' },
    { id: 's_cashmere',   name: 'Кашемир',            hex: '#c7beb2' },
    { id: 's_linen',      name: 'Тёплый лён',         hex: '#d5c7b2' },
    { id: 's_sage',       name: 'Шалфей',             hex: '#6d8270' },
    { id: 's_olive',      name: 'Оливковый',          hex: '#566146' },
    { id: 's_emerald',    name: 'Изумруд',            hex: '#1d4c43' },
    { id: 's_navy',       name: 'Индиго',             hex: '#213352' },
    { id: 's_sky',        name: 'Дымчато-голубой',    hex: '#7e93a6' },
    { id: 's_mustard',    name: 'Горчичный',          hex: '#b88d3e' },
    { id: 's_terracotta', name: 'Терракота',          hex: '#a25641' },
    { id: 's_caramel',    name: 'Карамель / коньяк',  hex: '#9a6b48' },
    { id: 's_choc',       name: 'Тёмный шоколад',     hex: '#463226' },
    { id: 's_rose',       name: 'Пыльная роза',       hex: '#bfa09c' },
    { id: 's_cream',      name: 'Сливочный',          hex: '#f1eee6' }
  ];

  // 7 distinct 3D Sofa Models
  const SOFA_MODELS = {
    straight:     { id: 'straight',     name: 'Прямой классика',    short: 'Эталонный компактный 2-местный',  price: 42000, w: 0.70, l: 1.62 },
    corner_l:     { id: 'corner_l',     name: 'Угловой (оттоманка)',short: 'С мягким углом и доп. местом',    price: 68000, w: 1.15, l: 1.66 },
    bench:        { id: 'bench',        name: 'Банкетка кухонная',  short: 'Узкий на высоких ножках (+проход)',price: 29000, w: 0.56, l: 1.56 },
    chester:      { id: 'chester',      name: 'Честерфилд',         short: 'Пышные валики и каретная стёжка', price: 64000, w: 0.74, l: 1.64 },
    boucle_curve: { id: 'boucle_curve', name: 'Округлый букле',     short: 'Трендовый обтекаемый силуэт',     price: 58000, w: 0.72, l: 1.60 },
    loft_low:     { id: 'loft_low',     name: 'Лофт низкий',        short: 'Широкие модули, глубокая посадка',price: 54000, w: 0.76, l: 1.68 },
    scandi_wood:  { id: 'scandi_wood',  name: 'Сканди (дуб-каркас)',short: 'Открытые подлокотники из дерева', price: 48000, w: 0.68, l: 1.60 },
    modular_island:{id: 'modular_island',name:'Модульный остров',   short: 'Пышные секции как в шоу-руме',    price: 76000, w: 0.86, l: 1.78 },
    daybed:       { id: 'daybed',       name: 'Кушетка-софа',       short: 'Лёгкая лаунж-софа с валиком',     price: 38000, w: 0.64, l: 1.64 }
  };

  const SOFA_FABRICS = {
    velour:  { id: 'velour',  name: 'Велюр / рогожка', tex: 'fabric', rough: 0.90, priceDelta: 0 },
    boucle:  { id: 'boucle',  name: 'Букле (фактура)', tex: 'boucle', rough: 0.96, priceDelta: 7000 },
    leather: { id: 'leather', name: 'Эко-кожа мат',    tex: 'leather',rough: 0.42, priceDelta: 12000 }
  };

  // 4 distinct 3D Chair Models
  const CHAIR_MODELS = {
    classic:      { id: 'classic',      name: 'Классический',       pricePer: 7500 },
    scandi_arc:   { id: 'scandi_arc',   name: 'Сканди полукруглый', pricePer: 10500 },
    armchair:     { id: 'armchair',     name: 'Полукресло',         pricePer: 13500 },
    minimal_slim: { id: 'minimal_slim', name: 'Минимал лёгкий',     pricePer: 5800 }
  };

  // 3 Dining Table options (kept grey marble is default!)
  const TABLE_MODELS = {
    kept:           { id: 'kept',           name: 'Свой стол (мрамор)',  price: 0 },
    round_wood:     { id: 'round_wood',     name: 'Круглый дуб Ø95',     price: 34000 },
    oval_calacatta: { id: 'oval_calacatta', name: 'Овальный Calacatta',  price: 48000 }
  };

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
    wp_slats_dark: { id: 'wp_slats_dark', name: 'Чёрные 3D-рейки',    tex: 'slats',          scale: 1.45,swatch: '#2a2c31', priceDelta: 34000 },
    wp_concrete:   { id: 'wp_concrete',   name: 'Бетон Сити-лофт',    tex: 'wp_concrete',    scale: 0.85,swatch: '#aeb2b8', priceDelta: 21000 },
    wp_waves:      { id: 'wp_waves',      name: 'Мягкие волны',       tex: 'wp_waves',       scale: 0.90,swatch: '#e8e2d8', priceDelta: 19000 },
    wp_linen:      { id: 'wp_linen',      name: 'Тёплый лён / рогож.',tex: 'wp_linen',       scale: 1.10,swatch: '#e6dfd4', priceDelta: 15000 }
  };

  const PHOTO_TAGS = ['Оставить', 'Заменить', 'Убрать', 'Холодильник', 'Стол', 'ТВ', 'Раковина', 'Плита', 'Посудомойка', 'Окно', 'Дверь', 'Обои'];
  const KEEP_OPTIONS = ['Большой холодильник', 'Обеденный стол', 'Телевизор', 'Стулья / диван', 'Посудомойка', 'Плита / духовка', 'Дверь', 'Пол'];
  const CHANGE_OPTIONS = ['Весь гарнитур', 'Обои / стены', 'Фартук и столешница', 'Раковина и смеситель', 'Плита и вытяжка', 'Шторы и свет', 'Пол', 'Диван / стулья'];
  const WISH_OPTIONS = ['Встроенная посудомойка', 'Подсветка фартука', 'Шкафы до потолка', 'Пусто под ТВ', 'Пенал с духовкой', 'Без ручек (Gola)', 'Стеклянные витрины', 'Больше выдвижных ящиков'];

  // 6 facade milling styles
  const FACADE_STYLES = {
    flat:        { id: 'flat',        name: 'Гладкий мат',           priceDelta: 0 },
    j_pull:      { id: 'j_pull',      name: 'J-ручка (фреза)',       priceDelta: 19000 },
    shaker:      { id: 'shaker',      name: 'Филёнка (классика)',    priceDelta: 42000 },
    fluted:      { id: 'fluted',      name: '3D-рейки (волна)',      priceDelta: 56000 },
    vitrine:     { id: 'vitrine',     name: 'Филёнка + витрины',     priceDelta: 68000 },
    frame_glass: { id: 'frame_glass', name: 'Алюм. рамка + стекло',  priceDelta: 78000 }
  };

  // 6 upper cabinet configurations
  const UPPER_LAYOUTS = {
    full_mezz:       { id: 'full_mezz',       name: 'До потолка (антресоли)',  priceDelta: 0 },
    deep_mezz:       { id: 'deep_mezz',       name: 'Глубокие антресоли',      priceDelta: 24000 },
    standard:        { id: 'standard',        name: 'Стандарт (без верха)',    priceDelta: -32000 },
    open_shelves:    { id: 'open_shelves',    name: 'С открытыми полками',     priceDelta: -18000 },
    horizontal_lift: { id: 'horizontal_lift', name: 'Подъёмные Aventos',       priceDelta: 28000 },
    vitrines_all:    { id: 'vitrines_all',    name: 'Витрины с подсветкой',    priceDelta: 44000 }
  };

  // 6 base / tall cabinet configurations
  const BASE_LAYOUTS = {
    under:         { id: 'under',         name: 'Прямой (духовка внизу)',   priceDelta: 0 },
    tower:         { id: 'tower',         name: 'Пенал духовка + СВЧ',      priceDelta: 48000 },
    dual_towers:   { id: 'dual_towers',   name: 'Два пенала (+кладовая)',   priceDelta: 78000 },
    cargo_drawers: { id: 'cargo_drawers', name: 'Макс. ящики + карго',      priceDelta: 34000 },
    l_corner:      { id: 'l_corner',      name: 'Угловой под ТВ',           priceDelta: 46000 },
    peninsula:     { id: 'peninsula',     name: 'С мини-барной стойкой',    priceDelta: 58000 }
  };

  // Keep STOVES alias for backward compatibility
  const STOVES = BASE_LAYOUTS;

  // 5 built-in dishwasher options!
  const DISHWASHERS = {
    none:          { id: 'none',          name: 'Без посудомойки',         width: 0,    price: 0,     openPanel: false },
    integrated_45: { id: 'integrated_45', name: 'Встроенная 45 см',        width: 0.45, price: 42000, openPanel: false },
    integrated_60: { id: 'integrated_60', name: 'Встроенная 60 см',        width: 0.60, price: 54000, openPanel: false },
    open_panel_60: { id: 'open_panel_60', name: 'С панелью 60 см (чёрн.)', width: 0.60, price: 49000, openPanel: true },
    compact_45:    { id: 'compact_45',    name: 'Компактная (под столеш.)',width: 0.45, price: 31000, openPanel: true }
  };

  const MODULE_ORDERS = {
    classic:     { id: 'classic',     name: 'Плита у окна · Мойка у входа' },
    center_sink: { id: 'center_sink', name: 'Плита у окна · Мойка по центру' },
    swapped:     { id: 'swapped',     name: 'Мойка у окна · Плита у входа' }
  };

  const HANDLES = {
    gola_black: { id: 'gola_black', name: 'Gola чёрный',     hex: '#121316', metal: 0.5,  rough: 0.36, type: 'gola', priceDelta: 18000 },
    gola_brass: { id: 'gola_brass', name: 'Gola латунь',     hex: '#b89452', metal: 0.85, rough: 0.25, type: 'gola', priceDelta: 26000 },
    gola_white: { id: 'gola_white', name: 'Gola белый',      hex: '#ecece8', metal: 0.3,  rough: 0.40, type: 'gola', priceDelta: 18000 },
    bar_black:  { id: 'bar_black',  name: 'Ручки чёрн. мат', hex: '#141518', metal: 0.65, rough: 0.30, type: 'bar',  priceDelta: 9000 },
    bar_brass:  { id: 'bar_brass',  name: 'Ручки латунь',    hex: '#c39a51', metal: 0.88, rough: 0.22, type: 'bar',  priceDelta: 16000 },
    bar_chrome: { id: 'bar_chrome', name: 'Ручки хром',      hex: '#c5cad1', metal: 0.90, rough: 0.18, type: 'bar',  priceDelta: 11000 }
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

  const HOODS = {
    angled_black: { id: 'angled_black', name: 'Наклонная чёрная',   color: '#141518', price: 24000 },
    angled_white: { id: 'angled_white', name: 'Наклонная белая',    color: '#f2f2f0', price: 25000 },
    integrated:   { id: 'integrated',   name: 'Скрытая встроенная', color: '#27292e', price: 18000 },
    chimney:      { id: 'chimney',      name: 'Т-образная лофт',    color: '#1a1b1f', price: 29000 }
  };

  // 12 rich 3D light fixtures!
  const PENDANTS = {
    ring_black:    { id: 'ring_black',    name: 'Кольцо чёрное',      price: 18000, swatch: '#1c1d20' },
    ring_brass:    { id: 'ring_brass',    name: 'Кольцо латунь',      price: 22000, swatch: '#c39a51' },
    double_rings:  { id: 'double_rings',  name: 'Двойные кольца LED', price: 32000, swatch: '#2b2d32' },
    globes:        { id: 'globes',        name: 'Опаловые шары',      price: 24000, swatch: '#f3f1eb' },
    molecule:      { id: 'molecule',      name: 'Молекула (6 шаров)', price: 34000, swatch: '#d6b66f' },
    linear:        { id: 'linear',        name: 'Линейный LED бар',   price: 19000, swatch: '#181a1d' },
    triple:        { id: 'triple',        name: 'Трио куполов',       price: 21000, swatch: '#e5e3de' },
    domes_brass:   { id: 'domes_brass',   name: 'Конусы лофт (латунь)',price:26000, swatch: '#b89452' },
    wave_led:      { id: 'wave_led',      name: 'LED-волна',          price: 29000, swatch: '#4a4e56' },
    track_system:  { id: 'track_system',  name: 'Трековая система',   price: 28000, swatch: '#121316' },
    rattan:        { id: 'rattan',        name: 'Плетёный джапанди',  price: 17000, swatch: '#c59c6d' },
    ceiling_flush: { id: 'ceiling_flush', name: 'Таблетка потолок',   price: 9500,  swatch: '#ecebe7' },
    crystal_cascade:{id:'crystal_cascade',name: 'Каскад кристаллов',  price: 46000, swatch: '#e8eef5' },
    arch_led:      { id: 'arch_led',      name: 'Парящая арка LED',   price: 38000, swatch: '#c9a662' }
  };

  const LIGHT_MODES = [
    { id: 'evening', name: 'Вечер 3000K' },
    { id: 'cozy',    name: 'Уют 2700K' },
    { id: 'day',     name: 'День' },
    { id: 'bright',  name: 'Ярко 4500K' }
  ];

  const TV_ZONES = {
    empty:     { id: 'empty',     name: 'Пусто (свободно)', price: 0 },
    console:   { id: 'console',   name: 'Парящая консоль',  price: 24000 },
    lshape:    { id: 'lshape',    name: 'Угол под ТВ',      price: 46000 },
    slats:     { id: 'slats',     name: 'Рейки + полка',    price: 29000 },
    coffeebar: { id: 'coffeebar', name: 'Кофе-бар',         price: 34000 }
  };

  const BALCONY_GLAZING = {
    sliding:   { id: 'sliding',   name: 'Раздвижное остекление', price: 32000 },
    panoramic: { id: 'panoramic', name: 'Панорамное в пол',      price: 54000 },
    open:      { id: 'open',      name: 'Открытый парапет',      price: 12000 }
  };
  const BALCONY_WARDROBES = {
    tall_closed:     { id: 'tall_closed',     name: 'Шкаф до потолка (1 шт.)',   price: 26000 },
    double_wardrobe: { id: 'double_wardrobe', name: '2 шкафа (слева и справа)',  price: 46000 },
    half_bench:      { id: 'half_bench',      name: 'Тумба + скамья',            price: 18000 },
    rack:            { id: 'rack',            name: 'Стеллаж для хранения',      price: 9500 },
    none:            { id: 'none',            name: 'Без шкафа',                 price: 0 }
  };
  const BALCONY_ROPES = {
    liana_5:      { id: 'liana_5',      name: 'Сушилка «Лиана» (5 верёвок)',    price: 3800 },
    double_ropes: { id: 'double_ropes', name: '2 сушилки / двойные верёвки',    price: 6900 },
    wall_ropes:   { id: 'wall_ropes',   name: 'Натяжные верёвки вдоль',         price: 1500 },
    folding:      { id: 'folding',      name: 'Напольная складная',             price: 4200 },
    none:         { id: 'none',         name: 'Без верёвок',                    price: 0 }
  };
  const BALCONY_SEATING = {
    lounge_set: { id: 'lounge_set', name: 'Кресло + столик', price: 14500 },
    pouf:       { id: 'pouf',       name: 'Пуф + плед',      price: 6800 },
    none:       { id: 'none',       name: 'Свободный пол',   price: 0 }
  };
  const STAIR_PRICES = {
    straight: { id: 'straight', name: 'Прямая маршевая',  pricePerFlight: 145000 },
    l_shape:  { id: 'l_shape',  name: 'Г-образная',       pricePerFlight: 195000 },
    u_shape:  { id: 'u_shape',  name: 'П-образная',       pricePerFlight: 245000 }
  };

  function computeHouseEstimate(planState, cfg, tierObj, modeObj, cityMult = 1.0) {
    const rooms = (planState && planState.rooms) || [];
    const floors = planState && planState.floors >= 1 ? Math.min(3, planState.floors) : 1;
    const stairStyle = (planState && planState.stairStyle) || 'straight';
    const rate = Math.round(((tierObj && tierObj.rateM2) || 34000) * ((modeObj && modeObj.perM2Bonus) || 1.0));
    const round1k = v => Math.round((v * cityMult) / 1000) * 1000;

    const lines = [];
    const perFloor = [0, 0, 0];

    const livingRooms = rooms.filter(r => !['balcony', 'stairs', 'bathroom', 'kitchen', 'garage', 'workshop', 'utility'].includes(r.type));
    const kitchens = rooms.filter(r => r.type === 'kitchen');
    const baths = rooms.filter(r => r.type === 'bathroom');
    const balconies = rooms.filter(r => r.type === 'balcony');
    const garages = rooms.filter(r => r.type === 'garage');
    const workshops = rooms.filter(r => r.type === 'workshop' || r.type === 'utility');
    const hasStairs = floors >= 2 && rooms.some(r => r.type === 'stairs');

    // 1. Жилые комнаты и холлы (по площади)
    const livArea = livingRooms.reduce((s, r) => s + r.w * r.l, 0);
    if (livArea > 0) {
      const p = round1k(livArea * rate);
      lines.push({ label: 'Отделка комнат, спален и холлов', detail: `${livArea.toFixed(1)} м² × ${formatRub(rate)}/м²`, price: p, cat: 'finish' });
      livingRooms.forEach(r => { perFloor[(r.floor || 1) - 1] += round1k(r.w * r.l * rate); });
    }
    // 1b. Гаражные боксы (плита/эпоксид + секционные ворота + свет IP65)
    if (garages.length) {
      const gArea = garages.reduce((s, r) => s + r.w * r.l, 0);
      const gRate = Math.round(rate * 0.42);
      const floorP = round1k(gArea * gRate);
      const gateCount = garages.reduce((s, r) => s + (r.w >= 5.2 ? 2 : 1), 0);
      const gateP = round1k(gateCount * (tierObj.id === 'start' ? 68000 : tierObj.id === 'city' ? 88000 : 112000));
      const lightP = round1k(garages.length * 14500);
      lines.push({ label: `Гараж: стяжка/эпоксид и стены (${gArea.toFixed(1)} м²)`, detail: `${gArea.toFixed(1)} м² × ${formatRub(gRate)}/м²`, price: floorP, cat: 'garage' });
      lines.push({ label: `Секционные ворота с приводом (${gateCount} шт.)`, detail: 'Подъёмные утеплённые ворота', price: gateP, cat: 'garage' });
      lines.push({ label: 'Линейный свет IP65 и розетки 380В/220В', detail: 'Влагозащищённые LED-светильники', price: lightP, cat: 'garage' });
      const eachG = Math.round((floorP + gateP + lightP) / garages.length);
      garages.forEach(r => { perFloor[(r.floor || 1) - 1] += eachG; });
    }
    // 1c. Мастерские и хозблоки (стеллажи + верстак)
    if (workshops.length) {
      const wArea = workshops.reduce((s, r) => s + r.w * r.l, 0);
      const wP = round1k(wArea * rate * 0.36 + workshops.length * 22000);
      lines.push({ label: `Мастерская / хозблок и стеллажи (${workshops.length} зон.)`, detail: `${wArea.toFixed(1)} м² + металлические стеллажи/верстак`, price: wP, cat: 'garage' });
      const eachW = Math.round(wP / workshops.length);
      workshops.forEach(r => { perFloor[(r.floor || 1) - 1] += eachW; });
    }
    // 2. Кухни (по площади + гарнитур)
    if (kitchens.length) {
      const kArea = kitchens.reduce((s, r) => s + r.w * r.l, 0);
      const kBase = kitchens.length * (tierObj.id === 'start' ? 120000 : tierObj.id === 'city' ? 195000 : tierObj.id === 'atelier' ? 310000 : 460000);
      const p = round1k(kArea * rate * 0.65 + kBase);
      lines.push({ label: `Кухни и гарнитуры (${kitchens.length} шт.)`, detail: `${kArea.toFixed(1)} м² + мебель/техника`, price: p, cat: 'kitchen' });
      kitchens.forEach(r => { perFloor[(r.floor || 1) - 1] += round1k((r.w * r.l * rate * 0.65) + (kBase / kitchens.length)); });
    }
    // 3. Санузлы
    if (baths.length) {
      const bArea = baths.reduce((s, r) => s + r.w * r.l, 0);
      const bFix = baths.length * (tierObj.id === 'start' ? 85000 : tierObj.id === 'city' ? 135000 : tierObj.id === 'atelier' ? 210000 : 320000);
      const p = round1k(bArea * rate * 0.8 + bFix);
      lines.push({ label: `Санузлы и сантехника (${baths.length} шт.)`, detail: `${bArea.toFixed(1)} м² плитка + ванна/раковина`, price: p, cat: 'bath' });
      baths.forEach(r => { perFloor[(r.floor || 1) - 1] += round1k((r.w * r.l * rate * 0.8) + (bFix / baths.length)); });
    }
    // 4. Лестницы (межэтажные пролёты!)
    if (floors >= 2) {
      const flights = floors - 1;
      const stInfo = STAIR_PRICES[stairStyle] || STAIR_PRICES.straight;
      const p = round1k(stInfo.pricePerFlight * flights * (hasStairs ? 1 : 0.85));
      lines.push({
        label: `Лестница: ${stInfo.name}`,
        detail: `${flights} пролёт${flights > 1 ? 'а' : ''} × ${formatRub(stInfo.pricePerFlight)} (${hasStairs ? 'установлена' : 'ориентир'})`,
        price: p, cat: 'stairs'
      });
      for (let f = 0; f < flights; f++) perFloor[f] += Math.round(p / flights);
    }
    // 5. Балконы / лоджии (разбивка: остекление + шкафы + верёвки + отдых!)
    if (balconies.length) {
      const gl = BALCONY_GLAZING[cfg.balconyGlazing || 'sliding'] || BALCONY_GLAZING.sliding;
      const wd = BALCONY_WARDROBES[cfg.balconyWardrobe || 'tall_closed'] || BALCONY_WARDROBES.tall_closed;
      const rp = BALCONY_ROPES[cfg.balconyRopes || 'liana_5'] || BALCONY_ROPES.liana_5;
      const st = BALCONY_SEATING[cfg.balconySeating || 'lounge_set'] || BALCONY_SEATING.lounge_set;
      const bArea = balconies.reduce((s, r) => s + r.w * r.l, 0);
      const glP = round1k(gl.price * balconies.length + bArea * 4500);
      const wdP = round1k(wd.price * balconies.length);
      const rpP = round1k(rp.price * balconies.length);
      const stP = round1k(st.price * balconies.length);
      lines.push({ label: `Балконы (${balconies.length} шт.) — остекление и пол`, detail: `${gl.name} · ${bArea.toFixed(1)} м²`, price: glP, cat: 'balcony' });
      if (wdP > 0) lines.push({ label: `Шкафы на балкон`, detail: `${balconies.length} × ${wd.name}`, price: wdP, cat: 'balcony' });
      if (rpP > 0) lines.push({ label: `Верёвки / сушилка для белья`, detail: `${balconies.length} × ${rp.name}`, price: rpP, cat: 'balcony' });
      if (stP > 0) lines.push({ label: `Мебель отдыха на балкон`, detail: `${balconies.length} × ${st.name}`, price: stP, cat: 'balcony' });
      const eachBal = Math.round((glP + wdP + rpP + stP) / balconies.length);
      balconies.forEach(r => { perFloor[(r.floor || 1) - 1] += eachBal; });
    }
    // 6. Надбавка за конструктив дома 2-3 этажа (перекрытия, инженерия)
    if (floors >= 2) {
      const totalAreaRaw = rooms.reduce((s, r) => s + r.w * r.l, 0);
      const engP = round1k(totalAreaRaw * (floors === 3 ? 6500 : 4500));
      lines.push({ label: `Межэтажные перекрытия и инженерия (${floors} эт.)`, detail: `${totalAreaRaw.toFixed(1)} м² × ${floors === 3 ? '6 500' : '4 500'} ₽/м²`, price: engP, cat: 'house' });
    }

    const total = lines.reduce((s, l) => s + l.price, 0);
    const totalArea = rooms.reduce((s, r) => s + (r.type === 'stairs' ? r.w * r.l * 0.5 : r.w * r.l), 0);
    return {
      lines,
      perFloor: perFloor.slice(0, floors),
      total,
      totalArea,
      pricePerM2: totalArea > 0 ? Math.round(total / totalArea) : 0,
      floors
    };
  }

  const BUDGET_PRESETS = [
    { id: 'eco',   name: 'Эконом',     max: 300000 },
    { id: 'comf',  name: 'Комфорт',    max: 420000 },
    { id: 'stdp',  name: 'Стандарт+',  max: 550000 },
    { id: 'prem',  name: 'Премиум',    max: 750000 },
    { id: 'any',   name: 'Любой',      max: 0 }
  ];

  // Exact sample kitchen layout (user's original kitchen!)
  function cloneDefaultLayout() {
    return {
      kitchenSide: 'left',
      moduleOrder: 'classic',
      items: {
        fridge:  { x: 2.525, z: 0.74, rot: 0,   visible: true,  label: 'Холодильник Bosch' },
        table:   { x: 1.72,  z: 2.00, rot: 0,   visible: true,  label: 'Стол' },
        sofa:    { x: 2.48,  z: 1.91, rot: 0,   visible: true,  label: 'Диван' },
        chair1:  { x: 1.24,  z: 2.00, rot: 0,   visible: true,  label: 'Стул 1' },
        chair2:  { x: 1.72,  z: 1.32, rot: 90,  visible: true,  label: 'Стул 2' },
        chair3:  { x: 1.72,  z: 2.69, rot: -90, visible: true,  label: 'Стул 3' },
        chair4:  { x: 1.24,  z: 1.44, rot: 0,   visible: false, label: 'Стул 4' },
        tv:      { x: 1.12,  z: 3.58, rot: 0,   visible: true,  label: 'ТВ', wall: 'front', y: 1.52 },
        plant:   { x: 2.66,  z: 0.22, rot: 0,   visible: true,  label: 'Цветок' },
        pendant: { x: 1.72,  z: 2.00, rot: 0,   visible: true,  label: 'Люстра' }
      }
    };
  }

  const LAYOUT_PRESETS = [
    {
      id: 'sample',
      name: 'Образец (моя кухня)',
      desc: 'Исходная расстановка 1:1',
      build: () => cloneDefaultLayout()
    },
    {
      id: 'family4',
      name: '4 стула · Семья',
      desc: 'Все 4 стула + компактный проход',
      build: () => {
        const l = cloneDefaultLayout();
        l.items.table = { ...l.items.table, x: 1.66, z: 2.02, rot: 0 };
        l.items.chair1 = { ...l.items.chair1, x: 1.18, z: 1.72, rot: 0, visible: true };
        l.items.chair4 = { ...l.items.chair4, x: 1.18, z: 2.32, rot: 0, visible: true };
        l.items.chair2 = { ...l.items.chair2, x: 1.66, z: 1.32, rot: 90, visible: true };
        l.items.chair3 = { ...l.items.chair3, x: 1.66, z: 2.72, rot: -90, visible: true };
        l.items.pendant = { ...l.items.pendant, x: 1.66, z: 2.02 };
        return l;
      }
    },
    {
      id: 'wide_aisle',
      name: 'Макс. проход',
      desc: 'Узкий диван, простор у гарнитура',
      build: () => {
        const l = cloneDefaultLayout();
        l.items.sofa = { ...l.items.sofa, x: 2.55, z: 2.02, rot: 0 };
        l.items.table = { ...l.items.table, x: 1.88, z: 2.02, rot: 0 };
        l.items.chair1 = { ...l.items.chair1, x: 1.38, z: 2.02, rot: 0, visible: true };
        l.items.chair2 = { ...l.items.chair2, x: 1.88, z: 1.32, rot: 90, visible: true };
        l.items.chair3 = { ...l.items.chair3, x: 1.88, z: 2.72, rot: -90, visible: true };
        l.items.pendant = { ...l.items.pendant, x: 1.88, z: 2.02 };
        return l;
      }
    },
    {
      id: 'mirror',
      name: 'Гарнитур справа',
      desc: 'Зеркальная планировка кухни',
      build: () => {
        const l = cloneDefaultLayout();
        l.kitchenSide = 'right';
        l.items.fridge = { ...l.items.fridge, x: 0.33, z: 0.74, rot: 180 };
        l.items.sofa   = { ...l.items.sofa,   x: 0.37, z: 1.91, rot: 180 };
        l.items.table  = { ...l.items.table,  x: 1.13, z: 2.00, rot: 0 };
        l.items.chair1 = { ...l.items.chair1, x: 1.61, z: 2.00, rot: 180 };
        l.items.chair2 = { ...l.items.chair2, x: 1.13, z: 1.32, rot: 90 };
        l.items.chair3 = { ...l.items.chair3, x: 1.13, z: 2.69, rot: -90 };
        l.items.plant  = { ...l.items.plant,  x: 0.22, z: 0.22 };
        l.items.pendant= { ...l.items.pendant,x: 1.13, z: 2.00 };
        l.items.tv     = { ...l.items.tv,     x: 1.72, z: 3.58, wall: 'front', rot: 0 };
        return l;
      }
    },
    {
      id: 'cross_table',
      name: 'Стол поперёк',
      desc: 'Стол развёрнут под углом 90°',
      build: () => {
        const l = cloneDefaultLayout();
        l.items.table = { ...l.items.table, x: 1.76, z: 2.05, rot: 90 };
        l.items.chair1 = { ...l.items.chair1, x: 1.48, z: 1.56, rot: 90, visible: true };
        l.items.chair2 = { ...l.items.chair2, x: 2.04, z: 1.56, rot: 90, visible: true };
        l.items.chair3 = { ...l.items.chair3, x: 1.76, z: 2.58, rot: -90, visible: true };
        l.items.pendant = { ...l.items.pendant, x: 1.76, z: 2.05 };
        return l;
      }
    },
    {
      id: 'fridge_tv',
      name: 'Bosch у входа',
      desc: 'Холодильник перенесён в ТВ-зону',
      build: () => {
        const l = cloneDefaultLayout();
        l.items.fridge = { ...l.items.fridge, x: 1.10, z: 3.24, rot: -90 };
        l.items.tv = { ...l.items.tv, x: 2.78, z: 0.90, wall: 'right', rot: 0 };
        l.items.sofa = { ...l.items.sofa, x: 2.48, z: 2.12, rot: 0 };
        l.items.table = { ...l.items.table, x: 1.72, z: 1.98, rot: 0 };
        l.items.chair1 = { ...l.items.chair1, x: 1.24, z: 1.98, rot: 0 };
        l.items.chair2 = { ...l.items.chair2, x: 1.72, z: 1.30, rot: 90 };
        l.items.chair3 = { ...l.items.chair3, x: 1.72, z: 2.66, rot: -90 };
        l.items.plant = { ...l.items.plant, x: 2.56, z: 0.34 };
        l.items.pendant = { ...l.items.pendant, x: 1.72, z: 1.98 };
        return l;
      }
    }
  ];

  // 12 COMPLETE CURATED DESIGN STYLES — keep user's sample kitchen faithful by default!
  const STYLES = [
    {
      id: 'scandi_bw',
      group: 'Ч/Б',
      name: 'Сканди-Монохром',
      short: 'Белый верх, чёрный низ Gola, Calacatta и чёрная кварцевая мойка.',
      upperHex: '#f5f5f3', lowerHex: '#1f2125', mezzHex: '#f5f5f3',
      facadeStyle: 'flat', upperLayout: 'full_mezz', handle: 'gola_black',
      counter: 'calacatta', backsplash: 'calacatta', floor: 'oak_grey',
      sink: 'black_quartz', stove: 'under', hood: 'angled_black', dishwasher: 'integrated_60',
      pendant: 'ring_black', sofaModel: 'straight', sofaFabric: 'velour', chairModel: 'classic', tableModel: 'kept',
      sofaHex: '#25272c', cushionHex: '#efefef', chairHex: '#f1f1ee',
      curtainHex: '#222428', wallHex: '#f1f0ec', wallpaper: 'paint', wallAccent: 'clean', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'neo_bw',
      group: 'Ч/Б',
      name: 'Неоклассика Ч/Б',
      short: 'Филёнка со стеклянными витринами, кабанчик, накладная мойка и шахматка.',
      upperHex: '#f1efe9', lowerHex: '#202227', mezzHex: '#f1efe9',
      facadeStyle: 'vitrine', upperLayout: 'full_mezz', handle: 'bar_black',
      counter: 'white_quartz', backsplash: 'subway_white', floor: 'checker_bw',
      sink: 'apron_white', stove: 'under', hood: 'integrated', dishwasher: 'integrated_60',
      pendant: 'globes', sofaModel: 'chester', sofaFabric: 'velour', chairModel: 'classic', tableModel: 'kept',
      sofaHex: '#eae7df', cushionHex: '#222428', chairHex: '#23252a',
      curtainHex: '#1d1f23', wallHex: '#f0eee9', wallpaper: 'wp_stripes', wallAccent: 'boiserie', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'loft_bw',
      group: 'Ч/Б',
      name: 'Графит-Лофт',
      short: 'Пенал с духовкой и СВЧ у окна, чёрный Nero Marquina и трековый свет.',
      upperHex: '#2a2c31', lowerHex: '#1a1c20', mezzHex: '#f4f4f2',
      facadeStyle: 'flat', upperLayout: 'deep_mezz', handle: 'gola_black',
      counter: 'calacatta', backsplash: 'nero', floor: 'porcelain_grey',
      sink: 'gunmetal', stove: 'tower', hood: 'chimney', dishwasher: 'open_panel_60',
      pendant: 'track_system', sofaModel: 'loft_low', sofaFabric: 'leather', chairModel: 'armchair', tableModel: 'kept',
      sofaHex: '#232529', cushionHex: '#5a5d64', chairHex: '#35383f',
      curtainHex: '#1c1d20', wallHex: '#e7e8ea', wallpaper: 'wp_brick_white', wallAccent: 'clean', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'total_white',
      group: 'Ч/Б',
      name: 'Тотал Белый Контур',
      short: 'Максимум света: белый мат с чёрным Gola, тонкой чёрной HPL 20 мм.',
      upperHex: '#f7f7f6', lowerHex: '#f5f5f3', mezzHex: '#f7f7f6',
      facadeStyle: 'j_pull', upperLayout: 'horizontal_lift', handle: 'gola_black',
      counter: 'black_slim', backsplash: 'white_quartz', floor: 'oak_white',
      sink: 'black_quartz', stove: 'under', hood: 'integrated', dishwasher: 'integrated_45',
      pendant: 'double_rings', sofaModel: 'boucle_curve', sofaFabric: 'boucle', chairModel: 'scandi_arc', tableModel: 'kept',
      sofaHex: '#f0efe9', cushionHex: '#1c1d21', chairHex: '#1e2024',
      curtainHex: '#292b30', wallHex: '#f4f4f2', wallpaper: 'paint', wallAccent: 'clean', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'sage_piemonte',
      group: 'Природа',
      name: 'Пьемонт Шалфей',
      short: 'Спокойный матовый шалфей, тёплый травертин, латунная фурнитура.',
      upperHex: '#f2efe7', lowerHex: '#7e917e', mezzHex: '#f2efe7',
      facadeStyle: 'shaker', upperLayout: 'full_mezz', handle: 'bar_brass',
      counter: 'travertine', backsplash: 'subway_sage', floor: 'oak_warm',
      sink: 'brass_black', stove: 'under', hood: 'integrated', dishwasher: 'integrated_45',
      pendant: 'molecule', sofaModel: 'scandi_wood', sofaFabric: 'velour', chairModel: 'scandi_arc', tableModel: 'kept',
      sofaHex: '#c9c1b5', cushionHex: '#6c806c', chairHex: '#6e816e',
      curtainHex: '#c9bfb0', wallHex: '#efeae0', wallpaper: 'paint', wallAccent: 'boiserie', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'cashmere_walnut',
      group: 'Тёплые',
      name: 'Кашемир и Орех',
      short: 'Тёплый кашемир, шпон тёмного ореха, пенал с техникой и травертин.',
      upperHex: '#cfc6ba', lowerHex: '#5b3f2b', mezzHex: '#cfc6ba',
      facadeStyle: 'fluted', upperLayout: 'full_mezz', handle: 'gola_brass',
      counter: 'travertine', backsplash: 'travertine', floor: 'oak_warm',
      sink: 'brass_black', stove: 'tower', hood: 'integrated', dishwasher: 'integrated_60',
      pendant: 'wave_led', sofaModel: 'boucle_curve', sofaFabric: 'boucle', chairModel: 'armchair', tableModel: 'kept',
      sofaHex: '#c7beb2', cushionHex: '#5f432f', chairHex: '#5a402e',
      curtainHex: '#bfb4a4', wallHex: '#ece6dc', wallpaper: 'paint', wallAccent: 'clean', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'indigo_marine',
      group: 'Акцент',
      name: 'Морской Индиго',
      short: 'Глубокий синий низ, белоснежный верх, хром и белый кварц.',
      upperHex: '#f4f5f6', lowerHex: '#1e2f4d', mezzHex: '#f4f5f6',
      facadeStyle: 'vitrine', upperLayout: 'full_mezz', handle: 'bar_chrome',
      counter: 'white_quartz', backsplash: 'subway_white', floor: 'oak_grey',
      sink: 'gunmetal', stove: 'under', hood: 'angled_white', dishwasher: 'integrated_60',
      pendant: 'globes', sofaModel: 'corner_l', sofaFabric: 'velour', chairModel: 'classic', tableModel: 'kept',
      sofaHex: '#243656', cushionHex: '#edece8', chairHex: '#ecebe7',
      curtainHex: '#23344f', wallHex: '#f0f1f2', wallpaper: 'paint', wallAccent: 'boiserie', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'emerald_deco',
      group: 'Акцент',
      name: 'Изумруд Ар-Деко',
      short: 'Бархатный изумруд, латунь, мрамор Calacatta и диван Честерфилд.',
      upperHex: '#f3efe6', lowerHex: '#1f4e45', mezzHex: '#1f4e45',
      facadeStyle: 'frame_glass', upperLayout: 'vitrines_all', handle: 'bar_brass',
      counter: 'calacatta', backsplash: 'calacatta', floor: 'wood_walnut',
      sink: 'brass_black', stove: 'under', hood: 'integrated', dishwasher: 'integrated_60',
      pendant: 'domes_brass', sofaModel: 'chester', sofaFabric: 'velour', chairModel: 'armchair', tableModel: 'kept',
      sofaHex: '#1f4e45', cushionHex: '#b88d3e', chairHex: '#1f4e45',
      curtainHex: '#214b42', wallHex: '#efebe2', wallpaper: 'paint', wallAccent: 'boiserie', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'terracotta_milan',
      group: 'Тёплые',
      name: 'Терракота Милан',
      short: 'Пыльная терракота, терраццо, тёплый бетон и чёрный металл.',
      upperHex: '#e9dfd2', lowerHex: '#a95d46', mezzHex: '#e9dfd2',
      facadeStyle: 'flat', upperLayout: 'open_shelves', handle: 'gola_black',
      counter: 'travertine', backsplash: 'terrazzo', floor: 'terrazzo',
      sink: 'black_quartz', stove: 'under', hood: 'angled_black', dishwasher: 'integrated_45',
      pendant: 'triple', sofaModel: 'loft_low', sofaFabric: 'velour', chairModel: 'minimal_slim', tableModel: 'kept',
      sofaHex: '#a35742', cushionHex: '#ece6dc', chairHex: '#2b2d31',
      curtainHex: '#c7bcae', wallHex: '#ede7de', wallpaper: 'paint', wallAccent: 'clean', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'nordic_oak',
      group: 'Природа',
      name: 'Нордик Дуб и Бетон',
      short: 'Светлые 3D-рейки, столешница микроцемент, белёный ясень и джапанди-свет.',
      upperHex: '#f3f3f1', lowerHex: '#b89267', mezzHex: '#f3f3f1',
      facadeStyle: 'fluted', upperLayout: 'standard', handle: 'gola_black',
      counter: 'concrete', backsplash: 'subway_white', floor: 'oak_white',
      sink: 'black_quartz', stove: 'tower', hood: 'chimney', dishwasher: 'integrated_60',
      pendant: 'rattan', sofaModel: 'scandi_wood', sofaFabric: 'boucle', chairModel: 'scandi_arc', tableModel: 'kept',
      sofaHex: '#d5cfc6', cushionHex: '#27292e', chairHex: '#26282d',
      curtainHex: '#cac3b8', wallHex: '#efefec', wallpaper: 'wp_arches', wallAccent: 'clean', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'powder_quartz',
      group: 'Тёплые',
      name: 'Пудровый Кварц',
      short: 'Нежный пудровый низ, айвори верх, чёрные акценты и мрамор Calacatta.',
      upperHex: '#f4f1ec', lowerHex: '#cfb0ab', mezzHex: '#f4f1ec',
      facadeStyle: 'shaker', upperLayout: 'full_mezz', handle: 'bar_black',
      counter: 'calacatta', backsplash: 'white_quartz', floor: 'oak_white',
      sink: 'white_ceramic', stove: 'under', hood: 'angled_white', dishwasher: 'integrated_45',
      pendant: 'ring_brass', sofaModel: 'boucle_curve', sofaFabric: 'boucle', chairModel: 'scandi_arc', tableModel: 'kept',
      sofaHex: '#c5a8a3', cushionHex: '#f3f0eb', chairHex: '#2b2c30',
      curtainHex: '#ece8e1', wallHex: '#f3f0ec', wallpaper: 'paint', wallAccent: 'boiserie', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'japandi_dark',
      group: 'Тёмные',
      name: 'Угольный Джапанди',
      short: 'Тёмный орех и уголь, чёрный кабанчик, тёплый пол и пенал у окна.',
      upperHex: '#27292e', lowerHex: '#5b3f2b', mezzHex: '#27292e',
      facadeStyle: 'fluted', upperLayout: 'deep_mezz', handle: 'gola_black',
      counter: 'nero', backsplash: 'subway_black', floor: 'oak_warm',
      sink: 'black_quartz', stove: 'tower', hood: 'chimney', dishwasher: 'open_panel_60',
      pendant: 'linear', sofaModel: 'bench', sofaFabric: 'leather', chairModel: 'minimal_slim', tableModel: 'kept',
      sofaHex: '#282a2f', cushionHex: '#b89468', chairHex: '#27292d',
      curtainHex: '#2f3238', wallHex: '#e2e0db', wallpaper: 'wp_plaster', wallAccent: 'clean', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'moscow_city',
      group: 'Тёмные',
      name: 'Москва-Сити Стекло',
      short: 'Архитектурный бетон, графит со стеклом, двойные LED-кольца и кожа.',
      upperHex: '#30343c', lowerHex: '#181a20', mezzHex: '#30343c',
      facadeStyle: 'frame_glass', upperLayout: 'vitrines_all', handle: 'gola_black',
      counter: 'nero', backsplash: 'nero', floor: 'porcelain_grey',
      sink: 'gunmetal', stove: 'dual_towers', hood: 'chimney', dishwasher: 'integrated_60',
      pendant: 'double_rings', sofaModel: 'modular_island', sofaFabric: 'leather', chairModel: 'armchair', tableModel: 'oval_calacatta',
      sofaHex: '#23262e', cushionHex: '#b88d3e', chairHex: '#2b2e36',
      curtainHex: '#1c1f26', wallHex: '#cfd2d8', wallpaper: 'wp_concrete', wallAccent: 'clean', tvZone: 'slats',
      ledBack: true
    },
    {
      id: 'quiet_luxury',
      group: 'Тёплые',
      name: 'Тихая Роскошь',
      short: 'Топлёное молоко, тёплый лён, травертин, парящая арка LED и букле.',
      upperHex: '#efe8da', lowerHex: '#cfc6ba', mezzHex: '#efe8da',
      facadeStyle: 'j_pull', upperLayout: 'deep_mezz', handle: 'gola_brass',
      counter: 'travertine', backsplash: 'travertine', floor: 'oak_warm',
      sink: 'brass_black', stove: 'tower', hood: 'integrated', dishwasher: 'integrated_60',
      pendant: 'arch_led', sofaModel: 'boucle_curve', sofaFabric: 'boucle', chairModel: 'scandi_arc', tableModel: 'oval_calacatta',
      sofaHex: '#ece9e2', cushionHex: '#9d8772', chairHex: '#d5c7b2',
      curtainHex: '#c8beae', wallHex: '#eae4d8', wallpaper: 'wp_linen', wallAccent: 'boiserie', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'scandi_light',
      group: 'Природа',
      name: 'Сканди Лайт',
      short: 'Максимум воздуха: пыльная мята, светлый ясень, кушетка и волны на стенах.',
      upperHex: '#f5f5f3', lowerHex: '#9bb3a8', mezzHex: '#f5f5f3',
      facadeStyle: 'flat', upperLayout: 'open_shelves', handle: 'bar_black',
      counter: 'oak_warm', backsplash: 'subway_white', floor: 'oak_white',
      sink: 'white_ceramic', stove: 'under', hood: 'angled_white', dishwasher: 'integrated_45',
      pendant: 'rattan', sofaModel: 'daybed', sofaFabric: 'velour', chairModel: 'minimal_slim', tableModel: 'round_wood',
      sofaHex: '#d5c7b2', cushionHex: '#6d8270', chairHex: '#ece9e2',
      curtainHex: '#eceae3', wallHex: '#f1eee8', wallpaper: 'wp_waves', wallAccent: 'clean', tvZone: 'empty',
      ledBack: true
    },
    {
      id: 'neo_emerald',
      group: 'Акцент',
      name: 'Нео-Изумруд Люкс',
      short: 'Винный и изумрудный контраст, каскад кристаллов и мрамор Calacatta.',
      upperHex: '#f4f0e8', lowerHex: '#6d2430', mezzHex: '#f4f0e8',
      facadeStyle: 'vitrine', upperLayout: 'vitrines_all', handle: 'bar_brass',
      counter: 'calacatta', backsplash: 'calacatta', floor: 'wood_walnut',
      sink: 'brass_black', stove: 'tower', hood: 'integrated', dishwasher: 'integrated_60',
      pendant: 'crystal_cascade', sofaModel: 'chester', sofaFabric: 'velour', chairModel: 'armchair', tableModel: 'oval_calacatta',
      sofaHex: '#1d4c43', cushionHex: '#b88d3e', chairHex: '#1d4c43',
      curtainHex: '#244d45', wallHex: '#efeae0', wallpaper: 'wp_stripes', wallAccent: 'boiserie', tvZone: 'console',
      ledBack: true
    }
  ];

  function hexToRGB(hex) {
    const clean = String(hex || '#ffffff').replace('#', '');
    const n = parseInt(clean.length === 3
      ? clean.split('').map(c => c + c).join('')
      : clean, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function formatRub(n) {
    const sign = n < 0 ? '−' : '';
    return sign + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function formatShortRub(n) {
    if (!n) return '0 ₽';
    const sign = n > 0 ? '+' : '−';
    const abs = Math.abs(n);
    if (abs >= 1000) return `${sign}${Math.round(abs / 1000)} тыс`;
    return `${sign}${abs} ₽`;
  }

  function computeEstimate(cfg, room, opts = {}) {
    const inc = {
      dishwasher: opts.dishwasher !== false,
      dining: opts.dining !== false,
      finish: opts.finish !== false,
      install: !!opts.install,
      chairCount: opts.chairCount !== undefined ? opts.chairCount : 3
    };
    const roomType = opts.roomType || 'kitchen';
    const repairMode = opts.repairMode || 'full';
    const tierObj = REPAIR_TIERS.find(t => t.id === (opts.tier || 'city')) || REPAIR_TIERS[1];
    const modeObj = REPAIR_MODES.find(m => m.id === repairMode) || REPAIR_MODES[1];
    const area = room ? Math.max(4, (room.W || 2.85) * (room.L || 3.65)) : 10.4;
    const scale = room ? Math.max(0.7, Math.min(1.8, (room.L || 3.65) / 3.65)) : 1;

    const fl     = FLOORS[cfg.floor] || FLOORS.oak_grey;
    const pn     = PENDANTS[cfg.pendant] || PENDANTS.ring_black;
    const wp     = WALLPAPERS[cfg.wallpaper] || WALLPAPERS.paint;
    const sm     = SOFA_MODELS[cfg.sofaModel] || SOFA_MODELS.straight;
    const sf     = SOFA_FABRICS[cfg.sofaFabric] || SOFA_FABRICS.velour;
    const cm     = CHAIR_MODELS[cfg.chairModel] || CHAIR_MODELS.classic;
    const tm     = TABLE_MODELS[cfg.tableModel] || TABLE_MODELS.kept;
    const sk     = SINKS[cfg.sink] || SINKS.black_quartz;
    const cnt    = COUNTERS[cfg.counter] || COUNTERS.calacatta;

    // Non-kitchen room estimates (living, bedroom, bathroom, hallway)
    if (roomType !== 'kitchen' && roomType !== 'custom_plan') {
      const rInfo = ROOM_TYPES.find(r => r.id === roomType) || ROOM_TYPES[1];
      const workCost = Math.round((area * tierObj.rateM2 * modeObj.workMult) / 1000) * 1000;
      const lines = [
        {
          key: 'room_work',
          name: `${rInfo.name} · «${tierObj.name}» (${area.toFixed(1)} м²)`,
          desc: `${modeObj.name} · ${modeObj.tag}`,
          price: workCost,
          highlight: true
        }
      ];
      if (roomType === 'living') {
        lines.push({ key: 'sofa', name: `Диван «${sm.name}»`, desc: `${sf.name} · + ковёр и журнальный столик`, price: sm.price + sf.priceDelta + 34000 });
        lines.push({ key: 'media', name: 'ТВ-зона, рейки и стеллаж', desc: `Столешница консоли: ${cnt.name}`, price: Math.round(52000 * scale) });
      } else if (roomType === 'bedroom') {
        lines.push({ key: 'bed', name: 'Кровать, матрас и тумбы', desc: `Текстиль: ${sf.name}`, price: Math.round(88000 + sf.priceDelta) });
        lines.push({ key: 'wardrobe', name: 'Шкаф до потолка', desc: 'С плавным открыванием в 3D', price: Math.round(68000 * scale) });
      } else if (roomType === 'bathroom') {
        lines.push({ key: 'plumbing', name: `Ванна, душ и тумба (${sk.name})`, desc: `Столешница ${cnt.name} + зеркало LED`, price: Math.round(92000 + sk.price) });
      } else {
        lines.push({ key: 'hall_set', name: 'Шкаф-купе, банкетка и зеркало', desc: 'С 3D-рейками и тёплой подсветкой', price: Math.round(74000 * scale) });
      }
      if (inc.finish) {
        lines.push({
          key: 'finish',
          name: 'Отделка, пол, обои и свет',
          desc: `${wp.name} · ${fl.name} · ${pn.name}`,
          price: Math.round(fl.price * scale * 0.85) + pn.price + wp.priceDelta + 16000
        });
      }
      let total = lines.reduce((s, r) => s + r.price, 0);
      if (inc.install) {
        const inst = Math.round(total * 0.10 / 1000) * 1000;
        lines.push({ key: 'install', name: 'Доставка, занос и сборка (10%)', desc: 'Монтаж мебели, техники и света', price: inst });
        total += inst;
      }
      return { lines, total };
    }

    const baseCab = Math.round(180000 * scale);
    const fStyle = FACADE_STYLES[cfg.facadeStyle] || FACADE_STYLES.flat;
    const uLay   = UPPER_LAYOUTS[cfg.upperLayout] || UPPER_LAYOUTS.full_mezz;
    const bLay   = BASE_LAYOUTS[cfg.stove] || BASE_LAYOUTS.under;
    const hndl   = HANDLES[cfg.handle] || HANDLES.gola_black;
    const bs     = BACKSPLASHES[cfg.backsplash] || BACKSPLASHES.calacatta;
    const hd     = HOODS[cfg.hood] || HOODS.angled_black;
    const dw     = DISHWASHERS[cfg.dishwasher] || DISHWASHERS.none;
    const tvz    = TV_ZONES[cfg.tvZone] || TV_ZONES.empty;
    const lenLabel = ((room && room.L ? room.L : 3.65) - 0.1).toFixed(2);
    const cabPrice = Math.max(95000, baseCab + fStyle.priceDelta + uLay.priceDelta + bLay.priceDelta + hndl.priceDelta);

    const lines = [
      {
        key: 'facade',
        name: `Гарнитур ${lenLabel} м (${fStyle.name})`,
        desc: `${uLay.name} · ${bLay.name} · ${hndl.name}`,
        price: cabPrice,
        highlight: true
      },
      {
        key: 'counter',
        name: `Столешница (${cnt.name})`,
        desc: `Толщина ${Math.round(cnt.thick * 1000)} мм · вырезы под мойку и варочную`,
        price: Math.round(cnt.price * scale)
      },
      {
        key: 'back',
        name: `Фартук (${bs.name})`,
        desc: cfg.ledBack === false ? 'Стеновая панель / плитка' : 'Стеновая панель / плитка + LED подсветка',
        price: Math.round(bs.price * scale) + (cfg.ledBack === false ? -4500 : 0)
      },
      {
        key: 'sink',
        name: `Мойка и смеситель (${sk.name})`,
        desc: 'Глубокая чаша, дозатор мыла, питьевой кран и сифон',
        price: sk.price
      },
      {
        key: 'appliances',
        name: `Индукция, духовка и вытяжка`,
        desc: `${bLay.name} · ${hd.name} (Bosch сохраняется)`,
        price: 78000 + hd.price
      }
    ];

    if (inc.dishwasher && dw.price > 0) {
      lines.push({
        key: 'dishwasher',
        name: `Посудомойка (${dw.name})`,
        desc: dw.openPanel ? 'С открытой панелью и подключением' : 'Встраиваемая, скрытый фасад + монтаж',
        price: dw.price
      });
    }

    if (inc.dining) {
      const chCount = Math.max(0, inc.chairCount);
      const sofaPrice = sm.price + sf.priceDelta;
      const chairsPrice = cm.pricePer * chCount;
      lines.push({
        key: 'dining',
        name: `Диван «${sm.name}» + ${chCount} стул(а)`,
        desc: `${sf.name} · ${cm.name}${tm.price > 0 ? ' · ' + tm.name : ' (стол сохраняется)'}`,
        price: sofaPrice + chairsPrice + tm.price
      });
    }

    if (inc.finish) {
      lines.push({
        key: 'finish',
        name: `Обои, пол, свет и шторы`,
        desc: `${wp.name} · ${fl.name} · ${pn.name}`,
        price: Math.round(fl.price * scale) + pn.price + 24000 + wp.priceDelta
      });
    }

    if (tvz.price > 0) {
      lines.push({
        key: 'tvzone',
        name: `Зона под ТВ (${tvz.name})`,
        desc: 'Дополнительный модуль (опция)',
        price: tvz.price
      });
    }

    if (repairMode === 'refresh') {
      const saving = -Math.round((cabPrice * 0.45 + Math.round(fl.price * scale) * 0.55) / 1000) * 1000;
      lines.push({
        key: 'refresh_save',
        name: 'Экономия «Освежение интерьера»',
        desc: 'Без демонтажа, стяжки и полной замены корпусов',
        price: saving
      });
    }

    let total = lines.reduce((s, r) => s + r.price, 0);
    if (inc.install) {
      const inst = Math.round(total * 0.10 / 1000) * 1000;
      lines.push({
        key: 'install',
        name: 'Доставка, занос и сборка под ключ (10%)',
        desc: 'Монтаж мебели, техники, подключение мойки и ПММ',
        price: inst
      });
      total += inst;
    }

    return { lines, total };
  }

  // Smart Budget Auto-Picker: picks best harmonious combo within maxBudget!
  function autoPickForBudget(maxBudget, mood, currentCfg, room, includeOpts = {}) {
    const pool = mood && mood !== 'all' ? STYLES.filter(s => s.group === mood) : STYLES;
    const baseStyle = pool[0] || STYLES[0];

    const tiers = [
      // Tier 0: Ultra Economy
      { facadeStyle: 'flat', upperLayout: 'standard', stove: 'under', handle: 'bar_black', counter: 'oak_warm', backsplash: 'subway_white', floor: 'oak_grey', sink: 'black_quartz', hood: 'integrated', dishwasher: 'none', pendant: 'ceiling_flush', sofaModel: 'bench', sofaFabric: 'velour', chairModel: 'minimal_slim', tableModel: 'kept', wallpaper: 'paint', tvZone: 'empty', ledBack: false },
      // Tier 1: Economy + DW compact
      { facadeStyle: 'flat', upperLayout: 'open_shelves', stove: 'under', handle: 'bar_black', counter: 'black_slim', backsplash: 'subway_white', floor: 'oak_grey', sink: 'black_quartz', hood: 'integrated', dishwasher: 'compact_45', pendant: 'rattan', sofaModel: 'bench', sofaFabric: 'velour', chairModel: 'minimal_slim', tableModel: 'kept', wallpaper: 'paint', tvZone: 'empty', ledBack: true },
      // Tier 2: Comfort
      { facadeStyle: 'flat', upperLayout: 'full_mezz', stove: 'under', handle: 'gola_black', counter: 'concrete', backsplash: 'subway_white', floor: 'oak_grey', sink: 'black_quartz', hood: 'angled_black', dishwasher: 'integrated_45', pendant: 'ring_black', sofaModel: 'straight', sofaFabric: 'velour', chairModel: 'classic', tableModel: 'kept', wallpaper: 'paint', tvZone: 'empty', ledBack: true },
      // Tier 3: Comfort+
      { facadeStyle: 'j_pull', upperLayout: 'full_mezz', stove: 'under', handle: 'gola_black', counter: 'calacatta', backsplash: 'calacatta', floor: 'oak_warm', sink: 'gunmetal', hood: 'angled_black', dishwasher: 'integrated_60', pendant: 'linear', sofaModel: 'scandi_wood', sofaFabric: 'velour', chairModel: 'scandi_arc', tableModel: 'kept', wallpaper: 'wp_stripes', tvZone: 'empty', ledBack: true },
      // Tier 4: Standard+
      { facadeStyle: 'shaker', upperLayout: 'full_mezz', stove: 'tower', handle: 'bar_brass', counter: 'travertine', backsplash: 'subway_sage', floor: 'oak_warm', sink: 'brass_black', hood: 'integrated', dishwasher: 'integrated_60', pendant: 'globes', sofaModel: 'boucle_curve', sofaFabric: 'boucle', chairModel: 'scandi_arc', tableModel: 'kept', wallpaper: 'wp_arches', tvZone: 'empty', ledBack: true },
      // Tier 5: Premium
      { facadeStyle: 'fluted', upperLayout: 'deep_mezz', stove: 'tower', handle: 'gola_brass', counter: 'travertine', backsplash: 'travertine', floor: 'wood_walnut', sink: 'brass_black', hood: 'chimney', dishwasher: 'integrated_60', pendant: 'double_rings', sofaModel: 'corner_l', sofaFabric: 'boucle', chairModel: 'armchair', tableModel: 'kept', wallpaper: 'wp_plaster', tvZone: 'empty', ledBack: true },
      // Tier 6: Flagship Luxury
      { facadeStyle: 'frame_glass', upperLayout: 'vitrines_all', stove: 'dual_towers', handle: 'gola_brass', counter: 'travertine', backsplash: 'terrazzo', floor: 'terrazzo', sink: 'apron_white', hood: 'chimney', dishwasher: 'integrated_60', pendant: 'molecule', sofaModel: 'chester', sofaFabric: 'leather', chairModel: 'armchair', tableModel: 'kept', wallpaper: 'wp_slats_wood', tvZone: 'console', ledBack: true }
    ];

    const pickColors = s => ({
      upperHex: s.upperHex, lowerHex: s.lowerHex, mezzHex: s.mezzHex,
      sofaHex: s.sofaHex, cushionHex: s.cushionHex, chairHex: s.chairHex,
      curtainHex: s.curtainHex, wallHex: s.wallHex, wallAccent: s.wallAccent
    });

    const target = maxBudget > 0 ? maxBudget : 9999999;
    let best = { ...baseStyle, ...tiers[0], ...pickColors(baseStyle), useCustomFacade: false };
    let bestCost = computeEstimate(best, room, includeOpts).total;

    for (const t of tiers) {
      const cand = { ...baseStyle, ...t, ...pickColors(baseStyle), useCustomFacade: false };
      if (includeOpts.wantDishwasher && cand.dishwasher === 'none') cand.dishwasher = 'compact_45';
      // Keep style's nice palette accents for upper tiers
      if (t !== tiers[0] && mood !== 'all') {
        if (baseStyle.backsplash && t.backsplash !== 'subway_white') cand.backsplash = baseStyle.backsplash;
        if (baseStyle.floor && t.floor !== 'oak_grey') cand.floor = baseStyle.floor;
      }
      const c = computeEstimate(cand, room, includeOpts).total;
      if (c <= target && c >= bestCost) {
        best = cand;
        bestCost = c;
      }
    }

    // Try fine-tuning single upgrades while staying <= target
    if (bestCost < target - 9000) {
      const upgrades = [
        ['ledBack', true],
        ['dishwasher', 'integrated_45'],
        ['dishwasher', 'integrated_60'],
        ['pendant', 'ring_brass'],
        ['pendant', 'double_rings'],
        ['sofaModel', 'scandi_wood'],
        ['sofaModel', 'boucle_curve'],
        ['facadeStyle', 'shaker'],
        ['facadeStyle', 'fluted'],
        ['stove', 'tower']
      ];
      for (const [k, v] of upgrades) {
        const trial = { ...best, [k]: v };
        const tc = computeEstimate(trial, room, includeOpts).total;
        if (tc <= target && tc > bestCost) {
          best = trial;
          bestCost = tc;
        }
      }
    }
    return { cfg: best, total: bestCost, styleId: baseStyle.id };
  }

  // Live recommendation helper & 3-question quiz solver!
  function buildRecommendations({ roomType = 'kitchen', repairMode = 'full', tier = 'city', budgetMax = 0, aisleCm = 76 }) {
    const recs = [];
    if (repairMode === 'refresh') {
      recs.push({
        icon: '✨',
        title: 'Освежение без грязи: фасады + обои + свет',
        desc: 'Экономия до 40% — не трогая стены и пол, замените свет (кольцо или молекулу), диван и шторы.',
        actionLabel: 'Применить «Тихая Роскошь»',
        styleId: 'quiet_luxury'
      });
    } else if (tier === 'penthouse') {
      recs.push({
        icon: '🏙',
        title: 'Уровень Москва-Сити',
        desc: 'Бетонные акценты, стеклянные витрины в алюминиевой рамке, кожаный диван и двойные кольца LED.',
        actionLabel: 'Применить «Москва-Сити»',
        styleId: 'moscow_city'
      });
    } else {
      recs.push({
        icon: '🎨',
        title: 'Оптимальный старт под ваш вкус',
        desc: 'Светлые стены визуально расширяют комнату на ~20%, а матовый низ скрывает отпечатки.',
        actionLabel: 'Применить «Сканди-Монохром»',
        styleId: 'scandi_bw'
      });
    }

    if (roomType === 'kitchen' && aisleCm < 65) {
      recs.push({
        icon: '📏',
        title: `Тесноватый проход (~${aisleCm} см)`,
        desc: 'Поставьте узкую банкетку вместо глубокого дивана — проход сразу станет удобнее на 14 см!',
        actionLabel: 'Поставить банкетку',
        patch: { sofaModel: 'bench' }
      });
    } else if (roomType === 'bedroom') {
      recs.push({
        icon: '🛏',
        title: 'Уютная спальня с тёплым светом',
        desc: 'Мягкие обои «Лён» + свет 2700K + шкаф до потолка создают спокойную атмосферу.',
        actionLabel: 'Включить уют 2700K + Лён',
        patch: { wallpaper: 'wp_linen', pendant: 'rattan', lighting: 'cozy' }
      });
    } else if (roomType === 'bathroom') {
      recs.push({
        icon: '🚿',
        title: 'Светлая ванная как в отеле',
        desc: 'Травертин или терраццо + латунные акценты и тёплая LED-подсветка зеркала.',
        actionLabel: 'Применить травертин',
        patch: { backsplash: 'travertine', floor: 'terrazzo', sink: 'brass_black' }
      });
    } else {
      recs.push({
        icon: '🍽',
        title: 'Встраиваемая посудомойка 60 см',
        desc: 'Экономит до 6 часов в неделю и скрывается за единым фасадом рядом с мойкой.',
        actionLabel: 'Встроить ПММ 60 см',
        patch: { dishwasher: 'integrated_60', openDw: true }
      });
    }

    recs.push({
      icon: '💡',
      title: budgetMax > 0 && budgetMax <= 340000 ? 'Рациональный бюджет' : 'Эффектный свет меняет всё',
      desc: budgetMax > 0 && budgetMax <= 340000
        ? 'Отделка «СТАРТ» + открытые полки + потолочная таблетка красиво уложатся в бюджет.'
        : 'Замените обычный плафон на «Молекулу» или «LED-волну» — интерьер сразу выглядит дороже!',
      actionLabel: budgetMax > 0 && budgetMax <= 340000 ? 'Режим «СТАРТ»' : 'Люстра «Молекула»',
      patch: budgetMax > 0 && budgetMax <= 340000
        ? { facadeStyle: 'flat', upperLayout: 'open_shelves', pendant: 'ceiling_flush' }
        : { pendant: 'molecule' }
    });

    return recs;
  }

  function solveQuiz({ priority = 'balance', mood = 'light', people = 'family' }) {
    let tier = 'city', styleId = 'scandi_bw', sofaModel = 'straight', dishwasher = 'integrated_60', pendant = 'ring_black';
    if (priority === 'budget') { tier = 'start'; pendant = 'rattan'; dishwasher = 'compact_45'; }
    if (priority === 'cozy')   { tier = 'atelier'; pendant = 'arch_led'; sofaModel = 'boucle_curve'; }
    if (priority === 'wow')    { tier = 'penthouse'; pendant = 'double_rings'; sofaModel = 'modular_island'; }

    if (mood === 'light')   styleId = priority === 'budget' ? 'scandi_light' : 'quiet_luxury';
    if (mood === 'bw')      styleId = priority === 'wow' ? 'moscow_city' : 'scandi_bw';
    if (mood === 'warm')    styleId = priority === 'cozy' ? 'cashmere_walnut' : 'powder_quartz';
    if (mood === 'dark')    styleId = priority === 'wow' ? 'moscow_city' : 'japandi_dark';
    if (mood === 'accent')  styleId = priority === 'wow' ? 'neo_emerald' : 'indigo_marine';

    if (people === 'couple' && priority === 'budget') sofaModel = 'daybed';
    if (people === 'family' && priority !== 'budget') sofaModel = 'corner_l';
    if (people === 'guests') { sofaModel = 'modular_island'; dishwasher = 'integrated_60'; }

    const st = STYLES.find(s => s.id === styleId) || STYLES[0];
    const tObj = REPAIR_TIERS.find(t => t.id === tier) || REPAIR_TIERS[1];
    return {
      tier,
      styleId,
      title: `${tObj.name} · «${st.name}»`,
      desc: `Диван: ${SOFA_MODELS[sofaModel].name} · Свет: ${PENDANTS[pendant].name} · ПММ: ${DISHWASHERS[dishwasher].name}`,
      cfg: { ...st, sofaModel, pendant, dishwasher, useCustomFacade: false }
    };
  }

  return {
    PROJECTS, REPAIR_MODES, REPAIR_TIERS, ROOM_TYPES,
    BALCONY_GLAZING, BALCONY_WARDROBES, BALCONY_ROPES, BALCONY_SEATING, STAIR_PRICES, computeHouseEstimate,
    FACADE_COLORS, SOFA_COLORS, SOFA_MODELS, SOFA_FABRICS, CHAIR_MODELS, TABLE_MODELS,
    CURTAIN_COLORS, WALL_COLORS, WALLPAPERS,
    PHOTO_TAGS, KEEP_OPTIONS, CHANGE_OPTIONS, WISH_OPTIONS,
    FACADE_STYLES, UPPER_LAYOUTS, BASE_LAYOUTS, STOVES, DISHWASHERS, MODULE_ORDERS,
    HANDLES, COUNTERS, BACKSPLASHES, FLOORS, SINKS,
    HOODS, PENDANTS, LIGHT_MODES, TV_ZONES, BUDGET_PRESETS,
    LAYOUT_PRESETS, cloneDefaultLayout,
    STYLES,
    hexToRGB, formatRub, formatShortRub, computeEstimate, autoPickForBudget,
    buildRecommendations, solveQuiz
  };
})();