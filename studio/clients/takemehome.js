window.SHOWROOM_CLIENT = {
  slug: "takemehome",
  theme: {
    defaultMode: "light",
    accentHex: "#6E4F26"
  },

  studio: {
    name: "Take me home",
    fullName: "Студия мебели Take me home",
    cityLabel: "Екатеринбург, по точным размерам",
    regionLabel: "Екатеринбург и Свердловская область",
    footerMeta: "Производство, доставка и монтаж под ключ",
    cities: ["Екатеринбург", "Верхняя Пышма", "Берёзовский", "Среднеуральск", "Арамиль", "Первоуральск"],
    phoneDisplay: "+7 (982) 762-74-52",
    phoneRaw: "+79827627452",
    channels: {
      telegram: "https://t.me/Takemehome_kuhni",
      vk: "https://vk.com/takemehome_ekb"
    },
    privacyUrl: null
  },

  logo: {
    type: "svg",
    viewBox: "0 0 28 28",
    shapes: [
      { tag: "path", d: "M4 13.5 14 5l10 8.5", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round" },
      { tag: "path", d: "M7.5 12.5V22h13v-9.5", fill: "none", stroke: "currentColor", strokeWidth: "1.55", strokeLinecap: "round", strokeLinejoin: "round" },
      { tag: "line", x1: "14", y1: "13", x2: "14", y2: "21.5", stroke: "currentColor", strokeWidth: "1.45" },
      { tag: "line", x1: "11.2", y1: "13", x2: "16.8", y2: "13", stroke: "currentColor", strokeWidth: "1.45", strokeLinecap: "round" }
    ]
  },

  seo: {
    title: "Take me home | Кухни и корпусная мебель на заказ в Екатеринбурге",
    description: "Студия мебели Take me home в Екатеринбурге: кухни, шкафы, входные группы и мебель для ванной под ключ. Фурнитура Blum, декоры Egger, бесконтактная подсветка и предварительный онлайн-расчёт."
  },

  hero: {
    title: "Кухни и мебель",
    accent: "Take me home, Екатеринбург",
    lead: "Производство, доставка и монтаж под ключ, прозрачная смета"
  },

  copy: {
    projectsTitle: "Реальные проекты в Екатеринбурге",
    projectsLead: "Живые фотографии готовых кухонь, встроенных шкафов и ванных из канала студии. Листайте ракурсы или откройте похожий расчёт в калькуляторе.",
    sketchLead: "Если уже есть проект с размерами, отправьте его в Telegram: подготовим предварительный расчёт стоимости и объясним комплектацию простым языком.",
    sketchPlaceholder: "Например: угловая кухня 3,0 x 2,4 м, декор Egger Орех Линкольн, фурнитура Blum, подсветка со взмаха руки...",
    measureLead: "Выезжаем на замер, разбираем сложную геометрию стен и подбираем решения без лишних доборов и планок.",
    measureRegionNote: "Выезд на замер по Екатеринбургу и ближайшим городам Свердловской области. Калькулятор даёт предварительный ориентир.",
    cityPlaceholder: "Например, Екатеринбург, район или ЖК",
    sheetTitle: "Предварительная смета",
    materialsLead: "Реальные комплектующие из готовых проектов Take me home: от фурнитуры Blum до бесконтактных датчиков света.",
    faqLead: "Если остались вопросы по вашей планировке или готовому проекту с размерами, напишите напрямую в Telegram.",
    faqCtaFallback: "Задать вопрос в Telegram"
  },

  metrics: [
    { value: "30 р.д.", label: "срок производства" },
    { value: "Blum", label: "ящики и петли" },
    { value: "Взмах", label: "датчик подсветки" },
    { value: "Под ключ", label: "проект и монтаж" }
  ],

  craft: {
    enabled: true,
    eyebrow: "Комплектация и сборка",
    title: "Кухня точно по стенам, без доборов",
    lead: "Продуманное хранение, фурнитура Blum, тонкая HPL-компакт столешница и подсветка рабочей зоны по умолчанию. Поверните макет или выберите этап.",
    phases: [
      {
        id: "corpus",
        label: "Корпус",
        title: "Точная посадка под сложную геометрию",
        text: "Проектируем кухню точно по стенам, без доборов и лишних планок, даже если в помещении нестандартные углы и ниши.",
        note: "Индивидуальный раскрой под помещение",
        videoTime: 0.4
      },
      {
        id: "hardware",
        label: "Blum",
        title: "Ящики и петли Blum",
        text: "Ставим проверенные ящики и петли Blum с плавным ходом, рассчитанные на ежедневную нагрузку и удобный доступ к каждой секции.",
        note: "Фурнитура Blum в проектах студии",
        videoTime: 1.0
      },
      {
        id: "fronts",
        label: "Декоры",
        title: "Egger, плёнка ПВХ и профиль Gola",
        text: "Сочетаем древесные декоры Egger (Кассела, Орех Линкольн) со спокойными матовыми фасадами, золотым или чёрным профилем Gola и HPL-компакт столешницей.",
        note: "Egger, ПВХ, HPL-компакт, Gola",
        videoTime: 1.8
      },
      {
        id: "softclose",
        label: "Подсветка",
        title: "Свет включается одним взмахом руки",
        text: "Бесконтактный датчик подсветки рабочей зоны ставится по умолчанию, а подсветка в витринах добавляет кухне мягкий вечерний свет.",
        note: "Бесконтактный датчик по умолчанию",
        videoTime: 2.6
      }
    ]
  },

  heroSlides: [
    {
      id: "kassela",
      src: "assets/clients/takemehome/kitchen-kassela-1.jpg",
      thumb: "assets/clients/takemehome/thumb-kassela.jpg",
      width: 960,
      height: 1280,
      alt: "Кухня с островом в декоре Кассела, золотым профилем Gola и светлым верхом до потолка",
      title: "Декор Кассела и золотой профиль Gola",
      meta: "Остров с дополнительной нишей хранения, встроенный пенал"
    },
    {
      id: "geometry",
      src: "assets/clients/takemehome/kitchen-geometry-1.jpg",
      thumb: "assets/clients/takemehome/thumb-geometry.jpg",
      width: 959,
      height: 1280,
      alt: "Кухня со сложной геометрией стен 3070 на 2767 на 1277 мм, шалфейным низом и светлым древесным верхом",
      title: "Кухня под сложную геометрию стен",
      meta: "3070 x 2767 x 1277 мм, точно по стенам без доборов"
    },
    {
      id: "blum",
      src: "assets/clients/takemehome/kitchen-blum-1.jpg",
      thumb: "assets/clients/takemehome/thumb-blum.jpg",
      width: 960,
      height: 1280,
      alt: "Светлая угловая кухня с фурнитурой Blum, тонкой HPL-компакт столешницей и бесконтактной подсветкой",
      title: "Светлая кухня с Blum и HPL-компакт",
      meta: "Фасады ПВХ, тонкая столешница, бесконтактная подсветка"
    }
  ],

  projects: [
    {
      id: "kitchen-kassela",
      category: "kitchen",
      categoryLabel: "Кухня",
      dateLabel: "Декабрь 2026",
      title: "Кассела, золотой Gola и остров с хранением",
      metaLine: "Тёплый древесный декор, ниша в острове, светлый верх",
      photos: [
        { src: "assets/clients/takemehome/kitchen-kassela-1.jpg", width: 960, height: 1280, caption: "Общий вид кухни с островом, подвесными светильниками и высоким пеналом" },
        { src: "assets/clients/takemehome/kitchen-kassela-2.jpg", width: 960, height: 1280, caption: "Колонна с духовкой в декоре Кассела и угловая рабочая зона" },
        { src: "assets/clients/takemehome/kitchen-kassela-3.jpg", width: 960, height: 1280, caption: "Дополнительная ниша для хранения внутри острова" }
      ],
      preset: { layoutId: "u_shaped", meters: 4.8, facadeId: "egger", toneId: "cashmere", options: ["blum", "hpl", "gola_light", "island"] }
    },
    {
      id: "kitchen-geometry",
      category: "kitchen",
      categoryLabel: "Кухня",
      dateLabel: "30 р.д.",
      title: "Точная посадка по стенам",
      metaLine: "3070 x 2767 x 1277 мм, без доборов",
      photos: [
        { src: "assets/clients/takemehome/kitchen-geometry-1.jpg", width: 959, height: 1280, caption: "Шалфейный низ, светлое дерево сверху и встроенная духовка в пенале" },
        { src: "assets/clients/takemehome/kitchen-geometry-2.jpg", width: 959, height: 1280, caption: "Посадка кухни точно в угол со сложной геометрией стен" },
        { src: "assets/clients/takemehome/kitchen-geometry-3.jpg", width: 960, height: 1280, caption: "Тёмная столешница с фактурой камня и встроенная мойка" }
      ],
      preset: { layoutId: "u_shaped", meters: 5.2, facadeId: "egger", toneId: "sage", options: ["blum", "hpl", "gola_light", "island"] }
    },
    {
      id: "kitchen-blum",
      category: "kitchen",
      categoryLabel: "Кухня",
      dateLabel: "Blum + HPL",
      title: "Светлая кухня с фурнитурой Blum",
      metaLine: "HPL-компакт, фасады ПВХ и датчик света",
      photos: [
        { src: "assets/clients/takemehome/kitchen-blum-1.jpg", width: 960, height: 1280, caption: "Общий вид светлой кухни с чёрным профилем Gola и обеденной зоной" },
        { src: "assets/clients/takemehome/kitchen-blum-2.jpg", width: 960, height: 1280, caption: "Тонкая HPL-компакт столешница и линейная подсветка рабочей зоны" },
        { src: "assets/clients/takemehome/kitchen-blum-3.jpg", width: 960, height: 1280, caption: "Выдвижные ящики Blum с плавным ходом" }
      ],
      preset: { layoutId: "corner", meters: 3.8, facadeId: "pvc", toneId: "silk_white", options: ["blum", "hpl", "gola_light"] }
    },
    {
      id: "kitchen-egger",
      category: "kitchen",
      categoryLabel: "Кухня",
      dateLabel: "Egger",
      title: "Egger Орех Линкольн и светлые фасады",
      metaLine: "Высокая древесная колонна, лёгкий верх, строгая геометрия",
      photos: [
        { src: "assets/clients/takemehome/kitchen-egger-1.jpg", width: 960, height: 1280, caption: "Контраст тёплого ореха, светлых фасадов и фактурного фартука" },
        { src: "assets/clients/takemehome/kitchen-egger-2.jpg", width: 960, height: 1280, caption: "Высокий шкаф-колонна в декоре Egger Орех Линкольн" },
        { src: "assets/clients/takemehome/kitchen-egger-3.jpg", width: 960, height: 1280, caption: "Тёмная столешница и чёрная мойка рядом с древесным пеналом" }
      ],
      preset: { layoutId: "corner", meters: 3.6, facadeId: "egger", toneId: "mocha", options: ["blum", "hpl"] }
    },
    {
      id: "wardrobe-fluted",
      category: "wardrobe",
      categoryLabel: "Шкафы",
      dateLabel: "Под потолок",
      title: "Встроенный шкаф с фрезеровкой",
      metaLine: "До потолка, латунные ручки, ящики и свет",
      photos: [
        { src: "assets/clients/takemehome/wardrobe-1.jpg", width: 960, height: 1280, caption: "Вертикальная фрезеровка фасадов и длинные латунные ручки" },
        { src: "assets/clients/takemehome/wardrobe-2.jpg", width: 960, height: 1280, caption: "Внутренние секции с выдвижными ящиками, корзинами и подсветкой" },
        { src: "assets/clients/takemehome/wardrobe-3.jpg", width: 960, height: 1280, caption: "Штанга и глубокие ящики внутри шкафа" }
      ],
      preset: { layoutId: "wardrobe", meters: 2.6, facadeId: "milling", toneId: "graphite", options: ["blum"] }
    },
    {
      id: "hallway-set",
      category: "wardrobe",
      categoryLabel: "Шкафы",
      dateLabel: "Единый стиль",
      title: "Входная группа в пару к кухне",
      metaLine: "Термопластик, консоль и зеркало",
      photos: [
        { src: "assets/clients/takemehome/hallway-1.jpg", width: 960, height: 1280, caption: "Встроенный шкаф в матовом исполнении, повторяющем стиль кухни" },
        { src: "assets/clients/takemehome/hallway-2.jpg", width: 960, height: 1280, caption: "Подвесная консоль с древесной текстурой и зеркало" },
        { src: "assets/clients/takemehome/hallway-3.jpg", width: 960, height: 1280, caption: "Фрезерованные интегрированные ручки на фасадах" }
      ],
      preset: { layoutId: "wardrobe", meters: 2.2, facadeId: "pvc", toneId: "cashmere", options: ["blum"] }
    },
    {
      id: "bath-milling",
      category: "laundry",
      categoryLabel: "Ванная",
      dateLabel: "Фрезеровка",
      title: "Мебель для ванной с фрезеровкой",
      metaLine: "Шкаф до потолка и подвесная тумба",
      photos: [
        { src: "assets/clients/takemehome/bath-1.jpg", width: 960, height: 1280, caption: "Глубокий встроенный шкаф рядом с душевой кабиной" },
        { src: "assets/clients/takemehome/bath-2.jpg", width: 960, height: 1280, caption: "Крупный план вертикальной фрезеровки и скрытых ручек" },
        { src: "assets/clients/takemehome/bath-3.jpg", width: 960, height: 1280, caption: "Подвесная тумба с двумя выкатными ящиками под раковиной" }
      ],
      preset: { layoutId: "laundry", meters: 1.8, facadeId: "milling", toneId: "cashmere", options: ["blum"] }
    }
  ],

  founder: null,

  layouts: [
    { id: "straight", shortTitle: "Прямая", title: "Прямая кухня", hint: "Вдоль одной стены", minLen: 2.0, maxLen: 5.0, stepLen: 0.2, defaultLen: 3.0, lengthLabel: "Длина кухни", unitLabel: "м.п.", baseMin: 48000, baseMax: 68000, perMeterMin: 17000, perMeterMax: 24500, daysMin: 25, daysMax: 30, isKitchen: true },
    { id: "corner", shortTitle: "Угловая", title: "Угловая кухня", hint: "По двум стенам", minLen: 2.6, maxLen: 6.4, stepLen: 0.2, defaultLen: 3.6, lengthLabel: "Сумма двух стен", unitLabel: "м.п.", baseMin: 62000, baseMax: 86000, perMeterMin: 18500, perMeterMax: 26000, daysMin: 25, daysMax: 30, isKitchen: true },
    { id: "u_shaped", shortTitle: "П-образная", title: "П-образная кухня", hint: "Три стены или остров", minLen: 3.6, maxLen: 7.6, stepLen: 0.2, defaultLen: 4.6, lengthLabel: "Суммарная длина", unitLabel: "м.п.", baseMin: 78000, baseMax: 108000, perMeterMin: 19500, perMeterMax: 27500, daysMin: 28, daysMax: 35, isKitchen: true },
    { id: "wardrobe", shortTitle: "Шкаф", title: "Шкаф / входная группа", hint: "Встроенные до потолка", minLen: 1.4, maxLen: 4.8, stepLen: 0.2, defaultLen: 2.4, lengthLabel: "Ширина шкафа", unitLabel: "м", baseMin: 38000, baseMax: 56000, perMeterMin: 15500, perMeterMax: 22500, daysMin: 21, daysMax: 30, isKitchen: false },
    { id: "laundry", shortTitle: "Ванная", title: "Ванная / постирочная", hint: "Тумба и шкаф на заказ", minLen: 1.2, maxLen: 3.6, stepLen: 0.2, defaultLen: 1.8, lengthLabel: "Ширина зоны", unitLabel: "м", baseMin: 34000, baseMax: 52000, perMeterMin: 14500, perMeterMax: 21500, daysMin: 21, daysMax: 30, isKitchen: false }
  ],

  facades: [
    { id: "pvc", title: "МДФ в плёнке ПВХ", desc: "Практичные матовые фасады в термопластике", addMin: 0, addMax: 0, addDays: 0, badge: "В базе" },
    { id: "egger", title: "Декоры Egger", desc: "Кассела, Орех Линкольн и светлые сочетания", addMin: 18000, addMax: 28000, addDays: 3, badge: "+3 дн." },
    { id: "milling", title: "Фрезеровка / эмаль", desc: "Индивидуальная вертикальная фрезеровка или окраска", addMin: 28000, addMax: 44000, addDays: 5, badge: "+5 дн." }
  ],

  options: [
    { id: "blum", title: "Фурнитура Blum (ящики и петли)", desc: "Плавное закрывание и ресурс под ежедневную нагрузку", addMin: 16000, addMax: 26000, defaultOn: true, kitchenOnly: false },
    { id: "hpl", title: "Тонкая HPL-компакт столешница", desc: "Устойчива к влаге и пару, аккуратная тонкая кромка", addMin: 18000, addMax: 32000, defaultOn: true, kitchenOnly: true },
    { id: "gola_light", title: "Профиль Gola + бесконтактная подсветка", desc: "Открывание без накладных ручек и включение света взмахом руки", addMin: 12000, addMax: 21000, defaultOn: true, kitchenOnly: true },
    { id: "vitrine", title: "Витрина со стеклом и подсветкой", desc: "Акцентная секция с мягким тёплым светом внутри", addMin: 16000, addMax: 26000, defaultOn: false, kitchenOnly: true },
    { id: "island", title: "Остров с нишей / сложная геометрия", desc: "Дополнительное хранение в острове или подгонка стен без доборов", addMin: 18000, addMax: 34000, defaultOn: false, kitchenOnly: true }
  ],

  materials: [
    { brand: "Blum", role: "Ящики и петли", detail: "Проверенная фурнитура с плавным ходом, которую Take me home использует в своих кухнях и шкафах." },
    { brand: "Egger", role: "Древесные декоры", detail: "Натуральные оттенки вроде «Ореха Линкольн» и «Касселы» в спокойном сочетании со светлыми фасадами." },
    { brand: "HPL-компакт", role: "Тонкие столешницы", detail: "Современный тонкий профиль столешницы с аккуратной посадкой мойки и высокой стойкостью к влаге." },
    { brand: "Gola + датчик", role: "Профиль и свет без касаний", detail: "Золотой или чёрный профиль Gola и подсветка рабочей зоны с бесконтактным датчиком по умолчанию." }
  ],

  stages: [
    { step: "01", title: "Расчёт в Telegram", text: "Отправляете параметры из калькулятора или готовый проект с размерами. Объясняем комплектацию простым языком." },
    { step: "02", title: "Замер и планировка", text: "Снимаем размеры в Екатеринбурге с учётом углов, розеток и геометрии помещения." },
    { step: "03", title: "Проект и прозрачная смета", text: "Согласовываем материалы и наполнение без скрытых доплат и сюрпризов в цене." },
    { step: "04", title: "Производство до 30 р.д.", text: "Изготавливаем заказ на производстве, проверяя геометрию модулей и кромку до доставки." },
    { step: "05", title: "Доставка и монтаж под ключ", text: "Привозим, собираем, выставляем зазоры и настраиваем бесконтактную подсветку." }
  ],

  faq: [
    { q: "Можно ли прислать свой проект с размерами на расчёт?", a: "Да. Если проект с размерами уже есть, отправьте его в Telegram: подготовим предварительный расчёт стоимости и подскажем, где комплектацию можно улучшить." },
    { q: "Ставите ли вы кухни в помещениях со сложной геометрией стен?", a: "Да. В практике студии есть проекты, собранные точно по стенам без доборов и лишних планок, даже при нестандартных углах и нишах." },
    { q: "Подсветка рабочей зоны идёт отдельно или сразу в проекте?", a: "Во всех проектах Take me home подсветка рабочей зоны с бесконтактным датчиком (включение одним взмахом руки) предусмотрена по умолчанию." },
    { q: "Делаете ли вы шкафы, прихожую и ванную в одном стиле с кухней?", a: "Да. Часто к кухне добавляют входную группу, встроенные шкафы до потолка или мебель в ванную в тех же матовых и древесных декорах." },
    { q: "Сколько времени занимает изготовление?", a: "Ориентир по готовым проектам студии составляет около 30 рабочих дней. Калькулятор на этой странице показывает предварительный ориентир, точную смету и срок фиксирует студия." }
  ]
};
