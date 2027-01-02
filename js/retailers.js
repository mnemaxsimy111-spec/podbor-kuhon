/* ==========================================================================
   ПРИВЯЗКА КАТАЛОГА И СМЕТЫ К СЕТЯМ: ЛЕМАНА ПРО / СТРОЙЛАНДИЯ / ИДЕИ ДЛЯ ДОМА
   - Умные цвет-чувствительные запросы (меняется цвет фасада/дивана/штор —
     меняются ссылки и описание подбора!)
   - Честный статус ассортимента по каждой категории (например, idd35.ru —
     сильный в мойках, раковинах, свете и отделке; кухни и комнатные диваны —
     в осн. Лемана ПРО и Стройландия)
   - Загрузка справочника цен/диапазонов public/catalog_stock.json и
     коэффициентов public/prices.json с датой обновления
   - Экспорт списка закупки .CSV и текста заявки со ссылками
   ========================================================================== */

window.RETAILERS = (() => {
  'use strict';

  const STORES = [
    {
      id: 'lemana',
      name: 'Лемана ПРО',
      short: 'Лемана ПРО',
      color: '#3b9e2d',
      base: 'https://lemanapro.ru',
      catalogUrl: 'https://lemanapro.ru/catalogue/',
      searchUrl: q => `https://lemanapro.ru/search/?q=${encodeURIComponent(q)}`,
      priceMult: 1.00,
      note: 'кухни, диваны, мойки, раковины, свет, отделка',
      coverage: {
        kitchen: 'core', sofa: 'core', sink: 'core', bath_sink: 'core', lamp: 'core',
        counter: 'core', backsplash: 'core', floor: 'core', wallpaper: 'core',
        dishwasher: 'core', hood: 'core', chair: 'core', table: 'core', shelving: 'core'
      },
      categoryUrls: {
        kitchen: 'https://lemanapro.ru/catalogue/modulnaya-mebel-dlya-kuhni/',
        sofa: 'https://lemanapro.ru/catalogue/divany/',
        sink: 'https://lemanapro.ru/catalogue/moyki-dlya-kuhni/',
        bath_sink: 'https://lemanapro.ru/catalogue/rakoviny-dlya-vannoy/',
        lamp: 'https://lemanapro.ru/catalogue/lyustry/',
        counter: 'https://lemanapro.ru/catalogue/stoleshnicy/',
        backsplash: 'https://lemanapro.ru/catalogue/stenovye-paneli/',
        floor: 'https://lemanapro.ru/catalogue/laminat/',
        wallpaper: 'https://lemanapro.ru/catalogue/oboi/',
        dishwasher: 'https://lemanapro.ru/catalogue/posudomoechnye-mashiny/',
        hood: 'https://lemanapro.ru/catalogue/vytyazhki/',
        shelving: 'https://lemanapro.ru/catalogue/stellazhi-metallicheskie/'
      }
    },
    {
      id: 'stroylandiya',
      name: 'Стройландия',
      short: 'Стройландия',
      color: '#e86c1a',
      base: 'https://stroylandiya.ru',
      catalogUrl: 'https://stroylandiya.ru/catalog/',
      searchUrl: q => `https://stroylandiya.ru/search/?q=${encodeURIComponent(q)}`,
      priceMult: 0.94,
      note: 'кухни, диваны, мойки, раковины, свет, отделка',
      coverage: {
        kitchen: 'core', sofa: 'core', sink: 'core', bath_sink: 'core', lamp: 'core',
        counter: 'core', backsplash: 'core', floor: 'core', wallpaper: 'core',
        dishwasher: 'limited', hood: 'core', chair: 'core', table: 'core', shelving: 'core'
      },
      categoryUrls: {
        kitchen: 'https://stroylandiya.ru/catalog/kuhni-951/',
        sofa: 'https://stroylandiya.ru/catalog/divany-913/',
        sink: 'https://stroylandiya.ru/catalog/moyki-kuhonnye-833/',
        bath_sink: 'https://stroylandiya.ru/catalog/rakoviny-943/',
        lamp: 'https://stroylandiya.ru/catalog/lyustry-i-svetilniki-835/',
        shelving: 'https://stroylandiya.ru/search/?q=%D1%81%D1%82%D0%B5%D0%BB%D0%BB%D0%B0%D0%B6%20%D0%BC%D0%B5%D1%82%D0%B0%D0%BB%D0%BB%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9'
      }
    },
    {
      id: 'idd',
      name: 'Идеи для дома',
      short: 'Идеи для дома',
      color: '#1f5ea8',
      base: 'https://idd35.ru',
      catalogUrl: 'https://idd35.ru/catalog/',
      searchUrl: q => `https://idd35.ru/catalog/?s=${encodeURIComponent(q)}`,
      priceMult: 0.98,
      note: 'мойки, раковины, свет, плитка, ламинат, обои, столы и стулья (idd35.ru)',
      coverage: {
        kitchen: 'limited', sofa: 'limited', sink: 'core', bath_sink: 'core', lamp: 'core',
        counter: 'limited', backsplash: 'core', floor: 'core', wallpaper: 'core',
        dishwasher: 'limited', hood: 'limited', chair: 'core', table: 'core', shelving: 'limited'
      },
      categoryUrls: {
        kitchen: 'https://idd35.ru/category/00001796/',
        sofa: 'https://idd35.ru/category/00004035/',
        sink: 'https://idd35.ru/category/00001796/',
        bath_sink: 'https://idd35.ru/category/00000421/',
        lamp: 'https://idd35.ru/category/00002237/',
        counter: 'https://idd35.ru/category/00001796/',
        backsplash: 'https://idd35.ru/category/00005041/',
        floor: 'https://idd35.ru/category/00001050/',
        wallpaper: 'https://idd35.ru/category/00002478/',
        dishwasher: 'https://idd35.ru/category/00000285/',
        hood: 'https://idd35.ru/category/00000285/',
        chair: 'https://idd35.ru/category/00004035/',
        table: 'https://idd35.ru/category/00004032/',
        shelving: 'https://idd35.ru/catalog/'
      }
    }
  ];

  const REGIONS = [
    { id: 'rf',    name: 'Средний по РФ',                    mult: 1.00 },
    { id: 'msk',   name: 'Москва и МО',                      mult: 1.06 },
    { id: 'spb',   name: 'Санкт-Петербург',                  mult: 1.02 },
    { id: 'south', name: 'Краснодар / Юг',                   mult: 1.01 },
    { id: 'ekb',   name: 'Екатеринбург / Новосибирск',       mult: 0.99 },
    { id: 'reg',   name: 'Вологда / Оренбург / Уфа / Казань',mult: 0.96 }
  ];

  const stockMeta = {
    updatedAt: '30.12.2026',
    loaded: false,
    priceRanges: {
      kitchen:    { min: 25000, max: 185000, unit: 'гарнитур' },
      sofa:       { min: 6400,  max: 75000,  unit: 'шт.' },
      sink:       { min: 2900,  max: 18000,  unit: 'шт.' },
      bath_sink:  { min: 1800,  max: 28000,  unit: 'шт.' },
      lamp:       { min: 950,   max: 18000,  unit: 'шт.' },
      counter:    { min: 6500,  max: 48000,  unit: 'комплект' },
      backsplash: { min: 3500,  max: 26000,  unit: 'комплект' },
      floor:      { min: 900,   max: 3600,   unit: 'м²' },
      wallpaper:  { min: 1200,  max: 5800,   unit: 'рулон' },
      dishwasher: { min: 26000, max: 68000,  unit: 'шт.' },
      hood:       { min: 4500,  max: 29000,  unit: 'шт.' },
      chair:      { min: 2900,  max: 14500,  unit: 'шт.' },
      table:      { min: 6500,  max: 48000,  unit: 'шт.' },
      shelving:   { min: 2900,  max: 18500,  unit: 'шт.' }
    }
  };

  function getStore(id) { return STORES.find(s => s.id === id) || null; }
  function getRegion(id) {
    if (window.RF_CITIES) return window.RF_CITIES.getCity(id);
    return REGIONS.find(r => r.id === id) || REGIONS[0];
  }
  function getMultiplier(storeId, regionId) {
    const r = getRegion(regionId);
    const s = getStore(storeId);
    return (s ? s.priceMult : 1.0) * r.mult;
  }
  function getStockMeta() { return stockMeta; }
  function getCategoryCoverage(storeId, catKey) {
    const s = getStore(storeId);
    if (!s || !s.coverage) return 'core';
    return s.coverage[catKey] || 'core';
  }
  function getCategoryUrl(storeId, catKey, fallbackQuery) {
    const s = getStore(storeId);
    if (!s) return '#';
    if (s.categoryUrls && s.categoryUrls[catKey] && !fallbackQuery) return s.categoryUrls[catKey];
    return fallbackQuery ? s.searchUrl(fallbackQuery) : s.catalogUrl;
  }

  function cleanTerm(str) {
    return String(str || '').replace(/[()•·,+/]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function hexToRgbArr(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function describeColor(hex, CAT, kind = 'facade') {
    const norm = String(hex || '').toLowerCase();
    const lists = kind === 'sofa'
      ? [CAT.SOFA_COLORS, CAT.FACADE_COLORS, CAT.CURTAIN_COLORS]
      : kind === 'curtain'
        ? [CAT.CURTAIN_COLORS, CAT.FACADE_COLORS, CAT.SOFA_COLORS]
        : kind === 'wall'
          ? [CAT.WALL_COLORS, CAT.FACADE_COLORS]
          : [CAT.FACADE_COLORS, CAT.SOFA_COLORS, CAT.WALL_COLORS];
    for (const arr of lists) {
      if (!arr) continue;
      const exact = arr.find(c => String(c.hex || '').toLowerCase() === norm);
      if (exact) return { name: exact.name, word: simplifyColorWord(exact.name) };
    }
    const target = hexToRgbArr(norm);
    if (!target) return { name: norm.toUpperCase() || 'Базовый', word: '' };
    let best = null, bestD = 1e9;
    lists.forEach(arr => (arr || []).forEach(c => {
      const rgb = hexToRgbArr(c.hex);
      if (!rgb) return;
      const d = (rgb[0] - target[0]) ** 2 + (rgb[1] - target[1]) ** 2 + (rgb[2] - target[2]) ** 2;
      if (d < bestD) { bestD = d; best = c; }
    }));
    const nm = best ? `оттенок «${best.name}»` : norm.toUpperCase();
    return { name: nm, word: best ? simplifyColorWord(best.name) : '' };
  }

  function simplifyColorWord(name) {
    const s = String(name || '').toLowerCase();
    if (s.includes('бел') || s.includes('снеж') || s.includes('молок') || s.includes('сливоч') || s.includes('айвор')) return 'белый';
    if (s.includes('чёрн') || s.includes('черн') || s.includes('антрац') || s.includes('асфальт')) return 'черный';
    if (s.includes('графит') || s.includes('сер')) return 'серый';
    if (s.includes('кашемир') || s.includes('грейдж') || s.includes('тауп') || s.includes('песоч') || s.includes('лен') || s.includes('лён') || s.includes('крем')) return 'бежевый';
    if (s.includes('латте') || s.includes('карамел') || s.includes('коньяк')) return 'коричневый';
    if (s.includes('орех') || s.includes('шоколад')) return 'темный орех';
    if (s.includes('шалфей') || s.includes('олив') || s.includes('мят')) return 'шалфей';
    if (s.includes('изумруд')) return 'изумрудный';
    if (s.includes('голуб')) return 'голубой';
    if (s.includes('индиго') || s.includes('петроль') || s.includes('син')) return 'синий';
    if (s.includes('пудр') || s.includes('роз')) return 'розовый';
    if (s.includes('терракот')) return 'терракота';
    if (s.includes('борд') || s.includes('винн') || s.includes('мерло')) return 'бордовый';
    if (s.includes('горчич')) return 'горчичный';
    return cleanTerm(s.split(' ')[0]);
  }

  function formatRange(catKey) {
    const r = stockMeta.priceRanges[catKey];
    if (!r) return '';
    const f = n => Number(n).toLocaleString('ru-RU');
    return `${f(r.min)} – ${f(r.max)} ₽${r.unit ? ' / ' + r.unit : ''}`;
  }

  function buildQueries(rowKey, cfg, roomType, CAT) {
    const fStyle = (CAT.FACADE_STYLES && CAT.FACADE_STYLES[cfg.facadeStyle]) || {};
    const cnt    = (CAT.COUNTERS && CAT.COUNTERS[cfg.counter]) || {};
    const bs     = (CAT.BACKSPLASHES && CAT.BACKSPLASHES[cfg.backsplash]) || {};
    const sk     = (CAT.SINKS && CAT.SINKS[cfg.sink]) || {};
    const hd     = (CAT.HOODS && CAT.HOODS[cfg.hood]) || {};
    const dw     = (CAT.DISHWASHERS && CAT.DISHWASHERS[cfg.dishwasher]) || {};
    const sm     = (CAT.SOFA_MODELS && CAT.SOFA_MODELS[cfg.sofaModel]) || {};
    const sf     = (CAT.SOFA_FABRICS && CAT.SOFA_FABRICS[cfg.sofaFabric]) || {};
    const cm     = (CAT.CHAIR_MODELS && CAT.CHAIR_MODELS[cfg.chairModel]) || {};
    const tm     = (CAT.TABLE_MODELS && CAT.TABLE_MODELS[cfg.tableModel]) || {};
    const fl     = (CAT.FLOORS && CAT.FLOORS[cfg.floor]) || {};
    const wp     = (CAT.WALLPAPERS && CAT.WALLPAPERS[cfg.wallpaper]) || {};
    const pn     = (CAT.PENDANTS && CAT.PENDANTS[cfg.pendant]) || {};
    const tvz    = (CAT.TV_ZONES && CAT.TV_ZONES[cfg.tvZone]) || {};
    const upCol  = describeColor(cfg.upperHex, CAT, 'facade');
    const loCol  = describeColor(cfg.lowerHex, CAT, 'facade');
    const sfCol  = describeColor(cfg.sofaHex, CAT, 'sofa');
    const chCol  = describeColor(cfg.chairHex, CAT, 'sofa');

    switch (rowKey) {
      case 'facade':
        return [{
          cat: 'kitchen',
          label: 'Кухонный гарнитур',
          query: cleanTerm(`кухонный гарнитур ${fStyle.name || ''} ${loCol.word || upCol.word}`)
        }];
      case 'counter':
        return [{ cat: 'counter', label: 'Столешница', query: cleanTerm(`столешница кухня ${cnt.name || ''}`) }];
      case 'back':
        return [{ cat: 'backsplash', label: 'Фартук / плитка', query: cleanTerm(`стеновая панель фартук ${bs.name || ''}`) }];
      case 'sink':
        return [
          { cat: 'sink', label: 'Мойка', query: cleanTerm(`мойка кухонная ${sk.name || ''}`) },
          { cat: 'sink', label: 'Смеситель', query: cleanTerm(`смеситель кухня ${sk.name || ''}`) }
        ];
      case 'appliances':
        return [
          { cat: 'hood', label: 'Индукция', query: 'варочная панель индукционная' },
          { cat: 'hood', label: 'Вытяжка', query: cleanTerm(`вытяжка кухонная ${hd.name || ''}`) }
        ];
      case 'dishwasher':
        return [{ cat: 'dishwasher', label: 'Посудомойка', query: cleanTerm(`посудомоечная машина встраиваемая ${dw.width === 0.6 ? '60 см' : '45 см'}`) }];
      case 'dining': {
        const items = [
          { cat: 'sofa', label: 'Диван', query: cleanTerm(`диван ${sm.name || ''} ${sf.name || ''} ${sfCol.word}`) },
          { cat: 'chair', label: 'Стулья', query: cleanTerm(`стул кухонный ${cm.name || ''} ${chCol.word}`) }
        ];
        if (tm.price > 0) items.push({ cat: 'table', label: 'Стол', query: cleanTerm(`стол обеденный ${tm.name || ''}`) });
        return items;
      }
      case 'finish':
        return [
          { cat: 'floor', label: 'Пол', query: cleanTerm(`напольное покрытие ${fl.name || 'ламинат'}`) },
          { cat: 'wallpaper', label: 'Обои', query: cleanTerm(wp.id === 'paint' ? 'краска для стен моющаяся' : `обои ${wp.name || ''}`) },
          { cat: 'lamp', label: 'Свет', query: cleanTerm(`люстра светильник ${pn.name || ''}`) }
        ];
      case 'tvzone':
        return [{ cat: 'table', label: 'Тумба ТВ', query: cleanTerm(`тумба под телевизор ${tvz.name || ''}`) }];
      case 'sofa':
        return [{ cat: 'sofa', label: 'Диван', query: cleanTerm(`диван ${sm.name || ''} ${sf.name || ''} ${sfCol.word}`) }];
      case 'media':
        return [{ cat: 'wallpaper', label: 'ТВ-зона / рейки', query: 'декоративные рейки стена тумба тв' }];
      case 'bed':
        return [{ cat: 'sofa', label: 'Кровать', query: 'кровать двуспальная матрас' }];
      case 'wardrobe':
        return [{ cat: 'kitchen', label: 'Шкаф', query: 'шкаф купе распашной высокий' }];
      case 'plumbing':
        return [
          { cat: 'bath_sink', label: 'Ванна', query: 'ванна акриловая душевая перегородка' },
          { cat: 'bath_sink', label: 'Раковина / тумба', query: cleanTerm(`тумба с раковиной зеркало подсветка`) }
        ];
      case 'hall_set':
        return [{ cat: 'kitchen', label: 'Прихожая', query: 'шкаф в прихожую банкетка зеркало' }];
      case 'room_work':
        return [{ cat: 'backsplash', label: 'Смеси и материалы', query: roomType === 'bathroom' ? 'клей для плитки гидроизоляция' : 'штукатурка шпаклевка грунтовка' }];
      default:
        return [];
    }
  }

  function makeStoreLinks(catKey, query, cityId, retailId, cfg, roomType) {
    const CT = window.RF_CITIES;
    const SC = window.SKU_CATALOG;
    const list = retailId && retailId !== 'all' ? STORES.filter(s => s.id === retailId) : STORES;
    return list.map(st => {
      const cov = getCategoryCoverage(st.id, catKey);
      const av = CT ? CT.getStoreAvailability(cityId, st.id) : { hasStore: true, city: getRegion(cityId), address: '', nearest: [] };
      let statusKind = 'ok', statusText = '✓ в городе';
      if (cov === 'limited') {
        statusKind = 'limited';
        statusText = st.id === 'idd' ? (av.hasStore ? 'под заказ' : 'осн. отделка') : 'огр. выбор';
      } else if (!av.hasStore) {
        statusKind = 'remote';
        statusText = av.nearest[0] ? `~${av.nearest[0].distKm} км` : 'онлайн';
      }
      const matched = (SC && cfg) ? SC.getBestSkuByStore(catKey, st.id, cfg, roomType) : null;
      const catUrl = getCategoryUrl(st.id, catKey, '');
      // idd35.ru is a Nuxt 3 SPA: direct /product/<CODE>/ and /category/0000XXXX/ ALWAYS work!
      const primaryUrl = st.id === 'idd'
        ? (matched ? matched.url : catUrl)
        : (query ? st.searchUrl(query) : (matched ? SC.getModelSearchUrl(matched) : catUrl));
      return {
        storeId: st.id,
        name: st.name,
        short: st.short,
        color: st.color,
        url: primaryUrl,
        skuUrl: matched ? matched.url : '',
        colorUrl: st.id === 'idd' ? catUrl : (query ? st.searchUrl(query) : catUrl),
        sku: matched ? matched.sku : '',
        skuTitle: matched ? matched.title : '',
        catUrl,
        coverage: cov,
        hasStore: av.hasStore,
        address: av.address,
        nearest: av.nearest[0] || null,
        statusKind,
        statusText
      };
    });
  }

  function buildItemCard(catKey, cfg, roomType, CAT, cityId, retailId = 'all', room = { W: 2.85, L: 3.65 }) {
    const mult = getMultiplier(retailId, cityId);
    const scale = Math.max(0.75, Math.min(2.2, (room.W * room.L) / 10.4));
    const fStyle = (CAT.FACADE_STYLES && CAT.FACADE_STYLES[cfg.facadeStyle]) || {};
    const cnt    = (CAT.COUNTERS && CAT.COUNTERS[cfg.counter]) || {};
    const bs     = (CAT.BACKSPLASHES && CAT.BACKSPLASHES[cfg.backsplash]) || {};
    const sk     = (CAT.SINKS && CAT.SINKS[cfg.sink]) || {};
    const hd     = (CAT.HOODS && CAT.HOODS[cfg.hood]) || {};
    const dw     = (CAT.DISHWASHERS && CAT.DISHWASHERS[cfg.dishwasher]) || {};
    const sm     = (CAT.SOFA_MODELS && CAT.SOFA_MODELS[cfg.sofaModel]) || {};
    const sf     = (CAT.SOFA_FABRICS && CAT.SOFA_FABRICS[cfg.sofaFabric]) || {};
    const cm     = (CAT.CHAIR_MODELS && CAT.CHAIR_MODELS[cfg.chairModel]) || {};
    const tm     = (CAT.TABLE_MODELS && CAT.TABLE_MODELS[cfg.tableModel]) || {};
    const fl     = (CAT.FLOORS && CAT.FLOORS[cfg.floor]) || {};
    const wp     = (CAT.WALLPAPERS && CAT.WALLPAPERS[cfg.wallpaper]) || {};
    const pn     = (CAT.PENDANTS && CAT.PENDANTS[cfg.pendant]) || {};
    const upCol  = describeColor(cfg.upperHex, CAT, 'facade');
    const loCol  = describeColor(cfg.lowerHex, CAT, 'facade');
    const sfCol  = describeColor(cfg.sofaHex, CAT, 'sofa');
    const chCol  = describeColor(cfg.chairHex, CAT, 'sofa');
    const crCol  = describeColor(cfg.curtainHex, CAT, 'curtain');
    const wlCol  = describeColor(cfg.wallHex, CAT, 'wall');
    const adj = v => Math.round((v * mult) / 100) * 100;

    let spec = null;
    if (catKey === 'kitchen') {
      spec = {
        key: 'kitchen', icon: '🍳', label: 'Кухня / фасады',
        title: `${fStyle.name || 'Гладкий мат'}`,
        detail: `Верх: ${upCol.name} · Низ: ${loCol.name}`,
        swatch: cfg.lowerHex, swatch2: cfg.upperHex, colorName: `${upCol.name} / ${loCol.name}`,
        query: cleanTerm(`кухонный гарнитур ${fStyle.name || ''} ${loCol.word || upCol.word}`),
        price: adj((148000 + (fStyle.priceDelta || 0)) * scale),
        range: formatRange('kitchen')
      };
    } else if (catKey === 'sofa') {
      spec = {
        key: 'sofa', icon: '🛋', label: 'Диван',
        title: sm.name || 'Диван',
        detail: `${sf.name || 'Велюр'} · ${sfCol.name}`,
        swatch: cfg.sofaHex, colorName: sfCol.name,
        query: cleanTerm(`диван ${sm.name || ''} ${sf.name || ''} ${sfCol.word}`),
        price: adj((sm.price || 42000) + (sf.priceDelta || 0)),
        range: formatRange('sofa')
      };
    } else if (catKey === 'sink') {
      const isBath = roomType === 'bathroom';
      spec = {
        key: isBath ? 'bath_sink' : 'sink', icon: '🚰', label: isBath ? 'Раковина (ванная)' : 'Мойка и смеситель',
        title: isBath ? 'Раковина / тумба с зеркалом' : (sk.name || 'Кухонная мойка'),
        detail: isBath ? 'Подвесная или накладная керамика' : 'Чаша + смеситель в тон',
        swatch: sk.swatch || '#1c1d20', colorName: sk.name || '',
        query: cleanTerm(isBath ? `раковина в ванную тумба ${sk.name || ''}` : `мойка кухонная ${sk.name || ''}`),
        price: adj(sk.price || 24000),
        range: formatRange(isBath ? 'bath_sink' : 'sink')
      };
    } else if (catKey === 'lamp') {
      spec = {
        key: 'lamp', icon: '💡', label: 'Светильник / люстра',
        title: pn.name || 'Люстра',
        detail: 'Основной свет обеденной / жилой зоны',
        swatch: pn.swatch || '#1c1d20', colorName: pn.name || '',
        query: cleanTerm(`люстра светильник ${pn.name || ''}`),
        price: adj(pn.price || 18000),
        range: formatRange('lamp')
      };
    } else if (catKey === 'counter') {
      spec = {
        key: 'counter', icon: '🪨', label: 'Столешница',
        title: cnt.name || 'Столешница',
        detail: `Толщина ${Math.round((cnt.thick || 0.038) * 1000)} мм`,
        swatch: cnt.swatch || '#eee', colorName: cnt.name || '',
        query: cleanTerm(`столешница кухня ${cnt.name || ''}`),
        price: adj((cnt.price || 49000) * scale),
        range: formatRange('counter')
      };
    } else if (catKey === 'backsplash') {
      spec = {
        key: 'backsplash', icon: '🧱', label: 'Фартук / плитка',
        title: bs.name || 'Фартук',
        detail: cfg.ledBack === false ? 'Без LED-ленты' : 'С LED-подсветкой',
        swatch: bs.swatch || '#eee', colorName: bs.name || '',
        query: cleanTerm(`фартук стеновая панель плитка ${bs.name || ''}`),
        price: adj((bs.price || 24000) * scale),
        range: formatRange('backsplash')
      };
    } else if (catKey === 'dishwasher') {
      spec = {
        key: 'dishwasher', icon: '🍽', label: 'Посудомойка',
        title: dw.name || 'Без ПММ',
        detail: dw.price > 0 ? (dw.openPanel ? 'Открытая панель' : 'Скрытый фасад') : 'Можно добавить в 1 клик',
        swatch: '#d0d5dd', colorName: '',
        query: cleanTerm(`посудомоечная машина встраиваемая ${dw.width === 0.6 ? '60 см' : '45 см'}`),
        price: adj(dw.price || 0),
        range: formatRange('dishwasher')
      };
    } else if (catKey === 'floor') {
      spec = {
        key: 'floor', icon: '🪵', label: 'Пол',
        title: fl.name || 'Ламинат',
        detail: 'Под текущую площадь комнаты',
        swatch: fl.swatch || '#b9b4ac', colorName: fl.name || '',
        query: cleanTerm(`напольное покрытие ${fl.name || 'ламинат'}`),
        price: adj((fl.price || 36000) * scale),
        range: formatRange('floor')
      };
    } else if (catKey === 'wallpaper') {
      spec = {
        key: 'wallpaper', icon: '🖼', label: 'Обои / стены',
        title: wp.id === 'paint' ? `Покраска (${wlCol.name})` : (wp.name || 'Обои'),
        detail: `Шторы: ${crCol.name}`,
        swatch: wp.id === 'paint' ? cfg.wallHex : (wp.swatch || '#eee'),
        colorName: wp.id === 'paint' ? wlCol.name : (wp.name || ''),
        query: cleanTerm(wp.id === 'paint' ? `краска для стен моющаяся ${wlCol.word}` : `обои ${wp.name || ''}`),
        price: adj(wp.priceDelta || 0),
        range: formatRange('wallpaper')
      };
    } else if (catKey === 'chair') {
      spec = {
        key: 'chair', icon: '🪑', label: 'Стулья и стол',
        title: cm.name || 'Стулья',
        detail: `${chCol.name} · ${tm.price > 0 ? tm.name : 'свой стол сохраняется'}`,
        swatch: cfg.chairHex, colorName: chCol.name,
        query: cleanTerm(`стул кухонный ${cm.name || ''} ${chCol.word}`),
        price: adj((cm.pricePer || 7500) * 3 + (tm.price || 0)),
        range: formatRange('chair')
      };
    } else if (catKey === 'hood') {
      spec = {
        key: 'hood', icon: '🌀', label: 'Вытяжка',
        title: hd.name || 'Вытяжка',
        detail: 'Для варочной панели',
        swatch: hd.color || '#222', colorName: '',
        query: cleanTerm(`вытяжка кухонная ${hd.name || ''}`),
        price: adj(hd.price || 18000),
        range: formatRange('hood')
      };
    } else if (catKey === 'shelving') {
      spec = {
        key: 'shelving', icon: '🗄', label: 'Стеллажи для гаража',
        title: 'Металлический стеллаж 180×90 см',
        detail: '4–5 полок, 150–350 кг/полка',
        swatch: '#334155', colorName: 'чёрный/серый',
        query: 'стеллаж металлический для гаража',
        price: adj(6800),
        range: formatRange('shelving')
      };
    }
    if (!spec) return null;
    spec.links = makeStoreLinks(spec.key, spec.query, cityId, retailId, cfg, roomType);
    return spec;
  }

  function buildFullKit(cfg, roomType, CAT, cityId, retailId = 'all', room = { W: 2.85, L: 3.65 }) {
    const keys = roomType === 'garage'
      ? ['shelving', 'lamp', 'floor', 'sink', 'backsplash']
      : roomType === 'bathroom'
        ? ['sink', 'backsplash', 'floor', 'lamp', 'wallpaper']
        : roomType === 'kitchen'
          ? ['kitchen', 'sink', 'sofa', 'lamp', 'counter', 'backsplash', 'dishwasher', 'hood', 'chair', 'floor', 'wallpaper']
          : ['sofa', 'lamp', 'floor', 'wallpaper', 'chair'];
    return keys
      .map(k => buildItemCard(k, cfg, roomType, CAT, cityId, retailId, room))
      .filter(Boolean)
      .filter(it => !(it.key === 'dishwasher' && it.price === 0));
  }

  function loadCatalogStock(url = 'public/catalog_stock.json') {
    if (typeof fetch !== 'function') return Promise.resolve(false);
    const sep = url.includes('?') ? '&' : '?';
    return fetch(`${url}${sep}t=${Date.now()}`, { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !data.enabled) return false;
        if (data.updatedAt) stockMeta.updatedAt = String(data.updatedAt);
        if (data.priceRanges && typeof data.priceRanges === 'object') {
          Object.assign(stockMeta.priceRanges, data.priceRanges);
        }
        if (data.stores && typeof data.stores === 'object') {
          STORES.forEach(s => {
            const ov = data.stores[s.id];
            if (!ov) return;
            if (typeof ov.priceMult === 'number' && ov.priceMult > 0.3 && ov.priceMult < 3) s.priceMult = ov.priceMult;
            if (ov.coverage) s.coverage = { ...s.coverage, ...ov.coverage };
            if (ov.categoryUrls) s.categoryUrls = { ...s.categoryUrls, ...ov.categoryUrls };
          });
        }
        stockMeta.loaded = true;
        return true;
      })
      .catch(() => false);
  }

  function loadOverrides(url = 'public/prices.json') {
    if (typeof fetch !== 'function') return Promise.resolve(false);
    const sep = url.includes('?') ? '&' : '?';
    return fetch(`${url}${sep}t=${Date.now()}`, { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !data.enabled) return false;
        if (data.multipliers) {
          STORES.forEach(s => {
            const v = Number(data.multipliers[s.id]);
            if (isFinite(v) && v > 0.3 && v < 3.0) s.priceMult = v;
          });
        }
        return true;
      })
      .catch(() => false);
  }

  function buildKitText({ projectName, cityName, styleName, totalRub, kit, note, contact }) {
    const lines = [
      `ЗАЯВКА / ПОДБОРКА — ФАСАД 3D`,
      `Проект: ${projectName}`,
      `Стиль: ${styleName}`,
      `Город наличия: ${cityName}`,
      `Ориентир бюджета: ≈ ${Number(totalRub || 0).toLocaleString('ru-RU')} ₽`,
      `База цен: ${stockMeta.updatedAt}`
    ];
    if (contact) lines.push(`Контакт: ${contact}`);
    if (note) lines.push(`Комментарий: ${note}`);
    lines.push('', 'ПОДОБРАННЫЕ ПОЗИЦИИ И НАЛИЧИЕ:');
    kit.forEach((it, idx) => {
      lines.push(`${idx + 1}. ${it.label}: ${it.title} (${it.detail}) — ≈ ${it.price.toLocaleString('ru-RU')} ₽`);
      it.links.forEach(lk => {
        const skuTxt = lk.sku ? ` [${lk.storeId === 'idd' ? 'Код' : 'Арт.'} ${lk.sku}]` : '';
        lines.push(`   • ${lk.name}${skuTxt} [${lk.statusText}]: ${lk.url}`);
      });
    });
    return lines.join('\n');
  }

  function csvCell(val) {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  }

  function exportShoppingCSV(lines, total, storeId, regionId, projectName, cfg, roomType, CAT) {
    const r = getRegion(regionId);
    const s = getStore(storeId);
    const mult = getMultiplier(storeId, regionId);
    const header = [
      'Позиция', 'Описание', 'Ориентир (₽)', 'Запрос (с цветом)',
      'Лемана ПРО (наличие)', 'Стройландия (наличие)', 'Идеи для дома (наличие)'
    ];
    const rows = [header];
    lines.forEach(row => {
      if (row.price <= 0) return;
      const adj = Math.round((row.price * mult) / 100) * 100;
      const qs = buildQueries(row.key, cfg, roomType, CAT);
      const mainQ = qs.length ? qs.map(x => x.query).join(' / ') : row.name;
      const firstQ = qs.length ? qs[0].query : row.name;
      const firstCat = qs.length ? qs[0].cat : '';
      const SC = window.SKU_CATALOG;
      const iddMatch = (SC && firstCat) ? SC.getBestSkuByStore(firstCat, 'idd', cfg, roomType) : null;
      const iddLink = iddMatch ? iddMatch.url : getCategoryUrl('idd', firstCat, '');
      rows.push([
        row.name,
        row.desc || '',
        adj,
        mainQ,
        STORES[0].searchUrl(firstQ),
        STORES[1].searchUrl(firstQ),
        iddLink
      ]);
    });
    const adjTotal = Math.round((total * mult) / 1000) * 1000;
    rows.push(['ИТОГО', `${s ? s.name : 'Базовый'} · ${r.name} · ${stockMeta.updatedAt}`, adjTotal, '', STORES[0].catalogUrl, STORES[1].catalogUrl, STORES[2].catalogUrl]);

    const csv = '\uFEFF' + rows.map(line => line.map(csvCell).join(';')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const slug = String(projectName || 'fasad').replace(/[^a-zA-Zа-яА-Я0-9_-]+/g, '_').slice(0, 32);
    a.download = `spisok_zakupki_${slug}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  return {
    STORES, REGIONS, getStore, getRegion, getMultiplier, getStockMeta,
    getCategoryCoverage, getCategoryUrl, describeColor, formatRange,
    buildQueries, buildItemCard, buildFullKit, buildKitText,
    loadCatalogStock, loadOverrides, exportShoppingCSV
  };
})();
