from __future__ import annotations

import json
import os
import sqlite3
from contextlib import asynccontextmanager, contextmanager, closing
from collections.abc import Iterator
from datetime import date, datetime
from pathlib import Path
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException, Query, Request
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel, Field
from platform_services import ai_status, alipay_precreate, alipay_query, alipay_status, alipay_verify_notification, deepseek, local_cultural_answer
from regional_data import PLACES
from rag_store import search

ROOT = Path(__file__).resolve().parent
STATIC = ROOT / "static"
DATA = ROOT / "data"
DB_PATH = DATA / "heritage.db"
load_dotenv(ROOT / ".env")

HERITAGE = [
    {"id":"pingyao-lacquer","name":"平遥推光漆器髹饰技艺","level":"国家级","category":"传统技艺","city":"晋中·平遥","summary":"以手掌反复推磨呈现温润镜面，让漆器在日用与艺术之间延续千年光泽。","story":"平遥推光漆器以天然大漆、瓦灰与多层髹饰为基础，因最后常以手掌推磨得名。平台将工序拆解为可听、可看、可体验的数字内容。","duration":120,"price":168,"tags":["亲子友好","可体验","老城漫游"],"image":"assets/tuiguangqiqi.jpg","lat":37.189,"lng":112.176,"craft":"制胎、裱布、刮灰、髹漆、推光","demo":True},
    {"id":"jinzhong-paper-cut","name":"中阳剪纸","level":"国家级","category":"传统美术","city":"吕梁·中阳","summary":"一把剪刀连接节令、婚俗与黄土生活，纹样里藏着晋西人的朴素愿望。","story":"中阳剪纸题材扎根黄河流域生活，以质朴造型和丰富民俗语义见长。数字档案支持纹样故事、场景应用与研学任务。","duration":90,"price":88,"tags":["研学推荐","上手简单","纹样采集"],"image":"assets/jianzhi.jpg","lat":37.358,"lng":111.178,"craft":"折纸、起稿、剪刻、揭纸、装裱","demo":True},
    {"id":"jiangzhou-drum","name":"绛州鼓乐","level":"国家级","category":"传统音乐","city":"运城·新绛","summary":"鼓点如黄河奔涌，以阵列、节奏与表演讲述晋南土地上的力量。","story":"绛州鼓乐以多样鼓具、复杂节奏和群体表演著称。平台通过空间音频与数字人导赏降低传统音乐理解门槛。","duration":70,"price":120,"tags":["沉浸演出","夜游推荐","团队体验"],"image":"assets/guyue.jpg","lat":35.613,"lng":111.225,"craft":"鼓谱、队形、击法、合奏、舞台表达","demo":True},
    {"id":"shanxi-paper-mache","name":"平遥纱阁戏人","level":"国家级","category":"传统美术","city":"晋中·平遥","summary":"以微缩人物定格传统戏曲名场面，是一座可以带走的民间舞台。","story":"纱阁戏人融合泥塑、彩绘、服饰与戏曲知识，通过小型阁架呈现经典剧目。平台提供角色识别与剧情讲解。","duration":80,"price":98,"tags":["戏曲文化","拍照出片","手作体验"],"image":"assets/shagexiren.jpg","lat":37.204,"lng":112.174,"craft":"塑形、彩绘、服饰、组景、装阁","demo":True},
    {"id":"taigu-bing","name":"太谷饼传统制作技艺","level":"省级","category":"传统技艺","city":"晋中·太谷","summary":"从晋商茶路走来的甜香，用一炉面点打开地方饮食和商贸记忆。","story":"太谷饼外酥内软，制作技艺与晋商往来、地方物产紧密相连。可结合老字号探访、烘焙体验与伴手礼共创。","duration":60,"price":58,"tags":["必吃风物","适合亲子","伴手礼"],"image":"assets/taigubing.jpg","lat":37.424,"lng":112.555,"craft":"和面、制酥、包馅、成型、烘烤","demo":True},
    {"id":"wutai-fo-music","name":"五台山佛乐","level":"国家级","category":"传统音乐","city":"忻州·五台","summary":"古老声腔在山谷与寺院间回响，记录多民族音乐交流的历史层次。","story":"五台山佛乐具有深厚历史积淀。内容策划坚持尊重宗教场域与当地规范，以文化导赏为主，不做娱乐化消费。","duration":60,"price":0,"tags":["文化导赏","安静体验","预约参访"],"image":"assets/foyue.jpg","lat":39.008,"lng":113.596,"craft":"谱系、法器、声腔、仪式空间、文化礼仪","demo":True},
    {"id":"qingxu-brick-carving","name":"清徐砖雕","level":"国家级","category":"传统美术","city":"太原·清徐","summary":"一凿一刻让青砖生出花鸟、人物与吉祥纹样，读懂晋中民居的门楼审美与乡土记忆。","story":"清徐砖雕是国家级非遗项目砖雕（山西民居砖雕）的重要代表，以构图饱满、层次丰富和刀法细腻见长。平台将传承工坊参访、纹样讲解与基础雕刻体验组合为可预约课程。","duration":100,"price":128,"tags":["匠人工作室","古建研学","纹样体验"],"image":"assets/zuandiao.jpg","lat":37.608,"lng":112.359,"craft":"选砖、画稿、打坯、精雕、修整","demo":True},
    {"id":"taiyuan-luogu","name":"太原锣鼓","level":"国家级","category":"传统音乐","city":"太原","summary":"铿锵锣鼓与队列调度相互呼应，把节庆的热烈、城市的力量和群众协作凝聚在一场表演中。","story":"太原锣鼓以鼓、锣、钹等打击乐器组成丰富声部，通过节奏变化、队形调度与群体配合营造强烈现场感染力。体验内容包括节奏导赏、基础击法与小组合作排练。","duration":75,"price":98,"tags":["节庆民俗","团队体验","现场演奏"],"image":"assets/luogu.jpg","lat":37.871,"lng":112.549,"craft":"识谱、击法、声部、队形、合奏","demo":True},
    {"id":"jinju-opera","name":"晋剧","level":"国家级","category":"传统戏剧","city":"山西·太原","summary":"激越梆子声腔与细腻表演共同讲述三晋故事，从行当、唱腔到服饰感受山西戏曲的舞台魅力。","story":"晋剧是山西代表性梆子剧种之一，已列入国家级非物质文化遗产名录。平台以经典片段导赏、角色行当认知、身段体验和戏服展示降低欣赏门槛。","duration":90,"price":128,"tags":["戏曲导赏","妆造体验","夜游演出"],"image":"assets/jinju.jpg","lat":37.871,"lng":112.549,"craft":"行当、唱腔、念白、身段、锣鼓","demo":True}
]

ROUTES = [
    {"id":"jinzhong-2d","title":"晋商故里·匠心两日","days":2,"theme":"古城与传统技艺","cover":"assets/pingyaogucheng.jpg","price":880,"stops":["平遥古城","推光漆器体验馆","双林寺","太谷老街"],"badge":"初次来山西"},
    {"id":"yellow-river-3d","title":"黄河鼓韵·晋南三日","days":3,"theme":"鼓乐、民俗与古建","cover":"assets/xiaoxitian.jpg","price":1380,"stops":["绛州鼓乐","广胜寺","小西天","壶口文化带"],"badge":"深度文化"},
    {"id":"family-2d","title":"小小传承人·亲子两日","days":2,"theme":"手作研学","cover":"assets/jinci.jpg","price":760,"stops":["剪纸工坊","晋祠","面食课堂","非遗任务展"],"badge":"亲子研学"}
]

class PlanRequest(BaseModel):
    city: str = "山西"
    days: int = Field(2, ge=1, le=7)
    budget: int = Field(1200, ge=100, le=50000)
    interests: list[str] = Field(default_factory=lambda: ["传统技艺", "地方美食"])
    pace: Literal["舒缓", "适中", "充实"] = "适中"
    travelers: str = "朋友"

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    heritage_id: str | None = None
    history: list[dict[str, str]] = Field(default_factory=list, max_length=12)

class BookingRequest(BaseModel):
    item_type: Literal["非遗体验", "景区门票", "乡村民宿", "酒店", "交通", "餐饮", "演出"]
    item_name: str
    contact: str = Field(min_length=3, max_length=50)
    visit_date: date
    people: int = Field(1, ge=1, le=50)
    note: str = Field("", max_length=300)
    amount: float = Field(0, ge=0, le=50000)

class PaymentRequest(BaseModel):
    booking_id: int

class StatusUpdate(BaseModel):
    status: str = Field(min_length=1, max_length=30)

class SessionRequest(BaseModel):
    title: str = Field(min_length=2, max_length=80)
    session_date: date
    capacity: int = Field(10, ge=1, le=500)
    price: float = Field(0, ge=0, le=50000)
    status: str = "开放预约"

class TaskRequest(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    due_date: date | None = None

class ContentRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    category: str = Field(min_length=2, max_length=30)
    summary: str = Field(min_length=10, max_length=500)
    status: str = "草稿"

@contextmanager
def db() -> Iterator[sqlite3.Connection]:
    with closing(sqlite3.connect(DB_PATH)) as conn, conn:
        conn.row_factory = sqlite3.Row
        yield conn


def init_db() -> None:
    DATA.mkdir(exist_ok=True)
    with db() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT, item_type TEXT, item_name TEXT,
            contact TEXT, visit_date TEXT, people INTEGER, note TEXT,
            status TEXT DEFAULT '待确认', created_at TEXT)""")
        columns = {row[1] for row in conn.execute("PRAGMA table_info(bookings)").fetchall()}
        if "amount" not in columns: conn.execute("ALTER TABLE bookings ADD COLUMN amount REAL DEFAULT 0")
        if "trade_no" not in columns: conn.execute("ALTER TABLE bookings ADD COLUMN trade_no TEXT")
        conn.execute("""CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, session_date TEXT,
            capacity INTEGER, booked INTEGER DEFAULT 0, price REAL, status TEXT, created_at TEXT)""")
        conn.execute("""CREATE TABLE IF NOT EXISTS admin_tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, due_date TEXT,
            completed INTEGER DEFAULT 0, created_at TEXT)""")
        conn.execute("""CREATE TABLE IF NOT EXISTS content_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, category TEXT,
            summary TEXT, status TEXT, updated_at TEXT)""")
        conn.execute("""CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, booking_id INTEGER, trade_no TEXT UNIQUE,
            amount REAL, status TEXT DEFAULT 'WAIT_BUYER_PAY', created_at TEXT, paid_at TEXT)""")
        if conn.execute("SELECT COUNT(*) FROM sessions").fetchone()[0] == 0:
            conn.executemany("INSERT INTO sessions(title,session_date,capacity,booked,price,status,created_at) VALUES(?,?,?,?,?,?,?)", [
                ("推光漆器入门体验", date.today().isoformat(), 12, 5, 168, "开放预约", datetime.now().isoformat()),
                ("亲子剪纸研学课", date.today().isoformat(), 20, 8, 88, "开放预约", datetime.now().isoformat())])
        if conn.execute("SELECT COUNT(*) FROM admin_tasks").fetchone()[0] == 0:
            conn.executemany("INSERT INTO admin_tasks(title,due_date,created_at) VALUES(?,?,?)", [
                ("补充三分钟核心工序视频", None, datetime.now().isoformat()),
                ("确认下月开放体验场次", None, datetime.now().isoformat()),
                ("审核AI讲解中的专业术语", None, datetime.now().isoformat())])
        if conn.execute("SELECT COUNT(*) FROM content_records").fetchone()[0] == 0:
            conn.executemany("INSERT INTO content_records(name,category,summary,status,updated_at) VALUES(?,?,?,?,?)", [
                (x["name"], x["category"], x["summary"], "已发布" if i < 4 else "待审核", datetime.now().isoformat()) for i, x in enumerate(HERITAGE)])
        conn.commit()

@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield

app = APIRouter()

def select_items(req: PlanRequest):
    scored = []
    for item in HERITAGE:
        score = sum(2 for interest in req.interests if interest in (item["category"] + item["summary"] + " ".join(item["tags"])))
        if req.city in item["city"] or req.city in ("山西", "全省"): score += 2
        scored.append((score, item))
    return [x[1] for x in sorted(scored, key=lambda v: v[0], reverse=True)]

def select_places(req: PlanRequest, place_type: str) -> list[dict]:
    items = [x for x in PLACES if x["type"] == place_type]
    return sorted(items, key=lambda x: 0 if req.city in ("山西","全省") or req.city in x["city"] else 1)

def local_plan(req: PlanRequest) -> dict:
    choices = select_items(req)
    attractions = select_places(req, "旅游景区")
    foods = select_places(req, "当地美食")
    stays = select_places(req, "乡村民宿")
    daily_budget = req.budget // req.days
    days = []
    for day in range(req.days):
        heritage = choices[day % len(choices)]
        attraction = attractions[(day * 2) % len(attractions)]
        food = foods[day % len(foods)]
        stay = stays[day % len(stays)]
        second_attraction = attractions[(day * 2 + 1) % len(attractions)]
        days.append({
            "day": day + 1,
            "title": f"{heritage['city'].split('·')[-1]}非遗与乡土共游",
            "theme": f"非遗体验 × 沿途景区 × 在地饮食 × 乡村住宿",
            "weather_note": "建议提前关注天气与场馆开放信息",
            "items": [
                {"time":"08:40","type":"旅游景区","name":attraction["name"],"desc":attraction["summary"],"duration":f"{attraction['duration']}分钟","cost":attraction["price"],"image":attraction["image"],"lat":attraction["lat"],"lng":attraction["lng"],"city":attraction["city"],"booking":attraction["booking"],"rural_value":attraction["rural_value"]},
                {"time":"11:20","type":"非遗体验","name":heritage["name"],"desc":heritage["summary"],"duration":f"{heritage['duration']}分钟","cost":heritage["price"],"image":heritage["image"],"lat":heritage["lat"],"lng":heritage["lng"],"city":heritage["city"],"booking":True,"rural_value":"让文化消费直接连接传承工坊与本地就业"},
                {"time":"13:30","type":"当地美食","name":food["name"],"desc":food["summary"],"duration":f"{food['duration']}分钟","cost":food["price"],"image":food["image"],"lat":food["lat"],"lng":food["lng"],"city":food["city"],"booking":food["booking"],"rural_value":food["rural_value"]},
                {"time":"15:30","type":"沿途景点","name":second_attraction["name"],"desc":second_attraction["summary"],"duration":f"{second_attraction['duration']}分钟","cost":second_attraction["price"],"image":second_attraction["image"],"lat":second_attraction["lat"],"lng":second_attraction["lng"],"city":second_attraction["city"],"booking":second_attraction["booking"],"rural_value":second_attraction["rural_value"]},
                {"time":"19:00","type":"乡村民宿","name":stay["name"],"desc":stay["summary"],"duration":"住宿1晚","cost":stay["price"],"image":stay["image"],"lat":stay["lat"],"lng":stay["lng"],"city":stay["city"],"booking":stay["booking"],"rural_value":stay["rural_value"]}
            ]
        })
    transport = round(req.budget * .22)
    stay = round(req.budget * .30)
    food = round(req.budget * .20)
    culture = round(req.budget * .18)
    rural_impact = list(dict.fromkeys(item["rural_value"] for day in days for item in day["items"] if item.get("rural_value")))
    return {"id":f"plan-{datetime.now().strftime('%Y%m%d%H%M%S')}","title":f"{req.days}日非遗乡村共生之旅","subtitle":f"为{req.travelers}定制 · {req.pace}节奏 · 景区、课堂、美食与民宿一图串联","source":"local","days":days,"budget":{"交通":transport,"住宿":stay,"餐饮":food,"体验":culture,"机动":req.budget-transport-stay-food-culture,"total":req.budget},"categories":["非遗体验","旅游景区","当地美食","乡村民宿"],"rural_impact":rural_impact[:6],"tips":["非遗体验与民宿建议提前24小时预约","进入宗教与传统场所请遵守当地礼仪","民宿、价格、开放情况为合作候选，正式出发前以平台确认结果为准"]}

async def deepseek_plan(req: PlanRequest, fallback: dict) -> dict:
    prompt = f"你是山西非遗与乡村振兴旅行规划师。请基于以下可靠候选项目生成JSON，保持fallback结构，每天必须兼顾非遗体验、沿途景区、当地美食与乡村民宿，移动顺序合理，并说明消费如何带动村民、工坊和合作社增收。不得虚构传承人、商户、开放时间或价格。需求：{req.model_dump_json(ensure_ascii=False)}。非遗候选：{json.dumps(HERITAGE,ensure_ascii=False)}。文旅候选：{json.dumps(PLACES,ensure_ascii=False)}。基础方案：{json.dumps(fallback,ensure_ascii=False)}"
    content, error = await deepseek([
        {"role":"system","content":"你是严谨的山西非遗行程设计师。只返回合法JSON；每天的主题、讲解重点和体验建议必须结合用户偏好产生差异。"},
        {"role":"user","content":prompt}], json_mode=True, timeout=24, max_tokens=2200)
    if content:
        try:
            result = json.loads(content)
            result["source"] = "deepseek"
            return result
        except (json.JSONDecodeError, TypeError):
            error = "invalid_json"
    fallback["source"] = "local" if error == "missing_key" else "local-fallback"
    fallback["ai_error"] = error
    return fallback

@app.get("/api/ai/status")
def get_ai_status(): return ai_status()

@app.get("/api/heritage")
def heritage(category: str | None = Query(None), city: str | None = Query(None), q: str | None = Query(None)):
    items = HERITAGE
    if category and category != "全部": items = [x for x in items if x["category"] == category]
    if city and city != "全部": items = [x for x in items if city in x["city"]]
    if q: items = [x for x in items if q.lower() in json.dumps(x, ensure_ascii=False).lower()]
    return {"items":items,"total":len(items),"demo":True}

@app.get("/api/heritage/{heritage_id}")
def heritage_detail(heritage_id: str):
    item = next((x for x in HERITAGE if x["id"] == heritage_id), None)
    if not item: raise HTTPException(404, "未找到该非遗项目")
    return item

@app.get("/api/routes")
def routes(): return {"items":ROUTES}

@app.get("/api/places")
def places(place_type: str | None = Query(None), city: str | None = Query(None)):
    items = PLACES
    if place_type and place_type != "全部": items = [x for x in items if x["type"] == place_type]
    if city and city not in ("山西","全部"): items = [x for x in items if city in x["city"]]
    return {"items":items,"total":len(items),"notice":"民宿、价格与开放情况为合作候选，正式推荐前需完成资质和房态核验。"}

@app.post("/api/plan")
async def plan(req: PlanRequest): return await deepseek_plan(req, local_plan(req))

@app.post("/api/chat")
async def chat(req: ChatRequest):
    item = next((x for x in HERITAGE if x["id"] == req.heritage_id), None)
    context = json.dumps(item, ensure_ascii=False) if item else json.dumps(HERITAGE, ensure_ascii=False)
    hits = search(req.message, 3)
    direct = [h for h in hits if h["title"] in req.message]
    if hits:
        context += "\n补充检索资料：" + json.dumps(hits, ensure_ascii=False)
    safe_history = [{"role":x.get("role","user"),"content":str(x.get("content",""))[:300]} for x in req.history[-4:] if x.get("role") in ("user","assistant")]
    messages = [{"role":"system","content":"你是晋小遗，一位有声音感和个人表达的山西非遗数字讲解员。第一句直接回答，不重复开场白；随后补充一个现场观察提示。只使用给定资料，人物、年代、开放时间或价格不确定时明确说需要核验。回答控制在120至220字，简洁自然。"},
                {"role":"system","content":f"已审核的本地资料：{context}"}, *safe_history,
                {"role":"user","content":req.message}]
    answer, error = await deepseek(messages, timeout=12, max_tokens=520)
    if answer:
        return {"answer":answer,"source":"deepseek","voice":True}
    if direct:
        answer = "\n".join(f"{h['title']} · {h['content']}（来源：{h['source'].split()[0]}）" for h in direct)
        return {"answer":answer,"source":"local","voice":True,"ai_error":error}
    return {"answer":local_cultural_answer(req.message, item, safe_history),"source":"local","voice":True,"ai_error":error}

@app.post("/api/bookings", status_code=201)
def create_booking(req: BookingRequest):
    with db() as conn:
        cur = conn.execute("INSERT INTO bookings(item_type,item_name,contact,visit_date,people,note,status,amount,created_at) VALUES(?,?,?,?,?,?,?,?,?)", (req.item_type,req.item_name,req.contact,req.visit_date.isoformat(),req.people,req.note,"待支付" if req.amount > 0 else "待确认",req.amount,datetime.now().isoformat()))
        conn.commit()
        return {"id":cur.lastrowid,"status":"待支付" if req.amount > 0 else "待确认","amount":req.amount,"payment_available":alipay_status()["configured"],"message":"预约已创建，请完成支付。" if req.amount > 0 else "免费预约已提交，等待传承人确认。"}

@app.post("/api/payments/alipay/precreate")
def create_alipay_payment(req: PaymentRequest):
    with db() as conn:
        booking = conn.execute("SELECT * FROM bookings WHERE id=?", (req.booking_id,)).fetchone()
        if not booking: raise HTTPException(404, "订单不存在")
        if float(booking["amount"] or 0) <= 0: raise HTTPException(400, "该订单无需支付")
        existing = conn.execute("SELECT * FROM payments WHERE booking_id=? AND status='WAIT_BUYER_PAY' ORDER BY id DESC", (req.booking_id,)).fetchone()
        trade_no = existing["trade_no"] if existing else f"JY{datetime.now().strftime('%Y%m%d%H%M%S')}{req.booking_id:06d}"
        try:
            result = alipay_precreate(trade_no, f"晋遗智旅-{booking['item_name']}", float(booking["amount"]))
        except RuntimeError as exc:
            raise HTTPException(503, str(exc))
        if not existing:
            conn.execute("INSERT INTO payments(booking_id,trade_no,amount,status,created_at) VALUES(?,?,?,?,?)", (req.booking_id,trade_no,booking["amount"],"WAIT_BUYER_PAY",datetime.now().isoformat()))
            conn.execute("UPDATE bookings SET trade_no=? WHERE id=?", (trade_no,req.booking_id))
            conn.commit()
        result["sandbox"] = alipay_status()["sandbox"]
        return result

@app.get("/api/payments/{trade_no}")
def query_payment(trade_no: str):
    try: result = alipay_query(trade_no)
    except Exception as exc: raise HTTPException(502, f"支付状态查询失败：{type(exc).__name__}")
    with db() as conn:
        if result["trade_status"] in ("TRADE_SUCCESS","TRADE_FINISHED"):
            conn.execute("UPDATE payments SET status=?,paid_at=? WHERE trade_no=?", (result["trade_status"],datetime.now().isoformat(),trade_no))
            conn.execute("UPDATE bookings SET status='已支付' WHERE trade_no=?", (trade_no,))
            conn.commit()
    return result

@app.post("/api/payments/alipay/notify", response_class=PlainTextResponse)
async def alipay_notify(request: Request):
    from urllib.parse import parse_qs
    raw = (await request.body()).decode("utf-8")
    params = {key: values[0] for key, values in parse_qs(raw, keep_blank_values=True).items()}
    if not alipay_verify_notification(params): return PlainTextResponse("failure", status_code=400)
    trade_no, trade_status = params.get("out_trade_no"), params.get("trade_status")
    with db() as conn:
        payment = conn.execute("SELECT * FROM payments WHERE trade_no=?",(trade_no,)).fetchone()
        if not payment or abs(float(params.get("total_amount",-1))-float(payment["amount"])) > .001:
            return PlainTextResponse("failure", status_code=400)
        if trade_status in ("TRADE_SUCCESS","TRADE_FINISHED"):
            conn.execute("UPDATE payments SET status=?,paid_at=? WHERE trade_no=?",(trade_status,datetime.now().isoformat(),trade_no))
            conn.execute("UPDATE bookings SET status='已支付' WHERE trade_no=?",(trade_no,));conn.commit()
    return "success"

@app.get("/api/dashboard")
def dashboard():
    with db() as conn:
        bookings = conn.execute("SELECT * FROM bookings ORDER BY id DESC LIMIT 20").fetchall()
        count = conn.execute("SELECT COUNT(*) FROM bookings").fetchone()[0]
        sessions = conn.execute("SELECT * FROM sessions ORDER BY session_date,id DESC").fetchall()
        tasks = conn.execute("SELECT * FROM admin_tasks ORDER BY completed,id DESC").fetchall()
        content = conn.execute("SELECT * FROM content_records ORDER BY id DESC").fetchall()
        paid = conn.execute("SELECT COALESCE(SUM(amount),0) FROM bookings WHERE status='已支付'").fetchone()[0]
    return {"stats":{"数字档案":len(content),"本月浏览":12840,"预约订单":count,"已支付金额":f"¥{paid:.2f}"},"bookings":[dict(x) for x in bookings],"sessions":[dict(x) for x in sessions],"tasks":[dict(x) for x in tasks],"content":[dict(x) for x in content],"demo":True}

@app.patch("/api/dashboard/bookings/{booking_id}")
def update_booking(booking_id: int, req: StatusUpdate):
    allowed = {"待确认","待支付","已支付","已确认","已完成","已取消"}
    if req.status not in allowed: raise HTTPException(400,"无效订单状态")
    with db() as conn:
        cur = conn.execute("UPDATE bookings SET status=? WHERE id=?",(req.status,booking_id));conn.commit()
        if not cur.rowcount: raise HTTPException(404,"订单不存在")
    return {"ok":True,"status":req.status}

@app.post("/api/dashboard/sessions", status_code=201)
def create_session(req: SessionRequest):
    with db() as conn:
        cur=conn.execute("INSERT INTO sessions(title,session_date,capacity,booked,price,status,created_at) VALUES(?,?,?,?,?,?,?)",(req.title,req.session_date.isoformat(),req.capacity,0,req.price,req.status,datetime.now().isoformat()));conn.commit()
    return {"id":cur.lastrowid,"message":"体验场次已创建"}

@app.patch("/api/dashboard/sessions/{session_id}")
def update_session(session_id: int, req: StatusUpdate):
    if req.status not in {"开放预约","已满员","已结束","已取消"}: raise HTTPException(400,"无效场次状态")
    with db() as conn:
        cur=conn.execute("UPDATE sessions SET status=? WHERE id=?",(req.status,session_id));conn.commit()
        if not cur.rowcount: raise HTTPException(404,"场次不存在")
    return {"ok":True}

@app.post("/api/dashboard/tasks", status_code=201)
def create_task(req: TaskRequest):
    with db() as conn:
        cur=conn.execute("INSERT INTO admin_tasks(title,due_date,created_at) VALUES(?,?,?)",(req.title,req.due_date.isoformat() if req.due_date else None,datetime.now().isoformat()));conn.commit()
    return {"id":cur.lastrowid}

@app.patch("/api/dashboard/tasks/{task_id}")
def update_task(task_id: int, req: StatusUpdate):
    completed = 1 if req.status == "已完成" else 0
    with db() as conn:
        cur=conn.execute("UPDATE admin_tasks SET completed=? WHERE id=?",(completed,task_id));conn.commit()
        if not cur.rowcount: raise HTTPException(404,"任务不存在")
    return {"ok":True}

@app.post("/api/dashboard/content", status_code=201)
def create_content(req: ContentRequest):
    with db() as conn:
        cur=conn.execute("INSERT INTO content_records(name,category,summary,status,updated_at) VALUES(?,?,?,?,?)",(req.name,req.category,req.summary,req.status,datetime.now().isoformat()));conn.commit()
    return {"id":cur.lastrowid,"message":"文化档案已保存"}

@app.patch("/api/dashboard/content/{content_id}")
def update_content(content_id: int, req: StatusUpdate):
    if req.status not in {"草稿","待审核","已发布","已下架"}: raise HTTPException(400,"无效内容状态")
    with db() as conn:
        cur=conn.execute("UPDATE content_records SET status=?,updated_at=? WHERE id=?",(req.status,datetime.now().isoformat(),content_id));conn.commit()
        if not cur.rowcount: raise HTTPException(404,"档案不存在")
    return {"ok":True}
