/* Talabat-style UI layer: overrides home, list, nav. Logic stays in app.js. */
(function(){
  function money(v){ return (v==null||v==='')?'':Number(v)+' ج'; }
  function rateOf(r){ const x=RR[r.id]; return x?('⭐ '+Number(x.avg_stars).toFixed(1)+' ('+x.n+')'):''; }
  function areaFeeOf(r){ return (typeof ownFee==='function')?ownFee(r,area):null; }
  function feeTxt(r){ return ''; }
  function liveOffers(){ return (offers||[]).filter(function(o){ return o.restaurant_id && (rests||[]).some(function(r){ return r.id===o.restaurant_id; }); }); }
  /* عرض تجريبي: مفيش عروض مسجّلة في الداتابيز، فبنعرض صنف حقيقي بسعره الحقيقي من مطعم موجود.
     دوسة عليه بتفتح صفحة المطعم. مفيش أي خصم أو سعر مخترع. */
  function demoOffer(pool){
    var rs=(pool&&pool.length?pool:[]); if(!rs.length) return null;
    var r=rs.filter(function(x){return /المتميز/.test(x.name||'')})[0]||rs[0];
    var pick=(r.id==='310cd551-718e-4827-9e34-4175a2695ab4')?{n:'ارز بالشعرية بالخلطة',p:40}:{n:'منيو المطعم',p:null};
    return {demo:true, restaurant_id:r.id, image_url:r.cover_url||r.logo_url||null, title:r.name, subtitle:pick.n+(pick.p?' · '+pick.p+' ج':'')+' — اطلب من المطعم ←'};
  }
  function openTxt(r){ return isClosed(r)?'<span class="t2closed">مقفول دلوقتي</span>':'<span class="t2open">مفتوح</span>'; }

  window.voiceSearch=function(){
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    var b=document.getElementById('micb');
    if(!SR){ if(b) b.style.display='none'; return; }
    if(window.__rec){ try{window.__rec.stop()}catch(e){} window.__rec=null; if(b){b.classList.remove('on');b.textContent='🎤'} return; }
    var r=new SR(); window.__rec=r;
    r.lang='ar-EG'; r.interimResults=true; r.continuous=false; r.maxAlternatives=1;
    var inp=document.getElementById('sq');
    r.onstart=function(){ if(b){b.classList.add('on');b.textContent='⏹'} if(inp){inp.placeholder='اتكلم دلوقتي…'} };
    r.onresult=function(ev){
      var txt=''; for(var i=ev.resultIndex;i<ev.results.length;i++){ txt+=ev.results[i][0].transcript; }
      if(inp){ inp.value=txt; inp.dispatchEvent(new Event('input',{bubbles:true})); }
    };
    r.onerror=function(e){
      if(b){b.classList.remove('on');b.textContent='🎤'}
      if(inp){inp.placeholder='ابحث عن مطعم أو ماركت أو صنف'}
      if(e.error==='not-allowed'||e.error==='service-not-allowed'){ if(window.notify) notify('محتاج إذن الميكروفون من إعدادات المتصفح عشان تبحث بصوتك.'); }
      else if(e.error==='no-speech'){ if(window.notify) notify('مسمعتش حاجة، دوس على الميكروفون وجرب تاني.'); }
      else if(e.error!=='aborted'){ if(window.notify) notify('البحث الصوتي مش شغال دلوقتي. اكتب البحث عادي.'); }
      window.__rec=null;
    };
    r.onend=function(){ if(b){b.classList.remove('on');b.textContent='🎤'} if(inp){inp.placeholder='ابحث عن مطعم أو ماركت أو صنف'} window.__rec=null; };
    try{ r.start(); }catch(e){ window.__rec=null; if(window.notify) notify('مش قادر أفتح الميكروفون. جرّب تاني.'); }
  };
  window.startOffers=function(){
    clearInterval(window.__ofT);
    var el=document.getElementById('t2of');
    if(!el) return;
    var cards=el.children;
    if(!cards.length) return;
    var i=0, paused=false;
    el.addEventListener('pointerdown', function(){ paused=true; }, {passive:true});
    el.addEventListener('touchstart', function(){ paused=true; }, {passive:true});
    var dir = (getComputedStyle(el).direction === 'rtl') ? -1 : 1;
    el.addEventListener('scroll', function(){ if(!paused){ var w=cards[0].offsetWidth||1; i=Math.round(Math.abs(el.scrollLeft)/w); } }, {passive:true});
    window.__ofT=setInterval(function(){
      if(paused) return;
      if(!document.body.contains(el) || view!=='home'){ clearInterval(window.__ofT); return; }
      i=(i+1)%cards.length;
      var w=cards[0].offsetWidth||1;
      try{ el.scrollTo({left:dir*i*w, behavior:'smooth'}); }catch(e){ el.scrollLeft=dir*i*w; }
    }, 5000);
  };
  window.list=function(){
    const l=filt(); const box=document.getElementById('l'); if(!box) return;
    box.innerHTML = l.length ? l.map(r=>`
      <div class="t2card" onclick="openR('${r.id}')">
        <div class="t2cardcv">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}
          <button class="t2fav" onclick="event.stopPropagation();togFav('${r.id}')">${isFav(r.id)?'❤️':'🤍'}</button>
          ${isClosed(r)?'<span class="t2badge">مقفول</span>':''}
        </div>
        <div class="t2cardb">
          <div class="t2cardlogo">${pic(r.logo_url,letterBadge(r))}</div>
          <div class="t2cardi">
            <div class="t2name">${esc(r.name)}</div>
            <div class="t2meta">${[rateOf(r),kinds(r)[0]?esc(kinds(r)[0]):'',r.area?esc(AREAS[r.area]||''):''].filter(Boolean).join(' · ')}</div>
            <div class="t2meta2">${[feeTxt(r),openTxt(r),distOf(r)<1e8?'📍 '+distOf(r).toFixed(1)+' كم':''].filter(Boolean).join(' · ')}</div>
          </div>
        </div>
      </div>`).join('')
      : ((q||'').trim() ? '<div class="t2empty">مفيش نتائج للبحث ده. جرّب كلمة تانية أو غيّر المنطقة.</div>' : (area && AREAS[area] ? '<div class="t2empty">مفيش مطاعم في «'+esc(AREAS[area])+'» لسه. جرّب منطقة تانية.</div>' : '<div class="t2empty">مفيش مطاعم متاحة دلوقتي. اختار منطقتك من فوق أو جرّب تشيل الفلاتر.</div>'));
  };

  let topT=null;
window.startTop=function(){clearInterval(topT);const el=document.getElementById('trow');if(!el)return;const ds=document.querySelectorAll('#tds i');
const dd=()=>{const f=el.firstElementChild;if(!f)return;const w=f.offsetWidth+10;if(!w)return;const i=Math.round(Math.abs(el.scrollLeft)/w);ds.forEach((x,k)=>x.className=k===i?'on':'')};
el.addEventListener('scroll',dd,{passive:true});dd();
let paused=false,rt=null;const pause=()=>{paused=true;clearTimeout(rt);rt=setTimeout(()=>{paused=false},5000)};
['touchstart','touchmove','pointerdown','wheel'].forEach(ev=>el.addEventListener(ev,pause,{passive:true}));
const next=()=>{if(paused)return;if(document.getElementById('trow')!==el){clearInterval(topT);return}const f=el.firstElementChild;if(!f)return;const w=f.offsetWidth+10;const max=el.scrollWidth-el.clientWidth;const cur=Math.abs(el.scrollLeft);const dir=getComputedStyle(el).direction==='rtl'?-1:1;el.scrollTo({left:dir*(cur+w>max+4?0:cur+w),behavior:'smooth'})};
topT=setInterval(next,4000)};
window.home=function(){
    const as=Object.entries(AREAS);
    const inArea=rests.filter(r=>inSec(r)&&(!area||r.area===area));
    const cc={}; inArea.forEach(r=>kinds(r).forEach(k=>cc[k]=(cc[k]||0)+1));
    const cs=Object.entries(cc).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x[0]);
    let lo=null; try{ lo=JSON.parse(localStorage.lastOrd||'null'); }catch(e){}
    if(lo&&!rests.find(x=>x.id===lo.rid)) lo=null;
    const top=inArea.slice().sort((a,b)=>((RR[b.id]?+RR[b.id].avg_stars:0)-(RR[a.id]?+RR[a.id].avg_stars:0))).slice(0,8);
    const near=NEAR?inArea.slice().sort((a,b)=>distOf(a)-distOf(b)).slice(0,8):[];
    document.getElementById('app').innerHTML=`
      <div class="t2hero">
        <form role="search" class="srch t2srch" action="javascript:void(0)" onsubmit="return searchGo(event)">
          <input id="sq" type="search" enterkeyhint="search" autocomplete="off" placeholder="ابحث عن مطعم أو ماركت أو صنف" value="${esc(q)}" oninput="window.__q=this.value;clearTimeout(window.__qt);window.__qt=setTimeout(function(){q=window.__q;window.list()},180)"><button type="button" id="micb" class="t2mic" onclick="voiceSearch()" aria-label="بحث بالصوت" title="ابحث بصوتك">🎤</button>
        </form>
        <div class="t2seg">
          <button class="${mkS==='food'?'on':''}" onclick="setSec('food')">🍽️ مطاعم</button>
          <button class="${mkS==='market'?'on':''}" onclick="setSec('market')">🛒 ماركت</button>
        </div>
      </div>
      ${lo?`<div class="t2last"><span>🔁 آخر طلب: <b>${esc(lo.rname)}</b></span><button onclick='reorder(${JSON.stringify(lo.rid)},${JSON.stringify(JSON.stringify(lo.items))})'>اطلب تاني</button></div>`:''}
      ${(()=>{const lv=liveOffers();const list=lv.length?lv:(demoOffer(inArea)?[demoOffer(inArea)]:[]);return list.length?`<div class="t2offers" id="t2of">${list.map(o=>`<div class="t2offer" style="${o.image_url?`background-image:linear-gradient(0deg,rgba(0,0,0,.72),rgba(0,0,0,.15)),url('${esc(o.image_url)}');background-size:cover;background-position:center`:''}" onclick="${o.demo?`openR('${o.restaurant_id}')`:(o.restaurant_id?`offerTap('${o.id}')`:'')}"><b>${esc(o.title)}</b><span>${esc(o.subtitle||'')}</span></div>`).join('')}</div>`:''})()}
      <div class="t2chips">
        <button class="t2chip ${!area?'on':''}" onclick="setArea('')">كل المناطق</button>
        ${as.map(([k,v])=>`<button class="t2chip ${area===k?'on':''}" onclick="setArea('${k}')">${v}</button>`).join('')}
      </div>
      <div class="t2chips t2chips2">
        ${[['open','🟢 مفتوح'],['near','📍 الأقرب'],['top','⭐ الأعلى تقييم'],['fav','❤️ المفضلة']].map(([k,t])=>`<button class="t2chip2 ${FL[k]?'on':''}" onclick="setFl('${k}')">${t}</button>`).join('')}
      </div>
      ${cs.length?`<div class="t2cats">${cs.map(k=>`<div class="t2cat ${cat===k?'on':''}" onclick="setCat('${k}')"><i>${EM[k]||'🍽️'}</i><span>${esc(k)}</span></div>`).join('')}</div>`:''}
      ${near.length?`<div class="t2sechead">📍 قريب منك</div><div class="t2row">${near.map(r=>`<div class="t2mini" onclick="openR('${r.id}')"><div class="t2minicv">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}</div><b>${esc(r.name)}</b><span>${distOf(r).toFixed(1)} كم · ${feeTxt(r)}</span></div>`).join('')}</div>`:''}
      ${top.length?`<div class="t2sechead">⭐ الأعلى تقييم</div><div class="t2row" id="trow">${top.map(r=>`<div class="t2mini" onclick="openR('${r.id}')"><div class="t2minicv">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}</div><b>${esc(r.name)}</b><span>${rateOf(r)||feeTxt(r)}</span></div>`).join('')}</div>`:''}
      <div class="dots" id="tds">${top.map(()=>'<i></i>').join('')}</div>
      <div class="t2sechead">${mkS==='market'?'🛒 ماركت في منطقتك':'🍽️ مطاعم في منطقتك'}</div>
      <div id="l"></div>
      <div class="t2note">الدفع كاش عند الاستلام أو محفظة/إنستاباي (لو متاحة). بيانات المطاعم من الإنترنت وممكن تتغير.</div>`;
    window.list(); try{ startAd(); }catch(e){} try{ startTop(); }catch(e){}
  };

  window.nav=function(){
    const items=[['home','🏠','الرئيسية'],['orders','🧾','طلباتي'],['help','☎️','خدمة العملاء'],['cart','🛒','السلة'+(count()?' ('+count()+')':'')]];
    document.getElementById('nav').innerHTML=items.map(([v,i,t])=>`<button class="${view===v?'on':''}" onclick="go('${v}')"><i>${i}</i>${t}</button>`).join('');
  };
})();

/* start the offers carousel after every home render */
(function(){
  var _h = window.home;
  window.home = function(){ var r = _h.apply(this, arguments); setTimeout(function(){ try{ window.startOffers(); }catch(e){} }, 500); return r; };
})();
