const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const page = await b.newPage({
      viewport: { width: 1364, height: 792 },
      reducedMotion: "reduce",
    });
    const root = "http://127.0.0.1:4179/";
    if (!process.argv.includes("--pdf-only")) {
      await page.goto(root);
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({
        content:
          ".hero {padding: 28px 60px; min-height: 0; height:630px; width:1200px} .hero h1 {font-size:104px} .hero .intro p{font-size:17px} .visual{width:94%}",
      });
      await page.locator(".photo").evaluate((img) => img.decode());
      await page
        .locator(".hero")
        .screenshot({ path: "assets/share-portrait.jpg", quality: 92 });
    }
    if (process.argv.includes("--preview-only")) return;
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
        preferCSSPageSize: true,
        tagged: true,
      });
    }
  } finally {
    await b.close();
  }
})();
