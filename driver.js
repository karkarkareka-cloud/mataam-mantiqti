let M=null,tab='a',timer=null,lastN=-1;
async function init(){clearInterval(timer);const {s,m}=await myMember();if(!s)return loginUI('دخول المندوب');
if(await mustChange())return;
if(!m||m.role!=='driver'){$('#app').innerHTML=`<div class="card pad">الرقم ${esc(dispEmail(s.user.email))} لسه مش مفعّل كحساب مندوب. ابعته للإدارة.</div><button onclick="out()">خروج</button>`;return}
M=m;show();timer=setInterval(()=>go(true),15000)}
function show(){$('#app').innerHTML=`<div class="row"><b>${esc(M.name||dispEmail(M.email))}</b><button class="sec" onclick="out()">خروج</button></div><div class="tabs">${[['a','طلبات متاحة'],['m','طلباتي']].map(([k,v])=>`<button class="chip ${tab===k?'on':''}" onclick="tab='${k}';show()">${v}</button>`).join('')}</div><div id="t"></div>`;go()}
async function go(quiet){const {data,error}=await sb.from('orders').select('*').order('created_at',{ascending:false}).limit(60);if(error){$('#t').innerHTML=esc(error.message);return}
const me=M.email.toLowerCase();const avail=(data||[]).filter(o=>o.status==='ready'&&!o.driver_email);const mine=(data||[]).filter(o=>(o.driver_email||'').toLowerCase()===me);
if(quiet&&lastN>=0&&avail.length>lastN)beep();lastN=avail.length;
const card=(o,mode)=>`<div class="card pad"><div class="row"><b>#${o.id} ${esc(o.restaurant_name)}</b><span class="tag">${ST[o.status]||o.status}</span>${o.source==='restaurant'?'<span class="tag">من المطعم</span>':''}</div><div>العميل: ${esc(o.customer_name)} · <a href="tel:${esc(o.customer_phone)}">${esc(o.customer_phone)}</a></div><div>${AREAS[o.area]||''} · ${esc(o.address)}</div>${o.lat!=null?`<div><a href="https://maps.google.com/?q=${o.lat},${o.lng}" target="_blank">📍 افتح موقع العميل على الخريطة</a></div>`:''}<div class="muted">${(o.items||[]).map(i=>i.free?esc(i.free):esc(i.name)+' × '+i.qty).join('، ')}</div><div class="row">${o.payment_status==='paid'?'<b>✔ مدفوع مسبقًا، لا تحصّل فلوس من العميل</b>':'<b>تحصّل كاش: '+o.total+' ج</b>'}</div>
${mode==='a'?`<button onclick="acc(${o.id})">استلمت الأوردر</button>`:''}${o.status==='assigned'?`<button onclick="st(${o.id},'on_way')">في الطريق للعميل</button>`:''}${o.status==='on_way'?`<button onclick="st(${o.id},'delivered')">تم التسليم</button>`:''}</div>`;
$('#t').innerHTML=tab==='a'?`<div class="muted">بيتحدث لوحده كل 15 ثانية</div>${avail.map(o=>card(o,'a')).join('')||'<div class="card pad muted">مفيش طلبات جاهزة دلوقتي.</div>'}`:(mine.map(o=>card(o,'m')).join('')||'<div class="card pad muted">مفيش طلبات معاك.</div>')}
async function acc(id){const {error}=await sb.rpc('driver_accept',{p_id:id});if(error)alert('الطلب ده مبقاش متاح.');tab='m';show()}
async function st(id,s){const {error}=await sb.rpc('driver_set_status',{p_id:id,p_status:s});if(error)alert('مشكلة: '+error.message);go()}
init();
