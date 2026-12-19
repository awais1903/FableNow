#!/usr/bin/env python3
"""FableNow videos.json mein asal Facebook views update karo.
Usage: python3 tools/update-views.py
facebook-cli pages posts list se har video ke lifetime views leta hai
(permalink match), videos.json mein views + views_updated likhta hai.
Fake number kabhi nahi — data na mile to purana rehta hai."""
import json, subprocess, datetime, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE_ID = "1542038372326367"  # FableNow Facebook Page
def main():
    out = subprocess.run(
        ["/opt/hatch/bin/facebook-cli", "pages", "posts", "list",
         "--page-id", PAGE_ID, "--fields", "views,engagements", "--limit", "10"],
        capture_output=True, text=True, timeout=120).stdout
    data = json.loads(out)
    views_by_url = {}
    for r in data.get("results", []):
        link = (r.get("permalink") or "").replace("https://facebook.com", "https://www.facebook.com")
        for m in r.get("metrics", []):
            if m.get("field") == "views" and m.get("availability") == "available":
                try:
                    views_by_url[link] = int(str(m.get("rendered_text", "")).replace(",", ""))
                except ValueError:
                    pass
    path = os.path.join(ROOT, "videos.json")
    videos = json.load(open(path))
    today = datetime.date.today().isoformat()
    changed = 0
    for v in videos:
        url = v.get("url", "")
        if url in views_by_url:
            if v.get("views") != views_by_url[url]:
                changed += 1
            v["views"] = views_by_url[url]
            v["views_updated"] = today
            print(v["title"][:50], "->", views_by_url[url], "views")
        else:
            print(v["title"][:50], "-> views data nahi mila, purana rakha")
    json.dump(videos, open(path, "w"), ensure_ascii=False, indent=2)
    print("Updated:", changed, "| Push to GitHub to go live.")
    return 0
if __name__ == "__main__":
    sys.exit(main())
