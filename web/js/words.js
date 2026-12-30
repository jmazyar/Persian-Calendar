// words.js — every word of the interface, in Persian. The names of months, days and festivals are in calendar.js.
export default {
  name: "گاه‌شمار ایرانی", homeTitle: "گاه‌شمار ایرانی: تاریخ امروز، تعطیلات و جشن‌ها", skip: "رفتن به متن",
  month: "ماه", year: "سال", day: "روز",
  prevMonth: "ماه پیش", nextMonth: "ماه پس", today: "امروز", prevYear: "سال پیش", nextYear: "سال پس", wholeYear: (y) => `سال ${y}`,
  seasons: ["بهار", "تابستان", "پاییز", "زمستان"], begins: (date) => `از ${date}`,
  yearKey: "سرخ: جمعه‌ها و تعطیلات رسمی ایران. خط‌دار: مناسبت‌ها و جشن‌ها. برای دیدن روزها، ماهی را برگزینید.",
  holiday: "تعطیل", readIt: "خواندن در شاهنامه",
  gregorian: "میلادی", islamic: "هجری قمری", persian: "هجری خورشیدی", dayName: "نام کهن روز", thisMonth: "مناسبت‌های این ماه", noEvents: "مناسبتی نیست.",
  convert: "تبدیل تاریخ", from: "گاه‌شمار تاریخ", convertGo: "تبدیل", badDate: "چنین تاریخی نیست. روز، ماه و سال را بررسی کنید.",
  alsoShow: "نمایش تاریخ", smallNumbers: "عددهای کوچک: روز میلادی و سپس روز هجری قمری.",
  moonNote: "روزهای سرخ در ایران تعطیل رسمی است. مناسبت‌های مذهبی به رؤیت ماه بستگی دارد و شاید یک روز پس و پیش شود.",
  swipe: "برای ورق زدن، انگشت را به چپ یا راست بکشید.",
  missing: "در این نشانی چیزی نیست.", toToday: "رفتن به امروز",
  offTitle: "همیشه همراه شما", offText: "یک بار نصب کنید؛ گاه‌شمار و همهٔ نگاره‌ها بدون اینترنت باز می‌شوند.", install: "نصب برنامه",
  helpTitle: "نصب برنامه", close: "بستن",
  help: ["اندروید (کروم): منوی ⋮ را باز کنید و «Install app» یا «Add to Home screen» را بزنید.", "آیفون و آیپد (سافاری): دکمهٔ Share و سپس «Add to Home Screen» را بزنید.", "ویندوز، مک و لینوکس (کروم یا اج): نشان نصب را در نوار نشانی بزنید."],
  by: "ساختهٔ جواد مازیار", shahnameh: "شاهنامهٔ فردوسی", sponsor: "حمایت",
};
