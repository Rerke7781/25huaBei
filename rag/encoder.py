"""CPU inference. No network calls, including on first query."""
from functools import lru_cache
from pathlib import Path
from threading import Lock

from .config import DIM, FILES, MODEL_DIR
from .model import valid

_lock = Lock()


# 校验本地文件，缓存分词器和 CPU 推理会话。
@lru_cache(maxsize=1)
def _load():
    if not all(valid(MODEL_DIR / Path(name).name, sha) for name, sha in FILES.items()):
        raise FileNotFoundError("Run python -m rag.model")
    import onnxruntime as ort
    from tokenizers import Tokenizer

    tokenizer = Tokenizer.from_file(str(MODEL_DIR / "tokenizer.json"))
    tokenizer.enable_truncation(max_length=512)
    tokenizer.enable_padding()
    options = ort.SessionOptions()
    options.intra_op_num_threads = 4
    session = ort.InferenceSession(str(MODEL_DIR / "model_quantized.onnx"), options,
                                   providers=["CPUExecutionProvider"])
    return tokenizer, session


# 批量分词，取首位词向量并归一化为 512 维浮点数组。
def encode(texts):
    import numpy as np

    with _lock:
        tokenizer, session = _load()
        batch = tokenizer.encode_batch(texts)
        fields = {"input_ids": "ids", "attention_mask": "attention_mask", "token_type_ids": "type_ids"}
        inputs = {i.name: np.asarray([getattr(t, fields[i.name]) for t in batch], dtype=np.int64)
                  for i in session.get_inputs()}
        vectors = session.run(None, inputs)[0][:, 0, :]
    norms = np.linalg.norm(vectors, axis=1, keepdims=True)
    if vectors.shape != (len(texts), DIM) or not np.isfinite(norms).all() or (norms == 0).any():
        raise ValueError("Invalid BGE output")
    return (vectors / norms).astype("<f4")
