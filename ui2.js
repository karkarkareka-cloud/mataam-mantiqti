/* Talabat-style UI layer: overrides home, list, nav. Logic stays in app.js. */
(function(){
  function money(v){ return (v==null||v==='')?'':Number(v)+' ج'; }
  function rateOf(r){ const x=RR[r.id]; return x?('⭐ '+Number(x.avg_stars).toFixed(1)+' ('+x.n+')'):''; }
  function feeTxt(r){ const f=feeFor(r,area); return (f===0?'توصيل مجاني':(f?('توصيل '+f+' ج'):'توصيل حسب المنطقة')); }
  function liveOffers(){ return (offers||[]).filter(function(o){ return o.restaurant_id && (rests||[]).some(function(r){ return r.id===o.restaurant_id; }); }); }
  function openTxt(r){ return isClosed(r)?'<span class="t2closed">مقفول دلوقتي</span>':'<span class="t2open">مفتوح</span>'; }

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
          <div class="t2cardlogo">${pic(r.logo_url,'🍴')}</div>
          <div class="t2cardi">
            <div class="t2name">${esc(r.name)}</div>
            <div class="t2meta">${rateOf(r)?rateOf(r)+' · ':''}${esc(kinds(r)[0]||'')}${r.area?' · '+esc(AREAS[r.area]||''):''}</div>
            <div class="t2meta2">${feeTxt(r)} · ${openTxt(r)}${distOf(r)<1e8?' · 📍 '+distOf(r).toFixed(1)+' كم':''}</div>
          </div>
        </div>
      </div>`).join('')
      : '<div class="t2empty">مفيش نتائج للبحث ده. جرّب كلمة تانية أو غيّر المنطقة.</div>';
  };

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
          <input id="sq" type="search" enterkeyhint="search" autocomplete="off" placeholder="ابحث عن مطعم أو ماركت أو صنف" value="${esc(q)}" oninput="q=this.value;window.list()">
        </form>
        <div class="t2seg">
          <button class="${mkS==='food'?'on':''}" onclick="setSec('food')">🍽️ مطاعم</button>
          <button class="${mkS==='market'?'on':''}" onclick="setSec('market')">🛒 ماركت</button>
        </div>
      </div>
      ${lo?`<div class="t2last"><span>🔁 آخر طلب: <b>${esc(lo.rname)}</b></span><button onclick='reorder(${JSON.stringify(lo.rid)},${JSON.stringify(JSON.stringify(lo.items))})'>اطلب تاني</button></div>`:''}
      ${liveOffers().length?`<div class="t2offers" id="t2of">${liveOffers().map(o=>`<div class="t2offer" style="${o.image_url?`background-image:linear-gradient(0deg,rgba(0,0,0,.72),rgba(0,0,0,.15)),url('${esc(o.image_url)}');background-size:cover;background-position:center`:''}" onclick="${o.restaurant_id?`openR('${o.restaurant_id}','${o.id}')`:''}"><b>${esc(o.title)}</b><span>${esc(o.subtitle||'')}</span></div>`).join('')}</div>`:''}
      <div class="t2chips">
        <button class="t2chip ${!area?'on':''}" onclick="setArea('')">كل المناطق</button>
        ${as.map(([k,v])=>`<button class="t2chip ${area===k?'on':''}" onclick="setArea('${k}')">${v}</button>`).join('')}
      </div>
      <div class="t2chips t2chips2">
        ${[['open','🟢 مفتوح'],...(rests.some(r=>feeFor(r,area)===0)?[['free','🚚 توصيل مجاني']]:[]),['near','📍 الأقرب'],['top','⭐ الأعلى تقييم'],['fav','❤️ المفضلة']].map(([k,t])=>`<button class="t2chip2 ${FL[k]?'on':''}" onclick="setFl('${k}')">${t}</button>`).join('')}
      </div>
      ${cs.length?`<div class="t2cats">${cs.map(k=>`<div class="t2cat ${cat===k?'on':''}" onclick="setCat('${k}')"><i>${EM[k]||'🍽️'}</i><span>${esc(k)}</span></div>`).join('')}</div>`:''}
      ${near.length?`<div class="t2sechead">📍 قريب منك</div><div class="t2row">${near.map(r=>`<div class="t2mini" onclick="openR('${r.id}')"><div class="t2minicv">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}</div><b>${esc(r.name)}</b><span>${distOf(r).toFixed(1)} كم · ${feeTxt(r)}</span></div>`).join('')}</div>`:''}
      ${top.length?`<div class="t2sechead">⭐ الأعلى تقييم</div><div class="t2row">${top.map(r=>`<div class="t2mini" onclick="openR('${r.id}')"><div class="t2minicv">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}</div><b>${esc(r.name)}</b><span>${rateOf(r)||feeTxt(r)}</span></div>`).join('')}</div>`:''}
      <div class="t2sechead">${mkS==='market'?'🛒 ماركت في منطقتك':'🍽️ مطاعم في منطقتك'}</div>
      <div id="l"></div>
      <div class="t2note">الدفع كاش عند الاستلام أو محفظة/إنستاباي (لو متاحة). بيانات المطاعم من الإنترنت وممكن تتغير، واللي مكتوب عليه "عينة" تجريبي.</div>`;
    window.list(); try{ startAd(); }catch(e){}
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
