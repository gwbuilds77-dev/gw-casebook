"""Optional local Chromium smoke test (not part of the stdlib unittest suite).

Build with python3 scripts/validate_cases.py --build, then run:
  python3 tests/browser_ui.py [--chromium /path/to/chromium]

Requires Playwright in the development environment only; no website dependency.
"""
import argparse
import json
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium", help="Use an installed Chromium executable")
    args = parser.parse_args()
    index = json.loads((ROOT / "data/cases.json").read_text())
    story = next(c["id"] for c in index["cases"] if c.get("reader_takeaways") and c.get("story_blocks"))
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}"

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=args.chromium, args=["--no-sandbox", "--disable-dev-shm-usage"])
            def open_page(theme, *, mobile=False, reduced=False):
                page = browser.new_page(
                    viewport={"width": 390 if mobile else 1440, "height": 844 if mobile else 1000},
                    color_scheme=theme, is_mobile=mobile, has_touch=mobile,
                    reduced_motion="reduce" if reduced else "no-preference",
                )
                # The test is self-contained and does not request external fonts or images.
                page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url + "/") else route.abort())
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(url, wait_until="domcontentloaded")
                expect(page.locator(".case-card").first).to_be_visible()
                return page, errors

            for theme in ("light", "dark"):
                page, errors = open_page(theme)
                card = page.locator(".case-card").first
                card.scroll_into_view_if_needed()
                page.wait_for_timeout(400)
                card.hover(position={"x": 100, "y": 100})
                expect(card).to_have_class(re.compile(r"\bis-tilting\b"))
                expect(card).not_to_have_class(re.compile(r"\bis-tilting\b"))
                expect(card).to_have_css("transform", "none")
                # Expanded summaries keep their text plane stationary even
                # while the pointer-following light is active.
                summary = page.locator(".case-card .summary-toggle:visible").first
                if summary.get_attribute("aria-expanded") != "true":
                    summary.click()
                expanded = summary.locator("xpath=ancestor::article")
                expect(expanded).to_have_class(re.compile(r"\bsummary-expanded\b"))
                expect(expanded).not_to_have_class(re.compile(r"\bsummary-expanding\b"))
                expanded.hover(position={"x":100,"y":100})
                expect(expanded).to_have_css("transform", "none")
                assert expanded.evaluate("(e)=>getComputedStyle(e).translate.split(' ').every(v=>parseFloat(v)===0)")
                page.mouse.move(5, 5)
                save = page.locator("[data-save]").first
                save.click()
                expect(save).to_have_attribute("aria-pressed", "true")
                page.locator("[data-pair]").first.click()
                expect(page.locator(".pair-selected-chip")).to_have_count(1)
                page.locator("[data-pair]").nth(1).click()
                expect(page.locator(".pair-selected-chip")).to_have_count(2)
                expect(page.locator("#pair-start")).to_be_enabled()
                expect(page.locator(".discovery-flight")).to_have_count(0)
                page.locator("#pair-start").click()
                expect(page.locator("#pair-dialog")).to_be_visible()
                page.locator("#pair-close").click()
                page.locator("[data-remove-pair]").first.click()
                expect(page.locator(".pair-selected-chip")).to_have_count(1)
                expect(page.locator("[data-remove-pair]").first).to_be_focused()
                page.locator("#pair-clear").click()
                expect(page.locator("#pair-bar")).to_be_hidden()

                page.locator(f'.case-card[data-case-id="{story}"] .case-card__title a').click()
                expect(page.locator("#case-dialog")).to_be_visible()
                page.locator('[data-reader-jump="takeaways"]').click()
                expect(page.locator('[data-reader-jump="takeaways"]')).to_have_attribute("aria-current", "location")
                page.locator('[data-reader-jump="evidence"]').click()
                expect(page.locator('[data-reader-jump="evidence"]')).to_have_attribute("aria-current", "location")
                page.keyboard.press("Escape")
                expect(page.locator("#case-dialog")).to_be_hidden()

                page.locator("#theme-toggle").click()
                next_theme = "light" if theme == "dark" else "dark"
                expect(page.locator("html")).to_have_attribute("data-theme", next_theme)
                page.locator("#theme-toggle").click()
                page.locator("#theme-toggle").click()
                expect(page.locator("html")).to_have_attribute("data-theme", next_theme)
                assert not errors, errors
                page.close()
                print(theme, "desktop interactions passed")

            for theme in ("light", "dark"):
                page, errors = open_page(theme, mobile=True)
                assert len(page.locator(".discovery").evaluate("(e)=>getComputedStyle(e).gridTemplateColumns").split()) == 1
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                toggle = page.locator(".case-card .summary-toggle:visible").first
                toggle.tap()
                expect(toggle).to_have_attribute("aria-expanded", "true")
                toggle.tap()
                expect(toggle).to_have_attribute("aria-expanded", "false")
                assert not errors, errors
                page.close()
                print(theme, "mobile interactions passed")

            page, errors = open_page("dark", reduced=True)
            card = page.locator(".case-card").first
            card.hover(position={"x": 100, "y": 100})
            expect(card).to_have_css("transform", "none")
            page.locator("[data-pair]").first.click()
            expect(page.locator(".pair-selected-chip")).to_have_count(1)
            expect(page.locator(".discovery-flight")).to_have_count(0)
            page.locator("#theme-toggle").click()
            expect(page.locator("html")).to_have_attribute("data-theme", "light")
            assert not errors, errors
            browser.close()
            print("Reduced motion passed")
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
