"""Build and smoke-test the Pages site offline: python3 -m unittest discover -s tests -v."""

import datetime as dt
import json
import shutil
import struct
import re
import subprocess
import sys
import tempfile
import threading
import unittest
from email.utils import parsedate_to_datetime
from functools import partial
from html.parser import HTMLParser
from http.client import HTTPConnection
from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://gwbuilds77-dev.github.io"
SITE = ORIGIN + "/gw-casebook/"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.ids = []
        self.targets = set()
        self.resources = set()
        self.feeds = []
        self.categories = set()
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if "id" in attr:
            self.ids.append(attr["id"])
        if "data-category" in attr:
            self.categories.add(attr["data-category"])
        for key in ("for", "aria-labelledby", "aria-describedby", "aria-controls"):
            self.targets.update(attr.get(key, "").split())
        if tag == "link" and attr.get("type") == "application/rss+xml":
            self.feeds.append(urljoin(SITE, attr["href"]))
        if tag == "script" or (tag == "link" and attr.get("rel") == "stylesheet"):
            href = attr.get("src") or attr.get("href")
            if href and not urlsplit(href).scheme:
                self.resources.add(urljoin(SITE, href))


class SiteTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Use fresh output paths. A leftover cases.json or feed.xml must not mask
        # a broken build, and running these tests must not modify the checkout.
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        site = Path(tmp.name) / "gw-casebook"
        shutil.copytree(ROOT / "data/cases", site / "data/cases")
        shutil.copytree(ROOT / "assets", site / "assets", ignore=shutil.ignore_patterns("feed.xml"))
        for name in ("index.template.html", "app.js", "styles.css"):
            shutil.copyfile(ROOT / name, site / name)
        subprocess.run([sys.executable, ROOT / "scripts/validate_cases.py", "--build"],
                       cwd=site, check=True)
        handler = partial(QuietHandler, directory=tmp.name)
        server = HTTPServer(("127.0.0.1", 0), handler)
        cls.addClassCleanup(server.server_close)
        cls.server = server
        thread = threading.Thread(target=server.serve_forever, args=(0.05,), daemon=True)
        thread.start()
        cls.addClassCleanup(thread.join)
        cls.addClassCleanup(server.shutdown)
        cls.site = site
        cls.index = json.loads((site / "data/cases.json").read_text(encoding="utf-8"))
        cls.cases = cls.index["cases"]

    def get(self, href):
        # Check the production subpath but only ever request the local test site.
        self.assertTrue(href.startswith(SITE), href)
        conn = HTTPConnection(*self.server.server_address, timeout=5)
        try:
            conn.request("GET", href.removeprefix(ORIGIN))
            response = conn.getresponse()
            self.assertEqual(response.status, 200, href)
            return response.read()
        finally:
            conn.close()

    def test_page_and_assets(self):
        html = self.get(SITE)
        page = Page(html.decode("utf-8"))
        self.assertEqual(len(page.ids), len(set(page.ids)), "duplicate HTML id")
        self.assertFalse(page.targets - set(page.ids))
        self.assertFalse({c["category"] for c in self.cases} - page.categories)
        self.assertEqual(page.feeds, [SITE + "assets/feed.xml"])
        for name in ("styles.css", "app.js"):
            self.assertIn(SITE + name, page.resources)
        for url in page.resources:
            self.assertTrue(self.get(url), url)
        self.assertEqual(json.loads(self.get(SITE + "data/cases.json")), self.index)
        self.assertTrue(self.cases, "empty case archive")
        self.assertEqual(self.get(SITE + "?case=" + self.cases[0]["id"]), html)

    def test_index_and_order(self):
        def order(record):
            stamp = record.get("published_at")
            time = float("-inf")
            if stamp:
                time = dt.datetime.fromisoformat(stamp.strip().replace("Z", "+00:00")).timestamp()
            return record.get("verified_date") or record["date"], time, record["date"]

        files = (self.site / "data/cases").glob("*.json")
        raw = [json.loads(p.read_text(encoding="utf-8")) for p in files]
        self.assertEqual(self.index["count"], len(raw))
        self.assertEqual(len({c["id"] for c in raw}), len(raw))
        # Equal sort keys use ascending id, independent of filesystem order.
        expected = sorted(sorted(raw, key=lambda c: c["id"]), key=order, reverse=True)
        self.assertEqual([c["id"] for c in self.cases], [c["id"] for c in expected])
        for record, source in zip(self.cases, expected):
            with self.subTest(case=record["id"]):
                for field in ("title", "category", "claim_summary", "evidence_quote_and_data",
                              "dumb_approach", "smart_takeaway", "limitations_and_risks"):
                    self.assertEqual(record[field], source[field].strip(), field)
                self.assertEqual(record["evidence_type"], source.get("evidence_type", "未分類"))
                if not record.get("is_example"):
                    self.assertEqual(record["source_url"], source["source_url"].strip())
                self.assertEqual(len(record["story_blocks"]), len(source.get("story_blocks") or []))
                self.assertEqual(record["reader_takeaways"], source.get("reader_takeaways"))

    def test_story_images(self):
        for case in self.cases:
            for block in case["story_blocks"]:
                if block["type"] != "image":
                    continue
                with self.subTest(case=case["id"], src=block["src"]):
                    image = self.get(urljoin(SITE, block["src"]))
                    self.assertEqual(image[:4] + image[8:12], b"RIFFWEBP")
                    self.assertEqual(int.from_bytes(image[4:8], "little") + 8, len(image))
                    self.assertLessEqual(len(image), 300 * 1024)
                    for field in ("alt", "credit", "caption", "credit_url"):
                        self.assertTrue(block[field].strip(), field)
                    self.assertIs(type(block["width"]), int)
                    self.assertIs(type(block["height"]), int)
                    self.assertTrue(0 < block["width"] <= 1200)
                    self.assertGreater(block["height"], 0)

    def test_article_pages(self):
        from html import escape
        sitemap = ElementTree.fromstring(self.get(SITE + "assets/sitemap.xml"))
        urls = {node.text for node in sitemap.findall(".//{*}loc")}
        self.assertEqual(len(urls), len(self.cases) + 1)
        for case in self.cases:
            url = SITE + "assets/articles/" + case["id"] + ".html"
            self.assertIn(url, urls)
            html = self.get(url).decode()
            self.assertIn(f'<link rel="canonical" href="{url}">', html)
            self.assertIn(f'<meta property="og:url" content="{url}"', html)
            self.assertIn('<h1>' + escape(case["title"]) + '</h1>', html)
            self.assertIn(escape(case["claim_summary"]), html)
            schema = json.loads(html.split('type="application/ld+json">')[1].split("</script>")[0])
            self.assertEqual(schema["headline"], case["title"])
            self.assertEqual(schema["mainEntityOfPage"], url)

    def test_discovery(self):
        home = self.get(SITE).decode()
        self.assertEqual(home.count(f'<link rel="canonical" href="{SITE}">'), 1)
        graph = json.loads(home.split('type="application/ld+json">')[1].split("</script>")[0])
        self.assertEqual({n["@type"] for n in graph["@graph"]}, {"WebSite", "Organization"})
        expected = [SITE + "assets/articles/" + c["id"] + ".html" for c in self.cases]
        links = re.findall(r'<a href="(\./assets/articles/[^"]+)"', home)
        self.assertEqual([urljoin(SITE, link) for link in links], expected)
        llms = self.get(SITE + "llms.txt").decode()
        self.assertEqual(re.findall(r"\]\((https://[^)]+)\)", llms), expected)
        xml = self.get(SITE + "sitemap.xml")
        self.assertEqual(xml, self.get(SITE + "assets/sitemap.xml"))
        dates = [c["verified_date"] or c["date"] for c in self.cases]
        self.assertEqual([n.text for n in ElementTree.fromstring(xml).findall(".//{*}lastmod")],
                         [max(dates), *dates])

    def test_static_reader(self):
        official = {c["id"] for c in self.cases if not c["is_example"]}
        for case in self.cases:
            html = self.get(SITE + "assets/articles/" + case["id"] + ".html").decode()
            for unwanted in ("正在載入案例索引", 'id="cases-grid"', 'id="case-dialog"', 'id="feed-link"'):
                self.assertNotIn(unwanted, html)
            schema = json.loads(html.split('type="application/ld+json">')[1].split("</script>")[0])
            self.assertEqual(schema["dateModified"], case["verified_date"] or case["date"])
            self.assertEqual(schema["author"]["name"], "GW Casebook")
            self.assertEqual(schema["publisher"]["url"], SITE)
            self.get(schema["publisher"]["logo"])
            links = re.findall(r'<a href="([a-z0-9-]+)\.html">', html)
            ranked = [r["id"] for r in case["related"]]
            self.assertEqual(links[:len(ranked)], ranked)
            self.assertEqual(len(links), len(set(links)))
            self.assertTrue(set(links) <= official - {case["id"]})
            count = 0 if case["is_example"] else min(3, len(official) - 1)
            self.assertEqual(len(links), count)


    def test_share_cards(self):
        cards = [c.get("share_card") for c in self.cases]
        if not any(cards):
            self.skipTest("Preview without card renderer")
        self.assertEqual(len(set(cards)), len(self.cases))
        for case in self.cases:
            image = SITE + case["share_card"]
            png = self.get(image)
            self.assertEqual(png[:8], b"\x89PNG\r\n\x1a\n")
            self.assertEqual(struct.unpack(">II", png[16:24]), (1200, 630))
            html = self.get(SITE + "assets/articles/" + case["id"] + ".html").decode()
            for key in ("og:image", "twitter:image"):
                self.assertRegex(html, rf'"{key}"\s+content="{re.escape(image)}"')
            schema = json.loads(html.split('type="application/ld+json">')[1].split("</script>")[0])
            self.assertEqual(schema["image"], image)

    def test_milestones(self):
        from html import escape
        for case in self.cases:
            if not case["updates"]:
                continue
            html = self.get(SITE + "assets/articles/" + case["id"] + ".html").decode()
            for entry in case["updates"]:
                self.assertIn(escape(entry["summary"]), html)
                self.assertIn(escape(entry["source_url"]), html)

    def test_invalid_milestones(self):
        sys.path.insert(0, str(ROOT / "scripts"))
        try:
            from validate_cases import validate_updates
        finally:
            sys.path.pop(0)
        valid = dict(date="2026-12-24", summary="事件", source_url="https://example.org/")
        for invalid in [None, {}, [1], [{}], [dict(valid, date="2026-02-30")],
                        [dict(valid, source_url="file:///bad")], [dict(valid, summary=" ")],
                        [valid, dict(valid, date="2025-01-01")]]:
            errors = []
            validate_updates(invalid, "test", errors)
            self.assertTrue(errors, invalid)

    def test_reader_takeaways(self):
        from html import escape
        shown = [c for c in self.cases if c["reader_takeaways"]]
        self.assertTrue(shown, "trial takeaways missing")
        for case in shown:
            html = self.get(SITE + "assets/articles/" + case["id"] + ".html").decode()
            self.assertIn("讀完，帶走這三件事", html)
            for key in ("proven", "not_proven", "first_step"):
                self.assertIn(escape(case["reader_takeaways"][key]), html)
            if case["reader_takeaways"].get("prompt"):
                self.assertIn(escape(case["reader_takeaways"]["prompt"]), html)
                self.assertIn("經 AI 實測至合格", html)
                self.assertIn("用合成情境實測合格", html)
                self.assertIn(case["reader_takeaways"]["prompt_tested"]["model"], html)
                self.assertIn(case["reader_takeaways"]["prompt_tested"]["date"], html)
        for case in self.cases:
            if not case["reader_takeaways"]:
                html = self.get(SITE + "assets/articles/" + case["id"] + ".html").decode()
                self.assertNotIn("讀完，帶走這三件事", html)
                break

    def test_invalid_reader_takeaways(self):
        sys.path.insert(0, str(ROOT / "scripts"))
        try:
            from validate_cases import validate_reader_takeaways
        finally:
            sys.path.pop(0)
        valid = dict(proven="a", not_proven="b", first_step="c")
        errors = []
        self.assertEqual(validate_reader_takeaways(valid, "test", errors), valid)
        self.assertFalse(errors)
        self.assertIsNone(validate_reader_takeaways(None, "test", errors))
        tested = {"model": "Muse", "date": "2026-12-27"}
        errors = []
        self.assertEqual(
            validate_reader_takeaways(dict(valid, prompt="p", prompt_tested=tested), "test", errors),
            dict(valid, prompt="p", prompt_tested=tested))
        self.assertFalse(errors)
        for invalid in ["x", {}, dict(valid, extra="x"), dict(valid, proven=" "),
                        {k: v for k, v in valid.items() if k != "not_proven"},
                        dict(valid, prompt="x" * 501), dict(valid, first_step="x" * 261),
                        dict(valid, prompt="p"),  # prompt without test record
                        dict(valid, prompt_tested=tested),  # test record without prompt
                        dict(valid, prompt="p", prompt_tested={"model": "Muse"}),
                        dict(valid, prompt="p", prompt_tested={"model": " ", "date": "2026-12-27"}),
                        dict(valid, prompt="p", prompt_tested={"model": "Muse", "date": "2026-02-30"})]:
            errors = []
            validate_reader_takeaways(invalid, "test", errors)
            self.assertTrue(errors, invalid)

    def test_feed(self):
        channel = ElementTree.fromstring(self.get(SITE + "assets/feed.xml")).find("channel")
        self.assertEqual(channel.findtext("link"), SITE)
        items = channel.findall("item")
        self.assertEqual(len(items), len(self.cases))
        for item, case in zip(items, self.cases):
            with self.subTest(case=case["id"]):
                link = SITE + "?case=" + case["id"]
                self.assertEqual(item.findtext("link"), SITE + "assets/articles/" + case["id"] + ".html")
                self.assertEqual(item.findtext("guid"), link)
                self.assertEqual(item.findtext("title"), case["title"])
                self.assertEqual(item.findtext("description"), case["claim_summary"])
                self.assertEqual(item.findtext("category"), case["category"])
                published = parsedate_to_datetime(item.findtext("pubDate"))
                self.assertIsNotNone(published.tzinfo)
                if case.get("published_at"):
                    stamp = dt.datetime.fromisoformat(case["published_at"].replace("Z", "+00:00"))
                    self.assertEqual(published, stamp.replace(microsecond=0))
                else:
                    taipei = dt.timezone(dt.timedelta(hours=8))
                    date = case.get("verified_date") or case["date"]
                    self.assertEqual(published.astimezone(taipei).date().isoformat(), date)
