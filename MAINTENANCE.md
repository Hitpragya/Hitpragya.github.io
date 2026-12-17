# Maintaining the portfolio

Start at this index. The site builds with Node 24. Run `npm start` from the repository and leave that terminal open. Use a second terminal for the commands below. Run `npm run build` after edits and reload http://127.0.0.1:4179/. Don't edit dist directly.

## Content index

| Section | Source and update rule |
| --- | --- |
| Name, university, contact, course progress, current interests | Edit profile in content.mjs. Recheck the year of study, course date and first-person introduction in build.mjs each term. Check career.mjs for degree wording. |
| Project pages | Start with work in content.mjs. Copy a complete entry and use a permanent lowercase ID. Cite your part separately from group work. Only link accessible repositories. |
| Architecture | Add the matching ID in engineering.mjs with four or six nodes, one responsibility per node and labelled flow edges. Use the existing specialised examples only for their original projects. Add custom examples in showcase.mjs. |
| Future project integration | Update the expected project order in verify.mjs, questions in notebook.mjs, the topic mapping in publishing.mjs and a dated log entry. Check the skills graph, career highlights, project navigation and tests for explicit ID lists. Check PDF page lengths. |
| Experience and clubs | Keep dates and status in content.mjs. Use journey.mjs for chronological evidence and engineering milestones. Keep the original evidence outside the public repository. |
| Certificates and competitions | Add to records in content.mjs. Use the filename stem for a public JPG preview or omit it when there is no evidence image. Check career.mjs for the curated shortlist. Remove identifiers and use an issuer link only when confirmed. Separate ongoing study from completed work. |
| Skills, terminal, portfolio map | Edit skills in content.mjs and evidence links in explore.mjs. Add only predefined local routes to the terminal. |
| Algorithm lab | Use lab.js and lab/ for the lesson registry, traces and UI. Include validation, space and time costs and test data. Extend lab.correctness.test.js and lab.cpp.test.js. |
| Notes and logs | Edit notebook.mjs. Formatting lives in publishing.mjs. Search and filters run locally in notes.js. The reading estimate uses 200 words per minute rounded up. |
| Social preview | Run `node export.cjs --preview-only`. Check assets/share-campus.jpg and metadata in build.mjs. Platforms may cache an older card. |
| Theme and navigation | Keep tokens and layout in style.css and editorial.css. Check the section stylesheets, build.mjs navigation and palette, and app.js keyboard shortcuts. |

## Reusable templates

Add a standalone note inside the notes array passed to concat in notebook.mjs. Replace every placeholder with your own evidence. Use plain text, a unique slug, and one category from DSA, AI/ML, Software engineering, Robotics or Project development. Remove unused code, formula and steps fields. Native details links use /notebook/#note-your-slug.

```js
{
  id: "your-slug", category: "DSA", topic: "Short topic",
  question: "What question did you investigate?",
  example: "A reproducible input or observation",
  idea: "Explain the mechanism",
  formula: "A plain Unicode expression",
  steps: ["Input", "Transformation", "Result"],
  code: "A tested C++ excerpt",
  limit: "Where does it stop working?",
  url: "/playground/", action: "Open the relevant lesson"
},
```

Append a build update in chronological order to log. Use an existing project ID or practice. Link to a real change.

```js
["Day Month Year", "project-id", "A completed change and how you checked it.", "/projects/project-id/"],
```

## Recordings

Follow [RECORDING.md](RECORDING.md). Keep the topic on unrecorded projects. When genuine footage is available, add the following field to that work entry and put both files in assets. The player uses the native fullscreen and playback controls supported by the visitor’s browser.

```js
walkthrough: {
  file: "project-id.mp4", poster: "project-id.jpg",
  title: "What the clip demonstrates",
  description: "Equivalent account of actions and outcomes in the silent clip."
},
```

## Refresh and export

- GitHub Actions refreshes the public calendar and language statistics on Monday and every deployment. Run `node refresh.mjs --github` locally to refresh these snapshots. A failed source in CI tries its last published validated JSON and then uses the committed backup. Calendar and repositories carry independent dates. The browser refreshes public push dates separately. Never add a personal token.
- LeetCode is a reviewed snapshot. Copy practice.json outside the repository, verify the current totals, ordered rated contests, badges and dates against your own records, then set the verification date in YYYY-MM-DD. Do not supply an account export containing private data. Run `node refresh.mjs --import ../verified-practice.json`. Older dates, incomplete histories or mismatched totals are rejected. Investigate legitimate corrections manually before updating the snapshot. Review the diff.
- For any change affecting the résumé or CV, rebuild and regenerate both together. Install the optional local exporter once with `npm install --no-save --package-lock=false playwright` and have Chrome installed. With the server running, run `npm run build`, `node export.cjs --pdf-only`, then `npm run build`. Open and compare both PDFs. No browser library is shipped to visitors.

## Release checklist

- [ ] Check names, dates, status, links, team credit and evidence against original records. Review git status and diff for private details.
- [ ] Run npm test, npm run build and git diff --check. Resolve every failure.
- [ ] Test first-screen links, keyboard navigation, Escape, mobile menu, page anchors, reduced motion, demos and notebook search. Verify no microphone prompt before explicit action.
- [ ] Compare the one-page résumé and two-page CV with the site, then download both. Check dates and page breaks.
- [ ] Audit the home page and edited routes in Lighthouse. Check accessibility at 320, 390, 820 and 1440 pixels. Verify public links manually when automation is blocked.
- [ ] Push the reviewed commit to main and check the Portfolio workflow and Pages deployment. Check the live site, share card, recordings and downloads. Use a revert commit if needed.
- [ ] Each month, review learning progress, new credentials, project states and profile links. Each term, revisit year of study and availability.

For new project or certificate images, add the filename stem and pixel dimensions to the sizes object in build.mjs. This reserves the correct space before the image loads.
