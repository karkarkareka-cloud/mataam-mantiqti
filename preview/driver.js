let S=null,M=null,tab='a',timer=null,lastN=-1,live=null,seen=null,dis=new Set(),pend=[],ctx=null,ringT=null,titleT=null,curA=null,soundOn=(()=>{try{return localStorage.getItem('drv_snd')==='1'}catch(e){return false}})(),wl=null;
async function init(){clearInterval(timer);await loadAdminPh();const {s,m}=await myMember();if(!s)return loginUI('دخول المندوب',{note:'المندوب الجديد: اعمل حساب جديد برقم موبايلك وكلمة سر، وبعدها الإدارة بتراجع بياناتك وتفعّل حسابك. زرار «نسيت كلمة السر» للحسابات الموجودة بس.'});
if(await mustChange())return;
if(!m||m.role!=='driver'){S=s;return applyFlow()}
M=m;show();pushInit();timer=setInterval(()=>go(true),15000);if(!live){live=sb.channel('drv-orders').on('postgres_changes',{event:'*',schema:'public',table:'orders'},()=>{if(M)go(true)}).subscribe()}}
function show(){$('#app').innerHTML=`<div class="row"><b>${esc(M.name||dispEmail(M.email))}</b><button class="sec" onclick="out()">خروج</button></div>${typeof supportLine==='function'?supportLine():''}${pushCard()}<div id="tgb"></div><div id="myrt"></div><div id="myfee"></div><div class="tabs">${[['a','طلبات متاحة'],['m','طلباتي'],['e','أرباحي 💰']].map(([k,v])=>`<button class="chip ${tab===k?'on':''}" onclick="tab='${k}';show()">${v}</button>`).join('')}</div><div id="t"></div>`;tgFill();myRt();myFee();go()}
async function myRt(){const el=document.getElementById('myrt');if(!el)return;try{const {data}=await sb.rpc('driver_rating_stats');const d=(data||[])[0];el.innerHTML=d?`<div class="card pad row"><span>⭐ تقييمك من العملاء: <b>${d.avg_stars}/5</b></span><span class="muted">${d.n} تقييم</span></div>`:'<div class="muted">لسه ماحدش قيّمك. التقييم بيظهر بعد أول توصيلات.</div>'}catch(e){}}
const blk=()=>M&&(M.banned||(M.suspended_until&&new Date(M.suspended_until)>new Date()));
async function myFee(){const el=document.getElementById('myfee');if(!el)return;try{const {data}=await sb.rpc('my_driver_fees');if(!data||!data.ok||!data.enabled){el.innerHTML='';return}const out=Number(data.outstanding||0);const rem=Number(data.remaining_free||0);const amt=Number(data.amount||0);el.innerHTML='<div class="card pad"><div class="row"><b>💵 مستحق للإدارة: '+out+' ج</b><span class="muted">سلّمت '+Number(data.delivered||0)+' أوردر</span></div><div class="muted">'+(rem>0?('فاضل '+rem+' أوردر قبل ما يبدأ الحساب ('+amt+' ج للأوردر).'):('الحساب شغال: '+amt+' ج على كل أوردر مسلّم.'))+'</div></div>'}catch(e){}}
async function go(quiet){if(!M)return;if(window.__FB===undefined){try{const {data:fb}=await sb.rpc('get_fee_bounds');window.__FB=fb||null}catch(e){window.__FB=null}}if(window.__FC===undefined){try{const {data:fc}=await sb.rpc('get_fee_cfg');window.__FC=fc||null}catch(e){window.__FC=null}}if(window.__DPREF===undefined){try{let {data:dp}=await sb.rpc('my_driver_pref');if(Array.isArray(dp))dp=dp[0];window.__DPREF=dp&&typeof dp==='object'?dp:(dp!=null?{default_fee:dp}:null)}catch(e){window.__DPREF=null}}try{const {data:mr}=await sb.from('members').select('*');const x=(mr||[]).find(r=>r.email.toLowerCase()===M.email.toLowerCase());if(x)M=x}catch(e){}
const {data,error}=await sb.from('orders').select('*').order('created_at',{ascending:false}).limit(60);if(error){$('#t').innerHTML=esc(error.message);return}
const me=M.email.toLowerCase();const mine=(data||[]).filter(o=>(o.driver_email||'').toLowerCase()===me);
let avail=[];try{const {data:pl,error:pe}=await sb.rpc('driver_pricing_list');if(pe)throw pe;avail=((pl&&pl.items)||pl||[]).map(x=>({id:x.id,restaurant_name:x.restaurant,area:x.area,created_at:x.created_at,total:x.value,delivery_fee:x.fee,fee_quoted:x.quoted,fee_locked:x.locked,status:x.status,pricing_until:x.pricing_until,km:x.km,mine:x.mine,excl_until:x.excl_until}));}catch(e){avail=(data||[]).filter(o=>o.status==='ready'&&!o.driver_email&&!o.self_delivery)}
if(blk())handleAvail([]);else handleAvail(avail);lastN=avail.length;{const ow=mine.find(o=>o.status==='on_way');if(ow&&!locT){locT=setInterval(()=>shareLoc(ow.id,true),60000)}if(!ow&&locT){clearInterval(locT);locT=null}}
if(wantId&&!wantShown&&!blk()){const w=avail.find(o=>String(o.id)===String(wantId));if(w){wantShown=true;pend.unshift(w);nextA()}}
const card=(o,mode)=>`<div class="card pad"><div class="row"><b>#${o.id} ${esc(o.restaurant_name)}</b><span class="tag">${mode==='a'?(o.fee_locked?(o.status==='ready'?'جاهز للاستلام':'مستني المطعم'):'حدد سعر التوصيل'):(ST[o.status]||o.status)}</span>${o.source==='restaurant'?'<span class="tag">من المطعم</span>':''}</div>${typeof etaLine==='function'?etaLine(o):''}${mode==='m'?tripLine(o):''}<div>المطعم: <b>${esc(o.restaurant_name)}</b></div><div>${AREAS[o.area]||''} · قيمة الأكل اللي العميل دفعها <b>${o.total} ج</b>${o.delivery_fee?` · هتحصّل من العميل <b>${(Number(o.total||0)+Number(o.delivery_fee||0)).toFixed(0)} ج</b>`:''}</div>${o.mine?`<div style="color:#b45309"><b>🔒 محجوز لك</b> — فاضل <b data-ex="${o.excl_until}">…</b> وبعدها يتاح للكل</div>`:(o.fee_locked?'<div class="muted">متاح للجميع — السعر اتأكد</div>':'')}<div>🚚 سعرك للتوصيل: <b>${o.delivery_fee?o.delivery_fee+' ج':'—'}</b></div>${feeCardHtml(o,window.__FB,window.__DPREF)}${o.scheduled_for?'<div style="color:#b45309"><b>⏰ طلب مجدول: '+new Date(o.scheduled_for).toLocaleString('ar-EG-u-nu-latn')+'</b></div>':''}${o.lat!=null?`<div><a href="https://maps.google.com/?q=${o.lat},${o.lng}" target="_blank">📍 افتح موقع العميل على الخريطة</a></div>`:''}<div class="muted">${(o.items||[]).map(i=>i.free?esc(i.free):esc(i.name)+' × '+i.qty).join('، ')}</div>${mode==='a'?'':`<div class="row">${o.payment_status==='paid'?'<b>✔ مدفوع مسبقًا، لا تحصّل فلوس من العميل</b>':'<b>تحصّل كاش: '+((Number(o.total||0)+Number(o.delivery_fee||0))||0)+' ج</b>'}</div>`}
${mode==='a'?(o.status==='ready'?`<button onclick="acc(${o.id})">استلمت الأوردر</button>`:''):''}${o.status==='assigned'?`${o.at_rest_at?`<div class="muted">✅ وصلت المطعم ${new Date(o.at_rest_at).toLocaleTimeString('ar-EG-u-nu-latn')}</div>`:`<button class="sec" onclick="atRest(${o.id})">📍 وصلت المطعم</button>`}<button onclick="st(${o.id},'on_way')">في الطريق للعميل</button>`:''}${o.status==='on_way'?`<button class="sec" onclick="shareLoc(${o.id})">📍 ابعت موقعي للعميل</button><button onclick="deliver(${o.id},${Number(o.total)||0},${o.payment_status==='paid'})">تم التسليم ✅</button>`:''}</div>`;
const wbox=blk()?`<div class="card pad" style="border:2px solid #b91c1c;background:#fef2f2"><b style="color:#b91c1c">${M.banned?'⛔ حسابك محظور لتكرار الشكاوى. تواصل مع الإدارة'+adminTxt()+'.':'⚠️ حسابك موقوف مؤقتا لحد '+new Date(M.suspended_until).toLocaleString('ar-EG-u-nu-latn')+' بسبب شكوى. هيتفتح لوحده.'}</b>${M.last_warning?`<div>السبب: ${esc(M.last_warning)}</div>`:''}<div class="muted">مش هتقدر تستلم طلبات جديدة دلوقتي. تقدر تكمل الطلبات اللي معاك.</div></div>`:(M.warn_count>0?`<div class="card pad muted">⚠️ عندك إنذار سابق. تكرار الشكاوى هيؤدي للحظر.</div>`:'');
if(tab==='e'){$('#t').innerHTML='<div id="ern"><div class="muted">بيحسب أرباحك...</div></div>';myEarn();}else{$('#t').innerHTML=wbox+(tab==='a'?`<div class="muted">بيتحدث لوحده وبيجيلك تنبيه أول ما أوردر يتاح</div>${blk()?'':(avail.map(o=>card(o,'a')).join('')||'<div class="card pad muted">مفيش طلبات جاهزة دلوقتي.</div>')}`:(mine.map(o=>card(o,'m')).join('')||'<div class="card pad muted">مفيش طلبات معاك.</div>'))}}
let locT=null;
function locMsg(t,ok){let d=document.getElementById('locm');if(!d){d=document.createElement('div');d.id='locm';document.body.appendChild(d)}d.style.cssText='position:fixed;left:12px;right:12px;bottom:96px;z-index:99999;padding:14px;border-radius:14px;color:#fff;font-size:15px;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.35);background:'+(ok?'#15803d':'#b91c1c');d.textContent=t;d.style.display='block';clearTimeout(window.__locmt);window.__locmt=setTimeout(()=>{d.style.display='none'},5000)}
function shareLoc(id,quiet){
 if(!navigator.geolocation){locMsg('المتصفح مش بيدعم تحديد الموقع — افتح اللوحة من كروم');return}
 if(!quiet)locMsg('بنحدد موقعك...',true);
 navigator.geolocation.getCurrentPosition(async p=>{
  const {data,error}=await sb.rpc('driver_loc',{p_id:id,p_lat:p.coords.latitude,p_lng:p.coords.longitude});
  if(error){locMsg('مش قادرين نبعت الموقع: '+error.message);return}
  if(data===false){locMsg('الموقع ماتبعتش — الأوردر مش «في الطريق» أو مش مسجل باسمك');return}
  if(!quiet){locMsg('تم إرسال موقعك للعميل ✔',true);go(true)}
 },e=>{const c=e&&e.code;
  locMsg(c===1?'محتاج تسمح للمتصفح يوصل لموقعك: من إعدادات الموقع → الموقع → سماح، وبعدين جرّب تاني':c===3?'تحديد الموقع خد وقت كبير — جرّب تاني في مكان مفتوح':'مش قادرين نحدد موقعك دلوقتي — اتأكد إن GPS شغال وجرّب تاني')
 },{enableHighAccuracy:true,timeout:20000,maximumAge:30000})}
async function acc(id){const {error}=await sb.rpc('driver_accept',{p_id:id});if(error)alert(/driver_suspended/.test(error.message)?'حسابك موقوف أو محظور حاليا.':'الطلب ده مبقاش متاح.');tab='m';show()}
async function deliver(id,tot,paid){let c=null;if(!paid){const v=prompt('استلمت كاش كام من العميل؟ (المطلوب '+tot+' ج)',tot);if(v===null)return;c=Number(v);if(isNaN(c)||c<0){alert('اكتب رقم صح');return}}else if(!confirm('تأكيد: سلّمت الأوردر للعميل؟'))return;const {error}=await sb.rpc('driver_set_status',{p_id:id,p_status:'delivered',p_cash:c});if(error)alert('مشكلة: '+error.message);go()}
async function st(id,s){const {error}=await sb.rpc('driver_set_status',{p_id:id,p_status:s});if(error)alert('مشكلة: '+error.message);go()}
function tripLine(o){var t=(window.ETA_TRAVEL||{})[o.area];var m=(t==null?15:t);var ar=(typeof AREAS!=='undefined'&&AREAS)?(AREAS[o.area]||''):'';var dir=o.lat!=null?('<a href="https://www.google.com/maps/dir/?api=1&destination='+o.lat+','+o.lng+'" target="_blank">🧭 اتجه للعميل</a>'):'';return '<div class="muted">🛣️ للعميل: '+(ar?esc(ar)+' · ':'')+'حوالي '+m+' دقيقة سواقة '+(dir||'')+'</div>'}
async function atRest(id){const {data,error}=await sb.rpc('driver_at_rest',{p_id:id});if(error){alert('مشكلة: '+error.message);return}if(data&&data.ok){go()}else{alert(data&&data.err==='not_yours'?'الطلب ده مش بتاعك.':data&&data.err==='bad_status'?'الطلب اتغيّر، حدّث الصفحة.':'مش عارف أسجل الوصول، جرّب تاني.')}}
async function myEarn(){const el=document.getElementById('ern');if(!el)return;try{const {data,error}=await sb.rpc('driver_today_stats');if(error||!data||!data.ok){el.innerHTML='<div class="warn">مش عارف أجيب الأرباح دلوقتي.</div>';return}
el.innerHTML='<div class="card pad"><h3 style="margin:0 0 8px">💰 أرباحك النهاردة</h3><div class="row"><span>أوردرات سلّمتها</span><b>'+Number(data.n||0)+'</b></div><div class="row"><span>إجمالي التوصيل</span><b>'+Number(data.fees||0)+' ج</b></div><div class="row"><span>كاش حصّلته من العملاء</span><b>'+Number(data.cash||0)+' ج</b></div><div class="muted" style="margin-top:8px">الحساب بيتجدد كل يوم الساعة 12 بالليل. الرقم ده بتاعك انت بس.</div></div>'}catch(e){el.innerHTML='<div class="warn">حصلت مشكلة، جرّب تاني.</div>'}}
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
function beepA(){if(!ctx)return;try{if(ctx.state==='suspended')ctx.resume();const t0=ctx.currentTime;for(let i=0;i<3;i++){const t=t0+i*.34;[1250,1800].forEach(f=>{const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.type='square';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.start(t);o.stop(t+.32)})}}catch(e){}}
function showA(o){curA={id:o.id,o,done:false};const f=o.delivery_fee||0;const pay=o.payment_status==='paid'?'✔ مدفوع مسبقًا':'تحصّل كاش '+o.total+' ج';
const mn=Number(window.__FB&&window.__FB.min||10),mx=Number(window.__FC&&window.__FC.cap_cross||45);
const sug=(window.__DPREF&&window.__DPREF.default_fee!=null)?Number(window.__DPREF.default_fee):'';
const d=document.createElement('div');d.id='al';d.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:18px';
d.innerHTML=`<div class="card pad" style="width:100%;max-width:420px;text-align:center;background:#fff"><div style="font-size:42px">🔔</div><h2 style="margin:4px 0">أوردر جديد #${o.id}</h2><div><b>${esc(o.restaurant_name)}</b></div><div class="muted">${esc(AREAS[o.area]||'')}</div><div style="font-size:22px;margin:6px 0">🚚 سعر التوصيل: <b>${f?f+' ج':'حدده انت'}</b></div><div class="row" style="margin:6px 0;justify-content:center;gap:8px"><span>سعرك للتوصيل (${mn}–${mx} ج)</span><input id="af" type="number" inputmode="decimal" step="0.5" min="${mn}" max="${mx}" value="${sug}" style="width:96px;font-size:19px;text-align:center"></div><div class="muted">اكتب سعرك الأول، وبعد ما تقبل بيتثبت لما العميل يأكد.</div><div class="muted">إجمالي الأوردر ${o.total} ج · ${pay}</div><div id="am" class="warn" style="display:none;margin:8px 0"></div><div id="ab"><button style="width:100%;font-size:20px;padding:14px;background:#15803d" onclick="aAcc()">✅ موافق بالسعر ده</button><button class="sec" style="width:100%;margin-top:8px" onclick="aSkip()">تجاهل</button></div></div>`;
document.body.appendChild(d);ring();ringT=setInterval(ring,1200);let k=0;titleT=setInterval(()=>{document.title=k++%2?'لوحة المندوب':'🔔 أوردر جديد!'},700);
if(navigator.vibrate)try{navigator.vibrate([300,150,300,150,300])}catch(e){}
if(window.Notification&&Notification.permission==='granted'&&document.hidden)try{new Notification('🛵 أوردر جديد #'+o.id,{body:o.restaurant_name+' · توصيل '+f+' ج'})}catch(e){}}
function ring(){beepA();try{navigator.vibrate&&navigator.vibrate([500,180,500,180,500])}catch(e){}}
function stopA(){clearInterval(ringT);clearInterval(titleT);document.title='لوحة المندوب'}
function closeA(){stopA();const e=$('#al');if(e)e.remove();curA=null;nextA()}
function aMsg(t){stopA();const m=$('#am');if(m){m.style.display='block';m.textContent=t}const b=$('#ab');if(b)b.style.display='none';setTimeout(closeA,2800)}
function aErr(t){stopA();const m=$('#am');if(m){m.style.display='block';m.textContent=t}}
async function aAcc(){if(!curA||curA.done)return;const id=curA.id;const el=document.getElementById('af');const v=Number(el&&el.value);
if(!v){aErr('اكتب سعر التوصيل الأول قبل ما تقبل');return}
curA.done=true;stopA();const {error}=await sb.rpc('driver_accept',{p_id:id});if(error){aMsg('الطلب ده اتاخد من مندوب تاني ✋');return}
const r=await sb.rpc('driver_set_fee',{p_id:id,p_fee:v});closeA();tab='m';show();
if(r.error)setTimeout(()=>{try{alert('قبلت الطلب، بس السعر ما اتحددش: '+r.error.message)}catch(e){}},400)}
function aSkip(){if(curA)dis.add(curA.id);closeA()}
async function enSound(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();beepA()}catch(e){}
try{if(window.Notification&&Notification.permission==='default')await Notification.requestPermission()}catch(e){}
try{if(navigator.wakeLock){wl=await navigator.wakeLock.request('screen')}}catch(e){}
soundOn=true;show()}
/* ---------- notifications (web push) ---------- */
const VAPID='BMS7c4IrUpauquAJ5uplqpc7mK_kZOJk8OUebtkJHgODEE3gC3E3B8gYe1mHG-AYX7IkifjqyCZHDbKzw3A-8_A';
let swReg=null,pushOn=false;
const iOSNoStandalone=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true);
function b64ToU8(s){const p='='.repeat((4-s.length%4)%4);const b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));const o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o}
async function swReady(){if(swReg)return swReg;if(!('serviceWorker' in navigator))return null;try{swReg=await navigator.serviceWorker.register('sw.js?v=2');return swReg}catch(e){return null}}
async function saveSub(sub){if(!sub)return;const j=sub.toJSON();try{await sb.rpc('push_save',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_app:'food',p_ua:(navigator.userAgent||'').slice(0,180)})}catch(e){}}
async function pushInit(){if(!M||M.role!=='driver')return;const reg=await swReady();if(!reg)return;try{pushOn=!!(await reg.pushManager.getSubscription())}catch(e){pushOn=false}if(pushOn){let s=null;try{s=await reg.pushManager.getSubscription()}catch(e){}saveSub(s)}if(!pushOn&&Notification.permission!=='granted'&&!localStorage.getItem('drv_ask'))askPushOnce()}
function pushCard(){if(!('Notification' in window))return '<div class="card pad" style="border:2px solid #b45309;background:#fffbeb"><b>⚠️ المتصفح ده مش بيدعم الإشعارات</b><div class="muted">افتح اللينك من كروم على الأندرويد عشان يوصلك تنبيه والتطبيق مقفول. الصوت شغال طول ما الصفحة مفتوحة.</div>'+(soundOn?'':'<button onclick="enSound()">🔊 فعّل الصوت</button>')+'</div>';
if(iOSNoStandalone())return '<div class="card pad" style="border:2px solid #b45309;background:#fffbeb"><b>📲 على الآيفون: ضيف الصفحة للشاشة الرئيسية</b><div class="muted">من سفاري دوس زرار المشاركة ⬆️ → «إضافة إلى الشاشة الرئيسية» → افتح الأيقونة → فعّل الإشعارات. من غير الخطوة دي الآيفون مش هيوصله تنبيه والتطبيق مقفول.</div>'+(soundOn?'':'<button onclick="enSound()">🔊 فعّل الصوت</button>')+'</div>';
if(pushOn)return '<div class="card pad"><div class="row"><span>🔔 الإشعارات: <b style="color:#15803d">مفعّلة</b></span><span class="muted">بيوصلك تنبيه حتى لو التطبيق مقفول</span></div><div class="row"><button class="sec" onclick="testPush()">جرّب التنبيه</button>'+(soundOn?'':'<button onclick="enSound()">🔊 فعّل الصوت</button>')+'</div></div>';
const st=(window.Notification||{}).permission||'default';
return '<div class="card pad" style="border:2px solid #b91c1c;background:#fef2f2"><b style="color:#b91c1c">🔔 فعّل الإشعارات عشان يوصلك الأوردر والتطبيق مقفول</b><div class="muted">'+(st==='denied'?'الإشعارات مرفوضة من إعدادات المتصفح. افتح إعدادات كروم → الإشعارات → اسمح للموقع، وبعدين ارجع هنا.':'دوس الزرار واختار «سماح». بعدها هيوصلك تنبيه بصوت عالي أول ما ييجي أوردر.')+'</div><button onclick="enablePush()" style="background:#b91c1c">🔔 تشغيل الإشعارات</button></div>'}
function askPushOnce(){if(document.getElementById('pmodal'))return;const d=document.createElement('div');d.id='pmodal';d.style.cssText='position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:18px';
d.innerHTML='<div class="card pad" style="width:100%;max-width:420px;background:#fff;text-align:center"><div style="font-size:40px">🔔</div><h2 style="margin:6px 0">فعّل الإشعارات</h2><div class="muted">عشان يوصلك تنبيه بصوت عالي أول ما ييجي أوردر — حتى والتطبيق مقفول. دوس الزرار واختار «سماح».</div><button style="width:100%;font-size:19px;padding:14px;background:#b91c1c;margin-top:10px" onclick="enablePush()">🔔 تشغيل الإشعارات</button><button class="sec" style="width:100%;margin-top:8px" onclick="laterPush()">مش دلوقتي</button></div>';
document.body.appendChild(d)}
function laterPush(){localStorage.setItem('drv_ask','1');const e=document.getElementById('pmodal');if(e)e.remove()}
async function enablePush(){localStorage.setItem('drv_ask','1');
try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();beepA()}catch(e){}
soundOn=true;try{localStorage.setItem('drv_snd','1')}catch(e){}
let msg='';
if(!('Notification' in window)){msg='المتصفح ده مش بيدعم الإشعارات. افتح اللينك من كروم.'}
else{let p=Notification.permission;if(p!=='granted'){try{p=await Notification.requestPermission()}catch(e){}}
if(p!=='granted'){msg='الإشعارات مرفوضة. افتح إعدادات المتصفح → الإشعارات → اسمح للموقع، وبعدين اضغط الزرار تاني.'}
else{const reg=await swReady();if(!reg)msg='مشكلة في تسجيل الصفحة، حدّث الصفحة وجرّب تاني.';else{try{let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(VAPID)});await saveSub(sub);pushOn=true}catch(e){msg='مش قادر أفعّل الإشعارات: '+(e.message||e)}}}}
try{if(navigator.wakeLock)wl=await navigator.wakeLock.request('screen')}catch(e){}
const e=document.getElementById('pmodal');if(e)e.remove();show();
if(msg)alert(msg);else setTimeout(()=>{try{if(confirm('الإشعارات اتفعّلت ✅ تحب نبعتلك تنبيه تجريبي دلوقتي؟'))testPush()}catch(x){}},500)}
async function testPush(){try{await sb.rpc('push_test');alert('بعتنالك تنبيه تجريبي. صغّر المتصفح أو اقفل الشاشة وشوف لو وصلك.')}catch(e){alert('مشكلة: '+(e.message||e))}}
let wantId=(new URLSearchParams(location.search)).get('order'),wantShown=false;
if('serviceWorker' in navigator){navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.type==='push-open'){try{const u=new URL(d.url||'',location.href);if(u.searchParams.get('order')){wantId=u.searchParams.get('order');wantShown=false}}catch(x){}if(M)go(true)}})}
document.addEventListener('click',()=>{try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch(e){}},{once:true});
document.addEventListener('visibilitychange',async()=>{if(!document.hidden){if(soundOn&&navigator.wakeLock)try{wl=await navigator.wakeLock.request('screen')}catch(e){}if(M)go(true)}});

// ---------- سعر التوصيل من المندوب ----------
function exTick(){document.querySelectorAll('[data-ex]').forEach(el=>{const u=el.getAttribute('data-ex');if(!u)return;const d=new Date(u).getTime()-Date.now();
 if(d>0){el.textContent=Math.floor(d/60000)+':'+String(Math.floor(d%60000/1000)).padStart(2,'0')}
 else if(el.dataset.done!=='1'){el.textContent='خلص';el.dataset.done='1';setTimeout(()=>{try{go(true)}catch(e){}},1200)}})}
setInterval(exTick,1000);
function feeCardHtml(o,b,pref){if(o.fee_locked)return `<div class="card pad" style="margin-top:8px"><b>🛵 سعر التوصيل للأوردر #${o.id}</b><div class="row" style="margin-top:6px"><span>السعر اللي العميل أكده</span><b>${o.delivery_fee} ج</b></div><div class="muted">السعر مقفول، مينفعش يتغير.</div></div>`;const mn=Number(b&&b.min||10),mx=(o.delivery_fee?Math.max(mn,Number(o.delivery_fee)):Number(b&&b.max||25));const cur=o.fee_quoted?Number(o.delivery_fee):(pref&&pref.default_fee!=null?Number(pref.default_fee):'');
return `<div class="card pad" style="margin-top:8px"><b>🛵 سعر التوصيل للأوردر #${o.id}</b>
<div class="muted">حدد سعرك بين ${mn} و${mx} ج — جوّه المنطقة لحد ${Number(window.__FC&&window.__FC.cap_same||25)} ج، وبرّاها لحد ${mx} ج. السعر بيثبت على طول ومش هيتغير.</div>
<div class="row" style="margin-top:6px"><span>سعرك (جنيه)</span><input id="fee_${o.id}" type="number" inputmode="decimal" step="0.5" min="${mn}" max="${mx}" value="${cur}" style="width:96px"></div>
<button onclick="setOrderFee(${o.id})">حدد السعر</button> <button class="sec" onclick="saveDefaultFee(${o.id})">خليه سعري الافتراضي</button>
<div id="feem_${o.id}" class="muted"></div></div>`}
async function setOrderFee(id){const m=document.getElementById('feem_'+id);const v=Number(document.getElementById('fee_'+id).value);
const {data,error}=await sb.rpc('driver_set_fee',{p_id:id,p_fee:v});if(error){m.textContent='مرفوض: '+error.message;return}
m.textContent='اتحدد '+data.fee+' ج ✔ والسعر اتقفل';}
async function saveDefaultFee(id){const el=document.getElementById('fee_'+id);const v=Number(el&&el.value);const m=document.getElementById('feem_'+id);
if(!v){m.textContent='اكتب السعر الأول، وبعدها احفظه كسعرك الافتراضي';return}
const {error}=await sb.rpc('set_driver_default_fee',{p_fee:v});if(error){m.textContent='مرفوض: '+error.message;return}
const r=await sb.rpc('driver_set_fee',{p_id:id,p_fee:v});
if(r.error){m.textContent='سعرك الافتراضي بقى '+v+' ج ✔ بس الأوردر ده ما اتحددش: '+r.error.message;try{alert('سعرك الافتراضي بقى '+v+' ج ✔\nبس الأوردر ده ما اتحددش: '+r.error.message)}catch(e){};return}
window.__DPREF={default_fee:v};m.textContent='سعرك الافتراضي بقى '+v+' ج ✔ واتحدد للأوردر ده';try{alert('سعرك الافتراضي بقى '+v+' ج ✔\nواتحدد للأوردر #'+id+'')}catch(e){}}
