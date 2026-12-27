"""Controlled topics and build-time recommendations. Only shared topics qualify."""
from collections import defaultdict
from unicodedata import normalize

# Reader-facing labels and the neutral question each joins across articles.
QUESTIONS = {
    "基準測試": "分數能代表實際能力嗎？",
    "長任務": "長任務的時間怎麼算？",
    "代理監督": "代理違規時，誰能發現？",
    "程式生成": "寫完程式後還要做什麼？",
    "影音創作": "作品有哪些部分交給 AI？",
    "學習成效": "怎麼知道學生學會了？",
    "教學設計": "AI 介入哪個教學環節？",
    "AI 家教": "研究怎麼衡量家教效果？",
    "價格比較": "價差是跟什麼比？",
    "消費者權益": "消費者能拿什麼證明自己的主張？",
    "創作者權益": "創作與模仿的界線在哪裡？",
    "台灣 AI 規範": "台灣現行規範允許做到哪一步？",
    "工作效率": "局部省時，整體也變快嗎？",
    "人工複核": "哪些細節需要人再確認？",
    "程式碼審查": "誰來審查 AI 寫的程式？",
    "個資風險": "交給 AI 的個資會流向哪裡？",
    "遊戲開發": "開發者怎麼分配人和 AI 的工作？",
    "議價與申訴": "AI 能協助交涉到哪一步？",
    "獨立遊戲": "小團隊怎麼使用 AI？",
    "AI 揭露": "用了 AI，哪些部分需要說明？",
}


def key(value):
    return "".join(normalize("NFKC", value).lower().split())


def check_topics(record, path, errors):
    tags = record["tags"]
    if not record["is_example"] and not 1 <= len(tags) <= 3:
        errors.append(f"{path}: tags 請選 1 至 3 個主題，見 scripts/topics.py。")
    for tag in tags:
        if tag not in QUESTIONS:
            errors.append(f"{path}: 未收錄的主題 {tag!r}，請查 scripts/topics.py 或改放 entities。")
    for field in ("tags", "entities", "legacy_tags"):
        values = [key(v) for v in record[field]]
        if len(values) != len(set(values)):
            errors.append(f"{path}: {field} 不可重複。")
    if {key(t) for t in tags} & {key(t) for t in record["entities"]}:
        errors.append(f"{path}: 主題與實體不可重複。")


def add_related(cases):
    """Prefer more shared topics, then the editor’s leading question."""
    members = defaultdict(list)
    for item in cases:
        if not item["is_example"]:
            for tag in item["tags"]:
                members[tag].append(item)

    for item in cases:
        item["related"] = []
        if item["is_example"]:
            continue
        topics = item["tags"]
        candidates = {}
        for topic in topics:
            for other in members[topic]:
                if other["id"] != item["id"]:
                    candidates[other["id"]] = other

        def rank(other):
            shared = [t for t in topics if t in other["tags"]]
            same_evidence = (item["evidence_type"] != "未分類" and
                             item["evidence_type"] == other["evidence_type"])
            return (-len(shared), topics.index(shared[0]), -int(same_evidence), other["id"])

        for other in sorted(candidates.values(), key=rank)[:3]:
            topic = next(t for t in topics if t in other["tags"])
            item["related"].append({"id": other["id"], "topic": topic, "question": QUESTIONS[topic]})
