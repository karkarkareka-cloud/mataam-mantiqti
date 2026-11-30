let S=null,M=null,tab='a',timer=null,lastN=-1;
async function init(){clearInterval(timer);const {s,m}=await myMember();if(!s)return loginUI('دخول المندوب');
if(await mustChange())return;
if(!m||m.role!=='driver'){S=s;return applyFlow()}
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
<select id="dv"><option value="موتوسيكل">موتوسيكل</option><option value="عجلة">عجلة</option><option value="تروسيكل">تروسيكل</option><option value="مشي">مشي</option></select>
<label class="muted">📄 صورة البطاقة (الوش)</label><input id="d1" type="file" accept="image/*"><label class="muted">📄 صورة البطاقة (الضهر)</label><input id="d2" type="file" accept="image/*"><label class="muted">🤳 سيلفي واضح لوشك</label><input id="d3" type="file" accept="image/*" capture="user">
<label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="dc" style="width:auto;margin-top:4px"><span>أوافق إن صور بطاقتي والسيلفي وبياناتي <b>تتخزن عند الإدارة لأسباب أمنية</b> (عشان نقدر نوصلّك لو حصلت مشكلة أو سرقة)، وتفضل محفوظة ومحدش يشوفها غير الإدارة.</span></label>
<button id="ds" onclick="applySend()">إرسال الطلب</button><div id="m" class="warn" style="display:none"></div></div>`}
function shrink(f){return new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,1400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('img')),'image/jpeg',0.82)};i.onerror=()=>no(new Error('img'));i.src=u})}
async function applySend(){const g=i=>$('#'+i).value.trim();const name=g('dn');let ph=normPhone(g('dp'));const nid=g('di').replace(/\D/g,'');const fs=['d1','d2','d3'].map(i=>$('#'+i).files[0]);
if(!name){msg('اكتب اسمك بالكامل.');return}if(!ph){msg('رقم الموبايل مش صحيح.');return}if(nid.length!==14){msg('الرقم القومي لازم 14 رقم.');return}if(!g('da')){msg('اختار المنطقة.');return}if(fs.some(f=>!f)){msg('ارفع صورة البطاقة وش وضهر والسيلفي.');return}if(!$('#dc').checked){msg('لازم توافق على تخزين الصور لأسباب أمنية عشان تكمّل.');return}
const b=$('#ds');b.disabled=true;b.textContent='جاري الرفع...';const uid=S.user.id,t=Date.now(),paths=[];
try{const names=['front','back','selfie'];for(let i=0;i<3;i++){const blob=await shrink(fs[i]);const p=uid+'/'+t+'_'+names[i]+'.jpg';const {error}=await sb.storage.from('driver-ids').upload(p,blob,{contentType:'image/jpeg'});if(error)throw error;paths.push(p)}
const {error}=await sb.from('driver_applications').insert({name,phone:ph,national_id:nid,area:g('da'),vehicle:g('dv'),id_front:paths[0],id_back:paths[1],selfie:paths[2],consent:true});if(error)throw error}
catch(e){b.disabled=false;b.textContent='إرسال الطلب';msg('مشكلة في الإرسال: '+(e.message||e)+' (لو الصور كبيرة جرّب صور أصغر)');return}
init()}
