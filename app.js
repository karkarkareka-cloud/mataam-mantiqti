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
if(a.error){$('#app').innerHTML='حصلت مشكلة في التحميل، جرّب تاني.';return}rests=a.data;offers=b.data||[];go('home')}
function go(v){view=v;({home,rest:menu,cart:cartV,checkout,orders})[v]();nav();bar();window.scrollTo(0,0)}
function nav(){$('#nav').innerHTML=[['home','🏠','الرئيسية'],['orders','🧾','طلباتي'],['cart','🛒','السلة'+(count()?' ('+count()+')':'')]].map(([k,i,t])=>`<button class="${view===k||(k==='home'&&view==='rest')||(k==='cart'&&view==='checkout')?'on':''}" onclick="go('${k}')"><i>${i}</i>${t}</button>`).join('')}
function bar(){$('#bar').innerHTML=count()&&view==='rest'?`<div class="cartbar" onclick="go('cart')"><span>🛒 شوف السلة (${count()})</span><b>${cart.lines.free?'طلب مكتوب':sub()+' ج'}</b></div>`:''}
function info(r){const u=t=>`<span style="opacity:.55">${t}</span>`;
const fee=num(r.delivery_fee);return `<span>⏱ ${r.delivery_time?esc(r.delivery_time):u('الوقت: غير محدد')}</span><span>🛵 ${fee==null?u('التوصيل: غير محدد'):fee>0?'توصيل '+fee+' ج':'توصيل مجاني'}</span><span>🧾 ${num(r.min_order)?'أقل طلب '+r.min_order+' ج':u('أقل طلب: غير محدد')}</span><span>🕒 ${r.hours?esc(r.hours):u('المواعيد: غير محددة')}</span>`}
function infoSet(r){return r.delivery_time||num(r.delivery_fee)!=null||num(r.min_order)||r.hours}
function kinds(r){return (r.kind||'').split(/[،,]/).map(x=>x.trim()).filter(Boolean)}
function filt(){return rests.filter(r=>(!area||r.area===area)&&(!cat||kinds(r).includes(cat))&&(!q||(r.name+(r.kind||'')).includes(q)))}
function home(){const as=Object.entries(AREAS);const inArea=rests.filter(r=>!area||r.area===area);const cc={};inArea.forEach(r=>kinds(r).forEach(k=>cc[k]=(cc[k]||0)+1));const cs=Object.entries(cc).sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x[0]);
$('#app').innerHTML=`<div class="chips"><button class="chip ${!area?'on':''}" onclick="setArea('')">كل المناطق</button>${as.map(([k,v])=>`<button class="chip ${area===k?'on':''}" onclick="setArea('${k}')">${v}</button>`).join('')}</div>
<input id="sq" placeholder="🔍 ابحث عن مطعم أو أكلة" value="${esc(q)}" oninput="q=this.value;list()">
${offers.length?`<div class="offers">${offers.map(o=>`<div class="offer" onclick="${o.restaurant_id?`openR('${o.restaurant_id}')`:''}"><b>${esc(o.title)}</b>${esc(o.subtitle||'')}</div>`).join('')}</div>`:''}
<div class="cats">${cs.map(k=>`<div class="cat ${cat===k?'on':''}" onclick="setCat('${k}')"><i>${EM[k]||'🍽️'}</i>${esc(k)}</div>`).join('')}</div><div id="l"></div>
<div class="warn">الدفع كاش عند الاستلام. بيانات المطاعم من الإنترنت وممكن تتغير، واللي مكتوب عليه "عينة" تجريبي.</div>`;list()}
function list(){const l=filt();$('#l').innerHTML=l.length?l.map(r=>`<div class="card rc" onclick="openR('${r.id}')"><div class="cv">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}</div><div class="in"><div class="logo">${pic(r.logo_url,'🍴')}</div><div><h3>${esc(r.name)}</h3><div class="muted">${esc(r.kind||'')} · ${AREAS[r.area]||''}</div>
<div class="meta">${info(r)}</div></div></div></div>`).join(''):'<div class="card pad muted">مفيش مطاعم مطابقة. جرّب منطقة أو قسم تاني.</div>'}
function setArea(a){area=a;cat='';localStorage.area=a;home()}
function setCat(k){cat=cat===k?'':k;home()}
async function openR(id){cur=rests.find(r=>r.id===id);if(!cur)return;const {data}=await sb.from('menu_items').select('*').eq('restaurant_id',id).order('name');items=data||[];sec='';go('rest')}
function menu(){const r=cur;const groups={};items.forEach(i=>{(groups[i.section||'الأصناف']=groups[i.section||'الأصناف']||[]).push(i)});const names=Object.keys(groups);
const qtyOf=(id,vi)=>cart.rid===r.id?(cart.lines[id+'|'+vi]?.qty||0):0;
const ctl=(i,vi)=>`<div class="qty"><button class="sec" onclick="add('${i.id}',${vi},-1)">−</button><b>${qtyOf(i.id,vi)}</b><button onclick="add('${i.id}',${vi},1)">+</button></div>`;
$('#app').innerHTML=`<div class="hero">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}<button class="back sec" onclick="go('home')">رجوع →</button></div>
<div class="row" style="margin-top:10px"><div class="logo">${pic(r.logo_url,'🍴')}</div><div style="flex:1"><h2 style="margin:0">${esc(r.name)}</h2><div class="muted">${esc(r.kind||'')} · ${AREAS[r.area]||''}</div></div></div>
<div class="meta" style="font-size:13px">${info(r)}</div>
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
function checkout(){if(!count()){go('cart');return}const free=cart.lines.free;
$('#app').innerHTML=`<h2>تأكيد الطلب من ${esc(cart.rname)}</h2>
${free?'<textarea id="ft" rows="3" placeholder="اكتب طلبك هنا"></textarea>':`<div class="card pad">${Object.values(cart.lines).map(l=>`<div class="row"><span>${esc(l.name)} × ${l.qty}</span><b>${l.price*l.qty} ج</b></div>`).join('')}${cart.fee?`<div class="row"><span>التوصيل</span><b>${cart.fee} ج</b></div>`:''}<div class="row"><b>الإجمالي</b><b>${sub()+cart.fee} ج</b></div></div>`}
<input id="nm" placeholder="الاسم" value="${esc(localStorage.nm||'')}"><input id="ph" type="tel" placeholder="رقم موبايلك" value="${esc(localStorage.ph||'')}">
<select id="ar">${Object.entries(AREAS).map(([k,v])=>`<option value="${k}" ${k===area?'selected':''}>${v}</option>`).join('')}</select>
<textarea id="ad" rows="2" placeholder="العنوان بالتفصيل">${esc(localStorage.ad||'')}</textarea><input id="nt" placeholder="ملاحظات (اختياري)">
<div class="warn">الدفع كاش عند الاستلام. هيتفتح واتساب برسالة الطلب، اضغط إرسال.</div>
<button onclick="send()">إرسال الطلب على واتساب</button> <button class="sec" onclick="go('cart')">رجوع للسلة</button>`}
async function send(){const g=i=>$('#'+i).value.trim();const nm=g('nm'),ad=g('ad');let ph=g('ph');if(!nm||!ph||!ad){alert('اكتب الاسم والموبايل والعنوان');return}ph=normPhone(ph)||ph;
localStorage.nm=nm;localStorage.ph=ph;localStorage.ad=ad;const free=cart.lines.free;const ft=free?g('ft'):'';if(free&&!ft){alert('اكتب طلبك');return}
const lines=Object.entries(cart.lines).filter(([k])=>k!=='free').map(([k,l])=>`• ${l.name} × ${l.qty} = ${l.price*l.qty} ج`);const t=free?0:sub()+cart.fee;
const msg=`🍽️ طلب جديد\nالمطعم: ${cart.rname}\n${free?'الطلب: '+ft:lines.join('\n')+(cart.fee?'\nالتوصيل: '+cart.fee+' ج':'')+'\nالإجمالي: '+t+' ج'}\nالدفع: كاش عند الاستلام\nالاسم: ${nm}\nالموبايل: ${ph}\nالمنطقة: ${AREAS[g('ar')]}\nالعنوان: ${ad}${g('nt')?'\nملاحظات: '+g('nt'):''}`;
await sb.from('orders').insert({customer_name:nm,customer_phone:ph,address:ad,area:g('ar'),restaurant_id:cart.rid,restaurant_name:cart.rname,items:free?[{free:ft}]:Object.values(cart.lines),total:t,notes:g('nt')});
cart={rid:null,rname:'',fee:0,min:0,lines:{}};save();location.href='https://wa.me/'+CFG.wa+'?text='+encodeURIComponent(msg)}
async function orders(){$('#app').innerHTML=`<h2>طلباتي</h2><input id="op" type="tel" placeholder="رقم موبايلك اللي طلبت بيه" value="${esc(localStorage.ph||'')}"><button onclick="loadOrders()">اعرض طلباتي</button><div id="ol"></div>`;if(localStorage.ph)loadOrders()}
async function loadOrders(){let p=$('#op').value.trim();if(!p)return;p=normPhone(p)||p;localStorage.ph=p;const {data,error}=await sb.rpc('my_orders',{p});
$('#ol').innerHTML=error?'<div class="warn">حصلت مشكلة، جرّب تاني.</div>':(data||[]).length?data.map(o=>`<div class="card pad"><div class="row"><b>${esc(o.restaurant_name)}</b><span class="tag">${ST[o.status]||o.status}</span></div><div class="muted">${new Date(o.created_at).toLocaleString('ar-EG')}</div>
<div class="muted">${(o.items||[]).map(i=>i.free?esc(i.free):esc(i.name)+' × '+i.qty).join('، ')}</div><div class="row"><b>${o.total} ج</b>${o.items&&o.items[0]&&!o.items[0].free?`<button onclick='reorder(${JSON.stringify(o.restaurant_id)},${JSON.stringify(JSON.stringify(o.items))})'>اطلب تاني</button>`:''}</div></div>`).join(''):'<div class="card pad muted">مفيش طلبات بالرقم ده.</div>'}
async function reorder(rid,js){const r=rests.find(x=>x.id===rid);if(!r){alert('المطعم ده مش متاح دلوقتي');return}const old=JSON.parse(js);const {data}=await sb.from('menu_items').select('*').eq('restaurant_id',rid);const lines={};
for(const l of old){const it=(data||[]).find(i=>i.id===l.id);if(!it||!it.available)continue;const v=l.vi>=0&&it.variants?it.variants[l.vi]:null;if(l.vi>=0&&!v)continue;lines[l.id+'|'+l.vi]={...l,price:Number(v?v.p:it.price),sample:it.is_sample}}
if(!Object.keys(lines).length){alert('الأصناف دي مش متاحة دلوقتي');return}cart={rid,rname:r.name,fee:num(r.delivery_fee)||0,min:num(r.min_order)||0,lines};save();go('cart')}
init();if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
