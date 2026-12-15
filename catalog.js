export const catalog = [
  {
    id: "ghanayem",
    image: "figs",
    name: "Ghanayem Farm",
    ar: "مزرعة غنايم",
    type: "Organic farm",
    typeAr: "مزرعة عضوية",
    detail:
      "A family farm in Liwa growing organic figs and dates. It sells freeze-dried Barhi dates, Turkey Brown figs and Jasm Green figs in 25 g packs.",
    detailAr:
      "مزرعة عائلية في ليوا للتين والتمور العضوية. تبيع تمر البرحي وتين تركي براون وتين جاسم الأخضر المجفف بالتجميد في عبوات ٢٥ غراماً.",
    source: "https://ghanayem.ae/",
    contact: "https://ghanayem.ae/pages/contact",
    about: "https://ghanayem.ae/pages/about-us",
  },
  {
    id: "liwa",
    image: "dates",
    name: "Liwa Dates Factory",
    ar: "مصنع ليوا للتمور",
    type: "Dates & gifts",
    typeAr: "تمور وهدايا",
    detail:
      "Muzairah producer offering custom gift boxes, leather boxes, chocolate-coated dates and dates filled with nuts.",
    detailAr:
      "مصنع في مزيرعة يقدم علب هدايا مخصصة وعلباً جلدية وتموراً مغطاة بالشوكولاتة ومحشوة بالمكسرات.",
    source: "https://liwadates.com/",
    contact: "https://liwadates.com/contact-us/",
    about: "https://liwadates.com/build-a-gift-box/",
  },
  {
    id: "moreeb",
    image: "dunes",
    name: "Tel Moreeb",
    ar: "تل مرعب",
    type: "Desert landmark",
    typeAr: "معلم صحراوي",
    detail:
      "A dune over 300 metres high near Liwa, in the Empty Quarter. See the official visitor guide for access details.",
    detailAr:
      "كثيب رملي يتجاوز ارتفاعه ٣٠٠ متر قرب ليوا في الربع الخالي. راجع دليل الزوار الرسمي لتفاصيل الوصول.",
    source:
      "https://visitabudhabi.ae/en/things-to-do/nature-and-wildlife/natural-wonders/tel-moreeb",
  },
  {
    id: "festival",
    image: "oasis",
    name: "Liwa International Festival",
    ar: "مهرجان ليوا الدولي",
    type: "Culture & events",
    typeAr: "ثقافة وفعاليات",
    detail:
      "A seasonal gathering in Liwa with motorsport and Emirati heritage. Check the event guide for current dates.",
    detailAr:
      "فعالية موسمية في ليوا تجمع رياضة المحركات والتراث الإماراتي. راجع دليل الفعالية لمعرفة المواعيد.",
    source:
      "https://visitabudhabi.ae/en/events/platinum-events/liwa-international-festival",
  },
];
export const entry = (id) => catalog.find((item) => item.id === id);
