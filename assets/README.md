# Working on the app

The app is in [`web/`](../web/): HTML, CSS and JavaScript modules, with no build step and no library. The fonts are included, so nothing is loaded from other sites. A service worker keeps all files for offline use.

**Everything runs on GitHub, started by hand.** Open the Actions tab, choose **Publish** and **Run workflow**. It runs all tests first and puts the app online only if they pass. With **Update the README screenshots** ticked, it also takes the two pictures again and commits them. At the end it deletes the earlier deployments from the list on GitHub. A push starts nothing. Before the first run, set **Settings → Pages → Source** to **GitHub Actions**.

To run it on your computer instead (needs Node.js 22 or newer), in this folder:

```sh
npm ci
npx playwright install chromium   # only for the tests and the screenshots
npm start                         # serves the app
npm test                          # all tests
npm run screenshots               # takes the two pictures of the README again
npm run live                      # compares the published site with web/ and opens it
```

| Folder | Holds |
| --- | --- |
| [`web/js/`](../web/js/) | The code: `calendar.js` has the dates, holidays and festivals, `views.js` the pages, `words.js` the words, `name.js` the name of the installed app |
| [`web/manifest.*.webmanifest`](../web/) | The name of the installed app, one file for each language of the phone |
| [`web/img/months/`](../web/img/months/) | The paintings of the months and seasons |
| [`assets/tests/`](tests/) | Tests, the script that takes the screenshots, and the one that checks the published site |
| [`assets/tools/fonts.py`](tools/fonts.py) | Makes the fonts small: only the letters that are needed |
| [`assets/tools/paintings.py`](tools/paintings.py) | Makes the picture files of the app from the paintings, with every frame in the same place |
| [`assets/tools/icons.mjs`](tools/icons.mjs) | Draws the icon of the app |
| [`assets/tools/buttons.mjs`](tools/buttons.mjs) | Draws the two buttons of the README, in [`assets/buttons/`](buttons/) |
