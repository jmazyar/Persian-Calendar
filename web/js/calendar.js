// calendar.js — the Persian (Solar Hijri) calendar: dates, holidays and old festivals. No page code here.
//
// A date is { y, m, d } with m from 1. Between calendars, days are counted as whole days since 1970-01-01 (UTC).

const DAY = 86400000;
/** The years the 33-year leap rule below is exact for (1502 is the first after them that differs). */
export const FIRST_YEAR = 1178, LAST_YEAR = 1501;

export const isLeap = (y) => (25 * y + 11) % 33 < 8;
export const monthLength = (y, m) => (m <= 6 ? 31 : m <= 11 || isLeap(y) ? 30 : 29);

// The day number of 1 Farvardin of every year, counted from 1 Farvardin 1403 = 20 March 2024.
const newYear = new Map([[1403, Date.UTC(2024, 2, 20) / DAY]]);
for (let y = 1403; y <= LAST_YEAR; y++) newYear.set(y + 1, newYear.get(y) + (isLeap(y) ? 366 : 365));
for (let y = 1402; y >= FIRST_YEAR; y--) newYear.set(y, newYear.get(y + 1) - (isLeap(y) ? 366 : 365));

export const fromPersian = ({ y, m, d }) => newYear.get(y) + (m <= 6 ? (m - 1) * 31 : 186 + (m - 7) * 30) + d - 1;
export function toPersian(day) {
  let y = new Date(day * DAY).getUTCFullYear() - 621;
  if (!newYear.has(y) || day < newYear.get(y)) y--;
  if (!newYear.has(y) || y > LAST_YEAR) return null;
  const n = day - newYear.get(y);
  return n < 186 ? { y, m: Math.floor(n / 31) + 1, d: (n % 31) + 1 } : { y, m: Math.floor((n - 186) / 30) + 7, d: ((n - 186) % 30) + 1 };
}

export const fromGregorian = ({ y, m, d }) => Date.UTC(y, m - 1, d) / DAY;
export function toGregorian(day) {
  const date = new Date(day * DAY);
  return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
}

// Iran's Islamic months begin when the moon is sighted there, so no rule gives them. These are the months of its official
// calendar (University of Tehran) for the Islamic years 1346 to 1449: 1306 to early 1407 in the Persian calendar. The newest are
// foretold and can still change by a day. Three hexadecimal digits a year, one bit a month: 1 = 30 days, 0 = 29.
const MOON_YEAR = 1346, MOON = "6e4b6a5b52b6996d4adc57527a536a9ad54da95d49da55b2ad5556a5752b695b4ab6556b2ad54ec9754b6a56d2ad94dd25792da95" +
  "b52b693749764b725754b6a56d2aea4ed26d935d25d51ba95d4ab5536a9764aea5752ba95b52b5a56d26e536a9d54d56a574a7c47" +
  "d26e54da65672b6937497655aaab652ec97546ea36ca6d52dd25d52da55d4ab6937497a4bb25b52b665ad2ae94ed16e8aea96c";
const moons = [-15525]; // the first day of each month, and of the one after the last
for (const year of MOON.match(/.../g)) for (let bit = 11; bit >= 0; bit--) moons.push(moons.at(-1) + 29 + ((parseInt(year, 16) >> bit) & 1));

// In other years it comes from the browser, by the arithmetic rule that is nearest to Iran's calendar; it may be a day off.
const islamic = new Intl.DateTimeFormat("en-u-ca-islamic-civil-nu-latn", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" });
export function toIslamic(day) {
  if (day >= moons[0] && day < moons.at(-1)) {
    let n = Math.floor((day - moons[0]) / 30); // the month, or a little before it
    while (moons[n + 1] <= day) n++;
    return { y: MOON_YEAR + Math.floor(n / 12), m: (n % 12) + 1, d: day - moons[n] + 1 };
  }
  const part = Object.fromEntries(islamic.formatToParts(day * DAY).map((p) => [p.type, parseInt(p.value, 10)]));
  return { y: part.year, m: part.month, d: part.day };
}

/** The day of an Islamic date, or null when there is no such day. */
export function fromIslamic({ y, m, d }) {
  const n = (y - MOON_YEAR) * 12 + m - 1;
  const guess = n >= 0 && n < moons.length - 1 ? moons[n] + d - 1
    : Math.floor((11 * y + 3) / 30) + 354 * y + 30 * m - Math.floor((m - 1) / 2) + d - 492533; // the arithmetic rule
  const found = toIslamic(guess);
  return found.y === y && found.m === m && found.d === d ? guess : null;
}

/** Today where the reader is. */
export const today = (now = new Date()) => fromGregorian({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() });
/** 0 = Saturday, the first day of the Persian week … 6 = Friday. */
export const weekday = (day) => (((day + 5) % 7) + 7) % 7;

export const isValid = (kind, { y, m, d }) => {
  if (![y, m, d].every(Number.isInteger) || m < 1 || m > 12 || d < 1) return false;
  if (kind === "islamic") { const day = d <= 30 && y > 0 ? fromIslamic({ y, m, d }) : null; return day !== null && toPersian(day) !== null; }
  if (kind === "persian") return y >= FIRST_YEAR && y <= LAST_YEAR && d <= monthLength(y, m);
  return y >= FIRST_YEAR + 622 && y <= LAST_YEAR + 621 && d <= new Date(Date.UTC(y, m, 0)).getUTCDate();
};

export const NAMES = {
  persian: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"],
  gregorian: ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"],
  islamic: ["محرم", "صفر", "ربیع‌الاول", "ربیع‌الثانی", "جمادی‌الاول", "جمادی‌الثانی", "رجب", "شعبان", "رمضان", "شوال", "ذی‌القعده", "ذی‌الحجه"],
  week: ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"],
  // In the old calendar each of the 30 days of a month had a name. Ferdowsi dates the end of his book by one: the day of Ard.
  day: ["هرمزد", "بهمن", "اردیبهشت", "شهریور", "سپندارمذ", "خرداد", "امرداد", "دی‌به‌آذر", "آذر", "آبان", "خور", "ماه", "تیر", "گوش", "دی‌به‌مهر", "مهر", "سروش", "رشن", "فروردین", "بهرام", "رام", "باد", "دی‌به‌دین", "دین", "ارد", "اشتاد", "آسمان", "زامیاد", "مانتره‌سپند", "انارام"],
};

/** Month, day, whether it is a public holiday in Iran, and the name. */
export const SOLAR = [
  [1, 1, 1, "نوروز؛ در شاهنامه جمشید آن را بنیاد می‌نهد"],
  [1, 2, 1, "تعطیلات نوروز"], [1, 3, 1, "تعطیلات نوروز"], [1, 4, 1, "تعطیلات نوروز"],
  [1, 12, 1, "روز جمهوری اسلامی"],
  [1, 13, 1, "سیزده‌به‌در، روز طبیعت"],
  [1, 19, 0, "جشن فروردینگان، یاد درگذشتگان"],
  [1, 25, 0, "روز بزرگداشت عطار"],
  [2, 1, 0, "روز بزرگداشت سعدی"],
  [2, 3, 0, "جشن اردیبهشتگان"],
  [2, 25, 0, "روز بزرگداشت فردوسی"],
  [2, 28, 0, "روز بزرگداشت خیام"],
  [3, 6, 0, "جشن خردادگان"],
  [3, 14, 1, "درگذشت روح‌الله خمینی"], [3, 15, 1, "قیام ۱۵ خرداد"],
  [4, 13, 0, "جشن تیرگان"],
  [5, 7, 0, "جشن امردادگان"],
  [6, 1, 0, "روز بزرگداشت ابن سینا"],
  [6, 4, 0, "جشن شهریورگان"],
  [6, 27, 0, "روز شعر و ادب فارسی"],
  [7, 8, 0, "روز بزرگداشت مولوی"],
  [7, 16, 0, "جشن مهرگان؛ در شاهنامه فریدون آن را بنیاد می‌نهد"],
  [7, 20, 0, "روز بزرگداشت حافظ"],
  [8, 10, 0, "جشن آبانگان"],
  [9, 9, 0, "جشن آذرگان"],
  [9, 30, 0, "شب یلدا"],
  [10, 1, 0, "جشن خرم‌روز، آغاز زمستان"],
  [10, 4, 0, "روز بزرگداشت رودکی"],
  [11, 2, 0, "جشن بهمنگان"],
  [11, 10, 0, "جشن سده؛ در شاهنامه هوشنگ آن را بنیاد می‌نهد"],
  [11, 22, 1, "پیروزی انقلاب ۱۳۵۷"],
  [12, 5, 0, "جشن سپندارمذگان"],
  [12, 21, 0, "روز بزرگداشت نظامی"],
  [12, 25, 0, "پایان سرودن شاهنامه، ارد روز از اسفند"],
  [12, 25, 0, "روز بزرگداشت پروین اعتصامی"],
  [12, 29, 1, "ملی شدن صنعت نفت"],
  [12, 30, 1, "آخرین روز سال کبیسه"],
];
/** The first year of the days that remember something of modern times. */
const SINCE = { "1-12": 1358, "3-14": 1368, "3-15": 1342, "11-22": 1357, "12-29": 1329 };
export const LUNAR = [
  [1, 9, "تاسوعا"], [1, 10, "عاشورا"], [2, 20, "اربعین"],
  [2, 28, "رحلت پیامبر و شهادت امام حسن"], [2, "last", "شهادت امام رضا"],
  [3, 8, "شهادت امام حسن عسکری"], [3, 17, "میلاد پیامبر و امام صادق"],
  [6, 3, "شهادت حضرت فاطمه"], [7, 13, "ولادت امام علی"], [7, 27, "مبعث"],
  [8, 15, "ولادت امام مهدی"], [9, 21, "شهادت امام علی"],
  [10, 1, "عید فطر"], [10, 2, "تعطیل عید فطر"], [10, 25, "شهادت امام صادق"],
  [12, 10, "عید قربان"], [12, 18, "عید غدیر"],
];

/** The holidays and festivals of one day: [{ name, off }]. */
export function eventsOn(day) {
  const p = toPersian(day);
  const events = SOLAR.filter(([m, d]) => m === p.m && d === p.d && p.y >= (SINCE[`${m}-${d}`] ?? 0)).map(([, , off, name]) => ({ name, off: Boolean(off) }));
  // Chaharshanbe Suri: the Tuesday evening before the last Wednesday of the year.
  const left = monthLength(p.y, p.m) - p.d;
  if (p.m === 12 && weekday(day) === 3 && left >= 1 && left <= 7) events.push({ name: "چهارشنبه‌سوری", off: false });
  const i = toIslamic(day);
  const last = toIslamic(day + 1).m !== i.m;
  for (const [m, d, name] of LUNAR) if (m === i.m && (d === i.d || (d === "last" && last))) events.push({ name, off: true });
  return events;
}

/** The days of a Persian month, with the empty places before its first day. */
export function month(y, m) {
  const first = fromPersian({ y, m, d: 1 });
  return { before: weekday(first), days: Array.from({ length: monthLength(y, m) }, (_, i) => first + i) };
}
