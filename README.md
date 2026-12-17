# Hitpragya Rastogi
[Portfolio](https://hitpragya.github.io/) · [Projects](https://hitpragya.github.io/projects/) · [Playground](https://hitpragya.github.io/playground/) · [Résumé](https://hitpragya.github.io/resume/)

![Portfolio preview](assets/share-portrait.jpg)

## Local setup
Use Node.js 24. Run `npm start` and open http://127.0.0.1:4179/. Run `npm run build` after edits to regenerate the static files, then refresh. Run `npm test` for the algorithm checks. The site build needs no package downloads.

## Structure
- `content.mjs` contains education, dated practice metrics, links, roles, clubs, credentials, skills, project narratives and images. Use a unique lowercase project ID and at least two images per project. Skill rows reference project IDs. The résumé and CV use the same records.
- `dashboard.mjs` renders the charts at build time. The Pages workflow runs `node refresh.mjs --github` each Monday and on deployment. It reads the public GitHub profile calendar and repository language bytes without credentials. Failed requests leave the checked-in snapshots intact. `github.json` provides editorial summaries only. Push dates, languages and public project membership come from `languages.json`.
- Run `node refresh.mjs` locally to update all three snapshots including LeetCode. Review the dates, run the build, regenerate **both** PDFs as described below and rebuild before publishing. The homepage, résumé and CV share `practice.json`. Only ranked appearances enter the series. Update course progress and its date manually in `content.mjs`.
- `build.mjs` creates independent index pages, navigation, sitemap and crawler directives. Only static assets, browser code and generated pages enter dist. Paths assume a user site at the domain root.
- `style.css` contains the base layout and print rules. `editorial.css` layers the screen typography, responsive sections, scroll effects and pointer interactions over that base. The campus photo is stored locally in `assets/juit-campus.webp`. `app.js` handles navigation, portrait grid, project galleries and skill links. Ctrl/Cmd K opens search. Type cpp outside an input to see layout guides.
- `lab.js` registers the 24 Computer Science Lab lessons and records snapshots. The original numeric modes 0–4 still work. Use `run("avl", "30 10 20")` to inspect a trace in Node. No visitor code is executed.
- `assets/` contains the full-colour portrait, internship prototype photos, app screenshots and local fonts with their licences. To regenerate the PDFs and preview after content changes, run `npm install --no-save --package-lock=false playwright` and `node export.cjs` with Chrome installed and the local server running. For visual changes alone, run `node export.cjs --preview-only` to update the sharing image without changing either PDF. Rebuild and inspect the results before committing.

## Deployment
In Settings → Pages choose GitHub Actions. A push to main runs the tests, builds and deploys dist with the built-in Pages token. No service keys are required. Review generated links and check mobile navigation, the gallery, skill buttons, keyboard search, print layout and algorithm controls on each release.

## Sources
[LinkedIn](https://www.linkedin.com/in/hitpragyarastogi/) · [LeetCode](https://leetcode.com/u/hitpragya2016/) · [PeerNest](https://github.com/Hitpragya/PeerNest) · [CodeFledge](https://codefledge.vercel.app/) · [JUIT student activities](https://www.juit.ac.in/student-activities) · [JUIT workshop report](https://www.juit.ac.in/attachments/Workshop_Report121125.pdf). Campus membership dates are self-reported. Prototype details are drawn from the team's ROS 2 summer school report. The underlying private code and personal documents are excluded.
The home page refreshes public push dates when the activity section becomes visible. LeetCode uses the dated profile snapshot. The contact form prepares a message locally for visitors to send on LinkedIn. The terminal under Problem solving accepts help, clear and the listed navigation commands only. History contains recognised commands for the current page only.

### Portfolio navigation

- Edit `career.mjs` for the recruiter pages. Shared education, projects, credentials and dates come from `content.mjs`. With the local server running, build, run `node export.cjs --pdf-only` and rebuild. Check the one-page résumé and two-page CV with `pdfinfo` and `pdftotext` before publishing.
- Edit `explore.mjs` for skill paths, the portfolio map and allowed terminal destinations. Search uses the same paths, including encoded names such as C++.
- Edit `notebook.mjs` for technical notes and chronological build updates. Project notes use the same algorithm and trade-off descriptions as the case studies. Lab exercises use the lesson ID from `lab.js`.
- In `engineering.mjs`, each component has a responsibility at the same index as its node. Selecting a component pauses playback and highlights its first outgoing step, or the incoming step at the end of the route.
Run `npm run build` to check internal links, anchors, heading counts, canonical URLs and project data with `verify.mjs`. Keep the LeetCode difficulty breakdown in sync with the solved count. The original portrait is preserved. The homepage uses responsive 416 and 800 pixel WebP copies framed using CSS. Newsreader, Manrope and IBM Plex Mono are served locally.

## Engineering showcase

- Case study order comes from `work` in `content.mjs`. Keep matching IDs in `engineering.mjs` for contributions, limitations, diagram labels and directed edges. The first four nodes run clockwise from the upper left. The optional fifth and sixth nodes sit at bottom right and bottom left.
- `showcase.mjs` builds the gallery and interactive examples. `showcase.js` handles keyboard, touch, playback and the scoring and time examples. `showcase.css` only styles the project components. No server API is required.
- The scoring examples use CodeFledge’s TypeScript recommendation and Studio rules and [PeerNest’s documented scoring](https://github.com/Hitpragya/PeerNest). The Studio example assumes a five-day project. The public BuildWise repository predates the current deployment.
- `voice-demo.js` runs sample commands locally. Optional microphone access is for the level display only and ends on stop, page hide or timeout. It does not run the Windows application. The robot diagram uses the JUIT team report and distinguishes data acquisition from the programmed route.

## Computer Science Lab

Open `/playground/` or link directly to a lesson such as `/playground/?lesson=dijkstra`. Graphs use vertices A–H and undirected edges from weight 1 to 99. A single letter adds an isolated vertex. An omitted weight means 1. The editor retains the graph between algorithms. Input is local to the page.

- `lab/arrays.js`, `structures.js`, `trees.js`, `graphs.js` and `techniques.js` pair teaching excerpts with explicit execution events. Line numbers are one-based. Keep them aligned when changing the C++ examples.
- `lab/page.js` generates the page at build time. `lab/ui.js` owns playback, input and the graph editor. `lab/render.js` draws each captured state. Bounds exclude the trace and display. The comparison table counts only the explained events.
- Run `npm test` for reference results, tree invariants, graph topologies and invalid inputs. If g++ is installed, the syntax test also checks the C++14 excerpts with surrounding declarations. They are teaching fragments, not standalone programs.
- For a browser check, select each lesson, apply a sample, play, pause and scrub. In the graph editor test isolated vertices, weighted cycles, edge edits and disconnected minimum forests. Verify the same graph persists across algorithm switches.

### Silent project recordings

Place a real, privacy-reviewed screen recording in `assets/` and supply the optional
`walkthrough` fields in `content.mjs`. Use a lowercase MP4 or WebM filename, a short
title and an equivalent text description. Leave the field out for projects without
recordings. The native player loads on demand and pauses when collapsed. The first
recording shows a search in the public CodeFledge catalogue on 17 December 2026.
