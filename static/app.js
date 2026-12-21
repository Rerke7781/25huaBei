const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const state = {heritage:[], routes:[], places:[], placeType:'全部', category:'全部', query:'', currentHeritage:null, config:{baiduMapAk:'',aiEnabled:false},chatHistory:[],voiceEnabled:true,paymentTimer:null};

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
function showView(id, push=true){
  if(push && id!==currentView()) history.pushState(null,'',id==='home'?'/':'/'+id);
  $$('.view').forEach(v=>v.classList.toggle('active',v.id===id));
  $$('.nav-link').forEach(v=>v.classList.toggle('active',v.dataset.view===id));
  window.scrollTo({top:0,behavior:'smooth'});
  if(id==='dashboard') loadDashboard();
}
$$('[data-view]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();showView(el.dataset.view)}));
$$('[data-toast]').forEach(el=>el.addEventListener('click',()=>toast(el.dataset.toast)));

function heritageCard(item){return `<article class="heritage-card" data-heritage="${item.id}" tabindex="0">
  <div class="photo"><img src="/static/${item.image}" alt="${item.name}" loading="lazy" onerror="this.onerror=null;this.src='/static/assets/gujianzhu.jpg'"><span class="badge">${item.level} · ${item.category}</span></div>
  <div class="card-copy"><h3>${item.name}</h3><p>${item.summary}</p><div class="meta"><span>⌖ ${item.city}</span><span>读懂这门手艺 →</span></div></div></article>`}
function routeCard(item){return `<article class="route-card"><img src="/static/${item.cover}" alt="${item.title}" loading="lazy" onerror="this.onerror=null;this.src='/static/assets/gujianzhu.jpg'"><div class="route-copy"><small>${item.badge} · ${item.days}日</small><h3>${item.title}</h3><p>${item.stops.join(' · ')}</p><div class="route-bottom"><span>参考 ¥${item.price}/人</span><button class="btn pale" data-route-plan="${item.theme}">用此主题定制</button></div></div></article>`}
function navigationUrl(item){const p=new URLSearchParams({origin:'我的位置',destination:`latlng:${item.lat},${item.lng}|name:${item.name}`,mode:'driving',region:item.city||'山西',output:'html',coord_type:'bd09ll',src:'webapp.jinyizhilv.platform'});return `https://api.map.baidu.com/direction?${p.toString()}`}
function placeCard(item){return `<article class="place-card"><img src="/static/${item.image}" alt="${item.name}" loading="lazy" onerror="this.onerror=null;this.src='/static/assets/gujianzhu.jpg'"><div class="place-card-body"><span class="place-type">${item.type} · ${item.city}</span><h3>${item.name}</h3><p>${item.summary}</p><div class="place-actions"><a href="${navigationUrl(item)}" target="_blank" rel="noopener">百度地图导航</a>${item.booking?`<button data-place-book="${item.id}">预约 · ¥${item.price}</button>`:''}</div></div></article>`}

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
  $$('[data-route-plan]').forEach(el=>el.onclick=()=>{showView('planner');const target=$$('#interest-choices button').find(b=>el.dataset.routePlan.includes(b.textContent));if(target)target.classList.add('selected')});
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

$$('#interest-choices button').forEach(b=>b.onclick=()=>b.classList.toggle('selected'));
$('#quick-form').addEventListener('submit',async e=>{
  e.preventDefault();const f=new FormData(e.target);showView('planner');
  const pf=$('#planner-form');pf.city.value=f.get('city');pf.days.value=f.get('days');pf.budget.value=f.get('budget');
  $$('#interest-choices button').forEach(b=>b.classList.toggle('selected',b.textContent===f.get('interest')));
  await generatePlan(new FormData(pf));
});
$('#planner-form').addEventListener('submit',async e=>{e.preventDefault();await generatePlan(new FormData(e.target))});
async function generatePlan(f){
  const result=$('#planner-result');result.innerHTML='<div class="loading-plan"><div class="loader"></div><h3>晋小遗正在编织文化线索…</h3><p>平衡移动距离、体验时长与预算</p></div>';
  const pace=['舒缓','适中','充实'][Number(f.get('pace')||1)];
  const payload={city:f.get('city'),days:Number(f.get('days')),budget:Number(f.get('budget')),travelers:f.get('travelers')||'朋友',pace,interests:$$('#interest-choices button.selected').map(b=>b.textContent)};
  try{renderPlan(await api('/api/plan',{method:'POST',body:JSON.stringify(payload)}))}catch(e){result.innerHTML=`<div class="empty-plan"><h2>路线生成遇到问题</h2><p>${e.message}</p></div>`}
}
function renderPlan(plan){
  const budget=Object.entries(plan.budget).filter(([k])=>k!=='total').map(([k,v])=>`<div>${k}<b>¥${v}</b></div>`).join('');
  const days=plan.days.map(day=>`<article class="day-block"><div class="day-title"><span class="day-num">D${day.day}</span><div><h3>${day.title}</h3><small>${day.theme} · ${day.weather_note}</small></div></div>${day.items.map(i=>`<div class="timeline-item"><span>${i.time}</span><img class="timeline-thumb" src="/static/${i.image||'assets/gujianzhu.jpg'}" alt="${i.name}" loading="lazy" onerror="this.onerror=null;this.src='/static/assets/gujianzhu.jpg'"><div><h4>${i.name}<span class="item-type">${i.type}</span></h4><p>${i.desc}｜${i.duration}｜约 ¥${i.cost}</p></div><div class="timeline-actions"><a href="${navigationUrl(i)}" target="_blank" rel="noopener">导航</a>${i.booking?`<button data-book-item="${i.name}" data-book-price="${i.cost}" data-book-type="${i.type}" data-book-image="${i.image||'assets/gujianzhu.jpg'}">预约</button>`:''}</div></div>`).join('')}</article>`).join('');
  const impact=(plan.rural_impact||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join('');
  $('#planner-result').innerHTML=`<div class="result-head"><small>${plan.source==='deepseek'?'DeepSeek 智能规划':`本地规划 · ${plan.ai_error==='missing_key'?'尚未配置模型密钥':'模型暂时不可用'}`}</small><h2>${plan.title}</h2><p>${plan.subtitle}</p></div><div class="plan-legend"><span><i class="c-heritage"></i>非遗体验</span><span><i class="c-scenic"></i>旅游景区</span><span><i class="c-food"></i>当地美食</span><span><i class="c-stay"></i>乡村民宿</span></div><div class="budget-bar">${budget}</div><div id="plan-map" class="plan-map"><div class="map-loading">正在绘制综合旅游攻略…</div></div>${impact?`<aside class="rural-impact"><h3>这条路线如何带动乡村振兴</h3><ul>${impact}</ul></aside>`:''}${days}<div class="plan-actions"><button class="btn primary" data-toast="方案已保存到本次演示行程">保存方案</button><button class="btn" onclick="window.print()">打印路线</button></div>`;
  $$('[data-book-item]',$('#planner-result')).forEach(b=>b.onclick=()=>openBooking(b.dataset.bookItem,Number(b.dataset.bookPrice||0),b.dataset.bookType,b.dataset.bookImage));
  $$('[data-toast]',$('#planner-result')).forEach(b=>b.onclick=()=>toast(b.dataset.toast));
  renderMap(plan);
}

function planPoints(plan){return plan.days.flatMap(d=>d.items).filter(x=>x.lat&&x.lng).filter((x,i,a)=>i===a.findIndex(y=>y.lat===x.lat&&y.lng===x.lng)).slice(0,8)}
function renderFallbackMap(points){
  const el=$('#plan-map');if(!el)return;
  el.classList.add('fallback-map');el.innerHTML=`<div class="map-grid"></div><div class="map-title"><b>综合旅游攻略示意</b><small>景区、体验课、美食与民宿已分类串联</small></div><div class="map-line">${points.map((p,i)=>`<div class="map-stop"><span>${i+1}</span><b>${p.name}</b><small class="type-${p.type}">${p.type}</small></div>`).join('')}</div>`;
}
function loadBaiduMap(ak){
  if(window.BMapGL)return Promise.resolve();if(window.baiduMapPromise)return window.baiduMapPromise;
  window.baiduMapPromise=new Promise((resolve,reject)=>{window.__heritageBaiduReady=resolve;const s=document.createElement('script');s.src=`https://api.map.baidu.com/api?v=1.0&type=webgl&ak=${encodeURIComponent(ak)}&callback=__heritageBaiduReady`;s.onerror=reject;document.head.appendChild(s);setTimeout(()=>reject(new Error('地图加载超时')),9000)});return window.baiduMapPromise;
}
async function renderMap(plan){
  const points=planPoints(plan);if(!state.config.baiduMapAk){renderFallbackMap(points);return}
  try{
    await loadBaiduMap(state.config.baiduMapAk);const map=new BMapGL.Map('plan-map');const center=new BMapGL.Point(points[0].lng,points[0].lat);map.centerAndZoom(center,8);map.enableScrollWheelZoom(true);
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

function openChat(prompt=''){$('#chat-panel').classList.add('open');$('#chat-panel').setAttribute('aria-hidden','false');if(prompt){$('#chat-form').message.value=prompt;sendChat(prompt)}}
function closeChat(){$('#chat-panel').classList.remove('open');$('#chat-panel').setAttribute('aria-hidden','true')}
$$('[data-open-chat]').forEach(x=>x.onclick=()=>openChat());$$('[data-close-chat]').forEach(x=>x.onclick=closeChat);
$$('[data-prompt]').forEach(x=>x.onclick=()=>openChat(x.dataset.prompt));
$('#chat-form').addEventListener('submit',e=>{e.preventDefault();const v=e.target.message.value.trim();if(v)sendChat(v)});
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
async function loadDashboard(){
  try{
    const d=await api('/api/dashboard');$('#stat-grid').innerHTML=Object.entries(d.stats).map(([k,v])=>`<article class="stat-card"><small>${k}</small><b>${v}</b><span class="eyebrow">实时数据</span></article>`).join('');
    $('#booking-table').innerHTML=d.bookings.length?`<table class="admin-table"><thead><tr><th>订单</th><th>日期/人数</th><th>金额</th><th>状态</th></tr></thead><tbody>${d.bookings.map(x=>`<tr><td><b>${escapeHtml(x.item_name)}</b><br><small>#${x.id} · ${x.item_type}</small></td><td>${x.visit_date}<br>${x.people}人</td><td>¥${Number(x.amount||0).toFixed(2)}</td><td><select data-order-status="${x.id}">${['待确认','待支付','已支付','已确认','已完成','已取消'].map(s=>`<option ${s===x.status?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>`:'<div class="admin-empty">暂无预约订单</div>';
    $('#session-table').innerHTML=`<table class="admin-table"><thead><tr><th>场次</th><th>日期</th><th>预约</th><th>价格</th><th>状态</th></tr></thead><tbody>${d.sessions.map(x=>`<tr><td>${escapeHtml(x.title)}</td><td>${x.session_date}</td><td>${x.booked}/${x.capacity}</td><td>¥${Number(x.price).toFixed(2)}</td><td><select data-session-status="${x.id}">${['开放预约','已满员','已结束','已取消'].map(s=>`<option ${s===x.status?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>`;
    $('#content-table').innerHTML=`<table class="admin-table"><thead><tr><th>档案</th><th>门类</th><th>摘要</th><th>发布状态</th></tr></thead><tbody>${d.content.map(x=>`<tr><td><b>${escapeHtml(x.name)}</b></td><td>${escapeHtml(x.category)}</td><td>${escapeHtml(x.summary).slice(0,42)}…</td><td><select data-content-status="${x.id}">${['草稿','待审核','已发布','已下架'].map(s=>`<option ${s===x.status?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>`;
    $('#task-list').innerHTML=d.tasks.map(x=>`<label><input type="checkbox" data-task-id="${x.id}" ${x.completed?'checked':''}><span>${escapeHtml(x.title)}${x.due_date?` · ${x.due_date}`:''}</span></label>`).join('');bindAdminActions();
  }catch(e){toast(e.message)}
}

function bindAdminActions(){
  $$('[data-order-status]').forEach(x=>x.onchange=()=>adminPatch(`/api/dashboard/bookings/${x.dataset.orderStatus}`,x.value));
  $$('[data-session-status]').forEach(x=>x.onchange=()=>adminPatch(`/api/dashboard/sessions/${x.dataset.sessionStatus}`,x.value));
  $$('[data-content-status]').forEach(x=>x.onchange=()=>adminPatch(`/api/dashboard/content/${x.dataset.contentStatus}`,x.value));
  $$('[data-task-id]').forEach(x=>x.onchange=()=>adminPatch(`/api/dashboard/tasks/${x.dataset.taskId}`,x.checked?'已完成':'待办'));
}
async function adminPatch(path,status){try{await api(path,{method:'PATCH',body:JSON.stringify({status})});toast('状态已保存');loadDashboard()}catch(e){toast(e.message)}}
$$('[data-admin-tab]').forEach(b=>b.onclick=()=>{$$('[data-admin-tab]').forEach(x=>x.classList.remove('active'));$$('[data-admin-pane]').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(`[data-admin-pane="${b.dataset.adminTab}"]`).classList.add('active')});
function closeAdmin(){$('#admin-modal').classList.remove('open')}
$$('[data-close-admin]').forEach(x=>x.onclick=closeAdmin);
$$('[data-admin-form]').forEach(b=>b.onclick=()=>openAdminForm(b.dataset.adminForm));
function openAdminForm(type){
  const fields=$('#admin-form-fields');$('#admin-form').dataset.type=type;
  if(type==='session'){ $('#admin-form-title').textContent='新建体验场次';fields.innerHTML='<label>场次名称<input name="title" required></label><div class="field-row"><label>日期<input type="date" name="session_date" required></label><label>容量<input type="number" name="capacity" value="12" min="1"></label></div><label>体验价格<input type="number" name="price" value="88" min="0" step="0.01"></label>' }
  else if(type==='task'){ $('#admin-form-title').textContent='添加共创任务';fields.innerHTML='<label>任务内容<input name="title" required></label><label>截止日期<input type="date" name="due_date"></label>' }
  else { $('#admin-form-title').textContent='新建文化档案';fields.innerHTML='<div class="field-row"><label>非遗名称<input name="name" required></label><label>所属门类<select name="category"><option>传统技艺</option><option>传统美术</option><option>传统音乐</option><option>传统戏剧</option><option>民俗</option></select></label></div><label>审核摘要<textarea name="summary" required minlength="10"></textarea></label><label>状态<select name="status"><option>草稿</option><option>待审核</option></select></label>' }
  $('#admin-modal').classList.add('open');
}
$('#admin-form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),type=e.target.dataset.type;let payload,path;if(type==='session'){path='/api/dashboard/sessions';payload={title:f.get('title'),session_date:f.get('session_date'),capacity:Number(f.get('capacity')),price:Number(f.get('price')),status:'开放预约'}}else if(type==='task'){path='/api/dashboard/tasks';payload={title:f.get('title'),due_date:f.get('due_date')||null}}else{path='/api/dashboard/content';payload={name:f.get('name'),category:f.get('category'),summary:f.get('summary'),status:f.get('status')}}try{await api(path,{method:'POST',body:JSON.stringify(payload)});closeAdmin();e.target.reset();toast('已保存到工作台');loadDashboard()}catch(err){toast(err.message)}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDetail();closeBooking();closePayment();closeAdmin();closeChat()}});
initVoiceUI();
loadContent().then(()=>showView(currentView(),false));
