"""Conversation state stays in the browser. Only catalog entries can become map points."""
import json
import re
import asyncio
from local_mcp import ticket_url
from math import hypot, radians, cos, ceil
from datetime import date, timedelta
import requests
from pydantic import BaseModel, Field
from platform_services import deepseek


class Preferences(BaseModel):
    days: int | None = Field(None, ge=1, le=7)
    stops: list[str] = Field(default_factory=list, max_length=50)
    areas: list[str] = Field(default_factory=list, max_length=30)
    avoid: list[str] = Field(default_factory=list, max_length=50)
    slow: bool = False
    late: bool = False
    origin: str | None = Field(None, pattern=r"^[一-鿿]{2,12}$")
    train_destination: str | None = None
    travel_date: str | None = Field(None, pattern=r"^\d{4}-\d{2}-\d{2}$")
    waiting_origin: bool = False
    train_requested: bool = False
    travelers: str | None = None


class Conversation(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    budget: int = Field(1200, ge=100, le=50000)
    preferences: Preferences = Field(default_factory=Preferences)


ALIASES = ('漆器','剪纸','鼓乐','纱阁戏人','太谷饼','佛乐','砖雕','锣鼓','晋祠','五台山',
           '小西天','云冈','悬空寺','古城','烧麦','火锅','牛肉','木塔','刀削面','壶口')
EXTRA = [
    ('云冈石窟','大同',113.1343,40.1123,'看北魏造像与第20窟露天大佛。'),
    ('悬空寺','大同·浑源',113.7178,39.6656,'出发前核对登临预约和天气。'),
    ('王家大院','晋中·灵石',111.8167,37.0167,'留意院落布局、木雕和石雕。'),
    ('壶口瀑布','临汾·吉县',110.4833,36.0833,'先确认山西侧景区开放情况。'),
]

# Cross-province destinations that can be planned even though the original
# project catalog is focused on Shanxi. Values use escaped Unicode so Windows
# PowerShell code pages cannot corrupt the data source.
DESTINATION_PLANS = {
    '\u5f00\u5c01': [
        ('\u6e05\u660e\u4e0a\u6cb3\u56ed', 114.3518, 34.7891, '\u4e86\u89e3\u5317\u5b8b\u57ce\u5e02\u98ce\u8c8c\u4e0e\u6c11\u4fd7\u8868\u6f14', 120),
        ('\u5f00\u5c01\u5e9c', 114.3412, 34.7989, '\u4e86\u89e3\u5317\u5b8b\u5b98\u5e9c\u5236\u5ea6\u548c\u5305\u516c\u6587\u5316', 90),
        ('\u94c1\u5854\u516c\u56ed', 114.3612, 34.8174, '\u6b23\u8d4f\u5317\u5b8b\u94c1\u5854\u53ca\u53e4\u57ce\u56ed\u6797', 60),
        ('\u5f00\u5c01\u9f13\u697c\u591c\u5e02', 114.3498, 34.7953, '\u54c1\u5c1d\u9c7c\u9999\u8089\u4e1d\u3001\u9ec4\u7130\u9c7c\u7b49\u5f00\u5c01\u98ce\u5473', 120),
        ('\u5305\u516c\u7960', 114.3385, 34.7862, '\u4e86\u89e3\u5305\u516c\u4f20\u8bf4\u4e0e\u5b8b\u4ee3\u5ec9\u653f\u6587\u5316', 40),
    ]
    , '\u5927\u540c': [
        ('\u4e91\u5188\u77f3\u7a9f', 113.1343, 40.1123, '\u5317\u9b4f\u7687\u5bb6\u77f3\u7a9f\uff0c\u91cd\u70b9\u770b\u6619\u8000\u4e94\u7a9f\u548c\u7b2c20\u7a9f\uff0c\u9884\u75592\u81f33\u5c0f\u65f6', 120),
        ('\u534e\u4e25\u5bfa', 113.2988, 40.0945, '\u5927\u540c\u53e4\u57ce\u5185\u7684\u8fbd\u91d1\u4f5b\u6559\u5efa\u7b51\uff0c\u91cd\u70b9\u53c2\u89c2\u5927\u96c4\u5b9d\u6bbf', 50),
        ('\u5584\u5316\u5bfa', 113.2927, 40.0912, '\u53e4\u57ce\u5185\u8fbd\u91d1\u5bfa\u9662\uff0c\u9002\u5408\u4e0e\u534e\u4e25\u5bfa\u540c\u65e5\u6f2b\u6e38', 40),
        ('\u5927\u540c\u53e4\u57ce\u5899', 113.3002, 40.0931, '\u508d\u665a\u6f2b\u6b65\u53e4\u57ce\u5899\uff0c\u51fa\u53d1\u524d\u6838\u5bf9\u5f00\u653e\u548c\u767b\u57ce\u65f6\u95f4', 30),
        ('\u5927\u540c\u535a\u7269\u9986', 113.2916, 40.0879, '\u4e86\u89e3\u4e91\u4e2d\u5730\u533a\u5386\u53f2\u548c\u5317\u9b4f\u6587\u5316\uff0c\u9884\u75592\u5c0f\u65f6', 0),
        ('\u5927\u540c\u767e\u82b1\u70e7\u9ea6', 113.2960, 40.0960, '\u54c1\u5c1d\u5927\u540c\u5730\u65b9\u98ce\u5473\uff0c\u4ef7\u683c\u4e3a\u53c2\u8003\u503c', 42),
        ('\u5927\u540c\u9f13\u697c', 113.3000, 40.0968, '\u53e4\u57ce\u4e2d\u5fc3\u5730\u6807\uff0c\u9002\u5408\u4e0e\u534e\u4e25\u5bfa\u3001\u5584\u5316\u5bfa\u540c\u65e5\u6f2b\u6b65', 0),
    ]
}


# 未明确目的地时，按天数和预算生成可选路线。
def route_recommendations(catalog, days, budget):
    """Offer concrete route starters when the user has not chosen a stop."""
    days = days or 2
    lookup = {item['name']: item for item in catalog}
    presets = [
        ('晋商古城线', ['平遥古城', '双林寺', '平遥推光漆器髹饰技艺', '平遥牛肉'],
         '第一次来山西、喜欢古建和手作', '古城慢游 + 漆器体验 + 晋商饮食'),
        ('大同古建线', ['云冈石窟', '悬空寺', '大同百花烧麦', '刀削面'],
         '喜欢历史、石窟和建筑奇观', '北魏石窟 + 悬空寺 + 大同风味'),
        ('太原周边线', ['晋祠博物馆', '清徐砖雕', '太原锣鼓'],
         '时间较短、希望交通更省心', '晋文化古建 + 非遗工坊 + 城市美食'),
    ]
    result = []
    for title, wanted, audience, theme in presets:
        available = [n for n in wanted if n in lookup or any(n in x['name'] for x in catalog)]
        result.append({'title': title, 'stops': available, 'audience': audience,
                       'theme': theme, 'days': days, 'budget': budget,
                       'reason': f'{days}天建议安排 {"、".join(available[:4])}，每天保留 2 至 4 个主要节点，预算按人均 ¥{budget} 先做参考。'})
    return result


def edits(text, catalog, areas):
    """Extract ordered stop requests, including changes like 把晋祠换成双林寺."""
    text = text.replace('云岗','云冈')
    names = {p['name']: p['name'] for p in catalog}
    for alias in ALIASES:
        match = next((name for name in names if alias in name), None)
        if match:
            names[alias] = match
    types = {'民宿':'乡村民宿','住宿':'乡村民宿','美食':'当地美食','非遗':'非遗体验','景区':'旅游景区'}
    tokens = sorted(set(names) | areas | set(types), key=len, reverse=True)
    for part in re.split('[，。；,、]|然后|再去|改去|加上|还想',text):
        for m in re.finditer('|'.join(map(re.escape,tokens)),part):
            word = m[0]
            before, after = part[:m.start()], part[m.end():]
            if after.startswith(('出发','站出发')) or before.endswith('从') and '到' in after:
                continue
            remove = bool(re.search('不想|不要|不去|删|去掉|取消|避开|排除|不住|不吃|不看|不安排',before)
                          or re.match('换成|改成|删掉|不去|去掉',after))
            yield names.get(word, types.get(word,word)), remove


# 向票务 MCP 发送工具调用并提取文本结果。
def _mcp_call(name: str, arguments: dict) -> dict:
    """Call the local streamable HTTP MCP and return its text payload."""
    payload = {"jsonrpc": "2.0", "method": "tools/call",
               "params": {"name": name, "arguments": arguments}, "id": 1}
    response = requests.post(ticket_url(),
                             json=payload, headers={"Accept": "application/json, text/event-stream"}, timeout=12)
    response.raise_for_status()
    data = response.json()
    if data.get("result",{}).get("isError"):
        raise RuntimeError("MCP 工具执行失败")
    if data.get("error"):
        raise RuntimeError(data["error"].get("message", "MCP 返回错误"))
    content = data.get("result", {}).get("content", [])
    return {"text": content[0].get("text", "") if content else ""}


# 根据出发地、到达地和日期查询站码及可选车次。
async def fetch_train_options(pref: Preferences) -> dict:
    try:
        codes = await asyncio.to_thread(_mcp_call, "get-station-code-of-citys",
                                        {"citys": f"{pref.origin}|{pref.train_destination}"})
        mapping = json.loads(codes["text"])
        from_code = mapping.get(pref.origin, {}).get("station_code")
        to_code = mapping.get(pref.train_destination, {}).get("station_code")
        if not from_code or not to_code:
            return {"status": "error", "message": "没有找到对应的12306车站代码，请换成城市名重试。"}
        tickets = await asyncio.to_thread(_mcp_call, "get-tickets", {
            "fromStation": from_code, "toStation": to_code, "date": pref.travel_date})
        text = re.sub(r"\(telecode:[A-Z]+\)", "", tickets["text"])
        rows = []
        blocks = re.split(r"\n(?=[A-Z]?\d+ )", text)
        for block in blocks:
            first = block.strip().splitlines()
            if not first or "->" not in first[0]:
                continue
            head = re.match(r"(\S+)\s+(.+?)\s+->\s+(.+?)\s+(\d{2}:\d{2})\s+->\s+(\d{2}:\d{2})\s+历时[:：](\S+)", first[0])
            if not head: continue
            seats = [line.strip().lstrip('-').strip() for line in first[1:] if line.strip().startswith('-')]
            fares = [float(m[1]) for seat in seats if re.search(r'有票|剩余[1-9]\d*张',seat)
                     if (m:=re.search(r'(\d+(?:\.\d+)?)元',seat))]
            rows.append({"price":min(fares) if fares else None,"train": head.group(1), "from": head.group(2), "to": head.group(3),
                         "depart": head.group(4), "arrive": head.group(5), "duration": head.group(6),
                         "seats": seats})
        if not rows:
            return {"status":"empty","message":"未查到可展示的车次，请更换日期或在铁路 12306 核实。"}
        rows.sort(key=lambda t:(t["price"] is None,t["depart"]))
        return {"status": "ok", "date": pref.travel_date, "origin": pref.origin,
                "destination": pref.train_destination, "from_code": from_code, "to_code": to_code,
                "trains": rows[:8]}
    except Exception as exc:
        return {"status": "unavailable", "message": "12306 查询暂时不可用，请确认 MCP 已启动或稍后重试。",
                "detail": type(exc).__name__}


# 合并本轮偏好，检查冲突，再按区域、时间和预算排出日程。
async def customize(req, records):
    catalog = [dict(p, type=p.get('type','非遗体验')) for p in records]
    catalog.extend(dict(name=n,city=c,lng=x,lat=y,summary=d,price=None,
                        duration=150,type='旅游景区',booking=False) for n,c,x,y,d in EXTRA)
    # Add supported out-of-province destination records before extracting
    # entities, so a city mentioned in the user's route becomes a real plan.
    for city, points in DESTINATION_PLANS.items():
        catalog.extend(dict(name=name, city=city, lng=lng, lat=lat, summary=summary,
                            price=price, duration=120, type='旅游景区' if '夜市' not in name else '当地美食',
                            booking=False) for name,lng,lat,summary,price in points)
    names = {p['name']:p for p in catalog}
    areas = {a for p in catalog for a in p['city'].split('·')} - {'山西'}
    kinds = {p['type'] for p in catalog}
    pref = req.preferences
    text = req.message.strip()
    if not text:
        return {'reply':'想去哪里？可以先告诉我一个景点。'}
    route_match = re.search(r'(?:\u4ece|\u7531)\s*([\u4e00-\u9fff]{2,8})\s*(?:\u5230|\u53bb|\u524d\u5f80)\s*([\u4e00-\u9fff]{2,12})', text)
    route_in_this_turn = bool(route_match)
    if route_match:
        pref.origin = route_match.group(1).removesuffix('\u5e02')
        pref.train_destination = route_match.group(2).removesuffix('\u5e02')
        pref.train_requested = bool(re.search(r'\u706b\u8f66|\u8f66\u7968|\u9ad8\u94c1|\u52a8\u8f66|\u5217\u8f66|\u8d2d\u7968|\u8f66\u6b21', text))
        # A route itself is enough to identify the destination. The user can
        # still explicitly say “只做旅游攻略” to skip ticket lookup.
        if not re.search(r'\u53ea\u505a\u65c5\u6e38\u653b\u7565|\u4e0d\u67e5\u7968|\u81ea\u9a7e', text):
            pref.train_requested = True
    if re.search(r'\u5bf9\u8c61|\u60c5\u4fa3|\u4e24\u4eba|\u7537\u670b\u53cb|\u5973\u670b\u53cb', text):
        pref.travelers = '\u60c5\u4fa3'
    day_match = re.search(r'(\d+)\s*[\u5929\u65e5]|([\u4e00\u4e8c\u4e24\u4e09\u56db\u4e94\u516d\u4e03])\s*[\u5929\u65e5]', text)
    if day_match:
        pref.days = int(day_match.group(1)) if day_match.group(1) else {'\u4e00':1,'\u4e8c':2,'\u4e24':2,'\u4e09':3,'\u56db':4,'\u4e94':5,'\u516d':6,'\u4e03':7}[day_match.group(2)]
    # 信息已经足够形成路线时，默认先给三天完整方案，减少串行追问。
    if pref.days is None and (route_in_this_turn or re.search('帮我规划|直接生成|做个攻略|安排一下', text)):
        pref.days = 3
    if '\u660e\u5929' in text:
        pref.travel_date = (date.today() + timedelta(days=1)).isoformat()
    elif '\u540e\u5929' in text:
        pref.travel_date = (date.today() + timedelta(days=2)).isoformat()
    amount_match = re.search(r'(?:\u9884\u7b97|\u4eba\u5747|\u6bcf\u4eba|\u63a7\u5236\u5728|\u964d\u5230)\D{0,8}(\d{3,5})', text)
    if amount_match:
        req.budget = int(amount_match.group(1))
    if re.search('重新规划|重新开始|换个地方',text):
        pref = Preferences()
    if re.fullmatch(r'[1-7一二两三四五六七]',text) and not pref.days:
        text += '天'
    if re.fullmatch(r'\d{3,5}',text):
        text += '元'
    if re.search('只做旅游攻略|不查票|不用查|不坐火车|自驾|不买票',text):
        pref.train_requested = pref.waiting_origin = False
        pref.origin = pref.travel_date = pref.train_destination = None
    else:
        text = text.replace('出发地是','从').replace('出发地：','从')
        start = re.search(r'(?:从|由)\s*([一-鿿]{2,8}?)(?=出发|乘|坐|到|去|前往|，|,|\s|$)',text)
        if not start:
            start = re.search(r'(?:^|明天|后天|今天|[，, ])([一-鿿]{2,6}?)(?=出发|到(?:太原|平遥|大同|晋祠|云冈))',text)
        # “每天晚点出发”等时间要求保留给排程逻辑，避免被当成出发城市。
        if start and not re.search(r'(?:明天|后天|今天|每天|早上|晚点|早点|上午|下午|晚一点|早一点)$', start[1]):
            pref.origin = start[1].removesuffix('市')
            pref.train_requested = True
            text = text[:start.start()]+' '+text[start.end():]
        elif pref.waiting_origin and re.fullmatch('[一-鿿]{2,8}',text) and not re.search('明天|今天|后天|出发|车票|高铁|改去',text):
            pref.origin = text.removesuffix('市')
            text = '补充出发地'
        if re.search('火车|车票|高铁|动车|列车|铁路|查票|购票|车次|买票',text):
            pref.train_requested = True
        when = re.search(r'(?:(20\d\d)[年./-])?(\d{1,2})[月./-](\d{1,2})[日号]?',text)
        today = date.today()
        if when:
            try:
                travel = date(int(when[1] or today.year),int(when[2]),int(when[3]))
                if not when[1] and travel<today:
                    travel = travel.replace(year=today.year+1)
                pref.travel_date = travel.isoformat()
            except ValueError:
                pref.travel_date = None
            text = text.replace(when[0],' ')
        for offset,word in enumerate(('今天','明天','后天','大后天')):
            if word in text:
                pref.travel_date = (today+timedelta(days=offset)).isoformat()
    changes = list(edits(text,catalog,areas))
    if re.search('随便|你推荐|你安排|帮我选|直接生成',text) and not (pref.areas or pref.stops or changes):
        changes.append(('平遥',False))
    if re.search('换个地方|改去|换成去',text) and not changes:
        return {'stage':'clarify','reply':'这个目的地暂时无法匹配。可以告诉我具体的景点吗？原攻略暂时保留。',
                'suggestions':['改去平遥','改去大同','改去太原']}
    options = set(names) | areas | kinds
    prompt = ('提取本轮行程修改，返回JSON。add和remove是本轮明确指定和排除的地点数组，'
              '只允许候选原名，优先具体地点，不添加未要求的点。days是明确旅行天数，budget是人均预算，'
              'slow和late分别表示慢节奏和晚出发。未提及字段省略。候选为'+json.dumps(sorted(options),ensure_ascii=False))
    raw, _ = await deepseek([{'role':'system','content':prompt},
                             {'role':'user','content':json.dumps({'prior':pref.model_dump(),'request':text},ensure_ascii=False)}],
                            json_mode=True,timeout=10,max_tokens=400)
    try:
        patch = json.loads(raw or '{}')
    except ValueError:
        patch = {}
    if not isinstance(patch,dict):
        patch = {}
    for key in ('add','remove'):
        if isinstance(patch.get(key),list):
            changes.extend((n,key=='remove') for n in patch[key] if isinstance(n,str) and n in options and n not in dict(changes))
    for key in ('late','slow'):
        if isinstance(patch.get(key),bool):
            setattr(pref,key,patch[key])
    if re.search('慢|轻松|休闲|老人|长辈|小孩|亲子|别太赶',text):
        pref.slow = True
    elif re.search('紧凑|充实|多安排',text):
        pref.slow = False
    if re.search('晚一点出发|晚点出发|睡懒觉|不早起|不起早|晚出发',text):
        pref.late = True
    elif '早出发' in text:
        pref.late = False
    day = re.search(r'(?<![第\d])(?:过)?(\d+|[一二两三四五六七八九十])\s*(?:天|日(?!期))',text)
    number = day[1].translate(str.maketrans('一二两三四五六七八九十','1223456789A')) if day else ''
    days = int(number) if number.isdigit() else 10 if number else patch.get('days',pref.days)
    if not day and re.search('周末两天|这个周末|周末游|你安排|直接生成',text) and not pref.days:
        days = 2
    amount = re.search(r'(?:预算|人均|每人|控制在|改成|降到|¥|￥)\D{0,5}(\d{3,})|(\d{3,})\s*[块元]',text)
    budget = int(amount[1] or amount[2]) if amount else patch.get('budget',req.budget)
    if days is not None and (type(days)!=int or not 1<=days<=7) or type(budget)!=int or not 100<=budget<=50000:
        return {'reply':'目前支持 1 至 7 天，人均预算 100 至 50000 元。你想如何调整？'}
    pref.days = days
    pref.areas = [a for a in pref.areas if a in areas]
    pref.stops = [n for n in pref.stops if n in names or n in kinds]
    if re.search('换成去|改去|只去|只想去',text) and any(not remove for _,remove in changes):
        pref.stops.clear()
        pref.areas.clear()
    for name, remove in changes:
        targets = pref.areas if name in areas else pref.stops
        if name in targets:
            targets.remove(name)
        if name in pref.avoid:
            pref.avoid.remove(name)
        if remove:
            pref.avoid.append(name)
        else:
            targets.append(name)
    pref.avoid = list(dict.fromkeys(pref.avoid))
    # 构建追问响应，带回已经确认的偏好和预算。
    def ask(stage, reply, suggestions):
        return dict(stage=stage, reply=reply, suggestions=suggestions,
                    preferences=pref, budget=budget)

    concrete = [n for n in pref.stops if n in names]
    if not concrete and not pref.areas:
        recs = route_recommendations(catalog, days, budget)
        known = f'已记下 {days} 天和人均 ¥{budget} 的预算。' if days else f'先按人均 ¥{budget} 做参考。'
        return dict(stage='suggestion', reply=known+'还没有指定景点，我先给你三条可执行的方向。你可以点选一条，也可以告诉我偏好的城市、非遗或节奏，我会继续细化成完整攻略。',
                    suggestions=[r['title'] for r in recs], recommendations=recs,
                    preferences=pref, budget=budget)
    if days is None:
        place = '、'.join(concrete or pref.areas)
        recs = route_recommendations(catalog, 2, budget)
        focused = [r for r in recs if any(place_part in r['title'] for place_part in ('平遥','大同','太原'))]
        return dict(stage='duration', reply=f'记下了，目的地是{place}。为了先让你看到可执行的参考，我按两天展示一版预览。你准备玩几天？',
                    suggestions=['一天','两天','三天','你安排'], recommendations=focused or recs,
                    preferences=pref, budget=budget)
    # 过滤用户明确排除的地点、类型和地区。
    def allowed(p):
        return not set([p['name'],p['type'],*p['city'].split('·')]).intersection(pref.avoid)
    pool = [p for p in catalog if allowed(p)]
    chosen = [names[n] for n in pref.stops if n in names and allowed(names[n])]
    for area in pref.areas:
        if not any(area in p['city'] for p in chosen):
            matches = [p for p in pool if area in p['city']]
            if matches:
                chosen.append(min(matches,key=lambda p:p['type']!='旅游景区'))
    if not chosen and pref.stops and not pref.areas:
        chosen = [p for p in pool if p['type'] in pref.stops][:1]
    if not chosen:
        return {'reply':'当前条件下没有匹配的地点，可以换个目的地吗？','preferences':pref,'budget':budget}
    limit = 2 if pref.slow else 4
    regions = list(dict.fromkeys(p['city'] for p in chosen))
    if pref.areas:
        regions.sort(key=lambda r: next((i for i,a in enumerate(pref.areas) if a in r),len(pref.areas)))
    if len(regions)>days:
        return ask('conflict',f"选了{'、'.join(regions)}，按每天一个区域安排至少需要 {len(regions)} 天。想延长还是只保留一处？",
                   ([f'改成{len(regions)}天'] if len(regions)<=7 else []) +
                   ['只去'+r.split('·')[-1] for r in regions[:3]])
    if pref.train_requested:
        area = regions[0].split('·')
        pref.train_destination = area[-1] if area[0] in ('晋中','山西') else area[0]
        pref.waiting_origin = not pref.origin
        # 首轮已经说清路线时先生成攻略，车次信息稍后补充。
        if not pref.origin and not route_in_this_turn:
            return ask('transport','去'+pref.train_destination+'的车票，从哪个城市出发？可直接回复城市名。',
                       ['从北京出发','从西安出发','只做旅游攻略'])
        if pref.origin==pref.train_destination:
            pref.waiting_origin = True
            if not route_in_this_turn:
                return ask('transport','出发地和目的地相同，需要换一个出发城市吗？',['只做旅游攻略'])
        if (not pref.travel_date or pref.travel_date < date.today().isoformat()) and not route_in_this_turn:
            return ask('transport',f'{pref.origin}到{pref.train_destination}，哪天出发？请给出有效的未来日期或今天。',
                       ['今天','明天','后天','只做旅游攻略'])
    # Reserve the cost of requested stops before adding optional visits.
    remaining = budget - sum(p['price'] or 0 for p in chosen)
    timeline, used = [], set()
    for i in range(days):
        region = regions[i*len(regions)//days]
        anchors = [p for p in chosen if p['city']==region and p['name'] not in used]
        chosen_names = {x['name'] for x in chosen}
        nearby = [p for p in pool if p['city']==region and p['name'] not in chosen_names and p['name'] not in used
                  and p['type']!='乡村民宿']
        nearby.sort(key=lambda p:(p['type'] not in pref.stops,p['type']=='当地美食'))
        count = max(1,sum(regions[j*len(regions)//days]==region for j in range(i,days)))
        daily_limit = 2 if i == 0 and pref.origin and pref.train_requested else limit
        take = min(daily_limit,(len(anchors)+count-1)//count)
        picks = anchors[:take]
        slots = min(daily_limit-take, (len(nearby)+count-1)//count)
        for option in nearby:
            if slots <= 0:
                break
            cost = option['price'] or 0
            if cost > remaining:
                continue
            if option['type'] == '当地美食' and any(x['type']==option['type'] for x in picks):
                continue
            picks.append(option)
            remaining -= cost
            slots -= 1
        if not picks:
            timeline.append(dict(day=i+1,title=region,theme='自由活动',
                                 weather_note='暂无更多匹配点位，预留休息或返程时间',items=[]))
            continue
        # Keep a meal near midday and allow time between visits.
        picks.sort(key=lambda p: p['type']=='乡村民宿')
        meal = next((p for p in picks if p['type']=='当地美食'),None)
        if meal:
            picks.remove(meal)
            picks.insert(1,meal)
        # 首日包含跨城交通时，按抵达后的下午开始安排，避免把车程和景点重叠。
        minute = (14 if i == 0 and pref.origin and pref.train_requested else (11 if pref.late else 9))*60
        items = []
        for p in picks:
            used.add(p['name'])
            items.append(dict(time=f'{minute//60:02}:{minute%60:02}',name=p['name'],type=p['type'],city=region,
                              desc=p['summary'],
                              duration=f"{p['duration']}分钟",
                              cost=p['price'],image=p.get('image'),
                              lat=p['lat'],lng=p['lng'],booking=p.get('booking',True)))
            minute += p['duration'] + (60 if pref.slow else 40)
        timeline.append(dict(day=i+1,title=region,theme='慢游' if pref.slow else '文化漫游',
                             weather_note='时间为建议，请核实开放和交通',items=items))
    missing = [p['name'] for p in chosen if p['name'] not in used]
    total = sum(item['cost'] or 0 for d in timeline for item in d['items'])
    reply = f"按人均 {budget} 元安排了 {days} 天，"+' → '.join(dict.fromkeys(d['title'] for d in timeline))+'。'
    if pref.avoid:
        reply += '已排除' + '、'.join(pref.avoid) + '。'
    if pref.slow:
        reply += f'慢游模式每天最多安排 {limit} 站。'
    if pref.late:
        reply += '有行程的日期从 11:00 开始游览。'
    if any(not d['items'] for d in timeline):
        reply += '部分日期没有更多匹配地点，已留作自由活动。'
    if missing:
        reply += '还有'+ '、'.join(missing)+'没排下，建议增加天数。'
    if total>budget:
        reply += f'已知项目费用超出预算 {total-budget} 元，可删减项目或调高预算。'

    tips = ['开放时间、票价和体验名额请向景区或工坊确认。', '地图连线仅表示游览顺序，出发前请逐站查看导航。']
    if days>1:
        tips.append('建议在'+timeline[0]['title']+'附近安排首晚住宿，未列出的住宿费需另计。')
    if len(regions)>1:
        tips.append('跨区域当天请为转车和行李寄存预留时间，具体班次以官方查询为准。')
    if missing:
        tips.append('未排入：'+'、'.join(missing)+'，可增加天数或改成更紧凑的节奏。')
    if total>budget:
        tips.append(f'已知费用超出人均预算 {total-budget} 元。')

    route = ' → '.join(regions)
    transport = await fetch_train_options(pref) if pref.train_requested and pref.origin and pref.travel_date else None
    if pref.train_requested and transport and transport.get('status') == 'ok' and transport.get('trains'):
        tips.insert(0, f"已查询 {pref.travel_date} 的 {pref.origin} → {pref.train_destination} 车次，余票和票价以购票时为准。")
    elif pref.train_requested:
        tips.insert(0, transport.get('message', '车票暂时无法查询，请稍后重试。') if transport else '车票暂时无法查询，请稍后重试。')
    for day in timeline:
        previous = None
        for item in day["items"]:
            if previous:
                item["leg"] = estimate_leg(previous,item)
            previous = item
    reply += '需要导航到第一站吗？'
    if transport and transport.get("status")=="ok":
        first = transport["trains"][0]
        fare = f"有票席位 {first['price']:g} 元起" if first["price"] is not None else "票价待核实"
        reply += f" {first['train']} 历时 {first['duration']}，{fare}。要前往 12306 购票吗？"
    else:
        reply += '要查车次和票价，或前往 12306 购票吗？'
    plan = dict(transport=transport, tips=tips,title=f'{route} · {days} 日游' ,subtitle=f'人均预算 ¥{budget} · 未计交通及待核实费用',
                source='deepseek' if patch else 'local',days=timeline,
                budget={'人均上限':budget,'已知项目':total,'可用余额':max(0,budget-total),'total':budget})
    suggestions = ['紧凑一点' if pref.slow else '节奏慢一点', '早出发' if pref.late else '晚点出发']
    if days<7:
        suggestions.append(f'改成{days+1}天')
    return dict(stage='ready',preferences=pref,budget=budget,plan=plan,reply=reply,suggestions=suggestions)



# 由坐标近似估算站间步行或驾车时间及单车费用。
def estimate_leg(a,b):
    """Illustrative one-car estimate between two known points, never a live quote."""
    dx = (b['lng']-a['lng'])*cos(radians((a['lat']+b['lat'])/2))
    distance = 111*hypot(dx,b['lat']-a['lat'])
    if distance < 0.05:
        return '同一参考点，具体步行距离请看导航'
    if distance <= 1:
        return f'步行约 {ceil(distance*1.3*15)} 分钟 · 免费'
    km = distance*1.3
    return f'驾车约 {ceil(km*2)} 分钟 · 打车约 ¥{ceil(8+max(0,km-2)*2)}/车'
