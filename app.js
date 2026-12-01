const sb=supabase.createClient(CFG.url,CFG.key);const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const EM={'كشري':'🍚','مشويات':'🍖','بيتزا':'🍕','سندوتشات':'🥙','حلويات':'🍰','فرايد تشيكن':'🍗','أسماك':'🐟','فول وطعمية':'🧆','شاورما':'🌯','أكل بيتي':'🍲','كريب':'🥞','كبدة ومخ':'🥘','مأكولات شامية':'🌯','مأكولات بحرية':'🦐','حلويات ومخبوزات':'🥐'};
const ST={new:'جديد',accepted:'المطعم قبل الطلب',preparing:'بيتحضر',ready:'جاهز، مستني مندوب',assigned:'مندوب في الطريق للمطعم',on_way:'في الطريق ليك',delivered:'اتسلم',rejected:'المطعم اعتذر',cancelled:'اتلغى',confirmed:'اتأكد'};
let rests=[],offers=[],area=localStorage.area||'',cat='',q='',cur=null,items=[],view='home',sec='';
const normPhone=p=>{p=String(p||'').replace(/\D/g,'');if(p.indexOf('0020')===0)p=p.slice(4);else if(p.indexOf('20')===0&&p.length>11)p=p.slice(2);if(p.length===10&&p.indexOf('1')===0)p='0'+p;return /^01\d{9}$/.test(p)?p:null};
let cart=JSON.parse(localStorage.cart||'null')||{rid:null,rname:'',fee:0,min:0,lines:{}};
cart.fee=cart.fee||0;cart.min=cart.min||0;
const save=()=>localStorage.cart=JSON.stringify(cart);
const sub=()=>Object.values(cart.lines).reduce((a,l)=>a+l.price*l.qty,0);
const count=()=>Object.values(cart.lines).reduce((a,l)=>a+l.qty,0);
const num=v=>v==null||v===''?null:Number(v);
const pic=(u,e)=>u?`<img src="${esc(u)}" loading="lazy" alt="">`:e;
async function init(){const [a,b]=await Promise.all([sb.from('restaurants').select('*').order('name'),sb.from('offers').select('*').eq('active',true).order('created_at',{ascending:false})]);
if(a.error){$('#app').innerHTML='حصلت مشكلة في التحميل، جرّب تاني.';return}rests=a.data;offers=(b.data||[]).sort((x,y)=>(x.sort_order||0)-(y.sort_order||0));go('home')}
function go(v){view=v;({home,rest:menu,cart:cartV,checkout,orders,help:helpV})[v]();nav();bar();window.scrollTo(0,0)}
function nav(){$('#nav').innerHTML=[['home','🏠','الرئيسية'],['orders','🧾','طلباتي'],['help','☎️','خدمة العملاء'],['cart','🛒','السلة'+(count()?' ('+count()+')':'')]].map(([k,i,t])=>`<button class="${view===k||(k==='home'&&view==='rest')||(k==='cart'&&view==='checkout')?'on':''}" onclick="go('${k}')"><i>${i}</i>${t}</button>`).join('')}
function bar(){$('#bar').innerHTML=count()&&view==='rest'?`<div class="cartbar" onclick="go('cart')"><span>🛒 شوف السلة (${count()})</span><b>${cart.lines.free?'طلب مكتوب':sub()+' ج'}</b></div>`:''}
function info(r){const u=t=>`<span style="opacity:.55">${t}</span>`;
const fee=num(r.delivery_fee);return `<span>⏱ ${r.delivery_time?esc(r.delivery_time):u('الوقت: غير محدد')}</span><span>🛵 ${fee==null?u('التوصيل: غير محدد'):fee>0?'توصيل '+fee+' ج':'توصيل مجاني'}</span><span>🧾 ${num(r.min_order)?'أقل طلب '+r.min_order+' ج':u('أقل طلب: غير محدد')}</span><span>🕒 ${r.hours?esc(r.hours):u('المواعيد: غير محددة')}</span>`}
function infoSet(r){return r.delivery_time||num(r.delivery_fee)!=null||num(r.min_order)||r.hours}
function kinds(r){return (r.kind||'').split(/[،,]/).map(x=>x.trim()).filter(Boolean)}
function filt(){return rests.filter(r=>(!area||r.area===area)&&(!cat||kinds(r).includes(cat))&&(!q||(r.name+(r.kind||'')).includes(q)))}
function home(){const as=Object.entries(AREAS);const inArea=rests.filter(r=>!area||r.area===area);const cc={};inArea.forEach(r=>kinds(r).forEach(k=>cc[k]=(cc[k]||0)+1));const cs=Object.entries(cc).sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x[0]);
$('#app').innerHTML=`<div class="chips"><button class="chip ${!area?'on':''}" onclick="setArea('')">كل المناطق</button>${as.map(([k,v])=>`<button class="chip ${area===k?'on':''}" onclick="setArea('${k}')">${v}</button>`).join('')}</div>
<input id="sq" placeholder="🔍 ابحث عن مطعم أو أكلة" value="${esc(q)}" oninput="q=this.value;list()">
${offers.length?`<div class="offers" id="ofs">${offers.map(o=>`<div class="offer" style="${o.image_url?`background-image:linear-gradient(0deg,rgba(0,0,0,.65),rgba(0,0,0,.1)),url('${esc(o.image_url)}');background-size:cover;background-position:center`:''}" onclick="${o.restaurant_id?`openR('${o.restaurant_id}','${o.id}')`:''}"><b>${esc(o.title)}</b>${esc(o.subtitle||'')}${o.restaurant_id?'<span class="ofgo">اطلب العرض ←</span>':''}</div>`).join('')}</div><div class="dots" id="dts">${offers.map(()=>'<i></i>').join('')}</div>`:''}
<div class="cats">${cs.map(k=>`<div class="cat ${cat===k?'on':''}" onclick="setCat('${k}')"><i>${EM[k]||'🍽️'}</i>${esc(k)}</div>`).join('')}</div><div id="l"></div>
<div class="warn">الدفع كاش عند الاستلام أو محفظة/إنستاباي (لو متاحة). بيانات المطاعم من الإنترنت وممكن تتغير، واللي مكتوب عليه "عينة" تجريبي.</div>`;list();startAd()}
function list(){const l=filt();$('#l').innerHTML=l.length?l.map(r=>`<div class="card rc" onclick="openR('${r.id}')"><div class="cv">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}</div><div class="in"><div class="logo">${pic(r.logo_url,'🍴')}</div><div><h3>${esc(r.name)}</h3><div class="muted">${esc(r.kind||'')} · ${AREAS[r.area]||''}</div>
<div class="meta">${info(r)}</div></div></div></div>`).join(''):'<div class="card pad muted">مفيش مطاعم مطابقة. جرّب منطقة أو قسم تاني.</div>'}
function setArea(a){area=a;cat='';localStorage.area=a;home()}
function setCat(k){cat=cat===k?'':k;home()}
let curOffer=null;
async function openR(id,oid){curOffer=oid?offers.find(o=>o.id===oid)||null:null;cur=rests.find(r=>r.id===id);if(!cur)return;const {data}=await sb.from('menu_items').select('*').eq('restaurant_id',id).order('name');items=data||[];sec='';go('rest')}
function menu(){const r=cur;const groups={};items.forEach(i=>{(groups[i.section||'الأصناف']=groups[i.section||'الأصناف']||[]).push(i)});const names=Object.keys(groups);
const qtyOf=(id,vi)=>cart.rid===r.id?(cart.lines[id+'|'+vi]?.qty||0):0;
const ctl=(i,vi)=>`<div class="qty"><button class="sec" onclick="add('${i.id}',${vi},-1)">−</button><b>${qtyOf(i.id,vi)}</b><button onclick="add('${i.id}',${vi},1)">+</button></div>`;
$('#app').innerHTML=`<div class="hero">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}<button class="back sec" onclick="go('home')">رجوع →</button></div>
<div class="row" style="margin-top:10px"><div class="logo">${pic(r.logo_url,'🍴')}</div><div style="flex:1"><h2 style="margin:0">${esc(r.name)}</h2><div class="muted">${esc(r.kind||'')} · ${AREAS[r.area]||''}</div></div></div>
<div class="meta" style="font-size:13px">${info(r)}</div>
${curOffer&&curOffer.restaurant_id===r.id?`<div class="offer" style="margin:8px 0;cursor:default;min-height:0"><b>🎁 ${esc(curOffer.title)}</b>${esc(curOffer.subtitle||'')}</div>`:''}
${infoSet(r)?'':'<div class="warn">بيانات التوصيل لسه ما اتحددتش لمطعم ده. اتأكد من المطعم بالتليفون قبل الطلب.</div>'}<div style="margin:8px 0">${(r.phones||[]).map(p=>`<a class="btn sec" href="tel:${p}">📞 ${p}</a>`).join(' ')}</div>
${items.length?`<div class="secbar chips">${names.map((n,k)=>`<button class="chip" onclick="document.getElementById('s${k}').scrollIntoView({behavior:'smooth',block:'start'})">${esc(n)}</button>`).join('')}</div>
${names.map((n,k)=>`<h3 id="s${k}" style="margin:14px 4px 4px;scroll-margin-top:100px">${esc(n)}</h3><div class="card">${groups[n].map(i=>{const v=Array.isArray(i.variants)&&i.variants.length?i.variants:null;return `<div class="item" style="${v?'align-items:flex-start':''}"><div style="flex:1"><b>${esc(i.name)}</b> ${i.is_sample?'<span class="tag">عينة</span>':''}<div class="muted">${esc(i.description||'')}</div>${v?v.map((x,vi)=>`<div class="row" style="margin-top:6px"><span>${esc(x.n)} · <b>${x.p} ج</b></span>${ctl(i,vi)}</div>`).join(''):`<div class="row" style="margin-top:6px"><b>${i.price} ج</b>${ctl(i,-1)}</div>`}</div>${i.image_url?`<img src="${esc(i.image_url)}" loading="lazy" alt="">`:''}</div>`}).join('')}</div>`).join('')}`
:'<div class="warn">المنيو لسه مضافش على التطبيق. تقدر تتصل بالمطعم، أو تكتب طلبك بنفسك.</div><button onclick="freeOrder()">اكتب طلبك بنفسك</button>'}`}
function add(id,vi,d){const r=cur;if(cart.rid!==r.id){if(d<0)return;if(count()&&!confirm('السلة فيها طلب من مطعم تاني. تفضيها؟'))return;cart={rid:r.id,rname:r.name,fee:num(r.delivery_fee)||0,min:num(r.min_order)||0,lines:{}}}
const it=items.find(i=>i.id===id);const k=id+'|'+vi;const v=vi>=0?it.variants[vi]:null;const l=cart.lines[k]||{id,vi,name:it.name+(v?' - '+v.n:''),price:Number(v?v.p:it.price),qty:0,sample:it.is_sample};l.qty+=d;if(l.qty<=0)delete cart.lines[k];else cart.lines[k]=l;if(!count())cart.rid=null;save();menu();nav();bar()}
function freeOrder(){cart={rid:cur.id,rname:cur.name,fee:num(cur.delivery_fee)||0,min:0,lines:{free:{name:'(طلب مكتوب بالنص)',price:0,qty:1}}};save();go('checkout')}
function cartV(){if(!count()){$('#app').innerHTML='<div class="card pad muted">السلة فاضية. اختار مطعم وضيف أصناف.</div>';return}
const free=cart.lines.free;$('#app').innerHTML=`<h2>سلتك من ${esc(cart.rname)}</h2><div class="card">${Object.entries(cart.lines).map(([k,l])=>`<div class="item"><div style="flex:1">${esc(l.name)} ${l.sample?'<span class="tag">عينة</span>':''}<div class="muted">${l.price?l.price+' ج':''}</div></div>${k==='free'?'':`<div class="qty"><button class="sec" onclick="cq('${k}',-1)">−</button><b>${l.qty}</b><button onclick="cq('${k}',1)">+</button></div>`}</div>`).join('')}</div>
${free?'':`<div class="card pad"><div class="row"><span>المجموع</span><b>${sub()} ج</b></div>${cart.fee?`<div class="row"><span>التوصيل</span><b>${cart.fee} ج</b></div><div class="row"><span>الإجمالي</span><b>${sub()+cart.fee} ج</b></div>`:'<div class="muted">التوصيل بيتحدد عند التأكيد</div>'}${cart.min&&sub()<cart.min?`<div class="warn">أقل طلب ${cart.min} ج، ضيف ${cart.min-sub()} ج كمان.</div>`:''}</div>`}
<button onclick="toCheckout()">متابعة للطلب</button> <button class="sec" onclick="clearCart()">إفراغ السلة</button>`}
function cq(k,d){const l=cart.lines[k];l.qty+=d;if(l.qty<=0)delete cart.lines[k];if(!count())cart.rid=null;save();go('cart')}
function clearCart(){cart={rid:null,rname:'',fee:0,min:0,lines:{}};save();go('cart')}
function toCheckout(){if(!cart.lines.free&&cart.min&&sub()<cart.min){alert('أقل طلب '+cart.min+' ج');return}go('checkout')}
async function applyPromo(){const c=$('#pc').value.trim(),ph=normPhone($('#ph').value.trim())||$('#ph').value.trim();if(!c)return;if(!ph){$('#pm').textContent='اكتب رقم موبايلك الأول عشان نتأكد إن الكود ينفع.';return}
const {data,error}=await sb.rpc('promo_check',{p_code:c,p_phone:ph});if(error||data!=='ok'){$('#pm').innerHTML='<span class="warn">'+esc(error?'حصلت مشكلة، جرّب تاني.':data)+'</span>';return}
const nm=$('#nm').value,ad=$('#ad').value;cart.promo=c;save();checkout();$('#ph').value=ph;$('#nm').value=nm;$('#ad').value=ad}
function checkout(){if(!count()){go('cart');return}const free=cart.lines.free;
$('#app').innerHTML=`<h2>تأكيد الطلب من ${esc(cart.rname)}</h2>
${free?'<textarea id="ft" rows="3" placeholder="اكتب طلبك هنا"></textarea>':`<div class="card pad">${Object.values(cart.lines).map(l=>`<div class="row"><span>${esc(l.name)} × ${l.qty}</span><b>${l.price*l.qty} ج</b></div>`).join('')}${cart.fee?`<div class="row"><span>التوصيل</span><b>${cart.promo?'<s>'+cart.fee+'</s> مجاني 🎁':cart.fee+' ج'}</b></div>`:''}<div class="row"><b>الإجمالي</b><b>${sub()+(cart.promo?0:cart.fee)} ج</b></div></div>
${cart.fee?`<div class="card pad"><div class="row"><input id="pc" placeholder="كود خصم (اختياري)" value="${esc(cart.promo||'')}" ${cart.promo?'disabled':''}>${cart.promo?'<button class="sec" onclick="cart.promo=null;save();checkout()">شيل الكود</button>':'<button onclick="applyPromo()">تطبيق</button>'}</div><div id="pm" class="muted">${cart.promo?'✅ كود الخصم متفعّل: توصيل مجاني':''}</div></div>`:''}`}
<input id="nm" placeholder="الاسم" value="${esc(localStorage.nm||'')}"><input id="ph" type="tel" placeholder="رقم موبايلك" value="${esc(localStorage.ph||'')}">
<select id="ar">${Object.entries(AREAS).map(([k,v])=>`<option value="${k}" ${k===area?'selected':''}>${v}</option>`).join('')}</select>
<textarea id="ad" rows="2" placeholder="العنوان بالتفصيل">${esc(localStorage.ad||'')}</textarea><input id="nt" placeholder="ملاحظات (اختياري)">
<div class="muted" style="margin-top:6px">📍 حدد موقعك على الخريطة (اختياري لكن بيسرّع التوصيل)</div><div id="map" style="height:220px;border-radius:12px;margin:6px 0"></div><button class="sec" type="button" onclick="myLoc()">📍 استخدم موقعي الحالي</button><div id="ms" class="muted"></div>
<h3 style="margin:10px 0 4px">طريقة الدفع</h3><div id="pmx"></div><div class="warn">هيتفتح واتساب برسالة الطلب، اضغط إرسال.</div>
<button onclick="send()">إرسال الطلب على واتساب</button> <button class="sec" onclick="go('cart')">رجوع للسلة</button>`;initMap();loadPM()}
let PM=[],pay='cash';
async function loadPM(){pay='cash';const {data}=await sb.from('payment_methods').select('*').eq('active',true).order('sort_order');PM=data||[];drawPM()}
function drawPM(){const el=$('#pmx');if(!el)return;const cur=PM.find(m=>String(m.id)===String(pay));
el.innerHTML=`<label class="row" style="gap:8px"><input type="radio" name="pm" style="width:auto" ${pay==='cash'?'checked':''} onchange="pay='cash';drawPM()"> 💵 كاش عند الاستلام</label>`+PM.map(m=>`<label class="row" style="gap:8px"><input type="radio" name="pm" style="width:auto" ${String(pay)===String(m.id)?'checked':''} onchange="pay='${m.id}';drawPM()"> 📱 ${esc(m.label)}</label>`).join('')
+(cur?`<div class="card pad"><div>حوّل المبلغ على: <b dir="ltr">${esc(cur.account)}</b> <button type="button" class="sec" onclick="navigator.clipboard&&navigator.clipboard.writeText('${esc(cur.account)}');this.textContent='اتنسخ ✔'">نسخ الرقم</button></div>${cur.note?`<div class="muted">${esc(cur.note)}</div>`:''}<div class="muted">بعد التحويل اكتب رقم العملية أو آخر 4 أرقام من رقم موبايلك اللي حولت منه، وابعت سكرين التحويل في واتساب مع الطلب. الطلب بيتأكد لما الإدارة تتأكد من الدفع.</div><input id="pr" placeholder="رقم العملية / المرجع"></div>`:'');}
let plat=null,plng=null,mp=null,mk=null;
function setPin(la,ln,z){plat=la;plng=ln;if(!mp)return;if(mk)mk.setLatLng([la,ln]);else{mk=L.marker([la,ln],{draggable:true}).addTo(mp);mk.on('dragend',()=>{const p=mk.getLatLng();plat=p.lat;plng=p.lng})}if(z)mp.setView([la,ln],z);$('#ms').textContent='✔ الموقع اتحدد (تقدر تسحب الدبوس)'}
function initMap(){plat=plng=null;mk=null;mp=null;if(!window.L||!$('#map')){const m=$('#map');if(m)m.style.display='none';return}
mp=L.map('map').setView([30.13,31.33],12);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(mp);mp.on('click',e=>setPin(e.latlng.lat,e.latlng.lng))}
function myLoc(){if(!navigator.geolocation){alert('المتصفح مش بيدعم تحديد الموقع');return}navigator.geolocation.getCurrentPosition(p=>setPin(p.coords.latitude,p.coords.longitude,16),()=>alert('ما قدرناش نحدد موقعك. اضغط على الخريطة بإيدك.'),{enableHighAccuracy:true,timeout:15000})}
async function send(){const g=i=>$('#'+i).value.trim();const nm=g('nm'),ad=g('ad');let ph=g('ph');if(!nm||!ph||!ad){alert('اكتب الاسم والموبايل والعنوان');return}ph=normPhone(ph)||ph;
localStorage.nm=nm;localStorage.ph=ph;localStorage.ad=ad;const pm=PM.find(m=>String(m.id)===String(pay));const pr=pm&&$('#pr')?$('#pr').value.trim():'';if(pm&&!pr){alert('اكتب رقم العملية أو المرجع بعد التحويل');return}const free=cart.lines.free;const ft=free?g('ft'):'';if(free&&!ft){alert('اكتب طلبك');return}
const lines=Object.entries(cart.lines).filter(([k])=>k!=='free').map(([k,l])=>`• ${l.name} × ${l.qty} = ${l.price*l.qty} ج`);const pf=cart.promo&&!free&&cart.fee>0;const t=free?0:sub()+(pf?0:cart.fee);const tSrv=free?0:sub()+cart.fee;
const msg=`🍽️ طلب جديد\nالمطعم: ${cart.rname}\n${free?'الطلب: '+ft:lines.join('\n')+(cart.fee?'\nالتوصيل: '+(pf?'مجاني (كود '+cart.promo+')':cart.fee+' ج'):'')+'\nالإجمالي: '+t+' ج'}\nالدفع: ${pm?pm.label+' (مرجع: '+pr+') - ابعت سكرين التحويل هنا':'كاش عند الاستلام'}\nالاسم: ${nm}\nالموبايل: ${ph}${plat!=null?'\nالموقع: https://maps.google.com/?q='+plat.toFixed(6)+','+plng.toFixed(6):''}\nالمنطقة: ${AREAS[g('ar')]}\nالعنوان: ${ad}${g('nt')?'\nملاحظات: '+g('nt'):''}`;
const {error:oe}=await sb.from('orders').insert({promo_code:pf?cart.promo:null,customer_name:nm,customer_phone:ph,address:ad,area:g('ar'),restaurant_id:cart.rid,restaurant_name:cart.rname,items:free?[{free:ft}]:Object.values(cart.lines),total:tSrv,notes:g('nt'),lat:plat,lng:plng,payment_method:pm?pm.label:'cash',payment_ref:pm?pr:null});
if(oe&&pf&&/promo_invalid/.test(oe.message||'')){alert('كود الخصم مبقاش صالح (اتستخدم أو خلّص). اتشال من الطلب، راجع الإجمالي وابعت تاني.');cart.promo=null;save();checkout();return}
cart={rid:null,rname:'',fee:0,min:0,lines:{}};save();location.href='https://wa.me/'+CFG.wa+'?text='+encodeURIComponent(msg)}
async function helpV(){$('#app').innerHTML='<h2>☎️ خدمة العملاء</h2><div id="ag" class="muted">جاري التحميل...</div>';
const {data}=await sb.from('support_agents').select('id,name,phone,busy').eq('active',true).order('id');const ag=data||[];
$('#ag').outerHTML=(ag.length?`<div class="card">${ag.map(x=>`<div class="item"><div style="flex:1"><b>${esc(x.name)}</b> ${x.busy?'<span class="tag">مشغول</span>':'<span class="tag">متاح</span>'}<div class="muted">${esc(x.phone)}</div></div><a class="btn sec" href="tel:${esc(x.phone)}">📞 اتصل</a> <a class="btn" href="https://wa.me/2${esc(String(x.phone).replace(/\D/g,''))}">واتساب</a></div>`).join('')}</div><div class="muted">لو رقم مشغول، جرّب اللي بعده. أو ابعت شكوى تحت وهتتوزع على رقم متاح.</div>`:'<div class="card pad muted">أرقام خدمة العملاء لسه ما اتضافتش. ابعت شكواك على الواتساب الرئيسي.</div>')+`<div class="card pad"><h3>ابعت شكوى أو استفسار</h3><input id="cn" placeholder="الاسم" value="${esc(localStorage.nm||'')}"><input id="cp" type="tel" placeholder="رقم موبايلك" value="${esc(localStorage.ph||'')}"><input id="co" placeholder="رقم الطلب (لو في)"><textarea id="cm" rows="3" placeholder="اكتب شكواك"></textarea><button onclick="sendC()">إرسال</button><div id="cr"></div></div>`}
async function sendC(){const g=i=>$('#'+i).value.trim();const nm=g('cn'),ph=g('cp'),m=g('cm');if(!ph||!m){alert('اكتب رقم موبايلك والشكوى');return}
const {data,error}=await sb.rpc('submit_complaint',{p_name:nm,p_phone:ph,p_order:g('co'),p_msg:m});if(error){$('#cr').innerHTML='<div class="warn">حصلت مشكلة، جرّب تاني.</div>';return}
const txt=encodeURIComponent(`شكوى رقم ${data.id}\nالاسم: ${nm}\nالموبايل: ${ph}${g('co')?'\nالطلب: '+g('co'):''}\n${m}`);const num=data.agent_phone?'2'+String(data.agent_phone).replace(/\D/g,''):CFG.wa;
$('#cr').innerHTML=`<div class="card pad">✔ اتسجلت شكوى رقم ${data.id}${data.agent_name?' وتوزعت على '+esc(data.agent_name):''}.<br><a class="btn" href="https://wa.me/${num}?text=${txt}">ابعتها على واتساب ${data.agent_name?esc(data.agent_name):''}</a></div>`;$('#cm').value=''}
async function orders(){$('#app').innerHTML=`<h2>طلباتي</h2><input id="op" type="tel" placeholder="رقم موبايلك اللي طلبت بيه" value="${esc(localStorage.ph||'')}"><button onclick="loadOrders()">اعرض طلباتي</button><div id="ol"></div>`;if(localStorage.ph)loadOrders()}
async function loadOrders(){let p=$('#op').value.trim();if(!p)return;p=normPhone(p)||p;localStorage.ph=p;const {data,error}=await sb.rpc('my_orders',{p});
$('#ol').innerHTML=error?'<div class="warn">حصلت مشكلة، جرّب تاني.</div>':(data||[]).length?data.map(o=>`<div class="card pad"><div class="row"><b>${esc(o.restaurant_name)}</b><span class="tag">${ST[o.status]||o.status}</span></div><div class="muted">${new Date(o.created_at).toLocaleString('ar-EG')}</div>
<div class="muted">${(o.items||[]).map(i=>i.free?esc(i.free):esc(i.name)+' × '+i.qty).join('، ')}</div>${o.status==='delivered'?(o.cust_confirm==='received'?'<div><b style="color:#15803d">✅ أكدت إنك استلمت الطلب</b></div>':o.cust_confirm==='not_received'?'<div class="warn">❌ بلّغت إنك ماستلمتش. الإدارة هتتواصل معاك.</div>':`<div class="row"><span>استلمت طلبك؟</span><button onclick="cconf(${o.id},'received')">✅ استلمت</button><button class="sec" onclick="cconf(${o.id},'not_received')">❌ ماستلمتش</button></div>`):''}<div class="row"><b>${o.total} ج</b>${o.items&&o.items[0]&&!o.items[0].free?`<button onclick='reorder(${JSON.stringify(o.restaurant_id)},${JSON.stringify(JSON.stringify(o.items))})'>اطلب تاني</button>`:''}</div></div>`).join(''):'<div class="card pad muted">مفيش طلبات بالرقم ده.</div>'}
async function cconf(id,v){if(v==='not_received'&&!confirm('متأكد إنك ماستلمتش الطلب ده؟'))return;const {error}=await sb.rpc('customer_confirm',{p_id:id,p_phone:localStorage.ph,p_val:v});if(error)alert('حصلت مشكلة، جرّب تاني.');loadOrders()}
async function reorder(rid,js){const r=rests.find(x=>x.id===rid);if(!r){alert('المطعم ده مش متاح دلوقتي');return}const old=JSON.parse(js);const {data}=await sb.from('menu_items').select('*').eq('restaurant_id',rid);const lines={};
for(const l of old){const it=(data||[]).find(i=>i.id===l.id);if(!it||!it.available)continue;const v=l.vi>=0&&it.variants?it.variants[l.vi]:null;if(l.vi>=0&&!v)continue;lines[l.id+'|'+l.vi]={...l,price:Number(v?v.p:it.price),sample:it.is_sample}}
if(!Object.keys(lines).length){alert('الأصناف دي مش متاحة دلوقتي');return}cart={rid,rname:r.name,fee:num(r.delivery_fee)||0,min:num(r.min_order)||0,lines};save();go('cart')}
// welcome screen
const WIMGS=['Koshari.jpg','Pizza_15.jpg','Shawarma_at_Restaurante_S%C3%ADria%2C_S%C3%A3o_Paulo%2C_Brazil.jpg','Kafta_shish_kebab_and_grilled_vegetables_on_salad_-_Cambridge%2C_MA.jpg'].map(f=>'https://commons.wikimedia.org/wiki/Special:FilePath/'+f+'?width=900');
function welcome(){if(sessionStorage.wseen)return;sessionStorage.wseen='1';const d=document.createElement('div');d.id='wl';
d.innerHTML=`<div class="wbg">${WIMGS.map((u,i)=>`<div class="ws ${i?'':'on'}" style="background-image:url('${u}')"></div>`).join('')}</div><div class="wsh"></div>
<div class="wc"><div class="wlogo">🍽️</div><h1>مطاعم منطقتي</h1><p>أكلك المفضل من مطاعم عين شمس والمرج والخصوص وعزبة النخل، لحد باب بيتك</p>
<div id="wf"><button class="wb" style="background:#fff;color:#222" onclick="wGoogle()">🔐 سجّل دخول بجوجل</button><button class="wb" onclick="wPhone()">📱 كمّل برقم موبايلك</button><button class="wb ghost" onclick="wClose()">تصفّح كضيف</button></div></div>`;document.body.appendChild(d);
wSlides()}
function wSlides(){let i=0;clearInterval(window.__wt);window.__wt=setInterval(()=>{const s=document.querySelectorAll('#wl .ws');if(!s.length){clearInterval(window.__wt);return}s[i].classList.remove('on');i=(i+1)%s.length;s[i].classList.add('on')},3500)}
function wPhone(){$('#wf').innerHTML=`<input id="wn" placeholder="اسمك" value="${esc(localStorage.nm||'')}"><input id="wp" type="tel" placeholder="رقم موبايلك" value="${esc(localStorage.ph||'')}"><button class="wb" onclick="wSave()">دخول</button><button class="wb ghost" onclick="wClose()">تخطي</button>`}
function wSave(){const n=$('#wn').value.trim();let p=$('#wp').value.trim();if(!n||!p){alert('اكتب اسمك ورقم موبايلك');return}p=normPhone(p);if(!p){alert('رقم الموبايل مش صحيح');return}localStorage.nm=n;localStorage.ph=p;wClose()}
async function wGoogle(){const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname.replace(/[^/]*$/,'')}});if(error)alert('مقدرناش نفتح تسجيل جوجل، جرّب تاني أو كمّل برقم موبايلك')}
function gUser(u){if(!u||!u.email||(u.app_metadata&&u.app_metadata.provider!=='google'))return;const m=u.user_metadata||{};if(!localStorage.nm)localStorage.nm=m.full_name||m.name||u.email.split('@')[0];localStorage.em=u.email;if(!localStorage.welcomed){wClose()}}
sb.auth.getSession().then(({data})=>{if(data&&data.session)gUser(data.session.user)});sb.auth.onAuthStateChange((ev,ss)=>{if(ss)gUser(ss.user)});
function wClose(){localStorage.welcomed='1';clearInterval(window.__wt);const e=$('#wl');if(e)e.remove();if(!localStorage.role)roleChooser()}
function roleChooser(){if($('#wl'))return;const d=document.createElement('div');d.id='wl';
d.innerHTML=`<div class="wbg">${WIMGS.map((u,i)=>`<div class="ws ${i?'':'on'}" style="background-image:url('${u}')"></div>`).join('')}</div><div class="wsh"></div>
<div class="wc"><div class="wlogo">🍽️</div><h1>أهلا بيك</h1><p>اختار دورك وكمّل. تقدر تغيّره بعدين من زرار "الدور" فوق.</p>
<button class="wb" onclick="setRole('customer')">🛍️ عميل<br><small>اطلب أكل لحد بيتك</small></button>
<button class="wb" style="background:#0f766e" onclick="setRole('driver')">🛵 مندوب توصيل<br><small>سجّل بياناتك وصورة البطاقة واشتغل معانا</small></button>
<button class="wb" style="background:#7c2d12" onclick="setRole('restaurant')">🍴 مطعم<br><small>ادخل على لوحة المطعم</small></button></div>`;document.body.appendChild(d);wSlides()}
function setRole(r){localStorage.role=r;if(r==='driver')location.href='driver.html';else if(r==='restaurant')location.href='restaurant.html';else{clearInterval(window.__wt);const e=$('#wl');if(e)e.remove()}}
welcome();

init();if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

let adT=null;
function startAd(){clearInterval(adT);const el=$('#ofs');if(!el||offers.length<2){dot();return}const dot2=()=>{const w=el.firstElementChild.offsetWidth+10;const i=Math.round(Math.abs(el.scrollLeft)/w);document.querySelectorAll('#dts i').forEach((d,k)=>d.className=k===i?'on':'')};el.addEventListener('scroll',dot2);dot2();
adT=setInterval(()=>{if(view!=='home'||!document.body.contains(el)){clearInterval(adT);return}const w=el.firstElementChild.offsetWidth+10;const max=el.scrollWidth-el.clientWidth;const cur=Math.abs(el.scrollLeft);const dir=document.dir==='rtl'||getComputedStyle(el).direction==='rtl'?-1:1;el.scrollTo({left:dir*(cur+w>max+4?0:cur+w),behavior:'smooth'})},4000)}
function dot(){const d=document.querySelector('#dts i');if(d)d.className='on'}

(function(){const h=document.querySelector('header');if(h&&!$('#rb')){const b=document.createElement('button');b.id='rb';b.textContent='🔀 الدور';b.style.cssText='margin-inline-start:auto;background:rgba(255,255,255,.2);color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:10px;padding:4px 10px;font-size:13px';b.onclick=()=>{localStorage.removeItem('role');roleChooser()};h.appendChild(b)}if(localStorage.welcomed&&!localStorage.role)roleChooser()})();
