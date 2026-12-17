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
      // Render a dedicated share card without navigation, counters or page controls.
      await page.setViewportSize({width:1200, height:630});
      await page.evaluate(() => {
        const heading = document.querySelector(".hero h1").cloneNode(true);
        const portrait = document.querySelector(".photo").cloneNode(true);
        const card = document.createElement("div");
        card.className = "share";
        card.innerHTML = "<div><small>Software &amp; Robotics</small><p>Computer Science · AI &amp; ML at JUIT</p><small>hitpragya.github.io</small></div>";
        card.querySelector("p").before(heading);
        card.append(portrait);
        document.body.replaceChildren(card);
      });
      await page.addStyleTag({content: `
        .share {display:flex;align-items:center;justify-content:space-between;
          width:1200px;height:630px;padding:70px 94px;background:#0c0c0d}
        .share * {animation:none!important}
        .share small {color:var(--gold);font:19px Mono;letter-spacing:.12em}
        .share h1 {font:108px/1 Display;letter-spacing:-.04em;margin:48px 0 22px}
        .share h1 span {display:block}
        .share h1 span+span {font-style:italic;color:var(--gold)}
        .share p {font-size:25px;margin:0 0 48px}
        .share img {width:350px;height:438px;object-fit:cover;outline:1px solid var(--gold);outline-offset:10px}
      `});
      await page.evaluate(async () => {
        await document.fonts.ready;
        await document.querySelector(".share img").decode();
      });
      await page.screenshot({path:"assets/share-campus.jpg", quality:92});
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
