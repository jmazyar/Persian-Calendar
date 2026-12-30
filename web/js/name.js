// name.js — the name under the icon of the installed app, in the language of the phone. The app itself is in Persian.
//
// A manifest has one name only, so there is one manifest for each language: manifest.fa.webmanifest and so on.
// manifest.webmanifest, in English, is for all other languages. iPhones take the name from the title below.
// This runs before the page is there, so that the browser sees only the right manifest.
{
  const names = { fa: "گاه‌شمار ایرانی", tg: "Тақвими эронӣ", ru: "Персидский календарь", zh: "波斯历" };
  const lang = navigator.language.toLowerCase().split("-")[0];
  if (Object.hasOwn(names, lang)) {
    document.querySelector('link[rel="manifest"]').setAttribute("href", `manifest.${lang}.webmanifest`);
    document.querySelector('meta[name="apple-mobile-web-app-title"]').content = names[lang];
  }
}
