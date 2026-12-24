/* Talabat-style checkout: overrides checkout(). All logic stays in app.js. */
(function(){
  window.checkout=async function(){
    if(!count()){go('cart');return}
    const free=cart.lines.free;
    if(!free&&cart.rid){
      const rr=rests.find(x=>x.id===cart.rid);
      try{
        const {data}=await sb.rpc('delivery_quote',{p_rest:cart.rid,p_area:area||null,p_lat:(typeof plat!=='undefined'?plat:null),p_lng:(typeof plng!=='undefined'?plng:null)});
        if(data&&data.fee!=null){cart.fee=Number(data.fee);window.__FEEQ=data}
        else if(rr){cart.fee=cartFee(rr);window.__FEEQ=null}
      }catch(e){if(rr){cart.fee=cartFee(rr);window.__FEEQ=null}}
      save()
    }
    const rows=Object.values(cart.lines).map(l=>`<div class="t5row"><span>${esc(l.name)} <b class="t5q">× ${l.qty}</b></span><b>${l.price*l.qty} ج</b></div>`).join('');
    const tot=free?0:sub()+(cart.promo?0:cart.fee);
    $('#app').innerHTML=`
      <div class="t5head">
        <button class="t5back" onclick="go('cart')">→</button>
        <div class="t5ht"><b>تأكيد الطلب</b><span>${esc(cart.rname||'')}</span></div>
      </div>
      ${free?`<div class="t5card"><textarea id="ft" rows="3" placeholder="اكتب طلبك هنا"></textarea></div>`:`
      <div class="t5card">
        ${rows}
        <div class="t5row t5fee" id="feeRow"><span>التوصيل${window.__FEEQ&&window.__FEEQ.source==='restaurant'?' (سعر المطعم)':''}</span><b>${cart.promo?'<s>'+cart.fee+'</s> مجاني 🎁':(cart.fee?cart.fee+' ج':'بيتحدد عند التأكيد')}</b></div>
        <div class="t5row t5tot"><span>الإجمالي</span><b id="totRow">${tot} ج</b></div>
        <div class="t5muted" style="margin-top:6px">💵 الدفع كاش عند الاستلام · الإجمالي النهائي (أكل + توصيل) والسعر بيتقفل بعد ما تأكد الطلب</div>
      </div>
      ${cart.fee&&PROMO_ON?`<div class="t5card t5promo">
        <div class="t5prow"><input id="pc" placeholder="كود خصم (اختياري)" value="${esc(cart.promo||'')}" ${cart.promo?'disabled':''}>${cart.promo?'<button class="t5sec" onclick="cart.promo=null;save();checkout()">شيل الكود</button>':'<button class="t5sec" onclick="applyPromo()">تطبيق</button>'}</div>
        <div id="pm" class="t5muted">${cart.promo?'✅ كود الخصم متفعّل: توصيل مجاني':''}</div>
      </div>`:''}<div class="t5card"><h3>طلب خاص</h3><textarea id="sp" rows="2" placeholder="اكتب أي حاجة عايزها ومش في المنيو (اختياري)"></textarea></div>`}
      <div id="ckmsg" class="t5msg" style="display:none"></div>
      <div class="t5card">
        <h3>بيانات التوصيل</h3>
        <input id="nm" placeholder="الاسم" value="${esc(localStorage.nm||'')}">
        <input id="ph" type="tel" placeholder="رقم موبايلك" value="${esc(localStorage.ph||'')}" onchange="loadPts()" oninput="clearTimeout(window.__pt);window.__pt=setTimeout(loadPts,700)">
        <select id="ar" onchange="areaChg(this.value)">${Object.entries(AREAS).map(([k,v])=>`<option value="${k}" ${k===area?'selected':''}>${v}</option>`).join('')}</select>
        <textarea id="ad" rows="2" placeholder="العنوان بالتفصيل">${esc(localStorage.ad||'')}</textarea>
        <input id="nt" placeholder="ملاحظات (اختياري)" value="${esc(window.__nt||'')}">
      </div>
      <div class="t5card">
        <h3>⏱️ وقت الوصول المتوقع</h3>
        <div class="t5muted">حوالي ${typeof estEta==='function'?estEta(cart.rid,area):35} دقيقة من لحظة قبول المطعم (تحضير + الطريق)</div>
      </div>
      <div class="t5card">
        <h3>⏰ وقت التوصيل</h3>
        <select id="sch" onchange="schChg(this.value)"><option value="0">دلوقتي (أسرع وقت)</option><option value="30">بعد نص ساعة</option><option value="60">بعد ساعة</option><option value="120">بعد ساعتين</option><option value="custom">وقت محدد…</option></select>
        <div id="schx"></div>
      </div>
      <div class="t5card" id="pts"><div class="t5muted">جاري حساب نقاطك…</div></div>
      <div class="t5card">
        <h3>📍 الموقع على الخريطة</h3>
        <div id="map"></div>
        <button class="t5sec" type="button" onclick="ckLoc()">استخدم موقعي الحالي</button>
        <div id="ms" class="t5muted"></div>
      </div>
      <div class="t5card">
        <h3>طريقة الدفع</h3>
        <div id="pmx"></div>
      </div>
      <div class="t5note">أول ما تدوس «تأكيد الطلب» الطلب بيتسجل ويوصل للمطعم على طول، وبعدها بيفتح واتساب برسالة فيها تفاصيل الطلب — ابعتها لو عايز.</div>
      <div class="t5bar"><button class="t5go" onclick="send()">✅ تأكيد الطلب</button></div>`;
    initMap();loadPM();loadPts()
  };

  window.ckMsg=function(t){
    var el=document.getElementById('ckmsg');
    if(!el){ try{ alert(t); }catch(e){} return; }
    el.textContent=t; el.style.display='block';
    try{ el.scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){}
  };
  window.notify=function(t){ if(document.getElementById('ckmsg')){ window.ckMsg(t); return; } if(typeof toast==='function'){ toast(t); return; } window.ckMsg(t); };

  window.ckLoc=function(){
    var st=document.getElementById('ms');
    function say(t){ if(st) st.textContent=t; }
    if(!navigator.geolocation){ say('المتصفح مش بيدعم تحديد الموقع. حدد مكانك على الخريطة بإيدك.'); return; }
    say('بنجيب موقعك…');
    var done=false;
    var to=setTimeout(function(){ if(!done){ done=true; say('ما جبش الموقع في الوقت. حدد مكانك على الخريطة بإيدك أو اكتب العنوان.'); } },16000);
    try{
      navigator.geolocation.getCurrentPosition(function(p){
        if(done) return; done=true; clearTimeout(to);
        try{ setPin(p.coords.latitude,p.coords.longitude,16); }catch(e){}
        say('✔ الموقع اتحدد. تقدر تسحب الدبوس.');
      },function(){
        if(done) return; done=true; clearTimeout(to);
        say('مفيش إذن موقع. مش مشكلة — اكتب العنوان بالتفصيل وكمّل عادي.');
      },{enableHighAccuracy:false,timeout:12000,maximumAge:60000});
    }catch(e){
      if(!done){ done=true; clearTimeout(to); say('مفيش إذن موقع. اكتب العنوان بالتفصيل وكمّل عادي.'); }
    }
  };
})();
