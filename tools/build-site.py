#!/usr/bin/env python3
"""FableNow build: videos.json (single source) -> watch pages, sitemaps, schema.
Run after add-video.py, before GitHub push. No secrets, no scraping."""
import json, os, re, html, urllib.parse, datetime
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE="https://fablenow.netlify.app"; FB="https://www.facebook.com/fablenowstories/"
def esc(s): return html.escape(str(s or ""),quote=True)
def iso(d):
    p=[int(x) for x in d.split(":")] if d else []
    return f"PT{p[0]}M{p[1]}S" if len(p)==2 else (f"PT{p[0]}H{p[1]}M{p[2]}S" if len(p)==3 else "")
def embed(u): return "https://www.facebook.com/plugins/video.php?href="+urllib.parse.quote(u,safe="")+"&show_text=false&width=1280"
videos=[v for v in json.load(open(os.path.join(ROOT,"videos.json"))) if v.get("status","published")=="published"]
videos.sort(key=lambda v:v.get("date",""),reverse=True)
HEAD="""<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#070b16">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/assets/storyteller.jpg" type="image/jpeg">
<link rel="apple-touch-icon" href="/assets/storyteller.jpg"><link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://www.facebook.com"><link rel="stylesheet" href="/style.css">"""
HEADER="""<header><div class="wrap nav">
<a class="brand" href="/" aria-label="FableNow home"><img src="/assets/storyteller.jpg" alt="FableNow monkey storyteller logo" width="44" height="44"><span>FableNow</span></a>
<nav class="main-nav" aria-label="Main"><a href="/">Home</a><a href="/#videos">Explore Videos</a><a href="/#categories">Categories</a></nav>
<form class="search" id="search-form" role="search" action="/" method="get">
<button class="search-icon" id="search-toggle" type="button" aria-label="Search kholo" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 14h-.8l-.3-.3a6.5 6.5 0 1 0-.7.7l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/></svg></button>
<input id="video-search" type="search" name="q" placeholder="Hindi horror story search karo…" aria-label="Hindi horror video search" autocomplete="off" hidden></form>
<a class="fb-link" href="https://www.facebook.com/fablenowstories/" target="_blank" rel="noopener" aria-label="FableNow Facebook page"><svg class="fb-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z"/></svg><span>Facebook</span></a>
</div></header>"""
FOOTER="""<footer><div class="wrap footer">
<a class="brand" href="/"><img src="/assets/storyteller.jpg" alt="FableNow logo" width="36" height="36" loading="lazy"><span>FableNow</span></a>
<nav class="footer-nav" aria-label="Footer"><a href="/">Home</a><a href="/#videos">Videos</a><a href="/#categories">Categories</a><a href="https://www.facebook.com/fablenowstories/" target="_blank" rel="noopener">Facebook Page</a></nav>
<span>© 2026 FableNow. All rights reserved. Built by Awais Sultan</span></div></footer>"""
os.makedirs(os.path.join(ROOT,"watch"),exist_ok=True)
for v in videos:
    slug=v["slug"]; url=f"{SITE}/watch/{slug}"
    thumb=v.get("thumbnail") or "/assets/storyteller.jpg"
    schema={"@context":"https://schema.org","@graph":[
      {"@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"Home","item":SITE+"/"},
        {"@type":"ListItem","position":2,"name":"Videos","item":SITE+"/#videos"},
        {"@type":"ListItem","position":3,"name":v["title"],"item":url}]},
      {"@type":"VideoObject","name":v["title"],"description":v.get("description",v["title"]),
       "thumbnailUrl":[SITE+"/assets/storyteller.jpg"],"uploadDate":v.get("date",""),
       **({"duration":iso(v["duration"])} if v.get("duration") else {}),
       "contentUrl":v["url"],"embedUrl":embed(v["url"]),"inLanguage":"hi",
       "publisher":{"@type":"Organization","name":"FableNow","logo":{"@type":"ImageObject","url":SITE+"/assets/storyteller.jpg"}}}]}
    page=f"""<!DOCTYPE html><html lang="hi"><head>{HEAD}
<title>{esc(v['title'])} | FableNow Hindi Horror</title>
<meta name="description" content="{esc(v.get('description',''))}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{url}">
<meta property="og:type" content="video.other"><meta property="og:site_name" content="FableNow">
<meta property="og:title" content="{esc(v['title'])}"><meta property="og:description" content="{esc(v.get('description',''))}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/assets/storyteller.jpg">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{esc(v['title'])}">
<meta name="twitter:description" content="{esc(v.get('description',''))}"><meta name="twitter:image" content="{SITE}/assets/storyteller.jpg">
<script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script></head>
<body>{HEADER}<main class="wrap watch-main">
<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/#videos">Videos</a> › <span>{esc(v['title'])}</span></nav>
<div class="watch-player" id="watch-player" data-embed="{esc(embed(v['url']))}">
<img src="{esc(thumb)}" alt="{esc(v['title'])} — thumbnail" width="1280" height="720">
<button class="watch-play" id="watch-play" type="button" aria-label="Video chalao: {esc(v['title'])}"><span class="play-btn" aria-hidden="true"></span></button>
{('<span class="duration-badge">'+esc(v['duration'])+'</span>') if v.get('duration') else ''}</div>
<h1 class="watch-title">{esc(v['title'])}</h1>
<p class="card-sub">FableNow · {esc(v.get('category',''))} · {esc(v.get('date',''))}{(' · '+str(v['views'])+' Facebook views') if v.get('views') is not None else ''} · <span id="site-views"></span></p>
<p class="watch-desc">{esc(v.get('description',''))}</p>
<div class="watch-actions">
<button class="btn-ghost" id="like-btn" type="button" aria-pressed="false">♥ Like <span id="like-count"></span></button>
<button class="btn-ghost" id="share-btn" type="button">Share</button>
<button class="btn-ghost" id="copy-btn" type="button">Copy Link</button>
<a class="btn-ghost" href="{esc(v['url'])}" target="_blank" rel="noopener">Facebook par dekho</a></div>
<p class="group-note">Like aur site views is device par save hote hain (FableNow website engagement). Facebook views upar asal Facebook count hai.</p>
<h2 class="section-title">Related Videos</h2><div id="related-grid" class="video-grid"></div>
</main>{FOOTER}
<script>window.FABLENOW_VIDEO={json.dumps({"slug":slug,"title":v["title"]},ensure_ascii=False)};</script>
<script src="/videos.js" defer></script><script src="/watch.js" defer></script></body></html>"""
    open(os.path.join(ROOT,"watch",slug+".html"),"w").write(page)
# sitemaps
last=videos[0].get("date","") if videos else datetime.date.today().isoformat()
urls=[f"  <url><loc>{SITE}/</loc><lastmod>{last}</lastmod></url>"]
for v in videos: urls.append(f"  <url><loc>{SITE}/watch/{v['slug']}</loc><lastmod>{v.get('date',last)}</lastmod></url>")
open(os.path.join(ROOT,"sitemap.xml"),"w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"\n".join(urls)+"\n</urlset>\n")
vent=[]
for v in videos:
    vent.append(f"""  <url><loc>{SITE}/watch/{v['slug']}</loc>
    <video:video><video:thumbnail_loc>{SITE}/assets/storyteller.jpg</video:thumbnail_loc>
    <video:title>{esc(v['title'])}</video:title><video:description>{esc(v.get('description',''))}</video:description>
    <video:player_loc>{esc(embed(v['url']))}</video:player_loc>
    <video:publication_date>{v.get('date','')}</video:publication_date></video:video></url>""")
open(os.path.join(ROOT,"video-sitemap.xml"),"w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n'+"\n".join(vent)+"\n</urlset>\n")
open(os.path.join(ROOT,"robots.txt"),"w").write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\nSitemap: {SITE}/video-sitemap.xml\n")
# home schema refresh
graph=[{"@type":"WebSite","name":"FableNow","url":SITE+"/","description":"Hindi horror kahaaniyan, animated. Kuch kahaniyan sirf raat ko sunai jaati hain.","inLanguage":"hi","sameAs":[FB],
"potentialAction":{"@type":"SearchAction","target":SITE+"/?q={search_term_string}","query-input":"required name=search_term_string"}},
{"@type":"Organization","name":"FableNow","url":SITE+"/","logo":SITE+"/assets/storyteller.jpg","sameAs":[FB]}]
for v in videos:
    graph.append({"@type":"VideoObject","name":v["title"],"description":v.get("description",v["title"]),"thumbnailUrl":[SITE+"/assets/storyteller.jpg"],"uploadDate":v.get("date",""),**({"duration":iso(v["duration"])} if v.get("duration") else {}),"contentUrl":v["url"],"embedUrl":embed(v["url"]),"url":f"{SITE}/watch/{v['slug']}","inLanguage":"hi","publisher":{"@type":"Organization","name":"FableNow","logo":{"@type":"ImageObject","url":SITE+"/assets/storyteller.jpg"}}})
ipath=os.path.join(ROOT,"index.html"); h=open(ipath).read()
schema=json.dumps({"@context":"https://schema.org","@graph":graph},ensure_ascii=False)
h=re.sub(r"(<!-- SCHEMA:START -->).*?(<!-- SCHEMA:END -->)",lambda m:m.group(1)+'\n<script type="application/ld+json">'+schema+"</script>\n"+m.group(2),h,flags=re.S)
open(ipath,"w").write(h)
print(f"built {len(videos)} watch page(s), sitemaps, schema")
