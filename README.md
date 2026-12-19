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
