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

// The Islamic date comes from the browser. Iran follows the sighting of the moon, so it may be a day off.
const islamic = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" });
export function toIslamic(day) {
  const part = Object.fromEntries(islamic.formatToParts(day * DAY).map((p) => [p.type, parseInt(p.value, 10)]));
  return { y: part.year, m: part.month, d: part.day };
}

/** Today where the reader is. */
export const today = (now = new Date()) => fromGregorian({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() });
/** 0 = Saturday, the first day of the Persian week … 6 = Friday. */
export const weekday = (day) => (((day + 5) % 7) + 7) % 7;

export const isValid = (kind, { y, m, d }) => {
  if (![y, m, d].every(Number.isInteger) || m < 1 || m > 12 || d < 1) return false;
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

/** Month, day, whether it is a public holiday in Iran, the name, and the page of the Shahnameh app that tells of it. */
export const SOLAR = [
  [1, 1, 1, "نوروز؛ در شاهنامه جمشید آن را بنیاد می‌نهد", "#/read/19"],
  [1, 2, 1, "تعطیلات نوروز"], [1, 3, 1, "تعطیلات نوروز"], [1, 4, 1, "تعطیلات نوروز"],
  [1, 12, 1, "روز جمهوری اسلامی"],
  [1, 13, 1, "سیزده‌به‌در، روز طبیعت"],
  [2, 1, 0, "روز بزرگداشت سعدی"],
  [2, 25, 0, "روز بزرگداشت فردوسی", "#/story/ferdowsi-son"],
  [2, 28, 0, "روز بزرگداشت خیام"],
  [3, 14, 1, "درگذشت روح‌الله خمینی"], [3, 15, 1, "قیام ۱۵ خرداد"],
  [4, 13, 0, "جشن تیرگان"],
  [5, 7, 0, "جشن امردادگان"],
  [6, 4, 0, "جشن شهریورگان"],
  [7, 8, 0, "روز بزرگداشت مولوی"],
  [7, 16, 0, "جشن مهرگان؛ در شاهنامه فریدون آن را بنیاد می‌نهد", "#/read/29"],
  [7, 20, 0, "روز بزرگداشت حافظ"],
  [8, 10, 0, "جشن آبانگان"],
  [9, 9, 0, "جشن آذرگان"],
  [9, 30, 0, "شب یلدا"],
  [11, 2, 0, "جشن بهمنگان"],
  [11, 10, 0, "جشن سده؛ در شاهنامه هوشنگ آن را بنیاد می‌نهد", "#/read/15"],
  [11, 22, 1, "پیروزی انقلاب ۱۳۵۷"],
  [12, 5, 0, "جشن سپندارمذگان"],
  [12, 25, 0, "پایان سرودن شاهنامه، ارد روز از اسفند", "#/read/679"],
  [12, 29, 1, "ملی شدن صنعت نفت"],
];
export const LUNAR = [
  [1, 9, "تاسوعا"], [1, 10, "عاشورا"], [2, 20, "اربعین"],
  [2, 28, "رحلت پیامبر و شهادت امام حسن"], [2, "last", "شهادت امام رضا"],
  [3, 8, "شهادت امام حسن عسکری"], [3, 17, "میلاد پیامبر و امام صادق"],
  [6, 3, "شهادت حضرت فاطمه"], [7, 13, "ولادت امام علی"], [7, 27, "مبعث"],
  [8, 15, "ولادت امام مهدی"], [9, 21, "شهادت امام علی"],
  [10, 1, "عید فطر"], [10, 2, "تعطیل عید فطر"], [10, 25, "شهادت امام صادق"],
  [12, 10, "عید قربان"], [12, 18, "عید غدیر"],
];

/** The holidays and festivals of one day: [{ name, off, href }]. */
export function eventsOn(day) {
  const p = toPersian(day);
  const events = SOLAR.filter(([m, d]) => m === p.m && d === p.d).map(([, , off, name, href]) => ({ name, off: Boolean(off), href }));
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
