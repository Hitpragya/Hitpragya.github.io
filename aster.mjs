import {example} from "./showcase.mjs";
const groups = {
 "Voice": "Calibrate claps|Test my voice|Speak Hinglish|Quick pause|Balanced pause|Long pause|Adaptive voice on|Whisper mode|Normal voice",
 "Library": "Index notes|Index workspace|Library status|Ask library how the motor driver works|Clear library|Read slides|Summarize transcript|Summarize clipboard",
 "Study": "Daily overview|Daily challenge|Attendance 35 of 42 target 75|Internships|LeetCode progress|Review resume|Quiz from notes|My timetable|DSA plan|Exam revision|Flashcards from notes|Mock interview on databases",
 "Coding": "Choose workspace|Project status|Review Git changes|Diagnose project|Open workspace|Review code|Suggest patch|Draft tests|Explain complexity|Draft README|Build project|Test project",
 "Windows": "Open calculator|Spotify kholo|Das minute ka timer lagao|Meri screen samjha do|Git hub ko open kar do|Set a timer for five minutes|Drive space|WiFi check|Battery health|Find duplicates|Snap left|Snap right|Private mode",
 "Online": "Weather in Delhi|Tech news|Research robotics|Show sources"
};
export const asterPage=`<article class="aster-site">
<section class="as-hero"><div><small>Windows desktop · Personal project</small>
<h1>Aster<span>.</span></h1>
<p class="lead">A voice assistant for the moments when my hands are on the keyboard.</p>
<p>I built Aster to switch between Hindi and English, answer questions about my notes and sit beside a browser without taking over the screen.</p>
<div class="buttons"><a class="gold" href="#try">Try the orbit ↓</a><a class="plain" href="#finder">Browse commands</a></div></div>
<div class="as-art"><img src="/assets/aster.webp" alt="Aster on Windows with an amber orbit, voice controls and a device panel"><img src="/assets/aster-mini.webp" alt="Aster collapsed to its compact floating strip"></div></section>
<section class="as-split"><div><small>One session · Three views</small><h2>From a window to a whisper.</h2>
<p><kbd>F10</kbd> switches to a small floating strip. <kbd>Ctrl + Alt + S</kbd> opens the sidebar. I can share a selected passage once, check what Aster read and ask a follow-up.</p>
<p>Window and sidebar transparency can be set separately. I use solid backgrounds for reading and clear glass when I need to see the desktop behind it.</p>
<video controls preload="none" playsinline poster="/assets/aster-finder.jpg" aria-label="Automated recording of Aster filtering commands by library and Git"></video>
<p>Windows capture · An automated walkthrough searches the command finder for library and Git tools. The mic stays off.</p></div>
<img loading="lazy" src="/assets/aster-side.webp" alt="Screen companion with permission controls and no shared screen"></section>
<section id="try">${example("aster")}</section>
<section id="finder"><small>Desktop reference</small><h2>What can I say?</h2><p>Search these examples or press Ctrl + K in the Windows app for all actions. Some commands open a file picker or ask for permission.</p>
<label>Filter commands<input type="search" placeholder="Try Git, timer or Hinglish" autocomplete="off"></label><output aria-live="polite"></output>
<div class="as-groups">${Object.entries(groups).map(([title,text])=>`<details><summary>${title}</summary><ul>${text.split("|").map(t=>`<li>${t}</li>`).join("")}</ul></details>`).join("")}</div></section>
<section class="pair"><div><small>Privacy</small><h3>What stays local?</h3><p>Whisper transcribes speech locally. Aster stores indexed excerpts under my Windows account using DPAPI. Online searches send queries to external services. A live area can include any app that moves into the rectangle.</p><p><kbd>Ctrl + Alt + X</kbd> stops pending work, mutes input and clears the sidebar capture when the shortcut is available.</p></div>
<div><small>Availability</small><h3>Windows development build</h3><p>My setup uses Windows, WPF, a microphone for voice, local speech and language models, and Windows OCR for screen text. Hardware requirements have not been benchmarked across devices. No public installer is available yet.</p>
<p><b>20 December 2026</b> · The wake button now sits under the orb. When the microphone is off, press F8 to talk once or choose Enable double clap for hands-free use.</p>
<p><b>19 December 2026</b> · Faster adjustment after background noise drops. Try “Das minute ka timer lagao” or “Meri screen samjha do” in the desktop app.</p>
<p><b>18 December 2026</b> · Added local note search, adjustable glass backgrounds and more mixed-language commands.</p>
<a class="plain" href="/projects/aster/">Explore the architecture ↗</a></div></section>
</article><script type="module" src="/aster.js"></script>`;
