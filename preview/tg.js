const TGBOT='mataam_mantiqti_bot';
async function tgFill(){const el=document.getElementById('tgb');if(!el)return;
const {data}=await sb.from('tg_chats').select('email').limit(1);const on=(data||[]).length>0;
el.innerHTML=on?`<div class="card pad row"><span>🔔 تنبيهات تليجرام: <b style="color:#15803d">شغّالة</b></span><button class="sec" onclick="tgOff()">إيقاف</button></div>`:`<div class="card pad row"><span>🔔 تنبيهات تليجرام: <b style="color:#b91c1c">مش مفعّلة</b><div class="muted">بتوصلك رسالة بصوت حتى والتطبيق مقفول.</div></span><button onclick="tgLink()">فعّل</button></div>`}
async function tgLink(){const {data,error}=await sb.rpc('tg_make_code');if(error||!data){alert('حصلت مشكلة، جرّب تاني. (ممكن الأدمن لسه ما فعّلش البوت)');return}
window.open('https://t.me/'+TGBOT+'?start='+data,'_blank');setTimeout(tgFill,6000);setTimeout(tgFill,15000)}
async function tgOff(){await sb.from('tg_chats').delete().neq('email','');tgFill()}
