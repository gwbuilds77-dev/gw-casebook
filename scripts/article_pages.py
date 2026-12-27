"""Generate readable article HTML under the existing Pages assets bundle."""
import json
import re
from html import escape
from pathlib import Path


def metadata(url, schema):
    data = json.dumps({"@context": "https://schema.org", **schema}, ensure_ascii=False)
    data = data.replace("<", r"\u003c")
    return (f'<link rel="canonical" href="{escape(url)}">\n'
            f'<script type="application/ld+json">{data}</script>')


def reading_links(case, by_id):
    # Keep T003 ranking intact. Never imply that fallback links share a topic.
    if case["is_example"]:
        return []
    picks = {entry["id"]: "同主題" for entry in case["related"]}
    for other in sorted(by_id.values(), key=lambda c: c["category"] != case["category"]):
        if len(picks) >= 3:
            break
        if other["id"] != case["id"] and not other["is_example"]:
            picks.setdefault(other["id"], "延伸閱讀")
    return [f'<li>{label} · <a href="{key}.html">{escape(by_id[key]["title"])}</a></li>'
            for key, label in picks.items()]


def static_article(case, by_id):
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
    takeaways = case.get("reader_takeaways")
    if takeaways:
        parts.append('<section class="reader-takeaways"><h2>讀完，帶走這三件事</h2><dl>')
        icons = {"proven": '<svg class="lucide lucide--sm takeaway-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>', "not_proven": '<svg class="lucide lucide--sm takeaway-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>',
                 "first_step": '<svg class="lucide lucide--sm takeaway-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/></svg>'}
        for label, key in [("證明了什麼", "proven"), ("還不能證明什麼", "not_proven"),
                           ("自己能試的第一步", "first_step")]:
            parts.append(f'<div><dt>{icons[key]}{label}</dt><dd>{escape(takeaways[key])}</dd></div>')
        parts.append("</dl>")
        if takeaways.get("prompt"):
            parts.append('<h3><svg class="lucide lucide--sm takeaway-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>可以直接複製的問法 <span class="takeaway-badge"><svg class="lucide lucide--xs takeaway-badge-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 3h6"/><path d="M10 3v5.5L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3L14 8.5V3"/><path d="M7.2 15h9.6"/></svg>經 AI 實測至合格</span></h3>'
                         f'<p class="takeaway-prompt">{escape(takeaways["prompt"])}</p>'
                         f'<p class="takeaway-note">{escape(takeaways["prompt_tested"]["date"])} 以 '
                         f'{escape(takeaways["prompt_tested"]["model"])} 用合成情境實測合格：'
                         '缺關鍵資料時應先問或寫「未確認」，不自行補數字、法條或連結。'
                         '貼上前先遮掉個資，送出前自己核對。</p>')
        parts.append("</section>")
    for title, key in [("摘要", "claim_summary"), ("關鍵證據", "evidence_quote_and_data"),
                       ("常見誤區", "dumb_approach"), ("更好的做法", "smart_takeaway"),
                       ("限制與風險", "limitations_and_risks")]:
        parts.append(f'<h2>{title}</h2><p>{escape(case[key])}</p>')
    links = reading_links(case, by_id)
    if links:
        parts.extend(['<nav aria-label="更多案例"><h2>更多案例</h2><ul>', *links, '</ul></nav>'])
    if case.get("source_url"):
        parts.append(f'<a href="{escape(case["source_url"])}" target="_blank" rel="noopener noreferrer">'
                     f'{escape(case.get("source_label") or "查看來源")}</a>')
    return "\n".join(parts + ["</article>"])


def build_articles(root: Path, cases, site):
    template = (root / "index.template.html").read_text(encoding="utf-8")
    home_title = re.search(r"<title>(.*?)</title>", template)[1]
    home_summary = re.search(r'name="description"\s+content="([^"]*)"', template)[1]
    folder = root / "assets/articles"
    folder.mkdir(parents=True, exist_ok=True)
    by_id = {case["id"]: case for case in cases}
    publisher = {"@type": "Organization", "name": "GW Casebook", "url": site,
                 "logo": site + "assets/brand/apple-touch-icon.png"}
    graph = {"@graph": [{"@type": "WebSite", "name": "GW Casebook", "url": site,
                         "inLanguage": "zh-Hant", "publisher": {"@id": site + "#org"}},
                        {**publisher, "@id": site + "#org"}]}
    links = ['<nav class="container static-story" id="article-index" aria-label="案例索引">',
             "<h2>案例索引</h2><ul>"]
    llms = ["# GW Casebook", "", "> 經人工查證的繁體中文 AI 案例庫，整理證據、限制與實作經驗。",
            "", "## 案例", ""]
    urls = [(site, max((c["verified_date"] or c["date"] for c in cases), default=""))]
    head = template.split("<body>", 1)[0]

    for case in cases:
        filename = case["id"] + ".html"
        url = site + "assets/articles/" + filename
        modified = case["verified_date"] or case["date"]
        urls.append((url, modified))
        links.append(f'<li><a href="./assets/articles/{filename}">{escape(case["title"])}</a></li>')
        label = " ".join(case["title"].splitlines())
        label = re.sub(r"([\\\[\]])", r"\\\1", label)
        llms.append(f"- [{label}]({url})")
        title = case["title"] + " · GW Casebook"
        summary = case["claim_summary"]
        image = site + case.get("share_card", "assets/og-image.png")
        schema = {"@type": "Article",
                  "headline": case["title"], "description": summary, "inLanguage": "zh-Hant",
                  "mainEntityOfPage": url, "image": image,
                  "publisher": publisher, "author": publisher, "dateModified": modified}
        if case.get("published_at"):
            schema["datePublished"] = case["published_at"]
        page = head.replace('href="./', 'href="../../').replace('src="./', 'src="../../')
        page = re.sub(r"<title>.*?</title>", lambda _: f"<title>{escape(title)}</title>", page)
        for key, value in {"description": summary, "og:title": title, "og:type": "article",
                           "og:image": image, "twitter:image": image, "og:url": url, "og:description": summary, "twitter:title": title,
                           "twitter:description": summary}.items():
            pattern = rf'((?:name|property)="{key}"\s+content=")[^"]*"'
            page = re.sub(pattern, lambda m: m[1] + escape(value) + '"', page)
        page = page.replace("</head>", metadata(url, schema) + "</head>")
        page += (f'<body class="static-mode" data-home-title="{home_title}" '
                 f'data-home-summary="{home_summary}">' + static_article(case, by_id)
                 + '<script type="module" src="../../app.js"></script></body></html>')
        (folder / filename).write_text(page, encoding="utf-8")

    links.append("</ul></nav>")
    home = template.replace("<!-- article-index -->", "\n".join(links))
    home = home.replace("</head>", metadata(site, graph) + "</head>")
    (root / "index.html").write_text(home, encoding="utf-8")
    (root / "llms.txt").write_text("\n".join(llms) + "\n", encoding="utf-8")
    sitemap = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0">' + "".join(
        f"<url><loc>{escape(url)}</loc><lastmod>{modified}</lastmod></url>"
        for url, modified in urls) + "</urlset>"
    for path in ("sitemap.xml", "assets/sitemap.xml"):
        (root / path).write_text(sitemap, encoding="utf-8")
