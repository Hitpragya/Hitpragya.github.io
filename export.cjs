const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const page = await b.newPage({
      viewport: { width: 1364, height: 792 },
      reducedMotion: "reduce",
    });
    const root = "http://127.0.0.1:4179/";
    await page.goto(root);
    await page.evaluate(() => document.fonts.ready);
    await page
      .locator(".hero")
      .screenshot({ path: "assets/share-colour.jpg", quality: 92 });

    for (const slug of ["resume", "cv"]) {
      await page.goto(root + slug + "/");
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() =>
        document
          .querySelectorAll('a[href^="/"]')
          .forEach(
            (a) =>
              (a.href = "https://hitpragya.github.io" + a.getAttribute("href")),
          ),
      );
      await page.pdf({
        path: "assets/Hitpragya-Rastogi-" + slug + ".pdf",
        format: "A4",
        margin: { top: "12mm", bottom: "12mm", left: "12mm", right: "12mm" },
      });
    }
  } finally {
    await b.close();
  }
})();
