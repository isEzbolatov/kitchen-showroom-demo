window.CARAMEL_DATA = {
  studio: {
    name: "Caramel",
    fullName: "Студия мебели Caramel",
    founder: "Владислав",
    regionLabel: "Подольск и Юг МО",
    cities: ["Подольск", "Щербинка", "Видное", "Чехов", "Домодедово", "Троицк"],
    phoneDisplay: "+7 (999) 969-57-59",
    phoneRaw: "+79999695759",
    whatsappDigits: "79999695759",
    vkMessageUrl: "https://vk.me/caramelmebel",
    vkGroupUrl: "https://vk.com/caramelmebel",
    privacyUrl: "https://disk.yandex.ru/d/YyHh9yK6EI5vXQ"
  },

  heroSlides: [
    {
      id: "ilya",
      src: "assets/photos/kitchen-ilya-1.jpg",
      thumb: "assets/photos/thumb-ilya.jpg",
      width: 1050,
      height: 1400,
      alt: "Угловая кухня в пятиэтажке с фасадами AGT Кашемир, мойкой у окна и витриной в чёрной рамке с подсветкой",
      title: "Угловая кухня 8 м² · AGT Кашемир",
      meta: "Мойка у окна · витрина с подсветкой · скрытая колонка"
    },
    {
      id: "alex",
      src: "assets/photos/kitchen-alex-1.jpg",
      thumb: "assets/photos/thumb-alex.jpg",
      width: 1050,
      height: 1400,
      alt: "П-образная кухня с барной стойкой из МДФ Kronospan Белый дуб, мраморным фартуком Slotex и чёрным профилем Gola",
      title: "П-образная кухня с барной стойкой",
      meta: "МДФ Kronospan Белый дуб · мрамор Slotex · чёрный профиль Gola"
    },
    {
      id: "studio",
      src: "assets/photos/kitchen-studio-1.jpg",
      thumb: "assets/photos/thumb-studio.jpg",
      width: 1050,
      height: 1413,
      alt: "Светло-кашемировая угловая кухня под потолок с чёрной вытяжкой и встроенной техникой",
      title: "Светлая кухня до потолка · Caramel",
      meta: "Без видимых ручек · встроенный пенал · фурнитура Samet с доводчиками"
    }
  ],

  projects: [
    {
      id: "kitchen-ilya",
      category: "kitchen",
      categoryLabel: "Кухня",
      dateLabel: "8 м²",
      title: "Угловая кухня с витриной в кашемире",
      metaLine: "AGT Кашемир · мойка у окна · скрытая колонка",
      photos: [
        {
          src: "assets/photos/kitchen-ilya-1.jpg",
          width: 1050,
          height: 1400,
          caption: "Угловая расстановка, мойка у окна и тёплая подсветка"
        },
        {
          src: "assets/photos/kitchen-ilya-2.jpg",
          width: 960,
          height: 1281,
          caption: "Витрина в чёрной рамке с подсветкой и секции под окном"
        },
        {
          src: "assets/photos/kitchen-ilya-3.jpg",
          width: 960,
          height: 1280,
          caption: "Варочная панель, духовка и закрытые коммуникации"
        }
      ],
      preset: {
        layoutId: "corner",
        meters: 3.6,
        facadeId: "agt",
        toneId: "cashmere",
        options: ["samet", "slotex", "vitrine", "pipes"]
      }
    },
    {
      id: "kitchen-alex",
      category: "kitchen",
      categoryLabel: "Кухня",
      dateLabel: "П-образная",
      title: "П-образная кухня с барной стойкой",
      metaLine: "Kronospan Белый дуб · мрамор Slotex · профиль Gola",
      photos: [
        {
          src: "assets/photos/kitchen-alex-1.jpg",
          width: 1050,
          height: 1400,
          caption: "Общий вид П-образной кухни и барной стойки"
        },
        {
          src: "assets/photos/kitchen-alex-2.jpg",
          width: 960,
          height: 1280,
          caption: "Белый дуб Kronospan, фартук Slotex и чёрный Gola"
        },
        {
          src: "assets/photos/kitchen-alex-3.jpg",
          width: 960,
          height: 1280,
          caption: "Подсветка рабочей зоны и фурнитура Samet"
        }
      ],
      preset: {
        layoutId: "u_shaped",
        meters: 4.4,
        facadeId: "kronospan",
        toneId: "white_oak",
        options: ["samet", "slotex", "gola"]
      }
    },
    {
      id: "kitchen-studio",
      category: "kitchen",
      categoryLabel: "Кухня",
      dateLabel: "До потолка",
      title: "Кухни до потолка в кашемире и графите",
      metaLine: "500+ декоров · антресоли · фурнитура Samet",
      photos: [
        {
          src: "assets/photos/kitchen-studio-1.jpg",
          width: 1050,
          height: 1413,
          caption: "Угловая кухня в кашемире с чёрной вытяжкой и пеналом"
        },
        {
          src: "assets/photos/kitchen-studio-2.jpg",
          width: 960,
          height: 1196,
          caption: "Тёплый графит внизу и кремовый верх до потолка"
        },
        {
          src: "assets/photos/kitchen-studio-3.jpg",
          width: 960,
          height: 960,
          caption: "Светлая кухня со встроенной техникой"
        }
      ],
      preset: {
        layoutId: "straight",
        meters: 3.4,
        facadeId: "agt",
        toneId: "graphite",
        options: ["samet", "slotex", "gola"]
      }
    },
    {
      id: "wardrobe-bedroom",
      category: "wardrobe",
      categoryLabel: "Шкаф и спальня",
      dateLabel: "До потолка",
      title: "Распашные шкафы и рифлёная тумба",
      metaLine: "Длинные ручки · вертикальное рифление · Samet",
      photos: [
        {
          src: "assets/photos/wardrobe-1.jpg",
          width: 960,
          height: 1280,
          caption: "Шкаф до потолка в кашемире с длинными ручками"
        },
        {
          src: "assets/photos/wardrobe-2.jpg",
          width: 960,
          height: 1280,
          caption: "Подвесная ТВ-тумба и столик с вертикальным рифлением"
        },
        {
          src: "assets/photos/wardrobe-3.jpg",
          width: 960,
          height: 1280,
          caption: "Встроенный гардероб в нишу без зазоров"
        }
      ],
      preset: {
        layoutId: "wardrobe",
        meters: 2.6,
        facadeId: "enamel",
        toneId: "cashmere",
        options: ["samet"]
      }
    },
    {
      id: "laundry-bath",
      category: "laundry",
      categoryLabel: "Постирочная и санузел",
      dateLabel: "Под ключ",
      title: "Постирочная под единой столешницей",
      metaLine: "Скрытый люк от нажатия · влагостойкий МДФ",
      photos: [
        {
          src: "assets/photos/laundry-1.jpg",
          width: 960,
          height: 1703,
          caption: "Стиральная и сушильная машины под общей столешницей"
        },
        {
          src: "assets/photos/laundry-2.jpg",
          width: 960,
          height: 1707,
          caption: "Тумба под раковину и высокий пенал"
        },
        {
          src: "assets/photos/laundry-3.jpg",
          width: 960,
          height: 1280,
          caption: "Скрытый фасад-люк к трубам и счётчикам"
        }
      ],
      preset: {
        layoutId: "laundry",
        meters: 2.2,
        facadeId: "kronospan",
        toneId: "cashmere",
        options: ["samet", "pipes"]
      }
    }
  ],

  layouts: [
    {
      id: "straight",
      shortTitle: "Прямая",
      title: "Прямая кухня",
      hint: "Вдоль одной стены",
      minLen: 2.0,
      maxLen: 5.0,
      stepLen: 0.2,
      defaultLen: 3.0,
      lengthLabel: "Длина кухни",
      unitLabel: "м.п.",
      baseMin: 44000,
      baseMax: 62000,
      perMeterMin: 16000,
      perMeterMax: 23000,
      daysMin: 14,
      daysMax: 21,
      isKitchen: true
    },
    {
      id: "corner",
      shortTitle: "Угловая",
      title: "Угловая кухня",
      hint: "По двум стенам",
      minLen: 2.6,
      maxLen: 6.4,
      stepLen: 0.2,
      defaultLen: 3.6,
      lengthLabel: "Сумма двух стен",
      unitLabel: "м.п.",
      baseMin: 58000,
      baseMax: 80000,
      perMeterMin: 17500,
      perMeterMax: 25000,
      daysMin: 14,
      daysMax: 24,
      isKitchen: true
    },
    {
      id: "u_shaped",
      shortTitle: "П-образная",
      title: "П-образная кухня",
      hint: "Три стены или барная стойка",
      minLen: 3.6,
      maxLen: 7.6,
      stepLen: 0.2,
      defaultLen: 4.4,
      lengthLabel: "Суммарная длина",
      unitLabel: "м.п.",
      baseMin: 74000,
      baseMax: 102000,
      perMeterMin: 18500,
      perMeterMax: 26500,
      daysMin: 18,
      daysMax: 28,
      isKitchen: true
    },
    {
      id: "wardrobe",
      shortTitle: "Шкаф",
      title: "Шкаф / гардеробная",
      hint: "Распашные или встроенные",
      minLen: 1.4,
      maxLen: 4.8,
      stepLen: 0.2,
      defaultLen: 2.6,
      lengthLabel: "Ширина шкафа",
      unitLabel: "м",
      baseMin: 36000,
      baseMax: 52000,
      perMeterMin: 15000,
      perMeterMax: 22000,
      daysMin: 14,
      daysMax: 18,
      isKitchen: false
    },
    {
      id: "laundry",
      shortTitle: "Постирочная",
      title: "Постирочная / санузел",
      hint: "Под технику и коммуникации",
      minLen: 1.2,
      maxLen: 3.6,
      stepLen: 0.2,
      defaultLen: 2.2,
      lengthLabel: "Ширина зоны",
      unitLabel: "м",
      baseMin: 32000,
      baseMax: 48000,
      perMeterMin: 14500,
      perMeterMax: 21000,
      daysMin: 14,
      daysMax: 20,
      isKitchen: false
    }
  ],

  tones: [
    { id: "cashmere", name: "Кашемир", hex: "#D6CEC2" },
    { id: "white_oak", name: "Белый дуб", hex: "#DDD6CC" },
    { id: "warm_wood", name: "Тёплый дуб", hex: "#B9926A" },
    { id: "graphite", name: "Тёплый графит", hex: "#454341" },
    { id: "silk_white", name: "Белый шёлк", hex: "#F2EFE9" }
  ],

  facades: [
    {
      id: "kronospan",
      title: "МДФ Kronospan",
      desc: "Ламинированная плита, влагостойкая кромка",
      addMin: 0,
      addMax: 0,
      addDays: 0,
      badge: "В базе"
    },
    {
      id: "agt",
      title: "AGT Soft-Touch",
      desc: "Матовые фасады без следов от пальцев",
      addMin: 16000,
      addMax: 25000,
      addDays: 3,
      badge: "+3 дн."
    },
    {
      id: "enamel",
      title: "Эмаль / Рифление",
      desc: "Окраска по палитре 500+ или фрезеровка",
      addMin: 28000,
      addMax: 44000,
      addDays: 6,
      badge: "+6 дн."
    }
  ],

  options: [
    {
      id: "samet",
      title: "Фурнитура Samet с доводчиками",
      desc: "Плавное бесшумное закрывание распашных фасадов и выдвижных ящиков",
      addMin: 8500,
      addMax: 14500,
      defaultOn: true,
      kitchenOnly: false
    },
    {
      id: "slotex",
      title: "Столешница и фартук Slotex",
      desc: "Влагостойкая столешница и стеновая панель под мрамор или натуральное дерево",
      addMin: 14000,
      addMax: 24000,
      defaultOn: true,
      kitchenOnly: true
    },
    {
      id: "gola",
      title: "Чёрный профиль Gola + LED-подсветка",
      desc: "Открывание без накладных ручек и тёплая подсветка рабочей поверхности",
      addMin: 12000,
      addMax: 19500,
      defaultOn: false,
      kitchenOnly: true
    },
    {
      id: "vitrine",
      title: "Витрина в чёрной рамке со стеклом и светом",
      desc: "Стеклянный пенал для бокалов и посуды с встроенной тёплой подсветкой",
      addMin: 15000,
      addMax: 24000,
      defaultOn: false,
      kitchenOnly: true
    },
    {
      id: "pipes",
      title: "Скрытый короб под колонку / трубы",
      desc: "Аккуратные фасады-люки от нажатия с удобным доступом к счётчикам и трубам",
      addMin: 6500,
      addMax: 12000,
      defaultOn: false,
      kitchenOnly: false
    }
  ],

  materials: [
    {
      brand: "Kronospan",
      role: "Ламинированный МДФ и корпуса",
      detail: "Используем в кухнях, шкафах и санузлах. Спокойные древесные декоры вроде «Белого дуба» и влагостойкая кромка выдерживают ежедневную нагрузку."
    },
    {
      brand: "AGT",
      role: "Матовые фасады Soft-Touch",
      detail: "Тактильное бархатистое покрытие в оттенках «Кашемир», графит и тёплый беж. На фасадах не остаётся отпечатков, цвет не выгорает у окна."
    },
    {
      brand: "Slotex",
      role: "Столешницы и стеновые панели",
      detail: "Единый комплект столешницы и фартука с реалистичной текстурой мрамора или тёплого дерева — стык аккуратный, поверхность не боится влаги и пара."
    },
    {
      brand: "Samet + Gola",
      role: "Фурнитура и профиль без ручек",
      detail: "Петли и направляющие Samet с доводчиками работают тихо годами. Для современных кухонь ставим чёрный профиль Gola и тёплую рабочую подсветку."
    }
  ],

  stages: [
    {
      step: "01",
      title: "Предварительный расчёт",
      text: "Присылаете размеры или параметры из калькулятора в сообщения ВК или WhatsApp — называем честный ориентир и варианты материалов под ваш бюджет."
    },
    {
      step: "02",
      title: "Бесплатный замер и образцы",
      text: "Приезжаем в Подольск, Щербинку, Видное, Чехов, Домодедово или Троицк с палитрой 500+ образцов, учитываем трубы, розетки и неровности стен."
    },
    {
      step: "03",
      title: "3D-проект и точная смета",
      text: "Согласовываем расположение техники, витрин и ящиков до миллиметра. Фиксируем итоговую стоимость и сроки в договоре без скрытых доплат."
    },
    {
      step: "04",
      title: "Фабричное производство от 14 дней",
      text: "Изготавливаем заказ на проверенных фабриках с высокоточным европейским оборудованием и проверяем геометрию перед отгрузкой."
    },
    {
      step: "05",
      title: "Доставка, монтаж и гарантия 1 год",
      text: "Привозим, аккуратно собираем мебель, выставляем зазоры и доводчики, оставляем порядок и передаём 100% гарантию на все работы."
    }
  ],

  faq: [
    {
      q: "В каких городах выезжаете на бесплатный замер?",
      a: "Работаем по Подольску, Щербинке, Видному, Чехову, Домодедово, Троицку и ближайшим районам Юга МО. Замерщик привозит реальные образцы фасадов и столешниц, чтобы оценить цвета при вашем освещении."
    },
    {
      q: "Сделаете кухню в небольшой пятиэтажке или с газовой колонкой?",
      a: "Да, это частая задача: выносим мойку к окну, размещаем встроенную технику, аккуратно прячем газовую колонку и трубы с удобным доступом для проверок."
    },
    {
      q: "Можно ли заказать в одном стиле всю квартиру — кухню, шкафы и санузел?",
      a: "Да, многие клиенты сначала заказывают кухню, а потом возвращаются за спальней, шкафами, постирочной и тумбами в санузел. Так проще выдержать единые декоры и фурнитуру по всей квартире."
    },
    {
      q: "Какие реальные сроки изготовления и какая гарантия?",
      a: "Шкафы и кухни изготавливаем от 14 дней в зависимости от выбранных фасадов (Kronospan, AGT или эмаль). Все сроки и 100% гарантия 1 год фиксируются в официальном договоре."
    },
    {
      q: "Почему цены ниже, чем в крупных салонах?",
      a: "Мы не держим дорогие выставочные залы с раздутым штатом и наценками. Работаем напрямую с проверенными фабриками и честно советуем, на чём можно сэкономить без потери ресурса, а где экономить не стоит."
    }
  ],

  measureSlots: ["10:00 – 13:00", "13:00 – 16:00", "16:00 – 19:00", "После 19:00"]
};
