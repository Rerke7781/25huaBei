"""Search, fuse by reciprocal rank, then retain one chunk per document."""
import logging
import sqlite3
from contextlib import closing
from typing import Literal

from . import lexical, vectors
from .config import DB_PATH

Mode = Literal["bm25", "vector", "hybrid"]


# 对关键词与向量候选按加权倒数排名融合。
def fuse(sparse, dense):
    scores = {}
    for ranking, weight in ((sparse, 1.5), (dense, 1.0)):
        for position, (key, _) in enumerate(ranking[:60], 1):
            scores[key] = scores.get(key, 0) + weight / (4 + position)
    return sorted(scores, key=scores.get, reverse=True)


# 在同一数据库快照中召回并按原文去重，返回结果和实际模式。
def retrieve(query: str, limit: int = 5, mode: Mode = "hybrid", *, strict=False):
    if mode not in ("bm25", "vector", "hybrid"):
        raise ValueError(f"Unknown retrieval mode {mode}")
    query = query.strip().replace("云岗", "云冈")[:1000]
    if not query or not DB_PATH.exists() or limit <= 0:
        return [], mode
    with closing(sqlite3.connect(DB_PATH)) as conn:
        conn.row_factory = sqlite3.Row
        conn.execute("BEGIN")
        sparse = lexical.rank(conn, query) if mode != "vector" else []
        dense = []
        if mode != "bm25":
            try:
                ranking = vectors.rank(conn, query)
                # With no lexical evidence, require a stronger semantic match.
                threshold = 0.38 if sparse else 0.47
                dense = [(key, score) for key, score in ranking if score >= threshold]
            except Exception as exc:
                if strict or mode == "vector":
                    raise
                logging.warning("Vector search unavailable (%s), using BM25", type(exc).__name__)
                mode = "bm25"
        ids = fuse(sparse, dense) if mode == "hybrid" else [k for k, _ in sparse or dense]
        results, seen = [], set()
        for key in ids:
            row = conn.execute("SELECT * FROM knowledge WHERE id=?", (key,)).fetchone()
            if row["doc_id"] not in seen:
                seen.add(row["doc_id"])
                results.append(dict(row))
                if len(results) >= limit:
                    break
        return results, mode


# 为聊天调用方提供只返回命中列表的简化接口。
def search(query: str, limit: int = 5, mode: Mode = "hybrid") -> list[dict]:
    return retrieve(query, limit, mode)[0]
