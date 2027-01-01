/* Talabat-style restaurant page: overrides menu(). Logic stays in app.js. */
(function(){

  // per-item icon: name keywords -> section keywords -> restaurant kind
  const IEM=[
    [/بيتزا/,'🍕'],
    [/كريب/,'🥞'],
    [/فطير|فطائر|فطيره/,'🥞'],
    [/حواوشي|حواوشى/,'🥙'],
    [/برجر|برجير/,'🍔'],
    [/شاورما|شاورمه/,'🌯'],
    [/سوري|سندوتش|ساندوتش|صاج|تورتيلا/,'🌯'],
    [/شيش|كباب|كفته|كفتة|مشوي|مشويات|ريش|طرب|ستيك/,'🍖'],
    [/فراخ|دجاج|بانيه|تشيكن|زنجر|ستربس|طيور/,'🍗'],
    [/جمبري|جمبرى|روبيان/,'🦐'],
    [/سمك|فسيخ|رنجه|بلطي|بوري|سي فود/,'🐟'],
    [/كبده|كبدة|سجق|مخ|ممبار|موزه/,'🥘'],
    [/محشي|ورق عنب|ورق لحوم/,'🍃'],
    [/فتة|فتت/,'🍲'],
    [/مكرون|مكرونه|بشاميل|اسباجتي|باستا|نودلز|قلم/,'🍝'],
    [/طاجن|طواجن|صيني|صواني|مقلوبه|مقلوبة/,'🍲'],
    [/كشري|كشرى/,'🍚'],
    [/ملوخي|باميه|بامية|سبانخ|خضار/,'🥬'],
    [/سلطه|سلطة|سلطات|تبوله|تبولة/,'🥗'],
    [/شورب/,'🍜'],
    [/بطاطس|فرايز|شيبسي/,'🍟'],
    [/طعمي|فلافل/,'🧆'],
    [/حمص|طحينه|طحينة|بابا غنوج/,'🥣'],
    [/بصل/,'🧅'],
    [/مخلل|طرشي/,'🥒'],
    [/زيتون/,'🫒'],
    [/جبن|جبنه|موتزاريلا|شيدر|كيري|رومي/,'🧀'],
    [/بيض|اومليت|أومليت/,'🥚'],
    [/عيش|خبز|توست/,'🍞'],
    [/كنافه|كنافة|بقلاوه|بقلاوة|بسبوسه|بسبوسة|نوتيلا|كيك|تورت|شوكولات|مهلبيه|مهلبية|بلبن|ام علي|أم علي/,'🍰'],
    [/عصير|ليمون|مانجو|برتقال|كوكتيل|مشروب/,'🥤'],
    [/مياه|ميه|ماء|زجاجه|زجاجة/,'💧'],
    [/شاي|قهوه|قهوة|نسكافيه|كابتشينو/,'☕'],
    [/ايس كريم|آيس كريم|ايسكريم/,'🍨'],
    [/فاكه|فواكه/,'🍎'],
    [/صوص|كاتشب|مايونيز|بهار|توابل|شطه|شطة|سمنه|سمنة/,'🧂'],
    [/بوكس|وجبه|وجبة|كومبو|عرض/,'🍱']
  ];
  const SEM=[
    [/اضافات|إضافات/,'🥣'],
    [/مشروب/,'🥤'],
    [/حلو/,'🍰'],
    [/سلط|مقبلات/,'🥗'],
    [/صواني|صوانى|طواجن/,'🍲'],
    [/بوكس/,'🍱'],
    [/عروض/,'🎁']
  ];
  function itemEm(i,sec,r){
    const t=String(i.name||'');
    for(let k=0;k<IEM.length;k++){ if(IEM[k][0].test(t)) return IEM[k][1]; }
    const s=String(sec||'');
    for(let k=0;k<SEM.length;k++){ if(SEM[k][0].test(s)) return SEM[k][1]; }
    return EM[kinds(r)[0]]||'🍽️';
  }
  function itemPic(i,sec,r){
    const generic=EM[kinds(r)[0]]||'🍽️';
    const u=i.image_url;
    const stored=u?String(u):'';
    if(stored && !(stored.indexOf('emoji:')===0 && stored.slice(6)===generic)) return pic(stored,generic);
    return pic('emoji:'+itemEm(i,sec,r),generic);
  }
  function pill(t){return `<span class="t3pill">${t}</span>`}
  window.menu=function(){
    const r=cur; if(!r) return;
    const groups={}; items.forEach(i=>{(groups[i.section||'الأصناف']=groups[i.section||'الأصناف']||[]).push(i)});
    const names=Object.keys(groups).sort((a,b)=>(/^إضافات/.test(a)?1:0)-(/^إضافات/.test(b)?1:0));
    const qtyOf=(id,vi)=>cart.rid===r.id?(cart.lines[id+'|'+vi]?.qty||0):0;
    const closed=isClosed(r);
    const stepper=(i,vi)=>{
      if(closed) return '';
      const n=qtyOf(i.id,vi);
      if(!n) return `<button class="t3add" onclick="add('${i.id}',${vi},1)">+</button>`;
      return `<div class="t3qty"><button onclick="add('${i.id}',${vi},-1)">−</button><b>${n}</b><button onclick="add('${i.id}',${vi},1)">+</button></div>`;
    };
    const afv=(r.area_fees||{})[area];
    const fee=(typeof ownFee==='function')?ownFee(r,area):((area&&afv!==undefined&&afv!==null&&afv!=='')?Number(afv):null);
    const pills=[];
    if(r.delivery_time) pills.push('⏱ '+dtx(r.delivery_time));
    pills.push(fee==null?'🛵 التوصيل حسب المنطقة':(fee>0?'🛵 توصيل '+fee+' ج':'🚚 توصيل مجاني'));
    if(num(r.min_order)) pills.push('🧾 أقل طلب '+r.min_order+' ج');
    if(r.hours) pills.push('🕒 '+esc(r.hours));
    const rt=RR[r.id]?'⭐ '+Number(RR[r.id].avg_stars).toFixed(1)+' ('+RR[r.id].n+')':'';
    const app=document.getElementById('app');
    app.innerHTML=`
      <div class="t3hero">
        <div class="t3cov">${pic(r.cover_url,EM[kinds(r)[0]]||'🍽️')}</div>
        <button class="t3back" onclick="go('home')">→</button>
        ${closed?'<span class="t3closed">مقفول دلوقتي</span>':'<span class="t3open">مفتوح</span>'}
      </div>
      <div class="t3head">
        <div class="t3logo">${pic(r.logo_url,'🍴')}</div>
        <div class="t3hn">
          <h2>${esc(r.name)}</h2>
          <div class="t3hk">${esc(kinds(r).join(' · ')||'')}${(r.address||AREAS[r.area])?' · '+esc(r.address||AREAS[r.area]):''}</div>
          <div class="t3hmeta">${rt?`<b class="t3rate">${rt}</b>`:''}</div>
        </div>
      </div>
      ${pills.length?`<div class="t3pills">${pills.map(pill).join('')}</div>`:''}
      ${(()=>{const of=(curOffer&&curOffer.restaurant_id===r.id)?curOffer:(offers||[]).filter(function(o){return o.restaurant_id===r.id})[0];return of?`<div class="t3offer" style="cursor:pointer" onclick="offerTap('${of.id}')"><b>🎁 ${esc(of.title)}</b><span>${esc(of.subtitle||'')}</span></div>`:''})()}
      ${closed?`<div class="t3warn">🔴 المطعم مقفول دلوقتي ومش بيستقبل طلبات.${r.is_open!==false&&r.open_time?' بيفتح الساعة '+t12(r.open_time)+'.':' جرّب بعدين.'}</div>`:''}
      ${infoSet(r)?'':'<div class="t3warn">بيانات التوصيل لسه ما اتحددتش لمطعم ده. اتأكد من المطعم بالتليفون قبل الطلب.</div>'}
      ${(r.phones||[]).length?`<div class="t3phones">${(r.phones||[]).map(p=>`<a class="t3phone" href="tel:${p}">📞 ${p}</a>`).join('')}</div>`:''}
      ${items.length?`
        <div class="t3tabs">${names.map((n,k)=>`<button onclick="document.getElementById('s${k}').scrollIntoView({behavior:'smooth',block:'start'})">${esc(n)}</button>`).join('')}</div>
        ${names.map((n,k)=>`<div class="t3sec" id="s${k}">
          <h3>${esc(n)}</h3>
          <div class="t3list">${groups[n].map(i=>{
            const v=Array.isArray(i.variants)&&i.variants.length?i.variants:null;

            return `<div class="t3item">
              <div class="t3ib">
                <b>${esc(i.name)}</b>
                ${i.description?`<div class="t3desc">${esc(i.description)}</div>`:''}
                ${v?v.map((x,vi)=>`<div class="t3var"><span>${esc(x.n)} · <b>${pd(x.p)} ج</b></span>${stepper(i,vi)}</div>`).join(''):`<div class="t3var"><b>${pd(i.price)} ج</b>${stepper(i,-1)}</div>`}
              </div>
              <div class="t3ir"><div class="t3img">${itemPic(i,n,r)}</div></div>
            </div>`;
          }).join('')}</div>
        </div>`).join('')}
        <div class="t3note">المنيو من الإنترنت وممكن يتغير.</div>`
      :`<div class="t3warn">المنيو لسه مضافش على التطبيق. تقدر تتصل بالمطعم، أو تكتب طلبك بنفسك.</div>
        <button class="t3free" onclick="freeOrder()">اكتب طلبك بنفسك</button>`}`;
    const hd=document.querySelector('header');
    if(hd) document.documentElement.style.setProperty('--hh',hd.offsetHeight+'px');
  };
})();
