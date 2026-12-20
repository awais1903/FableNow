# FableNow

Hindi horror kahaaniyan, animated — sirf video gallery.
Live: https://fablenow.netlify.app
Facebook: https://www.facebook.com/fablenowstories/

## Nayi video add karna
`python3 tools/add-video.py "<facebook-link>"`
Script title + thumbnail + duration auto-fetch karta hai (duration na mile to `--duration 6:51` do), nayi video sab se upar
(newest first) lagti hai, aur index.html ka VideoObject schema +
sitemap lastmod khud update ho jata hai. Phir GitHub push — Netlify live.

## Views update karna
`python3 tools/update-views.py` — asal Facebook lifetime views videos.json mein update hote hain (fake kabhi nahi). Phir GitHub push.

## Streaming platform (2026-12-19 upgrade)
Home (featured/latest/trending/popular) + Explore Videos gallery (search/category/sort/load-more)
+ Categories + har video ka apna watch page `/watch/<slug>`.
Build: `python3 tools/build-site.py` (watch pages, sitemap, video sitemap, schema).
Poori detail: `docs/AUDIT_AND_SETUP.md`. Admin panel nahi hai — video link agent ko do, wo repo update karta hai.

## UI redesign (2026-12-20)
YouTube-style layout: top bar + search, collapsible sidebar, filter chips, featured video + grid,
watch page with "Aage dekho" list. Files: style.css, videos.js (feed + shell), watch.js, tools/build-site.py
(header/sidebar shell index.html, 404.html aur watch pages ke liye ek hi jagah banta hai).
Thumbnails ab real files hain: assets/thumbs/<slug>.jpg (Google schema, OG image aur video sitemap mein yehi jaata hai).
Har change ke baad: `python3 tools/build-site.py`.
