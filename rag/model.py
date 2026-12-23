"""Download pinned Xenova/bge-small-zh-v1.5 files only on explicit setup."""
import hashlib
from pathlib import Path

from .config import FILES, MODEL_DIR, REVISION


# 通过 SHA-256 摘要确认本地模型文件完整。
def valid(path, digest):
    return path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == digest


# 按固定版本下载缺失或损坏的文件，校验后再替换。
def install():
    import requests

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    for name, digest in FILES.items():
        dest = MODEL_DIR / Path(name).name
        if valid(dest, digest):
            continue
        for host in ("huggingface.co", "hf-mirror.com"):
            url = f"https://{host}/Xenova/bge-small-zh-v1.5/resolve/{REVISION}/{name}"
            try:
                response = requests.get(url, timeout=(6, 90))
                response.raise_for_status()
                if hashlib.sha256(response.content).hexdigest() != digest:
                    raise ValueError("checksum mismatch")
                tmp = dest.with_suffix(".tmp")
                tmp.write_bytes(response.content)
                tmp.replace(dest)
                break
            except (requests.RequestException, ValueError) as exc:
                print(host, type(exc).__name__)
        else:
            raise RuntimeError(f"Unable to install {name}")
    print("BGE model ready", MODEL_DIR)


if __name__ == "__main__":
    install()
