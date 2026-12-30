# <img src="web/icons/icon-192.png" width="36" height="36" alt="" align="top"> Persian Calendar

**English** | [فارسی](README.fa.md)

The Persian (Solar Hijri) calendar with the public holidays of Iran, old festivals such as Nowruz, Mehregan and Yalda, and a painting in the style of old miniatures for every month. The app is in Persian. It runs in the browser on phones, tablets and computers, can be installed like an app, and works offline. It is created by Javad Mazyar and comes from his [Shahnameh app](https://github.com/jmazyar/Shahnameh).

[![Built with JavaScript](https://img.shields.io/badge/built%20with-JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Installable web app](https://img.shields.io/badge/installable-PWA-5A0FC8?logo=pwa&logoColor=white)](https://web.dev/explore/progressive-web-apps)
[![Visitors](https://hits.sh/github.com/jmazyar/Persian-Calendar.svg?label=visitors&color=1a3277)](https://hits.sh/github.com/jmazyar/Persian-Calendar/)

<p align="center">
  <a href="https://jmazyar.github.io/Persian-Calendar/"><img alt="Open in your browser" height="52" src="https://img.shields.io/badge/Open%20in%20your%20browser-1A3277?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
  <a href="https://jmazyar.github.io/Persian-Calendar/#/install"><img alt="Install the app" height="52" src="https://img.shields.io/badge/Install%20the%20app-7C1F2C?style=for-the-badge&logo=pwa&logoColor=white"></a>
</p>

<p align="center">
  <img src="assets/screenshots/month.webp" height="360" alt="The month of Mehr with its painting of a feast under a pomegranate tree, and the festival of Mehregan">
  <img src="assets/screenshots/phone.webp" height="360" alt="Farvardin, the first month of the year, on a phone">
</p>

## Contents

- [Install](#install)
- [Using the calendar](#using-the-calendar)
- [Sources](#sources)
- [License](#license)

## Install

Open [jmazyar.github.io/Persian-Calendar](https://jmazyar.github.io/Persian-Calendar/). Nothing else is needed. To keep it like an app, with its own icon and offline use, [open the install page](https://jmazyar.github.io/Persian-Calendar/#/install) and tap **نصب برنامه** (Install the app). If your browser does not show that button:

- **Android (Chrome):** menu **⋮ → Install app** or **Add to Home screen**.
- **iPhone and iPad (Safari):** **Share → Add to Home Screen**.
- **Windows, macOS, Linux (Chrome or Edge):** the install icon in the address bar.

The name under the icon follows the language of your phone: گاه‌شمار ایرانی in Persian, Тақвими эронӣ in Tajik, Персидский календарь in Russian, 波斯历 in Chinese, and Persian Calendar in all other languages. The calendar itself is always in Persian.

After the first visit the app also opens without internet, with all its paintings (about 6 MB).

## Using the calendar

- The app opens on **today**. Choose any day to see its full date, its holidays and its old Persian name.
- **Swipe** right for the next month and left for the one before, as in a Persian book. On a keyboard, use the arrow keys.
- Two buttons add the Gregorian (**میلادی**) and the Islamic lunar (**هجری قمری**) dates. The app remembers your choice.
- **Red** days are Fridays and public holidays in Iran. **Underlined** days have a holiday or a festival. The festivals that Ferdowsi tells of link to their place in the [Shahnameh](https://jmazyar.github.io/Shahnameh/).
- **سال** (the year) shows all twelve months in their four seasons, each with its painting. Choose a month to open it.
- **تبدیل تاریخ** (convert a date) changes a Persian date into a Gregorian one, or the other way round.

The calendar covers the years 1178 to 1501 (1799 to 2123). Religious holidays follow the sighting of the moon, so the official date in Iran can be a day earlier or later.

## Sources

- **Dates:** worked out in the app with the 33-year leap rule, which its tests compare with the calendar built into JavaScript for every day from 1300 to 1500. The Islamic dates come from the browser (Umm al-Qura calendar).
- **Paintings:** the months and seasons were painted with AI for the Shahnameh app, in the manner of Persian miniatures.
- **Fonts:** Alegreya Sans, Noto Nastaliq Urdu and Vazirmatn, under the [SIL Open Font License](web/fonts/OFL.txt).

Found a mistake? Please [open an issue](https://github.com/jmazyar/Persian-Calendar/issues). To work on the app, see [assets/README.md](assets/README.md).

## License

The app and the paintings are under the [MIT License](LICENSE). The fonts have their own license, named above.
