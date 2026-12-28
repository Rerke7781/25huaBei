const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const state = {heritage:[], routes:[], places:[], placeType:'全部', category:'全部', query:'', currentHeritage:null, config:{baiduMapAk:'',aiEnabled:false},chatHistory:[],voiceEnabled:true,paymentTimer:null};

// 调用后端 JSON API，统一处理请求头和错误
async function api(path, options={}) {
  const res = await fetch(path, {headers:{'Content-Type':'application/json'}, ...options});
  if (!res.ok) throw new Error((await res.json().catch(()=>({}))).detail || '服务暂时不可用');
  return res.json();
}
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function currentView(){
  const path = location.pathname.slice(1);
  const alias = {'student-planning':'planner', 'travel-guides':'routes'};
  return alias[path] || $$('.view').find(v=>v.id===path)?.id || 'home';
}
window.addEventListener('popstate',()=>showView(currentView(),false));
// 切换单页应用视图并同步浏览器地址
function showView(id, push=true){
  if(push && id!==currentView()) history.pushState(null,'',id==='home'?'/':'/'+id);
  $$('.view').forEach(v=>v.classList.toggle('active',v.id===id));
  $$('.nav-link').forEach(v=>v.classList.toggle('active',v.dataset.view===id));
  // 规划页使用左侧唯一对话区，避免全局浮窗遮挡右侧攻略。
  if(id==='planner') closeChat();
  window.scrollTo({top:0,behavior:'smooth'});

}
$$('[data-view]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();showView(el.dataset.view)}));
$$('[data-toast]').forEach(el=>el.addEventListener('click',()=>toast(el.dataset.toast)));

function heritageCard(item){return `<article class="heritage-card" data-heritage="${item.id}" tabindex="0">
  <div class="photo"><img src="/static/${item.image}" alt="${item.name}" loading="lazy" onerror="this.onerror=null;this.src='/static/assets/gujianzhu.jpg'"><span class="badge">${item.level} · ${item.category}</span></div>
  <div class="card-copy"><h3>${item.name}</h3><p>${item.summary}</p><div class="meta"><span>⌖ ${item.city}</span><span>读懂这门手艺 →</span></div></div></article>`}
function routeCard(item){return `<article class="route-card"><img src="/static/${item.cover}" alt="${item.title}" loading="lazy" onerror="this.onerror=null;this.src='/static/assets/gujianzhu.jpg'"><div class="route-copy"><small>${item.badge} · ${item.days}日</small><h3>${item.title}</h3><p>${item.stops.join(' · ')}</p><div class="route-bottom"><span>参考 ¥${item.price}/人</span><button class="btn pale" data-route-plan="${item.id}">用此主题定制</button></div></div></article>`}
function navigationUrl(item){const p=new URLSearchParams({origin:'我的位置',destination:`latlng:${item.lat},${item.lng}|name:${item.name}`,mode:'driving',region:item.city||'山西',output:'html',coord_type:'bd09ll',src:'webapp.jinyizhilv.platform'});return `https://api.map.baidu.com/direction?${p.toString()}`}
function placeCard(item){return `<article class="place-card"><img src="/static/${item.image}" alt="${item.name}" loading="lazy" onerror="this.onerror=null;this.src='/static/assets/gujianzhu.jpg'"><div class="place-card-body"><span class="place-type">${item.type} · ${item.city}</span><h3>${item.name}</h3><p>${item.summary}</p><div class="place-actions"><a href="${navigationUrl(item)}" target="_blank" rel="noopener">百度地图导航</a>${item.booking?`<button data-place-book="${item.id}">预约 · ¥${item.price}</button>`:''}</div></div></article>`}

// 并行加载非遗、路线、景点和配置数据
async function loadContent(){
  try{
    const [h,r,p,c]=await Promise.all([api('/api/heritage'),api('/api/routes'),api('/api/places'),api('/api/config')]);state.heritage=h.items;state.routes=r.items;state.places=p.items;state.config=c;
    $('#home-heritage').innerHTML=state.heritage.slice(0,3).map(heritageCard).join('');
    $('#heritage-list').innerHTML=state.heritage.map(heritageCard).join('');
    $('#home-routes').innerHTML=state.routes.map(routeCard).join('');
    $('#routes-list').innerHTML=state.routes.map(routeCard).join('');
    renderPlaces();
    $('#ai-state').textContent=c.aiEnabled?`DeepSeek · ${c.aiReason}`:'本地引擎 · 请配置 DeepSeek 密钥';
    bindDynamic();
  }catch(e){toast(e.message)}
}
function bindDynamic(){
  $$('[data-heritage]').forEach(el=>{el.onclick=()=>openDetail(el.dataset.heritage);el.onkeydown=e=>{if(e.key==='Enter')openDetail(el.dataset.heritage)}});
  $$('[data-route-plan]').forEach(el=>el.onclick=()=>{
    const route=state.routes.find(r=>r.id===el.dataset.routePlan);
    resetTrip();
    requestTrip(route.stops.join('、')+'，'+route.days+'天',route.price);
  });
  $$('[data-place-book]').forEach(el=>el.onclick=()=>{const p=state.places.find(x=>x.id===el.dataset.placeBook);if(p)openBooking(p.name,p.price,p.type,p.image)});
}
function renderPlaces(){
  const list=$('#place-list');
  const items=state.placeType==='全部'?state.places:state.places.filter(x=>x.type===state.placeType);
  list.innerHTML=items.map(placeCard).join('');
  bindDynamic();
}
$$('#place-filters button').forEach(b=>b.onclick=()=>{$$('#place-filters button').forEach(x=>x.classList.remove('active'));b.classList.add('active');state.placeType=b.textContent;renderPlaces()});
function filterHeritage(){
  const items=state.heritage.filter(x=>(state.category==='全部'||x.category===state.category)&&(!state.query||JSON.stringify(x).toLowerCase().includes(state.query.toLowerCase())));
  $('#heritage-list').innerHTML=items.length?items.map(heritageCard).join(''):'<p>暂未找到相关项目，换个关键词试试。</p>';bindDynamic();
}
$('#heritage-search').addEventListener('input',e=>{state.query=e.target.value;filterHeritage()});
$$('#category-filters button').forEach(b=>b.onclick=()=>{$$('#category-filters button').forEach(x=>x.classList.remove('active'));b.classList.add('active');state.category=b.textContent;filterHeritage()});

function openDetail(id){
  const item=state.heritage.find(x=>x.id===id);if(!item)return;state.currentHeritage=item;
  const content=$('#detail-content');
  content.innerHTML=`<div class="detail-hero"><img src="/static/${item.image}" alt="${item.name}"></div><div class="detail-body"><span class="eyebrow">${item.level} · ${item.city}</span><h2>${item.name}</h2><p>${item.story}</p><div class="tag-row">${item.tags.map(x=>`<span>${x}</span>`).join('')}</div><h3>五步读懂核心工序</h3><div class="craft-steps">${item.craft.split('、').map((x,i)=>`<span><b>0${i+1}</b><br>${x}</span>`).join('')}</div><div class="detail-actions"><button class="btn primary" type="button" data-book-item="${item.id}">预约体验 · ¥${item.price}</button><button class="btn" type="button" data-ask-item="${item.id}">问问晋小遗</button></div><p class="form-note">演示资料与价格，正式上线前由合作传承方共同审核。</p></div>`;
  $('#detail-drawer').classList.add('open');$('#detail-drawer').setAttribute('aria-hidden','false');
  $('[data-book-item]',content).onclick=()=>{closeDetail();openBooking(item.name,item.price,'非遗体验',item.image)};
  $('[data-ask-item]',content).onclick=()=>{closeDetail();openChat(`请介绍一下${item.name}`)};
}
function closeDetail(){ $('#detail-drawer').classList.remove('open');$('#detail-drawer').setAttribute('aria-hidden','true') }
$$('[data-close]').forEach(x=>x.onclick=closeDetail);

const tripForm = $('#planner-form');
const tripInput = tripForm.elements.request;
const tripLog = $('#trip-log');
const emptyPlan = $('#planner-result').innerHTML;
const greeting = tripLog.innerHTML;
let activePlan=null;
let preferences = {};
let pending = false;
function resetTrip(){
  if(pending)return;
  activePlan=null;
  preferences={};
  $('#trip-options').replaceChildren();
  $('#trip-status').textContent='';
  $('#view-guide').hidden=true;
  tripForm.reset();
  tripInput.placeholder='输入想法或修改要求，回车发送';
  tripLog.innerHTML=greeting;
  $('#trip-examples').hidden=false;
  $('#planner-result').innerHTML=emptyPlan;
  tripInput.focus();
}
function addTurn(message,user=false){
  const line=document.createElement('p');
  if(user)line.className='mine';
  line.textContent=message;
  tripLog.append(line);
  tripLog.scrollTop=tripLog.scrollHeight;
  return line;
}
function renderRecommendations(items){
  if(!items?.length)return;
  const container=document.createElement('div');
  container.className='route-recommendations';
  container.innerHTML=items.map((item,index)=>`<article class="route-suggestion"><div class="route-suggestion-top"><span>0${index+1}</span><h3>${escapeHtml(item.title)}</h3></div><p>${escapeHtml(item.audience)}</p><b>${escapeHtml(item.theme)}</b><small>${escapeHtml(item.reason)}</small><button type="button" data-route-choice="${escapeHtml(item.stops.join('、'))}">按这条路线继续</button></article>`).join('');
  container.querySelectorAll('[data-route-choice]').forEach(button=>button.onclick=()=>requestTrip(button.dataset.routeChoice+'，'+(preferences.days||2)+'天'));
  const result=$('#planner-result');
  result.innerHTML='<div class="recommendation-intro"><h2>先从这三条路线里选方向</h2><p>这是基于山西非遗、景区和美食资料整理的参考组合。选中后，我会继续生成每日时间、地图、预算和交通建议。</p></div>';
  result.append(container);
}
// 提交或继续修改 AI 行程，保留当前对话偏好
async function requestTrip(text,budget=tripForm.elements.budget.value){
  if(pending)return;
  if(activePlan && /^(导航|开始导航|打开导航|给我导航|我要导航|购票|买票|去购票|前往12306|购买车票)$/.test(text.trim())){
    closeChat();
    showView('planner');
    tripInput.value='';
    addTurn(text,true);
    addTurn('请点击下方按钮打开对应服务。购票前请在铁路 12306 核对车次和日期。');
    offerActions(activePlan);
    return;
  }
  closeChat();
  if(!$('#planner').classList.contains('active')){
    showView('planner');
    tripForm.scrollIntoView({block:'start'});
  }
  tripForm.elements.budget.value=budget;
  if(!text.trim()&&!Object.keys(preferences).length){tripInput.focus();return}
  text=text.trim()||'调整人均预算为'+budget+'元';
  pending=true;
  $('#trip-examples').hidden=true;
  tripInput.value='';
  addTurn(text,true);
  const waiting=addTurn('正在梳理你的需求…');
  const controls=tripForm.querySelectorAll('button,input,textarea');
  controls.forEach(el=>el.disabled=true);
  try{
    const result=await api('/api/plan/conversation',{method:'POST',
      body:JSON.stringify({message:text,budget:Number(budget),preferences})});
    if(result.preferences)preferences=result.preferences;
    if(result.budget)tripForm.elements.budget.value=result.budget;
    waiting.textContent=result.reply;
    if(result.stage==='answer')return;
    if(result.stage==='ready'){
      renderPlan(result.plan);
      $('#view-guide').hidden=false;
      activePlan=result.plan;
      offerActions(activePlan);
    }else if(result.recommendations){
      activePlan=null;
      renderRecommendations(result.recommendations);
      $('#view-guide').hidden=true;
    }else if(result.preferences && !(activePlan && result.stage==='transport')){
      activePlan=null;
      $('#planner-result').innerHTML=emptyPlan;
      $('#view-guide').hidden=true;
      $('#planner-result .empty-plan h2').textContent=
        result.stage==='transport'?'补充乘车信息':result.stage==='duration'?'还差旅行天数':result.stage==='conflict'?'需要调整行程':'还差目的地';
      $('#planner-result .empty-plan p').textContent=result.reply;
    }
    const requested=[...new Set([...(preferences.origin?[preferences.origin+'出发']:[]),...(preferences.travel_date?[preferences.travel_date]:[]),...(preferences.areas||[]),...(preferences.stops||[])])];
    $('#trip-status').textContent=[requested.join('、')||'目的地待定',
      preferences.days?preferences.days+' 天':'天数待定','人均 ¥'+tripForm.elements.budget.value,
      preferences.slow?'慢游':'',preferences.late?'晚出发':''].filter(Boolean).join(' · ');
    $('#trip-options').replaceChildren(...(result.suggestions||[]).map(text=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=text;
      button.onclick=()=>requestTrip(text);
      return button;
    }));
    tripInput.placeholder=result.plan?'继续调整，比如“去掉双林寺”':'补充你的出行想法…';
  }catch(e){
    waiting.textContent='暂时无法调整，请检查预算与网络后重试。';
    tripInput.value=text;
    console.error(e);
  }finally{
    controls.forEach(el=>el.disabled=false);
    pending=false;
    tripLog.scrollTop=tripLog.scrollHeight;
    if(matchMedia('(min-width: 900px)').matches)tripInput.focus({preventScroll:true});
  }
}
$('#quick-form').onsubmit=e=>{
  e.preventDefault();
  requestTrip(e.target.elements.request.value,e.target.elements.budget.value);
};
tripForm.onsubmit=e=>{e.preventDefault();requestTrip(tripInput.value)};
tripInput.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
    e.preventDefault();
    tripForm.requestSubmit();
  }
};
$('#reset-trip').onclick=resetTrip;
$$('#trip-examples button').forEach(b=>b.onclick=()=>requestTrip(b.textContent));
$('#chat-trip').onclick=()=>{
  const input=$('#chat-form').elements.message;
  closeChat();
  showView('planner');
  if(input.value.trim()){requestTrip(input.value);input.value=''}
  else if(state.currentHeritage)requestTrip('想体验'+state.currentHeritage.name);
  else tripInput.focus();
};
$('#view-guide').onclick=()=>$('#planner-result').scrollIntoView({behavior:'smooth'});
function purchaseUrl(t){
  if(t?.status!=='ok')return 'https://www.12306.cn/index/';
  const query=new URLSearchParams({linktypeid:'dc',fs:t.origin+','+t.from_code,ts:t.destination+','+t.to_code,date:t.date,flag:'N,N,Y'});
  return 'https://kyfw.12306.cn/otn/leftTicket/init?'+query;
}
// 在攻略完成后提供导航、查票和购票入口
function offerActions(plan){
  const first=planPoints(plan)[0];
  const actions=document.createElement('div');
  actions.className='journey-actions';
  const link=(text,url)=>{
    const a=document.createElement('a');
    a.textContent=text;
    a.href=url;
    a.target='_blank';
    a.rel='noopener noreferrer';
    actions.append(a);
  };
  if(first)link('导航到'+first.name+' ↗',navigationUrl(first));
  if(plan.transport?.status!=='ok'){
    const check=document.createElement('button');
    check.type='button';
    check.textContent='查车票和耗时';
    check.onclick=()=>requestTrip('查询火车票');
    actions.append(check);
  }
  link('去 12306 购票 ↗',purchaseUrl(plan.transport));
  const dismiss=document.createElement('button');
  dismiss.type='button';
  dismiss.textContent='暂不需要';
  dismiss.onclick=()=>actions.remove();
  actions.append(dismiss);
  tripLog.querySelector('.journey-actions')?.remove();
  tripLog.append(actions);
}
// 将当前攻略整理为本地文本文件
function downloadGuide(plan){
  const train = plan.transport?.status === 'ok' ? [`交通 · ${plan.transport.origin} → ${plan.transport.destination} · ${plan.transport.date}`, ...plan.transport.trains.flatMap(t=>[
    `${t.train} ${t.from} → ${t.to} · ${t.depart}–${t.arrive} · ${t.duration}`, ...t.seats.map(x=>'  '+x)])] : [];
  const lines=[plan.title,plan.subtitle,'',...train,...Object.entries(plan.budget)
    .filter(([k])=>k!=='total').map(([k,v])=>k+' ¥'+v)];
  for(const day of plan.days){
    lines.push('','第'+day.day+'天 · '+day.title+' · '+day.theme);
    if(!day.items.length)lines.push(day.weather_note);
    for(const item of day.items){
      if(item.leg)lines.push('上一站出发 · '+item.leg);
      lines.push(item.time+'  '+item.name+' · '+item.duration+' · '+
        (item.cost==null?'费用待核实':'约 ¥'+item.cost),item.desc,'导航 '+navigationUrl(item));
    }
  }
  lines.push('','出行提醒',...plan.tips,estimateNote,'购票 '+purchaseUrl(plan.transport));
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  a.download=plan.title+'.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
const estimateNote='站间按直线距离的 1.3 倍估算，步行 4 km/h、驾车 30 km/h，打车按前 2 公里 8 元、之后 2 元/公里估算。未计拥堵、过路费及候车。当前位置到首站以百度地图为准。';
// 把后端生成的日程、预算和交通展示到规划页
function renderPlan(plan){
  const budget=Object.entries(plan.budget).filter(([k])=>k!=='total').map(([k,v])=>`<div>${k}<b>¥${v}</b></div>`).join('');
  const days=plan.days.map(day=>`<article class="day-block"><div class="day-title"><span class="day-num">D${day.day}</span><div><h3>${day.title}</h3><small>${day.theme} · ${day.weather_note}</small></div></div>${day.items.map(i=>`<div class="timeline-item"><span>${i.time}</span><img class="timeline-thumb" src="/static/${i.image||'assets/gujianzhu.jpg'}" alt="${i.name}" loading="lazy" onerror="this.onerror=null;this.src='/static/assets/gujianzhu.jpg'"><div><h4>${i.name}<span class="item-type">${i.type}</span></h4>${i.leg?`<small class="leg">从上一站 · ${i.leg}</small>`:''}<p>${i.desc}｜${i.duration}｜${i.cost==null?'费用待核实':'约 ¥'+i.cost}</p></div><div class="timeline-actions"><a href="${navigationUrl(i)}" target="_blank" rel="noopener">导航</a>${i.booking?`<button data-book-item="${i.name}" data-book-price="${i.cost}" data-book-type="${i.type}" data-book-image="${i.image||'assets/gujianzhu.jpg'}">预约</button>`:''}</div></div>`).join('')}</article>`).join('');
  const impact=(plan.tips||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join('');
  const t=plan.transport;
  const trainHtml=t?.status==='ok'?`
    <section class="transport-card">
      <div class="transport-head"><span>铁路出行 · ${escapeHtml(t.origin)} → ${escapeHtml(t.destination)}</span>
      <small>${escapeHtml(t.date)}</small></div>
      <div class="train-list">${t.trains.map(row=>`
        <article><div><b>${escapeHtml(row.train)}</b><span>${escapeHtml(row.from)} → ${escapeHtml(row.to)}</span></div>
          <strong>${escapeHtml(row.depart)} — ${escapeHtml(row.arrive)}</strong>
          <span>历时 ${escapeHtml(row.duration)}</span>
          <b>${row.price==null?'余票待核实':'¥'+row.price+' 起'}</b>
          <details><summary>席位与余票</summary>${row.seats.map(escapeHtml).join('<br>')}</details>
        </article>`).join('')}</div>
      <p class="source-note">12306 MCP 查询快照，起价仅统计有票席位。游览时间按已抵达当地安排，请预留接驳时间。</p>
      <a class="rail-link" href="${purchaseUrl(t)}" target="_blank" rel="noopener noreferrer">前往铁路 12306 核对并购票 ↗</a>
    </section>` : t?`<section class="transport-card transport-warning"><b>铁路出行</b><p>${escapeHtml(t.message)}</p><button type="button" id="retry-tickets">重新查询</button></section>`:'';
  $('#planner-result').innerHTML=`<div class="result-head"><small>${plan.source==='deepseek'?'晋小遗 · AI 辅助定制':'晋小遗 · 本地规划'}</small><h2>${plan.title}</h2><p>${plan.subtitle}</p></div>${trainHtml}<div class="plan-legend"><span><i class="c-heritage"></i>非遗体验</span><span><i class="c-scenic"></i>旅游景区</span><span><i class="c-food"></i>当地美食</span><span><i class="c-stay"></i>乡村民宿</span></div><div class="budget-bar">${budget}</div><div id="plan-map" class="plan-map"><div class="map-loading">正在绘制综合旅游攻略…</div></div>${impact?`<aside class="rural-impact"><h3>出行提醒</h3><ul>${impact}</ul><p class="source-note">${estimateNote}</p></aside>`:''}${days}<div class="plan-actions"><button class="btn primary" id="download-guide">下载攻略</button><button class="btn" onclick="window.print()">打印路线</button></div>`;
  $$('[data-book-item]',$('#planner-result')).forEach(b=>b.onclick=()=>openBooking(b.dataset.bookItem,Number(b.dataset.bookPrice||0),b.dataset.bookType==="旅游景区"?"景区门票":b.dataset.bookType,b.dataset.bookImage));
  $('#retry-tickets')?.addEventListener('click',()=>requestTrip('查询火车票'));
  $('#planner-result').scrollTop=0;
  $('#download-guide').onclick=()=>downloadGuide(plan);
  renderMap(plan);
}

function planPoints(plan){return plan.days.flatMap(d=>d.items).filter(x=>x.lat&&x.lng).filter((x,i,a)=>i===a.findIndex(y=>y.lat===x.lat&&y.lng===x.lng))}
function renderFallbackMap(points){
  const el=$('#plan-map');if(!el)return;
  el.classList.add('fallback-map');el.innerHTML=`<div class="map-grid"></div><div class="map-title"><b>综合旅游攻略示意</b><small>景区、体验课、美食与民宿已分类串联</small></div><div class="map-line">${points.map((p,i)=>`<div class="map-stop"><span>${i+1}</span><b>${p.name}</b><small class="type-${p.type}">${p.type}</small></div>`).join('')}</div>`;
}
function loadBaiduMap(ak){
  if(window.BMapGL)return Promise.resolve();if(window.baiduMapPromise)return window.baiduMapPromise;
  window.baiduMapPromise=new Promise((resolve,reject)=>{window.__heritageBaiduReady=resolve;const s=document.createElement('script');s.src=`https://api.map.baidu.com/api?v=1.0&type=webgl&ak=${encodeURIComponent(ak)}&callback=__heritageBaiduReady`;s.onerror=reject;document.head.appendChild(s);setTimeout(()=>reject(new Error('地图加载超时')),9000)});return window.baiduMapPromise;
}
// 绘制行程点位和站点之间的地图连线
async function renderMap(plan){
  const container=$('#plan-map');
  const points=planPoints(plan);if(!state.config.baiduMapAk){renderFallbackMap(points);return}
  try{
    await loadBaiduMap(state.config.baiduMapAk);if(!container.isConnected)return;const map=new BMapGL.Map('plan-map');const center=new BMapGL.Point(points[0].lng,points[0].lat);map.centerAndZoom(center,8);map.enableScrollWheelZoom(true);
    const colors={'非遗体验':'#a43d31','旅游景区':'#3d6462','沿途景点':'#3d6462','当地美食':'#a66d28','乡村民宿':'#6c527e'};const line=[];points.forEach((p,i)=>{const point=new BMapGL.Point(p.lng,p.lat);line.push(point);map.addOverlay(new BMapGL.Marker(point));const label=new BMapGL.Label(`${i+1} ${p.name} · ${p.type}`,{position:point,offset:new BMapGL.Size(10,-28)});label.setStyle({color:'#fff',backgroundColor:colors[p.type]||'#7f2922',border:'0',padding:'5px 8px',fontSize:'11px'});map.addOverlay(label)});if(line.length>1)map.addOverlay(new BMapGL.Polyline(line,{strokeColor:'#a43d31',strokeWeight:4,strokeOpacity:.8}));map.setViewport(line,{margins:[55,55,55,55]});
  }catch(_){renderFallbackMap(points)}
}

function bookingType(type){if(type==='乡村民宿')return '乡村民宿';if(type==='当地美食')return '餐饮';if(type==='旅游景区'||type==='沿途景点')return '景区门票';return '非遗体验'}
function ensureBookingPreview(){if($('#booking-preview'))return;const wrap=document.createElement('div');wrap.id='booking-preview';wrap.className='booking-preview';wrap.innerHTML='<img alt="预约项目图片"><div><small>当前预约</small><b></b></div>';$('#booking-form').insertBefore(wrap,$('#booking-form').querySelector('.eyebrow'))}
function openBooking(name,price=0,type='非遗体验',image='assets/gujianzhu.jpg'){
  ensureBookingPreview();const preview=$('#booking-preview');$('img',preview).src=`/static/${image||'assets/gujianzhu.jpg'}`;$('img',preview).onerror=function(){this.onerror=null;this.src='/static/assets/gujianzhu.jpg'};$('b',preview).textContent=name;
  $('#booking-title').textContent=`预约 · ${name}`;$('#booking-form').item_name.value=name;
  const select=$('#booking-form').item_type;if(![...select.options].some(x=>x.value==='景区门票'))select.add(new Option('景区门票','景区门票'));if(![...select.options].some(x=>x.value==='乡村民宿'))select.add(new Option('乡村民宿','乡村民宿'));
  $('#booking-form').item_type.value=bookingType(type);
  $('#booking-form').amount.value=Number(price||0).toFixed(2);
  const d=new Date();d.setDate(d.getDate()+1);$('#booking-form').visit_date.min=d.toISOString().slice(0,10);$('#booking-form').visit_date.value=d.toISOString().slice(0,10);
  $('#booking-modal').classList.add('open');$('#booking-modal').setAttribute('aria-hidden','false');
}
function closeBooking(){$('#booking-modal').classList.remove('open');$('#booking-modal').setAttribute('aria-hidden','true')}
$$('[data-close-booking]').forEach(x=>x.onclick=closeBooking);
$('#booking-form').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target);try{const r=await api('/api/bookings',{method:'POST',body:JSON.stringify({item_type:f.get('item_type'),item_name:f.get('item_name'),contact:f.get('contact'),visit_date:f.get('visit_date'),people:Number(f.get('people')),note:f.get('note'),amount:Number(f.get('amount'))})});closeBooking();if(r.amount>0)await startPayment(r.id,r.amount);else toast(r.message)}catch(err){toast(err.message)}});

function closePayment(){clearInterval(state.paymentTimer);$('#payment-modal').classList.remove('open');$('#payment-modal').setAttribute('aria-hidden','true')}
$$('[data-close-payment]').forEach(x=>x.onclick=closePayment);
async function startPayment(bookingId,amount){
  const modal=$('#payment-modal'),content=$('#payment-content');modal.classList.add('open');modal.setAttribute('aria-hidden','false');content.innerHTML='<div class="loader"></div><p>正在向支付宝创建订单…</p>';
  try{
    const p=await api('/api/payments/alipay/precreate',{method:'POST',body:JSON.stringify({booking_id:bookingId})});
    content.innerHTML=`<div class="pay-amount">¥${Number(p.amount).toFixed(2)}</div><img src="${p.qr_image}" alt="支付宝付款二维码"><div class="pay-state">${p.sandbox?'支付宝沙箱环境':'支付宝正式环境'} · 等待扫码付款</div><p class="form-note">订单号：${p.trade_no}，二维码15分钟有效。</p>`;
    state.paymentTimer=setInterval(async()=>{try{const q=await api(`/api/payments/${p.trade_no}`);if(['TRADE_SUCCESS','TRADE_FINISHED'].includes(q.trade_status)){clearInterval(state.paymentTimer);$('.pay-state').textContent='支付成功，预约已进入确认流程';toast('支付宝支付成功')}}catch(_){}},3000);
  }catch(err){content.innerHTML=`<div class="config-warning"><b>暂时无法生成付款码</b><p>${escapeHtml(err.message)}</p><p>安全验签不会被跳过。更新 .env 后请完全停止并重新启动服务，再点击支付；订单已保留为“待支付”。</p></div>`}
}

// 打开晋小遗讲解窗口并可立即发送问题
function openChat(prompt=''){$('#chat-panel').classList.add('open');$('#chat-panel').setAttribute('aria-hidden','false');if(prompt){$('#chat-form').message.value=prompt;sendChat(prompt)}}
function closeChat(){$('#chat-panel').classList.remove('open');$('#chat-panel').setAttribute('aria-hidden','true')}

// 配置讲解窗口的拖动、缩放和输入行为
function setupChatWindow(){
  const panel=document.querySelector('#chat-panel'),head=panel?.querySelector('.chat-head');
  if(!panel||!head)return;
  let dragging=false,startX=0,startY=0,startRight=0,startBottom=0;
  head.style.cursor='grab';
  head.addEventListener('pointerdown',event=>{
    if(event.target.closest('button'))return;
    dragging=true;head.setPointerCapture(event.pointerId);head.style.cursor='grabbing';
    const rect=panel.getBoundingClientRect();startX=event.clientX;startY=event.clientY;
    startRight=window.innerWidth-rect.right;startBottom=window.innerHeight-rect.bottom;panel.style.transition='none';
  });
  head.addEventListener('pointermove',event=>{
    if(!dragging)return;
    panel.style.right=Math.max(8,Math.min(window.innerWidth-panel.offsetWidth-8,startRight-(event.clientX-startX)))+'px';
    panel.style.bottom=Math.max(8,Math.min(window.innerHeight-panel.offsetHeight-8,startBottom-(event.clientY-startY)))+'px';
  });
  head.addEventListener('pointerup',event=>{dragging=false;head.releasePointerCapture(event.pointerId);head.style.cursor='grab';panel.style.transition='';});
}
$$('[data-open-chat]').forEach(x=>x.onclick=()=>openChat());$$('[data-close-chat]').forEach(x=>x.onclick=closeChat);
$$('[data-prompt]').forEach(x=>x.onclick=()=>openChat(x.dataset.prompt));
$('#chat-form').addEventListener('submit',e=>{e.preventDefault();const v=e.target.message.value.trim();if(!v)return;
  if(/有什么看点|为什么|介绍一下|开放时间/.test(v)&&!/帮我规划|加入|安排/.test(v)){
    sendChat(v);return;
  }
  if(/导航|购票|车票|高铁|火车|动车|查票|买票|攻略|规划|行程|路线|定制|预算|把它加|加入|安排一下|[一二两三四五六七\d]+[日天]|想去|去掉|改成|加上|帮我安排/.test(v)){
    const subject=state.currentHeritage?.name;
    e.target.reset();requestTrip(subject?v.replace(/这个项目|这门手艺|这个体验|它/g,subject):v);
  }else sendChat(v)});
// 发送讲解问题并保存最近对话上下文
async function sendChat(message){
  const box=$('#chat-messages');box.insertAdjacentHTML('beforeend',`<div class="message user">${escapeHtml(message)}</div>`);$('#chat-form').message.value='';box.scrollTop=box.scrollHeight;
  const waiting=document.createElement('div');waiting.className='message bot';waiting.textContent='晋小遗正在思考…';box.appendChild(waiting);
  try{const r=await api('/api/chat',{method:'POST',body:JSON.stringify({message,heritage_id:state.currentHeritage?.id||null,history:state.chatHistory.slice(-4)})});state.chatHistory.push({role:'user',content:message},{role:'assistant',content:r.answer});waiting.innerHTML=`${escapeHtml(r.answer)}<button class="speak-one" title="朗读这段内容">▶</button>`;$('.speak-one',waiting).onclick=()=>speak(r.answer);if(state.voiceEnabled)speak(r.answer);const aiNotes={http_402:'本地文化引擎 · DeepSeek余额或计费异常',http_401:'本地文化引擎 · DeepSeek密钥无效',http_429:'本地文化引擎 · DeepSeek请求频繁'};$('#ai-state').textContent=r.source==='deepseek'?'DeepSeek 实时回答':(aiNotes[r.ai_error]||'本地文化引擎回答')}catch(e){waiting.textContent=e.message}box.scrollTop=box.scrollHeight;
}
function escapeHtml(v){const d=document.createElement('div');d.textContent=v;return d.innerHTML}
function voiceScore(v){const n=v.name.toLowerCase();let score=v.lang.toLowerCase().startsWith('zh')?30:0;if(/xiaoxiao|xiaoyi|huihui|yaoyao|ting.?ting|meijia|female|女/.test(n))score+=100;if(/natural|online/.test(n))score+=20;if(/yunxi|yunjian|kangkang|male|男/.test(n))score-=100;return score}
function availableChineseVoices(){return speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('zh')).sort((a,b)=>voiceScore(b)-voiceScore(a))}
function initVoiceUI(){
  if(!('speechSynthesis'in window))return;const panel=document.createElement('div');panel.className='voice-settings';panel.innerHTML='<label>音色<select id="voice-select"></select></label><label>讲解风格<select id="voice-style"><option value="soft">温柔舒缓</option><option value="natural">自然亲切</option><option value="clear">清晰导览</option></select></label>';
  $('.chat-head').insertAdjacentElement('afterend',panel);const refresh=()=>{const select=$('#voice-select'),current=select.value,voices=availableChineseVoices();select.innerHTML=voices.length?voices.map(v=>`<option value="${escapeHtml(v.name)}">${escapeHtml(v.name.replace(/Microsoft|Online|Natural|Desktop/gi,'').trim())}</option>`).join(''):'<option value="">系统默认中文女声</option>';if(current&&voices.some(v=>v.name===current))select.value=current};refresh();speechSynthesis.onvoiceschanged=refresh;
}
function speak(text){if(!('speechSynthesis'in window)){toast('当前浏览器不支持语音合成');return}speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text.replace(/\n/g,'，'));utter.lang='zh-CN';const style=$('#voice-style')?.value||'soft',profiles={soft:{rate:.84,pitch:1.12,volume:.94},natural:{rate:.93,pitch:1.05,volume:1},clear:{rate:1,pitch:1,volume:1}}[style];utter.rate=profiles.rate;utter.pitch=profiles.pitch;utter.volume=profiles.volume;const voices=availableChineseVoices(),selected=$('#voice-select')?.value;utter.voice=voices.find(v=>v.name===selected)||voices[0]||null;utter.onstart=()=>{$('.avatar')?.classList.add('speaking');$('.guide-visual')?.classList.add('speaking')};utter.onend=()=>{$('.avatar')?.classList.remove('speaking');$('.guide-visual')?.classList.remove('speaking')};speechSynthesis.speak(utter)}
$('#voice-toggle').onclick=()=>{state.voiceEnabled=!state.voiceEnabled;$('#voice-toggle').textContent=state.voiceEnabled?'🔊':'🔇';if(!state.voiceEnabled)window.speechSynthesis?.cancel();toast(state.voiceEnabled?'已开启自动语音':'已关闭自动语音')};
$('[data-voice-demo]').onclick=()=>speak('你好，我是晋小遗。跟着文化走，我们一起重新认识山西。');
$$('.speak-one').forEach(b=>b.onclick=()=>speak(b.parentElement.textContent.replace('▶','')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDetail();closeBooking();closePayment();closeChat()}});
initVoiceUI();
setupChatWindow();
loadContent().then(()=>showView(currentView(),false));
