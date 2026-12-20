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
MON="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
def nice(d):
    try:
        y,m,x=d.split("-"); return f"{int(x)} {MON[int(m)-1]} {y}"
    except Exception: return d or ""
def absu(p):
    p=p or "/assets/storyteller.jpg"
    return p if p.startswith("http") else SITE+p
def dsec(d):
    p=[int(x) for x in d.split(":")] if d else []
    return sum(x*60**i for i,x in enumerate(reversed(p))) if p else ""
def embed(u): return "https://www.facebook.com/plugins/video.php?href="+urllib.parse.quote(u,safe="")+"&show_text=false&width=1280"
videos=[v for v in json.load(open(os.path.join(ROOT,"videos.json"))) if v.get("status","published")=="published"]
videos.sort(key=lambda v:v.get("date",""),reverse=True)
HEAD="""<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0e0d0c">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/assets/storyteller.jpg" type="image/jpeg">
<link rel="apple-touch-icon" href="/assets/storyteller.jpg"><link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://www.facebook.com"><link rel="stylesheet" href="/style.css">"""
def ico(d): return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
I={"menu":ico("M3 6h18v2H3zM3 11h18v2H3zM3 16h18v2H3z"),
"search":ico("M15.5 14h-.8l-.3-.3a6.5 6.5 0 1 0-.7.7l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"),
"back":ico("M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z"),
"home":ico("M12 3 3 10.5V21h6.5v-6h5v6H21V10.5L12 3z"),
"spark":ico("M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"),
"flame":ico("M13.5 .67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"),
"fb":ico("M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z")}
CREDIT="© 2026 FableNow. All rights reserved. Built by Awais Sultan"
def shell():
    return f"""<header class="topbar">
<button class="icon-btn" id="menu-btn" type="button" aria-label="Menu" aria-controls="sidebar" aria-expanded="false">{I['menu']}</button>
<a class="brand" href="/" aria-label="FableNow home"><img src="/assets/storyteller.jpg" alt="" width="32" height="32"><span>FableNow</span></a>
<form class="search" id="search-form" role="search" action="/" method="get">
<button class="icon-btn search-back" id="search-close" type="button" aria-label="Search band karo">{I['back']}</button>
<input id="video-search" type="search" name="q" placeholder="Kahani search karo" aria-label="Kahani search karo" autocomplete="off">
<button class="search-go" type="submit" aria-label="Search">{I['search']}</button></form>
<div class="top-right"><button class="icon-btn search-toggle" id="search-open" type="button" aria-label="Search kholo">{I['search']}</button>
<a class="btn btn-primary follow" href="{FB}" target="_blank" rel="noopener">{I['fb']}<span>Facebook par follow karo</span></a></div>
</header>
<div class="layout">
<aside class="sidebar" id="sidebar" aria-label="Menu">
<nav class="side-nav" aria-label="Main">
<a class="side-link" href="/" data-route="home">{I['home']}<span>Home</span></a>
<a class="side-link" href="/#new" data-route="new">{I['spark']}<span>Naye</span></a>
<a class="side-link" href="/#trending" data-route="trending">{I['flame']}<span>Trending</span></a></nav>
<div class="side-sec" id="side-cats-wrap" hidden><h2><a href="/#categories">Categories</a></h2><nav id="side-cats" aria-label="Categories"></nav></div>
<div class="side-foot"><a class="side-link" href="{FB}" target="_blank" rel="noopener">{I['fb']}<span>Facebook Page</span></a>
<p>Roz raat 7:30 baje nayi kahani. Shanivaar ko poori film.</p><p>{CREDIT}</p></div>
</aside><div class="scrim" id="scrim"></div>"""
def page_doc(title,desc,body_class,body_attrs,main,extra_head="",scripts='<script src="/videos.js" defer></script>'):
    return f"""<!DOCTYPE html><html lang="hi-Latn"><head>{HEAD}
<title>{title}</title>{extra_head}</head>
<body class="{body_class}"{body_attrs}>{shell()}
{main}
</div>{scripts}</body></html>"""
def mini(v):
    th=esc(v.get("thumbnail") or "/assets/storyteller.jpg"); w="/watch/"+esc(v["slug"])
    return (f'<article class="mini"><a class="video-thumb" href="{w}" aria-label="Dekho: {esc(v["title"])}"><img src="{th}" alt="" loading="lazy" width="640" height="360">'
            +(f'<span class="duration-badge">{esc(v["duration"])}</span>' if v.get("duration") else "")
            +f'</a><div class="mini-body"><h3><a href="{w}">{esc(v["title"])}</a></h3><p class="sub">FableNow</p></div></article>')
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
       "thumbnailUrl":[absu(v.get("thumbnail"))],"uploadDate":v.get("date",""),
       **({"duration":iso(v["duration"])} if v.get("duration") else {}),
       "contentUrl":v["url"],"embedUrl":embed(v["url"]),"inLanguage":"hi",
       "publisher":{"@type":"Organization","name":"FableNow","logo":{"@type":"ImageObject","url":SITE+"/assets/storyteller.jpg"}}}]}
    d=esc(v.get('description',''))
    head=f"""
<meta name="description" content="{d}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{url}">
<meta property="og:type" content="video.other"><meta property="og:site_name" content="FableNow">
<meta property="og:title" content="{esc(v['title'])}"><meta property="og:description" content="{d}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{absu(v.get("thumbnail"))}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{esc(v['title'])}">
<meta name="twitter:description" content="{d}"><meta name="twitter:image" content="{absu(v.get("thumbnail"))}">
<script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script>"""
    tags="".join(f'<a href="/?q={urllib.parse.quote(t)}">{esc(t)}</a>' for t in v.get("tags",[]))
    main=f"""<main class="main watch" id="main"><div class="watch-grid">
<div class="watch-primary">
<div class="player" id="watch-player" data-embed="{esc(embed(v['url']))}">
<img src="{esc(thumb)}" alt="{esc(v['title'])} — thumbnail" width="1280" height="720">
<button class="player-play" id="watch-play" type="button" aria-label="Video chalao: {esc(v['title'])}"><span class="play-btn" aria-hidden="true"></span></button>
{('<span class="duration-badge">'+esc(v['duration'])+'</span>') if v.get('duration') else ''}</div>
<h1 class="watch-title">{esc(v['title'])}</h1>
<div class="watch-bar">
<div class="channel"><img class="avatar" src="/assets/storyteller.jpg" alt="" width="40" height="40"><div><strong>FableNow</strong><span>Hindi horror, animated</span></div></div>
<div class="actions"><button class="btn" id="share-btn" type="button">Share</button><button class="btn" id="copy-btn" type="button">Link copy karo</button><a class="btn" href="{esc(v['url'])}" target="_blank" rel="noopener">Facebook par dekho</a></div></div>
<div class="desc-box" id="desc-box">
<p class="desc-meta">{esc(((str(v['views'])+' views · ') if v.get('views') is not None else '')+nice(v.get('date',''))+((' · '+v['category']) if v.get('category') else ''))}</p>
<p class="desc-text" id="desc-text">{d}</p>
<button class="desc-toggle" id="desc-toggle" type="button" hidden>Aur dikhao</button>
{('<div class="tags">'+tags+'</div>') if tags else ''}
<p class="desc-foot">Views Facebook ke asal views hain. <span id="site-views"></span></p></div>
</div>
<aside class="watch-side" aria-label="Aur kahaaniyan"><h2 class="side-title">Aage dekho</h2><div id="upnext" class="upnext">{"".join(mini(x) for x in videos if x["slug"]!=slug)[:60000]}</div></aside>
</div></main>"""
    doc=page_doc(f"{esc(v['title'])} | FableNow Hindi Horror","","watching",f' data-slug="{esc(slug)}" data-title="{esc(v["title"])}"',main,head,'<script src="/videos.js" defer></script><script src="/watch.js" defer></script>')
    open(os.path.join(ROOT,"watch",slug+".html"),"w").write(doc)
# 404
nf='<main class="main"><div class="page-msg"><h1>Ye page nahi mila</h1><p>Kahani kahin aur chali gayi. Home par wapas jao aur doosri kahani chuno.</p><a class="btn btn-primary" href="/">Home par jao</a></div></main>'
open(os.path.join(ROOT,"404.html"),"w").write(page_doc("Page nahi mila | FableNow","","",'',nf,'<meta name="robots" content="noindex,follow">'))
# sitemaps
last=videos[0].get("date","") if videos else datetime.date.today().isoformat()
urls=[f"  <url><loc>{SITE}/</loc><lastmod>{last}</lastmod></url>"]
for v in videos: urls.append(f"  <url><loc>{SITE}/watch/{v['slug']}</loc><lastmod>{v.get('date',last)}</lastmod></url>")
open(os.path.join(ROOT,"sitemap.xml"),"w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"\n".join(urls)+"\n</urlset>\n")
vent=[]
for v in videos:
    vent.append(f"""  <url><loc>{SITE}/watch/{v['slug']}</loc>
    <video:video><video:thumbnail_loc>{absu(v.get("thumbnail"))}</video:thumbnail_loc>
    <video:title>{esc(v['title'])}</video:title><video:description>{esc(v.get('description',''))}</video:description>
    <video:player_loc>{esc(embed(v['url']))}</video:player_loc>
    {("<video:duration>"+str(dsec(v.get("duration")))+"</video:duration>") if v.get("duration") else ""}<video:publication_date>{v.get('date','')}</video:publication_date></video:video></url>""")
open(os.path.join(ROOT,"video-sitemap.xml"),"w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n'+"\n".join(vent)+"\n</urlset>\n")
open(os.path.join(ROOT,"robots.txt"),"w").write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\nSitemap: {SITE}/video-sitemap.xml\n")
# home schema refresh
graph=[{"@type":"WebSite","name":"FableNow","url":SITE+"/","description":"Hindi horror kahaaniyan, animated. Kuch kahaniyan sirf raat ko sunai jaati hain.","inLanguage":"hi","sameAs":[FB],
"potentialAction":{"@type":"SearchAction","target":SITE+"/?q={search_term_string}","query-input":"required name=search_term_string"}},
{"@type":"Organization","name":"FableNow","url":SITE+"/","logo":SITE+"/assets/storyteller.jpg","sameAs":[FB]}]
for v in videos:
    graph.append({"@type":"VideoObject","name":v["title"],"description":v.get("description",v["title"]),"thumbnailUrl":[absu(v.get("thumbnail"))],"uploadDate":v.get("date",""),**({"duration":iso(v["duration"])} if v.get("duration") else {}),"contentUrl":v["url"],"embedUrl":embed(v["url"]),"url":f"{SITE}/watch/{v['slug']}","inLanguage":"hi","publisher":{"@type":"Organization","name":"FableNow","logo":{"@type":"ImageObject","url":SITE+"/assets/storyteller.jpg"}}})
ipath=os.path.join(ROOT,"index.html"); h=open(ipath).read()
schema=json.dumps({"@context":"https://schema.org","@graph":graph},ensure_ascii=False)
h=re.sub(r"(<!-- SCHEMA:START -->).*?(<!-- SCHEMA:END -->)",lambda m:m.group(1)+'\n<script type="application/ld+json">'+schema+"</script>\n"+m.group(2),h,flags=re.S)
lst="<noscript><nav aria-label=\"Saari videos\"><ul>"+"".join(f'<li><a href="/watch/{v["slug"]}">{esc(v["title"])}</a></li>' for v in videos)+"</ul></nav></noscript>"
h=re.sub(r"(<!-- LIST:START -->).*?(<!-- LIST:END -->)",lambda m:m.group(1)+lst+m.group(2),h,flags=re.S)
h=re.sub(r"(<!-- SHELL:START -->).*?(<!-- SHELL:END -->)",lambda m:m.group(1)+"\n"+shell()+"\n"+m.group(2),h,flags=re.S)
open(ipath,"w").write(h)
print(f"built {len(videos)} watch page(s), sitemaps, schema")
