let M=null,RS=null,tab='o',timer=null,lastNew=-1,edit=null,MI=[],AC=null,ringT=null,seenNew=new Set(),firstRun=true,RT=null,wantOrder=(new URLSearchParams(location.search)).get('order'),wantDone=false,pushOn=false,swReg=null;
async function init(){clearInterval(timer);await loadAdminPh();let {s,m}=await myMember();if(!s)return loginUI('دخول المطعم',{note:'أول مرة؟ دوس «إنشاء حساب جديد» برقم موبايلك وكلمة سر، وبعدها اكتب بيانات مطعمك وتدخل لوحتك على طول من غير موافقة. مطعمك مش بيظهر للعملاء لحد ما تضيف المنيو وتفعّل «ظاهر للعملاء». لو نسيت كلمة السر دوس «نسيت كلمة السر» والإدارة هتساعدك'+(ADMIN_PH?' أو كلّمهم على '+ADMIN_PH:'')+'.'});
if(await mustChange())return;
if(!m){try{const c1=await sb.rpc('rest_claim');if(c1&&c1.data){const r2=await myMember();if(r2.m)m=r2.m}}catch(e){}}
if(!m)return regUI(s);
if(m.role!=='restaurant'||!m.restaurant_id){$('#app').innerHTML=`<div class="card pad">الرقم ${esc(dispEmail(s.user.email))} لسه مش مفعّل كحساب مطعم. تفعيل الحساب بيتعمل من إدارة «طلبات منطقتي» — كلّمهم${adminLink()} وهيفعّلوه.</div><button onclick="out()">خروج</button>`;return}
M=m;await loadR();if(RS&&RS.suspended){$('#app').innerHTML=`<div class="card pad"><b>⛔ الحساب ده اتوقف</b><div class="muted">إدارة «طلبات منطقتي» أوقفت حساب المطعم ده. لو شايف إن ده غلط كلّم الإدارة${adminLink()}.</div></div><button onclick="out()">خروج</button>`;return}show();pushInit();rtSub();timer=setInterval(()=>{if(tab==='o')to(true);else if(tab==='d')td(true)},30000)}
function rtSub(){if(RT||!M||!M.restaurant_id||!sb.channel)return;try{RT=sb.channel('rest-'+M.restaurant_id).on('postgres_changes',{event:'*',schema:'public',table:'orders',filter:'restaurant_id=eq.'+M.restaurant_id},p=>{const o=p&&p.new||{};if(o.source==='restaurant'){if(tab==='d')td(true);return}if(o.status==='new'){startRing();if(navigator.vibrate)try{navigator.vibrate([600,200,600,200,600])}catch(e){}}if(tab==='o')to(true);else{const b=document.getElementById('tgb');if(b)b.innerHTML='<div class="card pad" style="border:2px solid #b91c1c">🔔 في تحديث في الطلبات — دوس تاب «الطلبات»</div>'}}).subscribe(st=>{if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){RT=null}})}catch(e){RT=null}}
async function toggleOpen(){const on=RS?.is_open===false;if(!on&&!confirm('تقفل المطعم؟ العملاء مش هيقدروا يطلبوا لحد ما تفتح تاني.'))return;const {error}=await sb.from('restaurants').update({is_open:on}).eq('id',M.restaurant_id);if(error){alert('مشكلة: '+error.message);return}await loadR();show()}
async function loadR(){RS=(await sb.from('restaurants').select('*').eq('id',M.restaurant_id).single()).data}
function show(){edit=null;$('#app').innerHTML=`<div class="row"><b>${esc(RS?.name||'')}</b><button class="sec" onclick="out()">خروج</button></div>${supportLine()}
<div class="card pad row"><b style="color:${RS?.is_open===false?'#b91c1c':'#15803d'}">${RS?.is_open===false?'🔴 مقفول: مش بتستقبل طلبات':'🟢 مفتوح: بتستقبل طلبات'}</b><button class="${RS?.is_open===false?'':'red'}" onclick="toggleOpen()">${RS?.is_open===false?'افتح المطعم':'اقفل المطعم'}</button></div>
<div id="comm"></div>${RS&&RS.active===false?'<div class="card pad warn">⚠ مطعمك مش ظاهر للعملاء دلوقتي. ضيف المنيو من تاب «المنيو»، وبعدين من «بيانات المطعم» فعّل «ظاهر للعملاء».</div>':''}${pushCard()}<div class="tabs">${[['o','الطلبات'],['d','اطلب مندوب'],['m','المنيو'],['f','العروض'],['i','بيانات المطعم']].map(([k,v])=>`<button class="chip ${tab===k?'on':''}" onclick="tab='${k}';show()">${v}</button>`).join('')}</div><div id="t"></div>`;commFill();({o:to,d:td,m:tm,i:ti,f:ofShow})[tab]()}
async function to(quiet){const {data,error}=await sb.from('orders').select('*').order('created_at',{ascending:false}).limit(60);if(error){$('#t').innerHTML=esc(error.message);return}
const all=(data||[]).filter(o=>o.source!=='restaurant');const act=all.filter(o=>['new','accepted','preparing','ready','assigned','on_way'].includes(o.status));const nwIds=act.filter(o=>o.status==='new').map(o=>o.id);const fresh=nwIds.filter(i=>!seenNew.has(i));nwIds.forEach(i=>seenNew.add(i));if(!firstRun&&fresh.length){startRing();setTimeout(()=>{const el=document.getElementById('o'+fresh[0]);if(el)el.scrollIntoView({behavior:'smooth',block:'center'})},300)}firstRun=false;if(!nwIds.length)stopRing();lastNew=nwIds.length;
const card=o=>`<div class="card pad" id="o${o.id}"><div class="row"><b>#${o.id}</b><span class="tag">${ST[o.status]||o.status}</span></div>${typeof etaLine==='function'?etaLine(o):''}<div class="muted">${new Date(o.created_at).toLocaleString('ar-EG-u-nu-latn')}</div>
<div>${esc(o.customer_name)} · <a href="tel:${esc(o.customer_phone)}">${esc(o.customer_phone)}</a></div><div class="muted">📍 ${AREAS[o.area]||''} · ${esc(o.address||'')}</div>${o.scheduled_for?'<div style="color:#b45309"><b>⏰ مجدول: '+new Date(o.scheduled_for).toLocaleString('ar-EG-u-nu-latn')+'</b></div>':''}<div class="muted">${(o.items||[]).map(i=>i.free?esc(i.free):esc(i.name)+' × '+i.qty).join('، ')}</div>${o.notes?`<div class="warn">ملاحظات: ${esc(o.notes)}</div>`:''}${o.rest_stars?`<div>⭐ تقييم العميل: <b>${o.rest_stars}/5</b>${o.rating_comment?' · '+esc(o.rating_comment):''}</div>`:''}<div class="row"><b>${o.total} ج كاش</b><span class="muted">${o.prep_minutes?'التحضير '+o.prep_minutes+' دقيقة':''}</span></div>${o.status==='rejected'&&o.reject_reason?`<div class="muted">السبب: ${esc(o.reject_reason)}</div>`:''}
<div>${o.status==='new'?`<select id="pm${o.id}"><option value="15">15 دقيقة</option><option value="30" selected>30 دقيقة</option><option value="45">45 دقيقة</option><option value="60">60 دقيقة</option></select><button onclick="setS(${o.id},'accepted',false)">✅ قبول — محتاج مندوب من التطبيق</button> <button class="sec" onclick="setS(${o.id},'accepted',true)">🛵 قبول — هوصّل بنفسي</button> <button class="red" onclick="rej(${o.id})">رفض</button>`:''}
${o.status==='accepted'?`<button class="sec" onclick="setS(${o.id},'preparing')">بدأنا التحضير</button> <button onclick="setS(${o.id},'ready')">جاهز للاستلام</button>`:''}${o.status==='preparing'?`<button onclick="setS(${o.id},'ready')">جاهز للاستلام</button>`:''}${o.status==='ready'&&!o.self_delivery?'<span class="muted">مستني مندوب</span>':''}${o.self_delivery?'<div class="tag" style="background:#e0f2fe;color:#075985">🛵 توصيل ذاتي من المطعم</div>':''}${o.self_delivery&&['accepted','preparing','ready'].includes(o.status)?`<button onclick="setS(${o.id},'on_way')">🛵 خرج للتوصيل</button>`:''}${o.self_delivery&&o.status==='on_way'?`<button onclick="setS(${o.id},'delivered')">✅ تم التسليم</button>`:''}</div></div>`;
$('#t').innerHTML=`<div class="muted">بيتحدث لحظيًا 🔴</div><h3>شغالة (${act.length})</h3>${act.map(card).join('')||'<div class="card pad muted">مفيش طلبات شغالة.</div>'}<h3>آخر الطلبات</h3>${all.filter(o=>!act.includes(o)).slice(0,15).map(card).join('')}`}
if(wantOrder&&!wantDone){wantDone=true;setTimeout(()=>{const el=document.getElementById('o'+wantOrder);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.style.border='3px solid #b91c1c';el.style.boxShadow='0 0 0 3px #fecaca'}},400)}
async function td(){const {data,error}=await sb.from('orders').select('*').eq('source','restaurant').order('created_at',{ascending:false}).limit(20);
const list=error?`<div class="warn">${esc(error.message)}</div>`:((data||[]).map(o=>`<div class="card pad"><div class="row"><b>#${o.id}</b><span class="tag">${ST[o.status]||o.status}</span></div><div class="muted">${new Date(o.created_at).toLocaleString('ar-EG-u-nu-latn')}</div><div>${esc(o.customer_name)} · <a href="tel:${esc(o.customer_phone)}">${esc(o.customer_phone)}</a></div><div class="muted">${AREAS[o.area]||''} · ${esc(o.address)}</div>${o.scheduled_for?'<div style="color:#b45309"><b>⏰ مجدول: '+new Date(o.scheduled_for).toLocaleString('ar-EG-u-nu-latn')+'</b></div>':''}<div class="muted">${(o.items||[]).map(i=>i.free?esc(i.free):esc(i.name)+' × '+i.qty).join('، ')}</div><div class="row"><b>${o.total} ج كاش</b><span class="muted">${o.driver_email?'المندوب: '+esc(o.driver_email):''}</span></div>${o.status==='ready'&&!o.driver_email?`<button class="red" onclick="cancelReq(${o.id})">إلغاء الطلب</button>`:''}</div>`).join('')||'<div class="card pad muted">لسه ما طلبتش مندوب.</div>');
if($('#d_list')){$('#d_list').innerHTML=list;return}
$('#t').innerHTML=`<div class="card pad"><h3>اطلب مندوب لعميل عندك</h3><div class="muted">لو عميل طلب منك على التليفون أو في المحل وعايز توصيل: املا البيانات دي، والطلب هيظهر فورا في قايمة الطلبات المتاحة عند المناديب. المندوب يحصّل الفلوس كاش من العميل.</div><label class="muted">اسم العميل</label><input id="d_name"><label class="muted">تليفون العميل</label><input id="d_phone" inputmode="tel" placeholder="01xxxxxxxxx"><label class="muted">المنطقة</label><select id="d_area">${Object.entries(AREAS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><label class="muted">العنوان بالتفصيل</label><input id="d_addr" placeholder="الشارع، رقم العمارة، الدور، علامة مميزة"><label class="muted">تفاصيل الطلب</label><textarea id="d_items" rows="2" placeholder="مثال: 2 فرخة مشوية + رز + سلطة"></textarea><label class="muted">الإجمالي اللي المندوب يحصّله كاش (جنيه)</label><input id="d_total" type="number" inputmode="decimal" min="0"><label class="muted">ملاحظات للمندوب (اختياري)</label><input id="d_notes"><button onclick="reqDriver()">اطلب مندوب</button><div id="d_m" class="warn" style="display:none"></div></div><h3>طلبات المندوب بتاعتك</h3><div id="d_list">${list}</div>`}
async function reqDriver(){const m=$('#d_m');const bad=t=>{m.className='warn';m.style.display='block';m.textContent=t};
const nm=$('#d_name').value.trim(),ph=normPhone($('#d_phone').value),ar=$('#d_area').value,ad=$('#d_addr').value.trim(),it=$('#d_items').value.trim(),tt=Number($('#d_total').value),nt=$('#d_notes').value.trim();
if(!nm)return bad('اكتب اسم العميل.');
if(!ph)return bad('اكتب رقم موبايل العميل صح: 11 رقم ويبدأ بـ 01.');
if(!ad)return bad('اكتب العنوان بالتفصيل.');
if(!it)return bad('اكتب تفاصيل الطلب.');
if(!(tt>0))return bad('اكتب الإجمالي كاش رقم أكبر من صفر.');
const o={customer_name:nm,customer_phone:ph,area:ar,address:ad,items:[{free:it}],total:tt,notes:nt||null,status:'ready',source:'restaurant',restaurant_id:M.restaurant_id,restaurant_name:RS.name};
const {error}=await sb.from('orders').insert(o);
if(error)return bad('مشكلة في الحفظ: '+error.message);
['d_name','d_phone','d_addr','d_items','d_total','d_notes'].forEach(i=>{$('#'+i).value=''});
m.className='muted';m.style.display='block';m.textContent='اتطلب مندوب ✔ الطلب ظاهر دلوقتي للمناديب المتاحين.';td()}
async function cancelReq(id){if(!confirm('إلغاء طلب المندوب ده؟'))return;const {error}=await sb.rpc('rest_set_status',{p_id:id,p_status:'cancelled'});if(error)alert('مشكلة: '+error.message);td()}
async function setS(id,s,self){const p=document.getElementById('pm'+id);const q={p_id:id,p_status:s,p_prep:p?Number(p.value):null};if(self!==undefined)q.p_self=self;const {error}=await sb.rpc('rest_set_status',q);if(error)alert('مشكلة: '+error.message);to()}
async function rej(id){const r=prompt('سبب الرفض؟ (اختياري)');if(r===null)return;const {error}=await sb.rpc('rest_set_status',{p_id:id,p_status:'rejected',p_reason:r||null});if(error)alert('مشكلة: '+error.message);to()}
const MF=()=>[{k:'name',l:'اسم الصنف'},{k:'price',l:'السعر (جنيه) - لو فيه أحجام اكتب أقل سعر',t:'number'},{k:'section',l:'القسم داخل المنيو'},{k:'description',l:'وصف (اختياري)'},{k:'variants',l:'الأحجام (اختياري): صغير=30, كبير=45'},{k:'image_url',l:'صورة الصنف',t:'img'},{k:'available',l:'متاح',t:'check'}];
function formHTML(fields,v){return fields.map(f=>{const val=v[f.k]??'';const id='f_'+f.k;
if(f.t==='img')return `<label class="muted">${f.l}</label><div class="row"><img id="${id}_p" class="thumb" src="${esc(val)}" style="${val?'':'display:none'}"><input type="file" accept="image/*" onchange="upImg(this,'${id}')"></div><input id="${id}" type="hidden" value="${esc(val)}"><div id="${id}_s" class="muted"></div>`;
if(f.t==='check')return `<label><input type="checkbox" id="${id}" style="width:auto" ${val?'checked':''}> ${f.l}</label>`;
return `<label class="muted">${f.l}</label><input id="${id}" type="${f.t||'text'}" value="${esc(val)}">`}).join('')}
function formVals(fields){const o={};fields.forEach(f=>{const e=$('#f_'+f.k);o[f.k]=f.t==='check'?e.checked:e.value.trim()});return o}
async function upImg(inp,id){const f=inp.files[0];if(!f)return;const s=$('#'+id+'_s');s.textContent='جاري الرفع...';const ext=(f.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');const path=Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.'+ext;
const {error}=await sb.storage.from('images').upload(path,f,{contentType:f.type});if(error){s.textContent='فشل الرفع: '+error.message;return}const u=sb.storage.from('images').getPublicUrl(path).data.publicUrl;$('#'+id).value=u;const p=$('#'+id+'_p');p.src=u;p.style.display='';s.textContent='اترفعت ✔'}
async function tm(){MI=(await sb.from('menu_items').select('*').eq('restaurant_id',M.restaurant_id).order('section').order('name')).data||[];
if(edit!==null){const v={...edit,variants:(edit.variants||[]).map(x=>x.n+'='+x.p).join(', ')};$('#t').innerHTML=`<div class="card pad"><h3>${edit.id?'تعديل صنف':'صنف جديد'}</h3>${formHTML(MF(),v)}<button onclick="saveM()">حفظ</button> <button class="sec" onclick="edit=null;tm()">إلغاء</button></div>`;return}
$('#t').innerHTML=`<button onclick="edit={available:true};tm()">+ إضافة صنف</button>${MI.map(i=>`<div class="card pad row"><div><b>${esc(i.name)}</b> ${i.is_sample?'<span class="tag">عينة</span>':''}<div class="muted">${esc(i.section||'')} · ${i.price} ج${Array.isArray(i.variants)&&i.variants.length?' · '+i.variants.length+' أحجام':''}${i.available?'':' · مخفي'}</div></div><div><button class="sec" onclick="edit=MI.find(x=>x.id==='${i.id}');tm()">تعديل</button> <button class="sec" onclick="updM('${i.id}',{available:${!i.available}})">${i.available?'خلص ❌':'رجّع ✅'}</button> <button class="red" onclick="delM('${i.id}')">حذف</button></div></div>`).join('')||'<div class="card pad muted">المنيو فاضي. ضيف أول صنف.</div>'}`}
async function saveM(){const v=formVals(MF());if(!v.name){alert('اكتب اسم الصنف');return}
const vs=v.variants?v.variants.split(/[,،]/).map(x=>x.trim()).filter(Boolean).map(x=>{const [n,p]=x.split('=');return {n:(n||'').trim(),p:Number(p)}}):[];if(vs.some(x=>!x.n||!(x.p>=0))){alert('اكتب الأحجام بالشكل: صغير=30, كبير=45');return}
const price=vs.length?Math.min(...vs.map(x=>x.p)):Number(v.price);if(!(price>=0)||(v.price===''&&!vs.length)){alert('اكتب السعر');return}
const o={name:v.name,price,section:v.section||null,description:v.description||null,variants:vs.length?vs:null,image_url:v.image_url||null,available:v.available,is_sample:false,restaurant_id:M.restaurant_id};
const {error}=edit.id?await sb.from('menu_items').update(o).eq('id',edit.id):await sb.from('menu_items').insert(o);if(error){alert(error.message);return}edit=null;tm()}
async function updM(id,o){const {error}=await sb.from('menu_items').update(o).eq('id',id);if(error)alert(error.message);tm()}
async function delM(id){if(!confirm('حذف الصنف؟'))return;await sb.from('menu_items').delete().eq('id',id);tm()}
const IF=()=>[{k:'delivery_time',l:'وقت التوصيل (مثلا 30-45 دقيقة)'},{k:'prep_min',l:'وقت التحضير (دقيقة) — منه بنحسب وقت الوصول للعميل',t:'number'},{k:'delivery_fee',l:'سعر التوصيل (جنيه)',t:'number'},{k:'min_order',l:'أقل طلب (جنيه)',t:'number'},{k:'hours',l:'مواعيد العمل (مثلا 11 ص - 12 م)'},{k:'logo_url',l:'اللوجو',t:'img'},{k:'cover_url',l:'صورة الغلاف',t:'img'},{k:'active',l:'ظاهر للعملاء (شيل العلامة لو المطعم مقفول)',t:'check'}];
function ti(){$('#t').innerHTML=`<div class="card pad"><h3>بيانات المطعم</h3>${formHTML(IF(),RS)}<button onclick="saveI()">حفظ</button></div>`+locCard();locMap()}
function locCard(){return `<div class="card pad"><h3>📍 موقع المطعم</h3><div class="muted">وانت واقف جوه المطعم دوس «استخدم موقعي الحالي» وبعدها «حفظ الموقع» — كده العملاء يشوفوا المسافة الصح في «الأقرب ليك».</div><button class="sec" type="button" onclick="locMe()">📍 استخدم موقعي الحالي</button> <button type="button" onclick="saveLoc()">حفظ الموقع</button><div id="lms" class="muted">${RS&&RS.lat!=null?'الموقع الحالي: '+Number(RS.lat).toFixed(5)+' , '+Number(RS.lng).toFixed(5):'لسه مفيش موقع متسجل'}</div></div>`}
let LM=null,LMK=null,LLA=null,LLN=null;
function locMap(){LLA=RS&&RS.lat!=null?+RS.lat:null;LLN=RS&&RS.lng!=null?+RS.lng:null;if(!window.L||!$('#lm'))return;LM=L.map('lm').setView([LLA!=null?LLA:30.13,LLN!=null?LLN:31.33],LLA!=null?16:12);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(LM);if(LLA!=null){LMK=L.marker([LLA,LLN],{draggable:true}).addTo(LM);LMK.on('dragend',()=>{const p=LMK.getLatLng();LLA=p.lat;LLN=p.lng;document.getElementById('lms').textContent='✔ الموقع اتغير، دوس حفظ'})}LM.on('click',e=>setLoc(e.latlng.lat,e.latlng.lng))}
function setLoc(a,b){LLA=a;LLN=b;const _s=document.getElementById('lms');if(_s)_s.textContent='✔ الموقع اتحدد: '+a.toFixed(5)+' , '+b.toFixed(5)+' — دوس حفظ الموقع';if(!LM)return;if(LMK)LMK.setLatLng([a,b]);else{LMK=L.marker([a,b],{draggable:true}).addTo(LM);LMK.on('dragend',()=>{const p=LMK.getLatLng();LLA=p.lat;LLN=p.lng})}LM.setView([a,b],16);const s=document.getElementById('lms');if(s)s.textContent='✔ الموقع اتحدد، دوس حفظ'}
function locMe(){if(!navigator.geolocation){alert('المتصفح مش بيدعم تحديد الموقع');return}navigator.geolocation.getCurrentPosition(p=>setLoc(p.coords.latitude,p.coords.longitude),()=>alert('ما قدرناش نحدد موقعك. جرّب تاني وانت واقف جوه المطعم.'),{enableHighAccuracy:true,timeout:15000})}
async function saveLoc(){if(LLA==null||LLN==null){alert('دوس «استخدم موقعي الحالي» الأول');return}const {error}=await sb.rpc('rest_set_loc',{p_rest:M.restaurant_id,p_lat:LLA,p_lng:LLN});if(error){alert('مش قادرين نحفظ الموقع: '+error.message);return}await loadR();const s=document.getElementById('lms');if(s)s.textContent='✔ الموقع اتحفظ: '+LLA.toFixed(5)+' , '+LLN.toFixed(5);alert('تم حفظ موقع المطعم ✅')}
async function saveI(){const v=formVals(IF());const o={prep_min:v.prep_min===''||v.prep_min==null?null:Number(v.prep_min),delivery_time:v.delivery_time||null,delivery_fee:v.delivery_fee===''?null:Number(v.delivery_fee),min_order:v.min_order===''?null:Number(v.min_order),hours:v.hours||null,logo_url:v.logo_url||null,cover_url:v.cover_url||null,active:v.active};
const {error}=await sb.from('restaurants').update(o).eq('id',M.restaurant_id);if(error){alert(error.message);return}await loadR();alert('اتحفظ ✔')}

/* ---------- notifications (web push, scoped to this restaurant) ---------- */
const VAPID='BMS7c4IrUpauquAJ5uplqpc7mK_kZOJk8OUebtkJHgODEE3gC3E3B8gYe1mHG-AYX7IkifjqyCZHDbKzw3A-8_A';
const iOSNoStandalone=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true);
function b64ToU8(s){const p='='.repeat((4-s.length%4)%4);const b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));const o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o}
function ac(){AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}
function siren(){try{const a=ac(),t0=a.currentTime;for(let i=0;i<3;i++){const t=t0+i*.34;[1250,1800].forEach(f=>{const o=a.createOscillator(),g=a.createGain();o.type='square';o.connect(g);g.connect(a.destination);o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.start(t);o.stop(t+.32)})}}catch(e){}try{navigator.vibrate&&navigator.vibrate([600,200,600,200,600])}catch(e){}}
function startRing(){stopRing();siren();ringT=setInterval(siren,2000)}
function stopRing(){if(ringT){clearInterval(ringT);ringT=null}}
document.addEventListener('click',()=>{try{ac()}catch(e){}stopRing()});
async function swReady(){if(swReg)return swReg;if(!('serviceWorker' in navigator))return null;try{swReg=await navigator.serviceWorker.register('sw.js?v=2');return swReg}catch(e){return null}}
async function saveSub(sub){if(!sub||!M)return;const j=sub.toJSON();try{await sb.rpc('push_save',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_app:'food',p_ua:(navigator.userAgent||'').slice(0,180),p_rest:M.restaurant_id})}catch(e){}}
async function pushInit(){if(!M||!M.restaurant_id)return;const reg=await swReady();if(!reg)return;try{pushOn=!!(await reg.pushManager.getSubscription())}catch(e){pushOn=false}if(pushOn){let s2=null;try{s2=await reg.pushManager.getSubscription()}catch(e){}saveSub(s2)}/* 2026-12-21: مفيش مودال بيغطي الشاشة — كارت التنبيه جوه الصفحة فوق التابات كفاية، والمودال كان بيمنع الضغط على التابات على الكمبيوتر */}
function pushCard(){
if(!('Notification' in window))return '<div class="card pad" style="border:2px solid #b45309;background:#fffbeb"><b>⚠️ المتصفح ده مش بيدعم الإشعارات</b><div class="muted">افتح اللوحة من كروم على الأندرويد عشان يوصلك تنبيه والتطبيق مقفول.</div></div>';
if(iOSNoStandalone())return '<div class="card pad" style="border:2px solid #b45309;background:#fffbeb"><b>📲 على الآيفون: ضيف الصفحة للشاشة الرئيسية</b><div class="muted">من سفاري دوس زرار المشاركة ⬆️ → «إضافة إلى الشاشة الرئيسية» → افتح الأيقونة → فعّل الإشعارات. من غير الخطوة دي مش هيوصلك تنبيه والتطبيق مقفول.</div></div>';
if(pushOn)return '<div class="card pad"><div class="row"><span>🔔 إشعارات الطلبات: <b style="color:#15803d">مفعّلة</b></span></div><div class="muted">بيوصلك تنبيه على طلبات مطعمك انت بس، حتى لو التطبيق مقفول.</div><div class="row"><button class="sec" onclick="testPush()">جرّب التنبيه</button></div></div>';
const st=(window.Notification||{}).permission||'default';
return '<div class="card pad" style="border:2px solid #b91c1c;background:#fef2f2"><b style="color:#b91c1c">🔔 فعّل الإشعارات عشان يوصلك الأوردر والتطبيق مقفول</b><div class="muted">'+(st==='denied'?'الإشعارات مرفوضة من إعدادات المتصفح. افتح إعدادات كروم → الإشعارات → اسمح للموقع، وبعدين ارجع هنا.':'دوس الزرار واختار «سماح». التنبيه بييجي على طلبات مطعمك انت بس.')+'</div><button onclick="enablePush()" style="background:#b91c1c">🔔 تشغيل الإشعارات</button></div>'}
function askPushOnce(){if(document.getElementById('pmodal'))return;const d=document.createElement('div');d.id='pmodal';d.style.cssText='position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:18px';
d.innerHTML='<div class="card pad" style="width:100%;max-width:420px;background:#fff;text-align:center"><div style="font-size:40px">🔔</div><h2 style="margin:6px 0">فعّل إشعارات الطلبات</h2><div class="muted">عشان يوصلك تنبيه بصوت عالي أول ما ييجي أوردر لمطعمك — حتى والتطبيق مقفول. دوس الزرار واختار «سماح».</div><button style="width:100%;font-size:19px;padding:14px;background:#b91c1c;margin-top:10px" onclick="enablePush()">🔔 تشغيل الإشعارات</button><button class="sec" style="width:100%;margin-top:8px" onclick="laterPush()">مش دلوقتي</button></div>';
document.body.appendChild(d)}
function laterPush(){localStorage.setItem('rest_ask','1');const e=document.getElementById('pmodal');if(e)e.remove()}
async function enablePush(){localStorage.setItem('rest_ask','1');
try{ac();siren()}catch(e){}
let msg='';
if(!('Notification' in window)){msg='المتصفح ده مش بيدعم الإشعارات. افتح اللوحة من كروم.'}
else{let p=Notification.permission;if(p!=='granted'){try{p=await Notification.requestPermission()}catch(e){}}
if(p!=='granted'){msg='الإشعارات مرفوضة. افتح إعدادات المتصفح → الإشعارات → اسمح للموقع، وبعدين اضغط الزرار تاني.'}
else{const reg=await swReady();if(!reg)msg='مشكلة في تسجيل الصفحة، حدّث الصفحة وجرّب تاني.';else{try{let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(VAPID)});await saveSub(sub);pushOn=true}catch(e){msg='مش قادر أفعّل الإشعارات: '+(e.message||e)}}}}
const e=document.getElementById('pmodal');if(e)e.remove();show();
if(msg)alert(msg);else setTimeout(()=>{try{if(confirm('الإشعارات اتفعّلت ✅ تحب نبعتلك تنبيه تجريبي دلوقتي؟'))testPush()}catch(x){}},500)}
async function testPush(){try{await sb.rpc('push_test',{p_rest:M.restaurant_id});alert('بعتنالك تنبيه تجريبي على الموبايل ده. صغّر المتصفح أو اقفل الشاشة وشوف لو وصلك.')}catch(e){alert('مشكلة: '+(e.message||e))}}

init();

function regUI(s){const em=dispEmail(s.user.email);const ph=/^01\d{9}$/.test(em)?em:'';$('#app').innerHTML=`<div class="card pad"><h3>سجّل مطعمك</h3><div class="muted">اكتب بيانات مطعمك وهتدخل لوحتك على طول. مطعمك مش هيظهر للعملاء لحد ما تضيف المنيو وتفعّل «ظاهر للعملاء».</div>
<input id="rn" placeholder="اسم المطعم أو الماركت" maxlength="60"><select id="rs"><option value="food">مطعم</option><option value="market">ماركت</option></select><select id="ra"><option value="">اختار المنطقة</option><option value="ein">عين شمس</option><option value="marg">المرج</option><option value="nakhl">عزبة النخل</option><option value="khosous">الخصوص</option></select><input id="rp" inputmode="tel" placeholder="رقم موبايل المطعم (11 رقم)" value="${ph}">
<button onclick="doReg()">تسجيل المطعم</button> <button class="sec" onclick="out()">خروج</button><div id="m" class="warn" style="display:none"></div></div>`}
async function doReg(){const n=$('#rn').value.trim(),a=$('#ra').value,p=normPhone($('#rp').value);if(n.length<2){msg('اكتب اسم المطعم.');return}if(!a){msg('اختار المنطقة.');return}if(!p){msg('اكتب رقم موبايل مصري صح: 11 رقم ويبدأ بـ 01.');return}
const {error}=await sb.rpc('register_restaurant',{p_name:n,p_section:$('#rs').value,p_area:a,p_phone:p});if(error){msg(/not allowed/i.test(error.message)?'مش مسموح. اطلع وادخل تاني.':error.message);return}init()}

async function commFill(){const b=document.getElementById('comm');if(!b)return;const {data,error}=await sb.rpc('my_statement');if(error||!data){b.innerHTML='';return}
const n=x=>Number(x||0).toFixed(2).replace(/\.00$/,'');const d=x=>x?new Date(x).toLocaleDateString('ar-EG-u-nu-latn'):'';
const rows=(data.orders||[]).map(o=>'<tr><td>#'+o.id+'</td><td>'+d(o.at)+'</td><td>'+n(o.base)+'</td><td><b>'+n(o.cut)+'</b></td></tr>').join('');
let h='<b>💰 مستحقات الإدارة عليك: '+n(data.outstanding)+' ج</b><div class="muted">نسبة '+n(data.pct)+'% من سعر المطعم على كل أوردر اتسلم. الفترة من '+d(data.from)+' لحد '+d(data.to)+'.</div>';
h+='<table style="width:100%;font-size:13px;margin-top:8px"><thead><tr><th align="right">أوردر</th><th>التاريخ</th><th>سعر المطعم</th><th>المستحق</th></tr></thead><tbody>'+(rows||'<tr><td colspan="4" class="muted">مفيش أوردرات في الفترة</td></tr>')+'</tbody></table>';
h+='<div class="row" style="margin-top:6px"><span>إجمالي مبيعاتك</span><b>'+n(data.base_total)+' ج</b></div><div class="row"><span>إجمالي نصيبك</span><b>'+n(data.rest_total)+' ج</b></div><div class="row"><span>اتحصّل</span><b>'+n(data.collected_total)+' ج</b></div><div class="row"><span><b>الباقي عليك</b></span><b>'+n(data.outstanding)+' ج</b></div>';
b.innerHTML='<div class="card pad"'+(Number(data.outstanding)>0?' style="border:2px solid #b91c1c"':'')+'>'+h+'</div>'}

// ---------- عروض المطعم ----------
let OFS=[],OFE=null,ONEED=false,OFMI=[];
function ofStat(o){if(o.approved===false)return o.active?'مستني موافقة الإدارة':'مرفوض';return o.active?'شغال':'موقوف'}
async function ofShow(){
  OFMI=(await sb.from('menu_items').select('id,name,price,available').eq('restaurant_id',M.restaurant_id).order('name')).data||[];
  const r=await sb.rpc('rest_offers_list');OFS=(r&&r.data)||[];
  const na=await sb.rpc('offer_need_approval');ONEED=!!(na&&na.data);
  if(OFE!==null){ofForm();return}
  $('#t').innerHTML=`<button onclick="OFE={active:true};ofShow()">+ إضافة عرض</button>
  <div class="card pad muted">العرض بيظهر في بانر العملاء. لما العميل يدوس عليه بيلاقي الصنف في سلته على طول ويكمّل الطلب. ${ONEED?'عرضك بيظهر بعد موافقة الإدارة.':'عرضك بيظهر على طول، والإدارة تقدر توقفه في أي وقت.'}</div>
  ${OFS.map(o=>`<div class="card pad"><div class="row"><b>${esc(o.title)}</b><span class="muted">${ofStat(o)}</span></div><div class="muted">${esc(o.subtitle||'')}</div><div class="muted">${o.price!=null?o.price+' ج':'السعر من المنيو'}${o.starts_at?' · من '+o.starts_at:''}${o.ends_at?' لحد '+o.ends_at:''}</div><div class="row"><button class="sec" onclick='OFE=OFS.find(x=>String(x.id)==="${o.id}");ofShow()'>تعديل</button>${o.active?`<button class="red" onclick="ofStop('${o.id}')">إيقاف</button>`:''}</div></div>`).join('')||'<div class="card pad muted">مفيش عروض لسه.</div>'}`}
function ofForm(){
  const o=OFE||{};const cur=o.item_id||'';
  $('#t').innerHTML=`<div class="card pad"><h3>${o.id?'تعديل عرض':'عرض جديد'}</h3>
  <label class="muted">عنوان العرض</label><input id="of_t" value="${esc(o.title||'')}">
  <label class="muted">وصف قصير</label><input id="of_s" value="${esc(o.subtitle||'')}">
  <label class="muted">الصنف اللي العرض بيبيعه</label><select id="of_i"><option value="">اختار صنف من منيوك</option>${OFMI.map(i=>`<option value="${i.id}" ${i.id===cur?'selected':''}>${esc(i.name)} — ${i.price} ج${i.available?'':' (مخفي)'}</option>`).join('')}</select>
  <label class="muted">سعر العرض (مايقلش عن سعر الصنف)</label><input id="of_p" type="number" value="${o.price??''}">
  <label class="muted">يبدأ من (اختياري)</label><input id="of_sd" type="date" value="${o.starts_at||''}">
  <label class="muted">لحد (اختياري)</label><input id="of_ed" type="date" value="${o.ends_at||''}">
  <label><input id="of_a" type="checkbox" style="width:auto" ${o.active!==false?'checked':''}> شغال</label>
  <button onclick="ofSave()">حفظ</button> <button class="sec" onclick="OFE=null;ofShow()">إلغاء</button></div>`}
async function ofSave(){
  const v=id=>(($('#'+id)||{}).value||'');
  const title=v('of_t').trim();if(!title){alert('اكتب عنوان العرض');return}
  const item=v('of_i');if(!item){alert('اختار الصنف اللي العرض بيبيعه');return}
  const it=OFMI.find(x=>x.id===item);if(!it){alert('الصنف مش موجود في منيوك');return}
  const pr=Number(v('of_p')||0);
  if(!pr){alert('اكتب سعر العرض');return}
  if(pr<Number(it.price)){alert('سعر العرض مايقلش عن سعر الصنف في المنيو ('+it.price+' ج)');return}
  const act=!!(($('#of_a')||{}).checked);
  const r=await sb.rpc('rest_offer_save',{p_id:OFE&&OFE.id?OFE.id:null,p_title:title,p_sub:v('of_s').trim()||null,p_price:pr,p_item:item,p_start:v('of_sd')||null,p_end:v('of_ed')||null,p_active:act});
  if(r.error){alert('مش قادرين نحفظ العرض: '+r.error.message);return}
  OFE=null;ofShow()}
async function ofStop(id){if(!confirm('توقف العرض ده؟'))return;const r=await sb.rpc('rest_offer_stop',{p_id:id});if(r.error){alert(r.error.message);return}ofShow()}
