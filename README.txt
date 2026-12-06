Yalla Nel3ab (kids games app) - installable web app
Put ALL files in the root of the web folder (for GitHub Pages: the repo root, or /docs if you pick that).
  index.html, app.js, app.css, manifest.webmanifest, sw.js, icon-192.png, icon-512.png, icon.svg, .nojekyll
  voice/   (121 spoken clips, one mp3 per line)
  animals/ (6 real animal recordings, mono mp3 24 kHz 40 kbps, from Wikimedia Commons)
  stories/ (story pages: stories/<story>/<n>.jpg picture + <n>.mp3 narration, plus cover.jpg)
  paint/   (28 colouring pages: 20 animals and 8 shapes/objects, <animal>.png line art, ~35 KB each, loaded only when the page is opened)
No build step. No external requests. Works offline after the first visit.
Story pages and voice clips download on demand and are cached after the first play.
Open the page in Chrome on Android, menu (3 dots) > Install app / Add to Home screen.
