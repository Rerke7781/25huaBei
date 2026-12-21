"""Conversation state stays in the browser. Only catalog entries can become map points."""
import json
import re
from pydantic import BaseModel, Field
from platform_services import deepseek


class Preferences(BaseModel):
    days: int = Field(2, ge=1, le=7)
    stops: list[str] = Field(default_factory=list, max_length=50)
    areas: list[str] = Field(default_factory=list, max_length=30)
    avoid: list[str] = Field(default_factory=list, max_length=50)
    slow: bool = False
    late: bool = False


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


async def customize(req, records):
    catalog = [dict(p, type=p.get('type','非遗体验')) for p in records]
    catalog.extend(dict(name=n,city=c,lng=x,lat=y,summary=d,price=None,
                        duration=150,type='旅游景区',booking=False) for n,c,x,y,d in EXTRA)
    names = {p['name']:p for p in catalog}
    areas = {a for p in catalog for a in p['city'].split('·')} - {'山西'}
    kinds = {p['type'] for p in catalog}
    pref = req.preferences
    text = req.message.strip()
    if not text:
        return {'reply':'想去哪里？可以先告诉我一个景点。'}
    if re.search('重新规划|重新开始|换个地方',text):
        pref = Preferences()
    changes = list(edits(text,catalog,areas))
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
    if re.search('晚点出发|睡懒觉|不早起|不起早|晚出发',text):
        pref.late = True
    elif '早出发' in text:
        pref.late = False
    day = re.search(r'(\d+|[一二两三四五六七八九十])\s*[天日]',text)
    number = day[1].translate(str.maketrans('一二两三四五六七八九十','1223456789A')) if day else ''
    days = int(number) if number.isdigit() else 10 if number else patch.get('days',pref.days)
    amount = re.search(r'(?:预算|人均|每人|控制在|改成|降到|¥|￥)\D{0,5}(\d{3,})|(\d{3,})\s*[块元]',text)
    budget = int(amount[1] or amount[2]) if amount else patch.get('budget',req.budget)
    if type(days)!=int or not 1<=days<=7 or type(budget)!=int or not 100<=budget<=50000:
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
    if not pref.stops and not pref.areas:
        return {'reply':'想围绕哪个地点安排？比如平遥古城、云冈石窟、晋祠，或直接告诉我想体验的手艺。',
                'preferences':pref,'budget':budget}
    def allowed(p):
        return not set([p['name'],p['type'],*p['city'].split('·')]).intersection(pref.avoid)
    pool = [p for p in catalog if allowed(p)]
    chosen = [names[n] for n in pref.stops if n in names and allowed(names[n])]
    for area in pref.areas:
        if not any(area in p['city'] for p in chosen):
            matches = [p for p in pool if area in p['city']]
            if matches:
                chosen.append(min(matches,key=lambda p:p['type']!='旅游景区'))
    if not chosen and pref.stops:
        chosen = [p for p in pool if p['type'] in pref.stops][:1]
    if not chosen:
        return {'reply':'当前条件下没有匹配的地点，可以换个目的地吗？','preferences':pref,'budget':budget}
    limit = 2 if pref.slow else 4
    regions = list(dict.fromkeys(p['city'] for p in chosen))
    if pref.areas:
        regions.sort(key=lambda r: next((i for i,a in enumerate(pref.areas) if a in r),len(pref.areas)))
    # Reserve the cost of requested stops before adding optional visits.
    remaining = budget - sum(p['price'] or 0 for p in chosen)
    timeline, used = [], set()
    for i in range(days):
        region = regions[i*len(regions)//days]
        anchors = [p for p in chosen if p['city']==region and p['name'] not in used]
        nearby = [p for p in pool if p['city']==region and p not in chosen and p['name'] not in used
                  and p['type']!='乡村民宿']
        nearby.sort(key=lambda p:(p['type'] not in pref.stops,p['type']=='当地美食'))
        count = max(1,sum(regions[j*len(regions)//days]==region for j in range(i,days)))
        take = min(limit,(len(anchors)+count-1)//count)
        picks = anchors[:take]
        slots = min(limit-take, (len(nearby)+count-1)//count)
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
        late = 11 if pref.late else 9
        items = []
        for j,p in enumerate(picks):
            used.add(p['name'])
            items.append(dict(time=f'{late+3*j:02}:00',name=p['name'],type=p['type'],city=region,
                              desc=p['summary'],
                              duration=f"{p['duration']}分钟",
                              cost=p['price'],image=p.get('image'),
                              lat=p['lat'],lng=p['lng'],booking=p.get('booking',True)))
        timeline.append(dict(day=i+1,title=region,theme='慢游' if pref.slow else '文化漫游',
                             weather_note='时间为建议，请核实开放和交通',items=items))
    missing = [p['name'] for p in chosen if p['name'] not in used]
    total = sum(item['cost'] or 0 for d in timeline for item in d['items'])
    reply = f"按人均 {budget} 元安排了 {days} 天，"+' → '.join(dict.fromkeys(d['title'] for d in timeline))+'。'
    if any(not d['items'] for d in timeline):
        reply += '部分日期没有更多匹配地点，已留作自由活动。'
    if missing:
        reply += '还有'+ '、'.join(missing)+'没排下，建议增加天数。'
    if total>budget:
        reply += f'已知项目费用超出预算 {total-budget} 元，可删减项目或调高预算。'
    reply += '还想加什么，或者去掉哪一站？'
    plan = dict(title=f'{days} 日 · 山西定制之旅',subtitle=f'人均预算 ¥{budget} · 未计交通及待核实费用',
                source='deepseek' if patch else 'local',days=timeline,
                budget={'人均上限':budget,'已知项目':total,'可用余额':max(0,budget-total),'total':budget})
    return dict(preferences=pref,budget=budget,plan=plan,reply=reply)

