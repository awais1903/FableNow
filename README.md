# FableNow

Hindi horror kahaaniyan, animated. Kuch kahaniyan sirf raat ko sunai jaati hain.

Live: https://fablenow.netlify.app

Roz raat 7:30 — Monday se Friday roz ek part, Shanivaar ko poori film.

## Nayi video add karna (thumbnail auto-fetch)
Awais bas Facebook video/share link bhej de. Phir:
`python3 tools/add-video.py "<facebook-link>"`
Ye script share link resolve karta hai, title Facebook caption se leta hai,
thumbnail og:image se auto-fetch kar ke compress kar ke videos.json mein
store kar deta hai (signed CDN link expire hota hai, is liye data URI).
Phir videos.json GitHub par push kar do, Netlify live kar dega.
Custom thumbnail ho to entry mein `thumbnail` field us image se badal do.
