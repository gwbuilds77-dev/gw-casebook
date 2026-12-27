#!/usr/bin/env python3
"""Validate NoHype case JSON files and optionally build data/cases.json.

Uses only the Python standard library so CI and local preview require zero installs.
"""

from __future__ import annotations

import argparse
import datetime as dt
import email.utils
import json
import re
import sys
from pathlib import Path
from typing import Any
from urllib.parse import urlparse
from xml.sax.saxutils import escape as xml_escape

from topics import add_related, check_topics

SITE_URL = "https://gwbuilds77-dev.github.io/gw-casebook/"

ALLOWED_CATEGORIES = ("教育", "程式與開發", "AI 新聞", "其他")

REQUIRED_TEXT_FIELDS = (
    "id",
    "date",
    "category",
    "title",
    "claim_summary",
    "evidence_quote_and_data",
    "dumb_approach",
    "smart_takeaway",
    "limitations_and_risks",
)

OPTIONAL_TEXT_FIELDS = (
    "source_url",
    "video_url",
    "source_label",
    "evidence_type",
    "verified_date",
    "published_at",
)

OPTIONAL_LIST_FIELDS = ("tools", "tags", "entities", "legacy_tags")

ALLOWED_FIELDS = set(REQUIRED_TEXT_FIELDS) | set(OPTIONAL_TEXT_FIELDS) | set(OPTIONAL_LIST_FIELDS) | {"is_example", "story_blocks", "updates", "reader_takeaways"}

STORY_TEXT_TYPES = ("heading", "paragraph", "quote")
STORY_IMAGE_FIELDS = ("src", "alt", "caption", "credit", "credit_url")
IMAGE_SRC_PATTERN = re.compile(r"^assets/cases/([a-z0-9][a-z0-9-]*)/([a-z0-9][a-z0-9._-]*\.webp)$")
MAX_IMAGE_BYTES = 300 * 1024

ID_PATTERN = re.compile(r"^[a-z0-9][a-z0-9-]*$")
FILENAME_PATTERN = re.compile(r"^(\d{4}-\d{2}-\d{2})-([a-z0-9][a-z0-9-]*)\.json$")
ISO_DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def is_valid_iso_date(value: str) -> bool:
    if not ISO_DATE_PATTERN.match(value):
        return False
    try:
        dt.date.fromisoformat(value)
        return True
    except ValueError:
        return False


def is_valid_http_url(value: str) -> bool:
    parsed = urlparse(value)
    return parsed.scheme in ("http", "https") and bool(parsed.netloc) and not any(ch.isspace() for ch in value)


def validate_string_list(value: Any, field: str, path: Path, errors: list[str]) -> list[str]:
    if not isinstance(value, list):
        errors.append(f"{path}: '{field}' 必須是字串陣列。")
        return []
    cleaned: list[str] = []
    for idx, item in enumerate(value):
        if not isinstance(item, str) or not item.strip():
            errors.append(f"{path}: '{field}[{idx}]' 必須是非空字串。")
            continue
        cleaned.append(item.strip())
    return cleaned


def webp_size(data: bytes) -> tuple[int, int] | None:
    """Read the WebP canvas for layout, without decoding pixels or requiring Pillow."""
    if len(data) < 20 or data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        return None
    if int.from_bytes(data[4:8], "little") + 8 != len(data):
        return None
    kind = data[12:16]
    size = int.from_bytes(data[16:20], "little")
    if size > len(data) - 20:
        return None
    if kind == b"VP8 " and size >= 10 and data[23:26] == bytes.fromhex("9d012a"):
        width = int.from_bytes(data[26:28], "little") & 0x3FFF
        height = int.from_bytes(data[28:30], "little") & 0x3FFF
        return (width, height) if width and height else None
    if kind == b"VP8L" and size >= 5 and data[20] == 0x2F:
        bits = int.from_bytes(data[21:25], "little")
        return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    if kind == b"VP8X" and size == 10:
        return int.from_bytes(data[24:27], "little") + 1, int.from_bytes(data[27:30], "little") + 1
    return None


def validate_story_blocks(value: Any, case_id: str, cases_dir: Path, path: Path, errors: list[str]) -> list[dict[str, Any]]:
    """Validate optional magazine story blocks; returns normalized blocks."""
    if value is None:
        return []
    if not isinstance(value, list):
        errors.append(f"{path}: 'story_blocks' 必須是陣列。")
        return []
    # Repo root is two levels above data/cases; fall back to cwd for custom dirs.
    resolved = cases_dir.resolve()
    repo_root = resolved.parent.parent if resolved.parent.name == "data" else Path.cwd()
    normalized_blocks: list[dict[str, Any]] = []
    for idx, block in enumerate(value):
        label = f"story_blocks[{idx}]"
        if not isinstance(block, dict):
            errors.append(f"{path}: '{label}' 必須是物件。")
            continue
        block_type = block.get("type")
        if block_type in STORY_TEXT_TYPES:
            unknown = sorted(set(block.keys()) - {"type", "text"})
            if unknown:
                errors.append(f"{path}: '{label}' 包含未定義欄位：{', '.join(unknown)}")
            text = block.get("text")
            if not isinstance(text, str) or not text.strip():
                errors.append(f"{path}: '{label}.text' 必須是非空字串。")
                continue
            normalized_blocks.append({"type": block_type, "text": text.strip()})
        elif block_type == "image":
            unknown = sorted(set(block.keys()) - {"type", *STORY_IMAGE_FIELDS})
            if unknown:
                errors.append(f"{path}: '{label}' 包含未定義欄位：{', '.join(unknown)}")
            cleaned: dict[str, Any] = {"type": "image"}
            valid = True
            for field in STORY_IMAGE_FIELDS:
                field_value = block.get(field)
                if not isinstance(field_value, str) or not field_value.strip():
                    errors.append(f"{path}: '{label}.{field}' 必須是非空字串。")
                    valid = False
                else:
                    cleaned[field] = field_value.strip()
            if not valid:
                continue
            src = cleaned["src"]
            match = IMAGE_SRC_PATTERN.match(src)
            if not match or ".." in src:
                errors.append(
                    f"{path}: '{label}.src' 必須是 assets/cases/<id>/<檔名>.webp 相對路徑"
                    f"（禁 ..、禁 / 開頭、禁外部 URL、禁 .gif）（實際：{src!r}）。"
                )
                continue
            if match.group(1) != case_id:
                errors.append(f"{path}: '{label}.src' 的資料夾必須與案例 id '{case_id}' 一致。")
                continue
            if not is_valid_http_url(cleaned["credit_url"]):
                errors.append(f"{path}: '{label}.credit_url' 必須是有效的 http:// 或 https:// 網址。")
                continue
            image_path = repo_root / src
            if not image_path.is_file():
                errors.append(f"{path}: '{label}.src' 指向的圖片不存在：{src}")
                continue
            if image_path.stat().st_size > MAX_IMAGE_BYTES:
                errors.append(f"{path}: '{label}.src' 圖片超過 300 KB 上限：{src}")
                continue
            dimensions = webp_size(image_path.read_bytes())
            if not dimensions:
                errors.append(f"{path}: 無法讀取 WebP 圖片尺寸：{src}")
                continue
            if dimensions[0] > 1200:
                errors.append(f"{path}: 圖片寬度超過 1200 像素：{src}")
                continue
            cleaned["width"], cleaned["height"] = dimensions
            normalized_blocks.append(cleaned)
        else:
            errors.append(f"{path}: '{label}.type' 未定義（實際：{block_type!r}），僅允許 heading、paragraph、quote、image。")
    return normalized_blocks


def validate_updates(entries, path, errors):
    """Each milestone needs its own source. Input order is chronological."""
    if not isinstance(entries, list):
        errors.append(f"{path}: updates 必須是陣列")
        return []
    result = []
    for index, entry in enumerate(entries):
        prefix = f"{path}: updates[{index}]"
        if not isinstance(entry, dict) or set(entry) != {"date", "summary", "source_url"} or not all(
            isinstance(v, str) and v.strip() for v in entry.values()
        ):
            errors.append(f"{prefix} 請填入 date、summary、source_url 三個文字欄位")
            continue
        clean = {k: v.strip() for k, v in entry.items()}
        if not is_valid_iso_date(clean["date"]) or (result and clean["date"] < result[-1]["date"]):
            errors.append(f"{prefix} 請按時間先後填寫有效日期 YYYY-MM-DD")
        try:
            valid = is_valid_http_url(clean["source_url"])
        except ValueError:
            valid = False
        if not valid:
            errors.append(f"{prefix} 需要有效的 HTTP(S) 來源")
        result.append(clean)
    return result


TAKEAWAY_LIMITS = {"proven": 220, "not_proven": 220, "first_step": 260, "prompt": 500}
TAKEAWAY_KEYS = set(TAKEAWAY_LIMITS) | {"prompt_tested"}


def validate_reader_takeaways(value, path, errors):
    """Optional end-of-article block: what holds, what does not, first step.

    All three lines travel together so a case never shows a conclusion
    without its limit, or an action without either. The copyable prompt is
    an untested editorial draft and stays optional.
    """
    if value is None:
        return None
    if not isinstance(value, dict):
        errors.append(f"{path}: reader_takeaways 必須是物件。")
        return None
    unknown = sorted(set(value) - TAKEAWAY_KEYS)
    if unknown:
        errors.append(f"{path}: reader_takeaways 包含未定義欄位：{', '.join(unknown)}")
    cleaned = {}
    for field, limit in TAKEAWAY_LIMITS.items():
        item = value.get(field)
        if item is None and field == "prompt":
            continue
        if not isinstance(item, str) or not item.strip():
            errors.append(f"{path}: reader_takeaways.{field} 必須是非空字串。")
            continue
        item = item.strip()
        if len(item) > limit:
            errors.append(f"{path}: reader_takeaways.{field} 請控制在 {limit} 字以內（實際 {len(item)} 字）。")
        cleaned[field] = item
    tested = value.get("prompt_tested")
    if "prompt" in cleaned and tested is None:
        errors.append(f"{path}: reader_takeaways.prompt 必須附 prompt_tested（實測模型與日期），沒測過的問法不要上架。")
    if tested is not None:
        if "prompt" not in cleaned:
            errors.append(f"{path}: reader_takeaways.prompt_tested 只能跟 prompt 一起出現。")
        elif not isinstance(tested, dict) or set(tested) != {"model", "date"}:
            errors.append(f"{path}: reader_takeaways.prompt_tested 必須只有 model 與 date。")
        else:
            model, date = tested["model"], tested["date"]
            if not isinstance(model, str) or not model.strip() or len(model.strip()) > 60:
                errors.append(f"{path}: reader_takeaways.prompt_tested.model 必須是非空字串（60 字以內）。")
            elif not isinstance(date, str) or not ISO_DATE_PATTERN.fullmatch(date):
                errors.append(f"{path}: reader_takeaways.prompt_tested.date 必須是 YYYY-MM-DD。")
            else:
                try:
                    dt.date.fromisoformat(date)
                except ValueError:
                    errors.append(f"{path}: reader_takeaways.prompt_tested.date 不是有效日期。")
                else:
                    cleaned["prompt_tested"] = {"model": model.strip(), "date": date}
    return cleaned or None


def validate_case_file(path: Path) -> tuple[dict[str, Any] | None, list[str]]:
    errors: list[str] = []

    match = FILENAME_PATTERN.match(path.name)
    if not match:
        errors.append(f"{path}: 檔名格式必須為 YYYY-MM-DD-slug.json（slug 僅限小寫英數與連字號）。")
        return None, errors
    file_date, _file_slug = match.groups()

    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        errors.append(f"{path}: JSON 解析失敗（第 {exc.lineno} 行，第 {exc.colno} 欄）：{exc.msg}")
        return None, errors
    except OSError as exc:
        errors.append(f"{path}: 無法讀取檔案：{exc}")
        return None, errors

    if not isinstance(raw, dict):
        errors.append(f"{path}: 根節點必須是 JSON 物件。")
        return None, errors

    unknown_keys = sorted(set(raw.keys()) - ALLOWED_FIELDS)
    if unknown_keys:
        errors.append(f"{path}: 包含未定義欄位：{', '.join(unknown_keys)}")

    is_example = raw.get("is_example", False)
    if not isinstance(is_example, bool):
        errors.append(f"{path}: 'is_example' 若有填寫，必須是布林值（true 或 false）。")
        is_example = False

    normalized: dict[str, Any] = {"is_example": is_example}

    for field in REQUIRED_TEXT_FIELDS:
        value = raw.get(field)
        if not isinstance(value, str) or not value.strip():
            errors.append(f"{path}: 必填欄位 '{field}' 缺少或為空字串。")
            normalized[field] = ""
        else:
            normalized[field] = value.strip()

    if normalized["id"] and not ID_PATTERN.match(normalized["id"]):
        errors.append(f"{path}: 'id' 僅允許小寫英文字母、數字與連字號（實際：{normalized['id']!r}）。")

    if normalized["date"]:
        if not is_valid_iso_date(normalized["date"]):
            errors.append(f"{path}: 'date' 必須是有效的 YYYY-MM-DD 日期（實際：{normalized['date']!r}）。")
        elif normalized["date"] != file_date:
            errors.append(
                f"{path}: 檔名日期 '{file_date}' 與欄位 date '{normalized['date']}' 不一致。"
            )

    if normalized["category"] and normalized["category"] not in ALLOWED_CATEGORIES:
        allowed = "、".join(ALLOWED_CATEGORIES)
        errors.append(f"{path}: 'category' 僅允許：{allowed}（實際：{normalized['category']!r}）。")

    # source_url rule: required unless is_example is strictly True.
    source_url_raw = raw.get("source_url")
    if source_url_raw is None:
        source_url = ""
    elif isinstance(source_url_raw, str):
        source_url = source_url_raw.strip()
    else:
        errors.append(f"{path}: 'source_url' 必須是字串。")
        source_url = ""

    if not source_url:
        if not is_example:
            errors.append(f"{path}: 非範例案例（is_example 未設為 true）必須填寫 'source_url'。")
    elif not is_valid_http_url(source_url):
        errors.append(f"{path}: 'source_url' 必須是有效的 http:// 或 https:// 網址（實際：{source_url!r}）。")
    normalized["source_url"] = source_url

    # video_url optional; if provided must be valid http/https URL.
    video_url_raw = raw.get("video_url")
    if video_url_raw is None:
        video_url = ""
    elif isinstance(video_url_raw, str):
        video_url = video_url_raw.strip()
    else:
        errors.append(f"{path}: 'video_url' 必須是字串。")
        video_url = ""

    if video_url and not is_valid_http_url(video_url):
        errors.append(f"{path}: 'video_url' 必須是有效的 http:// 或 https:// 網址（實際：{video_url!r}）。")
    normalized["video_url"] = video_url

    evidence_types = ['同儕審查', '工作論文／預印本', '第三方評測', '官方公告', '媒體報導', '當事人自述']
    evidence = raw.get("evidence_type", "未分類")
    if "evidence_type" in raw and evidence not in evidence_types:
        errors.append(f"{path}: evidence_type 請選用 {'、'.join(evidence_types)}。")
    normalized["evidence_type"] = evidence

    # source_label optional text.
    source_label_raw = raw.get("source_label")
    if source_label_raw is None:
        normalized["source_label"] = ""
    elif isinstance(source_label_raw, str):
        normalized["source_label"] = source_label_raw.strip()
    else:
        errors.append(f"{path}: 'source_label' 必須是字串。")
        normalized["source_label"] = ""

    # verified_date optional ISO date.
    verified_date_raw = raw.get("verified_date")
    if verified_date_raw is None:
        normalized["verified_date"] = ""
    elif isinstance(verified_date_raw, str):
        verified_date = verified_date_raw.strip()
        if verified_date and not is_valid_iso_date(verified_date):
            errors.append(
                f"{path}: 'verified_date' 必須是有效的 YYYY-MM-DD 日期（實際：{verified_date!r}）。"
            )
        normalized["verified_date"] = verified_date
    else:
        errors.append(f"{path}: 'verified_date' 必須是字串。")
        normalized["verified_date"] = ""

    # published_at optional ISO 8601 datetime with timezone offset.
    published_at_raw = raw.get("published_at")
    if published_at_raw is None:
        normalized["published_at"] = ""
    elif isinstance(published_at_raw, str):
        published_at = published_at_raw.strip()
        if published_at:
            try:
                parsed = dt.datetime.fromisoformat(published_at.replace("Z", "+00:00"))
                if parsed.tzinfo is None:
                    raise ValueError("missing timezone offset")
            except ValueError:
                errors.append(
                    f"{path}: 'published_at' 必須是含時區的 ISO 8601 時間"
                    f"（如 2026-12-25T17:05:00+08:00，實際：{published_at!r}）。"
                )
        normalized["published_at"] = published_at
    else:
        errors.append(f"{path}: 'published_at' 必須是字串。")
        normalized["published_at"] = ""

    # Optional list fields.
    for field in OPTIONAL_LIST_FIELDS:
        if field in raw and raw[field] is not None:
            normalized[field] = validate_string_list(raw[field], field, path, errors)
        else:
            normalized[field] = []

    check_topics(normalized, path, errors)
    normalized["updates"] = validate_updates(raw.get("updates", []), path, errors)
    normalized["reader_takeaways"] = validate_reader_takeaways(raw.get("reader_takeaways"), path, errors)
    normalized["story_blocks"] = validate_story_blocks(
        raw.get("story_blocks"), normalized["id"], path.parent, path, errors
    )

    if errors:
        return None, errors
    return normalized, []


def run(cases_dir: Path, output_path: Path, build: bool) -> int:
    if not cases_dir.exists():
        print(f"錯誤：找不到案例目錄 {cases_dir}", file=sys.stderr)
        return 1

    files = sorted(cases_dir.glob("*.json"))
    all_errors: list[str] = []
    cases: list[dict[str, Any]] = []
    seen_ids: dict[str, Path] = {}

    for path in files:
        record, file_errors = validate_case_file(path)
        all_errors.extend(file_errors)
        if record is None:
            continue
        case_id = record["id"]
        if case_id in seen_ids:
            all_errors.append(f"{path}: id '{case_id}' 與 {seen_ids[case_id]} 重複。")
            continue
        seen_ids[case_id] = path
        cases.append(record)

    if all_errors:
        print(f"驗證失敗，共 {len(all_errors)} 個錯誤：", file=sys.stderr)
        for err in all_errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    # Sort order (GW 2026-12-25): 發布日期 (verified_date) newest first,
    # then 發布時間 (published_at) newest first, then 內文日期 (date)
    # newest first, then id ascending for deterministic output.
    # Missing verified_date falls back to date; missing published_at counts
    # as the start of that day (sorts last within the same verified_date).
    def published_ts(item: dict[str, Any]) -> float:
        value = item.get("published_at") or ""
        if not value:
            return float("-inf")
        return dt.datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp()

    cases.sort(key=lambda item: item["id"])
    cases.sort(
        key=lambda item: (
            item.get("verified_date") or item["date"],
            published_ts(item),
            item["date"],
        ),
        reverse=True,
    )

    print(f"驗證通過：共 {len(cases)} 筆案例。")

    if build:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        from share_cards import build_cards
        build_cards(cases_dir.parent.parent, cases)
        add_related(cases)
        payload = {
            "generated_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "count": len(cases),
            "cases": cases,
        }
        output_path.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"已產生索引檔：{output_path}")

        from article_pages import build_articles
        build_articles(cases_dir.parent.parent, cases, SITE_URL)

        # RSS feed: written into assets/ because the Pages deploy copies
        # the whole assets/ directory (feed.xml at repo root would not
        # be copied). Same sort order as the site listing.
        feed_path = cases_dir.parent.parent / "assets" / "feed.xml"
        feed_path.parent.mkdir(parents=True, exist_ok=True)
        feed_path.write_text(build_feed(cases), encoding="utf-8")
        print(f"已產生 RSS：{feed_path}")

    return 0


def build_feed(cases: list[dict[str, Any]]) -> str:
    items = []
    for item in cases:
        link = f"{SITE_URL}?case={item['id']}"
        published = item.get("published_at") or ""
        if published:
            pub_dt = dt.datetime.fromisoformat(published.replace("Z", "+00:00"))
        else:
            day = item.get("verified_date") or item["date"]
            pub_dt = dt.datetime.fromisoformat(day).replace(
                tzinfo=dt.timezone(dt.timedelta(hours=8))
            )
        items.append(
            "    <item>\n"
            f"      <title>{xml_escape(item['title'])}</title>\n"
            f"      <link>{SITE_URL}assets/articles/{item['id']}.html</link>\n"
            f"      <guid isPermaLink=\"true\">{xml_escape(link)}</guid>\n"
            f"      <description>{xml_escape(item['claim_summary'])}</description>\n"
            f"      <category>{xml_escape(item['category'])}</category>\n"
            f"      <pubDate>{email.utils.format_datetime(pub_dt)}</pubDate>\n"
            "    </item>"
        )
    now = email.utils.format_datetime(dt.datetime.now(dt.timezone.utc))
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n'
        "  <channel>\n"
        "    <title>GW Casebook — No Hype｜經查證的真實 AI 案例檢索庫｜拒絕 AI 焦慮</title>\n"
        f"    <link>{SITE_URL}</link>\n"
        "    <description>No hype, just proof. 篩除誇大宣傳與雜訊的繁體中文 AI 實戰案例庫，每個案例都經過出處核對。</description>\n"
        "    <language>zh-Hant</language>\n"
        f'    <atom:link href="{SITE_URL}assets/feed.xml" rel="self" type="application/rss+xml" />\n'
        f"    <lastBuildDate>{now}</lastBuildDate>\n"
        + "\n".join(items)
        + "\n  </channel>\n</rss>\n"
    )


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="驗證 NoHype 案例 JSON 並可選輸出精簡索引。")
    parser.add_argument(
        "--build",
        action="store_true",
        help="驗證通過後彙整輸出 data/cases.json。",
    )
    parser.add_argument(
        "--cases-dir",
        type=Path,
        default=Path("data/cases"),
        help="案例 JSON 目錄（預設：data/cases）。",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/cases.json"),
        help="彙整輸出路徑（預設：data/cases.json）。",
    )
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    raise SystemExit(run(args.cases_dir, args.output, args.build))
