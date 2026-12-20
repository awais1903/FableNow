#!/usr/bin/env python3
"""Add a FableNow Facebook video to videos.json with auto-fetched thumbnail.
Usage: python3 tools/add-video.py <facebook-video-or-share-link> [--dry-run] [--title "..."]
Resolves share links + title via facebook-cli when available, fetches og:image
thumbnail, compresses it and saves it as assets/thumbs/<slug>.jpg (a real file, so Google can crawl it
and it never expires like signed Facebook CDN links)."""
import sys, json, re, subprocess, urllib.request, html, base64, io, datetime, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def run(cmd):
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=60).stdout
    except Exception:
        return ""
def resolve(url):
    if "/share/" in url:
        out = run(["/opt/hatch/bin/facebook-cli","link-sharing","decode-url","--url",url])
        m = re.search(r'"original_url":"([^"]+)"', out)
        if m: url = m.group(1).replace("\\/","/")
    title = ""
    out = run(["/opt/hatch/bin/facebook-cli","post","read","--url",url])
    m = re.search(r'"post_caption":"((?:[^"\\]|\\.)*)"', out)
    if m:
        try: title = json.loads('"'+m.group(1)+'"')
        except Exception: title = m.group(1)
    m = re.search(r'"url":"(https://facebook\.com/reel/[^"]+)"', out)
    if m: url = "https://www.facebook.com" + m.group(1).split("facebook.com",1)[1]
    return url, title
def fetch_duration(url, cli_out=""):
    # facebook-cli / page metadata se duration dhoondho; na mile to khaali
    for pat in [r'"duration"\s*:\s*"?(\d{1,2}:\d{2}(?::\d{2})?)"?',
                r'"video_duration"\s*:\s*(\d+)',
                r'"duration"\s*:\s*(\d+)',
                r'property="og:video:duration" content="(\d+)"',
                r'"length"\s*:\s*(\d+)']:
        m=re.search(pat, cli_out)
        if m:
            v=m.group(1)
            if ":" in v: return v
            sec=int(v); return f"{sec//60}:{sec%60:02d}" if sec<3600 else f"{sec//3600}:{(sec%3600)//60:02d}:{sec%60:02d}"
    try:
        req=urllib.request.Request(url, headers={"User-Agent":"facebookexternalhit/1.1"})
        page=urllib.request.urlopen(req, timeout=30).read().decode("utf-8","ignore")
        return fetch_duration(url, page) if page!=cli_out else ""
    except Exception:
        return ""
def iso_duration(d):
    parts=[int(x) for x in d.split(":")] if d else []
    if len(parts)==2: return f"PT{parts[0]}M{parts[1]}S"
    if len(parts)==3: return f"PT{parts[0]}H{parts[1]}M{parts[2]}S"
    return ""
def fetch_thumbnail(url, slug):
    req = urllib.request.Request(url, headers={"User-Agent":"facebookexternalhit/1.1"})
    page = urllib.request.urlopen(req, timeout=30).read().decode("utf-8","ignore")
    m = re.search(r'property="og:image" content="([^"]+)"', page)
    if not m: return ""
    img_url = html.unescape(m.group(1))
    data = urllib.request.urlopen(urllib.request.Request(img_url, headers={"User-Agent":"Mozilla/5.0"}), timeout=30).read()
    try:
        from PIL import Image
        im = Image.open(io.BytesIO(data)).convert("RGB"); im.thumbnail((800,450))
        buf = io.BytesIO(); im.save(buf,"JPEG",quality=72,optimize=True); data = buf.getvalue()
    except Exception:
        pass
    os.makedirs(os.path.join(ROOT,"assets","thumbs"), exist_ok=True)
    open(os.path.join(ROOT,"assets","thumbs",slug+".jpg"),"wb").write(data)
    return "/assets/thumbs/"+slug+".jpg"
def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    title_override = ""
    if "--title" in sys.argv: title_override = sys.argv[sys.argv.index("--title")+1]
    if not args: print(__doc__); return 1
    raw=args[0]
    import urllib.parse as _u
    _h=_u.urlparse(raw).hostname or ""
    if not (_h=="fb.watch" or _h=="facebook.com" or _h.endswith(".facebook.com")):
        print("ERROR: sirf public Facebook video link accept hota hai:",raw); return 2
    url, title = resolve(raw)
    title = title_override or title or "FableNow Video"
    slug=re.sub(r"[^a-z0-9]+","-",title.lower()).strip("-")[:70] or "fable-now-video"
    thumb = "" if dry else fetch_thumbnail(url, slug)
    duration = ""
    if "--duration" in sys.argv: duration = sys.argv[sys.argv.index("--duration")+1]
    if not duration: duration = fetch_duration(url)
    slug=re.sub(r"[^a-z0-9]+","-",title.lower()).strip("-")[:70] or "fable-now-video"
    cat="Full Film"
    if "--category" in sys.argv: cat=sys.argv[sys.argv.index("--category")+1]
    desc=title+" — FableNow animated Hindi horror kahani. Kuch kahaniyan sirf raat ko sunai jaati hain."
    if "--description" in sys.argv: desc=sys.argv[sys.argv.index("--description")+1]
    m=re.search(r"/(?:reel|videos)/(\d+)",url)
    entry = {"id":slug,"slug":slug,"title":title,"description":desc,"url":url,
             "facebook_video_id":m.group(1) if m else "","category":cat,
             "tags":["Hindi horror story","bhoot ki kahani","animated horror"],
             "date": datetime.date.today().isoformat(),"featured":False,"status":"published"}
    if duration: entry["duration"] = duration
    if thumb: entry["thumbnail"] = thumb
    print(json.dumps({k:(v[:60]+"..." if k=="thumbnail" else v) for k,v in entry.items()}, ensure_ascii=False, indent=2))
    print("thumbnail auto-fetched:", bool(thumb), "| dry-run:", dry)
    if dry: return 0
    path = os.path.join(ROOT, "videos.json")
    videos = json.load(open(path)) if os.path.exists(path) else []
    if any(v.get("url")==url or (entry["facebook_video_id"] and v.get("facebook_video_id")==entry["facebook_video_id"]) for v in videos):
        print("Already in videos.json, not adding duplicate."); return 0
    videos.insert(0, entry)
    videos.sort(key=lambda v: v.get('date',''), reverse=True)
    json.dump(videos, open(path,"w"), ensure_ascii=False, indent=2)
    regenerate(videos)
    run(["python3",os.path.join(ROOT,"tools","build-site.py")])
    print("Added to videos.json. Push to GitHub to go live.")
    return 0
if __name__ == "__main__":
    sys.exit(main())

# --- schema/sitemap regeneration (newest first) ---
def regenerate(videos):
    import urllib.parse
    graph=[{"@type":"WebSite","name":"FableNow","url":"https://fablenow.netlify.app/","description":"Hindi horror kahaaniyan, animated. Kuch kahaniyan sirf raat ko sunai jaati hain.","inLanguage":"hi","sameAs":["https://www.facebook.com/fablenowstories/"]},
    {"@type":"Organization","name":"FableNow","url":"https://fablenow.netlify.app/","logo":"https://fablenow.netlify.app/assets/storyteller.jpg","sameAs":["https://www.facebook.com/fablenowstories/"]}]
    for v in videos:
        t=v.get("thumbnail","")
        thumb=t if t.startswith("http") else ("https://fablenow.netlify.app"+t if t.startswith("/") else "https://fablenow.netlify.app/assets/storyteller.jpg")
        graph.append({"@type":"VideoObject","name":v["title"],"description":v["title"]+" — FableNow Hindi horror kahani, animated.","thumbnailUrl":[thumb],"uploadDate":v.get("date",""),**({"duration":iso_duration(v["duration"])} if v.get("duration") else {}),"contentUrl":v["url"],"embedUrl":"https://www.facebook.com/plugins/video.php?href="+urllib.parse.quote(v["url"],safe="")+"&show_text=false","inLanguage":"hi","publisher":{"@type":"Organization","name":"FableNow","logo":{"@type":"ImageObject","url":"https://fablenow.netlify.app/assets/storyteller.jpg"}}})
    schema=json.dumps({"@context":"https://schema.org","@graph":graph},ensure_ascii=False)
    ipath=os.path.join(ROOT,"index.html"); h=open(ipath).read()
    h=re.sub(r"(<!-- SCHEMA:START -->).*?(<!-- SCHEMA:END -->)",r"\1\n<script type=\"application/ld+json\">"+schema.replace("\\","\\\\")+"</script>\n\\2",h,flags=re.S)
    open(ipath,"w").write(h)
    last=videos[0].get("date","") if videos else ""
    open(os.path.join(ROOT,"sitemap.xml"),"w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://fablenow.netlify.app/</loc><lastmod>'+last+'</lastmod></url>\n</urlset>\n')
