import re


# 提取连续汉字双字组合、英文和数字，统一云冈的常见写法。
def tokens(text):
    text = text.lower().replace("云岗", "云冈")
    return re.findall(r"(?=([一-鿿]{2}))", text) + re.findall(r"[a-z]+|\d+", text)


# 将当前问题与近期用户发言拼接，排除助手生成的文字。
def dialogue_query(message, history):
    previous = [str(x.get("content", ""))[:300] for x in history[-4:] if x.get("role") == "user"]
    return "\n".join([message, *reversed(previous)])


# 把年龄、体力和天气等口语表达扩展成资料中的常用词。
def expand_intent(query):
    # Ages, mobility and travel constraints often have no literal overlap with guide titles.
    extra = []
    if re.search(r"(?:[6-9]\d|1\d\d)岁|长辈|老年|爸妈|老人", query):
        extra.append("老人 长辈 慢行")
    if re.search(r"儿童|孩子|小孩|亲子|宝宝|(?<!\d)(?:\d|1[0-7])岁", query):
        extra.append("儿童 亲子")
    if re.search(r"轻松|走不动|少走|走路少|慢一点|腿脚", query):
        extra.append("慢行 少步行 休息")
    if re.search(r"下雨|雨天|雷雨|暴雨|大风|下雪", query):
        extra.append("暴雨 天气 预警 安全")
    if re.search(r"省钱|便宜|预算.{0,6}(?:降|减|省|压缩)|低预算", query):
        extra.append("低预算 优惠 票价")
    return " ".join([query, *extra])


# 按标题、标签和正文计算 BM25 排名，给精确名称额外加分。
def rank(conn, query):
    terms = list(dict.fromkeys(t for t in tokens(expand_intent(query)) if t not in {
        "山西", "西省", "什么", "哪些", "怎么", "可以", "是否", "一下", "有没", "没有", "如何", "哪里"
    }))[:128]
    if not terms:
        return []
    match = " OR ".join(f'"{term}"' for term in terms)
    browse = "景点" in query or "景区推荐" in query
    rows = conn.execute("""
        SELECT k.*, bm25(knowledge_fts, 3, 2, 1) AS rank_score
        FROM knowledge_fts JOIN knowledge k ON k.id=knowledge_fts.rowid
        WHERE knowledge_fts MATCH ?
    """, (match,))
    scores = []
    for row in rows:
        hit = dict(row)
        score = -hit.pop("rank_score")
        if hit["section"] == "body":
            if hit["title"] in query and len(query) <= len(hit["title"]) + 4:
                score += 12
            if browse and hit["doc_id"].startswith("attraction-"):
                score += 12
        scores.append((hit["id"], score))
    return sorted(scores, key=lambda pair: -pair[1])
