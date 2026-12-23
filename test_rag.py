import sqlite3
import unittest
from contextlib import closing
from unittest.mock import patch

from fastapi.testclient import TestClient

from main import app
from rag.config import DIM
from rag.retrieval import retrieve
from rag.vectors import rebuild


class RetrievalTests(unittest.TestCase):
    # 验证三种检索模式、父文档去重与非法参数处理。
    def test_api_modes(self):
        client = TestClient(app)
        for mode in ("bm25", "vector", "hybrid"):
            response = client.get("/api/knowledge/search", params={"q": "云冈石窟预约", "mode": mode})
            self.assertEqual(response.status_code, 200)
            result = response.json()
            self.assertEqual(result["mode"], mode)
            hits = result["results"]
            self.assertTrue(any("云冈" in h["title"] for h in hits))
            self.assertEqual(len(hits), len({h["doc_id"] for h in hits}))
        self.assertEqual(client.get("/api/knowledge/search?mode=bad").status_code, 422)

    # 验证默认回退可见，严格评测和纯向量模式会报告错误。
    @patch("rag.vectors.rank", side_effect=FileNotFoundError)
    def test_fallback_is_explicit(self, _):
        hits, mode = retrieve("晋祠")
        self.assertEqual(mode, "bm25")
        self.assertEqual(hits, retrieve("晋祠", mode="bm25")[0])
        with self.assertRaises(FileNotFoundError):
            retrieve("晋祠", strict=True)
        with self.assertRaises(FileNotFoundError):
            retrieve("晋祠", mode="vector")

    # 在内存库中检查未变块复用、删除及单块重算。
    def test_incremental_rebuild(self):
        with closing(sqlite3.connect(":memory:")) as conn:
            conn.execute("CREATE TABLE knowledge(chunk_id TEXT,title TEXT,content TEXT)")
            conn.executemany("INSERT INTO knowledge VALUES (?,?,?)", [
                ("a", "云冈", "石窟"), ("b", "平遥", "古城")])
            rebuild(conn, True)
            with patch("rag.vectors.encode") as encode:
                rebuild(conn, True)
                encode.assert_not_called()
            conn.execute("DELETE FROM knowledge WHERE chunk_id='a'")
            conn.execute("UPDATE knowledge SET content='古城墙'")
            with patch("rag.vectors.encode", return_value=[memoryview(bytes(DIM * 4))]) as encode:
                rebuild(conn, True)
                encode.assert_called_once_with(["平遥。古城墙"])
            self.assertEqual(conn.execute("SELECT chunk_id FROM embeddings").fetchall(), [("b",)])
