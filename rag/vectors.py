"""Store normalized float32 vectors in the same transaction as the FTS index."""
from hashlib import sha256

from .config import DIM, INDEX_VERSION
from .encoder import encode


# 按块指纹和模型版本复用向量，删除失效块并批量补齐。
def rebuild(conn, enabled):
    conn.execute("""CREATE TABLE IF NOT EXISTS embeddings(
        chunk_id TEXT PRIMARY KEY, version TEXT, fingerprint TEXT, vector BLOB NOT NULL)""")
    if not enabled:
        conn.execute("DELETE FROM embeddings")
        return
    conn.execute("DELETE FROM embeddings WHERE chunk_id NOT IN (SELECT chunk_id FROM knowledge)")
    pending = []
    for key, title, text, old, size in conn.execute("""
        SELECT k.chunk_id,k.title,k.content,e.fingerprint,length(e.vector)
        FROM knowledge k LEFT JOIN embeddings e ON k.chunk_id=e.chunk_id AND e.version=?
    """, (INDEX_VERSION,)):
        passage = title + "。" + text
        digest = sha256(passage.encode()).hexdigest()
        if old != digest or size != DIM * 4:
            pending.append((key, digest, passage))
    pending.sort(key=lambda row: len(row[2]))
    for start in range(0, len(pending), 8):
        batch = pending[start:start+8]
        vectors = encode([row[2] for row in batch])
        conn.executemany("INSERT OR REPLACE INTO embeddings VALUES (?,?,?,?)", [
            (key, INDEX_VERSION, digest, vec.tobytes())
            for (key, digest, _), vec in zip(batch, vectors, strict=True)])
    print(f"Encoded {len(pending)} changed chunks")


# 计算查询与所有归一化块向量的余弦相似度，按降序返回。
def rank(conn, query):
    import numpy as np

    rows = conn.execute("""SELECT k.id,e.vector FROM knowledge k
        LEFT JOIN embeddings e ON e.chunk_id=k.chunk_id AND e.version=? ORDER BY k.id""",
                        (INDEX_VERSION,)).fetchall()
    if not rows or any(blob is None or len(blob) != DIM * 4 for _, blob in rows):
        raise ValueError("Incomplete vector index")
    matrix = np.frombuffer(b"".join(blob for _, blob in rows), dtype="<f4").reshape(-1, DIM)
    vector = encode(["为这个句子生成表示以用于检索相关文章：" + query])[0]
    scores = matrix @ vector
    return [(rows[i][0], float(scores[i])) for i in np.argsort(-scores)]
