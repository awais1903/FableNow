# FableNow — Audit, Setup aur Limitations (2026-12-19)

## Audit (Phase 1)
- Stack: static HTML/CSS/JS, koi framework/dependency nahi. Netlify publish=".".
- Videos: `videos.json` single source of truth. Categories: `categories.json`.
- Player: Facebook official embed (`plugins/video.php`), lazy load (click/hover preview).
- SEO pehle se: title/meta/canonical/OG/robots/sitemap/schema/favicon/404. Ab watch pages + video sitemap bhi.
- Backend pehle: koi nahi. Admin panel: revised requirements ke mutabiq NAHI banaya.
- Missing: global likes/views database, Meta API auto-sync (permissions/app review chahiye).

## Nayi video workflow (Awais -> agent -> GitHub -> Netlify)
1. Awais Facebook Page par video upload kare, public link agent ko de.
2. Agent: `python3 tools/add-video.py "<fb-link>" [--category "Full Film"] [--duration 6:51]`
   Script URL validate karta hai (sirf facebook.com/fb.watch), duplicate check (URL + video ID),
   title/thumbnail/duration auto-fetch, slug + description banata hai, phir `tools/build-site.py`
   watch page + sitemaps + schema regenerate karta hai.
3. Agent test kar ke GitHub `awais1903/FableNow` push kare. Netlify auto-deploy.
4. Nayi video khud Latest/Trending/Popular/Category/Search/Related mein aati hai.

## Google Search Console setup (Awais ke account se, agent claim nahi karta)
1. search.google.com/search-console -> Add property -> URL prefix: https://fablenow.netlify.app/
2. Verification: HTML tag method — diya gaya meta tag agent ko do, wo index.html head mein laga kar push karega.
   (Ya Netlify DNS/domain verification agar apna domain ho.)
3. Sitemaps mein submit karo: `sitemap.xml` aur `video-sitemap.xml`.
4. URL Inspection mein home + watch page "Request indexing".
Note: Facebook-embedded video ka Google video result guarantee nahi — Google apne rules se decide karta hai.

## Meta API auto-sync (abhi nahi — wajah)
Page videos auto lane ke liye Meta app + Page access token + `pages_read_engagement`/video
permissions aur app review chahiye. Token kabhi frontend/GitHub mein nahi rakhenge;
sirf Netlify environment variable mein server-side. Jab Awais Meta Developer app bana kar
permissions approve karwaye, tab sync function banega. Tab tak link-agent workflow hi sahi tareeqa hai.
Scraping/unofficial extractor kabhi nahi.

## Supabase (global likes/views ke liye, jab Awais account banaye)
Tables: videos, categories, video_views(video_id, anonymous_session_id, created_at),
video_likes(video_id, anonymous_session_id, created_at, UNIQUE(video_id,anonymous_session_id)),
admin_users(user_id, role). RLS: public sirf published videos read; insert views/likes
sirf server function se rate-limit ke saath; service-role key sirf Netlify env var.
Abhi likes/site-views is device par localStorage mein hain aur page par waisa hi label hai —
koi fake global count nahi.

## Security
CSP (FB embed allow), HSTS, nosniff, Referrer/Permissions policy, HTTPS, koi secret repo mein nahi,
koi public write endpoint nahi, JS mein esc() sanitization, FB URL validation add-video mein.
100% secure ka dawa nahi — ye standard professional protection hai.

## Limitations
- Thumbnail image file GitHub connector se binary push nahi hoti, is liye thumbnail videos.json
  mein embedded hai; VideoObject thumbnailUrl storyteller logo hai (asal thumbnail URL nahi).
- Facebook views stored count hai (update-views.py se refresh), live auto nahi.
- Likes/site views device-local hain, global nahi.
- Hover preview Facebook/browser muted-autoplay rok sakta hai; click par hamesha chalti hai.
