# Hitpragya Rastogi
[Portfolio](https://hitpragya.github.io/) · [Projects](https://hitpragya.github.io/projects/) · [Playground](https://hitpragya.github.io/playground/) · [Résumé](https://hitpragya.github.io/resume/)

![Portfolio preview](assets/share-portrait.jpg)

## Local setup
Use Node.js 24. Run `npm start` and open http://127.0.0.1:4179/. Run `npm run build` after edits to regenerate the static files, then refresh. Run `npm test` for the algorithm checks. The site build needs no package downloads.

## Structure
- `content.mjs` contains education, dated practice metrics, links, roles, clubs, credentials, skills, project narratives and images. Use a unique lowercase project ID and at least two images per project. Skill rows reference project IDs. The résumé and CV use the same records.
- `github.json` is a dated snapshot of public repository names, short descriptions, primary languages and latest push dates from the GitHub users/repos API. Update from [public data](https://api.github.com/users/Hitpragya/repos?per_page=100). Check LeetCode and course totals on the same date before updating the snapshot. Exclude private projects and the portfolio itself.
- `build.mjs` creates independent index pages, navigation, sitemap and crawler directives. Only static assets, browser code and generated pages enter dist. Paths assume a user site at the domain root.
- `style.css` contains the base layout and print rules. `editorial.css` layers the screen typography, responsive sections, scroll effects and pointer interactions over that base. The campus photo is stored locally in `assets/juit-campus.webp`. `app.js` handles navigation, portrait grid, project galleries and skill links. Ctrl/Cmd K opens search. Type cpp outside an input to see layout guides.
- `lab.js` generates immutable step snapshots from numeric arrays or undirected graph edges. No user code is evaluated.
- `assets/` contains the full-colour portrait, internship prototype photos, app screenshots and local fonts with their licences. To regenerate the PDFs and preview after content changes, run `npm install --no-save --package-lock=false playwright` and `node export.cjs` with Chrome installed and the local server running. For visual changes alone, run `node export.cjs --preview-only` to update the sharing image without changing either PDF. Rebuild and inspect the results before committing.

## Deployment
In Settings → Pages choose GitHub Actions. A push to main runs the tests, builds and deploys dist with the built-in Pages token. No service keys are required. Review generated links and check mobile navigation, the gallery, skill buttons, keyboard search, print layout and algorithm controls on each release.

## Sources
[LinkedIn](https://www.linkedin.com/in/hitpragyarastogi/) · [LeetCode](https://leetcode.com/u/hitpragya2016/) · [PeerNest](https://github.com/Hitpragya/PeerNest) · [CodeFledge](https://codefledge.vercel.app/) · [JUIT student activities](https://www.juit.ac.in/student-activities) · [JUIT workshop report](https://www.juit.ac.in/attachments/Workshop_Report121125.pdf). Campus membership dates are self-reported. Prototype details are drawn from the team's ROS 2 summer school report. The underlying private code and personal documents are excluded.
The home page refreshes public push dates when the activity section becomes visible. LeetCode uses the dated profile snapshot. The contact form prepares a message locally for visitors to send on LinkedIn. The terminal under Problem solving accepts help, clear and the listed navigation commands only.
Run `npm run build` to check internal links, anchors, heading counts, canonical URLs and project data with `verify.mjs`. Keep the LeetCode difficulty breakdown in sync with the solved count. The portrait is a lossless copy framed using CSS. Newsreader, Manrope and IBM Plex Mono are served locally.

## Engineering showcase

- Case study order comes from `work` in `content.mjs`. Keep matching IDs in `engineering.mjs` for contributions, limitations, diagram labels and directed edges. The first four nodes run clockwise from the upper left. The optional fifth and sixth nodes sit at bottom right and bottom left.
- `showcase.mjs` builds the gallery and interactive examples. `showcase.js` handles keyboard, touch, playback and the scoring and time examples. `showcase.css` only styles the project components. No server API is required.
- The scoring examples use CodeFledge’s TypeScript recommendation and Studio rules and [PeerNest’s documented scoring](https://github.com/Hitpragya/PeerNest). The Studio example assumes a five-day project. The public BuildWise repository predates the current deployment.
- `voice-demo.js` runs sample commands locally. Optional microphone access is for the level display only and ends on stop, page hide or timeout. It does not run the Windows application. The robot diagram uses the JUIT team report and distinguishes data acquisition from the programmed route.
