/* Talabat-style cart: overrides cartV(). Logic stays in app.js. */
(function(){
  window.cartV=function(){
    const app=document.getElementById('app');
    if(!count()){ app.innerHTML='<div class="t4empty"><div class="t4emptyi">🛒</div><b>السلة فاضية</b><div class="t4emptys">اختار مطعم وضيف أصناف</div><button class="t4go" onclick="go(\'home\')">اتفرج على المطاعم</button></div>'; return; }
    const free=cart.lines.free;
    const lines=Object.entries(cart.lines);
    const total=sub()+(cart.fee||0);
    const short=cart.min&&sub()<cart.min?cart.min-sub():0;
    app.innerHTML=`
      <div class="t4head">
        <button class="t4back" onclick="go('home')">→</button>
        <div class="t4ht"><b>سلتك</b><span>${esc(cart.rname||'')}</span></div>
        <button class="t4clr" onclick="if(confirm('تفضي السلة كلها؟'))clearCart()">إفراغ</button>
      </div>
      <div class="t4list">
        ${lines.map(([k,l])=>`<div class="t4item">
          <div class="t4ib"><b>${esc(l.name)}</b>${l.sample?' <span class="t4tag">عينة</span>':''}<div class="t4p">${l.price?l.price+' ج':''}</div></div>
          ${k==='free'?'':`<div class="t4qty"><button onclick="cq('${k}',-1)">−</button><b>${l.qty}</b><button onclick="cq('${k}',1)">+</button></div>`}
          ${k==='free'?'':`<div class="t4lt">${(l.price*l.qty)||0} ج</div>`}
        </div>`).join('')}
      </div>
      ${free?'':`<div class="t4sum">
        <div class="t4row"><span>المجموع</span><b>${sub()} ج</b></div>
        ${cart.fee?`<div class="t4row"><span>التوصيل</span><b>${feeIsDef((rests.find(x=>x.id===cart.rid)||{}),area)?'يبدأ من '+cart.fee+' ج':cart.fee+' ج'}</b></div>`:'<div class="t4row"><span>التوصيل</span><b class="t4muted">بيتحدد عند التأكيد</b></div>'}
        <div class="t4row t4tot"><span>الإجمالي</span><b>${cart.fee?total:sub()} ج</b></div>
      </div>`}
      ${short?`<div class="t4warn">أقل طلب ${cart.min} ج — ناقص ${short} ج.</div>`:''}
      <div class="t4actions">
        <button class="t4go" onclick="toCheckout()">متابعة للطلب</button>
        <button class="t4sec" onclick="go('home')">ضيف أصناف تانية</button>
      </div>`;
  };
})();
