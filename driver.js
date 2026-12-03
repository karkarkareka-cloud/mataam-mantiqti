let S=null,M=null,tab='a',timer=null,lastN=-1,live=null,seen=null,dis=new Set(),pend=[],ctx=null,ringT=null,titleT=null,curA=null,soundOn=false,wl=null;
async function init(){clearInterval(timer);const {s,m}=await myMember();if(!s)return loginUI('دخول المندوب');
if(await mustChange())return;
if(!m||m.role!=='driver'){S=s;return applyFlow()}
M=m;show();timer=setInterval(()=>go(true),15000);if(!live){live=sb.channel('drv-orders').on('postgres_changes',{event:'*',schema:'public',table:'orders'},()=>{if(M)go(true)}).subscribe()}}
function show(){$('#app').innerHTML=`<div class="row"><b>${esc(M.name||dispEmail(M.email))}</b><button class="sec" onclick="out()">خروج</button></div>${soundOn?'<div class="muted">🟢 أونلاين · التنبيهات والصوت شغالين. سيب الصفحة مفتوحة.</div>':'<button onclick="enSound()" style="background:#b91c1c;width:100%">🔔 اضغط هنا لتفعيل صوت التنبيه (مهم عشان توصلك الأوردرات)</button>'}<div id="tgb"></div><div id="myrt"></div><div class="tabs">${[['a','طلبات متاحة'],['m','طلباتي']].map(([k,v])=>`<button class="chip ${tab===k?'on':''}" onclick="tab='${k}';show()">${v}</button>`).join('')}</div><div id="t"></div>`;tgFill();myRt();go()}
async function myRt(){const el=document.getElementById('myrt');if(!el)return;try{const {data}=await sb.rpc('driver_rating_stats');const d=(data||[])[0];el.innerHTML=d?`<div class="card pad row"><span>⭐ تقييمك من العملاء: <b>${d.avg_stars}/5</b></span><span class="muted">${d.n} تقييم</span></div>`:'<div class="muted">لسه ماحدش قيّمك. التقييم بيظهر بعد أول توصيلات.</div>'}catch(e){}}
const blk=()=>M&&(M.banned||(M.suspended_until&&new Date(M.suspended_until)>new Date()));
async function go(quiet){if(!M)return;try{const {data:mr}=await sb.from('members').select('*');const x=(mr||[]).find(r=>r.email.toLowerCase()===M.email.toLowerCase());if(x)M=x}catch(e){}
const {data,error}=await sb.from('orders').select('*').order('created_at',{ascending:false}).limit(60);if(error){$('#t').innerHTML=esc(error.message);return}
const me=M.email.toLowerCase();const avail=(data||[]).filter(o=>o.status==='ready'&&!o.driver_email);const mine=(data||[]).filter(o=>(o.driver_email||'').toLowerCase()===me);
if(blk())handleAvail([]);else handleAvail(avail);lastN=avail.length;
const card=(o,mode)=>`<div class="card pad"><div class="row"><b>#${o.id} ${esc(o.restaurant_name)}</b><span class="tag">${ST[o.status]||o.status}</span>${o.source==='restaurant'?'<span class="tag">من المطعم</span>':''}</div><div>العميل: ${esc(o.customer_name)} · <a href="tel:${esc(o.customer_phone)}">${esc(o.customer_phone)}</a></div><div>${AREAS[o.area]||''} · ${esc(o.address)}</div><div>🚚 سعر التوصيل: <b>${o.delivery_fee||0} ج</b></div>${o.lat!=null?`<div><a href="https://maps.google.com/?q=${o.lat},${o.lng}" target="_blank">📍 افتح موقع العميل على الخريطة</a></div>`:''}<div class="muted">${(o.items||[]).map(i=>i.free?esc(i.free):esc(i.name)+' × '+i.qty).join('، ')}</div><div class="row">${o.payment_status==='paid'?'<b>✔ مدفوع مسبقًا، لا تحصّل فلوس من العميل</b>':'<b>تحصّل كاش: '+o.total+' ج</b>'}</div>
${mode==='a'?`<button onclick="acc(${o.id})">استلمت الأوردر</button>`:''}${o.status==='assigned'?`<button onclick="st(${o.id},'on_way')">في الطريق للعميل</button>`:''}${o.status==='on_way'?`<button onclick="deliver(${o.id},${Number(o.total)||0},${o.payment_status==='paid'})">تم التسليم ✅</button>`:''}</div>`;
const wbox=blk()?`<div class="card pad" style="border:2px solid #b91c1c;background:#fef2f2"><b style="color:#b91c1c">${M.banned?'⛔ حسابك محظور لتكرار الشكاوى. تواصل مع الإدارة.':'⚠️ حسابك موقوف مؤقتا لحد '+new Date(M.suspended_until).toLocaleString('ar-EG')+' بسبب شكوى. هيتفتح لوحده.'}</b>${M.last_warning?`<div>السبب: ${esc(M.last_warning)}</div>`:''}<div class="muted">مش هتقدر تستلم طلبات جديدة دلوقتي. تقدر تكمل الطلبات اللي معاك.</div></div>`:(M.warn_count>0?`<div class="card pad muted">⚠️ عندك إنذار سابق. تكرار الشكاوى هيؤدي للحظر.</div>`:'');
$('#t').innerHTML=wbox+(tab==='a'?`<div class="muted">بيتحدث لوحده وبيجيلك تنبيه أول ما أوردر يتاح</div>${blk()?'':(avail.map(o=>card(o,'a')).join('')||'<div class="card pad muted">مفيش طلبات جاهزة دلوقتي.</div>')}`:(mine.map(o=>card(o,'m')).join('')||'<div class="card pad muted">مفيش طلبات معاك.</div>'))}
async function acc(id){const {error}=await sb.rpc('driver_accept',{p_id:id});if(error)alert(/driver_suspended/.test(error.message)?'حسابك موقوف أو محظور حاليا.':'الطلب ده مبقاش متاح.');tab='m';show()}
async function deliver(id,tot,paid){let c=null;if(!paid){const v=prompt('استلمت كاش كام من العميل؟ (المطلوب '+tot+' ج)',tot);if(v===null)return;c=Number(v);if(isNaN(c)||c<0){alert('اكتب رقم صح');return}}else if(!confirm('تأكيد: سلّمت الأوردر للعميل؟'))return;const {error}=await sb.rpc('driver_set_status',{p_id:id,p_status:'delivered',p_cash:c});if(error)alert('مشكلة: '+error.message);go()}
async function st(id,s){const {error}=await sb.rpc('driver_set_status',{p_id:id,p_status:s});if(error)alert('مشكلة: '+error.message);go()}
init();

// driver sign-up (ID card + selfie, reviewed by admin)
async function applyFlow(){const {data}=await sb.from('driver_applications').select('id,status,note,created_at').order('created_at',{ascending:false}).limit(1);const a=(data||[])[0];
const top=`<div class="row"><b>${esc(dispEmail(S.user.email))}</b><button class="sec" onclick="out()">خروج</button></div>`;
if(a&&a.status==='pending'){$('#app').innerHTML=top+`<div class="card pad"><h3>⏳ طلبك عند الإدارة</h3><div class="muted">بنراجع بياناتك وصورك، وهنفعّل حسابك أول ما تتوافق. افتح الصفحة تاني بعد شوية.</div><button onclick="init()">تحديث</button></div>`;return}
if(a&&a.status==='rejected'){$('#app').innerHTML=top+`<div class="card pad"><h3>❌ الطلب اترفض</h3>${a.note?`<div>السبب: ${esc(a.note)}</div>`:''}<button onclick="applyForm()">قدّم طلب جديد</button></div>`;return}
applyForm(top)}
function applyForm(top){top=top||`<div class="row"><b>${esc(dispEmail(S.user.email))}</b><button class="sec" onclick="out()">خروج</button></div>`;const em=S.user.email||'';const ph=em.endsWith(PHDOM)?dispEmail(em):'';
$('#app').innerHTML=top+`<div class="card pad"><h3>🛵 اشتغل مندوب توصيل</h3><div class="muted">املا بياناتك وارفع صور البطاقة والسيلفي. الإدارة بتراجع وتوافق أو ترفض.</div>
<input id="dn" placeholder="الاسم بالكامل زي البطاقة"><input id="dp" type="tel" placeholder="رقم موبايلك" value="${esc(ph)}"><input id="di" inputmode="numeric" maxlength="14" placeholder="الرقم القومي (14 رقم)">
<select id="da"><option value="">المنطقة</option>${Object.entries(AREAS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
<select id="dv"><option value="موتوسيكل">موتوسيكل</option><option value="عجلة">عجلة</option><option value="توكتوك">توكتوك</option></select>
<label class="muted">📄 صورة البطاقة (الوش)</label><input id="d1" type="file" accept="image/*"><label class="muted">📄 صورة البطاقة (الضهر)</label><input id="d2" type="file" accept="image/*"><label class="muted">🤳 سيلفي واضح لوشك</label><input id="d3" type="file" accept="image/*" capture="user">
<label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="dc" style="width:auto;margin-top:4px"><span>أوافق إن صور بطاقتي والسيلفي وبياناتي <b>تتخزن عند الإدارة لأسباب أمنية</b>، وتفضل محفوظة ومحدش يشوفها غير الإدارة.</span></label>
<button id="ds" onclick="applySend()">إرسال الطلب</button><div id="m" class="warn" style="display:none"></div></div>`}
function shrink(f){return new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,1400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('img')),'image/jpeg',0.82)};i.onerror=()=>no(new Error('img'));i.src=u})}
async function applySend(){const g=i=>$('#'+i).value.trim();const name=g('dn');let ph=normPhone(g('dp'));const nid=g('di').replace(/\D/g,'');const fs=['d1','d2','d3'].map(i=>$('#'+i).files[0]);
if(!name){msg('اكتب اسمك بالكامل.');return}if(!ph){msg('رقم الموبايل مش صحيح.');return}if(nid.length!==14){msg('الرقم القومي لازم 14 رقم.');return}if(!g('da')){msg('اختار المنطقة.');return}if(fs.some(f=>!f)){msg('ارفع صورة البطاقة وش وضهر والسيلفي.');return}if(!$('#dc').checked){msg('لازم توافق على تخزين الصور لأسباب أمنية عشان تكمّل.');return}
const b=$('#ds');b.disabled=true;b.textContent='جاري الرفع...';const uid=S.user.id,t=Date.now(),paths=[];
try{const names=['front','back','selfie'];for(let i=0;i<3;i++){const blob=await shrink(fs[i]);const p=uid+'/'+t+'_'+names[i]+'.jpg';const {error}=await sb.storage.from('driver-ids').upload(p,blob,{contentType:'image/jpeg'});if(error)throw error;paths.push(p)}
const {error}=await sb.from('driver_applications').insert({name,phone:ph,national_id:nid,area:g('da'),vehicle:g('dv'),id_front:paths[0],id_back:paths[1],selfie:paths[2],consent:true});if(error)throw error}
catch(e){b.disabled=false;b.textContent='إرسال الطلب';msg('مشكلة في الإرسال: '+(e.message||e)+' (لو الصور كبيرة جرّب صور أصغر)');return}
init()}

// live order alerts
function handleAvail(av){const ids=new Set(av.map(o=>o.id));if(seen===null){seen=new Set(ids);return}
if(curA&&!curA.done&&!ids.has(curA.id)){curA.done=true;aMsg('الطلب ده اتاخد من مندوب تاني ✋')}
for(const o of av){if(!seen.has(o.id)){seen.add(o.id);pend.push(o)}}nextA()}
function nextA(){if(curA)return;while(pend.length){const o=pend.shift();if(dis.has(o.id))continue;showA(o);return}}
function beepA(){if(!ctx)return;try{if(ctx.state==='suspended')ctx.resume();[0,.22].forEach(t=>{const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.type='square';o.frequency.value=t?1046:784;g.gain.setValueAtTime(.25,ctx.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+t+.2);o.start(ctx.currentTime+t);o.stop(ctx.currentTime+t+.21)})}catch(e){}}
function showA(o){curA={id:o.id,o,done:false};const f=o.delivery_fee||0;const pay=o.payment_status==='paid'?'✔ مدفوع مسبقًا':'تحصّل كاش '+o.total+' ج';
const d=document.createElement('div');d.id='al';d.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:18px';
d.innerHTML=`<div class="card pad" style="width:100%;max-width:420px;text-align:center;background:#fff"><div style="font-size:42px">🔔</div><h2 style="margin:4px 0">أوردر جديد #${o.id}</h2><div><b>${esc(o.restaurant_name)}</b></div><div class="muted">${esc(AREAS[o.area]||'')}</div><div style="font-size:22px;margin:10px 0">🚚 سعر التوصيل: <b>${f} ج</b></div><div class="muted">إجمالي الأوردر ${o.total} ج · ${pay}</div><div id="am" class="warn" style="display:none;margin:8px 0"></div><div id="ab"><button style="width:100%;font-size:20px;padding:14px;background:#15803d" onclick="aAcc()">✅ موافق</button><button class="sec" style="width:100%;margin-top:8px" onclick="aSkip()">تجاهل</button></div></div>`;
document.body.appendChild(d);ring();ringT=setInterval(ring,1400);let k=0;titleT=setInterval(()=>{document.title=k++%2?'لوحة المندوب':'🔔 أوردر جديد!'},700);
if(navigator.vibrate)try{navigator.vibrate([300,150,300,150,300])}catch(e){}
if(window.Notification&&Notification.permission==='granted'&&document.hidden)try{new Notification('🛵 أوردر جديد #'+o.id,{body:o.restaurant_name+' · توصيل '+f+' ج'})}catch(e){}}
function ring(){beepA()}
function stopA(){clearInterval(ringT);clearInterval(titleT);document.title='لوحة المندوب'}
function closeA(){stopA();const e=$('#al');if(e)e.remove();curA=null;nextA()}
function aMsg(t){stopA();const m=$('#am');if(m){m.style.display='block';m.textContent=t}const b=$('#ab');if(b)b.style.display='none';setTimeout(closeA,2800)}
async function aAcc(){if(!curA||curA.done)return;const id=curA.id;curA.done=true;stopA();const {error}=await sb.rpc('driver_accept',{p_id:id});if(error){aMsg('الطلب ده اتاخد من مندوب تاني ✋');return}closeA();tab='m';show()}
function aSkip(){if(curA)dis.add(curA.id);closeA()}
async function enSound(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();beepA()}catch(e){}
try{if(window.Notification&&Notification.permission==='default')await Notification.requestPermission()}catch(e){}
try{if(navigator.wakeLock){wl=await navigator.wakeLock.request('screen')}}catch(e){}
soundOn=true;show()}
document.addEventListener('visibilitychange',async()=>{if(!document.hidden){if(soundOn&&navigator.wakeLock)try{wl=await navigator.wakeLock.request('screen')}catch(e){}if(M)go(true)}});
