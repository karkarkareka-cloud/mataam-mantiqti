const sb=supabase.createClient(CFG.url,CFG.key);const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ST={new:'جديد',accepted:'اتقبل',preparing:'بيتحضر',ready:'جاهز للاستلام',assigned:'مندوب اتحدد',on_way:'في الطريق للعميل',delivered:'اتسلم',rejected:'اترفض',cancelled:'اتلغى',confirmed:'اتأكد'};
const msg=t=>{const m=$('#m');if(!m)return alert(t);m.style.display='block';m.textContent=t};
function loginUI(title){$('#app').innerHTML=`<div class="card pad"><h3>${title}</h3><input id="e" type="email" placeholder="الإيميل"><input id="p" type="password" placeholder="كلمة السر (6 حروف على الأقل)">
<button onclick="doLogin()">دخول</button> <button class="sec" onclick="doSignup()">إنشاء حساب جديد</button><div class="muted">لو أول مرة: اعمل حساب جديد وأكد الإيميل، وبعدها ابعت الإيميل للإدارة عشان تفعّل حسابك.</div><div id="m" class="warn" style="display:none"></div></div>`}
function chk(){const e=$('#e').value.trim(),p=$('#p').value;if(!e||!p){msg('اكتب الإيميل وكلمة السر الأول.');return null}if(!/^\S+@\S+\.\S+$/.test(e)){msg('الإيميل مش مكتوب صح.');return null}if(p.length<6){msg('كلمة السر لازم تكون 6 حروف أو أكتر.');return null}return {email:e,password:p}}
async function doLogin(){const c=chk();if(!c)return;const {error}=await sb.auth.signInWithPassword(c);if(error)msg(/Invalid login/i.test(error.message)?'الإيميل أو كلمة السر غلط، أو لسه ما أكدتش الإيميل.':/not confirmed/i.test(error.message)?'لازم تأكد الإيميل الأول من الرسالة اللي وصلتلك.':'مشكلة في الدخول: '+error.message);else init()}
async function doSignup(){const c=chk();if(!c)return;const {error}=await sb.auth.signUp({...c,options:{emailRedirectTo:location.href}});msg(error?error.message:'اتبعت إيميل تأكيد. اضغط اللينك اللي فيه وبعدها ادخل.')}
async function out(){await sb.auth.signOut();init()}
function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)();const o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start();setTimeout(()=>{o.stop();a.close()},400)}catch(e){}}
async function myMember(){const {data:{session}}=await sb.auth.getSession();if(!session)return {s:null};const {data}=await sb.from('members').select('*');const m=(data||[]).find(x=>x.email.toLowerCase()===session.user.email.toLowerCase());return {s:session,m}}
