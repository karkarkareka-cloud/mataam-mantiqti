const sb=supabase.createClient(CFG.url,CFG.key);const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DOM='@phone.mataam.local',CENTER=[30.145,31.33];
try{const rf=new URLSearchParams(location.search).get('ref');if(rf)localStorage.rideRef=rf}catch(e){}
const VN={tuk:'توكتوك',moto:'موتوسيكل'},VI={tuk:'🛺',moto:'🏍️'};
const ERR={login:'سجّل دخول الأول',notrider:'الحساب ده مش حساب راكب',blocked:'حسابك موقوف، كلم الإدارة',vehicle:'نوع المركبة غلط',active:'عندك مشوار شغال بالفعل',tooshort:'المسافة قريبة جدا',toofar:'المسافة بعيدة (أقصى حاجة 40 كم)',offer:'السعر بعيد عن المعقول، عدّله',notapproved:'حسابك لسه ما اتفعّلش من الإدارة',busy:'السواق ده مشغول دلوقتي',taken:'الطلب ده اتاخد أو اتلغى',gone:'الطلب ده مبقاش متاح',state:'الحالة اتغيرت، حدّث الصفحة',notdriver:'الحساب ده مش حساب سواق',coords:'الموقع مش واضح، حدد النقطتين على الخريطة',barred:'مش هينفع تاخد الطلب ده تاني',net:'النت ضعيف، جرّب تاني',area:'المكان ده برة مناطق الخدمة حاليا',pax:'عدد الركاب مش مناسب للمركبة دي'};
const msgErr=e=>{const m=(e&&e.message||'').trim();return ERR[m]||(/fetch|network|load failed|abort/i.test(m)?ERR.net:'حصل خطأ، جرّب تاني')};
const normPhone=p=>{p=String(p||'').replace(/\D/g,'');if(p.indexOf('0020')===0)p=p.slice(4);else if(p.indexOf('20')===0&&p.length>11)p=p.slice(2);if(p.length===10&&p.indexOf('1')===0)p='0'+p;return /^01\d{9}$/.test(p)?p:null};
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3500)}
const km=(a,b,c,d)=>{const r=x=>x*Math.PI/180;return 6371*2*Math.asin(Math.sqrt(Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2))};
let AC,ringT=null,wl=null;
function sndOn(){try{return localStorage.getItem('rd_snd')==='1'}catch(e){return false}}
function ac(){AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}
function beep(){try{const a=ac();[0,.25,.5].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.value=.25;o.start(a.currentTime+t);o.stop(a.currentTime+t+.15)})}catch(e){}}
function alarm(){try{const a=ac(),t0=a.currentTime;for(let i=0;i<4;i++){const t=t0+i*.42;[1250,1800].forEach((f,j)=>{const o=a.createOscillator(),g=a.createGain();o.type='square';o.connect(g);g.connect(a.destination);o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.85,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.36);o.start(t);o.stop(t+.38)})}}catch(e){}try{navigator.vibrate&&navigator.vibrate([700,250,700,250,700])}catch(e){}}
function startRing(){if(!sndOn())return;stopRing();alarm();ringT=setInterval(alarm,2400)}
function stopRing(){if(ringT){clearInterval(ringT);ringT=null}}
function enableSnd(){try{localStorage.setItem('rd_snd','1')}catch(e){}ac();alarm();keepAwake();toast('التنبيه اتفعّل 🔊');sig='';tick(true)}
const VAPID_PUB='BPScRGxhhnSx8Wm8O9bZRbpk6F1-tzJv3EbOtnCnbEBouEILJeWbF9vE0O8BR7BH_V6nt_RmftGMMHbgXlOto5g';
function b64uToU8(b){b=b.replace(/-/g,'+').replace(/_/g,'/');const s2=atob(b+'='.repeat((4-b.length%4)%4));const a=new Uint8Array(s2.length);for(let i=0;i<s2.length;i++)a[i]=s2.charCodeAt(i);return a}
function pushOn(){try{return localStorage.getItem('rd_push')==='1'&&'Notification' in window&&Notification.permission==='granted'}catch(e){return false}}
async function enablePush(){try{
 if(!('serviceWorker' in navigator)||!('PushManager' in window)){toast('المتصفح ده مش بيدعم التنبيهات. جرّب كروم');return}
 const p=await Notification.requestPermission();
 if(p!=='granted'){toast('لازم توافق على «السماح» عشان يوصلك صوت لما التطبيق مقفول');return}
 const reg=await navigator.serviceWorker.register('sw.js');
 await navigator.serviceWorker.ready;
 let sub=await reg.pushManager.getSubscription();
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uToU8(VAPID_PUB)});
 const j=sub.toJSON();
 await rpc('rd_push_save',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth});
 try{localStorage.setItem('rd_push','1')}catch(e){}
 alarm();toast('التنبيه اتفعّل 🔔 هيوصلك صوت بكل مشوار حتى لو التطبيق مقفول');sig='';tick(true)
}catch(e){toast('مشكلة في تفعيل التنبيه: '+(e.message||e))}}
function pushSkip(){try{return localStorage.getItem('rd_push')==='skip'}catch(e){return false}}
function pushGate(){if(!DRV||pushOn()||pushSkip())return '';return `<div style="position:fixed;inset:0;background:rgba(15,23,42,.65);z-index:9999;display:flex;align-items:center;justify-content:center;padding:18px"><div class="card" style="max-width:340px;text-align:center;border:3px solid #c2410c"><div style="font-size:44px;line-height:1">🔔</div><h3 style="margin:8px 0">شغّل التنبيهات الأول</h3><div class="muted" style="font-size:13px;line-height:1.8">عشان يوصلك صوت عالي بكل طلب مشوار، حتى لو التطبيق مقفول والشاشة مقفولة. اضغط الزر ووافق على «السماح»</div><button class="b" style="margin-top:14px" onclick="enablePush()">تشغيل التنبيهات 🔔</button><div class="muted" style="font-size:11px;margin-top:10px;text-decoration:underline" onclick="try{localStorage.setItem('rd_push','skip')}catch(e){};sig='';tick(true)">مش دلوقتي، هشغّلها بعدين</div></div></div>`}
async function keepAwake(){try{if(DRV&&'wakeLock' in navigator&&!wl)wl=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('click',()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}},{once:true});
const DRV=window.ROLE_HINT==='driver';let ME=null,PR={tuk_base:8,tuk_km:4,moto_base:7,moto_km:3.5,min_fare:10,road_factor:1.3,pax_extra:5},VIEW='home',map,layers={},sig='',timer=null,MYLOC=null,watch=null;
let AREAS=[{name:'عين شمس',lat:30.131,lng:31.319,r:2.4},{name:'المطرية',lat:30.1213,lng:31.3139,r:2.2},{name:'عزبة النخل',lat:30.1393,lng:31.3245,r:1.8},{name:'المرج',lat:30.15,lng:31.34,r:3.2},{name:'الخصوص',lat:30.17,lng:31.35,r:3}];
const areaOf=(lat,lng)=>{let b=null,bd=1e9;AREAS.forEach(a=>{const d=km(lat,lng,a.lat,a.lng);if(d<=a.r&&d<bd){bd=d;b=a.name}});return b};
const AREAS_TXT=()=>AREAS.map(a=>a.name).join('، ');
function abounds(a){const dl=a.r/111.32,dn=a.r/(111.32*Math.cos(a.lat*Math.PI/180));return L.latLngBounds([a.lat-dl,a.lng-dn],[a.lat+dl,a.lng+dn])}
function areasBounds(){let b=null;AREAS.forEach(a=>{const c=abounds(a);b=b?b.extend(c):c});return b}
let FAILS=0;function netBar(on){let e=$('#net');if(!e){e=document.createElement('div');e.id='net';e.textContent='⚠️ النت ضعيف أو مقطوع، بنحاول نوصّل تاني...';document.body.appendChild(e)}e.style.display=on?'block':'none'}
function loadBar(on){let e=$('#lbar');if(!e){e=document.createElement('div');e.id='lbar';document.body.appendChild(e)}e.style.display=on?'block':'none'}
async function rpc(n,a){let to;const t=new Promise((_,j)=>{to=setTimeout(()=>j(new Error('net')),20000)});try{const {data,error}=await Promise.race([sb.rpc(n,a||{}),t]);if(error)throw error;FAILS=0;netBar(false);return data}catch(e){if(/fetch|network|load failed|abort|^net$/i.test(e&&e.message||'')){if(++FAILS>=2)netBar(true)}throw e}finally{clearTimeout(to)}}
let LOCK=false;function guard(n){const f=window[n];window[n]=async function(...a){if(LOCK)return;LOCK=true;loadBar(true);try{return await f.apply(this,a)}finally{LOCK=false;loadBar(false)}}}

function scene(h,sub){const wh=(x,y,r)=>`<g transform="translate(${x},${y})"><circle r="${r}" fill="#222"/><g class="wh"><circle r="${r-3}" fill="#bbb"/><line x1="${-r+3}" x2="${r-3}" y1="0" y2="0" stroke="#555" stroke-width="1.5"/><line y1="${-r+3}" y2="${r-3}" x1="0" x2="0" stroke="#555" stroke-width="1.5"/></g></g>`;
const person=(c)=>`<g class="bob"><circle cx="0" cy="-27" r="4.5" fill="#f1c9a0"/><rect x="-4.5" y="-22" width="9" height="15" rx="3" fill="${c}"/><rect x="-3.5" y="-8" width="3" height="8" fill="#334"/><rect x="0.5" y="-8" width="3" height="8" fill="#334"/></g>`;
const tuk=`<g class="sv v1"><path d="M2 -44 H46 L50 -38 H-2 Z" fill="#166534"/><rect x="4" y="-38" width="2" height="16" fill="#555"/><rect x="44" y="-38" width="2" height="16" fill="#555"/><path d="M0 -24 H44 L56 -14 V-6 H0 Z" fill="#f59e0b"/><rect x="8" y="-34" width="14" height="11" rx="2" fill="#fff" opacity=".65"/>${wh(12,-7,7)}${wh(46,-7,7)}<circle cx="38" cy="-30" r="4.5" fill="#f1c9a0"/><rect x="33" y="-26" width="9" height="8" rx="3" fill="#0e7490"/><g class="sv pb1"><circle cx="15" cy="-30" r="4.5" fill="#f1c9a0"/><rect x="10" y="-26" width="9" height="8" rx="3" fill="#be123c"/></g></g>`;
const moto=`<g class="sv v2"><path d="M8 -8 L22 -22 H40 L44 -8" fill="none" stroke="#b91c1c" stroke-width="4" stroke-linejoin="round"/><rect x="18" y="-27" width="22" height="8" rx="4" fill="#b91c1c"/><rect x="10" y="-26" width="10" height="4" rx="2" fill="#222"/><path d="M40 -22 L47 -34" stroke="#555" stroke-width="3"/>${wh(8,-8,8)}${wh(46,-8,8)}<circle cx="30" cy="-41" r="4.5" fill="#f1c9a0"/><rect x="25" y="-37" width="9" height="12" rx="3" fill="#0e7490"/><g class="sv pb2"><circle cx="17" cy="-39" r="4.5" fill="#f1c9a0"/><rect x="12" y="-35" width="9" height="11" rx="3" fill="#be123c"/></g></g>`;
return `<div class="scene" style="height:${h}px"><svg viewBox="0 0 360 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="40" cy="26" r="14" fill="#fff7ed" opacity=".9"/><g class="cl"><ellipse cx="0" cy="22" rx="22" ry="7" fill="#fff" opacity=".7"/><ellipse cx="14" cy="18" rx="14" ry="6" fill="#fff" opacity=".7"/></g><g fill="#fb923c" opacity=".55"><rect x="10" y="48" width="30" height="40"/><rect x="48" y="38" width="24" height="50"/><rect x="82" y="54" width="34" height="34"/><rect x="150" y="44" width="28" height="44"/><rect x="190" y="56" width="34" height="32"/><rect x="250" y="40" width="26" height="48"/><rect x="290" y="52" width="40" height="36"/></g><rect y="88" width="360" height="22" fill="#78716c"/><rect y="88" width="360" height="3" fill="#a8a29e"/><g stroke="#fde68a" stroke-width="2" stroke-dasharray="14 12"><line x1="0" x2="360" y1="100" y2="100"/></g>${tuk}${moto}<g class="sv p1"><g>${person('#be123c')}</g></g><g class="sv p2"><g>${person('#7c3aed')}</g></g></svg>${sub?`<div class="sc-sub">${sub}</div>`:''}</div>`}
/* ---------- auth ---------- */
function showAuth(h){$('#main').style.display='none';$('#auth').style.display='block';$('#auth').innerHTML=h}
function authUI(mode){mode=mode||(DRV&&!localStorage.drvSeen?'signup':'login');showAuth(`<header><h1>🛺 مشاوير منطقتي</h1><a href="${DRV?'index.html':'driver.html'}">${DRV?'🧍 للركاب':'🛺 للسواقين'}</a></header>${scene(150)}<div class="pad"><h2 style="text-align:center">${DRV?'مشاوير منطقتي · للسواقين':'مشاوير منطقتي'}</h2><div class="muted" style="text-align:center;margin-bottom:10px">${DRV?'اشتغل بالتوكتوك أو الموتوسيكل بتاعك واكسب من مشاوير المنطقة':'توكتوك وموتوسيكل بتوصلك في دقايق، جوه المنطقة'}</div>
<input id="ph" inputmode="tel" placeholder="رقم الموبايل (01xxxxxxxxx)"><input id="pw" type="password" placeholder="كلمة السر (6 حروف على الأقل)">
${mode==='signup'?`<input id="nm" placeholder="الاسم"><select id="rl" onchange="roleCh()"><option value="rider" ${DRV?'':'selected'}>أنا راكب</option><option value="driver" ${DRV?'selected':''}>أنا سواق</option></select>
<div id="dv" style="display:${DRV?'block':'none'}"><select id="vh"><option value="tuk">توكتوك</option><option value="moto">موتوسيكل</option></select><input id="pl" placeholder="رقم اللوحة أو الموتوسيكل"><div class="muted">حساب السواق بيتفعّل من الإدارة بعد المراجعة.</div></div>
<button class="b" onclick="doSignup()">إنشاء حساب</button><button class="b sec" onclick="authUI('login')">عندي حساب</button>`:`<button class="b" onclick="doLogin()">دخول</button><button class="b sec" onclick="authUI('signup')">إنشاء حساب جديد</button>`}
<a class="b sec" style="margin-top:14px" href="${DRV?'index.html':'driver.html'}">${DRV?'🧍 أنا راكب':'🛺 أنا سواق، سجّل كسواق'}</a><div id="am" class="warn"></div><div class="muted" style="margin-top:10px">مفيش رسايل SMS ولا إيميل. لو نسيت كلمة السر كلم الإدارة.</div></div>`)}
function roleCh(){$('#dv').style.display=$('#rl').value==='driver'?'block':'none'}
const aerr=t=>{$('#am').textContent=t};
function cred(){const p=normPhone($('#ph').value),w=$('#pw').value;if(!p)return aerr('اكتب رقم موبايل صح'),null;if(w.length<6)return aerr('كلمة السر 6 حروف على الأقل'),null;return{p,w}}
async function doLogin(){const c=cred();if(!c)return;aerr('...');const {error}=await sb.auth.signInWithPassword({email:c.p+DOM,password:c.w});if(error)return aerr('الرقم أو كلمة السر غلط');boot()}
async function doSignup(){const c=cred();if(!c)return;const nm=$('#nm').value.trim();if(nm.length<2)return aerr('اكتب اسمك');const rl=$('#rl').value,pl=$('#pl')?$('#pl').value.trim():'';if(rl==='driver'&&pl.length<2)return aerr('اكتب رقم اللوحة');aerr('...');
let {data,error}=await sb.auth.signUp({email:c.p+DOM,password:c.w});if(error){if(/registered|already/i.test(error.message)){const r=await sb.auth.signInWithPassword({email:c.p+DOM,password:c.w});if(r.error)return aerr('الرقم مسجل قبل كده وكلمة السر غلط');}else return aerr('مقدرتش أعمل الحساب: '+error.message)}
else if(!data.session){const r=await sb.auth.signInWithPassword({email:c.p+DOM,password:c.w});if(r.error)return aerr('الحساب اتعمل بس محتاج تأكيد، كلم الإدارة')}
try{await rpc('rd_signup_profile',{p_name:nm,p_phone:c.p,p_role:rl,p_vehicle:$('#vh')?$('#vh').value:null,p_plate:pl})}catch(e){return aerr(msgErr(e))}boot()}
async function logout(){await sb.auth.signOut();clearInterval(timer);stopWatch();ME=null;location.reload()}
/* ---------- boot ---------- */
async function boot(){const {data:{session}}=await sb.auth.getSession();if(!session){$('#main').style.display='none';return authUI('login')}
try{PR=Object.assign(PR,await rpc('rd_prices'));try{const ar=await rpc('rd_areas');if(ar&&ar.length)AREAS=ar.map(a=>({name:a.name,lat:a.lat,lng:a.lng,r:+a.radius_km}))}catch(e){}ME=await rpc('rd_me');try{const rf=localStorage.getItem('rideRef');if(rf){const rr=await sb.rpc('rd_ref_claim',{p_code:rf});const dd=(rr&&rr.data)||{};if(!rr||!rr.error){if(dd.ok===true||dd.reason==='already'||dd.reason==='self'||dd.reason==='bad_code')localStorage.removeItem('rideRef')}}}catch(e){}}catch(e){return authUI('login')}
if(!ME)return showAuth(`<div class="pad"><h2>كمّل بياناتك</h2><input id="nm" placeholder="الاسم"><select id="rl" onchange="roleCh()"><option value="rider">أنا راكب</option><option value="driver" ${DRV?'selected':''}>أنا سواق</option></select><div id="dv" style="display:${DRV?'block':'none'}"><select id="vh"><option value="tuk">توكتوك</option><option value="moto">موتوسيكل</option></select><input id="pl" placeholder="رقم اللوحة"></div><button class="b" onclick="completeProf()">تمام</button><div id="am" class="warn"></div></div>`);
$('#auth').style.display='none';$('#auth').innerHTML='';$('#main').style.display='flex';$('#hdu').textContent=ME.name;initMap();VIEW='home';nav();
clearInterval(timer);timer=setInterval(tick,3500);tick();if(ME.role==='driver'&&ME.online)startWatch()}
async function completeProf(){const nm=$('#nm').value.trim(),rl=$('#rl').value,pl=$('#pl').value.trim();if(nm.length<2)return aerr('اكتب اسمك');const {data:{user}}=await sb.auth.getUser();const ph=(user.email||'').replace(DOM,'').replace('@phone.mataam.local','');try{await rpc('rd_signup_profile',{p_name:nm,p_phone:ph,p_role:rl,p_vehicle:$('#vh').value,p_plate:pl})}catch(e){return aerr(msgErr(e))}boot()}
function nav(){const r=ME.role==='driver';$('#nav').innerHTML=[['home',r?'🚦':'🛺',r?'الطلبات':'اطلب'],['trips',r?'💰':'🧾',r?'أرباحي':'مشاويري'],['acct','👤','حسابي']].map(x=>`<button class="${VIEW===x[0]?'on':''}" onclick="setView('${x[0]}')"><i>${x[1]}</i>${x[2]}</button>`).join('')}
function setView(v){VIEW=v;sig='';nav();tick(true)}
/* ---------- map ---------- */
function initMap(){if(map)return;map=L.map('map',{zoomControl:false,minZoom:11});map.on('styleimagemissing',function(e){try{if(map.hasImage(e.id))return;const cv=document.createElement('canvas');cv.width=1;cv.height=1;const cx=cv.getContext('2d');cx.fillStyle='rgba(0,0,0,0)';cx.fillRect(0,0,1,1);map.addImage(e.id,{width:1,height:1,data:cx.getImageData(0,0,1,1).data})}catch(_){}});const AB=areasBounds();map.fitBounds(AB,{padding:[24,24],maxZoom:13});map.setMaxBounds(AB.pad(0.35));AREAS.forEach(a=>{L.marker([a.lat,a.lng],{interactive:false,icon:L.divIcon({className:'',html:'<div class="alab">'+a.name+'</div>',iconSize:[70,16],iconAnchor:[35,8]})}).addTo(map)});map.on('click',e=>{if(typeof onMapTap==='function')onMapTap(e.latlng)})}
function mk(key,lat,lng,emoji,drag){if(lat==null||lng==null){clearMk(key);return}const ic=L.divIcon({className:'',html:`<div class="mk k-${key}">${emoji}</div>`,iconSize:[34,34],iconAnchor:[17,17]});if(layers[key])layers[key].setLatLng([lat,lng]).setIcon(ic);else{layers[key]=L.marker([lat,lng],{icon:ic,draggable:!!drag}).addTo(map);if(drag)layers[key].on('dragend',()=>onPinDrag(key,layers[key].getLatLng()))}}
function clearMk(k){if(layers[k]){map.removeLayer(layers[k]);delete layers[k]}}
let ADS_ON=false,ADS_I=0,ADS_T=null,ADS_STOP=false;
function clearAll(){ADS_ON=false;Object.keys(layers).forEach(clearMk)}
function line(a,b){clearMk('line');if(a&&b)layers.line=L.polyline([[a.lat,a.lng],[b.lat,b.lng]],{color:'#c2410c',weight:4,dashArray:'8 8'}).addTo(map)}
function fit(pts){pts=pts.filter(p=>p&&p.lat!=null);if(pts.length>1)map.fitBounds(pts.map(p=>[p.lat,p.lng]),{padding:[40,40],maxZoom:17});else if(pts.length)map.setView([pts[0].lat,pts[0].lng],16)}
/* ---------- location / geocode ---------- */
function getLoc(maxMs){maxMs=maxMs||14000;return new Promise(res=>{if(!navigator.geolocation)return res(null);let best=null,done=false,id=null;const fin=()=>{if(done)return;done=true;clearTimeout(t);if(id!=null)navigator.geolocation.clearWatch(id);res(best)};const t=setTimeout(fin,maxMs);id=navigator.geolocation.watchPosition(p=>{const a=Math.round(p.coords.accuracy||9999);if(!best||a<best.acc){best={lat:p.coords.latitude,lng:p.coords.longitude,acc:a};MYLOC=best}if(a<=35)fin()},()=>fin(),{enableHighAccuracy:true,maximumAge:0,timeout:maxMs})})}
async function rev(lat,lng){try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=ar&lat=${lat}&lon=${lng}`);const j=await r.json();const a=j.address||{};return [a.road,a.neighbourhood||a.suburb].filter(Boolean).join('، ')||'موقع على الخريطة'}catch(e){return 'موقع على الخريطة'}}
async function geoSearch(q){try{const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&accept-language=ar&countrycodes=eg&limit=6&viewbox=31.26,30.22,31.41,30.08&bounded=1&q=${encodeURIComponent(q)}`);return (await r.json()).map(x=>({lat:+x.lat,lng:+x.lon,a:areaOf(+x.lat,+x.lon),text:x.display_name.split(',').slice(0,3).join('،')})).filter(x=>x.a).map(x=>({lat:x.lat,lng:x.lng,text:fullText(x.a,x.text)}))}catch(e){return[]}}
function stopWatch(){if(watch!=null&&navigator.geolocation)navigator.geolocation.clearWatch(watch);watch=null}
let lastPing=0;function startWatch(){stopWatch();if(!navigator.geolocation)return;watch=navigator.geolocation.watchPosition(p=>{MYLOC={lat:p.coords.latitude,lng:p.coords.longitude};if(Date.now()-lastPing>5000){lastPing=Date.now();rpc('rd_ping',{p_lat:MYLOC.lat,p_lng:MYLOC.lng}).catch(()=>{})}},()=>{},{enableHighAccuracy:true,maximumAge:3000})}

/* ---------- driver application (ID card + selfie) ---------- */
function shrinkImg(f){return new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,1200/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('img')),'image/jpeg',0.75)};i.onerror=()=>no(new Error('img'));i.src=u})}
let AGS='',AGN='',AGF={},AGD=false;
function pickDoc(k,el){const f=el.files&&el.files[0];if(!f)return;AGF[k]=f;try{if(AGF['_u'+k])URL.revokeObjectURL(AGF['_u'+k])}catch(e){}try{AGF['_u'+k]=URL.createObjectURL(f)}catch(e){}AGS='';applyGate()}
function clearDoc(k){delete AGF[k];delete AGF['_u'+k];AGS='';applyGate()}
async function applyGate(){
 let st={};try{st=await rpc('rd_my_apply_state')}catch(e){}
 if(st.approved){AGS='';return boot()}
 const k=(st.has_docs&&!st.note?'rev':'form')+'|'+(st.note||'');
 if(AGS===k&&document.getElementById('agw'))return;
 AGS=k;
 if(st.has_docs&&!st.note){return sheet('<div id="agw"><h3>⏳ حسابك تحت المراجعة</h3><div class="muted">الإدارة بتراجع صورة البطاقة والسيلفي وبتفعّل حسابك. افتح التطبيق تاني بعد شوية.</div><button class="b" onclick="boot()">تحديث</button></div>')}
 const rej=st.note?'<div class="card" style="border:2px solid #b91c1c">❌ طلبك اترفض: '+esc(st.note)+'<br><span class="muted">عدّل اللي مطلوب وابعت تاني</span></div>':'';
 const fk=x=>AGF[x]?' ✅':'';
 sheet(`<div id="agw"><h3>🛺 تسجيل سواق</h3>${rej}<div class="muted">ارفع صورة البطاقة (وش وضهر) وسيلفي واضح لوشك. الإدارة بتراجع وتوافق قبل ما تستقبل طلبات.</div><div class="card"><label class="muted">الرقم القومي (14 رقم)</label><input id="nid" type="text" inputmode="numeric" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="14" placeholder="14 رقم" value="${AGN}" oninput="AGN=this.value.replace(/[^0-9]/g,'');this.value=AGN"><label class="muted">📄 البطاقة (الوش)<span id="sd1">${fk('d1')}</span></label><input id="d1" type="file" accept="image/*" onchange="pickDoc('d1',this)"><div id="pv1" class="pv">${AGF['_ud1']?'<img src="'+AGF['_ud1']+'"><button type="button" class="b sm sec" onclick="clearDoc(\'d1\')">تغيير الصورة</button>':''}</div><label class="muted">📄 البطاقة (الضهر)<span id="sd2">${fk('d2')}</span></label><input id="d2" type="file" accept="image/*" onchange="pickDoc('d2',this)"><div id="pv2" class="pv">${AGF['_ud2']?'<img src="'+AGF['_ud2']+'"><button type="button" class="b sm sec" onclick="clearDoc(\'d2\')">تغيير الصورة</button>':''}</div><label class="muted">🤳 سيلفي لوشك<span id="sd3">${fk('d3')}</span></label><input id="d3" type="file" accept="image/*" capture="user" onchange="pickDoc('d3',this)"><div id="pv3" class="pv">${AGF['_ud3']?'<img src="'+AGF['_ud3']+'"><button type="button" class="b sm sec" onclick="clearDoc(\'d3\')">تغيير الصورة</button>':''}</div><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="dc" style="width:auto;margin-top:4px"${AGD?' checked':''} onchange="AGD=this.checked"><span style="font-size:12px">أوافق إن صور بطاقتي والسيلفي تتخزن عند الإدارة لأسباب أمنية، ومحدش يشوفها غير الإدارة.</span></label><button class="b" id="apb" onclick="applyDocs()">إرسال الطلب</button><div id="apm" class="warn" style="display:none"></div></div></div>`,true)
}
async function applyDocs(){
 const m=t=>{const el=$('#apm');if(el){el.style.display='block';el.textContent=t}};
 const nid=(AGN||(($('#nid')||{}).value||'')).replace(/\D/g,'');
 const fs=['d1','d2','d3'].map(i=>{if(AGF[i])return AGF[i];const el=$('#'+i);return el&&el.files?el.files[0]:null});
 if(nid.length!==14)return m('الرقم القومي لازم 14 رقم');
 if(fs.some(f=>!f))return m('ارفع صورة البطاقة وش وضهر والسيلفي');
 if(!($('#dc')||{}).checked)return m('لازم توافق على تخزين الصور عشان تكمّل');
 const b=$('#apb');b.disabled=true;b.textContent='جاري الرفع...';
 try{
  const {data:{user}}=await sb.auth.getUser();const uid=user.id,t=Date.now();const nm=['front','back','selfie'];const paths=[];
  for(let i=0;i<3;i++){const blob=await shrinkImg(fs[i]);const p=uid+'/ride_'+t+'_'+nm[i]+'.jpg';const {error}=await sb.storage.from('driver-ids').upload(p,blob,{contentType:'image/jpeg',upsert:true});if(error)throw error;paths.push(p)}
  await rpc('rd_driver_apply',{p_nid:nid,p_front:paths[0],p_back:paths[1],p_selfie:paths[2]});
  toast('اتبعت طلبك للإدارة ✅');AGS='';AGN='';AGF={};AGD=false;boot()
 }catch(e){b.disabled=false;b.textContent='إرسال الطلب';m('مشكلة في الإرسال: '+(e.message||e))}
}

/* ---------- tick ---------- */
let busy=false;async function tick(force){if(busy||!ME)return;busy=true;try{if(ME.role==='driver')await driverTick(force);else await riderTick(force)}catch(e){console.log(e)}busy=false}
function syncChrome(){const sh=document.getElementById('sheet'),nv=document.getElementById('nav'),ch=document.getElementById('chips'),fb=document.getElementById('fab'),mp=document.getElementById('map'),ad=document.getElementById('ads');
if(!sh||!nv)return;const nb=parseInt(getComputedStyle(nv).bottom)||10;const base=nv.offsetHeight+nb+4;
sh.style.bottom=base+'px';
const vh=innerHeight||700;const sheetTop=vh-(base+sh.offsetHeight);
const mb=mp?mp.getBoundingClientRect().bottom:0;
if(ad){ad.classList.toggle('show',!!ADS_ON);if(ADS_ON){const h=ad.offsetHeight||92;let t=mb+Math.max(6,(sheetTop-mb-h)/2);if(t+h>sheetTop-6)t=sheetTop-h-6;if(t<mb+2)t=mb+2;ad.style.top=Math.round(t)+'px';}}
if(ch)ch.style.bottom=Math.round(vh-mb+34)+'px';
if(fb)fb.style.bottom=Math.round(vh-mb+74)+'px';}

let VOICE=null;
function voiceSearch(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast('المتصفح ده مش بيدعم البحث بالصوت، اكتب الوجهة بالكتابة');return}
  try{
    if(VOICE){try{VOICE.abort()}catch(e){};VOICE=null;return}
    const r=new SR();VOICE=r;
    r.lang='ar-EG';r.interimResults=false;r.maxAlternatives=1;r.continuous=false;
    const box=document.querySelector('.sbar');if(box)box.classList.add('listening');
    toast('اتكلم دلوقتي…');
    r.onresult=function(ev){const t=(ev.results&&ev.results[0]&&ev.results[0][0]&&ev.results[0][0].transcript||'').trim();
      if(!t){toast('مسمعتش حاجة، جرّب تاني');return}
      const dq=document.getElementById('dq');if(dq){dq.value=t;dsearch(t);toast('بندور على: '+t)}};
    r.onerror=function(ev){const e=ev&&ev.error;VOICE=null;const bx=document.querySelector('.sbar');if(bx)bx.classList.remove('listening');
      if(e==='not-allowed'||e==='service-not-allowed')toast('محتاج تسمح للمتصفح باستخدام المايك');
      else if(e==='no-speech')toast('مسمعتش حاجة، جرّب تاني');
      else toast('الصوت مش واضح، جرّب تاني أو اكتب الوجهة')};
    r.onend=function(){VOICE=null;const bx=document.querySelector('.sbar');if(bx)bx.classList.remove('listening')};
    r.start();
  }catch(e){VOICE=null;toast('المتصفح ده مش بيدعم البحث بالصوت، اكتب الوجهة بالكتابة')}
}

function mountAds(){const box=document.getElementById('ads');if(!box||!window.ADS||!window.ADS.length)return;
 box.innerHTML=window.ADS.map((a,i)=>`<div class="ad${i===0?' on':''}" style="background-image:linear-gradient(135deg,${a.from},${a.to},${a.from});color:${a.ink||"#1c1917"}"><div class="ic">${a.icon}</div><div class="tx"><b>${esc(a.title)}</b><span>${esc(a.sub)}</span></div>${a.btn?`<button class="go" type="button" data-go="${a.go||''}" style="color:#fff;background:${a.ink||"#c2410c"}">${esc(a.btn)}</button>`:''}<div class="bar"><i></i></div></div>`).join('');
 box.onclick=function(e){const b=e.target.closest('.go');if(!b)return;const g=b.getAttribute('data-go');if(g==='driver'){location.href='driver.html';return}if(g==='account'){try{setView('acct')}catch(e){}return}const dq=document.getElementById('dq');if(dq)dq.focus()};
 box.addEventListener('pointerdown',function(){ADS_STOP=true;clearInterval(ADS_T)},{once:true});
 clearInterval(ADS_T);ADS_I=0;
 ADS_T=setInterval(function(){if(ADS_STOP)return;ADS_I=(ADS_I+1)%window.ADS.length;const cs=box.querySelectorAll('.ad');for(let k=0;k<cs.length;k++)cs[k].classList.toggle('on',k===ADS_I)},5000);
}

const sheet=(h,keep)=>{const e=$('#sheet'),t=e.scrollTop;const same=e.dataset.h===h;e.innerHTML=h;e.dataset.h=h;e.scrollTop=(keep||same)?t:0;requestAnimationFrame(syncChrome)};
window.addEventListener('resize',()=>{syncChrome();if(typeof map!=='undefined'&&map)fit([D.p,D.d].filter(Boolean))});

/* ---------- برنامج الإحالة ---------- */
let REF=null;
const refCode=()=>{const id=String((ME&&(ME.id||ME.phone))||'x');let h=0;for(let i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))>>>0;return 'K'+h.toString(36).toUpperCase().slice(0,5).padStart(5,'0')};
const refLink=()=>{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('ref',(REF&&REF.code)||refCode());return u.toString()};
async function loadRef(){if(REF)return REF;
 const d={code:null,referred:0,points:0,needC:10,valC:30,needD:10,valD:30,commFixed:2,commOn:false,discount:false,rewardOn:false,bonusOn:false};
 let got=false;
 try{const r=await sb.rpc('rd_ref_me');const x=r&&r.data;if(x&&!r.error){got=true;
   d.code=x.code||null;d.points=+(x.points||0);d.referred=d.points;d.joined=!!x.referred;d.discount=!!x.discount_available;
   if(x.need!=null)d.needC=+x.need;if(x.value!=null)d.valC=+x.value;
   if(x.driver_need!=null)d.needD=+x.driver_need;if(x.driver_value!=null)d.valD=+x.driver_value;
   if(x.commission_fixed!=null)d.commFixed=+x.commission_fixed;if(x.commission_enabled!=null)d.commOn=!!x.commission_enabled;}}catch(e){}
 if(!got){
  try{const r=await sb.from('ride_settings').select('*').limit(1);const row=r&&r.data&&r.data[0];
   if(row){const n=(v,k)=>v==null?k:+v;
    d.needC=n(row.customer_referrals_required,d.needC);d.valC=n(row.customer_discount_value,d.valC);
    d.needD=n(row.driver_referrals_required,d.needD);d.valD=n(row.driver_bonus_value,d.valD);
    d.commFixed=n(row.commission_fixed,d.commFixed);d.commOn=!!row.commission_enabled}}catch(e){}
  const uid=(ME&&ME.id)||null;
  if(uid){
   try{const r=await sb.from('ride_referrals').select('code').eq('user_id',uid).limit(1);if(r&&r.data&&r.data[0]&&r.data[0].code)d.code=r.data[0].code}catch(e){}
   try{const c=await sb.from('ride_referrals').select('id',{count:'exact',head:true}).eq('referred_by',uid);if(c&&c.count!=null)d.referred=c.count}catch(e){}
   try{const p=await sb.from('ride_points').select('balance').eq('user_id',uid).limit(1);if(p&&p.data&&p.data[0])d.points=+p.data[0].balance||0}catch(e){}
  }
 }
 try{const s2=await sb.from('ride_settings').select('reward_enabled,driver_bonus_enabled').limit(1);const row2=s2&&s2.data&&s2.data[0];if(row2){d.rewardOn=!!row2.reward_enabled;d.bonusOn=!!row2.driver_bonus_enabled}}catch(e){}
 if(!d.code)d.code=refCode();
 REF=d;return d}
async function copyRef(){const t=refLink();try{await navigator.clipboard.writeText(t);toast('اتنسخ اللينك ✅')}catch(e){try{const i=document.createElement('textarea');i.value=t;document.body.appendChild(i);i.select();document.execCommand('copy');i.remove();toast('اتنسخ اللينك ✅')}catch(x){toast('مقدرتش أنسخ، اختار اللينك بإيدك')}}}
function shareRef(e){if(e)e.preventDefault();const t='جرّب مشاوير منطقتي — توكتوك وموتوسيكل في دقايق. سجّل بكودي '+((REF&&REF.code)||refCode())+':\n'+refLink();window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')}
function refCard(){const c=(REF&&REF.code)||refCode();return `<div class="card ref"><div class="row sp"><b>🎁 كود الإحالة</b><span class="muted" id="rsub">اجيب أصحابك واكسب نقاط</span></div>
<div class="refcode"><b id="rcode">${esc(c)}</b><button class="mini" onclick="copyRef()">نسخ اللينك</button></div>
<div class="refstats"><div><b id="rref">—</b><span>جالك من كودك</span></div><div><b id="rpts">—</b><span>لحد المكافأة</span></div></div>
<button class="b" onclick="shareRef()">📤 شارك على واتساب</button>
<div class="muted" id="rnote" style="text-align:center;font-size:11.5px"></div></div>`}
async function fillRef(){try{const d=await loadRef();const a=document.getElementById('rref'),b=document.getElementById('rpts'),n=document.getElementById('rnote');
 const isDrv=!!(ME&&ME.role==='driver');const on=isDrv?d.bonusOn:d.rewardOn;const need=isDrv?d.needD:d.needC;const reached=on&&(d.discount||(need>0&&d.referred>=need));
 const cd=document.getElementById('rcode');if(cd&&d.code)cd.textContent=d.code;
 if(a)a.textContent=d.referred;if(b)b.textContent=need>0?Math.max(0,need-d.referred):'—';
 const sub=document.getElementById('rsub');if(sub)sub.textContent=on?'اجيب أصحابك واكسب نقاط':'اجيب أصحابك وسجّل إحالاتك';if(n){n.textContent=!on?(need>0?'العدّاد شغّال: '+d.referred+' من '+need+' — المكافأة متوقفة حاليًا':'المكافأة متوقفة حاليًا'):(reached?'مبروك، كسبت مكافأة على حسابك 🎉':(need>0?'لسه فاضل '+Math.max(0,need-d.referred)+' لحد ما تكسب مكافأة':''))}}catch(e){}}

function accountView(){sheet(`<div class="acct">
<div class="sect"><h4>بياناتي</h4><div class="card me"><div class="me-av">${esc((ME.name||'?').trim().charAt(0))}</div><div class="me-t"><b>${esc(ME.name)}</b><span>📱 ${esc(ME.phone)}</span><div class="me-tags"><span class="tag">${ME.role==='driver'?'سواق · '+VN[ME.vehicle]:'راكب'}</span>${ME.rating?`<span class="tag">⭐ ${ME.rating} · ${ME.rating_n} تقييم</span>`:'<span class="tag">عضو جديد</span>'}</div></div></div></div>
<div class="sect"><h4>كود الإحالة</h4>${refCard()}</div>
<div class="sect"><h4>الإعدادات</h4><div class="list"><button class="li" onclick="chPw()"><span>🔑 تغيير كلمة السر</span><i>›</i></button>${ME.role==='driver'?`<button class="li" onclick="enableSnd()"><span>🔊 صوت الطلبات</span><i>›</i></button>`:''}</div></div>
<div class="sect"><h4>الدعم والمساعدة</h4><a class="li" href="tel:+201099508616" style="text-decoration:none"><span>📞 اتصل بالإدارة · 01099508616</span><i>›</i></a><a class="li" href="https://wa.me/201099508616" target="_blank" style="text-decoration:none"><span>💬 واتساب الإدارة · 01099508616</span><i>›</i></a></div><div class="sect"><h4>تسجيل الخروج</h4><button class="b red" onclick="logout()">تسجيل خروج</button><div class="muted acct-foot">مشاوير منطقتي · الدفع كاش للسواق</div></div>
</div>`);fillRef()}
function chPw(){sheet(`<h3>🔑 تغيير كلمة السر</h3><div class="card"><label class="muted">كلمة السر الحالية</label><input id="pw0" type="password" autocomplete="current-password" placeholder="••••••"><label class="muted">كلمة السر الجديدة (6 حروف على الأقل)</label><input id="pw1" type="password" autocomplete="new-password" placeholder="••••••"><label class="muted">تأكيد كلمة السر الجديدة</label><input id="pw2" type="password" autocomplete="new-password" placeholder="••••••"></div><div id="pwmsg" class="muted"></div><button class="b" id="pwb" onclick="doChPw()">تغيير كلمة السر</button><button class="b sec" onclick="accountView()">رجوع</button>`)}
async function doChPw(){const m=t=>{const el=$('#pwmsg');if(el){el.style.display='block';el.textContent=t}};const o=(($('#pw0')||{}).value||''),a=(($('#pw1')||{}).value||''),c=(($('#pw2')||{}).value||'');if(!o)return m('اكتب كلمة السر الحالية');if(a.length<6)return m('كلمة السر الجديدة 6 حروف على الأقل');if(a!==c)return m('تأكيد كلمة السر مش متطابق');const u=await sb.auth.getUser();const em=u.data&&u.data.user?u.data.user.email:null;if(!em)return m('مش قادر أتحقق من الحساب، سجّل خروج وادخل تاني');const chk=await sb.auth.signInWithPassword({email:em,password:o});if(chk.error)return m('كلمة السر الحالية غلط');const btn=$('#pwb');if(btn){btn.disabled=true;btn.textContent='بنغيّر...'}const r=await sb.auth.updateUser({password:a});if(r.error){if(btn){btn.disabled=false;btn.textContent='تغيير كلمة السر'}return m('مقدرتش أغيّرها: '+(r.error.message||r.error))}toast('اتغيّرت كلمة السر ✅');accountView()}
async function historyView(){sheet('<div class="muted" style="text-align:center;padding:26px 0">بنجهز مشاويرك…</div>');const h=await rpc('rd_history');window._hist=h;const d=ME.role==='driver';let tot=0;h.forEach(x=>{if(x.status==='done')tot+=x.final_fare||0});
sheet(`<h3>${d?'💰 أرباحي ومشاويري':'🧾 مشاويري'}</h3>${d?`<div class="card ok"><b>إجمالي آخر ${h.length} مشوار: ${tot} ج</b></div>`:''}`+(h.length?h.map(x=>`<div class="card"><div class="row sp"><b>${VI[x.vehicle]} ${x.status==='done'?'<span class="ok">اتمّ</span>':'<span class="warn">اتلغى</span>'}</b><b>${x.status==='done'?x.final_fare+' ج':''}</b></div><div class="muted">من: ${esc(x.p_text)}<br>إلى: ${esc(x.d_text)}</div><div class="muted">${x.dist_km} كم · ${new Date(x.created_at).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'})}${x.other_name?' · '+esc(x.other_name):''}${(d?x.stars_rider:x.stars_driver)?' · ⭐'+(d?x.stars_rider:x.stars_driver):''}</div>${d?'':`<button class="b sec sm" style="margin-top:8px" onclick="reorder(${h.indexOf(x)})">اطلب نفس المشوار تاني</button>`}</div>`).join(''):'<div class="muted">لسه مفيش مشاوير.</div>'))}
/* ---------- rider ---------- */
let D={p:null,d:null,veh:'tuk',offer:null,mode:'drop',q:'',pax:1,acc:null},onMapTap=null,searchT=null;
const estOf=(veh,k)=>Math.max(PR.min_fare,Math.round(PR[veh+'_base']+k*PR[veh+'_km']));
const MAXPAX=v=>v==='moto'?2:3;const sugOf=(veh,k,px)=>Math.max(10,Math.round((estOf(veh,k)+(px-1)*(PR.pax_extra||5))/5)*5);
const distOf=()=>D.p&&D.d?Math.round(km(D.p.lat,D.p.lng,D.d.lat,D.d.lng)*PR.road_factor*10)/10:0;
async function riderTick(force){
 if(VIEW==='acct'){clearAll();if(force||sig!=='acct'){sig='acct';return accountView()}return} if(VIEW==='trips'){if(force||sig!=='trips'){sig='trips';await historyView()}return}
 const st=await rpc('rd_rider_state');const r=st.ride;
 const prev=window._prev;window._prev=r?{id:r.id,status:r.status}:null;
 if(prev&&(!r||r.id!==prev.id)&&prev.status==='searching'&&!SKIP){toast('محدش قبل الطلب في الوقت ده. جرّب ترفع السعر وتطلب تاني')}
 if(prev&&r&&r.id===prev.id&&prev.status!=='searching'&&r.status==='searching'){toast('السواق لغى المشوار، بندوّر على سواق تاني 🔄');beep()}
 if(r&&r.status==='done'&&SKIP)return;
 if(r&&r.status!=='done')SKIP=false;
 if(!r){if(sig!=='draft'||force){sig='draft';draftView()}return}
 const s=JSON.stringify([r.status,r.offer,(st.offers||[]).map(o=>[o.id,o.fare]),st.nearby,r.stars_driver]);
 if(r.status==='done'&&sig.indexOf('rate')!==0){sig='rate'+r.id;doneView(r);return}
 if(r.status!=='done'){if(sig.slice(0,3)==='rat')sig='';ridePanel(st,s,r)}
}
function draftMarks(){mk('p',D.p&&D.p.lat,D.p&&D.p.lng,'📍',true);mk('d',D.d&&D.d.lat,D.d&&D.d.lng,'🏁',true);line(D.p,D.d);if(D.p||D.d)fit([D.p,D.d])}
const fullText=(a,t)=>a?a+'، '+t:t;
async function onPinDrag(key,ll){const a=areaOf(ll.lat,ll.lng);if(!a){toast('المكان ده برة مناطق الخدمة ('+AREAS_TXT()+')');draftMarks();return}const o={lat:ll.lat,lng:ll.lng,text:'...'};if(key==='p'){D.p=o;D.mode='drop';D.acc=null;clearMk('acc')}else D.d=o;D.offer=null;draftView2();o.text=fullText(a,await rev(ll.lat,ll.lng));draftMarks();draftView2()}
function goArea(i){const a=AREAS[i];map.fitBounds(abounds(a))}
function draftView(){clearAll();onMapTap=async ll=>{const a=areaOf(ll.lat,ll.lng);if(!a)return toast('المكان ده برة مناطق الخدمة. المتاح: '+AREAS_TXT());const o={lat:ll.lat,lng:ll.lng,text:'...'};if(D.mode==='pick'){D.p=o;D.mode='drop';D.acc=null;clearMk('acc')}else{D.d=o;}D.offer=null;draftMarks();o.text=fullText(a,await rev(ll.lat,ll.lng));draftView2()};draftView2();$('#sheet').scrollTop=0;if(!D.p)useGps();else draftMarks()}
async function useGps(){toast('بنحدد موقعك بدقة... ثواني');const l=await getLoc();if(!l){toast('مقدرتش أحدد موقعك. اضغط على الخريطة واختار نقطة الركوب');D.mode='pick';return}const a=areaOf(l.lat,l.lng);if(!a){D.mode='pick';toast('موقعك الحالي برة مناطق الخدمة ('+AREAS_TXT()+'). اختار نقطة الركوب من الخريطة');return}D.p={lat:l.lat,lng:l.lng,text:'...'};D.mode='drop';D.acc=l.acc;D.offer=null;clearMk('acc');layers.acc=L.circle([l.lat,l.lng],{radius:Math.min(l.acc,500),color:'#2563eb',weight:1,fillOpacity:.1,interactive:false}).addTo(map);draftMarks();if(l.acc>100)toast('دقة الموقع ضعيفة (±'+l.acc+' م). اسحب دبوس 📍 لمكانك بالظبط');D.p.text=fullText(a,await rev(l.lat,l.lng));if(VIEW==='home'&&sig==='draft')draftView2()}
function draftView2(){ADS_ON=true;const k=distOf(),e=D.p&&D.d?estOf(D.veh,k):null;D.pax=1;if(e&&(D.offer==null||D.offerFor!==D.veh+':'+k+':'+D.pax)){D.offer=sugOf(D.veh,k,D.pax);D.offerFor=D.veh+':'+k+':'+D.pax}
 const ok=D.p&&D.d&&D.p.text!=='...'&&D.d.text!=='...'&&k>=0.3;
 const rc=(!D.d&&!D.q?RECENT():[]);
 const pick=`<div class="card pk"><div class="row sp"><div class="pkT"><span class="muted">من</span><b>${D.p?esc(D.p.text):'حدد مكانك'}</b></div><button class="b sm sec" style="flex:0" onclick="D.mode='pick';toast('اضغط على الخريطة لتحديد مكان الركوب')">تحديد</button><button class="b sm sec" style="flex:0" onclick="useGps()">📍 موقعي</button></div>${D.p?`<div class="muted hint">${D.acc?'دقة الموقع ±'+D.acc+' م · ':''}اسحب دبوس 📍 على الخريطة لو المكان مش مظبوط</div>`:''}</div>`;
 const sbar=`<div class="sbar"><span class="si"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#6b7280" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="M16.5 16.5 21 21"></path></svg></span><input id="dq" placeholder="رايح فين؟" value="${esc(D.q||(D.d?D.d.text:''))}" oninput="dsearch(this.value)"><div id="sg"></div><button class="mic" type="button" onclick="voiceSearch()" aria-label="بحث بالصوت"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round"><path d="M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z"></path><path d="M5 11a7 7 0 0 0 14 0"></path><path d="M12 18v3"></path></svg></button></div>`;
 const fv=FAV();let favRow='';
 if(!D.d){const parts=[];if(fv.home)parts.push('<span onclick="pickFav(\'home\')">البيت · '+esc(fv.home.text)+'</span>');if(fv.work)parts.push('<span onclick="pickFav(\'work\')">الشغل · '+esc(fv.work.text)+'</span>');if(parts.length)favRow='<div class="chips">'+parts.join('')+'</div>';}
 else{favRow='<div class="chips"><span onclick="saveFav(\'home\')">احفظ كالبيت</span><span onclick="saveFav(\'work\')">احفظ كالشغل</span></div>';}
 const rec=rc.length?`<div class="muted">وجهات سابقة</div><div class="chips">`+rc.map((x,i)=>`<span onclick="pickRc(${i})">🕘 ${esc(x.text)}</span>`).join('')+'</div>':'';
 const dest=e?`<div class="stop2"><div class="lns"><span class="dot"></span><span class="ln"></span><span class="dot o"></span></div><div class="txt"><b>${esc(D.p.text)}</b><span>${esc(D.d.text)}</span></div><button class="mini" onclick="D.mode='pick';toast('اضغط على الخريطة لتحديد مكان الركوب')">تغيير</button></div><div class="veh">${['tuk','moto'].map(v=>`<div class="${D.veh===v?'on':''}" onclick="D.veh='${v}';D.offer=null;draftView2()"><b>${VI[v]}</b>${VN[v]}<span class="muted">${estOf(v,k)} ج</span></div>`).join('')}</div><div class="bot"><div class="farebox"><div class="fare"><button onclick="offerAdj(-5)" aria-label="اقل">−</button><span>${D.offer} ج</span><button onclick="offerAdj(5)" aria-label="اكتر">+</button></div><span class="flab">السعر اللي تعرضه</span></div><div class="cta"><button class="b" ${ok?'':'disabled'} onclick="doRequest()">اطلب ${VN[D.veh]}</button></div></div>`:`<div class="card dh"><span class="muted">اكتب الوجهة فوق، أو اضغط على الخريطة</span></div>`;
 sheet((e?'':pick)+sbar+favRow+rec+dest,true);renderChips();
 if(e)setTimeout(()=>{if(D.p&&D.d)fit([D.p,D.d])},420);
}
try{mountAds()}catch(e){}
function renderChips(){const c=document.getElementById('chips');if(!c)return;c.innerHTML=(D.d?'':AREAS.map((a,i)=>`<span class="chip" onclick="goArea(${i})">${esc(a.name)}</span>`).join(''))}
function offerAdj(n){D.offer=Math.max(10,D.offer+n);draftView2()}
function paxAdj(n){D.pax=Math.min(MAXPAX(D.veh),Math.max(1,D.pax+n));D.offer=null;draftView2()}
function dsearch(v){D.q=v;clearTimeout(searchT);if(v.trim().length<2){$('#sg').innerHTML='';return}searchT=setTimeout(async()=>{const r=await geoSearch(v);window._sg=r;const sg=$('#sg');if(!sg)return;sg.innerHTML=r.length?'<div class="sug">'+r.map((x,i)=>`<div onclick="pickSg(${i})">${esc(x.text)}</div>`).join('')+'</div>':'<div class="muted">مفيش نتايج جوه مناطق الخدمة ('+AREAS_TXT()+'). جرّب اسم تاني أو اضغط على الخريطة</div>'},600)}
const RECENT=()=>{try{return JSON.parse(localStorage.rdRecent||'[]')}catch(e){return[]}}
function pickRc(i){const r=RECENT()[i];if(!r)return;if(!areaOf(r.lat,r.lng))return toast('الوجهة دي برة مناطق الخدمة');D.d=r;D.q='';D.offer=null;draftMarks();draftView2()}
const FAV=()=>{try{return JSON.parse(localStorage.rdFav||'{}')}catch(e){return{}}};
function saveFav(kind){if(!D.d||!D.d.lat)return toast('اختار الوجهة الأول');const f=FAV();f[kind]={lat:D.d.lat,lng:D.d.lng,text:D.d.text};try{localStorage.rdFav=JSON.stringify(f)}catch(e){}toast(kind==='home'?'اتحفظت كالبيت':'اتحفظت كالشغل');draftView2()}
function pickFav(k){const f=FAV()[k];if(!f)return;if(!areaOf(f.lat,f.lng))return toast('المكان ده برة مناطق الخدمة');D.d={lat:f.lat,lng:f.lng,text:f.text};D.q='';D.offer=null;draftMarks();draftView2()}
async function reorder(i){const p=(window._hist||[])[i];if(!p)return;let xy=null;if(p.p_lat!=null&&p.d_lat!=null)xy={p:{lat:p.p_lat,lng:p.p_lng,text:p.p_text},d:{lat:p.d_lat,lng:p.d_lng,text:p.d_text}};if(!xy){try{const m=JSON.parse(localStorage.rdTripXY||'{}');if(m[p.id]&&m[p.id].p&&m[p.id].d)xy=m[p.id]}catch(e){}}if(!xy&&p.p_text&&p.d_text){try{const g=await Promise.all([geoSearch(p.p_text),geoSearch(p.d_text)]);const gp=g[0]&&g[0][0],gd=g[1]&&g[1][0];if(gp&&gd)xy={p:{lat:gp.lat,lng:gp.lng,text:p.p_text},d:{lat:gd.lat,lng:gd.lng,text:p.d_text}}}catch(e){}}if(xy){D.p={lat:xy.p.lat,lng:xy.p.lng,text:xy.p.text};D.d={lat:xy.d.lat,lng:xy.d.lng,text:xy.d.text};D.q='';D.offer=null;setView('home');sig='';draftView();return}D.p=null;D.d=null;D.q=p.d_text||'';setView('home');sig='';draftView();setTimeout(function(){const dq=document.getElementById('dq');if(dq){dq.value=D.q;dsearch(D.q)}},500)}
function saveRecent(d){if(!d)return;let l=RECENT().filter(x=>x.text!==d.text);l.unshift({lat:d.lat,lng:d.lng,text:d.text});localStorage.rdRecent=JSON.stringify(l.slice(0,4))}
function pickSg(i){D.d=window._sg[i];D.q='';D.offer=null;draftMarks();draftView2()}
async function doRequest(){try{const id=await rpc('rd_request',{p_vehicle:D.veh,p_plat:D.p.lat,p_plng:D.p.lng,p_ptext:D.p.text,p_dlat:D.d.lat,p_dlng:D.d.lng,p_dtext:D.d.text,p_offer:D.offer,p_pax:D.pax});saveRecent(D.d);try{const m=JSON.parse(localStorage.rdTripXY||'{}');m[id]={p:{lat:D.p.lat,lng:D.p.lng,text:D.p.text},d:{lat:D.d.lat,lng:D.d.lng,text:D.d.text}};const ks=Object.keys(m);while(ks.length>30)delete m[ks.shift()];localStorage.rdTripXY=JSON.stringify(m)}catch(e){}clearAll();sig='';toast('اتبعت الطلب للسواقين 🛺');tick(true)}catch(e){toast(msgErr(e))}}
function ridePanel(st,s,r){const dr=st.driver;
 mk('p',r.p_lat,r.p_lng,'📍');mk('d',r.d_lat,r.d_lng,'🏁');if(dr&&dr.lat!=null)mk('dr',dr.lat,dr.lng,VI[r.vehicle]);else clearMk('dr');
 const first=sig!==s;if(!first&&!(dr&&dr.lat!=null))return;
 if(first){onMapTap=null;fit([{lat:r.p_lat,lng:r.p_lng},{lat:r.d_lat,lng:r.d_lng},dr&&dr.lat!=null?dr:null])}
 if(dr&&dr.lat!=null&&sig===s){const t=r.status==='started'?{lat:r.d_lat,lng:r.d_lng}:{lat:r.p_lat,lng:r.p_lng};const e=$('#eta');if(e)e.textContent=Math.max(1,Math.round(km(dr.lat,dr.lng,t.lat,t.lng)*1.3/18*60))+' دقيقة تقريبا';return}
 sig=s;let h='';const route=`<div class="muted">من: ${esc(r.p_text)}<br>إلى: ${esc(r.d_text)} · ${r.dist_km} كم<br>👥 ${r.pax||1} ${(r.pax||1)>1?'ركاب':'راكب'}</div>`;
 if(r.status==='searching'){h=`<h3>🔎 بندوّر على ${VN[r.vehicle]}...</h3>${route}<div class="fare"><button onclick="raise(-5)">−</button><span>${r.offer} ج</span><button onclick="raise(5)">+</button></div><div class="muted" style="text-align:center">بقالك ${Math.max(0,Math.floor((Date.now()-new Date(r.created_at))/60000))} دقيقة بتدوّر · الطلب بيتلغي تلقائي بعد 20 دقيقة</div><div class="muted" style="text-align:center">${st.nearby?st.nearby+' سواق قريب منك':'مفيش سواقين أونلاين قريبين دلوقتي، استنى شوية أو ارفع السعر'}</div>`+
  (st.offers.length?'<h3>عروض السواقين</h3>'+st.offers.map(o=>`<div class="card"><div class="row sp"><div><b>${esc(o.name)}</b> ${o.rating?'⭐'+o.rating:'<span class="tag">جديد</span>'}<br><span class="muted">${VI[o.vehicle]} ${esc(o.plate||'')}${o.lat!=null&&r.p_lat?' · على بعد '+km(o.lat,o.lng,r.p_lat,r.p_lng).toFixed(1)+' كم':''}</span></div><b style="font-size:22px">${o.fare} ج</b></div><button class="b" onclick="chooseOffer('${o.id}')">اقبل العرض</button></div>`).join(''):'')+`<button class="b red" onclick="cancelRide('${r.id}')">إلغاء الطلب</button>`}
 else{const stt={accepted:'السواق جاي لك 🚀',arrived:'السواق وصل عندك ✅',started:'في الطريق للوجهة 🛣️'}[r.status];
  h=`<h3>${stt}</h3><div class="card"><div class="row sp"><div><b>${esc(dr?dr.name:'')}</b> ${dr&&dr.rating?'⭐'+dr.rating:''}<br><span class="muted">${VI[r.vehicle]} ${VN[r.vehicle]} · لوحة ${esc(dr?dr.plate||'':'')}</span></div><div style="text-align:left"><b style="font-size:22px">${r.final_fare} ج</b><br><span class="muted">كاش للسواق</span></div></div><div class="muted">⏱ <span id="eta">${dr&&dr.lat!=null?Math.max(1,Math.round(km(dr.lat,dr.lng,r.status==='started'?r.d_lat:r.p_lat,r.status==='started'?r.d_lng:r.p_lng)*1.3/18*60))+' دقيقة تقريبا':'—'}</span></div>${route}</div>
  <div class="row"><a class="b" style="text-align:center;text-decoration:none;display:block" href="tel:${esc(dr&&dr.phone)}">📞 اتصل</a><a class="b sec" style="text-align:center;text-decoration:none;display:block" target="_blank" href="https://wa.me/2${esc(dr&&dr.phone)}">واتساب</a></div>
  <div class="row"><button class="b sec" onclick="shareTrip()">🔗 شارك رحلتي</button><a class="b red" style="text-align:center;text-decoration:none;display:block" href="tel:+201099508616">🆘 طوارئ</a></div>`+(r.status!=='started'?`<button class="b sec" onclick="cancelRide('${r.id}')">إلغاء المشوار</button>`:'');window._st=st}
 sheet(h)}
async function raise(n){try{const st=await rpc('rd_rider_state');await rpc('rd_raise_offer',{p_ride:st.ride.id,p_offer:Math.max(10,st.ride.offer+n)});sig='';tick(true)}catch(e){toast(msgErr(e))}}
async function chooseOffer(id){try{await rpc('rd_choose_offer',{p_offer:id});sig='';tick(true)}catch(e){toast(msgErr(e));sig='';tick(true)}}
async function cancelRide(id){const why=prompt('سبب الإلغاء (اختياري)')??null;if(why===null)return;try{await rpc('rd_cancel',{p_ride:id,p_reason:why});window._prev=null;sig='';D.d=null;D.offer=null;clearAll();tick(true)}catch(e){toast(msgErr(e))}}
function shareTrip(){const st=window._st;if(!st)return;const r=st.ride,d=st.driver;const t=`أنا راكب ${VN[r.vehicle]} مع ${d.name}، لوحة ${d.plate||''}، تليفونه ${d.phone}. من ${r.p_text} إلى ${r.d_text}. موقعه دلوقتي: https://maps.google.com/?q=${d.lat},${d.lng}`;window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')}
let rt=0,SKIP=false;function doneView(r){clearAll();rt=0;sheet(`<h3 style="text-align:center">وصلت بالسلامة 🎉</h3><div class="card" style="text-align:center"><div class="muted">الحساب كاش للسواق</div><b style="font-size:32px;color:#c2410c">${r.final_fare} ج</b></div><div style="text-align:center">قيّم السواق</div><div class="stars" style="text-align:center" id="st">${[1,2,3,4,5].map(i=>`<button onclick="setStars(${i})">★</button>`).join('')}</div><textarea id="cm" rows="2" placeholder="تعليق (اختياري)"></textarea><button class="b" onclick="sendRate('${r.id}')">إرسال التقييم</button><button class="b sec" onclick="skipRate()">تخطي</button><button class="b sec" onclick="reportIt('${r.id}')">⚠️ عندي مشكلة في المشوار</button>`)}
function skipRate(){SKIP=true;D.d=null;D.offer=null;sig='';draftView();tick(true)}
function setStars(n){rt=n;[...document.querySelectorAll('#st button')].forEach((b,i)=>b.className=i<n?'on':'')}
async function sendRate(id){if(!rt)return toast('اختار عدد النجوم');try{await rpc('rd_rate',{p_ride:id,p_stars:rt,p_comment:($('#cm')||{value:''}).value});D.d=null;D.offer=null;sig='';toast('شكرا لتقييمك 🌟');tick(true)}catch(e){toast(msgErr(e))}}
async function reportIt(id){const t=prompt('اكتب المشكلة بإيجاز');if(!t)return;try{await rpc('rd_report',{p_ride:id,p_text:t});toast('وصلت للإدارة، هنتابعها')}catch(e){toast(msgErr(e))}}
/* ---------- driver ---------- */
let DS=null,seen={},drvSig='';
async function driverTick(force){
 if(VIEW==='acct'){clearAll();return accountView()} if(VIEW==='trips'){if(force||sig!=='trips'){sig='trips';await historyView()}return}
 const st=await rpc('rd_driver_state');ME=st.me;DS=st;const me=st.me;
 if(me.blocked){clearAll();return sheet('<h3 class="warn">حسابك موقوف</h3><div class="muted">كلم الإدارة.</div>')}
 if(!me.approved){clearAll();return applyGate()}
 if(MYLOC)mk('me',MYLOC.lat,MYLOC.lng,VI[me.vehicle]);
 const c=st.current;
 const pc=window._pc;window._pc=c?{id:c.id}:null;if(pc&&!c&&!window._dj){toast('الراكب لغى المشوار');beep()}window._dj=false;
 if(c){const s='c'+JSON.stringify([c.id,c.status]);if(sig===s)return;sig=s;onMapTap=null;mk('p',c.p_lat,c.p_lng,'📍');mk('d',c.d_lat,c.d_lng,'🏁');fit([{lat:c.p_lat,lng:c.p_lng},{lat:c.d_lat,lng:c.d_lng},MYLOC]);
  const nx={accepted:['arrived','وصلت لمكان الراكب'],arrived:['started','ابدأ المشوار'],started:['done','وصّلت الراكب وخدت الفلوس']}[c.status];
  const tgt=c.status==='started'?[c.d_lat,c.d_lng]:[c.p_lat,c.p_lng];
  return sheet(`<h3>${{accepted:'روح للراكب 🚀',arrived:'استنى الراكب ✅',started:'وصّل الراكب 🛣️'}[c.status]}</h3><div class="card"><div class="row sp"><b>${esc(c.rider_name)}</b><b style="font-size:24px;color:#c2410c">${c.final_fare} ج</b></div><div class="muted">اطلب منه كاش</div><div class="paxb">👥 ${c.pax||1} ${(c.pax||1)>1?'ركاب':'راكب'}</div><div class="muted">من: ${esc(c.p_text)}<br>إلى: ${esc(c.d_text)} · ${c.dist_km} كم</div></div>
  <a class="b" style="display:block;text-align:center;text-decoration:none" target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${tgt[0]},${tgt[1]}">🧭 افتح الخريطة للتوجيه</a>
  <div class="row"><a class="b sec" style="display:block;text-align:center;text-decoration:none" href="tel:${esc(c.rider_phone)}">📞 اتصل</a><a class="b sec" style="display:block;text-align:center;text-decoration:none" target="_blank" href="https://wa.me/2${esc(c.rider_phone)}">واتساب</a></div>
  <button class="b" onclick="prog('${c.id}','${nx[0]}')">${nx[1]}</button>`+(c.status!=='started'?`<button class="b red" onclick="dcancel('${c.id}')">إلغاء (الراكب هيدوّر على غيرك)</button>`:'')+`<a class="b red" style="display:block;text-align:center;text-decoration:none" href="tel:+201099508616">🆘 طوارئ</a>`)}
 clearMk('p');clearMk('d');clearMk('line');
 const rq=st.requests||[];let fresh=false;rq.forEach(r=>{if(!seen[r.id]){seen[r.id]=1;fresh=true}});if(fresh&&me.online){beep();startRing()}else if(!rq.length)stopRing();
 const s='r'+JSON.stringify([me.online,rq.map(r=>[r.id,r.offer,r.my_offer,r.pax]),st.today,st.week]);if(sig===s)return;
 if(sig.slice(0,1)==='r'&&document.activeElement&&document.activeElement.tagName==='INPUT'){return}
 sig=s;onMapTap=ll=>{if(!me.online){MYLOC={lat:ll.lat,lng:ll.lng};mk('me',ll.lat,ll.lng,VI[me.vehicle]);toast('اتحدد موقعك على الخريطة')}};
 rq.forEach((r,i)=>mk('rq'+i,r.p_lat,r.p_lng,'🧍'));if(rq.length&&location.search.indexOf('r=')>0){setTimeout(()=>{const sh=$('#sheet');if(sh)sh.scrollTop=0;startRing()},300)}if(rq.length&&!MYLOC)fit(rq.map(r=>({lat:r.p_lat,lng:r.p_lng})));
 sheet(pushGate()+`<div class="sw ${me.online?'on':''}"><div style="flex:1"><b>${me.online?'🟢 أنت أونلاين':'⚪ أنت أوفلاين'}</b><div class="muted">${VN[me.vehicle]} · ${esc(me.plate||'')}${me.rating?' · ⭐'+me.rating:''}</div></div><button class="b sm" style="${me.online?'background:#64748b':''}" onclick="goOnline(${!me.online})">${me.online?'أوقف':'ابدأ الشغل'}</button></div>
 <div class="row"><div class="card">النهارده<br><b>${st.today.n} مشوار · ${st.today.sum} ج</b></div><div class="card">آخر 7 أيام<br><b>${st.week.n} مشوار · ${st.week.sum} ج</b></div></div>`+
 (sndOn()?'':'<div class="card" style="border:2px solid #c2410c"><b>🔔 شغّل التنبيه العالي</b><div class="muted" style="font-size:12px">اضغط مرة واحدة بس، وبعدها الصوت هيشتغل لوحده مع أي طلب جديد والشاشة تفضل صاحية</div><button class="b" onclick="enableSnd()">تشغيل الصوت 🔊</button></div>')+(DRV&&!pushOn()&&pushSkip()?'<div class="card" style="border:2px solid #c2410c"><b>🔔 التنبيهات مقفولة</b><div class="muted" style="font-size:12px">من غير التنبيهات مش هيوصلك صوت لما التطبيق مقفول</div><button class="b" onclick="enablePush()">تشغيل التنبيهات 🔔</button></div>':'')+
 (!me.online?'<div class="muted">اضغط «ابدأ الشغل» عشان تستقبل طلبات. لو التطبيق مقفول مش هتوصلك طلبات.</div>':rq.length?'<h3>طلبات قريبة ('+rq.length+')</h3>'+rq.map(r=>`<div class="card"><div class="row sp"><b>${esc(r.rider_name)}</b><b style="font-size:22px;color:#c2410c">${r.offer} ج</b></div><div class="paxb">👥 ${r.pax||1} ${(r.pax||1)>1?'ركاب':'راكب'}${(r.pax||1)>1?' · ممكن تعرض سعر أعلى':''}</div><div class="muted">📍 ${esc(r.p_text)}<br>🏁 ${esc(r.d_text)}<br>المشوار ${r.dist_km} كم · الراكب بعيد عنك ${r.pickup_km??'؟'} كم</div>
  <button class="b" onclick="acceptReq('${r.id}')">اقبل بـ ${r.offer} ج</button><div class="row"><input id="of${r.id}" inputmode="numeric" placeholder="سعر تاني" value="${r.my_offer||''}"><button class="b sec sm" style="flex:0;white-space:nowrap" onclick="sendOffer('${r.id}')">${r.my_offer?'عدّل عرضك ('+r.my_offer+')':'ابعت عرض'}</button></div></div>`).join(''):'<div class="muted" style="text-align:center;padding:20px">مستني طلبات جديدة... 🛺<br>هتسمع تنبيه أول ما طلب ينزل</div>'))}
async function goOnline(on){let l=MYLOC;if(on&&!l)l=await getLoc(6000);try{await rpc('rd_set_online',{p_online:on,p_lat:l?l.lat:null,p_lng:l?l.lng:null});ME.online=on;if(on){startWatch();if(!l)toast('مقدرتش أحدد موقعك بالـ GPS. اضغط على الخريطة لتحديده')}else stopWatch();beep();sig='';tick(true)}catch(e){toast(msgErr(e))}}
async function acceptReq(id){try{await rpc('rd_accept',{p_ride:id});stopRing();sig='';toast('اتقبل الطلب ✅');tick(true)}catch(e){toast(msgErr(e));sig='';tick(true)}}
async function sendOffer(id){const v=parseInt(($('#of'+id)||{}).value);if(!v)return toast('اكتب السعر');try{await rpc('rd_offer',{p_ride:id,p_fare:v});toast('اتبعت عرضك للراكب');sig='';tick(true)}catch(e){toast(msgErr(e))}}
async function prog(id,s){window._dj=(s==='done');if(s==='done'&&!confirm('استلمت الفلوس كاش؟'))return;try{await rpc('rd_progress',{p_ride:id,p_status:s});sig='';if(s==='done'){toast('تمام، مشوار جديد إن شاء الله 💰');const n=parseInt(prompt('قيّم الراكب من 1 لـ 5 (اختياري)')||'');if(n>=1&&n<=5)await rpc('rd_rate',{p_ride:id,p_stars:n,p_comment:''}).catch(()=>{})}tick(true)}catch(e){toast(msgErr(e))}}
async function dcancel(id){const why=prompt('سبب الإلغاء');if(why===null)return;try{window._dj=true;await rpc('rd_cancel',{p_ride:id,p_reason:why});sig='';tick(true)}catch(e){toast(msgErr(e))}}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='pw'){e.preventDefault();(document.getElementById('nm')?doSignup:doLogin)()}});
['doRequest','chooseOffer','cancelRide','raise','acceptReq','sendOffer','prog','dcancel','goOnline','sendRate','doLogin','doSignup','completeProf'].forEach(guard);
boot();
