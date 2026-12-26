"""Generate readable article HTML under the existing Pages assets bundle."""
import json
import re
from html import escape
from pathlib import Path


def static_article(case):
    parts = ['<article class="static-story" id="static-story">',
             '<a href="../../">← GW Casebook</a>',
             f'<h1>{escape(case["title"])}</h1>',
             f'<p>{escape(case["category"])} · {escape(case["evidence_type"])}</p>']
    if case["updates"]:
        parts.append("<h2>案例進度</h2>")
        for entry in reversed(case["updates"]):
            parts.append(f'<p>{entry["date"]} · {escape(entry["summary"])} '
                         f'<a href="{escape(entry["source_url"])}" target="_blank" '
                         'rel="noopener noreferrer">來源</a></p>')
    for block in case.get("story_blocks", []):
        if block["type"] == "image":
            parts.append(
                f'<figure><img loading="lazy" src="../../{escape(block["src"])}" '
                f'alt="{escape(block.get("alt", ""))}"><figcaption>'
                f'{escape(block.get("caption", ""))} '
                f'<a href="{escape(block["credit_url"])}" target="_blank" rel="noopener noreferrer">'
                f'{escape(block["credit"])}</a></figcaption></figure>')
        else:
            tag = {"heading": "h2", "quote": "blockquote", "paragraph": "p"}[block["type"]]
            parts.append(f'<{tag}>{escape(block["text"].replace("**", ""))}</{tag}>')
    for title, key in [("摘要", "claim_summary"), ("關鍵證據", "evidence_quote_and_data"),
                       ("常見誤區", "dumb_approach"), ("更好的做法", "smart_takeaway"),
                       ("限制與風險", "limitations_and_risks")]:
        parts.append(f'<h2>{title}</h2><p>{escape(case[key])}</p>')
    if case.get("source_url"):
        parts.append(f'<a href="{escape(case["source_url"])}" target="_blank" rel="noopener noreferrer">'
                     f'{escape(case.get("source_label") or "查看來源")}</a>')
    return "\n".join(parts + ["</article>"])


def build_articles(root: Path, cases, site):
    template = (root / "index.html").read_text(encoding="utf-8")
    home_title = re.search(r"<title>(.*?)</title>", template)[1]
    home_summary = re.search(r'name="description"\s+content="([^"]*)"', template)[1]
    folder = root / "assets/articles"
    folder.mkdir(parents=True, exist_ok=True)
    urls = [site]
    for case in cases:
        filename = case["id"] + ".html"
        url = site + "assets/articles/" + filename
        urls.append(url)
        title = case["title"] + " · GW Casebook"
        summary = case["claim_summary"]
        image = site + case.get("share_card", "assets/og-image.png")
        schema = {"@context": "https://schema.org", "@type": "Article",
                  "headline": case["title"], "description": summary, "inLanguage": "zh-Hant",
                  "mainEntityOfPage": url, "image": image,
                  "publisher": {"@type": "Organization", "name": "GW Casebook"}}
        if case.get("published_at"):
            schema["datePublished"] = case["published_at"]
        data = json.dumps(schema, ensure_ascii=False).replace("<", r"\u003c")
        page = template.replace('href="./', 'href="../../').replace('src="./', 'src="../../')
        page = re.sub(r"<title>.*?</title>", lambda _: f"<title>{escape(title)}</title>", page)
        for key, value in {"description": summary, "og:title": title, "og:type": "article",
                           "og:image": image, "twitter:image": image, "og:url": url, "og:description": summary, "twitter:title": title,
                           "twitter:description": summary}.items():
            pattern = rf'((?:name|property)="{key}"\s+content=")[^"]*"'
            page = re.sub(pattern, lambda m: m[1] + escape(value) + '"', page)
        page = page.replace("</head>", f'<link rel="canonical" href="{url}">\n'
                            f'<script type="application/ld+json">{data}</script></head>')
        body = (f'<body class="static-mode" data-home-title="{home_title}" '
                f'data-home-summary="{home_summary}">')
        page = page.replace("<body>", body + static_article(case))
        (folder / filename).write_text(page, encoding="utf-8")
    sitemap = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0">' + "".join(
        f"<url><loc>{url}</loc></url>" for url in urls) + "</urlset>"
    (root / "assets/sitemap.xml").write_text(sitemap, encoding="utf-8")
