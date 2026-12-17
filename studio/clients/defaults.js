window.SHOWROOM_DEFAULTS = {
  slug: "demo",
  theme: {
    defaultMode: "light",
    accentHex: null
  },

  studio: {
    name: "Студия мебели",
    fullName: "Студия корпусной мебели",
    cityLabel: "по точным размерам",
    regionLabel: "Москва и Московская область",
    footerMeta: "Производство под заказ · сроки от 14 дней",
    cities: ["Москва", "Подольск", "Химки", "Мытищи", "Балашиха"],
    phoneDisplay: "",
    phoneRaw: "",
    channels: {
      vk: null,
      whatsapp: null,
      telegram: null
    },
    privacyUrl: null
  },

  logo: null,

  seo: {
    title: "Кухни, шкафы и мебель на заказ по точным размерам",
    description: "Проектирование, производство и монтаж кухонь, шкафов и систем хранения по индивидуальным размерам. Онлайн-расчёт ориентира и выезд на замер."
  },

  hero: {
    title: "Кухни и мебель",
    accent: "по точным размерам",
    lead: "Собственное проектирование · от 14 дней · без салонных наценок"
  },

  copy: {
    projectsTitle: "Реальные объекты студии",
    projectsLead: "Живые фотографии после монтажа. Листайте ракурсы прямо в карточке или перенесите конфигурацию в расчёт.",
    sketchLead: "Опишите проект своими словами или пришлите готовый чертёж — подготовим честный ориентир и варианты материалов.",
    sketchPlaceholder: "Например: угловая кухня 2,2 × 1,8 м, светлые матовые фасады, встроенная посудомойка...",
    measureLead: "Приезжаем с образцами фасадов и столешниц, снимаем точные размеры стен, труб и розеток.",
    measureRegionNote: "Выезд на замер по вашему городу и ближайшим районам.",
    cityPlaceholder: "Например, ваш город, район или ЖК",
    sheetTitle: "Ваша смета",
    materialsLead: "Проверенные фабричные плиты, столешницы и фурнитура, рассчитанные на ежедневную нагрузку.",
    faqLead: "Если остался нестандартный вопрос по вашей планировке, напишите нам: ответим по делу и без навязчивых звонков.",
    faqCtaFallback: ""
  },

  metrics: [
    { value: "от 14", label: "дней в работе" },
    { value: "500+", label: "декоров фасадов" },
    { value: "до 1 мм", label: "точность зазоров" },
    { value: "0 ₽", label: "выезд на замер" }
  ],

  craft: {
    enabled: true,
    eyebrow: "Инженерия и сборка",
    title: "Кухня, собранная до миллиметра",
    lead: "От жёсткого корпуса и скрытых направляющих до плавного доводчика и тёплой подсветки. Поверните макет или выберите этап, чтобы рассмотреть узлы ближе.",
    durationMs: 3400,
    dragHint: "Потяните, чтобы повернуть",
    fallbackLight: "assets/placeholders/craft-fallback-light.jpg",
    fallbackDark: "assets/placeholders/craft-fallback-dark.jpg",
    video: null,
    phases: [
      {
        id: "corpus",
        label: "Корпус",
        title: "Жёсткая геометрия внутри",
        text: "Боковины, дно, задняя стенка, верхние царги и влагостойкий цоколь стыкуются с точностью до миллиметра, чтобы фасады держали ровную линию годами.",
        note: "Точный раскрой · влагостойкая кромка",
        videoTime: 0.4
      },
      {
        id: "hardware",
        label: "Фурнитура",
        title: "Скрытый ход без усилий",
        text: "Трёхъярусные направляющие скрытого монтажа и петли-чашки спрятаны внутри корпуса. Выдерживают ежедневную нагрузку от приборов до тяжёлой посуды.",
        note: "Надёжные системы скрытого монтажа",
        videoTime: 1.0
      },
      {
        id: "fronts",
        label: "Наполнение",
        title: "Пеналы, ящики и витрина",
        text: "Высокие колонны под встроенную технику, ящики под каждую задачу, распашная секция с полкой, кварцевая столешница и стеклянная витрина в тонкой рамке.",
        note: "Зазоры 4 мм · профиль Gola без лишних деталей",
        videoTime: 1.8
      },
      {
        id: "softclose",
        label: "Доводчики",
        title: "Тихо до последнего миллиметра",
        text: "Доводчик мягко подхватывает ящик и дверку перед закрытием — без хлопка и резкого удара. Завершает сцену мягкая тёплая рабочая подсветка.",
        note: "Мягкое закрывание и тёплая подсветка",
        videoTime: 2.6
      }
    ]
  },

  heroSlides: [
    {
      id: "placeholder-kitchen-1",
      src: "assets/placeholders/kitchen-neutral-1.jpg",
      thumb: "assets/placeholders/thumb-neutral-1.jpg",
      width: 900,
      height: 1200,
      alt: "Угловая кухня в матовом кашемире с тёплой подсветкой рабочей зоны",
      title: "Угловая кухня · матовый кашемир",
      meta: "Тёплый дуб · профиль Gola · тёплая подсветка"
    },
    {
      id: "placeholder-kitchen-2",
      src: "assets/placeholders/kitchen-neutral-2.jpg",
      thumb: "assets/placeholders/thumb-neutral-2.jpg",
      width: 900,
      height: 1200,
      alt: "Светлая прямая кухня с колонной под встроенную духовку",
      title: "Прямая кухня · белый шёлк",
      meta: "Высокий пенал · мраморный фартук · без ручек"
    },
    {
      id: "placeholder-wardrobe-1",
      src: "assets/placeholders/wardrobe-neutral-1.jpg",
      thumb: "assets/placeholders/thumb-neutral-3.jpg",
      width: 900,
      height: 1200,
      alt: "Встроенный шкаф до потолка в тёплом матовом оттенке",
      title: "Встроенный шкаф до потолка",
      meta: "Ровные фасады · тонкие ручки · петли с доводчиком"
    }
  ],

  projects: [
    {
      id: "sample-kitchen-1",
      category: "kitchen",
      categoryLabel: "Кухня",
      dateLabel: "Пример формата",
      title: "Угловая кухня в оттенке кашемир",
      metaLine: "Матовые фасады · кварцевый фартук · подсветка",
      photos: [
        {
          src: "assets/placeholders/kitchen-neutral-1.jpg",
          width: 900,
          height: 1200,
          caption: "Светлые матовые фасады и тёплая рабочая подсветка"
        }
      ],
      preset: { layoutId: "corner", meters: 3.6, facadeId: "agt", toneId: "cashmere", options: ["hardware", "countertop"] }
    },
    {
      id: "sample-kitchen-2",
      category: "kitchen",
      categoryLabel: "Кухня",
      dateLabel: "Пример формата",
      title: "Прямая кухня с пеналом под технику",
      metaLine: "Белый шёлк · профиль Gola · встроенная духовка",
      photos: [
        {
          src: "assets/placeholders/kitchen-neutral-2.jpg",
          width: 900,
          height: 1200,
          caption: "Лаконичная линия с колонной под духовку"
        }
      ],
      preset: { layoutId: "straight", meters: 3.2, facadeId: "kronospan", toneId: "silk_white", options: ["hardware", "countertop"] }
    },
    {
      id: "sample-wardrobe-1",
      category: "wardrobe",
      categoryLabel: "Шкаф и спальня",
      dateLabel: "Пример формата",
      title: "Распашной шкаф до потолка",
      metaLine: "Тёплый беж · длинные ручки · скрытые петли",
      photos: [
        {
          src: "assets/placeholders/wardrobe-neutral-1.jpg",
          width: 900,
          height: 1200,
          caption: "Встроенный шкаф в нишу без лишних зазоров"
        }
      ],
      preset: { layoutId: "wardrobe", meters: 2.6, facadeId: "enamel", toneId: "cashmere", options: ["hardware"] }
    },
    {
      id: "sample-laundry-1",
      category: "laundry",
      categoryLabel: "Постирочная",
      dateLabel: "Пример формата",
      title: "Постирочная под единой столешницей",
      metaLine: "Влагостойкий МДФ · скрытые коммуникации",
      photos: [
        {
          src: "assets/placeholders/laundry-neutral-1.jpg",
          width: 900,
          height: 1200,
          caption: "Техника и хранение в единой плоскости"
        }
      ],
      preset: { layoutId: "laundry", meters: 2.0, facadeId: "kronospan", toneId: "cashmere", options: ["hardware"] }
    }
  ],

  founder: null,

  layouts: [
    { id: "straight", shortTitle: "Прямая", title: "Прямая кухня", hint: "Вдоль одной стены", minLen: 2.0, maxLen: 5.0, stepLen: 0.2, defaultLen: 3.0, lengthLabel: "Длина кухни", unitLabel: "м.п.", baseMin: 44000, baseMax: 62000, perMeterMin: 16000, perMeterMax: 23000, daysMin: 14, daysMax: 21, isKitchen: true },
    { id: "corner", shortTitle: "Угловая", title: "Угловая кухня", hint: "По двум стенам", minLen: 2.6, maxLen: 6.4, stepLen: 0.2, defaultLen: 3.6, lengthLabel: "Сумма двух стен", unitLabel: "м.п.", baseMin: 58000, baseMax: 80000, perMeterMin: 17500, perMeterMax: 25000, daysMin: 14, daysMax: 24, isKitchen: true },
    { id: "u_shaped", shortTitle: "П-образная", title: "П-образная кухня", hint: "Три стены или барная стойка", minLen: 3.6, maxLen: 7.6, stepLen: 0.2, defaultLen: 4.4, lengthLabel: "Суммарная длина", unitLabel: "м.п.", baseMin: 74000, baseMax: 102000, perMeterMin: 18500, perMeterMax: 26500, daysMin: 18, daysMax: 28, isKitchen: true },
    { id: "wardrobe", shortTitle: "Шкаф", title: "Шкаф / гардеробная", hint: "Распашные или встроенные", minLen: 1.4, maxLen: 4.8, stepLen: 0.2, defaultLen: 2.6, lengthLabel: "Ширина шкафа", unitLabel: "м", baseMin: 36000, baseMax: 52000, perMeterMin: 15000, perMeterMax: 22000, daysMin: 14, daysMax: 18, isKitchen: false },
    { id: "laundry", shortTitle: "Постирочная", title: "Постирочная / санузел", hint: "Под технику и коммуникации", minLen: 1.2, maxLen: 3.6, stepLen: 0.2, defaultLen: 2.2, lengthLabel: "Ширина зоны", unitLabel: "м", baseMin: 32000, baseMax: 48000, perMeterMin: 14500, perMeterMax: 21000, daysMin: 14, daysMax: 20, isKitchen: false }
  ],

  tones: [
    { id: "cashmere", name: "Кашемир · орех", hex: "#C8BCAF", finish: "matte", lowerHex: "#64422C", lowerFinish: "wood" },
    { id: "sage", name: "Шалфей · дуб", hex: "#7D8C7B", finish: "matte", lowerHex: "#9C7A58", lowerFinish: "wood" },
    { id: "mocha", name: "Тёплый мокко", hex: "#7B685B", finish: "matte", lowerHex: "#4E3A2D", lowerFinish: "wood" },
    { id: "white_oak", name: "Белый дуб · камень", hex: "#D6CEC2", finish: "wood", lowerHex: "#8C8378", lowerFinish: "matte" },
    { id: "warm_wood", name: "Тёплый дуб · графит", hex: "#B28458", finish: "wood", lowerHex: "#3C3A38", lowerFinish: "matte" },
    { id: "graphite", name: "Графит · орех", hex: "#42403E", finish: "matte", lowerHex: "#6E4B32", lowerFinish: "wood" },
    { id: "basalt", name: "Глубокий камень", hex: "#32373A", finish: "matte", lowerHex: "#232628", lowerFinish: "matte" },
    { id: "silk_white", name: "Белый шёлк · орех", hex: "#EDE8DF", finish: "matte", lowerHex: "#7A563C", lowerFinish: "wood" }
  ],

  facades: [
    { id: "kronospan", title: "МДФ / ЛДСП база", desc: "Ламинированная плита, влагостойкая кромка", addMin: 0, addMax: 0, addDays: 0, badge: "В базе" },
    { id: "agt", title: "Матовый Soft-Touch", desc: "Бархатистые фасады без следов от пальцев", addMin: 16000, addMax: 25000, addDays: 3, badge: "+3 дн." },
    { id: "enamel", title: "Эмаль / Рифление", desc: "Окраска по палитре 500+ или фрезеровка", addMin: 28000, addMax: 44000, addDays: 6, badge: "+6 дн." }
  ],

  options: [
    { id: "hardware", title: "Фурнитура с доводчиками", desc: "Плавное бесшумное закрывание распашных фасадов и выдвижных ящиков", addMin: 8500, addMax: 14500, defaultOn: true, kitchenOnly: false },
    { id: "countertop", title: "Столешница и фартук", desc: "Влагостойкая столешница и стеновая панель под мрамор или натуральное дерево", addMin: 14000, addMax: 24000, defaultOn: true, kitchenOnly: true },
    { id: "gola", title: "Чёрный профиль Gola + LED-подсветка", desc: "Открывание без накладных ручек и тёплая подсветка рабочей поверхности", addMin: 12000, addMax: 19500, defaultOn: false, kitchenOnly: true },
    { id: "vitrine", title: "Витрина в чёрной рамке со стеклом", desc: "Стеклянный пенал для посуды со встроенной тёплой подсветкой", addMin: 15000, addMax: 24000, defaultOn: false, kitchenOnly: true },
    { id: "pipes", title: "Скрытый короб под трубы", desc: "Аккуратные фасады-люки от нажатия с удобным доступом к коммуникациям", addMin: 6500, addMax: 12000, defaultOn: false, kitchenOnly: false }
  ],

  materials: [
    { brand: "ЛДСП / МДФ", role: "Корпуса и внутренние полки", detail: "Плиты высокой плотности с влагостойкой кромкой по периметру — держат геометрию и рассчитаны на ежедневную нагрузку." },
    { brand: "Soft-Touch", role: "Матовые фасады", detail: "Спокойное бархатистое покрытие, на котором не остаётся следов от пальцев и которое сохраняет оттенок у окна." },
    { brand: "HPL / Кварц", role: "Столешницы и фартуки", detail: "Единый комплект с реалистичной текстурой камня или тёплого дерева — не боится влаги, пара и бытовой химии." },
    { brand: "Доводчики + Gola", role: "Фурнитура и профиль", detail: "Петли и направляющие скрытого монтажа с мягким закрыванием, плюс профиль без ручек и мягкая тёплая подсветка." }
  ],

  stages: [
    { step: "01", title: "Предварительный расчёт", text: "Присылаете размеры или параметры из калькулятора — называем честный ориентир и варианты материалов под ваш бюджет." },
    { step: "02", title: "Выезд на замер и образцы", text: "Приезжаем с палитрой образцов фасадов и столешниц, учитываем трубы, розетки и неровности стен." },
    { step: "03", title: "3D-проект и точная смета", text: "Согласовываем расположение техники, витрин и ящиков до миллиметра. Фиксируем итоговую стоимость и сроки в договоре." },
    { step: "04", title: "Производство от 14 дней", text: "Изготавливаем заказ на точном фабричном оборудовании и проверяем геометрию и кромку перед отгрузкой." },
    { step: "05", title: "Доставка, монтаж и гарантия", text: "Привозим, аккуратно собираем мебель, выставляем зазоры и доводчики, оставляем порядок после установки." }
  ],

  faq: [
    { q: "Какие реальные сроки изготовления?", a: "В среднем от 14 дней в зависимости от выбранных фасадов и сложности конфигурации. Точные сроки фиксируем в договоре." },
    { q: "Можно ли заказать мебель для всей квартиры в одном стиле?", a: "Да, делаем кухни, шкафы, гардеробные, тумбы в санузел и постирочные в единых декорах и фурнитуре." },
    { q: "Зачем вызывать замерщика до оплаты?", a: "На месте снимаем реальные размеры с учётом углов, труб и розеток и привозим образцы, чтобы увидеть оттенки при вашем свете." }
  ],

  measureSlots: ["10:00 – 13:00", "13:00 – 16:00", "16:00 – 19:00", "После 19:00"]
};
