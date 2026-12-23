"""Transactional knowledge database builder."""
import argparse
import json
import sqlite3
from contextlib import closing

from .config import DB_PATH
from .corpus import legacy_records, sections
from .lexical import tokens
from .vectors import rebuild


# 存储原文及各个语义块，并同步写入全文索引。
def add(conn, group, doc):
    key = doc["id"]
    conn.execute("INSERT INTO documents VALUES (?,?,?)", (key, group, json.dumps(doc, ensure_ascii=False)))
    tags = doc["tags"]
    if isinstance(tags, list):
        tags = "、".join([*tags, doc["region"], doc["category"]])
    for section, content in sections(doc):
        cur = conn.execute("""INSERT INTO knowledge
            (chunk_id,doc_id,section,title,content,tags,source,source_url,verification_status,collected_at)
            VALUES (?,?,?,?,?,?,?,?,?,?)""",
            (f"{key}:{section}", key, section, doc["title"], content, tags,
             doc.get("source_name") or doc["source"], doc.get("source_url", ""),
             doc.get("verification_status", "legacy"), doc.get("collected_at", "")))
        conn.execute("INSERT INTO knowledge_fts(rowid,title,tags,content) VALUES (?,?,?,?)",
                     (cur.lastrowid, *(" ".join(tokens(t)) for t in (doc["title"], tags, content))))


# 在同一事务中重建全文表和更新向量，失败时整体回滚。
def build(refresh=False, vectors=True):
    records = legacy_records(refresh)
    with closing(sqlite3.connect(DB_PATH)) as conn, conn:
        conn.execute("PRAGMA foreign_keys=ON")
        conn.execute("BEGIN IMMEDIATE")
        for table in ("knowledge_fts", "knowledge", "documents", "source_catalog"):
            conn.execute(f"DROP TABLE IF EXISTS {table}")
        conn.execute("CREATE TABLE documents(doc_id TEXT PRIMARY KEY, group_no INTEGER, raw_json TEXT)")
        conn.execute("CREATE TABLE source_catalog(group_no INTEGER PRIMARY KEY, raw_json TEXT)")
        conn.execute("""CREATE TABLE knowledge (
            id INTEGER PRIMARY KEY, chunk_id TEXT UNIQUE NOT NULL, doc_id TEXT REFERENCES documents(doc_id),
            section TEXT, title TEXT NOT NULL, content TEXT NOT NULL, tags TEXT, source TEXT NOT NULL,
            source_url TEXT, verification_status TEXT, collected_at TEXT)""")
        conn.execute("CREATE VIRTUAL TABLE knowledge_fts USING fts5(title,tags,content)")
        for n, doc in enumerate(records):
            kind = "attraction" if "frontendNew" in doc["source"] else "heritage"
            add(conn, 0, dict(doc, id=f"{kind}-{n}"))
        folder = DB_PATH.parent / "supplement"
        for group in range(1, 6):
            catalog = (folder / f"g{group}_sources.json").read_text("utf-8-sig")
            conn.execute("INSERT INTO source_catalog VALUES (?,?)", (group, catalog))
            for line in (folder / f"g{group}_documents.jsonl").read_text("utf-8-sig").splitlines():
                if line.strip():
                    add(conn, group, json.loads(line))
        rebuild(conn, vectors)
        print(conn.execute("SELECT count(distinct doc_id), count(*) FROM knowledge").fetchone(), DB_PATH)


# 解析刷新快照及仅建关键词索引的命令行选项。
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--refresh", action="store_true")
    parser.add_argument("--lexical-only", action="store_true")
    args = parser.parse_args()
    build(args.refresh, not args.lexical_only)


if __name__ == "__main__":
    main()
