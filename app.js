const sb=supabase.createClient(CFG.url,CFG.key);const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let rests=[],area=localStorage.area||'',q='',cur=null,items=[];
let cart=JSON.parse(localStorage.cart||'null')||{rid:null,rname:'',lines:{}};
const save=()=>localStorage.cart=JSON.stringify(cart);
const total=()=>Object.values(cart.lines).reduce((a,l)=>a+l.price*l.qty,0);
const count=()=>Object.values(cart.lines).reduce((a,l)=>a+l.qty,0);
async function init(){const {data,error}=await sb.from('restaurants').select('*').order('name');if(error){$('#app').innerHTML='حصلت مشكلة في التحميل، جرّب تاني.';return}rests=data;home()}
let inCheckout=false;
function bar(){$('#bar').innerHTML=count()&&!inCheckout?`<div class="cartbar" onclick="checkout()"><span>🛒 السلة (${count()})</span><b>${cart.lines.free?'طلب مكتوب':total()+' ج'}</b></div>`:''}
function home(){inCheckout=false;cur=null;const as=Object.entries(AREAS);
let list=rests.filter(r=>(!area||r.area===area)&&(!q||(r.name+(r.kind||'')).includes(q)));
$('#app').innerHTML=`<div class="chips"><button class="chip ${!area?'on':''}" onclick="setArea('')">الكل</button>${as.map(([k,v])=>`<button class="chip ${area===k?'on':''}" onclick="setArea('${k}')">${v}</button>`).join('')}</div>
<input placeholder="ابحث عن مطعم أو أكلة" value="${esc(q)}" oninput="q=this.value;list2()"><div id="l"></div>
<div class="warn">الدفع كاش عند الاستلام. بيانات المطاعم من الإنترنت وممكن تتغير، والأسعار اللي مكتوب عليها "عينة" تجريبية.</div>`;list2();bar()}
function list2(){let list=rests.filter(r=>(!area||r.area===area)&&(!q||(r.name+(r.kind||'')).includes(q)));
$('#l').innerHTML=list.length?list.map(r=>`<div class="card" onclick="openR('${r.id}')"><h3>${esc(r.name)}</h3><div class="muted">${esc(r.kind||'')} · ${AREAS[r.area]||''}</div></div>`).join(''):'<div class="card muted">مفيش مطاعم متسجلة في المنطقة دي لسه.</div>'}
function setArea(a){area=a;localStorage.area=a;home()}
async function openR(id){cur=rests.find(r=>r.id===id);const {data}=await sb.from('menu_items').select('*').eq('restaurant_id',id).order('name');items=data||[];menu()}
function menu(){inCheckout=false;const r=cur;$('#app').innerHTML=`<button class="sec" onclick="home()">← رجوع</button><h2>${esc(r.name)}</h2><div class="muted">${esc(r.kind||'')}</div>
<div>${(r.phones||[]).map(p=>`<a class="btn sec" href="tel:${p}">📞 ${p}</a>`).join(' ')}</div>
${items.length?items.map(i=>`<div class="card row"><div><b>${esc(i.name)}</b> ${i.is_sample?'<span class="tag">عينة</span>':''}<div class="muted">${esc(i.description||'')}</div><b>${i.price} ج</b></div><div><button onclick="add('${i.id}',1)">+</button> <span>${cart.rid===r.id?(cart.lines[i.id]?.qty||0):0}</span> <button class="sec" onclick="add('${i.id}',-1)">−</button></div></div>`).join(''):'<div class="warn">المنيو لسه مضافش على التطبيق. تقدر تتصل بالمطعم، أو تكتب طلبك بنفسك وهنكلمك نأكدله.</div><button onclick="freeOrder()">اكتب طلبك بنفسك</button>'}`;bar()}
function add(id,d){const r=cur;if(cart.rid!==r.id){if(count()&&!confirm('السلة فيها طلب من مطعم تاني. تفضيها؟'))return;cart={rid:r.id,rname:r.name,lines:{}}}
const it=items.find(i=>i.id===id);const l=cart.lines[id]||{name:it.name,price:Number(it.price),qty:0,sample:it.is_sample};l.qty+=d;if(l.qty<=0)delete cart.lines[id];else cart.lines[id]=l;save();menu()}
function freeOrder(){cart={rid:cur.id,rname:cur.name,lines:{free:{name:'(طلب مكتوب بالنص)',price:0,qty:1}}};save();checkout()}
function checkout(){inCheckout=true;const free=cart.lines.free;
$('#app').innerHTML=`<button class="sec" onclick="home()">← رجوع</button><h2>تأكيد الطلب من ${esc(cart.rname)}</h2>
${Object.entries(cart.lines).filter(([k])=>k!=='free').map(([k,l])=>`<div class="row card"><span>${esc(l.name)} ${l.sample?'<span class="tag">عينة</span>':''} × ${l.qty}</span><b>${l.price*l.qty} ج</b></div>`).join('')}
${free?'<textarea id="ft" rows="3" placeholder="اكتب طلبك هنا"></textarea>':`<b>الإجمالي: ${total()} ج (من غير التوصيل)</b>`}
<input id="nm" placeholder="الاسم" value="${esc(localStorage.nm||'')}"><input id="ph" type="tel" placeholder="رقم موبايلك" value="${esc(localStorage.ph||'')}">
<select id="ar">${Object.entries(AREAS).map(([k,v])=>`<option value="${k}" ${k===area?'selected':''}>${v}</option>`).join('')}</select>
<textarea id="ad" rows="2" placeholder="العنوان بالتفصيل">${esc(localStorage.ad||'')}</textarea><input id="nt" placeholder="ملاحظات (اختياري)">
<div class="warn">الدفع كاش عند الاستلام. هيتفتح واتساب برسالة الطلب، اضغط إرسال.</div>
<button onclick="send()">إرسال الطلب على واتساب</button> <button class="sec red" onclick="cart={rid:null,rname:'',lines:{}};save();home()">إفراغ السلة</button>`;bar()}
async function send(){const g=i=>$('#'+i).value.trim();const nm=g('nm'),ph=g('ph'),ad=g('ad');if(!nm||!ph||!ad){alert('اكتب الاسم والموبايل والعنوان');return}
localStorage.nm=nm;localStorage.ph=ph;localStorage.ad=ad;const free=cart.lines.free;const ft=free?g('ft'):'';if(free&&!ft){alert('اكتب طلبك');return}
const lines=Object.entries(cart.lines).filter(([k])=>k!=='free').map(([k,l])=>`• ${l.name} × ${l.qty} = ${l.price*l.qty} ج`);
const t=free?0:total();
const msg=`🍽️ طلب جديد\nالمطعم: ${cart.rname}\n${free?'الطلب: '+ft:lines.join('\n')+'\nالإجمالي: '+t+' ج (من غير التوصيل)'}\nالدفع: كاش عند الاستلام\nالاسم: ${nm}\nالموبايل: ${ph}\nالمنطقة: ${AREAS[g('ar')]}\nالعنوان: ${ad}${g('nt')?'\nملاحظات: '+g('nt'):''}`;
await sb.from('orders').insert({customer_name:nm,customer_phone:ph,address:ad,area:g('ar'),restaurant_id:cart.rid,restaurant_name:cart.rname,items:free?[{free:ft}]:Object.values(cart.lines),total:t,notes:g('nt')});
cart={rid:null,rname:'',lines:{}};save();location.href='https://wa.me/'+CFG.wa+'?text='+encodeURIComponent(msg)}
init();if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
