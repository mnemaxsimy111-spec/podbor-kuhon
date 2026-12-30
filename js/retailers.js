/* ==========================================================================
   ПРИВЯЗКА СМЕТЫ К КАТАЛОГАМ НАЛИЧИЯ: ЛЕМАНА ПРО / СТРОЙЛАНДИЯ / ИДЕИ ДЛЯ ДОМА
   Статический сайт не может парсить остатки напрямую из браузера (CORS и
   защита магазинов). Поэтому модуль строит живые поисковые ссылки прямо в
   каталоги наличия каждой сети + применяет ориентировочный коэффициент сети
   и региона (переопределяется в public/prices.json без правки кода).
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
      note: 'кухни, фасады, столешницы, плитка, свет, сантехника'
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
      note: 'отделка, ламинат, обои, краски, двери, сантехника'
    },
    {
      id: 'idd',
      name: 'Идеи для дома',
      short: 'Идеи для дома',
      color: '#1f5ea8',
      base: 'https://idd35.ru',
      catalogUrl: 'https://idd35.ru/catalog/',
      searchUrl: q => `https://idd35.ru/catalog/?q=${encodeURIComponent(q)}`,
      priceMult: 0.98,
      note: 'стройматериалы, полы, обои, мебель, свет, сантехника'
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

  function cleanTerm(str) {
    return String(str || '').replace(/[()•·,+]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // Returns array of { label, query } for a given estimate row key
  function buildQueries(rowKey, cfg, roomType, CAT) {
    const fStyle = (CAT.FACADE_STYLES && CAT.FACADE_STYLES[cfg.facadeStyle]) || {};
    const cnt    = (CAT.COUNTERS && CAT.COUNTERS[cfg.counter]) || {};
    const bs     = (CAT.BACKSPLASHES && CAT.BACKSPLASHES[cfg.backsplash]) || {};
    const sk     = (CAT.SINKS && CAT.SINKS[cfg.sink]) || {};
    const hd     = (CAT.HOODS && CAT.HOODS[cfg.hood]) || {};
    const dw     = (CAT.DISHWASHERS && CAT.DISHWASHERS[cfg.dishwasher]) || {};
    const sm     = (CAT.SOFA_MODELS && CAT.SOFA_MODELS[cfg.sofaModel]) || {};
    const cm     = (CAT.CHAIR_MODELS && CAT.CHAIR_MODELS[cfg.chairModel]) || {};
    const tm     = (CAT.TABLE_MODELS && CAT.TABLE_MODELS[cfg.tableModel]) || {};
    const fl     = (CAT.FLOORS && CAT.FLOORS[cfg.floor]) || {};
    const wp     = (CAT.WALLPAPERS && CAT.WALLPAPERS[cfg.wallpaper]) || {};
    const pn     = (CAT.PENDANTS && CAT.PENDANTS[cfg.pendant]) || {};
    const tvz    = (CAT.TV_ZONES && CAT.TV_ZONES[cfg.tvZone]) || {};

    switch (rowKey) {
      case 'facade':
        return [{ label: 'Кухонный гарнитур', query: cleanTerm(`кухонный гарнитур модульный ${fStyle.name || ''}`) }];
      case 'counter':
        return [{ label: 'Столешница', query: cleanTerm(`столешница кухня ${cnt.name || ''}`) }];
      case 'back':
        return [{ label: 'Фартук / плитка', query: cleanTerm(`стеновая панель фартук ${bs.name || ''}`) }];
      case 'sink':
        return [
          { label: 'Мойка', query: cleanTerm(`мойка кухонная ${sk.name || ''}`) },
          { label: 'Смеситель', query: cleanTerm(`смеситель кухня ${sk.name || ''}`) }
        ];
      case 'appliances':
        return [
          { label: 'Индукция', query: 'варочная панель индукционная' },
          { label: 'Вытяжка', query: cleanTerm(`вытяжка кухонная ${hd.name || ''}`) }
        ];
      case 'dishwasher':
        return [{ label: 'Посудомойка', query: cleanTerm(`посудомоечная машина встраиваемая ${dw.width === 0.6 ? '60 см' : '45 см'}`) }];
      case 'dining': {
        const items = [
          { label: 'Диван', query: cleanTerm(`диван ${sm.name || 'кухонный'}`) },
          { label: 'Стулья', query: cleanTerm(`стул кухонный ${cm.name || ''}`) }
        ];
        if (tm.price > 0) items.push({ label: 'Стол', query: cleanTerm(`стол обеденный ${tm.name || ''}`) });
        return items;
      }
      case 'finish':
        return [
          { label: 'Пол', query: cleanTerm(`напольное покрытие ${fl.name || 'ламинат'}`) },
          { label: 'Обои', query: cleanTerm(wp.id === 'paint' ? 'краска для стен моющаяся' : `обои ${wp.name || ''}`) },
          { label: 'Свет', query: cleanTerm(`люстра светильник ${pn.name || ''}`) }
        ];
      case 'tvzone':
        return [{ label: 'Тумба ТВ', query: cleanTerm(`тумба под телевизор ${tvz.name || ''}`) }];
      case 'sofa':
        return [{ label: 'Диван', query: cleanTerm(`диван ${sm.name || ''}`) }];
      case 'media':
        return [{ label: 'ТВ-зона / рейки', query: 'декоративные рейки стена тумба тв' }];
      case 'bed':
        return [{ label: 'Кровать', query: 'кровать двуспальная матрас' }];
      case 'wardrobe':
        return [{ label: 'Шкаф', query: 'шкаф купе распашной высокий' }];
      case 'plumbing':
        return [
          { label: 'Ванна', query: 'ванна акриловая душевая перегородка' },
          { label: 'Тумба с раковиной', query: cleanTerm(`тумба с раковиной зеркало подсветка`) }
        ];
      case 'hall_set':
        return [{ label: 'Прихожая', query: 'шкаф в прихожую банкетка зеркало' }];
      case 'room_work':
        return [{ label: 'Смеси и материалы', query: roomType === 'bathroom' ? 'клей для плитки гидроизоляция' : 'штукатурка шпаклевка грунтовка' }];
      default:
        return [];
    }
  }

  function loadOverrides(url = 'public/prices.json') {
    if (typeof fetch !== 'function') return Promise.resolve(false);
    return fetch(url, { cache: 'no-cache' })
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

  function csvCell(val) {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  }

  function exportShoppingCSV(lines, total, storeId, regionId, projectName, cfg, roomType, CAT) {
    const r = getRegion(regionId);
    const s = getStore(storeId);
    const mult = getMultiplier(storeId, regionId);
    const header = [
      'Позиция', 'Описание', 'Ориентир (₽)', 'Запрос для поиска',
      'Лемана ПРО (наличие)', 'Стройландия (наличие)', 'Идеи для дома (наличие)'
    ];
    const rows = [header];
    lines.forEach(row => {
      if (row.price <= 0) return;
      const adj = Math.round((row.price * mult) / 100) * 100;
      const qs = buildQueries(row.key, cfg, roomType, CAT);
      const mainQ = qs.length ? qs.map(x => x.query).join(' / ') : row.name;
      const firstQ = qs.length ? qs[0].query : row.name;
      rows.push([
        row.name,
        row.desc || '',
        adj,
        mainQ,
        STORES[0].searchUrl(firstQ),
        STORES[1].searchUrl(firstQ),
        STORES[2].searchUrl(firstQ)
      ]);
    });
    const adjTotal = Math.round((total * mult) / 1000) * 1000;
    rows.push(['ИТОГО', `${s ? s.name : 'Базовый'} · ${r.name}`, adjTotal, '', STORES[0].catalogUrl, STORES[1].catalogUrl, STORES[2].catalogUrl]);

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
    STORES, REGIONS, getStore, getRegion, getMultiplier,
    buildQueries, loadOverrides, exportShoppingCSV
  };
})();
