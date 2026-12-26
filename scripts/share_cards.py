"""Render Traditional Chinese article previews once, at deploy time."""
import hashlib
import os
from pathlib import Path
import re

FONTS = Path("/usr/share/fonts/opentype/noto")
INK, RED, PAPER = "#191714", "#ab261e", "#faf7ef"


def lines_for(title, font, width=1040):
    lines, line = [], ""
    for word in re.findall(r"[a-zA-Z0-9]+(?:[.%-][a-zA-Z0-9]+)*%?|.", title):
        if line and font.getlength(line + word) > width:
            if word in "。，！？：、）】」％%…" or line[-1] in "「（【":
                lines.append(line[:-1])
                line = line[-1]
            else:
                lines.append(line.rstrip())
                line = ""
        line = (line + word).lstrip()
    return lines + [line.rstrip()]


def build_cards(root, cases):
    try:
        from PIL import Image, ImageDraw, ImageFont
        if not (FONTS / "NotoSerifCJK-Bold.ttc").exists():
            raise FileNotFoundError("fonts-noto-cjk")
    except (ImportError, FileNotFoundError):
        if os.environ.get("GW_REQUIRE_CARDS") == "1":
            raise
        print("缺少 Pillow 或 Noto CJK，預覽沿用全站分享圖。")
        return

    folder = root / "assets/cards"
    folder.mkdir(parents=True, exist_ok=True)
    logo = Image.open(root / "assets/brand/apple-touch-icon.png").convert("RGBA").resize((100, 100))

    def font(size, family="Sans"):
        return ImageFont.truetype(str(FONTS / f"Noto{family}CJK-Bold.ttc"), size, index=3)

    for case in cases:
        image = Image.new("RGB", (1200, 630), PAPER)
        draw = ImageDraw.Draw(image)
        image.paste(logo, (52, 26), logo)
        draw.text((168, 73), "GW Casebook", INK, font(39, "Serif"), anchor="lm")
        draw.text((1130, 73), "NO HYPE   /   不造神，只看證據", RED, font(24), anchor="rm")
        draw.line((68, 135, 1132, 135), INK, 3)
        draw.rectangle((68, 168, 78, 198), RED)
        draw.text((96, 181), case["category"] + "   /   " + case["evidence_type"], RED, font(26), anchor="lm")
        for size in range(72, 26, -2):
            face = font(size, "Serif")
            lines = lines_for(case["title"], face)
            if len(lines) * size * 1.35 <= 292 and all(face.getlength(x) <= 1060 for x in lines):
                break
        else:
            raise ValueError(f'{case["id"]} 標題過長，請確認圖卡排版')
        # Balance the lines without changing the chosen type size.
        for width in range(1020, 540, -20):
            balanced = lines_for(case["title"], face, width)
            if len(balanced) != len(lines):
                break
            lines = balanced
        # Keep a short lead-in intact when the headline has a colon.
        lead, separator, rest = case["title"].partition("：")
        if separator and 520 < face.getlength(lead + separator) <= 1050:
            tail = lines_for(rest, face)
            if len(tail) + 1 == len(lines):
                lines = [lead + separator, *tail]
        for i, line in enumerate(lines):
            y = 360 + (i - (len(lines) - 1) / 2) * size * 1.35
            draw.text((67, round(y)), line, INK, face, anchor="lm")
        draw.line((68, 528, 1132, 528), "#aca59a", 2)
        draw.text((68, 574), "GW CASEBOOK   /   AI 案例庫", INK, font(23), anchor="lm")
        if case.get("verified_date"):
            draw.text((1130, 574), "查核  " + case["verified_date"].replace("-", "."), INK, font(23), anchor="rm")
        digest = hashlib.sha256(image.tobytes()).hexdigest()[:12]
        case["share_card"] = f'assets/cards/{case["id"]}-{digest}.png'
        image.save(root / case["share_card"])
