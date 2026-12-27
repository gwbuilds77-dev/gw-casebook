import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
try:
    from topics import add_related, check_topics
finally:
    sys.path.pop(0)


def article(name, *tags, evidence="當事人自述", example=False):
    return dict(id=name, tags=list(tags), evidence_type=evidence, is_example=example,
                tools=["Claude"], category="教育", entities=["甲"], legacy_tags=["舊詞"])


class TopicsTest(unittest.TestCase):
    def test_validation(self):
        for tags in [[], ["省錢"], ["AI 家教"] * 2, ["AI 家教", "教學設計", "學習成效", "人工複核"]]:
            with self.subTest(tags=tags):
                errors = []
                check_topics(article("a", *tags), "case", errors)
                self.assertTrue(errors)

    def test_no_match_from_metadata_or_examples(self):
        items = [article("a", "議價與申訴"), article("b", "學習成效"),
                 article("c", "學習成效", example=True)]
        add_related(items)
        self.assertTrue(all(not item["related"] for item in items))

    def test_rank_and_limit(self):
        items = [article("a", "人工複核", "工作效率"),
                 article("b", "工作效率"), article("c", "人工複核", evidence="媒體報導"),
                 article("z", "人工複核"), article("d", "工作效率", "人工複核", evidence="官方公告")]
        add_related(items)
        result = items[0]["related"]
        self.assertEqual([item["id"] for item in result], ["d", "z", "c"])
        self.assertEqual(result[0]["topic"], "人工複核")
        self.assertTrue(result[0]["question"].endswith("？"))
