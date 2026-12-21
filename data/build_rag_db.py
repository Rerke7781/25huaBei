"""Build data/jinyou_knowledge.sqlite3 from the project's attraction data."""
from __future__ import annotations
import json, re, sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
JS = ROOT / "frontendNew" / "assets" / "js" / "data" / "shanxi-attractions.js"
DB = ROOT / "data" / "jinyou_knowledge.sqlite3"


def field(block: str, name: str) -> str:
    m = re.search(rf"\b{re.escape(name)}:\s*\"([^\"]*)\"", block)
    return m.group(1) if m else ""

text = JS.read_text(encoding="utf-8")
records = []
for block in re.split(r"(?=\{\s*id:\s*\d+,)", text.split("// 景点分类")[0]):
    if not re.search(r"\bid:\s*\d+", block):
        continue
    name = field(block, "name")
    if not name:
        continue
    tag_match = re.search(r"tags:\s*\[([^\]]*)\]", block, re.S)
    hi_match = re.search(r"highlights:\s*\[([^\]]*)\]", block, re.S)
    tags = re.findall(r'"([^\"]+)"', tag_match.group(1)) if tag_match else []
    highlights = re.findall(r'"([^\"]+)"', hi_match.group(1)) if hi_match else []
    content = (
        f"{field(block,'description')}。位置：{field(block,'location')}。类别：{field(block,'category')}。"
        f"建议游览{field(block,'visitDuration')}。"
        f"看点：{'；'.join(highlights)}。"
    )
    records.append({"title": name, "content": content, "tags": "、".join(tags),
                    "source": "项目现有景点数据 frontendNew/assets/js/data/shanxi-attractions.js"})
import sys

snapshot = ROOT / "data" / "heritage.jsonl"
url = "https://www.gov.cn/zhengce/content/2019-10/16/content_5440577.htm"
if "--refresh" in sys.argv:
    import requests
    response = requests.get(url, timeout=30)
    response.raise_for_status()
    sites = []
    for row in re.findall(r"<tr\b.*?</tr>", response.content.decode("utf8"), re.S | re.I):
        cells = [re.sub(r"<[^>]+>|\s|&nbsp;", "", cell)
                 for cell in re.findall(r"<td\b.*?</td>", row, re.S | re.I)]
        if len(cells) != 5 or "山西省" not in cells[-1] or not cells[1].startswith("8-"):
            continue
        _, code, title, era, address = cells
        sites.append(dict(title=title, content=f"{address}，{era}。第八批全国重点文物保护单位，编号 {code}。",
                          tags="国保 文物 第八批", source="中国政府网 · 国务院第八批国保名单（2019） " + url))
    if len(sites) < 30:
        raise ValueError("官网表格格式可能已变化，保留原快照")
    snapshot.write_text("".join(json.dumps(site, ensure_ascii=False) + "\n" for site in sites), "utf8")

records.extend(json.loads(line) for line in snapshot.read_text("utf8").splitlines())
with sqlite3.connect(DB) as conn:
    conn.execute("BEGIN IMMEDIATE")
    conn.execute("DROP TABLE IF EXISTS knowledge")
    conn.execute("CREATE TABLE knowledge (id INTEGER PRIMARY KEY, title TEXT NOT NULL, content TEXT NOT NULL, tags TEXT, source TEXT NOT NULL)")
    conn.executemany("INSERT INTO knowledge(title,content,tags,source) VALUES (?,?,?,?)", [(r["title"], r["content"], r["tags"], r["source"]) for r in records])
print(f"built {len(records)} records -> {DB}")
