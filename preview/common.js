const sb=supabase.createClient(CFG.url,CFG.key);const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ST={new:'جديد',accepted:'اتقبل',preparing:'بيتحضر',ready:'جاهز للاستلام',assigned:'مندوب اتحدد',on_way:'في الطريق للعميل',delivered:'اتسلم',rejected:'اترفض',cancelled:'اتلغى',confirmed:'اتأكد'};
let ADMIN_PH='';async function loadAdminPh(){try{const {data}=await sb.from('app_settings').select('value').eq('key','admin_phone').maybeSingle();ADMIN_PH=(data&&data.value)||''}catch(e){}}
const adminTxt=()=>ADMIN_PH?' على '+ADMIN_PH:'';
const supportPh=()=>ADMIN_PH||((window.CFG&&CFG.tel)||'');
const supportLine=()=>{const p=supportPh();return p?'<div class="muted">☎️ خدمة العملاء: <a href="tel:'+esc(p)+'">'+esc(p)+'</a></div>':''};
const adminLink=()=>ADMIN_PH?' على <a href="tel:'+esc(ADMIN_PH)+'">'+esc(ADMIN_PH)+'</a>':'';
const PHDOM='@phone.mataam.local';
const normPhone=p=>{p=String(p||'').replace(/\D/g,'');if(p.indexOf('0020')===0)p=p.slice(4);else if(p.indexOf('20')===0&&p.length>11)p=p.slice(2);if(p.length===10&&p.indexOf('1')===0)p='0'+p;return /^01\d{9}$/.test(p)?p:null};
const dispEmail=e=>e&&String(e).endsWith(PHDOM)?String(e).slice(0,-PHDOM.length):e;
const msg=t=>{const m=$('#m');if(!m)return alert(t);m.style.display='block';m.textContent=t};
function loginUI(title,opt){opt=opt||{};const note=opt.note||'لو أول مرة: اعمل حساب جديد برقم موبايلك وكلمة سر، وبعدها ابعت رقمك للإدارة عشان تفعّل حسابك. مفيش رسايل SMS ولا إيميل.';const sup=opt.signup===false?'':' <button class="sec" onclick="doSignup()">إنشاء حساب جديد</button>';
$('#app').innerHTML=`<div class="card pad"><h3>${title}</h3><input id="e" inputmode="tel" placeholder="رقم الموبايل (مثلا 01012345678)"><input id="p" type="password" placeholder="كلمة السر (6 حروف على الأقل)">
<button onclick="doLogin()">دخول</button>${sup} <button class="sec" onclick="forgot()">نسيت كلمة السر؟</button><div class="muted">${note}</div><div id="m" class="warn" style="display:none"></div></div>`}
function chk(){const raw=$('#e').value.trim(),p=$('#p').value;if(!raw||!p){msg('اكتب رقم الموبايل وكلمة السر الأول.');return null}
let email;if(raw.includes('@')){if(!/^\S+@\S+\.\S+$/.test(raw)){msg('الإيميل مش مكتوب صح.');return null}email=raw.toLowerCase()}else{const ph=normPhone(raw);if(!ph){msg('اكتب رقم موبايل مصري صح: 11 رقم ويبدأ بـ 01.');return null}email=ph+PHDOM}
if(p.length<6){msg('كلمة السر لازم تكون 6 حروف أو أكتر.');return null}return {email,password:p}}
async function doLogin(){const c=chk();if(!c)return;const {error}=await sb.auth.signInWithPassword(c);if(error)msg(/Invalid login/i.test(error.message)?'رقم الموبايل أو كلمة السر غلط.':/not confirmed/i.test(error.message)?'الحساب لسه محتاج تأكيد، كلم الإدارة'+adminTxt()+'.':'مشكلة في الدخول: '+error.message);else init()}
async function doSignup(){const c=chk();if(!c)return;const {data,error}=await sb.auth.signUp(c);if(error){msg(/already registered/i.test(error.message)?'الرقم ده مسجل قبل كده، دوس دخول.':error.message);return}
if(data&&data.session){init();return}
const r2=await sb.auth.signInWithPassword(c);if(r2.error)msg('الحساب اتعمل ✔ دوس دخول واكتب رقمك وكلمة السر.')}
async function forgot(){const ph=normPhone($('#e').value.trim());if(!ph){msg('اكتب رقم موبايلك في الخانة الأول، وبعدين دوس نسيت كلمة السر.');return}
const {error}=await sb.from('password_resets').insert({phone:ph});if(error){msg('مشكلة: '+error.message);return}msg('الطلب اتبعت ✔ الإدارة هتظبطلك كلمة سر مؤقتة وتوصلهالك.')}
async function mustChange(){const {data:{session}}=await sb.auth.getSession();if(!session)return false;if(session.user&&session.user.user_metadata&&session.user.user_metadata.must_change_password){showChangePw();return true}return false}
function showChangePw(){$('#app').innerHTML=`<div class="card pad"><h3>غيّر كلمة السر المؤقتة</h3><div class="muted">الإدارة ظبطتلك كلمة سر مؤقتة. لازم تختار كلمة سر جديدة دلوقتي عشان تكمّل.</div><input id="np1" type="password" placeholder="كلمة السر الجديدة (6 حروف على الأقل)"><input id="np2" type="password" placeholder="أكد كلمة السر الجديدة"><button onclick="setNewPw()">حفظ ودخول</button><div id="m" class="warn" style="display:none"></div></div>`}
async function setNewPw(){const a=$('#np1').value,b=$('#np2').value;if(a.length<6){msg('كلمة السر لازم تكون 6 حروف أو أكتر.');return}if(a!==b){msg('كلمتين السر مش زي بعض.');return}const {error}=await sb.auth.updateUser({password:a,data:{must_change_password:false}});if(error){msg('مشكلة: '+error.message);return}init()}
async function out(){await sb.auth.signOut();init()}
function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)();const o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start();setTimeout(()=>{o.stop();a.close()},400)}catch(e){}}
async function myMember(){const {data:{session}}=await sb.auth.getSession();if(!session)return {s:null};const {data}=await sb.from('members').select('*');const m=(data||[]).find(x=>x.email.toLowerCase()===session.user.email.toLowerCase());return {s:session,m}}

/* --- ETA helpers (وقت الوصول المتوقع) --- */
window.ETA_TRAVEL={ein:12,marg:18,khosous:15,nakhl:14};
window.etaLeft=function(o){
  if(!o)return null;
  if(o.status==='delivered')return {txt:'✅ اتسلم',late:false,m:0};
  if(!o.eta_at)return null;
  var ms=new Date(o.eta_at).getTime()-Date.now();
  var m=Math.round(ms/60000);
  if(m>=0)return {txt:'⏱️ باقي ~'+m+' دقيقة',late:false,m:m};
  return {txt:'⏰ متأخر '+Math.abs(m)+' دقيقة',late:true,m:m};
};
window.etaLine=function(o){
  var e=window.etaLeft(o);if(!e)return '';
  return '<div style="'+(e.late?'color:#b91c1c;font-weight:700':'')+'">'+e.txt+'</div>';
};
window.estEta=function(rid,ar){
  var arr=(typeof rests!=='undefined'&&rests)?rests:((window.rests)||[]);
  var r=arr.filter(function(x){return x.id===rid})[0];
  var prep=Number(r&&r.prep_min)||20;
  var t=(window.ETA_TRAVEL||{})[ar];
  var tr=(t==null?15:t);
  return prep+tr;
};
