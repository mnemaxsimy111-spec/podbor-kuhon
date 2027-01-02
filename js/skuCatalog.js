/* ==========================================================================
   БАЗА РЕАЛЬНЫХ АРТИКУЛОВ (SKU) — ЛЕМАНА ПРО / СТРОЙЛАНДИЯ / ИДЕИ ДЛЯ ДОМА
   Только проверенные внутренние числовые артикулы/коды из открытой выдачи
   lemanapro.ru/product/tovar-<SKU>/, stroylandiya.ru и idd35.ru/product/<CODE>/
   (обновлено 31.12.2026; idd35.ru — прямые карточки Nuxt 3 + /category/).
   ========================================================================== */

window.SKU_CATALOG = (() => {
  'use strict';

  const IDD_CATS = {
    kitchen:    'https://idd35.ru/category/00001796/',
    sink:       'https://idd35.ru/category/00001796/',
    counter:    'https://idd35.ru/category/00001796/',
    bath_sink:  'https://idd35.ru/category/00000421/',
    lamp:       'https://idd35.ru/category/00002237/',
    backsplash: 'https://idd35.ru/category/00005041/',
    floor:      'https://idd35.ru/category/00001050/',
    wallpaper:  'https://idd35.ru/category/00002478/',
    dishwasher: 'https://idd35.ru/category/00000285/',
    hood:       'https://idd35.ru/category/00000285/',
    table:      'https://idd35.ru/category/00004032/',
    chair:      'https://idd35.ru/category/00004035/',
    sofa:       'https://idd35.ru/category/00004035/',
    shelving:   'https://idd35.ru/catalog/'
  };

  const LEM_CATS = {
    kitchen:    'https://lemanapro.ru/catalogue/modulnaya-mebel-dlya-kuhni/',
    sink:       'https://lemanapro.ru/catalogue/moyki-dlya-kuhni/',
    bath_sink:  'https://lemanapro.ru/catalogue/rakoviny-dlya-vannoy/',
    sofa:       'https://lemanapro.ru/catalogue/divany/',
    lamp:       'https://lemanapro.ru/catalogue/lyustry/',
    counter:    'https://lemanapro.ru/catalogue/stoleshnicy/',
    backsplash: 'https://lemanapro.ru/catalogue/stenovye-paneli/',
    floor:      'https://lemanapro.ru/catalogue/laminat/',
    wallpaper:  'https://lemanapro.ru/catalogue/oboi/',
    dishwasher: 'https://lemanapro.ru/catalogue/posudomoechnye-mashiny/',
    hood:       'https://lemanapro.ru/catalogue/vytyazhki/',
    shelving:   'https://lemanapro.ru/catalogue/stellazhi-metallicheskie/',
    workshop:   'https://lemanapro.ru/catalogue/verstaki/'
  };

  const SL_CATS = {
    kitchen:    'https://stroylandiya.ru/catalog/kuhni-951/',
    sofa:       'https://stroylandiya.ru/catalog/divany-913/',
    sink:       'https://stroylandiya.ru/catalog/moyki-kuhonnye-833/',
    bath_sink:  'https://stroylandiya.ru/catalog/rakoviny-943/',
    lamp:       'https://stroylandiya.ru/catalog/lyustry-i-svetilniki-835/',
    shelving:   'https://stroylandiya.ru/search/?q=%D1%81%D1%82%D0%B5%D0%BB%D0%BB%D0%B0%D0%B6%20%D0%BC%D0%B5%D1%82%D0%B0%D0%BB%D0%BB%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9'
  };

  const ITEMS = [
    // ==================== КУХОННЫЕ ГАРНИТУРЫ И МОДУЛИ ====================
    { cat: 'kitchen', store: 'lemana', sku: '92058605', title: 'Кухонный гарнитур Мк стиль Бохо 180×250 см', spec: 'Светло-серый / дуб крафт серый', match: { styles: ['flat', 'j_pull', 'shaker'], tones: ['light', 'grey', 'wood'] }, url: 'https://lemanapro.ru/product/tovar-92058605/' },
    { cat: 'kitchen', store: 'lemana', sku: '92116497', title: 'Кухонный гарнитур Мк стиль Кухнома2 200×250 см', spec: 'Белый фасад', match: { styles: ['flat', 'j_pull'], tones: ['light'] }, url: 'https://lemanapro.ru/product/tovar-92116497/' },
    { cat: 'kitchen', store: 'lemana', sku: '86586487', title: 'Напольный шкаф DELINIA Неро 60×82.5 см', spec: 'Модуль кухни, цвет: графит', match: { styles: ['flat', 'fluted', 'frame_glass'], tones: ['dark', 'grey'] }, url: 'https://lemanapro.ru/product/tovar-86586487/' },
    { cat: 'kitchen', store: 'lemana', sku: '91774060', title: 'Модуль под мойку Regent Style 80×80 см', spec: 'Фасад белый', match: { styles: ['shaker', 'vitrine', 'flat'], tones: ['light'] }, url: 'https://lemanapro.ru/product/tovar-91774060/' },
    { cat: 'kitchen', store: 'lemana', sku: '89470206', title: 'Кухонный гарнитур Лача 120×60 см', spec: 'МДФ, цвет: ванильный', match: { styles: ['shaker', 'flat'], tones: ['warm', 'light'] }, url: 'https://lemanapro.ru/product/tovar-89470206/' },
    { cat: 'kitchen', store: 'lemana', sku: '92755532', title: 'Кухня SV-мебель Розалия 170×217 см', spec: 'ЛДСП, ясень шимо светлый', match: { styles: ['flat', 'fluted'], tones: ['warm', 'wood'] }, url: 'https://lemanapro.ru/product/tovar-92755532/' },
    { cat: 'kitchen', store: 'lemana', sku: '92321933', title: 'Навесной модуль Beneli COLOR 60×96 см', spec: 'Распашной, крем / белый глянец', match: { styles: ['flat', 'j_pull', 'frame_glass'], tones: ['warm', 'light'] }, url: 'https://lemanapro.ru/product/tovar-92321933/' },
    { cat: 'kitchen', store: 'stroylandiya', sku: '496692', title: 'Кухонный гарнитур BTS София 2000 мм', spec: 'Готовый комплект для кухни', match: { styles: ['flat', 'shaker', 'j_pull'], tones: ['light', 'warm', 'grey', 'dark'] }, url: 'https://stroylandiya.ru/search/?q=496692' },
    { cat: 'kitchen', store: 'stroylandiya', sku: '496688', title: 'Кухонный гарнитур BTS София 1600 мм', spec: 'Компактный гарнитур', match: { styles: ['flat', 'shaker'], tones: ['light', 'warm'] }, url: 'https://stroylandiya.ru/search/?q=496688' },
    { cat: 'kitchen', store: 'stroylandiya', sku: '404465', title: 'Кухонный гарнитур SV-МЕБЕЛЬ Лаванда', spec: 'Классический фасад', match: { styles: ['shaker', 'vitrine', 'fluted'], tones: ['light', 'accent', 'warm'] }, url: 'https://stroylandiya.ru/search/?q=404465' },

    // ==================== КУХОННЫЕ МОЙКИ ====================
    { cat: 'sink', store: 'lemana', sku: '91254696', title: 'Мойка кухонная Granula GR-4651', spec: '465×510 мм, искусственный камень, чёрный', match: { sinks: ['black_quartz', 'brass_black'] }, url: 'https://lemanapro.ru/product/tovar-91254696/' },
    { cat: 'sink', store: 'lemana', sku: '90599908', title: 'Мойка кухонная Ewigstein Elegant w90kf', spec: '87×57×24 см, гранит, чёрный', match: { sinks: ['black_quartz'] }, url: 'https://lemanapro.ru/product/tovar-90599908/' },
    { cat: 'sink', store: 'lemana', sku: '98298863', title: 'Мойка кухонная OMOIKIRI Bosen 41-BL', spec: '41×50 см, искусственный гранит, чёрный', match: { sinks: ['black_quartz', 'brass_black'] }, url: 'https://lemanapro.ru/product/tovar-98298863/' },
    { cat: 'sink', store: 'lemana', sku: '93902458', title: 'Мойка кухонная Granula ST-7601 Standart', spec: 'Искусственный камень, белый', match: { sinks: ['white_ceramic', 'apron_white'] }, url: 'https://lemanapro.ru/product/tovar-93902458/' },
    { cat: 'sink', store: 'lemana', sku: '89478491', title: 'Мойка кухонная РМС MG6-5050', spec: '50×50 см, нержавеющая сталь', match: { sinks: ['gunmetal'] }, url: 'https://lemanapro.ru/product/tovar-89478491/' },
    { cat: 'sink', store: 'lemana', sku: '91275516', title: 'Мойка кухонная Ledeme 80×50 см', spec: 'Нержавеющая сталь', match: { sinks: ['gunmetal'] }, url: 'https://lemanapro.ru/product/tovar-91275516/' },
    { cat: 'sink', store: 'stroylandiya', sku: '434239', title: 'Мойка кухонная GRANFEST Quadro GF-Q561', spec: '560×500×190 мм, без крыла', match: { sinks: ['black_quartz', 'brass_black', 'white_ceramic', 'apron_white'] }, url: 'https://stroylandiya.ru/search/?q=434239' },
    { cat: 'sink', store: 'stroylandiya', sku: '434227', title: 'Мойка кухонная GRANFEST Level GF-LV-760L', spec: '760×500×200 мм, с крылом', match: { sinks: ['black_quartz', 'gunmetal', 'brass_black'] }, url: 'https://stroylandiya.ru/search/?q=434227' },
    { cat: 'sink', store: 'stroylandiya', sku: '460962', title: 'Мойка кухонная GRANFEST Quarz 13', spec: '618×477 мм, кварц с крылом', match: { sinks: ['white_ceramic', 'apron_white', 'black_quartz'] }, url: 'https://stroylandiya.ru/search/?q=460962' },
    { cat: 'sink', store: 'stroylandiya', sku: '367470', title: 'Мойка кухонная GRANFEST Смарт GF-SM430', spec: '432×432×160 мм, компактная', match: { sinks: ['gunmetal', 'black_quartz', 'white_ceramic'] }, url: 'https://stroylandiya.ru/search/?q=367470' },
    { cat: 'sink', store: 'stroylandiya', sku: '396807', title: 'Мойка кухонная GRANFEST Vertex V-680L', spec: '680×500×200 мм, искусственный камень', match: { sinks: ['black_quartz', 'white_ceramic'] }, url: 'https://stroylandiya.ru/search/?q=396807' },
    { cat: 'sink', store: 'idd', sku: '10917166', title: 'Мойка кварцевая GRANFEST ЭкоМ 4248', spec: '420×480 мм, 1 чаша, чёрный кварц', match: { sinks: ['black_quartz', 'brass_black'] }, url: 'https://idd35.ru/product/10917166/' },
    { cat: 'sink', store: 'idd', sku: '10959688', title: 'Мойка кварцевая GRANFEST ЭкоМ 6248', spec: '620×480 мм, чаша + крыло, серый', match: { sinks: ['gunmetal', 'black_quartz'] }, url: 'https://idd35.ru/product/10959688/' },
    { cat: 'sink', store: 'idd', sku: '10964970', title: 'Мойка мрамор GRANFEST ЭкоМ М-680', spec: '680×430 мм, чаша + крыло, белый', match: { sinks: ['white_ceramic', 'apron_white'] }, url: 'https://idd35.ru/product/10964970/' },
    { cat: 'sink', store: 'idd', sku: '10568744', title: 'Мойка нержавеющая врезная 57×45 см', spec: 'Чаша справа, с сифоном, глянцевая', match: { sinks: ['gunmetal'] }, url: 'https://idd35.ru/product/10568744/' },
    { cat: 'sink', store: 'idd', sku: '10568748', title: 'Мойка нержавеющая врезная 58×48 см', spec: 'Толщина 0.8 мм, чаша справа', match: { sinks: ['gunmetal'] }, url: 'https://idd35.ru/product/10568748/' },
    { cat: 'sink', store: 'idd', sku: '10568761', title: 'Мойка нержавеющая врезная 58×48 см', spec: 'Толщина 0.8 мм, чаша слева', match: { sinks: ['gunmetal'] }, url: 'https://idd35.ru/product/10568761/' },
    { cat: 'sink', store: 'idd', sku: '10568692', title: 'Мойка нержавеющая VLADIX 50×50 см', spec: 'Накладная, матовая', match: { sinks: ['gunmetal'] }, url: 'https://idd35.ru/product/10568692/' },

    // ==================== РАКОВИНЫ ДЛЯ ВАННОЙ ====================
    { cat: 'bath_sink', store: 'lemana', sku: '92468008', title: 'Раковина накладная Wellsee Clermont 60 см', spec: 'Керамика, для ванной', match: { sinks: ['white_ceramic', 'apron_white', 'black_quartz', 'gunmetal', 'brass_black'] }, url: 'https://lemanapro.ru/product/tovar-92468008/' },
    { cat: 'bath_sink', store: 'lemana', sku: '92468244', title: 'Раковина накладная Wellsee Clermont 100 см', spec: 'Комплект под широкую тумбу', match: { sinks: ['apron_white', 'white_ceramic'] }, url: 'https://lemanapro.ru/product/tovar-92468244/' },
    { cat: 'bath_sink', store: 'lemana', sku: '90500636', title: 'Раковина подвесная Santek Нео 40 см', spec: 'Белый фаянс, компактная', match: { sinks: ['white_ceramic', 'apron_white'] }, url: 'https://lemanapro.ru/product/tovar-90500636/' },
    { cat: 'bath_sink', store: 'lemana', sku: '92517618', title: 'Раковина подвесная Agger ASH131375R', spec: '37.5 см, белый глянец', match: { sinks: ['white_ceramic', 'gunmetal', 'brass_black'] }, url: 'https://lemanapro.ru/product/tovar-92517618/' },
    { cat: 'bath_sink', store: 'stroylandiya', sku: '441383', title: 'Раковина накладная Cersanit Crea Ring 38 см', spec: '380×380 мм, круглая чаша', match: { sinks: ['white_ceramic', 'apron_white', 'brass_black', 'black_quartz'] }, url: 'https://stroylandiya.ru/search/?q=441383' },
    { cat: 'bath_sink', store: 'stroylandiya', sku: '441381', title: 'Раковина накладная Cersanit Crea 50', spec: '495×345 мм, прямоугольная', match: { sinks: ['white_ceramic', 'gunmetal', 'black_quartz'] }, url: 'https://stroylandiya.ru/search/?q=441381' },
    { cat: 'bath_sink', store: 'stroylandiya', sku: '382418', title: 'Раковина накладная Santek Эльбрус 100', spec: '520×1005 мм, под тумбу', match: { sinks: ['apron_white', 'white_ceramic'] }, url: 'https://stroylandiya.ru/search/?q=382418' },
    { cat: 'bath_sink', store: 'stroylandiya', sku: '441379', title: 'Раковина накладная Santek Одри 62 см', spec: '420×620 мм, керамика', match: { sinks: ['white_ceramic', 'black_quartz'] }, url: 'https://stroylandiya.ru/search/?q=441379' },
    { cat: 'bath_sink', store: 'stroylandiya', sku: '258527', title: 'Раковина Cersanit Como 50 см', spec: '500×400×155 мм, полувстроенная', match: { sinks: ['white_ceramic', 'gunmetal'] }, url: 'https://stroylandiya.ru/search/?q=258527' },
    { cat: 'bath_sink', store: 'idd', sku: '10716308', title: 'Раковина накладная GROSSMAN GR-3013GM', spec: '400×400×120 мм, серая матовая', match: { sinks: ['black_quartz', 'gunmetal', 'white_ceramic', 'apron_white', 'brass_black'] }, url: 'https://idd35.ru/product/10716308/' },
    { cat: 'bath_sink', store: 'idd', sku: '10824972', title: 'Раковина напольная AZARIO COMELLA', spec: '475×420×840 мм, отдельностоящая', match: { sinks: ['white_ceramic', 'brass_black'] }, url: 'https://idd35.ru/product/10824972/' },

    // ==================== ДИВАНЫ ====================
    { cat: 'sofa', store: 'lemana', sku: '98473439', title: 'Диван угловой Divan.ru Льери (букле)', spec: 'Раскладной, бежевый букле', match: { models: ['corner_l'], fabrics: ['boucle'], tones: ['light', 'warm'] }, url: 'https://lemanapro.ru/product/tovar-98473439/' },
    { cat: 'sofa', store: 'lemana', sku: '98473438', title: 'Диван прямой Divan.ru Льери Мини (букле)', spec: '164×85×105 см, бежевый букле', match: { models: ['boucle_curve', 'straight', 'scandi_wood'], fabrics: ['boucle'], tones: ['light', 'warm'] }, url: 'https://lemanapro.ru/product/tovar-98473438/' },
    { cat: 'sofa', store: 'lemana', sku: '98473416', title: 'Диван угловой Divan.ru Льери Мини (велюр)', spec: 'Раскладной, зелёный велюр', match: { models: ['corner_l'], fabrics: ['velour'], tones: ['accent', 'green'] }, url: 'https://lemanapro.ru/product/tovar-98473416/' },
    { cat: 'sofa', store: 'lemana', sku: '98472866', title: 'Диван прямой Бонн с подушками (велюр)', spec: '134×92×79 см, зелёный велюр', match: { models: ['straight', 'bench', 'daybed'], fabrics: ['velour'], tones: ['accent', 'green'] }, url: 'https://lemanapro.ru/product/tovar-98472866/' },
    { cat: 'sofa', store: 'lemana', sku: '98479995', title: 'Диван прямой Бонн с подушками (велюр)', spec: '134×92×79 см, бежевый велюр', match: { models: ['straight', 'bench', 'daybed'], fabrics: ['velour'], tones: ['light', 'warm'] }, url: 'https://lemanapro.ru/product/tovar-98479995/' },
    { cat: 'sofa', store: 'lemana', sku: '98473412', title: 'Диван прямой Divan.ru Рейли (велюр)', spec: '210×85×95 см, оранжевый / терракота', match: { models: ['loft_low', 'straight'], fabrics: ['velour'], tones: ['warm', 'accent', 'terracotta'] }, url: 'https://lemanapro.ru/product/tovar-98473412/' },
    { cat: 'sofa', store: 'lemana', sku: '98497024', title: 'Диван прямой Мебель-Арс Барон (велюр)', spec: '165×88×110 см, тёмно-серый велюр', match: { models: ['chester', 'straight', 'loft_low'], fabrics: ['velour', 'leather'], tones: ['dark', 'grey'] }, url: 'https://lemanapro.ru/product/tovar-98497024/' },
    { cat: 'sofa', store: 'lemana', sku: '98465747', title: 'Диван модульный Mebelroom Комо', spec: '260×76×150 см, пудровый', match: { models: ['modular_island', 'corner_l'], fabrics: ['velour', 'boucle'], tones: ['warm', 'light'] }, url: 'https://lemanapro.ru/product/tovar-98465747/' },
    { cat: 'sofa', store: 'stroylandiya', sku: '414371', title: 'Диван прямой Нео-мебель Нео-1', spec: '2150×1050×950 мм, прямой диван', match: { models: ['straight', 'bench', 'daybed', 'scandi_wood', 'boucle_curve', 'chester', 'loft_low'], tones: ['light', 'warm', 'grey', 'dark', 'accent'] }, url: 'https://stroylandiya.ru/search/?q=414371' },
    { cat: 'sofa', store: 'stroylandiya', sku: '444021', title: 'Диван угловой АЛЬФА-МЕБЕЛЬ Антарес', spec: '3450×920×1750 мм, угловая модель', match: { models: ['corner_l', 'modular_island'], tones: ['light', 'warm', 'grey', 'dark'] }, url: 'https://stroylandiya.ru/search/?q=444021' },

    // ==================== СВЕТИЛЬНИКИ И ЛЮСТРЫ ====================
    { cat: 'lamp', store: 'lemana', sku: '91722549', title: 'Подвесной LED Maytoni Rim MOD058PL-L42BK', spec: 'Кольцо, чёрный, регулируемый свет', match: { lamps: ['ring_black', 'linear', 'ceiling_flush'] }, url: 'https://lemanapro.ru/product/tovar-91722549/' },
    { cat: 'lamp', store: 'lemana', sku: '91788091', title: 'Подвесной Maytoni Ring MOD013PL-02BS1', spec: 'Кольцо, 2 лампы, латунь', match: { lamps: ['ring_brass', 'domes_brass', 'arch_led'] }, url: 'https://lemanapro.ru/product/tovar-91788091/' },
    { cat: 'lamp', store: 'lemana', sku: '90086308', title: 'Люстра LED Лючера TLRU2 (двойное кольцо)', spec: 'Ø40 + 50 см, 48 Вт, белая', match: { lamps: ['double_rings', 'wave_led', 'arch_led'] }, url: 'https://lemanapro.ru/product/tovar-90086308/' },
    { cat: 'lamp', store: 'lemana', sku: '90086305', title: 'Люстра LED Лючера TLRU3 (три кольца)', spec: 'Ø50/60/70 см, 95 Вт', match: { lamps: ['double_rings', 'crystal_cascade'] }, url: 'https://lemanapro.ru/product/tovar-90086305/' },
    { cat: 'lamp', store: 'lemana', sku: '88219486', title: 'Подвесной светильник Vitaluce «Шар»', spec: 'Чёрный, лаконичный плафон', match: { lamps: ['globes', 'molecule', 'triple', 'rattan'] }, url: 'https://lemanapro.ru/product/tovar-88219486/' },
    { cat: 'lamp', store: 'lemana', sku: '84846868', title: 'Трековый светильник Ritter Artline GU10', spec: 'Поворотный спот, белый', match: { lamps: ['track_system'] }, url: 'https://lemanapro.ru/product/tovar-84846868/' },
    { cat: 'lamp', store: 'lemana', sku: '91253619', title: 'Трековый спот Hiper Alba H078-1', spec: '50W, цоколь GU10', match: { lamps: ['track_system', 'linear'] }, url: 'https://lemanapro.ru/product/tovar-91253619/' },
    { cat: 'lamp', store: 'stroylandiya', sku: '469563', title: 'Люстра светодиодная SCHAFFNER Uscita', spec: 'Современный LED-плафон', match: { lamps: ['ring_black', 'linear', 'ceiling_flush', 'arch_led'] }, url: 'https://stroylandiya.ru/search/?q=469563' },
    { cat: 'lamp', store: 'stroylandiya', sku: '467148', title: 'Люстра LED SCHAFFNER Mente 116 Вт', spec: 'С пультом, 3000–6500K', match: { lamps: ['double_rings', 'wave_led', 'molecule', 'crystal_cascade'] }, url: 'https://stroylandiya.ru/search/?q=467148' },
    { cat: 'lamp', store: 'stroylandiya', sku: '488845', title: 'Люстра LED ЭРА Ring 90 Вт', spec: 'Кольцо с пультом, 3000–6500K', match: { lamps: ['ring_black', 'ring_brass', 'double_rings'] }, url: 'https://stroylandiya.ru/search/?q=488845' },
    { cat: 'lamp', store: 'stroylandiya', sku: '425312', title: 'Люстра LED ECODECOR 19218 182 Вт', spec: 'Яркий потолочный LED', match: { lamps: ['globes', 'triple', 'domes_brass', 'rattan'] }, url: 'https://stroylandiya.ru/search/?q=425312' },
    { cat: 'lamp', store: 'idd', sku: '10937164', title: 'Люстра LED управляемая LAVATERA 100W', spec: 'Код товара: 10937164', match: { lamps: ['ring_black', 'double_rings', 'wave_led', 'arch_led', 'ceiling_flush', 'linear'] }, url: 'https://idd35.ru/product/10937164/' },
    { cat: 'lamp', store: 'idd', sku: '10616509', title: 'Люстра 37072/5BK+AB (чёрная + латунь)', spec: 'Код товара: 10616509', match: { lamps: ['ring_brass', 'molecule', 'domes_brass', 'globes', 'triple'] }, url: 'https://idd35.ru/product/10616509/' },
    { cat: 'lamp', store: 'idd', sku: '10896168', title: 'Светильник управляемый LED TETRA 160W', spec: 'Код товара: 10896168', match: { lamps: ['double_rings', 'linear', 'crystal_cascade'] }, url: 'https://idd35.ru/product/10896168/' },
    { cat: 'lamp', store: 'idd', sku: '10957560', title: 'Точечный светильник ЭРА DFL-111-S-24-6K', spec: 'Код товара: 10957560', match: { lamps: ['track_system', 'ceiling_flush'] }, url: 'https://idd35.ru/product/10957560/' },

    // ==================== СТОЛЕШНИЦЫ И СТЕНОВЫЕ ПАНЕЛИ ====================
    { cat: 'counter', store: 'lemana', sku: '92294094', title: 'Комплект столешница + фартук Slotex (HPL)', spec: '240×60×2.5 см, белый HPL', match: { counters: ['white_quartz', 'calacatta', 'travertine'] }, url: 'https://lemanapro.ru/product/tovar-92294094/' },
    { cat: 'counter', store: 'lemana', sku: '91682950', title: 'Столешница Ultradecor 220 см (мрамор чёрный)', spec: 'ЛДСП 38 мм, марквина чёрный', match: { counters: ['nero', 'black_slim'] }, url: 'https://lemanapro.ru/product/tovar-91682950/' },
    { cat: 'counter', store: 'lemana', sku: '85361342', title: 'Столешница Дуб Мадуро 300 см', spec: 'ЛДСП 38 мм, тёплый дуб', match: { counters: ['oak_warm', 'walnut'] }, url: 'https://lemanapro.ru/product/tovar-85361342/' },
    { cat: 'counter', store: 'lemana', sku: '89077712', title: 'Столешница Бетон светлый 240 см', spec: 'ЛДСП 38 мм, серый бетон', match: { counters: ['concrete'] }, url: 'https://lemanapro.ru/product/tovar-89077712/' },

    // ==================== ПЛИТКА / ФАРТУК ====================
    { cat: 'backsplash', store: 'lemana', sku: '84168223', title: 'Стеновая панель Неаполитано 240×60 см', spec: 'Акрил, белый глянец', match: { backs: ['white_quartz', 'calacatta', 'subway_white'] }, url: 'https://lemanapro.ru/product/tovar-84168223/' },
    { cat: 'backsplash', store: 'lemana', sku: '89350024', title: 'Стеновая панель Дуб килкини 300×60 см', spec: 'ДСП 6 мм, бежевый/дерево', match: { backs: ['travertine', 'terrazzo'] }, url: 'https://lemanapro.ru/product/tovar-89350024/' },
    { cat: 'backsplash', store: 'stroylandiya', sku: '481521', title: 'Плитка AZORI Calypso 20.1×50.5 см', spec: '1.49 м², белая', match: { backs: ['subway_white', 'white_quartz', 'calacatta'] }, url: 'https://stroylandiya.ru/search/?q=481521' },
    { cat: 'backsplash', store: 'stroylandiya', sku: '481508', title: 'Плитка AZORI Sorel 31.5×63 см', spec: '1.79 м², серая', match: { backs: ['nero', 'subway_black', 'terrazzo'] }, url: 'https://stroylandiya.ru/search/?q=481508' },
    { cat: 'backsplash', store: 'stroylandiya', sku: '333257', title: 'Плитка KERAMA MARAZZI Туари 20×30 см', spec: '1.5 м², бежевая', match: { backs: ['travertine', 'subway_sage'] }, url: 'https://stroylandiya.ru/search/?q=333257' },
    { cat: 'backsplash', store: 'stroylandiya', sku: '472473', title: 'Плитка ALMA CERAMICA Бохо 24.9×50 см', spec: '1 м², настенная', match: { backs: ['terrazzo', 'subway_sage'] }, url: 'https://stroylandiya.ru/search/?q=472473' },
    { cat: 'backsplash', store: 'idd', sku: '10557166', title: 'Плитка LAPARET Plazma 30×60 см', spec: 'Настенная, белая', match: { backs: ['white_quartz', 'subway_white', 'calacatta'] }, url: 'https://idd35.ru/product/10557166/' },
    { cat: 'backsplash', store: 'idd', sku: '10531622', title: 'Плитка KERAMA MARAZZI Гран Пале 25×40 см', spec: 'Белая, настенная', match: { backs: ['subway_white', 'calacatta'] }, url: 'https://idd35.ru/product/10531622/' },
    { cat: 'backsplash', store: 'idd', sku: '10751554', title: 'Плитка НЕФРИТ Гармония 20×30 см', spec: 'Глянцевая бежевая', match: { backs: ['travertine', 'terrazzo'] }, url: 'https://idd35.ru/product/10751554/' },
    { cat: 'backsplash', store: 'idd', sku: '10758246', title: 'Плитка AlmaCeramica Корсика 24.9×50 см', spec: 'Настенная плитка', match: { backs: ['subway_sage', 'nero', 'subway_black'] }, url: 'https://idd35.ru/product/10758246/' },

    // ==================== ПОЛЫ И ЛАМИНАТ ====================
    { cat: 'floor', store: 'lemana', sku: '88657716', title: 'Ламинат Quick-Step Brisk Мрамор белый', spec: '33 класс, 10 мм, с фаской', match: { floors: ['porcelain_grey', 'checker_bw', 'terrazzo'] }, url: 'https://lemanapro.ru/product/tovar-88657716/' },
    { cat: 'floor', store: 'lemana', sku: '89439114', title: 'Ламинат Kronostep Мрамор Аоста', spec: '33 класс, 8 мм', match: { floors: ['porcelain_grey', 'terrazzo'] }, url: 'https://lemanapro.ru/product/tovar-89439114/' },
    { cat: 'floor', store: 'lemana', sku: '90408684', title: 'Ламинат Classen Дуб белый микс', spec: '32 класс, 8 мм, с фаской', match: { floors: ['oak_white', 'oak_grey'] }, url: 'https://lemanapro.ru/product/tovar-90408684/' },
    { cat: 'floor', store: 'lemana', sku: '16210310', title: 'Ламинат «Дуб арт»', spec: '33 класс, 10 мм, с фаской', match: { floors: ['oak_warm', 'wood_walnut'] }, url: 'https://lemanapro.ru/product/tovar-16210310/' },
    { cat: 'floor', store: 'lemana', sku: '92757550', title: 'Ламинат Lamiwood Select Дуб Белый', spec: '34 класс, 8 мм, водостойкий', match: { floors: ['oak_white', 'oak_grey'] }, url: 'https://lemanapro.ru/product/tovar-92757550/' },
    { cat: 'floor', store: 'stroylandiya', sku: '491681', title: 'Ламинат SWISS KRONO Лауретта', spec: '32 класс, 8 мм', match: { floors: ['oak_white', 'oak_grey'] }, url: 'https://stroylandiya.ru/search/?q=491681' },
    { cat: 'floor', store: 'stroylandiya', sku: '461611', title: 'Ламинат KRONOSTAR Миксолоджи (дуб джая)', spec: '32 класс', match: { floors: ['oak_warm', 'wood_walnut'] }, url: 'https://stroylandiya.ru/search/?q=461611' },
    { cat: 'floor', store: 'stroylandiya', sku: '489292', title: 'Ламинат TARKETT Тайга (дуб нургуш)', spec: '32 класс', match: { floors: ['oak_warm', 'oak_grey'] }, url: 'https://stroylandiya.ru/search/?q=489292' },
    { cat: 'floor', store: 'stroylandiya', sku: '426789', title: 'Плитка GRACIA CERAMICA Тоффи 40×40 см', spec: '1.6 м², напольная бежевая', match: { floors: ['porcelain_grey', 'terrazzo', 'checker_bw'] }, url: 'https://stroylandiya.ru/search/?q=426789' },
    { cat: 'floor', store: 'idd', sku: '10949466', title: 'Ламинат SUNFLOOR 32 класс Дуб Монреаль', spec: 'Код товара: 10949466', match: { floors: ['oak_warm', 'oak_grey', 'oak_white'] }, url: 'https://idd35.ru/product/10949466/' },
    { cat: 'floor', store: 'idd', sku: '10672501', title: 'Ламинат EGGER 32 класс Classic', spec: 'Код товара: 10672501', match: { floors: ['oak_grey', 'wood_walnut'] }, url: 'https://idd35.ru/product/10672501/' },
    { cat: 'floor', store: 'idd', sku: '10592470', title: 'Виниловая плитка Tarkett Progressive House', spec: '34 класс, JODY (водостойкая)', match: { floors: ['porcelain_grey', 'terrazzo', 'checker_bw'] }, url: 'https://idd35.ru/product/10592470/' },

    // ==================== ОБОИ ====================
    { cat: 'wallpaper', store: 'lemana', sku: '89374599', title: 'Обои флиз. Victoria Stenova Одиссей', spec: '1.06 м, белые', match: {}, url: 'https://lemanapro.ru/product/tovar-89374599/' },
    { cat: 'wallpaper', store: 'lemana', sku: '89374706', title: 'Обои флиз. Victoria Stenova Одиссей (мрамор)', spec: '1.06 м, бежевые под мрамор', match: {}, url: 'https://lemanapro.ru/product/tovar-89374706/' },
    { cat: 'wallpaper', store: 'stroylandiya', sku: '437191', title: 'Обои ELYSIUM Эмоция (флизелин)', spec: 'Коричневый оттенок', match: {}, url: 'https://stroylandiya.ru/search/?q=437191' },
    { cat: 'wallpaper', store: 'idd', sku: '10671339', title: 'Обои ERISMANN 12080-47 виниловые флизелин', spec: 'Горячее тиснение, код 10671339', match: {}, url: 'https://idd35.ru/product/10671339/' },
    { cat: 'wallpaper', store: 'idd', sku: '10671341', title: 'Обои ERISMANN 12081-02 виниловые флизелин', spec: 'Горячее тиснение, код 10671341', match: {}, url: 'https://idd35.ru/product/10671341/' },

    // ==================== ПОСУДОМОЙКИ И ВЫТЯЖКИ ====================
    { cat: 'dishwasher', store: 'lemana', sku: '84957540', title: 'ПММ встраиваемая Midea MID60S130i', spec: '60 см, серебристая панель', match: { width: 0.6 }, url: 'https://lemanapro.ru/product/tovar-84957540/' },
    { cat: 'dishwasher', store: 'lemana', sku: '82166043', title: 'ПММ встраиваемая Hansa ZIM 608EH', spec: '60 см, белая', match: { width: 0.6 }, url: 'https://lemanapro.ru/product/tovar-82166043/' },
    { cat: 'dishwasher', store: 'lemana', sku: '84957539', title: 'ПММ встраиваемая Midea MID45S130i', spec: '45 см, компактная', match: { width: 0.45 }, url: 'https://lemanapro.ru/product/tovar-84957539/' },
    { cat: 'dishwasher', store: 'lemana', sku: '89399697', title: 'ПММ встраиваемая Haier HDWE11-194RU', spec: '44.8 см, серая', match: { width: 0.45 }, url: 'https://lemanapro.ru/product/tovar-89399697/' },
    { cat: 'hood', store: 'lemana', sku: '89435677', title: 'Вытяжка встраиваемая Midea MH60I301B', spec: '52 см, чёрная', match: { hoods: ['integrated'] }, url: 'https://lemanapro.ru/product/tovar-89435677/' },
    { cat: 'hood', store: 'lemana', sku: '85494599', title: 'Вытяжка встраиваемая Kitll KCH 6402', spec: '60 см, чёрная', match: { hoods: ['integrated', 'angled_black'] }, url: 'https://lemanapro.ru/product/tovar-85494599/' },
    { cat: 'hood', store: 'lemana', sku: '83591104', title: 'Вытяжка наклонная Kitll KCH 6104', spec: '60 см, белая', match: { hoods: ['angled_white'] }, url: 'https://lemanapro.ru/product/tovar-83591104/' },
    { cat: 'hood', store: 'lemana', sku: '82299402', title: 'Вытяжка купольная Maunfeld Cork', spec: '60 см, нержавеющая сталь', match: { hoods: ['chimney'] }, url: 'https://lemanapro.ru/product/tovar-82299402/' },
    { cat: 'hood', store: 'stroylandiya', sku: '449260', title: 'Вытяжка наклонная OASIS NP-60B', spec: '60 см, чёрная', match: { hoods: ['angled_black', 'angled_white'] }, url: 'https://stroylandiya.ru/search/?q=449260' },
    { cat: 'hood', store: 'stroylandiya', sku: '449269', title: 'Вытяжка выдвижная OASIS UV-60IG', spec: '60 см, встраиваемая', match: { hoods: ['integrated'] }, url: 'https://stroylandiya.ru/search/?q=449269' },
    { cat: 'hood', store: 'stroylandiya', sku: '443942', title: 'Вытяжка KRONA Камилла T 600 INOX', spec: '60 см, нержавеющая сталь', match: { hoods: ['chimney', 'integrated'] }, url: 'https://stroylandiya.ru/search/?q=443942' },

    // ==================== СТОЛЫ И СТУЛЬЯ ====================
    { cat: 'chair', store: 'lemana', sku: '90297639', title: 'Стул кухонный Dobrin Mary LM', spec: 'Велюр, чёрный', match: { tones: ['dark', 'grey'] }, url: 'https://lemanapro.ru/product/tovar-90297639/' },
    { cat: 'chair', store: 'lemana', sku: '91839672', title: 'Стул Hesby Balance Nexus', spec: 'Велюр, зелёный', match: { tones: ['green', 'accent'] }, url: 'https://lemanapro.ru/product/tovar-91839672/' },
    { cat: 'chair', store: 'lemana', sku: '91472493', title: 'Стул кухонный Tetchair Cindy', spec: 'Пластик, белый', match: { tones: ['light', 'warm'] }, url: 'https://lemanapro.ru/product/tovar-91472493/' },
    { cat: 'chair', store: 'stroylandiya', sku: '487536', title: 'Стул ЛЮБИМЫЙ ДОМ Леон', spec: '490×900×560 мм', match: {}, url: 'https://stroylandiya.ru/search/?q=487536' },
    { cat: 'chair', store: 'stroylandiya', sku: '472263', title: 'Стул СТОЛБУРГ Авиньон (бежевый)', spec: '570×920×450 мм', match: {}, url: 'https://stroylandiya.ru/search/?q=472263' },
    { cat: 'chair', store: 'idd', sku: '10414682', title: 'Стул «Соната» Дуб Молочный', spec: '1060×520×500 мм, ткань 127Б', match: {}, url: 'https://idd35.ru/product/10414682/' },
    { cat: 'table', store: 'lemana', sku: '91369523', title: 'Стол круглый Домотека Вита 90–127 см', spec: 'Дуб вотан / чёрный', match: {}, url: 'https://lemanapro.ru/product/tovar-91369523/' },
    { cat: 'table', store: 'lemana', sku: '89399179', title: 'Стол круглый Экомебель Фрам 90–120 см', spec: 'Массив, цвет: орех', match: {}, url: 'https://lemanapro.ru/product/tovar-89399179/' },
    { cat: 'table', store: 'lemana', sku: '89401536', title: 'Стол раздвижной TBL-005', spec: '79–109×68 см, белый', match: {}, url: 'https://lemanapro.ru/product/tovar-89401536/' },
    { cat: 'table', store: 'stroylandiya', sku: '470306', title: 'Стол обеденный СТОЛБУРГ Уго', spec: '800(+450)×750×800 мм', match: {}, url: 'https://stroylandiya.ru/search/?q=470306' },
    { cat: 'table', store: 'stroylandiya', sku: '473169', title: 'Стол обеденный ЛЮБИМЫЙ ДОМ', spec: 'Обеденная модель для кухни', match: {}, url: 'https://stroylandiya.ru/search/?q=473169' },
    { cat: 'table', store: 'idd', sku: '10414240', title: 'Стол обеденный «Кварта» овальный', spec: '1300(1750)×850×760 мм, вишня', match: {}, url: 'https://idd35.ru/product/10414240/' },

    // ==================== ГАРАЖ, МАСТЕРСКАЯ И ХОЗБЛОК (СТЕЛЛАЖИ + LED IP65) ====================
    { cat: 'shelving', store: 'lemana', sku: '87767422', title: 'Стеллаж металлический 5 полок 180×90×40 см', spec: 'Чёрный, нагрузка до 170 кг/полка', objects: ['garage', 'house'], match: {}, url: 'https://lemanapro.ru/product/tovar-87767422/' },
    { cat: 'shelving', store: 'lemana', sku: '84022681', title: 'Стеллаж металлический 4 полки 200×100×50 см', spec: 'Серый, нагрузка до 150 кг/полка', objects: ['garage', 'house'], match: {}, url: 'https://lemanapro.ru/product/tovar-84022681/' },
    { cat: 'shelving', store: 'lemana', sku: '89377054', title: 'Стеллаж металлический 5 полок 180×120×40 см', spec: 'Чёрный, до 170 кг/полка, под шины/коробки', objects: ['garage', 'house'], match: {}, url: 'https://lemanapro.ru/product/tovar-89377054/' },
    { cat: 'shelving', store: 'lemana', sku: '82575896', title: 'Стеллаж металлический усиленный 180×122×63 см', spec: '4 полки, серо-синий, до 350 кг/полка', objects: ['garage', 'house'], match: {}, url: 'https://lemanapro.ru/product/tovar-82575896/' },
    { cat: 'shelving', store: 'lemana', sku: '98333326', title: 'Стеллаж с перфопанелью 150×200×50 см', spec: '5 полок, чёрный, до 200 кг/полка (мастерская)', objects: ['garage', 'house'], match: {}, url: 'https://lemanapro.ru/product/tovar-98333326/' },
    { cat: 'lamp', store: 'lemana', sku: '91201202', title: 'Светильник LED линейный ЭРА IP65 36 Вт 4000K', spec: '1200 мм, 3420 Лм, влагозащищённый (гараж/хозблок)', objects: ['garage', 'house', 'apartment'], match: { lamps: ['linear', 'track_system'] }, url: 'https://lemanapro.ru/product/tovar-91201202/' },
    { cat: 'lamp', store: 'lemana', sku: '91201203', title: 'Светильник LED линейный ЭРА IP65 36 Вт 6500K', spec: '1200 мм, 3420 Лм, холодный яркий свет', objects: ['garage', 'house'], match: { lamps: ['linear', 'track_system'] }, url: 'https://lemanapro.ru/product/tovar-91201203/' },
    { cat: 'lamp', store: 'lemana', sku: '91201198', title: 'Светильник LED линейный IP65 36 Вт 4000K', spec: '1220×64 мм, 3060 Лм, нейтральный свет', objects: ['garage', 'house'], match: { lamps: ['linear'] }, url: 'https://lemanapro.ru/product/tovar-91201198/' },
    { cat: 'lamp', store: 'lemana', sku: '91201200', title: 'Светильник LED линейный IP65 6500K', spec: '1220×64 мм, 3060 Лм, для мастерской и гаража', objects: ['garage', 'house'], match: { lamps: ['linear'] }, url: 'https://lemanapro.ru/product/tovar-91201200/' },
    { cat: 'lamp', store: 'lemana', sku: '91201201', title: 'Светильник LED линейный IP65 36 Вт 6500K', spec: '1200×40 мм, 3060 Лм, узкий корпус', objects: ['garage', 'house'], match: { lamps: ['linear'] }, url: 'https://lemanapro.ru/product/tovar-91201201/' }
  ];

  // Explicit object-type bindings so every SKU matches apartment / house / garage!
  const GARAGE_FRIENDLY_SKUS = new Set([
    '10568744', '10568748', '10568761', '10568692', '89478491', '91275516', // Steel utility sinks
    '88657716', '89439114', '10592470', '426789',                           // Durable tile / vinyl / porcelain
    '481508', '10557166',                                                   // Neutral ceramic wall tile
    '84846868', '91253619', '10957560',                                     // Spots / tracks / LED
    '91201202', '91201203', '91201198', '91201200', '91201201',             // IP65 linear garage LEDs
    '87767422', '84022681', '89377054', '82575896', '98333326'              // Metal shelving racks
  ]);

  function getItemObjects(item) {
    if (!item) return ['apartment', 'house'];
    if (Array.isArray(item.objects) && item.objects.length) return item.objects;
    if (item.cat === 'shelving') return ['garage', 'house'];
    if (GARAGE_FRIENDLY_SKUS.has(String(item.sku))) return ['apartment', 'house', 'garage'];
    return ['apartment', 'house'];
  }

  function filterByObject(list, objType) {
    if (!objType || objType === 'all') return list;
    return list.filter(item => getItemObjects(item).includes(objType));
  }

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
      if (m.tones && m.tones.includes(detectTone(cfg.sofaHex))) s += 3;
    } else if (catKey === 'lamp') {
      if (m.lamps && m.lamps.includes(cfg.pendant)) s += 6;
    } else if (catKey === 'counter') {
      if (m.counters && m.counters.includes(cfg.counter)) s += 6;
    } else if (catKey === 'backsplash') {
      if (m.backs && m.backs.includes(cfg.backsplash)) s += 6;
    } else if (catKey === 'floor') {
      if (m.floors && m.floors.includes(cfg.floor)) s += 6;
    } else if (catKey === 'dishwasher') {
      const w = cfg.dishwasher && cfg.dishwasher.includes('60') ? 0.6 : 0.45;
      if (m.width === w) s += 6;
    } else if (catKey === 'hood') {
      if (m.hoods && m.hoods.includes(cfg.hood)) s += 6;
    } else if (catKey === 'chair') {
      if (m.tones && m.tones.includes(detectTone(cfg.chairHex))) s += 4;
    }
    return s;
  }

  function getBestSkuByStore(catKey, storeId, cfg, roomType, objectType) {
    const realCat = catKey === 'sink' && roomType === 'bathroom' ? 'bath_sink' : catKey;
    let pool = ITEMS.filter(i => i.cat === realCat && i.store === storeId);
    if (objectType && objectType !== 'all') {
      const objPool = filterByObject(pool, objectType);
      if (objPool.length) pool = objPool;
    }
    if (!pool.length) return null;
    return pool.slice().sort((a, b) => scoreItem(b, realCat, cfg) - scoreItem(a, realCat, cfg))[0];
  }

  function getMatchedSkus(cfg, roomType, objectType) {
    const effObj = (objectType && objectType !== 'all') ? objectType : (roomType === 'garage' ? 'garage' : 'all');
    let cats;
    if (effObj === 'garage' || roomType === 'garage') {
      cats = ['shelving', 'lamp', 'floor', 'sink', 'backsplash'];
    } else if (roomType === 'bathroom') {
      cats = ['bath_sink', 'backsplash', 'floor', 'lamp'];
    } else if (effObj === 'house') {
      cats = ['kitchen', 'sink', 'sofa', 'lamp', 'counter', 'backsplash', 'floor', 'dishwasher', 'hood', 'chair', 'table', 'shelving'];
    } else {
      cats = ['kitchen', 'sink', 'sofa', 'lamp', 'counter', 'backsplash', 'floor', 'dishwasher', 'hood', 'chair', 'table'];
    }
    const res = [];
    cats.forEach(c => {
      ['lemana', 'stroylandiya', 'idd'].forEach(st => {
        const best = getBestSkuByStore(c, st, cfg, roomType, effObj);
        if (best && (effObj === 'all' || getItemObjects(best).includes(effObj))) res.push(best);
      });
    });
    return res;
  }

  function getModelQuery(item) {
    const clean = String(item.title || '')
      .replace(/\(.*?\)|«|»/g, ' ')
      .replace(/\b\d+[×x*.,–-]*\d*\s*(см|мм|м|Вт|W|л|класс)?\b/gi, ' ')
      .replace(/\b(ПММ|LED|встраиваемая|управляемая|настенная|кухонная|комплект)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .slice(0, 4)
      .join(' ');
    return clean || item.title;
  }

  function getCategoryUrl(item) {
    if (!item) return '#';
    if (item.store === 'idd') return IDD_CATS[item.cat] || 'https://idd35.ru/catalog/';
    if (item.store === 'lemana') return LEM_CATS[item.cat] || 'https://lemanapro.ru/catalogue/';
    return SL_CATS[item.cat] || 'https://stroylandiya.ru/catalog/';
  }

  function getModelSearchUrl(item) {
    // idd35.ru is a Nuxt 3 SPA where /catalog/?q= is ignored -> always use live /category/0000XXXX/
    if (item.store === 'idd') return getCategoryUrl(item);
    const q = encodeURIComponent(getModelQuery(item));
    if (item.store === 'stroylandiya') return `https://stroylandiya.ru/search/?q=${q}`;
    return `https://lemanapro.ru/search/?q=${q}`;
  }

  function listAll() { return ITEMS; }

  return { ITEMS, listAll, detectTone, getItemObjects, filterByObject, getBestSkuByStore, getMatchedSkus, getModelQuery, getModelSearchUrl, getCategoryUrl };
})();
