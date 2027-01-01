const TKA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function getTok(){let t=localStorage.otk;if(!t||t.length<16){const a=new Uint8Array(20);crypto.getRandomValues(a);t=[...a].map(x=>TKA[x%32]).join('');localStorage.otk=t}return t}
function fmtTok(t){return t.replace(/(.{4})/g,'$1-').replace(/-$/,'')}
function restoreTok(){const v=(($('#rk')||{}).value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(v.length!==20){alert('الكود لازم يكون 20 حرف ورقم');return}localStorage.otk=v;loadOrders()}
const dtx=t=>/^\s*\d+\s*$/.test(t)?String(t).trim()+' دقيقة':esc(t);
const sb=supabase.createClient(CFG.url,CFG.key);const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const EM={'كشري':'🍚','مشويات':'🍖','مشاوي وكبابجي':'🍖','بيتزا وكريب':'🍕','بيتزا وفطائر':'🍕','فطائر':'🥟','كبدة وسقج':'🥘','كبده وسجق':'🥘','بيتزا':'🍕','سندوتشات':'🥙','حلويات':'🍰','فرايد تشيكن':'🍗','أسماك':'🐟','فول وطعمية':'🧆','شاورما':'🌯','أكل بيتي':'🍲','كريب':'🥞','كبدة ومخ':'🥘','مأكولات شامية':'🌯','مأكولات بحرية':'🦐','حلويات ومخبوزات':'🥐','بقالة':'🛒','خضار وفاكهة':'🥦','ألبان':'🥛','مشروبات':'🥤','منظفات':'🧴'};
const ST={new:'جديد',accepted:'المطعم قبل الطلب',preparing:'بيتحضر',ready:'جاهز، مستني مندوب',assigned:'مندوب في الطريق للمطعم',on_way:'في الطريق ليك',delivered:'اتسلم',rejected:'المطعم اعتذر',cancelled:'اتلغى',confirmed:'اتأكد'};
const stLabel=o=>o&&o.self_delivery?(o.status==='ready'?'جاهز، المطعم بيوصّلك بنفسه':o.status==='assigned'||o.status==='on_way'?'المطعم في الطريق ليك':(ST[o.status]||o.status)):(ST[o.status]||o.status);
let CUTS={c:0,r:0,d:0,rd:'exact'};const mkr=p=>{const n=Number(p)||0;return CUTS.rd==='pound_up'?Math.ceil(n*(100+CUTS.c)/100):Math.round(n*(100+CUTS.c))/100};const pd=p=>{const v=mkr(p);return (Math.abs(v-Math.round(v))<0.005)?String(Math.round(v)):v.toFixed(2)};window.pd=pd;window.mkr=mkr;window.CUTS=CUTS;
let rests=[],offers=[],area=localStorage.area||'',cat='',q='',cur=null,items=[],view='home',sec='',adT=null;
let PROMO_ON=false;
const normPhone=p=>{p=String(p||'').replace(/\D/g,'');if(p.indexOf('0020')===0)p=p.slice(4);else if(p.indexOf('20')===0&&p.length>11)p=p.slice(2);if(p.length===10&&p.indexOf('1')===0)p='0'+p;return /^01\d{9}$/.test(p)?p:null};
let cart=JSON.parse(localStorage.cart||'null')||{rid:null,rname:'',fee:0,min:0,lines:{}};
cart.fee=cart.fee||0;cart.min=cart.min||0;
const save=()=>localStorage.cart=JSON.stringify(cart);
const sub=()=>Object.values(cart.lines).reduce((a,l)=>a+l.price*l.qty,0);
const subBase=()=>Object.values(cart.lines).reduce((a,l)=>a+(l.base!=null?l.base:l.price)*l.qty,0);window.subBase=subBase;
const count=()=>Object.values(cart.lines).reduce((a,l)=>a+l.qty,0);
const num=v=>v==null||v===''?null:Number(v);
const letterBadge=r=>'<span style="font-weight:800;color:#c2410c;font-size:15px">'+esc(String((r.name||'').replace(/^مطعم\s*/,'').trim().charAt(0)))+'</span>';
const pic=(u,e)=>u?(String(u).indexOf('emoji:')===0?`<span class="e">${esc(String(u).slice(6))}</span>`:`<img src="${esc(u)}" loading="lazy" alt="">`):e;
let RR={};const rate=r=>RR[r.id]?'⭐ '+RR[r.id].avg_stars+' ('+RR[r.id].n+')':'';
async function loadAll(){try{return await Promise.all([sb.from('restaurants').select('*').order('name'),sb.from('offers').select('*').eq('active',true).order('created_at',{ascending:false}),sb.rpc('rest_ratings'),sb.from('menu_items').select('restaurant_id,name')])}catch(e){console.error('loadAll failed',e);return [{error:e},{data:[]},{data:[]},{data:[]}]}}
const SKC='<div class="skcard"><div class="skimg"></div><div class="skbody"><div class="skl w70"></div><div class="skl w45"></div></div></div>';
function skelList(n){return '<div class="skwrap">'+Array.from({length:n||4},function(){return SKC}).join('')+'</div>'}
window.skelList=skelList;
async function init(){try{const ap=document.getElementById('app');if(ap&&!ap.querySelector('.skcard'))ap.innerHTML=skelList(4)}catch(e){}let a,b,c,d,hit=false;try{const k=JSON.parse(sessionStorage.mkCache||'null');if(k&&Date.now()-k.t<60000){[a,b,c,d]=k.v;hit=true}}catch(e){}if(!hit){[a,b,c,d]=await loadAll();if(a.error){await new Promise(r=>setTimeout(r,1500));[a,b,c,d]=await loadAll()}if(!a.error){try{sessionStorage.mkCache=JSON.stringify({t:Date.now(),v:[a,b,c,d]})}catch(e){}}}try{const mm=await sb.rpc('get_cuts');if(!mm.error&&mm.data){CUTS={c:Number(mm.data.customer)||0,r:Number(mm.data.restaurant)||0,d:Number(mm.data.driver)||0,rd:mm.data.round||'exact'};window.CUTS=CUTS}}catch(e){CUTS={c:0,r:0,d:0}}IT={};((d&&d.data)||[]).forEach(x=>{(IT[x.restaurant_id]=IT[x.restaurant_id]||[]).push(x.name)});RR={};((c&&c.data)||[]).forEach(x=>RR[x.restaurant_id]=x);
if(a.error){$('#app').innerHTML='حصلت مشكلة في التحميل، جرّب تاني.';return}rests=(a.data||[]).filter(r=>r.active!==false);offers=(b.data||[]).filter(o=>o.active!==false&&o.approved!==false&&!!o.restaurant_id&&!!o.item_id&&(!o.starts_at||new Date(o.starts_at)<=new Date())&&(!o.ends_at||new Date(o.ends_at+'T23:59:59')>=new Date())).sort((x,y)=>((x.owner_email?1:0)-(y.owner_email?1:0))||((x.sort_order||0)-(y.sort_order||0)));try{const pe=await sb.rpc('promo_active');PROMO_ON=((pe&&pe.data)||0)>0}catch(x){PROMO_ON=false}if(!PROMO_ON&&cart.promo){cart.promo=null;save()}go('home');{const rp=new URLSearchParams(location.search).get('r');if(rp&&rests.find(x=>x.id===rp))openR(rp)}}
function go(v){if(window.__tk){clearInterval(window.__tk);window.__tk=null}var _tv=document.getElementById('tv');if(_tv){_tv.remove();document.body.style.overflow=''}view=v;window.__view=v;({home,rest:menu,cart:cartV,checkout,orders,help:helpV})[v]();nav();bar();window.scrollTo(0,0)}
function nav(){$('#nav').innerHTML=[['home','🏠','الرئيسية'],['orders','🧾','طلباتي'],['help','☎️','خدمة العملاء'],['cart','🛒','السلة'+(count()?' ('+count()+')':'')]].map(([k,i,t])=>`<button class="${view===k||(k==='home'&&view==='rest')||(k==='cart'&&view==='checkout')?'on':''}" onclick="go('${k}')"><i>${i}</i>${t}</button>`).join('')}
function bar(){$('#bar').innerHTML=count()&&view==='rest'?`<div class="cartbar" onclick="go('cart')"><span>🛒 أكمل الطلب (${count()})</span><b>${cart.lines.free?'طلب مكتوب':sub()+' ج'}</b></div>`:''}
function info(r){const u=t=>`<span style="opacity:.55">${t}</span>`;
const a=[];if(r.delivery_time)a.push('<span>⏱ '+dtx(r.delivery_time)+'</span>');a.push('<span>🛵 التوصيل حسب المنطقة</span>');if(num(r.min_order))a.push('<span>🧾 أقل طلب '+r.min_order+' ج</span>');if(r.hours)a.push('<span>🕒 '+esc(r.hours)+'</span>');return a.join('')}
function infoC(r){const fee=ownFee(r,area);const a=[];if(r.delivery_time)a.push('⏱ '+dtx(r.delivery_time));if(fee!=null)a.push(fee>0?'🛵 '+fee+' ج':'🚚 توصيل مجاني');if(num(r.min_order))a.push('🧾 أقل طلب '+r.min_order+' ج');if(r.hours)a.push('🕒 '+esc(r.hours));return a.length?a.join(' · '):'<span style="opacity:.55">التفاصيل لسه مش متاحة</span>'}
function infoSet(r){return r.delivery_time||r.open_time||num(r.delivery_fee)!=null||num(r.min_order)||r.hours}
const cairoMin=()=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());return (+p.find(x=>x.type==='hour').value%24)*60+ +p.find(x=>x.type==='minute').value};
const tmin=t=>{const m=/^(\d\d):(\d\d)/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
function inHours(r){const o=tmin(r.open_time),c=tmin(r.close_time);if(o==null||c==null||o===c)return true;const n=cairoMin();return o<c?(n>=o&&n<c):(n>=o||n<c)}
function isClosed(r){return r.is_open===false||!inHours(r)}
const t12=t=>{const m=tmin(t);if(m==null)return'';let h=Math.floor(m/60),mi=m%60;const ap=h>=12?'م':'ص';h=h%12||12;return h+(mi?':'+String(mi).padStart(2,'0'):'')+' '+ap};
const DEF_FEE=10;
function feeRaw(r,a){const v=ownFee(r,a);return v!=null?v:num(r.delivery_fee)}
function feeIsDef(r,a){return feeRaw(r,a)==null}
function feeFor(r,a){const v=feeRaw(r,a);return v==null?DEF_FEE:v}
function ownFee(r,a){const af=(r&&r.area_fees)||{};let v=(a&&af[a]!==undefined&&af[a]!==null&&af[a]!=='')?Number(af[a]):null;if(v==null&&r){if(a&&r.area&&a===r.area){v=r.fee_inside!=null?Number(r.fee_inside):null}else{v=r.fee_outside!=null?Number(r.fee_outside):null}}return (v!=null&&!isNaN(v))?v:null}
function cartFee(r){const v=ownFee(r,area);return v!=null?v:0}
function kinds(r){return (r.kind||'').split(/[،,]/).map(x=>x.trim()).filter(Boolean)}
let IT={};let mkS=localStorage.mkS==='market'?'market':'food';function inSec(r){return (r.section||'food')===mkS}function setSec(x){mkS=x;cat='';q='';localStorage.mkS=x;home()}
let FL={open:false,free:false,fav:false,top:false};const FV=()=>{try{return JSON.parse(localStorage.favs||'[]')}catch(e){return[]}};const isFav=id=>FV().includes(id);
function togFav(id){let f=FV();f=f.includes(id)?f.filter(x=>x!==id):[...f,id];localStorage.favs=JSON.stringify(f);list()}
let NEAR=null;
const hav=(a,b,c,d)=>{const R=6371,p=Math.PI/180;const x=Math.sin((c-a)*p/2)**2+Math.cos(a*p)*Math.cos(c*p)*Math.sin((d-b)*p/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(x)))};
const distOf=r=>(r.lat==null||r.lng==null||!NEAR)?1e9:hav(NEAR.lat,NEAR.lng,+r.lat,+r.lng);
function setFl(k){if(k==='near'){if(FL.near){FL.near=false;home();return}if(!navigator.geolocation){alert('المتصفح مش بيدعم تحديد الموقع');return}navigator.geolocation.getCurrentPosition(p=>{NEAR={lat:p.coords.latitude,lng:p.coords.longitude};FL.near=true;home()},()=>alert('ما قدرناش نحدد موقعك. فعّل الموقع من المتصفح وجرب تاني.'),{timeout:15000});return}FL[k]=!FL[k];home()}
function filt(){const qq=(q||'').trim();const out=rests.filter(r=>(!area||r.area===area)&&(!FL.open||!isClosed(r))&&(!FL.free||feeFor(r,area)===0)&&(!FL.fav||isFav(r.id))&&(qq?(r.name+' '+(r.kind||'')+' '+(IT[r.id]||[]).join(' ')).includes(qq):inSec(r)&&(!cat||kinds(r).includes(cat))));if(FL.near&&NEAR)out.sort((a,b)=>distOf(a)-distOf(b));else if(FL.top)out.sort((a,b)=>((RR[b.id]?+RR[b.id].avg_stars:0)-(RR[a.id]?+RR[a.id].avg_stars:0)));return out}
function home(){const as=Object.entries(AREAS);const inArea=rests.filter(r=>inSec(r)&&(!area||r.area===area));const cc={};inArea.forEach(r=>kinds(r).forEach(k=>cc[k]=(cc[k]||0)+1));const cs=Object.entries(cc).sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x[0]);
let lo=null;try{lo=JSON.parse(localStorage.lastOrd||'null')}catch(e){}if(lo&&!rests.find(x=>x.id===lo.rid))lo=null;
$('#app').innerHTML=`${lo?`<div class="card pad row"><span>🔁 آخر طلب: <b>${esc(lo.rname)}</b></span><button onclick='reorder(${JSON.stringify(lo.rid)},${JSON.stringify(JSON.stringify(lo.items))})'>اطلب تاني</button></div>`:''}${offers.length?`<div class="offers" id="ofs">${offers.map(o=>`<div class="offer" style="${o.image_url?`background-image:linear-gradient(0deg,rgba(0,0,0,.65),rgba(0,0,0,.1)),url('${esc(o.image_url)}');background-size:cover;background-position:center`:''}" onclick="${o.restaurant_id?`offerTap('${o.id}')`:''}"><b>${esc(o.title)}</b>${esc(o.subtitle||'')}${o.restaurant_id?'<span class="ofgo">اطلب العرض ←</span>':''}</div>`).join('')}</div><div class="dots" id="dts">${offers.map(()=>'<i></i>').join('')}</div>`:''}
<div id="topwrap"></div>

<div class="secsw"><button class="${mkS==='food'?'on':''}" onclick="setSec('food')">🍽️ مطاعم</button><button class="${mkS==='market'?'on':''}" onclick="setSec('market')">🛒 ماركت</button></div><div class="chips"><button class="chip ${!area?'on':''}" onclick="setArea('')">كل المناطق</button>${as.map(([k,v])=>`<button class="chip ${area===k?'on':''}" onclick="setArea('${k}')">${v}</button>`).join('')}</div>
<form role="search" class="srch" action="javascript:void(0)" onsubmit="return searchGo(event)"><input id="sq" type="search" enterkeyhint="search" autocomplete="off" placeholder="🔍 ابحث عن مطعم _ ماركت _ منتج" value="${esc(q)}" oninput="q=this.value;window.list()"></form>
<div class="fchips">${[['open','🟢 مفتوح دلوقتي'],...(rests.some(r=>feeFor(r,area)===0)?[['free','🚚 توصيل مجاني']]:[]),['near','📍 الأقرب ليك'],['top','⭐ الأعلى تقييم'],['fav','❤️ المفضلة']].map(([k,t])=>`<button class="chip ${FL[k]?'on':''}" onclick="setFl('${k}')">${t}</button>`).join('')}</div>
<div class="cats">${cs.map(k=>`<div class="cat ${cat===k?'on':''}" onclick="setCat('${k}')"><i>${EM[k]||'🍽️'}</i>${esc(k)}</div>`).join('')}</div><div id="l"></div>
<div class="warn">الدفع كاش عند الاستلام أو محفظة/إنستاباي (لو متاحة). بيانات المطاعم من الإنترنت وممكن تتغير.</div>`;list();startAd();renderTop()}
function searchGo(e){if(e&&e.preventDefault)e.preventDefault();const el=document.getElementById('sq');q=((el&&el.value)||'').trim();list();if(el&&el.blur)el.blur();return false}
function list(){const l=filt();$('#l').innerHTML=l.length?l.map(r=>`<div class="card rc" onclick="openR('${r.id}')"><div class="cv">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}<button class="fav" onclick="event.stopPropagation();togFav('${r.id}')">${isFav(r.id)?'❤️':'🤍'}</button></div><div class="in"><div class="logo">${pic(r.logo_url,letterBadge(r))}</div><div><h3>${esc(r.name)}</h3><div class="muted">${esc(r.kind||'')}${r.kind?' · ':''}${AREAS[r.area]||''}${distOf(r)<1e8?' · 📍 '+distOf(r).toFixed(1)+' كم':''}${rate(r)?' · '+rate(r):''}</div>${isClosed(r)?'<div><b style="color:#b91c1c">🔴 مقفول دلوقتي</b></div>':''}
<div class="meta">${infoC(r)}</div></div></div></div>`).join(''):'<div class="card pad muted">مفيش مطاعم مطابقة. جرّب منطقة أو قسم تاني.</div>'}
function setArea(a){area=a;cat='';localStorage.area=a;home()}
function setCat(k){cat=cat===k?'':k;home()}
let curOffer=null;
async function openR(id,oid){curOffer=oid?offers.find(o=>o.id===oid)||null:null;cur=rests.find(r=>r.id===id);if(!cur)return;const {data}=await sb.from('menu_items').select('*').eq('restaurant_id',id).eq('available',true).order('name');items=data||[];sec='';go('rest')}
function offerTap(oid){const o=offers.find(x=>x.id===oid);if(!o)return;offerOrder(o)}
async function offerOrder(o){
 if(!o||!o.restaurant_id){notify('العرض ده مش مربوط بمطعم لسه');return}
 const r=rests.find(x=>x.id===o.restaurant_id);
 if(!r){notify('المطعم مش متاح دلوقتي');return}
 const {data}=await sb.from('menu_items').select('*').eq('restaurant_id',o.restaurant_id).eq('available',true);
 const list=data||[];const it=o.item_id?list.find(i=>i.id===o.item_id):null;
 if(!it||!it.available||isClosed(r)){openR(o.restaurant_id,o.id);notify('العرض ده مش متاح دلوقتي — دي منيو المطعم');return}
 cur=r;items=list;sec='';
 cart={rid:r.id,rname:r.name,fee:cartFee(r),min:num(r.min_order)||0,lines:{}};
 const k=it.id+'|-1';
 cart.lines[k]={id:it.id,vi:-1,name:it.name,price:(o.price!=null?Number(o.price):Number(it.price)),qty:1,sample:it.is_sample};
 save();nav();bar();
 if(window.__auth){go('checkout')}else{go('cart');notify('العرض في سلتك — كمّل الطلب عشان يتبعت')}
}
function menu(){const r=cur;const groups={};items.forEach(i=>{(groups[i.section||'الأصناف']=groups[i.section||'الأصناف']||[]).push(i)});const names=Object.keys(groups).sort((a,b)=>(/^إضافات/.test(a)?1:0)-(/^إضافات/.test(b)?1:0));
const qtyOf=(id,vi)=>cart.rid===r.id?(cart.lines[id+'|'+vi]?.qty||0):0;
const closed=isClosed(r);const ctl=(i,vi)=>closed?'':`<div class="qty"><button class="sec" onclick="add('${i.id}',${vi},-1)">−</button><b>${qtyOf(i.id,vi)}</b><button onclick="add('${i.id}',${vi},1)">+</button></div>`;
$('#app').innerHTML=`<div class="hero">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}<button class="back sec" onclick="go('home')">رجوع →</button></div>
<div class="row" style="margin-top:10px"><div class="logo">${pic(r.logo_url,letterBadge(r))}</div><div style="flex:1"><h2 style="margin:0">${esc(r.name)}</h2><div class="muted">${esc(r.kind||'')}${r.kind?' · ':''}${AREAS[r.area]||''}</div></div></div>
<div class="meta" style="font-size:13px">${info(r)}</div>
${curOffer&&curOffer.restaurant_id===r.id?`<div class="offer" style="margin:8px 0;cursor:pointer;min-height:0" onclick="offerTap('${curOffer.id}')"><b>🎁 ${esc(curOffer.title)}</b>${esc(curOffer.subtitle||'')}</div>`:''}
${closed?`<div class="warn" style="background:#fee2e2;color:#991b1b">🔴 المطعم مقفول دلوقتي ومش بيستقبل طلبات.${r.is_open!==false&&r.open_time?' بيفتح الساعة '+t12(r.open_time)+'.':' جرّب بعدين.'}</div>`:''}${infoSet(r)?'':'<div class="warn">بيانات التوصيل لسه ما اتحددتش لمطعم ده. اتأكد من المطعم بالتليفون قبل الطلب.</div>'}<div style="margin:8px 0">${(r.phones||[]).map(p=>`<a class="btn sec" href="tel:${p}">📞 ${p}</a>`).join(' ')}</div>
${items.length?`<div class="secbar chips">${names.map((n,k)=>`<button class="chip" onclick="document.getElementById('s${k}').scrollIntoView({behavior:'smooth',block:'start'})">${esc(n)}</button>`).join('')}</div>
${names.map((n,k)=>`<h3 id="s${k}" style="margin:14px 4px 4px;scroll-margin-top:100px">${esc(n)}</h3><div class="card">${groups[n].map(i=>{const v=Array.isArray(i.variants)&&i.variants.length?i.variants:null;return `<div class="item" style="${v?'align-items:flex-start':''}"><div style="flex:1"><b>${esc(i.name)}</b><div class="muted">${esc(i.description||'')}</div>${v?v.map((x,vi)=>`<div class="row" style="margin-top:6px"><span>${esc(x.n)} · <b>${pd(x.p)} ج</b></span>${ctl(i,vi)}</div>`).join(''):`<div class="row" style="margin-top:6px"><b>${pd(i.price)} ج</b>${ctl(i,-1)}</div>`}</div>${pic(i.image_url,'')}</div>`}).join('')}</div>`).join('')}`
:'<div class="warn">المنيو لسه مضافش على التطبيق. تقدر تتصل بالمطعم، أو تكتب طلبك بنفسك.</div><button onclick="freeOrder()">اكتب طلبك بنفسك</button>'}`}
function add(id,vi,d){const r=cur;if(isClosed(r)){alert('المطعم مقفول دلوقتي');return}if(cart.rid!==r.id){if(d<0)return;if(count()&&!confirm('السلة فيها طلب من مطعم تاني. تفضيها؟'))return;cart={rid:r.id,rname:r.name,fee:cartFee(r),min:num(r.min_order)||0,lines:{}}}
const it=items.find(i=>i.id===id);const k=id+'|'+vi;const v=vi>=0?it.variants[vi]:null;const l=cart.lines[k]||{id,vi,name:it.name+(v?' - '+v.n:''),price:mkr(v?v.p:it.price),base:Number(v?v.p:it.price),qty:0,sample:it.is_sample};l.qty+=d;if(l.qty<=0)delete cart.lines[k];else cart.lines[k]=l;if(!count())cart.rid=null;save();menu();nav();bar()}
function freeOrder(){cart={rid:cur.id,rname:cur.name,fee:cartFee(cur),min:0,lines:{free:{name:'(طلب مكتوب بالنص)',price:0,qty:1}}};save();go('checkout')}
function cartV(){if(!count()){$('#app').innerHTML='<div class="card pad muted">السلة فاضية. اختار مطعم وضيف أصناف.</div>';return}
const free=cart.lines.free;$('#app').innerHTML=`<h2>سلتك من ${esc(cart.rname)}</h2><div class="card">${Object.entries(cart.lines).map(([k,l])=>`<div class="item"><div style="flex:1">${esc(l.name)}<div class="muted">${l.price?l.price+' ج':''}</div></div>${k==='free'?'':`<div class="qty"><button class="sec" onclick="cq('${k}',-1)">−</button><b>${l.qty}</b><button onclick="cq('${k}',1)">+</button></div>`}</div>`).join('')}</div>
${free?'':`<div class="card pad"><div class="row"><span>المجموع</span><b>${sub()} ج</b></div>${cart.fee?`<div class="row"><span>التوصيل</span><b>${feeIsDef((rests.find(x=>x.id===cart.rid)||{}),area)?'يبدأ من '+cart.fee+' ج':cart.fee+' ج'}</b></div><div class="row"><span>الإجمالي</span><b>${sub()+cart.fee} ج</b></div>`:'<div class="muted">التوصيل بيتحدد عند التأكيد</div>'}${cart.min&&subBase()<cart.min?`<div class="warn">أقل طلب ${cart.min} ج، ضيف ${cart.min-subBase()} ج كمان.</div>`:''}</div>`}
<button onclick="toCheckout()">متابعة للطلب</button> <button class="sec" onclick="clearCart()">إفراغ السلة</button>`}
function cq(k,d){const l=cart.lines[k];l.qty+=d;if(l.qty<=0)delete cart.lines[k];if(!count())cart.rid=null;save();go('cart')}
function clearCart(){cart={rid:null,rname:'',fee:0,min:0,lines:{}};save();go('cart')}
function toCheckout(){if(!window.__auth){needLogin();return}if(!cart.lines.free&&cart.min&&subBase()<cart.min){alert('أقل طلب '+cart.min+' ج');return}go('checkout')}
function needLogin(){try{alert('محتاج تسجل حسابك الأول عشان تكمل الطلب.')}catch(e){}localStorage.role='customer';custHome()}
async function applyPromo(){const c=$('#pc').value.trim(),ph=normPhone($('#ph').value.trim())||$('#ph').value.trim();if(!c)return;if(!ph){$('#pm').textContent='اكتب رقم موبايلك الأول عشان نتأكد إن الكود ينفع.';return}
const {data,error}=await sb.rpc('promo_check',{p_code:c,p_phone:ph});if(error||data!=='ok'){$('#pm').innerHTML='<span class="warn">'+esc(error?'حصلت مشكلة، جرّب تاني.':data)+'</span>';return}
const nm=$('#nm').value,ad=$('#ad').value;cart.promo=c;save();checkout();$('#ph').value=ph;$('#nm').value=nm;$('#ad').value=ad}
function checkout(){if(!count()){go('cart');return}const free=cart.lines.free;{const rr=rests.find(x=>x.id===cart.rid);if(rr&&!free)cart.fee=cartFee(rr);save()}
$('#app').innerHTML=`<h2>تأكيد الطلب من ${esc(cart.rname)}</h2>
${free?'<textarea id="ft" rows="3" placeholder="اكتب طلبك هنا"></textarea>':`<div class="card pad">${Object.values(cart.lines).map(l=>`<div class="row"><span>${esc(l.name)} × ${l.qty}</span><b>${l.price*l.qty} ج</b></div>`).join('')}${cart.fee?`<div class="row" id="feeRow"><span>التوصيل</span><b>${cart.promo?'<s>'+cart.fee+'</s> مجاني 🎁':cart.fee+' ج'}</b></div>`:''}<div class="row"><b>الإجمالي</b><b id="totRow">${sub()+(cart.promo?0:cart.fee)} ج</b></div></div>
${cart.fee&&PROMO_ON?`<div class="card pad"><div class="row"><input id="pc" placeholder="كود خصم (اختياري)" value="${esc(cart.promo||'')}" ${cart.promo?'disabled':''}>${cart.promo?'<button class="sec" onclick="cart.promo=null;save();checkout()">شيل الكود</button>':'<button onclick="applyPromo()">تطبيق</button>'}</div><div id="pm" class="muted">${cart.promo?'✅ كود الخصم متفعّل: توصيل مجاني':''}</div></div>`:''}`}
<input id="nm" placeholder="الاسم" value="${esc(localStorage.nm||'')}"><input id="ph" type="tel" placeholder="رقم موبايلك" value="${esc(localStorage.ph||'')}" onchange="loadPts()" oninput="clearTimeout(window.__pt);window.__pt=setTimeout(loadPts,700)">
<select id="ar" onchange="areaChg(this.value)">${Object.entries(AREAS).map(([k,v])=>`<option value="${k}" ${k===area?'selected':''}>${v}</option>`).join('')}</select>
<textarea id="ad" rows="2" placeholder="العنوان بالتفصيل">${esc(localStorage.ad||'')}</textarea><input id="nt" placeholder="ملاحظات (اختياري)" value="${esc(window.__nt||'')}">
<div class="card pad"><b>⏰ وقت التوصيل</b><select id="sch" onchange="schChg(this.value)"><option value="0">دلوقتي (أسرع وقت)</option><option value="30">بعد نص ساعة</option><option value="60">بعد ساعة</option><option value="120">بعد ساعتين</option><option value="custom">وقت محدد…</option></select><div id="schx"></div></div>
<div class="card pad" id="pts"><div class="muted">جاري حساب نقاطك…</div></div>
<div class="muted" style="margin-top:6px">📍 حدد موقعك على الخريطة (اختياري لكن بيسرّع التوصيل)</div><div id="map" style="height:220px;border-radius:12px;margin:6px 0"></div><button class="sec" type="button" onclick="myLoc()">📍 استخدم موقعي الحالي</button><div id="ms" class="muted"></div>
<h3 style="margin:10px 0 4px">طريقة الدفع</h3><div id="pmx"></div><div class="warn">أول ما تدوس «تأكيد الطلب» الطلب بيتسجل ويوصل للمطعم على طول، وبعدها بيفتح واتساب برسالة فيها تفاصيل الطلب — ابعتها لو عايز.</div>
<button onclick="send()">✅ تأكيد الطلب</button> <button class="sec" onclick="go('cart')">رجوع للسلة</button>`;initMap();loadPM();loadPts()}
let PM=[],pay='cash';
async function loadPM(){pay='cash';const {data}=await sb.from('payment_methods').select('*').eq('active',true).order('sort_order');PM=data||[];drawPM()}
function drawPM(){const el=$('#pmx');if(!el)return;const cur=PM.find(m=>String(m.id)===String(pay));
el.innerHTML=`<label class="row" style="gap:8px"><input type="radio" name="pm" style="width:auto" ${pay==='cash'?'checked':''} onchange="pay='cash';drawPM()"> 💵 كاش عند الاستلام</label>`+PM.map(m=>`<label class="row" style="gap:8px"><input type="radio" name="pm" style="width:auto" ${String(pay)===String(m.id)?'checked':''} onchange="pay='${m.id}';drawPM()"> 📱 ${esc(m.label)}</label>`).join('')
+(cur?`<div class="card pad"><div>حوّل المبلغ على: <b dir="ltr">${esc(cur.account)}</b> <button type="button" class="sec" onclick="navigator.clipboard&&navigator.clipboard.writeText('${esc(cur.account)}');this.textContent='اتنسخ ✔'">نسخ الرقم</button></div>${cur.note?`<div class="muted">${esc(cur.note)}</div>`:''}<div class="muted">بعد التحويل اكتب رقم العملية أو آخر 4 أرقام من رقم موبايلك اللي حولت منه، وابعت سكرين التحويل في واتساب مع الطلب. الطلب بيتأكد لما الإدارة تتأكد من الدفع.</div><input id="pr" placeholder="رقم العملية / المرجع"></div>`:'');}
let plat=null,plng=null,mp=null,mk=null;
function setPin(la,ln,z){plat=la;plng=ln;if(!mp)return;if(mk)mk.setLatLng([la,ln]);else{mk=L.marker([la,ln],{draggable:true}).addTo(mp);mk.on('dragend',()=>{const p=mk.getLatLng();plat=p.lat;plng=p.lng})}if(z)mp.setView([la,ln],z);$('#ms').textContent='✔ الموقع اتحدد (تقدر تسحب الدبوس)'}
function needLeaflet(cb){if(window.L){try{cb&&cb()}catch(e){}return}window.__lfQ=window.__lfQ||[];if(cb)window.__lfQ.push(cb);if(window.__lfP)return;window.__lfP=1;
 var l=document.createElement('link');l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(l);
 var sc=document.createElement('script');sc.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';sc.onload=function(){window.__lfP=2;var q=window.__lfQ||[];window.__lfQ=[];q.forEach(function(f){try{f()}catch(e){}})};
 sc.onerror=function(){window.__lfP=0};document.head.appendChild(sc)}
function initMap(){plat=plng=null;mk=null;mp=null;if(!$('#map'))return;if(!window.L){needLeaflet(function(){initMap()});$('#map').innerHTML='<div class="muted" style="padding:18px;text-align:center">بنحمّل الخريطة…</div>';return}
mp=L.map('map').setView([30.13,31.33],12);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(mp);mp.on('click',e=>setPin(e.latlng.lat,e.latlng.lng))}
function myLoc(){if(!navigator.geolocation){alert('المتصفح مش بيدعم تحديد الموقع');return}navigator.geolocation.getCurrentPosition(p=>setPin(p.coords.latitude,p.coords.longitude,16),()=>alert('ما قدرناش نحدد موقعك. اضغط على الخريطة بإيدك.'),{enableHighAccuracy:true,timeout:15000})}
function areaChg(v){const g=i=>($('#'+i)||{}).value||'';if(g('nm'))localStorage.nm=g('nm').trim();if(g('ph'))localStorage.ph=g('ph').trim();if(g('ad'))localStorage.ad=g('ad').trim();window.__nt=g('nt');area=v;localStorage.area=v;checkout()}
let PT=null,usePts=false,schAt=null;
function schChg(v){schAt=null;const x=$('#schx');if(!x)return;if(v==='custom'){x.innerHTML='<input type="time" id="scht" onchange="schSet()">'}else x.innerHTML=''}
function schSet(){const t=$('#scht').value;if(!t){schAt=null;return}const d=new Date();const a=t.split(':');d.setHours(+a[0],+a[1],0,0);if(d.getTime()<Date.now()+20*60000)d.setDate(d.getDate()+1);schAt=d.toISOString();$('#schx').innerHTML='<div class="muted">✔ التوصيل '+d.toLocaleString('ar-EG-u-nu-latn')+'</div>'}
async function loadPts(){const el=$('#pts');if(!el)return;const ph=normPhone((($('#ph')||{}).value||localStorage.ph||''));if(!ph){el.innerHTML='<div class="muted">اكتب رقم موبايلك عشان نشوف نقاطك.</div>';PT=null;return}
 const {data}=await sb.rpc('my_points',{p_token:getTok(),p_phone:ph});if(!data||!data.ok){el.innerHTML='';return}PT=data;const av=data.available||0;
 el.innerHTML=`<div class="row"><b>🎁 نقاطك</b><span>${data.delivered} نقطة · باقي ${data.to_next} للتوصيل المجاني</span></div>`+(av>=10&&cart.fee>0&&!cart.promo?`<label class="row" style="gap:8px"><input type="checkbox" style="width:auto" ${usePts?'checked':''} onchange="setPts(this.checked)"> استخدم 10 نقاط → التوصيل مجاني (عندك ${av} نقطة)</label>`:'')}
function setPts(v){usePts=v;const fr=$('#feeRow'),tr=$('#totRow');if(fr)fr.innerHTML='<span>التوصيل</span><b><s>'+cart.fee+'</s> مجاني 🎁 (نقاط)</b>';if(tr)tr.textContent=sub()+' ج'}
function toast(t){var d=document.getElementById('__toast');if(!d){d=document.createElement('div');d.id='__toast';d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:90px;background:#111827;color:#fff;padding:12px 16px;border-radius:12px;font-size:15px;z-index:99999;max-width:90vw;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.3);direction:rtl';document.body.appendChild(d)}d.textContent=t;d.style.display='block';clearTimeout(window.__toastT);window.__toastT=setTimeout(function(){d.style.display='none'},4200)}
function notify(t){var el=document.getElementById('ckmsg');if(el){el.textContent=t;el.style.display='block';try{el.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}}else{toast(t)}}
function badField(id,msg){var el=document.getElementById(id);if(el){el.classList.add('inv');try{el.scrollIntoView({behavior:'smooth',block:'center'});el.focus({preventScroll:true})}catch(e){}}notify(msg);return false}
async function send(){const g=i=>$('#'+i).value.trim();if(!cart||!cart.rid||!cart.rname)return notify('اختار مطعم الأول قبل ما تبعت الطلب');if(!Object.keys(cart.lines||{}).length)return notify('السلة فاضية — اختار صنف من المنيو الأول');const nm=g('nm'),ad=g('ad');let ph=g('ph');document.querySelectorAll('.inv').forEach(function(e){e.classList.remove('inv')});if(!nm)return badField('nm','اكتب اسمك');if(!ph)return badField('ph','اكتب رقم موبايلك');ph=normPhone(ph)||'';if(!/^01[0125]\d{8}$/.test(ph))return badField('ph','رقم الموبايل لازم 11 رقم ويبدأ بـ 01، مثال 01012345678');if(!ad)return badField('ad','اكتب عنوانك بالتفصيل');
localStorage.nm=nm;localStorage.ph=ph;localStorage.ad=ad;const pm=PM.find(m=>String(m.id)===String(pay));const pr=pm&&$('#pr')?$('#pr').value.trim():'';if(pm&&!pr){notify('اكتب رقم العملية أو المرجع بعد التحويل');return}const free=cart.lines.free;const ft=free?g('ft'):'';if(free&&!ft){notify('اكتب طلبك');return}
const sp=((typeof g==='function'?(g('sp')||''):'')).trim();const lines=Object.entries(cart.lines).filter(([k])=>k!=='free').map(([k,l])=>`• ${l.name} × ${l.qty} = ${l.price*l.qty} ج`);const sv=($('#sch')||{}).value||'0';if(sv&&sv!=='custom'&&+sv>0)schAt=new Date(Date.now()+(+sv)*60000).toISOString();else if(sv==='0')schAt=null;
const pf=cart.promo&&!free&&cart.fee>0;const up=usePts&&!free&&cart.fee>0&&!pf;const t=free?0:sub()+((pf||up)?0:cart.fee);const tSrv=free?0:sub()+cart.fee;
const msg=`🍽️ طلب جديد\nالمطعم: ${cart.rname}\n${free?'الطلب: '+ft:lines.join('\n')+(cart.fee?'\nالتوصيل: '+((pf||up)?(pf?'مجاني (كود '+cart.promo+')':'مجاني (نقاط)'):cart.fee+' ج'):'')+'\nالإجمالي: '+t+' ج'}\nالدفع: ${pm?pm.label+' (مرجع: '+pr+') - ابعت سكرين التحويل هنا':'كاش عند الاستلام'}\nالاسم: ${nm}\nالموبايل: ${ph}${plat!=null?'\nالموقع: https://maps.google.com/?q='+plat.toFixed(6)+','+plng.toFixed(6):''}${schAt?'\n⏰ وقت التوصيل: '+new Date(schAt).toLocaleString('ar-EG-u-nu-latn'):''}\nالمنطقة: ${AREAS[g('ar')]}\nالعنوان: ${ad}${sp?'\nطلب خاص: '+sp:''}${g('nt')?'\nملاحظات: '+g('nt'):''}`;
const {error:oe}=await sb.from('orders').insert({promo_code:pf?cart.promo:null,use_points:up,scheduled_for:schAt,customer_name:nm,customer_phone:ph,address:ad,area:g('ar'),restaurant_id:cart.rid,restaurant_name:cart.rname,items:free?[{free:ft}]:[...Object.values(cart.lines),...(sp?[{free:'طلب خاص: '+sp}]:[])],total:tSrv,notes:g('nt'),lat:plat,lng:plng,payment_method:pm?pm.label:'cash',payment_ref:pm?pr:null,owner_token:getTok(),...((!pf&&!up&&!free&&cart.fee>0)?{delivery_fee:cart.fee,fee_quoted:true,fee_locked:true}:{})});
if(oe&&/restaurant_closed/.test(oe.message||'')){notify('المطعم قفل دلوقتي ومش بيستقبل طلبات. جرّب بعدين.');return}
if(oe&&pf&&/promo_used/.test(oe.message||'')){notify('كود التوصيل المجاني ده اتستخدم برقمك قبل كده. اتشال من الطلب — راجع الإجمالي وابعت تاني.');cart.promo=null;save();checkout();return}
if(oe&&pf&&/promo_first/.test(oe.message||'')){notify('الكود ده لأول طلب بس، ورقمك طلب قبل كده. اتشال من الطلب — راجع الإجمالي وابعت تاني.');cart.promo=null;save();checkout();return}
if(oe&&pf&&/promo_phone/.test(oe.message||'')){notify('اكتب رقم موبايل مصري صح (11 رقم يبدأ بـ 01) عشان الكود ينفع.');return}
if(oe&&/points_low/.test(oe.message||'')){notify('نقاطك مش كفاية للتوصيل المجاني. كل 10 طلبات مستلمة = توصيل مجاني.');usePts=false;checkout();return}
if(oe&&/too_many/.test(oe.message||'')){notify('انت عملت 3 طلبات في آخر ساعة. استنى شوية وجرب تاني، أو كلّم خدمة العملاء.');return}
if(oe&&pf&&/promo_invalid/.test(oe.message||'')){notify('كود الخصم مبقاش صالح (اتستخدم أو خلّص). اتشال من الطلب، راجع الإجمالي وابعت تاني.');cart.promo=null;save();checkout();return}
if(oe){notify('مش قادرين نسجل الطلب دلوقتي. جرّب تاني بعد شوية، ولو كرر معاك كلّم خدمة العملاء.');return}
let newId=null;try{const {data:mo}=await sb.rpc('my_orders',{p_token:getTok()});newId=(mo&&mo[0]&&mo[0].id)||null}catch(e){}
if(!free){try{localStorage.lastOrd=JSON.stringify({rid:cart.rid,rname:cart.rname,items:Object.values(cart.lines)})}catch(e){}}cart={rid:null,rname:'',fee:0,min:0,lines:{}};save();try{document.getElementById('ckmsg')&&(document.getElementById('ckmsg').style.display='none')}catch(e){}$('#app').innerHTML='<div class="t5card t5done"><h3>✅ الطلب اتسجل</h3><div class="t5muted">الطلب وصل للمطعم. تقدر تتابع حالته من «طلباتي» في أي وقت.</div>'+supRow()+(newId?'<button class="t5go" style="width:100%;margin-top:12px" onclick="track('+newId+')">🗺️ تابع طلبك دلوقتي</button>':'')+'<a class="t5go" style="display:block;text-align:center;text-decoration:none;margin-top:12px" href="https://wa.me/'+CFG.wa+'?text='+encodeURIComponent(msg)+'">📲 ابعت تفاصيل الطلب على واتساب</a><button class="t5sec" style="margin-top:8px;width:100%" onclick="go(\'orders\')">طلباتي</button></div>';nav();bar()}
const SUP=()=>((window.CFG&&CFG.tel)||'01099508616');
const supRow=()=>{const p=SUP();return p?'<div class="row" style="margin-top:6px"><span>☎️ خدمة العملاء: <a href="tel:'+esc(p)+'">'+esc(p)+'</a></span><a class="btn" href="https://wa.me/'+esc((window.CFG&&CFG.wa)||('2'+p.replace(/\D/g,'')))+'">واتساب</a></div>':''};
async function helpV(){$('#app').innerHTML='<h2>☎️ خدمة العملاء</h2><div class="muted"><a href="about.html">عن التطبيق وشروط الإلغاء</a> · <a href="privacy.html">الخصوصية</a></div><div class="card pad"><b>كلّم خدمة العملاء</b>'+supRow()+'<div class="muted">لو عندك مشكلة في طلب أو استفسار، كلّمنا على الرقم ده أو ابعت شكوى تحت.</div></div><div id="ag">'+skelList(2)+'</div>';
const {data}=await sb.from('support_agents').select('id,name,phone,busy').eq('active',true).order('id');const ag=data||[];
$('#ag').outerHTML=(ag.length?`<div class="card">${ag.map(x=>`<div class="item"><div style="flex:1"><b>${esc(x.name)}</b> ${x.busy?'<span class="tag">مشغول</span>':'<span class="tag">متاح</span>'}<div class="muted">${esc(x.phone)}</div></div><a class="btn sec" href="tel:${esc(x.phone)}">📞 اتصل</a> <a class="btn" href="https://wa.me/2${esc(String(x.phone).replace(/\D/g,''))}">واتساب</a></div>`).join('')}</div><div class="muted">لو رقم مشغول، جرّب اللي بعده. أو ابعت شكوى تحت وهتتوزع على رقم متاح.</div>`:'<div class="card pad muted">مفيش أرقام مباشرة متاحة دلوقتي. ابعت شكواك من النموذج اللي تحت وهنرد عليك في أقرب وقت.</div>')+`<div class="card pad"><h3>ابعت شكوى أو استفسار</h3><input id="cn" placeholder="الاسم" value="${esc(localStorage.nm||'')}"><input id="cp" type="tel" placeholder="رقم موبايلك" value="${esc(localStorage.ph||'')}"><input id="co" placeholder="رقم الطلب (لو في)"><textarea id="cm" rows="3" placeholder="اكتب شكواك"></textarea><button onclick="sendC()">إرسال</button><div id="cr"></div></div>`}
async function sendC(){const g=i=>$('#'+i).value.trim();const nm=g('cn'),ph=g('cp'),m=g('cm');if(!ph||!m){alert('اكتب رقم موبايلك والشكوى');return}
const {data,error}=await sb.rpc('submit_complaint',{p_name:nm,p_phone:ph,p_order:g('co'),p_msg:m});if(error){$('#cr').innerHTML='<div class="warn">حصلت مشكلة، جرّب تاني.</div>';return}
const txt=encodeURIComponent(`شكوى رقم ${data.id}\nالاسم: ${nm}\nالموبايل: ${ph}${g('co')?'\nالطلب: '+g('co'):''}\n${m}`);const num=data.agent_phone?'2'+String(data.agent_phone).replace(/\D/g,''):CFG.wa;
$('#cr').innerHTML=`<div class="card pad">✔ اتسجلت شكوى رقم ${data.id}${data.agent_name?' وتوزعت على '+esc(data.agent_name):''}.<br><a class="btn" href="https://wa.me/${num}?text=${txt}">ابعتها على واتساب ${data.agent_name?esc(data.agent_name):''}</a></div>`;$('#cm').value=''}
function notifyCard(){ if(!('Notification' in window)) return ''; if(Notification.permission!=='default') return ''; if(localStorage.nSkip==='1') return '';
 return '<div class="card pad" style="background:#eff6ff"><b>🔔 خليك عارف أول ما طلبك يتحرك</b><div class="muted" style="margin:6px 0">لو وافقت على الإشعارات هنبلغك على جهازك أول ما المطعم يقبل الطلب، وأول ما المندوب يطلعلك. مش بنبعت إشعارات تانية.</div><div class="row"><button onclick="nperm()">فعّل الإشعارات</button><button class="sec" onclick="localStorage.nSkip=\'1\';orders()">مش دلوقتي</button></div></div>'; }
async function nperm(){ try{ const p=await Notification.requestPermission(); if(p==='granted'){ try{new Notification('تم تفعيل الإشعارات ✅',{body:'هنبلغك أول ما حالة طلبك تتغير.'})}catch(e){} } }catch(e){} orders(); }
function pricingBox(o){if(!o||!['new','ready','assigned'].includes(o.status)||o.self_delivery)return '';return `<div id="pb_${o.id}" class="muted">بيتحدد سعر التوصيل…</div>`}
async function fillPricing(list){for(const o of list){if(!['new','ready','assigned'].includes(o.status)||o.self_delivery)continue;const el=document.getElementById('pb_'+o.id);if(!el)continue;
 const {data}=await sb.rpc('order_pricing_state',{p_id:o.id,p_token:getTok()});
 if(!data||!data.ok){el.innerHTML='<div class="muted">مش قادرين نجيب سعر التوصيل دلوقتي.</div>';continue}
 const st={order_id:o.id,fee:data.locked||data.quoted?Number(data.fee):0,locked:data.locked,min:data.min,max:data.max,until:data.locked?null:data.pricing_until};
 el.innerHTML=feeBoxHtml(st);if(st.until)cdStart(o.id,st.until);
 const tr=document.getElementById('tot_'+o.id);
 if(tr){if(data.locked||data.quoted){tr.innerHTML=Number(data.total).toFixed(2).replace(/\.00$/,'')+' ج'}else{tr.innerHTML=Number(data.food).toFixed(2).replace(/\.00$/,'')+' ج <span class="muted" style="font-weight:400;font-size:13px">أكل — التوصيل بيتحدد</span>'}}}}
async function orders(){var _tv=document.getElementById('tv');if(_tv){_tv.remove();document.body.style.overflow=''}$('#app').innerHTML=`<h2>طلباتي</h2><div id="ptstrip"></div>${notifyCard()}<div id="ol">${skelList(3)}</div><div class="card pad" id="keybox"></div>`;keyBox();loadOrders();ptsStrip()}
function keyBox(){const el=$('#keybox');if(!el)return;el.innerHTML=`<b>🔑 كود حسابك</b><div class="muted" style="margin:4px 0">طلباتك مربوطة بالجهاز ده بكود سري، ومحدش يقدر يشوفها بمعرفة رقمك. لو غيّرت الموبايل أو مسحت بيانات المتصفح هتحتاج الكود ده. احفظه ومتبعتوش لحد.</div><div id="kshow"><button class="sec" onclick="showKey()">إظهار الكود</button></div><div class="muted" style="margin:10px 0 4px">عندك كود من جهاز تاني؟</div><input id="rk" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" dir="ltr" style="text-align:center"><button onclick="restoreTok()">استرجاع طلباتي</button>`}
function showKey(){const t=getTok();$('#kshow').innerHTML=`<div dir="ltr" style="font:700 17px monospace;letter-spacing:1px;text-align:center;padding:10px;background:#f5f5f4;border-radius:10px;user-select:all">${fmtTok(t)}</div><button class="sec" onclick="navigator.clipboard&&navigator.clipboard.writeText('${t}').then(()=>alert('اتنسخ'))">نسخ الكود</button>`}
const OSTEP=[['new','اتعمل'],['accepted','المطعم قبل'],['preparing','بيتحضر'],['ready','جاهز'],['assigned','مع المندوب'],['on_way','في الطريق'],['delivered','اتسلم']];
function lateLine(d){try{const e=d&&d.eta_at?new Date(d.eta_at).getTime():0;if(!e)return '';if(['delivered','cancelled','rejected'].indexOf(d.status)>=0)return '';if(Date.now()<e+600000)return '';return '<div class="warn"><b>⏰ طلبك متأخر</b> عن الوقت المتوقع. لو حابب تطمن كلّم خدمة العملاء على <a href="tel:01099508616">01099508616</a>.</div>'}catch(x){return ''}}
function statusBar(st,self){if(st==='rejected'||st==='cancelled')return '';const i=OSTEP.findIndex(x=>x[0]===st);if(i<0)return '';const LB=k=>self&&k===4?'خرج من المطعم':(self&&k===3?'جاهز':OSTEP[k][1]);return '<div style="display:flex;gap:4px;margin:8px 0;direction:rtl">'+OSTEP.map((x,k)=>'<div style="flex:1;text-align:center;font-size:10px;color:'+(k<=i?'#c2410c':'#a8a29e')+'"><div style="height:5px;border-radius:3px;background:'+(k<=i?'#c2410c':'#e7e5e4')+';margin-bottom:3px"></div>'+LB(k)+'</div>').join('')+'</div>'}
async function ptsStrip(){const el=document.getElementById('ptstrip');if(!el)return;const ph=localStorage.ph;if(!ph){el.innerHTML='';return}try{const {data}=await sb.rpc('my_points',{p_token:getTok(),p_phone:ph});if(!data||!data.ok){el.innerHTML='';return}if(!data.delivered){el.innerHTML='<div class="card pad muted" style="font-size:13px">🎁 كل 10 طلبات مستلمة = توصيل مجاني — نقاطك هتبان هنا أول ما تخلص أول طلب.</div>';return}const av=data.available||0;el.innerHTML='<div class="card pad row" style="gap:8px;flex-wrap:wrap"><span>🎁 نقاطك</span><b>'+data.delivered+' نقطة</b><span class="muted">'+(av>=10?('عندك '+av+' نقطة — تقدر تخلي التوصيل مجاني في الطلب الجاي'):('باقي '+data.to_next+' للتوصيل المجاني'))+'</span></div>'}catch(e){el.innerHTML=''}}
async function loadOrders(){const {data,error}=await sb.rpc('my_orders',{p_token:getTok()});window.ORD=data||[];if((data||[]).length&&localStorage.hasPw!=='1')pwHint();
const ol=$('#ol');if(!ol)return;ol.innerHTML=error?'<div class="warn">حصلت مشكلة، جرّب تاني.</div>':(data||[]).length?data.map(o=>`<div class="card pad"><div class="row"><b>${esc(o.restaurant_name)}</b><span class="tag">${stLabel(o)}</span></div>${typeof etaLine==='function'?etaLine(o):''}${lateLine(o)}<div class="muted">${new Date(o.created_at).toLocaleString('ar-EG-u-nu-latn')}</div>${statusBar(o.status,o.self_delivery)}${pricingBox(o)}
<div class="muted">${(o.items||[]).map(i=>i.free?esc(i.free):esc(i.name)+' × '+i.qty).join('، ')}</div>${o.status==='delivered'&&!o.rest_stars&&o.cust_confirm!=='not_received'?rateBox(o.id,o.self_delivery):o.rest_stars?`<div>⭐ تقييمك: ${o.rest_stars}/5</div>`:''}${o.status==='delivered'?(o.cust_confirm==='received'?'<div><b style="color:#15803d">✅ أكدت إنك استلمت الطلب</b></div>':o.cust_confirm==='not_received'?'<div class="warn">❌ بلّغت إنك ماستلمتش. الإدارة هتتواصل معاك.</div>':`<div class="row"><span>استلمت طلبك؟</span><button onclick="cconf(${o.id},'received')">✅ استلمت</button><button class="sec" onclick="cconf(${o.id},'not_received')">❌ ماستلمتش</button></div>`):''}${o.self_delivery?'<div class="muted">🛵 المطعم بيوصّلك بنفسه</div>':''}${o.status==='new'||o.status==='ready'?`<div class="row"><span class="muted">لسه ماحدش استلم الطلب</span><button class="red" onclick="cancelOrd(${o.id})">❌ إلغاء الطلب</button></div>`:''}${['new','ready','assigned','on_way'].includes(o.status)?`<div class="row"><button class="sec" onclick="track(${o.id})">🗺️ تتبع الطلب</button></div>`:''}<div class="row"><button class="sec" onclick="waStat(${o.id})">📲 ابعتلي حالة الطلب واتساب</button></div>${(()=>{const rr=rests.find(r=>r.id===o.restaurant_id);const ph=rr&&rr.phones&&rr.phones[0];return ph?`<div class="row"><a class="sec" style="display:inline-block;padding:8px 12px;border-radius:10px;background:#f5f5f4;color:#44403c;text-decoration:none" href="tel:${esc(ph)}">📞 اتصل بالمطعم (${esc(ph)})</a></div>`:""})()}<div class="row"><b id="tot_${o.id}">${['new','ready'].includes(o.status)?'…':o.total+' ج'}</b>${o.items&&o.items[0]&&!o.items[0].free?`<button onclick='reorder(${JSON.stringify(o.restaurant_id)},${JSON.stringify(JSON.stringify(o.items))})'>اطلب تاني</button>`:''}</div></div>`).join(''):'<div class="card pad muted">لسه مفيش طلبات على الجهاز ده. لو طلبت من جهاز تاني، دخّل كود حسابك تحت.</div>';fillPricing(data||[])}
const stars=id=>`<select id="${id}">${[5,4,3,2,1].map(n=>`<option value="${n}">${'★'.repeat(n)}${'☆'.repeat(5-n)}</option>`).join('')}</select>`;
const rateBox=(id,self)=>`<div class="card pad" style="background:#fffbeb"><b>قيّم طلبك</b><div class="row"><span>الأكل والمطعم</span>${stars('rs'+id)}</div>${self?'':'<div class="row"><span>المندوب</span>'+stars('ds'+id)+'</div>'}<input id="rc${id}" maxlength="300" placeholder="تعليق (اختياري)"><button onclick="rateIt(${id})">ابعت التقييم</button></div>`;
// مسار المندوب للعميل: خط مستقيم دلوقتي. لو احتجنا توجيه على الشوارع بعدين، بنغيّر الدالة دي لوحدها (بترجع مصفوفة [lat,lng]).
function routePts(from,to){return [from,to]}
function pvSteps(st){
  var box=document.getElementById('tsteps'); if(!box) return;
  var order=['new','ready','assigned','on_way','delivered'];
  var labels={'new':'اتأكد','ready':'المطعم بيجهز','assigned':'مع المندوب','on_way':'في الطريق','delivered':'وصل'};
  var i=order.indexOf(st); if(i<0) i=0;
  box.innerHTML=order.slice(0,4).map(function(k,n){
    var cls = n<i ? 'done' : (n===i ? 'on' : '');
    return '<div class="pvs '+cls+'"><i></i><span>'+labels[k]+'</span></div>';
  }).join('');
}
async function track(id){window.__view='track';if(window.__tk){clearInterval(window.__tk);window.__tk=null}
window.__fitted=0;window.__tk2='';
var oldv=document.getElementById('tv');if(oldv)oldv.remove();
var tv=document.createElement('div');tv.id='tv';
tv.style.cssText='position:fixed;inset:0;z-index:99998;background:#fff;overflow:hidden;direction:rtl';document.body.style.overflow='hidden';
tv.innerHTML='<div id="tmap" style="position:absolute;inset:0;z-index:1"></div>'+
'<button id="tback" style="position:absolute;bottom:215px;inset-inline-start:12px;z-index:500;border:0;background:#fff;border-radius:12px;padding:9px 14px;box-shadow:0 2px 10px rgba(0,0,0,.2);font:inherit;font-weight:700;cursor:pointer;color:#1c1917">‹ رجوع</button>'+
'<div id="tsheet" style="position:absolute;left:0;right:0;bottom:0;z-index:400;background:#fff;border-radius:20px 20px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.16);padding:12px 14px calc(14px + env(safe-area-inset-bottom));display:grid;gap:7px">'+
'<div class="row" style="justify-content:space-between;align-items:center"><b id="trest" style="font-size:15px"></b><span id="tstat" class="tag"></span></div>'+
'<div id="tsteps" class="pvsteps"></div>'+
'<div class="row" style="justify-content:space-between;align-items:baseline"><span style="font-size:15px">🛵 هيوصلك في</span><b id="tarrive" style="font-size:22px">—</b></div>'+
'<div id="tdist" class="muted" style="font-size:13px"></div>'+
'<div id="tdrv" style="font-size:14px"></div>'+
'<div id="tbtns" class="row" style="gap:8px"></div>'+
'<div id="tupd" class="muted" style="font-size:11px;text-align:center"></div>'+
'</div>';
document.body.appendChild(tv);
document.getElementById('tback').onclick=function(){if(window.__tk){clearInterval(window.__tk);window.__tk=null}tv.remove();document.body.style.overflow='';orders()};
 let mp=null,mkC=null,mkD=null,ln=null;
 const mapInit=()=>{const el=$('#tmap');if(!el||mp)return;if(!window.L){needLeaflet(()=>{mapInit();draw()});return}
  mp=L.map('tmap',{zoomControl:false,scrollWheelZoom:false,attributionControl:true}).setView([30.0444,31.2357],13);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(mp);setTimeout(()=>{try{mp.invalidateSize()}catch(e){}},250)};
 const draw=async()=>{const {data}=await sb.rpc('order_track',{p_id:id,p_token:getTok()});if(!document.getElementById('tmap'))return;
  if(!data||!data.ok){document.getElementById('tarrive').textContent='—';document.getElementById('tdist').textContent='مش قادرين نجيب حالة الطلب دلوقتي. جرّب تاني.';return}
  document.getElementById('trest').textContent=data.rest||'';
  document.getElementById('tstat').textContent=(ST[data.status]||data.status);
  try{pvSteps(data.status);}catch(e){}
  var arrive='—',dist='';
  if(data.dlat!=null&&data.lat!=null){const km=hav(+data.dlat,+data.dlng,+data.lat,+data.lng);const mn=Math.max(1,Math.round(km/18*60));arrive='~'+mn+' دقيقة';dist='المندوب بعيد عنك '+km.toFixed(1)+' كم'}
  else if(data.status==='delivered'){arrive='اتسلّم'}
  else{dist='المندوب لسه مابعتش موقعه — هيظهر أول ما يبعت.'}
  document.getElementById('tarrive').textContent=arrive;
  document.getElementById('tdist').textContent=dist;
  const dph=data.driver_phone?String(data.driver_phone):'';
  const dveh=data.driver_vehicle?String(data.driver_vehicle):'';
  const wa=dph?('https://wa.me/'+(dph.charAt(0)==='0'?'2'+dph:'20'+dph.replace(/^20/,''))):'';
  document.getElementById('tdrv').innerHTML=data.driver?('<b>🛵 '+esc(data.driver)+'</b>'+(dveh?' · '+esc(dveh):'')):(data.self?'🛵 المطعم بيوصّلك بنفسه':'');
  document.getElementById('tbtns').innerHTML=(dph?'<a class="btn" href="tel:'+esc(dph)+'" style="flex:1;text-align:center;text-decoration:none">📞 اتصل بالمندوب</a>':'')+(wa?'<a class="btn sec" href="'+wa+'" target="_blank" style="flex:1;text-align:center;text-decoration:none">💬 واتساب</a>':'');
  document.getElementById('tback').style.bottom=((document.getElementById('tsheet')||{offsetHeight:200}).offsetHeight+12)+'px';
  document.getElementById('tupd').textContent=data.dlat!=null?('موقع المندوب اتحدث '+new Date(data.at).toLocaleTimeString('ar-EG-u-nu-latn')+' · بيتحدث لوحده'):'الشاشة بتتحدث لوحدها كل 20 ثانية';
  mapInit();
  if(mp){if(data.lat!=null){if(!mkC)mkC=L.circleMarker([+data.lat,+data.lng],{radius:9,color:'#111',fillColor:'#111',fillOpacity:1}).bindPopup('عنوانك').addTo(mp);else mkC.setLatLng([+data.lat,+data.lng])}
   if(data.dlat!=null){if(!mkD)mkD=L.marker([+data.dlat,+data.dlng],{icon:L.divIcon({html:'<div style="font-size:26px;line-height:26px">🛵</div>',className:'',iconSize:[26,26],iconAnchor:[13,13]})}).bindPopup('المندوب').addTo(mp);else mkD.setLatLng([+data.dlat,+data.dlng])}
   const pts=[];if(data.lat!=null)pts.push([+data.lat,+data.lng]);if(data.dlat!=null)pts.push([+data.dlat,+data.dlng]);
   const line=pts.length===2?routePts(pts[1],pts[0]):null;
   if(line){if(!ln)ln=L.polyline(line,{color:'#c2410c',weight:3,dashArray:'6 8',opacity:.85}).addTo(mp);else ln.setLatLngs(line)}
   const fk=pts.map(p=>p[0].toFixed(4)+','+p[1].toFixed(4)).join(';');
   if(fk!==window.__tk2){window.__tk2=fk;
    if(pts.length===2){const b=L.latLngBounds(pts);const span=b.getNorthEast().distanceTo(b.getSouthWest());const sh=(document.getElementById('tsheet')||{offsetHeight:210}).offsetHeight;mp.fitBounds(b,{paddingTopLeft:[48,74],paddingBottomRight:[48,sh+38],maxZoom:span<600?17:16})}
    else if(pts.length===1){mp.setView(pts[0],15)}}
  }
 };
 await draw();window.__tk=setInterval(draw,20000)}
function waStat(id){const o=(window.ORD||[]).find(x=>String(x.id)===String(id));if(!o)return;
 const t=`🧾 حالة طلبي #${o.id}\nالمطعم: ${o.restaurant_name}\nالحالة: ${ST[o.status]||o.status}\nالإجمالي: ${o.total} ج\nالتاريخ: ${new Date(o.created_at).toLocaleString('ar-EG-u-nu-latn')}`;
 const ph=String(o.customer_phone||localStorage.ph||'').replace(/\D/g,'');window.open('https://wa.me/'+(ph?(ph.startsWith('0')?'2'+ph:'20'+ph.replace(/^20/,'')):'')+'?text='+encodeURIComponent(t),'_blank')}
async function rateIt(id){const ord=(window.ORD||[]).find(x=>String(x.id)===String(id))||{};const dsel=$('#ds'+id);const {error}=await sb.rpc('rate_order',{p_id:id,p_token:getTok(),p_rest:+$('#rs'+id).value,p_driver:dsel?+dsel.value:null,p_comment:$('#rc'+id).value});if(error)alert('حصلت مشكلة، جرّب تاني.');else alert('شكرًا على تقييمك 🌟');loadOrders()}
async function cancelOrd(id){if(!confirm('تلغي الطلب ده؟'))return;const {error}=await sb.rpc('customer_cancel',{p_id:id,p_token:getTok()});if(error)alert('الطلب اتقبل أو المندوب استلمه ومينفعش يتلغي من هنا. كلّم خدمة العملاء.');else alert('اتلغى الطلب ✅');loadOrders()}
async function cconf(id,v){if(v==='not_received'&&!confirm('متأكد إنك ماستلمتش الطلب ده؟'))return;const {error}=await sb.rpc('customer_confirm',{p_id:id,p_token:getTok(),p_val:v});if(error)alert('حصلت مشكلة، جرّب تاني.');loadOrders()}
async function reorder(rid,js){const r=rests.find(x=>x.id===rid);if(!r){alert('المطعم ده مش متاح دلوقتي');return}const old=JSON.parse(js);const {data}=await sb.from('menu_items').select('*').eq('restaurant_id',rid).eq('available',true);const lines={};
for(const l of old){const it=(data||[]).find(i=>i.id===l.id);if(!it||!it.available)continue;const v=l.vi>=0&&it.variants?it.variants[l.vi]:null;if(l.vi>=0&&!v)continue;lines[l.id+'|'+l.vi]={...l,price:mkr(v?v.p:it.price),base:Number(v?v.p:it.price),sample:it.is_sample}}
if(!Object.keys(lines).length){alert('الأصناف دي مش متاحة دلوقتي');return}cart={rid,rname:r.name,fee:cartFee(r),min:num(r.min_order)||0,lines};save();go('cart')}
// welcome screen
const WIMGS=['Koshari.jpg','Pizza_15.jpg','Shawarma_at_Restaurante_S%C3%ADria%2C_S%C3%A3o_Paulo%2C_Brazil.jpg','Kafta_shish_kebab_and_grilled_vegetables_on_salad_-_Cambridge%2C_MA.jpg'].map(f=>'https://commons.wikimedia.org/wiki/Special:FilePath/'+f+'?width=900');
function welcome(){if(sessionStorage.wseen)return;sessionStorage.wseen='1';if(localStorage.role)return;localStorage.role='customer';custGate()}
function wSlides(){let i=0;clearInterval(window.__wt);window.__wt=setInterval(()=>{const s=document.querySelectorAll('#wl .ws');if(!s.length){clearInterval(window.__wt);return}s[i].classList.remove('on');i=(i+1)%s.length;s[i].classList.add('on')},3500)}
function wPhone(){$('#wf').innerHTML=`<input id="wn" placeholder="اسمك" value="${esc(localStorage.nm||'')}"><input id="wp" type="tel" placeholder="رقم موبايلك" value="${esc(localStorage.ph||'')}"><button class="wb" onclick="wSave()">دخول</button><button class="wb ghost" onclick="wClose()">تخطي</button>`}
function wSave(){const n=$('#wn').value.trim();let p=$('#wp').value.trim();if(!n||!p){alert('اكتب اسمك ورقم موبايلك');return}p=normPhone(p);if(!p){alert('رقم الموبايل مش صحيح');return}localStorage.nm=n;localStorage.ph=p;wClose()}
async function wGoogle(){const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname.replace(/[^/]*$/,'')}});if(error)alert('مقدرناش نفتح تسجيل جوجل، جرّب تاني أو كمّل برقم موبايلك')}
function gUser(u){if(!u||!u.email||(u.app_metadata&&u.app_metadata.provider!=='google'))return;const m=u.user_metadata||{};if(!localStorage.nm)localStorage.nm=m.full_name||m.name||u.email.split('@')[0];localStorage.em=u.email;if(!localStorage.welcomed){wClose()}}
sb.auth.getSession().then(({data})=>{window.__auth=!!(data&&data.session);if(data&&data.session)gUser(data.session.user)});sb.auth.onAuthStateChange((ev,ss)=>{window.__auth=!!ss;if(ss)gUser(ss.user)});
function wClose(){localStorage.welcomed='1';clearInterval(window.__wt);const e=$('#wl');if(e)e.remove();if(!localStorage.role)localStorage.role='customer'}
try{if(window.__bigInstallMaybe)setTimeout(window.__bigInstallMaybe,700)}catch(e){}
function roleChooser(){const o0=$('#wl');if(o0)o0.remove();const d=document.createElement('div');d.id='wl';
d.innerHTML=`<div class="wbg">${WIMGS.map((u,i)=>`<div class="ws ${i?'':'on'}" style="background-image:url('${u}')"></div>`).join('')}</div><div class="wsh"></div>
<div class="wc"><div class="wlogo">🍽️</div><h1>أهلا بيك</h1><p>اختار دورك وكمّل.</p>
<button class="wb" onclick="setRole('customer')">🛍️ عميل<br><small>اطلب أكل لحد بيتك</small></button>
<button class="wb" style="background:#0f766e" onclick="setRole('driver')">🛵 مندوب توصيل<br><small>سجّل بياناتك وصورة البطاقة واشتغل معانا</small></button>
<button class="wb" style="background:#7c2d12" onclick="setRole('restaurant')">🍴 مطعم<br><small>ادخل على لوحة المطعم</small></button></div>`;document.body.appendChild(d);wSlides()}
function setRole(r){if(r==='driver'){localStorage.role=r;location.href='driver.html';return}if(r==='restaurant'){localStorage.role=r;location.href='restaurant.html';return}localStorage.role='customer';custGate()}
function custGate(){sb.auth.getSession().then(function(res){var ss=res&&res.data&&res.data.session;if(ss){wClose();return}custForm(1)}).catch(function(){custForm(1)})}
function custHome(){var d=$('#wl');if(!d){d=document.createElement('div');d.id='wl';document.body.appendChild(d)}
d.innerHTML='<div class="wbg">'+WIMGS.map(function(u,i){return '<div class="ws'+(i?'':' on')+'" style="background-image:url(\''+u+'\')"></div>'}).join('')+'</div><div class="wsh"></div><div class="wc"><div class="wlogo">🛍️</div><h1>حساب العميل</h1><p>سجّل مرة واحدة برقم موبايلك، وبعد كده أي دخول بالرقم والباسورد.</p><button class="wb" onclick="custForm(1)">حساب جديد</button><button class="wb ghost" onclick="custForm(0)">عندي حساب — دخول</button></div>';wSlides()}
function custForm(isNew){var d=$('#wl');if(!d){d=document.createElement('div');d.id='wl';document.body.appendChild(d)}
d.innerHTML='<div class="wbg">'+WIMGS.map(function(u,i){return '<div class="ws'+(i?'':' on')+'" style="background-image:url(\''+u+'\')"></div>'}).join('')+'</div><div class="wsh"></div><div class="wc"><div class="wlogo">🛍️</div><h1>بياناتك</h1><p>مرة واحدة بس — بعد كده التطبيق بيفضل فاتح على حسابك.</p>'+
'<input id="cn" placeholder="اسمك" value="'+esc(localStorage.nm||'')+'">'+
'<input id="cp" type="tel" inputmode="tel" placeholder="رقم موبايلك" value="'+esc(localStorage.ph||'')+'">'+
'<textarea id="cad" rows="2" placeholder="عنوانك بالتفصيل (الشارع، رقم العمارة، علامة مميزة)">'+esc(localStorage.ad||'')+'</textarea>'+
'<div id="cerr" class="t5msg" style="display:none"></div>'+
'<button class="wb" onclick="custEnter()">ابدأ الطلب</button>'+
'<button class="wb ghost" onclick="custPwForm(1)">عندي باسورد — دخول</button>'+'<div style="margin-top:12px;font-size:13px;opacity:.9;text-align:center"><b style="text-decoration:underline;cursor:pointer" onclick="roleChooser()">أنا مندوب أو صاحب مطعم</b></div></div>';wSlides()}
function custExists(){var d=$('#wl');if(!d){d=document.createElement('div');d.id='wl';document.body.appendChild(d)}
d.innerHTML='<div class="wbg">'+WIMGS.map(function(u,i){return '<div class="ws'+(i?'':' on')+'" style="background-image:url(\''+u+'\')"></div>'}).join('')+'</div><div class="wsh"></div><div class="wc"><div class="wlogo">🔒</div><h1>الرقم ده عليه حساب</h1><p>الرقم ده متسجل قبل كده على جهاز تاني. لو ده جهازك، دخّل بالباسورد اللي حطيته. ولو مش فاكره، اضغط «مش قادر أدخل».</p><button class="wb" onclick="custPwForm(1)">عندي باسورد</button><button class="wb ghost" onclick="cantEnter()">مش قادر أدخل</button><button class="wb ghost" onclick="custForm(1)">رجوع للبيانات</button></div>';wSlides()}
function custPwForm(isLogin){var d=$('#wl');if(!d){d=document.createElement('div');d.id='wl';document.body.appendChild(d)}
d.innerHTML='<div class="wbg">'+WIMGS.map(function(u,i){return '<div class="ws'+(i?'':' on')+'" style="background-image:url(\''+u+'\')"></div>'}).join('')+'</div><div class="wsh"></div><div class="wc"><div class="wlogo">🔑</div><h1>دخول بالباسورد</h1><p>ده الباسورد اللي انت حطيته لحسابك.</p>'+
'<input id="cp" type="tel" inputmode="tel" placeholder="رقم موبايلك" value="'+esc(localStorage.ph||'')+'">'+
'<input id="cpw" type="password" placeholder="الباسورد">'+
'<div id="cerr" class="t5msg" style="display:none"></div>'+
'<button class="wb" onclick="custPwLogin()">دخول</button>'+
'<button class="wb ghost" onclick="custForm(1)">رجوع</button>'+
'<div style="margin-top:10px;font-size:13px;opacity:.92;text-align:center"><b style="text-decoration:underline;cursor:pointer" onclick="cantEnter()">مش قادر أدخل</b></div></div>';wSlides()}
function cErr(t){var e=$('#cerr');if(e){e.textContent=t;e.style.display='block'}else alert(t)}
function custPhoneEmail(p){return p+'@phone.mataam.local'}
function deviceId(){var d=localStorage.did;if(!d){d='d'+Math.random().toString(36).slice(2,10)+Date.now().toString(36);localStorage.did=d}return d}
function devPw(p){return 'mm'+p+'q7'+deviceId()}
async function custEnter(){
 var n=(($('#cn')||{}).value||'').trim(), p=normPhone((($('#cp')||{}).value||'').trim()), ad=(($('#cad')||{}).value||'').trim();
 if(!n)return cErr('اكتب اسمك');
 if(!p)return cErr('رقم الموبايل مش صح — اكتب 11 رقم يبدأ بـ 01');
 if(!ad)return cErr('اكتب عنوانك عشان الطلبات توصلك');
 var em=custPhoneEmail(p), pw=devPw(p);
 var r=await sb.auth.signInWithPassword({email:em,password:pw});
 if(!r.error){localStorage.nm=n;localStorage.ph=p;localStorage.ad=ad;var u=r.data&&r.data.user;if(u&&u.user_metadata&&u.user_metadata.address)localStorage.ad=u.user_metadata.address;wClose();return}
 var sg=await sb.auth.signUp({email:em,password:pw,options:{data:{name:n,phone:p,address:ad}}});
 if(sg.error){
  if(/registered|already/i.test(sg.error.message||'')){custExists();return}
  cErr('مش قادرين نعملك حساب دلوقتي. جرّب تاني.');return}
 if(!sg.data.session){var r2=await sb.auth.signInWithPassword({email:em,password:pw});if(r2.error){custExists();return}}
 localStorage.nm=n;localStorage.ph=p;localStorage.ad=ad;wClose();
}
async function custPwLogin(){
 var p=normPhone((($('#cp')||{}).value||'').trim()), pw=(($('#cpw')||{}).value||'');
 if(!p)return cErr('اكتب رقم موبايلك');
 if(!pw)return cErr('اكتب الباسورد');
 var r=await sb.auth.signInWithPassword({email:custPhoneEmail(p),password:pw});
 if(r.error){cErr('الرقم أو الباسورد غلط. لو نسيت الباسورد اضغط «مش قادر أدخل».');return}
 localStorage.ph=p;var u=r.data&&r.data.user;
 if(u&&u.user_metadata){if(u.user_metadata.name&&!localStorage.nm)localStorage.nm=u.user_metadata.name;if(u.user_metadata.address&&!localStorage.ad)localStorage.ad=u.user_metadata.address}
 localStorage.hasPw='1';wClose();
}
function cantEnter(){alert('مفيش باسورد على حسابك، ومفيش رسايل SMS.\n\nالحل: سجّل تاني بنفس رقمك وعنوانك (هيفتحلك نفس الحساب)، وبعد كده حط باسورد من «حسابي» عشان تقدر تدخل من أي موبايل.\n\nولو حابب، كلّم خدمة العملاء من صفحة «خدمة العملاء».')}
async function setPw(){var v=(($('#npw')||{}).value||'');if(v.length<6){alert('الباسورد لازم 6 حروف أو أرقام على الأقل');return}
 var r=await sb.auth.updateUser({password:v});if(r.error){alert('مش قادرين نحفظ الباسورد دلوقتي. جرّب تاني.');return}
 localStorage.hasPw='1';alert('تم ✅ بعد كده تدخل برقمك والباسورد.');account()}
function account(){var em=localStorage.ph?custPhoneEmail(localStorage.ph):'';
 $('#app').innerHTML='<div class="row"><button class="sec" onclick="go(window.__accBack||\'home\')">→ رجوع</button></div><h2>👤 حسابي</h2><div class="card pad"><div class="row"><span class="muted">الاسم</span><b>'+esc(localStorage.nm||'—')+'</b></div><div class="row"><span class="muted">الموبايل</span><b dir="ltr">'+esc(localStorage.ph||'—')+'</b></div><div class="row"><span class="muted">العنوان</span><b style="font-size:13px">'+esc(localStorage.ad||'—')+'</b></div></div>'+
 (localStorage.hasPw==='1'?'<div class="card pad"><b>🔐 حسابك محمي بباسورد</b><div class="muted">بتدخل برقمك والباسورد من أي موبايل.</div><button class="sec" style="margin-top:8px" onclick="pwBox()">تغيير الباسورد</button></div>':'<div class="card pad"><b>🔐 حط باسورد لحسابك</b><div class="muted" style="margin:6px 0">لو مسحت التطبيق أو غيّرت الموبايل، الباسورد هو اللي هيرجّعك لحسابك. من غيره هتسجل بنفس رقمك وعنوانك من جديد.</div><button onclick="pwBox()">حط باسورد</button></div>')+
 '<div class="card pad"><button class="sec" onclick="cantEnter()">مش قادر أدخل</button> <button class="sec" onclick="logoutC()">تسجيل خروج</button></div><div id="pwb"></div>';
 nav()}
function pwBox(){var b=$('#pwb');if(!b)return;b.innerHTML='<div class="card pad"><b>الباسورد الجديد</b><input id="npw" type="password" placeholder="6 حروف أو أرقام على الأقل"><button onclick="setPw()">حفظ</button></div>'}
async function logoutC(){try{await sb.auth.signOut()}catch(e){}localStorage.removeItem('role');location.href=location.pathname}
function pwHint(){try{if(localStorage.hasPw==='1'||localStorage.pwAsked==='1')return;localStorage.pwAsked='1';setTimeout(function(){if(view!=='home')return;if(confirm('تحب تحط باسورد يحمي حسابك؟ (اختياري) لو مسحت التطبيق هيرجّعك لحسابك.')){account()}},1500)}catch(e){}}

welcome();

init();if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

function renderTop(){const w=$('#topwrap');if(!w)return;const T=topRated();if(!T.length){w.innerHTML='';return}
w.innerHTML=`<div class="tsec"><div class="thd">⭐ الأعلى تقييماً</div><div class="offers tcar" id="tcs">${T.map(r=>`<div class="tcard" onclick="openR('${r.id}')"><div class="tcv">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}${isClosed(r)?'<span class="tcls">مقفول</span>':''}</div><div class="tcb"><b>${esc(r.name)}</b><span class="tcm">${rate(r)}${r.area?' · '+(AREAS[r.area]||''):''}</span></div></div>`).join('')}</div><div class="dots" id="tds">${T.map(()=>'<i></i>').join('')}</div></div>`;
startTop()}
let topT=null;
function topRated(){const srt=l=>l.sort((a,b)=>(+RR[b.id].avg_stars-+RR[a.id].avg_stars)||((+RR[b.id].n||0)-(+RR[a.id].n||0))).slice(0,8);let l=rests.filter(r=>inSec(r)&&(!area||r.area===area)&&RR[r.id]&&+RR[r.id].avg_stars>0);if(l.length<2)l=rests.filter(r=>inSec(r)&&RR[r.id]&&+RR[r.id].avg_stars>0);return srt(l)}
function startTop(){clearInterval(topT);const el=$('#tcs');if(!el)return;const ds=document.querySelectorAll('#tds i');
const dot3=()=>{const f=el.firstElementChild;if(!f)return;const w=f.offsetWidth;if(!w)return;const i=Math.round(Math.abs(el.scrollLeft)/w);ds.forEach((d,k)=>d.className=k===i?'on':'')};
el.addEventListener('scroll',dot3,{passive:true});dot3();
let paused=false,rt=null;const pause=()=>{paused=true;clearTimeout(rt);rt=setTimeout(()=>{paused=false},5000)};
['touchstart','touchmove','pointerdown','wheel'].forEach(ev=>el.addEventListener(ev,pause,{passive:true}));
let drag=false,sx=0,sl=0;
el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){drag=true;sx=e.clientX;sl=el.scrollLeft;el.style.scrollSnapType='none'}});
window.addEventListener('pointermove',e=>{if(drag)el.scrollLeft=sl-(e.clientX-sx)});
window.addEventListener('pointerup',()=>{if(drag){drag=false;el.style.scrollSnapType=''}});
const next=()=>{if(paused||drag)return;const n=ds.length;if(n<2)return;if(view!=='home'||!document.body.contains(el)){clearInterval(topT);return}const f=el.firstElementChild;if(!f)return;const w=f.offsetWidth;const max=el.scrollWidth-el.clientWidth;const cur=Math.abs(el.scrollLeft);const dir=getComputedStyle(el).direction==='rtl'?-1:1;el.scrollTo({left:dir*(cur+w>max+4?0:cur+w),behavior:'smooth'})};
topT=setInterval(next,4000)}
function startAd(){clearInterval(adT);const el=$('#ofs');if(!el)return;
const dot2=()=>{const f=el.firstElementChild;if(!f)return;const w=f.offsetWidth;if(!w)return;const i=Math.round(Math.abs(el.scrollLeft)/w);document.querySelectorAll('#dts i').forEach((d,k)=>d.className=k===i?'on':'')};
el.addEventListener('scroll',dot2);dot2();
let paused=false,resumeT=null;
const pause=()=>{paused=true;clearTimeout(resumeT);resumeT=setTimeout(()=>{paused=false},5000)};
['touchstart','touchmove','pointerdown','wheel'].forEach(ev=>el.addEventListener(ev,pause,{passive:true}));
const next=()=>{if(paused)return;if(offers.length<2)return;if(view!=='home'||!document.body.contains(el)){clearInterval(adT);return}const f=el.firstElementChild;if(!f)return;const w=f.offsetWidth;const max=el.scrollWidth-el.clientWidth;const cur=Math.abs(el.scrollLeft);const dir=document.dir==='rtl'||getComputedStyle(el).direction==='rtl'?-1:1;el.scrollTo({left:dir*(cur+w>max+4?0:cur+w),behavior:'smooth'})};
adT=setInterval(next,5000)}
function dot(){const d=document.querySelector('#dts i');if(d)d.className='on'}

(function(){const h=document.querySelector('header');if(h&&!$('#rb')&&localStorage.role){const b=document.createElement('button');b.id='rb';b.textContent='👤 حسابي';b.style.cssText='margin-inline-start:auto;background:rgba(255,255,255,.2);color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:10px;padding:4px 10px;font-size:13px';b.onclick=()=>{if(localStorage.role==='customer'){window.__accBack=view;account()}else{localStorage.removeItem('role');roleChooser()}};h.appendChild(b)}if(localStorage.welcomed&&!localStorage.role)roleChooser()})();

// ---------- سعر التوصيل في الشيك أوت ----------
const CD={};let cdT=null;
function cdStart(id,iso){if(!iso)return;CD[id]=new Date(iso).getTime();if(!cdT)cdT=setInterval(cdTick,1000);cdTick()}
function cdTick(){const now=Date.now();let any=false;for(const k in CD){const el=document.getElementById('cd_'+k);if(!el){delete CD[k];continue}any=true;const d=CD[k]-now;
 if(d<=0){el.textContent='خلص الوقت';el.style.color='#b45309'}else{const m=Math.floor(d/60000),s2=Math.floor(d%60000/1000);el.textContent=m+':'+String(s2).padStart(2,'0')}}
 if(!any&&cdT){clearInterval(cdT);cdT=null}}
function feeBoxHtml(st){const mn=Number(st.min||10),mx=Number(st.max||25);
const why=st.reason?`<div class="muted" style="margin-top:4px">ليه السعر ده: ${st.reason}${st.km!=null?' · المسافة '+st.km+' كم':''}</div>`:'';
if(st.locked)return `<div class="card pad"><div class="row"><span>التوصيل</span><b>${st.fee} ج</b></div>${why}<div class="muted">السعر اتأكد ومقفول، المندوب مش هيقدر يغيره.</div></div>`;
if(st.fee)return `<div class="card pad"><div class="row"><span>التوصيل</span><b>${st.fee} ج</b></div>${why}<div class="muted">ده السعر النهائي اللي هتدفعه. لو وافقت، الطلب بيتأكد بالسعر ده وبيتقفل.</div><button onclick="confirmFee(${st.order_id})">أكد الطلب بـ ${st.fee} ج</button></div>`;
return `<div class="card pad"><div class="row"><span>التوصيل</span><b class="muted">بيتحدد</b></div><div class="muted">بندور على مندوب يرجعلك بسعر بين ${mn} و${mx} ج. مش هتأكد الطلب غير لما تشوف السعر النهائي.</div>${st.until?`<div class="muted" style="margin-top:4px">⏳ فاضل <b id="cd_${st.order_id}">…</b> لحد ما مندوب يبعت سعره — مش هتتأكد على سعر من غير ما تشوفه.</div>`:''}</div>`}
async function confirmFee(id){const {data,error}=await sb.rpc('lock_delivery_fee',{p_id:id,p_token:getTok()});if(error){notify('مقدرناش نأكد سعر التوصيل دلوقتي — جرّب تاني بعد شوية.');return}notify('اتأكد بسعر '+data.fee+' ج');go('orders')}
