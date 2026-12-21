"""Small local corpus. Rank exact names before Chinese bigram matches."""
import sqlite3
import re
from contextlib import closing
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "data" / "jinyou_knowledge.sqlite3"


def search(query: str, limit: int = 5) -> list[dict]:
    query = query.strip().replace("云岗", "云冈")
    if not query or not DB_PATH.exists():
        return []
    terms = set(re.findall(r"(?=([一-鿿]{2}))", query)) - {"山西", "西省"}
    with closing(sqlite3.connect(DB_PATH)) as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute("SELECT * FROM knowledge").fetchall()
    scored = []
    for row in rows:
        title = row["title"]
        body = row["content"] + " " + row["tags"]
        score = sum(6 if t in title else 2 if t in body else 0 for t in terms)
        if title in query or query in title or re.fullmatch(r"8-\d+-\d-\d+", query) and query in body:
            score += 100
        if score:
            scored.append((score, dict(row)))
    scored.sort(key=lambda pair: -pair[0])
    if scored and scored[0][0] >= 100:
        scored = [pair for pair in scored if pair[0] >= 100]
    return [item for _, item in scored[:limit]]
