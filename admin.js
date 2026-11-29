const sb=supabase.createClient(CFG.url,CFG.key);const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let me=null,role=null,tab='r',R=[],selR='',edit=null;
async function init(){const {data:{session}}=await sb.auth.getSession();if(!session)return login();me=session.user.email;
const {data}=await sb.from('staff').select('*');const mine=(data||[]).find(s=>s.email.toLowerCase()===me.toLowerCase());
if(!mine){$('#app').innerHTML=`<div class="card pad">الإيميل ${esc(me)} مش مضاف كمشرف. اطلب من المالك يضيفه.</div><button onclick="out()">خروج</button>`;return}
role=mine.role;await load();show()}
function login(){$('#app').innerHTML=`<div class="card pad"><h3>دخول المشرفين</h3><input id="e" type="email" placeholder="الإيميل"><input id="p" type="password" placeholder="كلمة السر (6 حروف على الأقل)">
<button onclick="doLogin()">دخول</button> <button class="sec" onclick="doSignup()">إنشاء حساب جديد</button><div class="muted">الحساب الجديد لازم تأكيد من الإيميل، وبعدها لازم المالك يضيفك كمشرف.</div><div id="m" class="warn" style="display:none"></div></div>`}
const msg=t=>{const m=$('#m');m.style.display='block';m.textContent=t};
function chk(){const e=$('#e').value.trim(),p=$('#p').value;if(!e||!p){msg('اكتب الإيميل وكلمة السر الأول.');return null}if(!/^\S+@\S+\.\S+$/.test(e)){msg('الإيميل مش مكتوب صح.');return null}if(p.length<6){msg('كلمة السر لازم تكون 6 حروف أو أكتر.');return null}return {email:e,password:p}}
async function doLogin(){const c=chk();if(!c)return;const {error}=await sb.auth.signInWithPassword(c);if(error)msg(/Invalid login/i.test(error.message)?'الإيميل أو كلمة السر غلط، أو لسه ما أكدتش الإيميل.':/not confirmed/i.test(error.message)?'لازم تأكد الإيميل الأول من الرسالة اللي وصلتلك.':'مشكلة في الدخول: '+error.message);else init()}
async function doSignup(){const c=chk();if(!c)return;const {error}=await sb.auth.signUp({...c,options:{emailRedirectTo:location.href}});msg(error?error.message:'اتبعت إيميل تأكيد. اضغط اللينك اللي فيه وبعدها ادخل.')}
async function out(){await sb.auth.signOut();login()}
async function load(){R=(await sb.from('restaurants').select('*').order('name')).data||[]}
function show(){edit=null;const isA=role!=='moderator';$('#app').innerHTML=`<div class="row"><span class="muted">${esc(me)} (${role})</span><button class="sec" onclick="out()">خروج</button></div>
<div class="tabs">${[['r','المطاعم'],['m','المنيو'],['f','العروض'],['o','الطلبات'],...(isA?[['s','المشرفين']]:[])].map(([k,v])=>`<button class="chip ${tab===k?'on':''}" onclick="tab='${k}';show()">${v}</button>`).join('')}</div><div id="t"></div>`;({r:tr,m:tm,f:tf,o:to,s:ts})[tab]()}
// generic form
function formHTML(fields,v){return fields.map(f=>{const val=v[f.k]??'';const id='f_'+f.k;
if(f.t==='select')return `<label class="muted">${f.l}</label><select id="${id}">${f.o.map(([a,b])=>`<option value="${esc(a)}" ${String(a)===String(val)?'selected':''}>${esc(b)}</option>`).join('')}</select>`;
if(f.t==='img')return `<label class="muted">${f.l}</label><div class="row"><img id="${id}_p" class="thumb" src="${esc(val)}" style="${val?'':'display:none'}"><input type="file" accept="image/*" onchange="upImg(this,'${id}')"></div><input id="${id}" type="hidden" value="${esc(val)}"><div id="${id}_s" class="muted"></div>`;
if(f.t==='check')return `<label><input type="checkbox" id="${id}" style="width:auto" ${val?'checked':''}> ${f.l}</label>`;
return `<label class="muted">${f.l}</label><input id="${id}" type="${f.t||'text'}" value="${esc(val)}" placeholder="${esc(f.p||'')}">`}).join('')}
function formVals(fields){const o={};fields.forEach(f=>{const e=$('#f_'+f.k);o[f.k]=f.t==='check'?e.checked:e.value.trim()});return o}
async function upImg(inp,id){const f=inp.files[0];if(!f)return;const s=$('#'+id+'_s');s.textContent='جاري الرفع...';const ext=(f.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');const path=Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.'+ext;
const {error}=await sb.storage.from('images').upload(path,f,{contentType:f.type});if(error){s.textContent='فشل الرفع: '+error.message;return}const u=sb.storage.from('images').getPublicUrl(path).data.publicUrl;$('#'+id).value=u;const p=$('#'+id+'_p');p.src=u;p.style.display='';s.textContent='اترفعت ✔'}
// restaurants
const RF=()=>[{k:'name',l:'اسم المطعم'},{k:'area',l:'المنطقة',t:'select',o:Object.entries(AREAS)},{k:'kind',l:'الأقسام (مفصولة بفاصلة)',p:'كشري، مشويات'},{k:'phones',l:'التليفونات (مفصولة بفاصلة)'},{k:'delivery_time',l:'وقت التوصيل',p:'30-45 دقيقة'},{k:'delivery_fee',l:'سعر التوصيل (جنيه)',t:'number'},{k:'min_order',l:'أقل طلب (جنيه)',t:'number'},{k:'hours',l:'مواعيد العمل',p:'11 ص - 12 م'},{k:'logo_url',l:'اللوجو',t:'img'},{k:'cover_url',l:'صورة الغلاف',t:'img'}];
function tr(){if(edit!==null)return rForm();$('#t').innerHTML=`<button onclick="edit={};tr()">+ إضافة مطعم</button>
${R.map(r=>`<div class="card pad row"><div><b>${esc(r.name)}</b> <span class="muted">${AREAS[r.area]||''}</span><div class="muted">${(r.phones||[]).join(' ، ')}</div>${r.is_verified?'<span class="tag">متأكد منه</span>':''}${r.active?'':' <span class="tag">مخفي</span>'}</div>
<div><button class="sec" onclick="upd('${r.id}',{active:${!r.active}})">${r.active?'إخفاء':'إظهار'}</button> <button class="sec" onclick="upd('${r.id}',{is_verified:${!r.is_verified}})">توثيق</button> <button class="sec" onclick="edit=R.find(x=>x.id==='${r.id}');tr()">تعديل</button> <button class="red" onclick="delR('${r.id}')">حذف</button></div></div>`).join('')}`}
function rForm(){const v={...edit,phones:(edit.phones||[]).join(', ')};$('#t').innerHTML=`<div class="card pad"><h3>${edit.id?'تعديل مطعم':'مطعم جديد'}</h3>${formHTML(RF(),v)}<button onclick="saveR()">حفظ</button> <button class="sec" onclick="edit=null;tr()">إلغاء</button></div>`}
async function saveR(){const v=formVals(RF());if(!v.name){alert('اكتب اسم المطعم');return}const o={...v,phones:v.phones.split(/[,،]/).map(x=>x.trim()).filter(Boolean),delivery_fee:v.delivery_fee===''?null:Number(v.delivery_fee),min_order:v.min_order===''?null:Number(v.min_order),logo_url:v.logo_url||null,cover_url:v.cover_url||null};
const {error}=edit.id?await sb.from('restaurants').update(o).eq('id',edit.id):await sb.from('restaurants').insert({...o,is_verified:true});if(error){alert(error.message);return}await load();edit=null;tr()}
async function upd(id,o){const {error}=await sb.from('restaurants').update(o).eq('id',id);if(error)alert(error.message);await load();tr()}
async function delR(id){if(!confirm('تحذف المطعم وكل المنيو بتاعه؟'))return;const {error}=await sb.from('restaurants').delete().eq('id',id);if(error)alert(error.message);await load();tr()}
// menu
const MF=()=>[{k:'name',l:'اسم الصنف'},{k:'price',l:'السعر (جنيه) - لو فيه أحجام اكتب أقل سعر',t:'number'},{k:'section',l:'القسم داخل المنيو',p:'ساندوتشات / مشروبات'},{k:'description',l:'وصف (اختياري)'},{k:'variants',l:'الأحجام (اختياري): صغير=30, كبير=45',p:'صغير=30, كبير=45'},{k:'image_url',l:'صورة الصنف',t:'img'},{k:'available',l:'متاح',t:'check'}];
let MI=[];
async function tm(){$('#t').innerHTML=`<select id="sr" onchange="selR=this.value;edit=null;tm()"><option value="">اختار المطعم</option>${R.map(r=>`<option value="${r.id}" ${r.id===selR?'selected':''}>${esc(r.name)}</option>`).join('')}</select><div id="mi"></div>`;if(!selR)return;
MI=(await sb.from('menu_items').select('*').eq('restaurant_id',selR).order('section').order('name')).data||[];if(edit!==null)return mForm();
$('#mi').innerHTML=`<button onclick="edit={available:true};tm()">+ إضافة صنف</button>${MI.map(i=>`<div class="card pad row"><div><b>${esc(i.name)}</b> ${i.is_sample?'<span class="tag">عينة</span>':''}<div class="muted">${esc(i.section||'')} · ${i.price} ج${Array.isArray(i.variants)&&i.variants.length?' · '+i.variants.length+' أحجام':''}</div></div>
<div><button class="sec" onclick="edit=MI.find(x=>x.id==='${i.id}');tm()">تعديل</button> <button class="sec" onclick="updM('${i.id}',{available:${!i.available}})">${i.available?'إخفاء':'إظهار'}</button> <button class="red" onclick="delM('${i.id}')">حذف</button></div></div>`).join('')}`}
function mForm(){const v={...edit,variants:(edit.variants||[]).map(x=>x.n+'='+x.p).join(', ')};$('#mi').innerHTML=`<div class="card pad"><h3>${edit.id?'تعديل صنف':'صنف جديد'}</h3>${formHTML(MF(),v)}<button onclick="saveM()">حفظ</button> <button class="sec" onclick="edit=null;tm()">إلغاء</button></div>`}
async function saveM(){const v=formVals(MF());if(!v.name){alert('اكتب اسم الصنف');return}
const vs=v.variants?v.variants.split(/[,،]/).map(x=>x.trim()).filter(Boolean).map(x=>{const [n,p]=x.split('=');return {n:(n||'').trim(),p:Number(p)}}):[];if(vs.some(x=>!x.n||!(x.p>=0))){alert('اكتب الأحجام بالشكل: صغير=30, كبير=45');return}
const price=vs.length?Math.min(...vs.map(x=>x.p)):Number(v.price);if(!(price>=0)||(v.price===''&&!vs.length)){alert('اكتب السعر');return}
const o={name:v.name,price,section:v.section||null,description:v.description||null,variants:vs.length?vs:null,image_url:v.image_url||null,available:v.available,is_sample:false,restaurant_id:selR};
const {error}=edit.id?await sb.from('menu_items').update(o).eq('id',edit.id):await sb.from('menu_items').insert(o);if(error){alert(error.message);return}edit=null;tm()}
async function updM(id,o){const {error}=await sb.from('menu_items').update(o).eq('id',id);if(error)alert(error.message);tm()}
async function delM(id){if(!confirm('حذف الصنف؟'))return;await sb.from('menu_items').delete().eq('id',id);tm()}
// offers
let OF=[];
const FF=()=>[{k:'title',l:'عنوان العرض'},{k:'subtitle',l:'تفاصيل'},{k:'restaurant_id',l:'يفتح مطعم (اختياري)',t:'select',o:[['','بدون'],...R.map(r=>[r.id,r.name])]},{k:'active',l:'ظاهر',t:'check'}];
async function tf(){OF=(await sb.from('offers').select('*').order('created_at',{ascending:false})).data||[];if(edit!==null){$('#t').innerHTML=`<div class="card pad"><h3>${edit.id?'تعديل عرض':'عرض جديد'}</h3>${formHTML(FF(),edit)}<button onclick="saveF()">حفظ</button> <button class="sec" onclick="edit=null;tf()">إلغاء</button></div>`;return}
$('#t').innerHTML=`<button onclick="edit={active:true};tf()">+ إضافة عرض</button>${OF.map(o=>`<div class="card pad row"><div><b>${esc(o.title)}</b> ${o.active?'':'<span class="tag">مخفي</span>'}<div class="muted">${esc(o.subtitle||'')}</div></div><div><button class="sec" onclick="edit=OF.find(x=>x.id==='${o.id}');tf()">تعديل</button> <button class="red" onclick="delF('${o.id}')">حذف</button></div></div>`).join('')||'<div class="card pad muted">مفيش عروض.</div>'}`}
async function saveF(){const v=formVals(FF());if(!v.title){alert('اكتب عنوان العرض');return}const o={title:v.title,subtitle:v.subtitle||null,restaurant_id:v.restaurant_id||null,active:v.active};const {error}=edit.id?await sb.from('offers').update(o).eq('id',edit.id):await sb.from('offers').insert(o);if(error){alert(error.message);return}edit=null;tf()}
async function delF(id){if(!confirm('حذف العرض؟'))return;await sb.from('offers').delete().eq('id',id);tf()}
// orders + staff
async function to(){const {data,error}=await sb.from('orders').select('*').order('created_at',{ascending:false}).limit(100);$('#t').innerHTML=error?esc(error.message):(data||[]).map(o=>`<div class="card pad"><b>#${o.id} ${esc(o.restaurant_name)}</b> <span class="tag">${esc(o.status)}</span><div class="muted">${new Date(o.created_at).toLocaleString('ar-EG')}</div><div>${esc(o.customer_name)} · ${esc(o.customer_phone)} · ${AREAS[o.area]||''}</div><div>${esc(o.address)}</div><div class="muted">${esc((o.items||[]).map(i=>i.free?i.free:i.name+' × '+i.qty).join('، '))}</div><b>${o.total} ج</b><div><select onchange="setSt(${o.id},this.value)">${['new','confirmed','delivered','cancelled'].map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select></div></div>`).join('')||'<div class="card pad muted">مفيش طلبات لسه.</div>'}
async function setSt(id,s){await sb.from('orders').update({status:s}).eq('id',id)}
async function ts(){const {data}=await sb.from('staff').select('*').order('created_at');$('#t').innerHTML=`<div class="card pad"><h3>إضافة مشرف</h3><input id="se" type="email" placeholder="إيميل المشرف"><select id="sr2"><option value="moderator">مشرف (moderator)</option><option value="admin">أدمن</option></select><button onclick="addS()">إضافة</button></div>
${(data||[]).map(s=>`<div class="card pad row"><span>${esc(s.email)} <span class="tag">${s.role}</span></span>${s.role==='owner'?'':`<button class="red" onclick="delS('${esc(s.email)}')">حذف</button>`}</div>`).join('')}`}
async function addS(){const e=$('#se').value.trim().toLowerCase();if(!e)return;const {error}=await sb.from('staff').insert({email:e,role:$('#sr2').value});if(error)alert(error.message);ts()}
async function delS(e){if(!confirm('حذف '+e+'؟'))return;await sb.from('staff').delete().eq('email',e);ts()}
init();
