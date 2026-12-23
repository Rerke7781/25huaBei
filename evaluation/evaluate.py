"""Run from the repository root after data/build_rag_db.py."""
import argparse
import json
import sqlite3
import sys
from pathlib import Path
from statistics import mean

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from rag_store import DB_PATH, dialogue_query
from rag.retrieval import retrieve

parser = argparse.ArgumentParser()
parser.add_argument("--mode", choices=["bm25", "vector", "hybrid"], default="hybrid")
mode = parser.parse_args().mode
suffix = "" if mode == "hybrid" else "_" + mode

questions = [json.loads(s) for s in (HERE / "questions.jsonl").read_text("utf-8-sig").splitlines()]
labels = json.loads((HERE / "relevance.json").read_text("utf8"))
assert set(labels) == {q["id"] for q in questions if q["expected_behavior"] in ("answer", "answer_with_date", "revise")}
with sqlite3.connect(DB_PATH) as conn:
    ids = {x[0] for x in conn.execute("SELECT doc_id FROM documents")}
    assert all(set(v) <= ids for v in labels.values())
    assert conn.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
    assert not conn.execute("PRAGMA foreign_key_check").fetchall()
    assert conn.execute("SELECT count(*) FROM knowledge").fetchone() == conn.execute("SELECT count(*) FROM knowledge_fts").fetchone()

results = []
for q in questions:
    query = dialogue_query(q["question"], q["conversation_context"])
    hits, used = retrieve(query, 10, mode, strict=True)
    assert used == mode
    expected = labels.get(q["id"])
    ranks = [i for i, h in enumerate(hits, 1) if h["doc_id"] in (expected or [])]
    assert len({h["doc_id"] for h in hits}) == len(hits)
    results.append(dict(id=q["id"], query=query, behavior=q["expected_behavior"],
                        expected=expected, ranks=ranks, chunks=[h["chunk_id"] for h in hits]))
(HERE / f"results{suffix}.json").write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n", "utf8")

report = [f"# 山西旅游资料检索评测（{mode}）", "",
          "|范围|题数|K|Recall@K|Hit@K|至少命中一篇|MRR@10|",
          "|---|---:|---:|---:|---:|---:|---:|"]
scored = [r for r in results if r["expected"] is not None]
for name, subset in [("全部正向", scored), ("有证据", [r for r in scored if r["expected"]]),
                     ("其中多轮", [r for r in scored if r["behavior"] == "revise"])]:
    mrr = mean(1 / r["ranks"][0] if r["ranks"] else 0 for r in subset)
    for k in (1, 3, 5, 10):
        counts = [sum(i <= k for i in r["ranks"]) for r in subset]
        recall = mean(n / max(1, len(r["expected"])) for r, n in zip(subset, counts))
        hit = sum(n > 0 for n in counts)
        report.append(f"|{name}|{len(subset)}|{k}|{recall:.2%}|{hit/len(subset):.2%}|{hit}|{mrr:.4f}|")
report += ["", "## 前五条未命中任何标注文档的正向题", ""]
for q,r in zip(questions,results):
    if r in scored and not any(i <= 5 for i in r["ranks"]):
        report.append(f"- {r['id']}　{q['question']}　" + ("未收录证据" if not r["expected"] else "第六至十名有命中" if r["ranks"] else "前十未命中"))
report += ["", f"评测方法、切块统计和局限见 [README](README.md)。逐题查看 [results{suffix}.json](results{suffix}.json)。"]
(HERE / f"report{suffix}.md").write_text("\n".join(report) + "\n", "utf8")
print("\n".join(report))
