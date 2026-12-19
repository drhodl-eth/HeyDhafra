export const catalog = [
  {
    id: "ghanayem",
    phone: "971507920666",
    map: "23.1323996,53.8031078",
    products: [
      ["barhi", "Freeze-dried Barhi dates, 25 g", "تمر برحي مجفف بالتجميد، ٢٥ غ"],
      ["brown", "Freeze-dried Turkey Brown figs, 25 g", "تين تركي براون مجفف بالتجميد، ٢٥ غ"],
      ["jasm", "Freeze-dried Jasm Green figs, 25 g", "تين جاسم الأخضر مجفف بالتجميد، ٢٥ غ"],
    ],
    listings: {
      barhi: "https://ghanayem.ae/products/dates",
      brown: "https://ghanayem.ae/products/organic-freeze-dried-figs",
      jasm: "https://ghanayem.ae/products/organic-freeze-dried",
    },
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
    // The WhatsApp link on the seller’s site is separate from the shop phone.
    phone: "971545317473",
    map: "Liwa Dates Factory, Muzairah, Al Dhafra, UAE",
    products: [
      ["nuts", "Dates stuffed with nuts", "تمور محشوة بالمكسرات"],
      ["chocolate", "Chocolate-coated dates", "تمور مغطاة بالشوكولاتة"],
      ["leather", "Leather gift box of dates", "علبة هدايا جلدية من التمور"],
    ],
    listings: {
      nuts: "https://liwadates.com/product-category/dates/stuffed-dates/",
      chocolate: "https://liwadates.com/product-category/dates/coated-dates/",
      leather: "https://liwadates.com/product/leather-box/",
    },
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
    id: "adventures",
    name: "Liwa Adventures",
    ar: "ليوا أدفنتشرز",
    type: "Desert tours",
    typeAr: "جولات صحراوية",
    detail: "Liwa Adventure Tours & Safari offers desert safaris and dinner trips in Liwa Oasis. Ask the team about availability, pickup and prices.",
    detailAr: "تقدم ليوا أدفنتشرز رحلات سفاري ورحلات عشاء في واحة ليوا. اسأل الفريق عن المواعيد ونقطة الانطلاق والأسعار.",
    image: "dunes",
    phone: "971505611540",
    source: "https://liwaadventures.com/tour/best-liwa-desert-safari/",
  },
  {
    id: "moreeb",
    map: "Tel Moreeb, Liwa, Al Dhafra, UAE",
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

export function inquiry(item, ar, productId) {
  if (!item.phone) return null;
  const product = item.products?.find(([id]) => id === productId);
  if (item.products && !product) return null;
  const text = product
    ? ar ? `مرحباً، وجدتكم عبر HeyDhafra وأود طلب ${product[2]} مرة أخرى. هل هو متوفر وكم سعره؟`
         : `Hi, I found you on HeyDhafra. I’d like to order ${product[1]} again. Is it available and how much is it?`
    : ar ? "مرحباً، وجدتكم عبر HeyDhafra. هل يمكن معرفة مواعيد رحلات السفاري في ليوا وأسعارها ونقطة الانطلاق؟"
         : "Hi, I found you on HeyDhafra. Could you share availability, prices and pickup options for a desert safari in Liwa?";
  return "https://wa.me/" + item.phone + "?text=" + encodeURIComponent(text);
}
