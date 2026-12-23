"""Source adapters and semantic chunking."""
import json
import re

from .config import ROOT

JS = ROOT / "frontendNew" / "assets" / "js" / "data" / "shanxi-attractions.js"


# 读取旧版景点对象中的指定字符串字段。
def field(block: str, name: str) -> str:
    m = re.search(rf"\b{re.escape(name)}:\s*\"([^\"]*)\"", block)
    return m.group(1) if m else ""


# 导入旧版景点与国保快照，仅显式刷新时访问官网。
def legacy_records(refresh=False):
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


    snapshot = ROOT / "data" / "heritage.jsonl"
    url = "https://www.gov.cn/zhengce/content/2019-10/16/content_5440577.htm"
    if refresh:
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
    return records


# 保留短文全文，将行程、预算和交通按业务单元拆分。
def sections(doc):
    yield "body", doc["content"]
    if "route" in doc:
        route = doc["route"]
        days = {}
        for s in route["daily_stops"]:
            days.setdefault(s["day"], []).append(
                f"{s['time']} {s['stop']}（{s['priority']}，{s['duration_min']}分钟，{s['transport']}）")
        for day, stops in days.items():
            yield f"day-{day}", f"第{day}天：" + "；".join(stops)
        b = route["budget"]
        items = [f"{i['item']}{i['amount']}元（{i['note']}）" for i in b["items"]]
        yield "budget", (f"预算每{b['per']}{b['total']}元：" + "；".join(items)
                         + "。不包含：" + "、".join(b["excluded"]) + "。" + b["basis"]
                         + (route.get("low_budget_basis") or ""))
        yield "transport", (f"{route['start']}至{route['end']}，{route['recommended_duration']}。"
                            + route["transport_basis"] + "。需核验：" + "、".join(route["needs_verification"]))
    if "corridor" in doc:
        c = doc["corridor"]
        for n, s in enumerate(c["segments"], 1):
            yield f"segment-{n}", "，".join(str(s[key]) for key in ("mode","route","duration","fare","note"))
        yield "checks", "需核验：" + "、".join(c["needs_verification"])
