window.KITCHEN_CONFIG = {
  brandName: "Кухни Котельников",
  city: "Балашиха",
  cityIn: "в Балашихе",
  address: "мкр. Заря, ТЦ «Заря»",
  phone: "+7 (964) 784-31-28",
  telegramUsername: "is_ezbolatov",
  leadChannel: "telegram",
  whatsappPhone: "",
  vkUrl: "",
  showDemoBadge: true,

  heroSpecBadge: {
    title: "Шпон дымчатого ореха и базальт",
    meta: "Остров из травертина · тёплый свет 2700K · от 14 дн."
  },

  heroMetrics: [
    { value: "от 14 дн.", label: "изготовление и монтаж" },
    { value: "0 ₽", label: "выезд с 300+ образцами" },
    { value: "5 лет", label: "гарантия по договору" }
  ],

  layouts: [
    {
      id: "straight",
      title: "Прямая кухня",
      hint: "Вдоль одной стены, удобно для студий и компактных комнат",
      minLen: 2.0,
      maxLen: 5.0,
      stepLen: 0.2,
      defaultLen: 3.0,
      lengthLabel: "Длина стены",
      unitLabel: "м.п.",
      baseMin: 42000,
      baseMax: 61000,
      perMeterMin: 15500,
      perMeterMax: 22500,
      mult: 1.0,
      durationMin: 14,
      durationMax: 21
    },
    {
      id: "corner",
      title: "Угловая Г-образная",
      hint: "Максимум рабочей зоны, угловой модуль с плавным доступом",
      minLen: 2.6,
      maxLen: 6.4,
      stepLen: 0.2,
      defaultLen: 3.8,
      lengthLabel: "Сумма двух стен",
      unitLabel: "м.п.",
      baseMin: 56000,
      baseMax: 79000,
      perMeterMin: 17000,
      perMeterMax: 25000,
      mult: 1.25,
      durationMin: 18,
      durationMax: 25
    },
    {
      id: "u_shaped",
      title: "П-образная до потолка",
      hint: "Третий антресольный ярус и колонны-пеналы под технику",
      minLen: 3.6,
      maxLen: 7.5,
      stepLen: 0.2,
      defaultLen: 4.8,
      lengthLabel: "Общая длина по трём стенам",
      unitLabel: "м.п.",
      baseMin: 78000,
      baseMax: 112000,
      perMeterMin: 18500,
      perMeterMax: 27000,
      mult: 1.5,
      durationMin: 21,
      durationMax: 30
    },
    {
      id: "wardrobe",
      title: "Шкаф-купе или прихожая",
      hint: "Встройка в нишу или во всю стену без щелей и зазоров",
      minLen: 1.4,
      maxLen: 4.5,
      stepLen: 0.2,
      defaultLen: 2.4,
      lengthLabel: "Ширина секции шкафа",
      unitLabel: "м",
      baseMin: 30000,
      baseMax: 46000,
      perMeterMin: 13500,
      perMeterMax: 20500,
      mult: 0.85,
      durationMin: 10,
      durationMax: 16
    }
  ],

  facades: [
    {
      id: "ldsp_egger",
      title: "ЛДСП Egger",
      tag: "В базе",
      subtitle: "Износостойкая плита 18 мм с влагостойкой кромкой ПУР",
      minPrice: 0,
      maxPrice: 0,
      minDuration: 0,
      maxDuration: 0,
      help: "Австрийская древесная плита с полиуретановой склейкой кромки: швы не разбухают от пара около чайника и посудомойки."
    },
    {
      id: "mdf_agt",
      title: "МДФ AGT Soft-Touch",
      tag: "+3–5 дн.",
      subtitle: "Матовая бархатистая поверхность без следов от пальцев",
      minPrice: 18000,
      maxPrice: 28000,
      minDuration: 3,
      maxDuration: 5,
      help: "Полотна МДФ с матовым полимерным покрытием: глубокий спокойный цвет, не бликует на солнце, легко протирается мягкой салфеткой."
    },
    {
      id: "enamel_veneer",
      title: "Эмаль или Шпон",
      tag: "+5–8 дн.",
      subtitle: "Бесшовная окраска по RAL/NCS или текстура натурального дуба",
      minPrice: 36000,
      maxPrice: 54000,
      minDuration: 5,
      maxDuration: 8,
      help: "Многослойная эмаль с изоляцией торцов без стыковочных кромок либо шпон натурального дерева под матовым лаком."
    }
  ],

  tones: [
    { id: "cashmere", name: "Кашемир", hex: "#DDD5CA", woodGrain: false },
    { id: "sage", name: "Шалфей", hex: "#7E8C77", woodGrain: false },
    { id: "oak", name: "Дуб светлый", hex: "#BA9163", woodGrain: true },
    { id: "anthracite", name: "Тёплый графит", hex: "#3F3D39", woodGrain: false }
  ],

  options: [
    {
      id: "hardware_soft",
      title: "Фурнитура с доводчиками (Blum / Boyard)",
      subtitle: "Плавное бесшумное закрывание ящиков и распашных дверец",
      minPrice: 9500,
      maxPrice: 16500,
      scaleByLayout: true,
      defaultSelected: true,
      help: "Регулируемые петли и направляющие полного выдвижения с расчётной нагрузкой до 35 кг на ящик."
    },
    {
      id: "countertop_pro",
      title: "Столешница 38 мм + еврозапил",
      subtitle: "Влагостойкий пластик HPL со стыком без металлических планок",
      minPrice: 11000,
      maxPrice: 19000,
      scaleByLayout: true,
      forLayouts: ["straight", "corner", "u_shaped"],
      defaultSelected: false,
      help: "Точный фрезерованный стык угла на влагостойком клее: крошки и вода не забиваются в зазор."
    },
    {
      id: "wardrobe_mirror",
      title: "Зеркальные фасады и выдвижные корзины",
      subtitle: "Безопасная бронеплёнка с тыльной стороны и сетчатые модули",
      minPrice: 9000,
      maxPrice: 16000,
      scaleByLayout: true,
      forLayouts: ["wardrobe"],
      defaultSelected: true,
      help: "Позволяет зрительно расширить прихожую и удобно распределить сезонную одежду."
    },
    {
      id: "led_gola",
      title: "LED-подсветка и скрытый профиль Gola",
      subtitle: "Сенсорный тёплый свет рабочей зоны и фасады без ручек",
      minPrice: 8500,
      maxPrice: 15000,
      scaleByLayout: true,
      defaultSelected: false,
      help: "Интегрированный алюминиевый профиль зацепа и фрезерованный паз под профиль светодиодной ленты."
    },
    {
      id: "delivery_mount",
      title: "Доставка, подъём и сборка под ключ",
      subtitle: "Разгрузка, вырезы под мойку и варочную панель, выверка зазоров",
      minPrice: 12000,
      maxPrice: 19000,
      scaleByLayout: false,
      defaultSelected: true,
      help: "Бригада штатных сборщиков забирает упаковку после монтажа и оставляет чистую кухню."
    }
  ],

  measureSlots: ["10:00", "12:00", "14:00", "16:00", "18:00", "20:00"],

  portfolio: [
    {
      id: "case-straight",
      category: "straight",
      categoryLabel: "Прямая кухня",
      badge: "Демо-ориентир",
      title: "Линейный гарнитур без ручек",
      location: "Базовый макет под студию или евро-2",
      dims: "3,0 м.п.",
      material: "МДФ AGT Soft-Touch · дуб и кашемир",
      duration: "17–26 дней",
      priceLabel: "от 94 500 ₽",
      image: "assets/case-straight.jpg?v=5",
      imageAlt: "Дневная прямая кухня с верхними фасадами под дуб и матовым тауповым низом",
      preset: {
        layoutId: "straight",
        meters: 3.0,
        facadeId: "mdf_agt",
        toneId: "oak",
        options: ["hardware_soft", "delivery_mount"]
      }
    },
    {
      id: "case-corner",
      category: "corner",
      categoryLabel: "Угловая кухня",
      badge: "Демо-ориентир",
      title: "Угловая кухня до потолка с пеналом",
      location: "Базовый макет под кухню 11–14 м²",
      dims: "3,8 м.п.",
      material: "МДФ AGT Шалфей + столешница HPL 38 мм",
      duration: "21–30 дней",
      priceLabel: "от 144 000 ₽",
      image: "assets/case-corner.jpg?v=5",
      imageAlt: "Угловая матовая шалфейная кухня до потолка с берёзовым высоким шкафом-пеналом",
      preset: {
        layoutId: "corner",
        meters: 3.8,
        facadeId: "mdf_agt",
        toneId: "sage",
        options: ["hardware_soft", "countertop_pro", "led_gola", "delivery_mount"]
      }
    },
    {
      id: "case-u-shape",
      category: "u_shaped",
      categoryLabel: "П-образная и шкаф",
      badge: "Демо-ориентир",
      title: "Полуостров + встроенная прихожая",
      location: "Базовый макет комплексной меблировки",
      dims: "4,8 м.п.",
      material: "Эмаль или Шпон графит + столешница HPL 38 мм",
      duration: "26–38 дней",
      priceLabel: "от 201 500 ₽",
      image: "assets/case-u-shape.jpg?v=5",
      imageAlt: "П-образная кухня с графитовыми фасадами, полуостровом и встроенным шкафом в коридоре",
      preset: {
        layoutId: "u_shaped",
        meters: 4.8,
        facadeId: "enamel_veneer",
        toneId: "anthracite",
        options: ["hardware_soft", "countertop_pro", "led_gola", "delivery_mount"]
      }
    }
  ],

  materialsProof: [
    {
      title: "Плиты Egger и ПУР-кромка по всему корпусу",
      text: "Кромим торцы на полиуретановый клей: пар от посудомойки и чайника не раздувает стыки годами."
    },
    {
      title: "Доводчики Blum и проверенные системы Boyard",
      text: "Подбираем фурнитуру честно под ваш бюджет без навязанных позиций, с ресурсом на десятки тысяч циклов."
    },
    {
      title: "Чемодан с 300+ образцами у вас дома при дневном свете",
      text: "Прикладываем живые плашки фасадов, кромки и столешниц к вашим стенам и полу до подписания договора."
    },
    {
      title: "Лазерный замер до миллиметра",
      text: "Учитываем завал стен, розетки, газовые трубы и вентиляцию ещё на этапе 3D-чертежа до раскроя в цехе."
    }
  ],

  materialPins: [
    { proofIndex: 0, x: 25, y: 53, short: "Egger + ПУР" },
    { proofIndex: 1, x: 45, y: 73, short: "Blum / Boyard" },
    { proofIndex: 2, x: 46, y: 38, short: "300+ образцов" },
    { proofIndex: 3, x: 72, y: 47, short: "Столешница HPL" }
  ],

  stages: [
    { step: "01", title: "Онлайн-ориентир", text: "За 45 секунд собираете планировку и видите честную вилку сметы без ожидания звонка." },
    { step: "02", title: "Выезд с образцами", text: "Технолог приезжает с чемоданом декоров и снимает точные размеры стен лазером за 0 ₽." },
    { step: "03", title: "3D-проект и договор", text: "Согласовываем чертёж до миллиметра, фиксируем финальную цену и срок в договоре." },
    { step: "04", title: "Цех 14–25 дней", text: "Раскрой с ЧПУ-присадкой, кромкование ПУР и контрольная проверка узлов перед отправкой." },
    { step: "05", title: "Чистая сборка", text: "Доставляем, собираем, подключаем фурнитуру по зазорам и забираем всю упаковку с собой." }
  ],

  faqs: [
    {
      q: "Может ли вырасти цена после выезда замерщика?",
      a: "После согласования 3D-проекта и подписания договора стоимость фиксируется до рубля. Изменение цены возможно только если вы сами решите заменить материал фасадов или добавить секции."
    },
    {
      q: "Как устроена оплата — нужна ли полная предоплата?",
      a: "Работаем поэтапно напрямую по договору, без банковских кредитов и навязанных рассрочек: первая часть — после утверждения 3D-проекта перед раскроем, остаток — после доставки и сборки."
    },
    {
      q: "Что делать, если я ещё не знаю точных размеров стен?",
      a: "В калькуляторе выберите вкладку «Выезд на замер» или подставьте примерные значения ползунком: технолог бесплатно перемеряет кухню лазером."
    },
    {
      q: "Делаете ли только кухни или шкафы и прихожие тоже?",
      a: "Производим и кухни, и встроенные шкафы, гардеробные, тумбы в единой палитре материалов и кромки — чтобы интерьер квартиры выглядел цельным."
    }
  ]
};
