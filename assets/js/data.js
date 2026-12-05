/* ============ 內容區：中英文文字、照片、插圖，全部改這個檔案 ============ */

const SITE_TITLE = "Somewhere in Berlin";

/* 網站上的固定文字（選單、標題、介紹）。zh 是中文，en 是英文 */
const TEXT = {
  home: { zh: "首頁", en: "Home" },
  about: { zh: "關於我", en: "About" },
  berlin: { zh: "柏林", en: "Berlin" },
  berlinFood: { zh: "柏林好食", en: "Berlin Eats" },
  berlinSpots: { zh: "景點", en: "Places to Visit" },
  exchange: { zh: "交換筆記", en: "Exchange Notes" },
  exchangePending: { zh: "交換筆記整理中。", en: "Exchange notes coming soon." },
  berlinNotes: { zh: "隨手記", en: "Everyday Notes" },
  foodPrev: { zh: "← 上一張", en: "← Previous" },
  foodNext: { zh: "下一張 →", en: "Next →" },
  foodClose: { zh: "關閉", en: "Close" },
  berlinPending: { zh: "照片與故事整理中。", en: "Photos and stories coming soon." },
  photo: { zh: "攝影", en: "Photos" },
  trip: { zh: "旅行", en: "Trips" },
  art: { zh: "插圖", en: "Drawings" },
  heroSub: {
    zh: "這個人的歐洲生活：因為有太多東西，在柏林和歐洲各地遇見的東西記下來。",
    en: "Notes from an exchange year — photos, trips and drawings from Berlin and around Europe.",
  },
  goPhoto: { zh: "看攝影 →", en: "Photos →" },
  goTrip: { zh: "看旅行 →", en: "Trips →" },
  goArt: { zh: "看插圖 →", en: "Drawings →" },
  aboutBody: {
    zh: "嗨，2025–2026 在柏林交換。這裡收集我的照片、旅行紀錄與插圖。",
    en: "Hi, on exchange in Berlin (2025–2026). This is where I keep my photos, travel notes and drawings.",
  },
  flipHint: { zh: "點我！！！！", en: "Click me!!!!" },
  /* 翻牌背面的長段落介紹：把你的文字貼在引號裡，想分段就空一行 */
  intro: {
    zh: "這是柏林＿大概是柏林的佔據了很多生活樣貌的一個片段\n\n我給這座城市一個亂七八糟的形狀\n煙、啤酒、夜店好像是這座城市的形象\n\nBerlin is a dirty and sexy city.\n\n但是在這巨大的城市中生活，我很喜歡！",
    en: "This is Berlin — perhaps a glimpse of the city that filled so much of my everyday life.\n\nI give this city a messy shape.\nSmoke, beer and nightclubs seem to define its image.\n\nBerlin is a dirty and sexy city.\n\nBut I love living in this enormous city!",
  },
};

/* 首頁翻牌正面的明信片照片（之後換成你的明信片）。留空就顯示一張範例明信片 */
const POSTCARD_IMG = "images/decor/postcard.jpg"; // 例如 "images/decor/postcard.jpg"

/* 跟著滑鼠的插圖（建議縮成 64～128px 寬的透明背景 PNG），留空就是黃色小花 */
const CURSOR_IMG = "images/decor/draw-1.png";

/* 首頁會飄浮的插圖，最多 4 張，留空就是預設的星星和圓圈 */
const FLOAT_IMGS = [];

/* 三個分類的作品。
   zh / en：卡片下方的標題；tag：標題右邊的小字（日期、地點都可以）
   head：滑過去跳出來的粗體小標（可留空）；desc：介紹文字
   src：圖片路徑，例如 "images/photo/berlin-1.jpg"，留空會顯示彩色佔位圖
   href：旅行卡片要連去的遊記頁面（可留空）。照片請先把 HEIC 轉成 JPG。 */
const ITEMS = {
  berlinFood: [
    {
      "zh": "咖哩香腸薯條",
      "en": "Currywurst and fries",
      "src": "images/berlin/food/berlinfood-1.jpeg",
      "desc": {
        "zh": "切片的咖哩香腸淋上醬汁，搭配加了美乃滋的薯條。",
        "en": "Sliced currywurst with sauce and a side of fries with mayo.",
      },
    },
    {
      "zh": "Döner",
      "en": "Döner",
      "src": "images/berlin/food/berlinfood-2.jpeg",
      "place": "Rüyam Gemüse Kebab",
      "desc": {
        "zh": "柏林的土耳其烤肉很好吃!",
        "en": "The Turkish kebab in Berlin is so good!",
      },
    },
    {
      "zh": "炸物飯碗和拌麵",
      "en": "Rice bowl with fried bites and noodles",
      "src": "images/berlin/food/berlinfood-3.jpeg",
      "desc": {
        "zh": "一碗是炸物配蔬菜和蛋，另一碗是拌麵，旁邊還有幾樣小菜。",
        "en": "A rice bowl with fried bites, vegetables and egg, plus noodles and a few sides.",
      },
    },
    {
      "zh": "咖哩烏龍麵配炸排",
      "en": "Curry udon with a fried cutlet",
      "src": "images/berlin/food/berlinfood-4.jpeg",
      "desc": {
        "zh": "粗粗的烏龍麵裹著咖哩醬，旁邊是一份切好的炸排。",
        "en": "Thick udon noodles coated in curry sauce, with a sliced fried cutlet on the side.",
      },
    },
    {
      "zh": "鬆餅",
      "en": "Pancakes",
      "src": "images/berlin/food/berlinfood-5.jpeg",
      "desc": {
        "zh": "鬆餅一層一層疊起來，盤底是滿滿的糖漿。",
        "en": "A stack of pancakes sitting in a pool of syrup.",
      },
    },
    {
      "zh": "甜甜圈配咖啡",
      "en": "Doughnut and coffee",
      "src": "images/berlin/food/berlinfood-6.jpeg",
      "desc": {
        "zh": "一顆圓圓的糖霜甜甜圈，配一杯有奶泡的咖啡。",
        "en": "A round glazed doughnut with a cup of foamy coffee.",
      },
    },
    {
      "zh": "開心果酥點",
      "en": "Pistachio pastry",
      "src": "images/berlin/food/berlinfood-7.jpeg",
      "desc": {
        "zh": "酥皮捲成一圈一圈，側邊還看得到整顆開心果。",
        "en": "A spiral of flaky pastry with whole pistachios tucked into the side.",
      },
    },
  ],
  berlinSpots: [],
  berlinNotes: [],
  berlinFestivals: [],
  berlinCorners: [],
  berlinFriends: [],
  exchange: [],
  photo: [
    {
      zh: "柏林電視塔",
      en: "Berlin TV Tower",
      tag: "Berlin",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張照片的故事。",
        en: "A sentence or two about this photo.",
      },
    },
    {
      zh: "街角咖啡",
      en: "Corner café",
      tag: "Berlin",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張照片的故事。",
        en: "A sentence or two about this photo.",
      },
    },
    {
      zh: "河岸日落",
      en: "Sunset by the Spree",
      tag: "Berlin",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張照片的故事。",
        en: "A sentence or two about this photo.",
      },
    },
    {
      zh: "地鐵站",
      en: "U-Bahn station",
      tag: "Berlin",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張照片的故事。",
        en: "A sentence or two about this photo.",
      },
    },
    {
      zh: "秋天的公園",
      en: "Autumn park",
      tag: "Berlin",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張照片的故事。",
        en: "A sentence or two about this photo.",
      },
    },
    {
      zh: "夜晚的街",
      en: "Night street",
      tag: "Berlin",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張照片的故事。",
        en: "A sentence or two about this photo.",
      },
    },
  ],
  trip: [
    {
      zh: "布拉格",
      en: "Prague",
      tag: "2025.10",
      src: "images/trip/prague-cover",
      href: "trips/prague.html",
      head: { zh: "捷克 · 三天兩夜", en: "Czechia · 3 days" },
      desc: {
        zh: "查理大橋、天文鐘、卡夫卡博物館，還有一家超級漂亮的木偶店。",
        en: "Charles Bridge, the astronomical clock, the Kafka Museum, and a gorgeous puppet shop.",
      },
    },
    {
      zh: "伯明罕",
      en: "Birmingham",
      tag: "",
      src: "",
      href: "",
      desc: {
        zh: "在這裡寫一兩句這趟旅行的故事。",
        en: "A sentence or two about this trip.",
      },
    },
    {
      zh: "倫敦",
      en: "London",
      tag: "",
      src: "",
      href: "",
      desc: {
        zh: "在這裡寫一兩句這趟旅行的故事。",
        en: "A sentence or two about this trip.",
      },
    },
    {
      zh: "柏林週末",
      en: "Berlin weekends",
      tag: "",
      src: "",
      href: "",
      desc: {
        zh: "在這裡寫一兩句這趟旅行的故事。",
        en: "A sentence or two about this trip.",
      },
    },
  ],
  art: [
    {
      zh: "我的小房間",
      en: "My little room",
      tag: "",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張插圖的故事。",
        en: "A sentence or two about this drawing.",
      },
    },
    {
      zh: "麵包與咖啡",
      en: "Bread & coffee",
      tag: "",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張插圖的故事。",
        en: "A sentence or two about this drawing.",
      },
    },
    {
      zh: "電車",
      en: "Tram",
      tag: "",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張插圖的故事。",
        en: "A sentence or two about this drawing.",
      },
    },
    {
      zh: "貓咪",
      en: "A cat",
      tag: "",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張插圖的故事。",
        en: "A sentence or two about this drawing.",
      },
    },
    {
      zh: "行李箱",
      en: "Suitcase",
      tag: "",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張插圖的故事。",
        en: "A sentence or two about this drawing.",
      },
    },
    {
      zh: "柏林熊",
      en: "Berlin bear",
      tag: "",
      src: "",
      desc: {
        zh: "在這裡寫一兩句這張插圖的故事。",
        en: "A sentence or two about this drawing.",
      },
    },
  ],
};
