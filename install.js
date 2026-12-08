(function(){
  try{
    if('serviceWorker' in navigator){
      var swHadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', function(){
        if(!swHadController) return;
        try{ if(sessionStorage.getItem('swReload')==='1') return; sessionStorage.setItem('swReload','1'); }catch(e){}
        setTimeout(function(){ try{ sessionStorage.removeItem('swReload') }catch(e){} }, 15000);
        location.reload();
      });
      window.addEventListener('load', function(){
        navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).then(function(reg){
          function check(){ try{ reg.update() }catch(e){} }
          check();
          setTimeout(check, 4000);
          document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='visible') check(); });
          setInterval(check, 60*60*1000);
        }).catch(function(){});
      });
    }
  }catch(e){}

  function isInApp(ua){
    ua = ua || navigator.userAgent || '';
    if (/WhatsApp|FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Twitter|Snapchat|Pinterest/i.test(ua)) return true;
    if (/Android/i.test(ua) && /;\s*wv\)/i.test(ua)) return true;
    return false;
  }
  window.__isInApp = isInApp;

  function inAppBanner(){
    if (sessionStorage.getItem('inappHide') === '1') return;
    var ua = navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var steps;
    if (isIOS) steps = 'دوس زرار <b>المشاركة</b> (المربع اللي فيه سهم لفوق) تحت، وبعدين اختار <b>«فتح في سفاري»</b>.';
    else if (/Android/i.test(ua)) steps = 'دوس على النقط الثلاثة <b>⋮</b> فوق يمين، وبعدين اختار <b>«فتح في كروم»</b>.';
    else steps = 'افتح اللينك من <b>كروم</b> أو <b>سفاري</b> مباشرة.';
    var d = document.createElement('div');
    d.id = 'inappbar';
    d.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#7c2d12;color:#fff;padding:12px 14px;font:14px/1.65 system-ui,sans-serif;direction:rtl;box-shadow:0 6px 18px rgba(0,0,0,.3)';
    d.innerHTML = '<div style="display:flex;gap:10px;align-items:flex-start"><div style="font-size:20px">🌐</div><div style="flex:1"><b>انت فاتح التطبيق من جوه واتساب</b><div style="opacity:.92;margin-top:4px">عشان كل حاجة تشتغل صح (والإشعارات والتثبيت)، ' + steps + '</div></div><button id="inappx" style="background:transparent;border:0;color:#fff;font-size:22px;line-height:1;padding:0 6px;cursor:pointer">×</button></div>';
    document.body.appendChild(d);
    document.getElementById('inappx').onclick = function(){ sessionStorage.setItem('inappHide','1'); d.remove(); };
  }
  window.__inappBanner = inAppBanner;

  function iosBrowserBanner(){
    if (sessionStorage.getItem('inappHide') === '1') return;
    var d = document.createElement('div');
    d.id = 'iosbar';
    d.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#7c2d12;color:#fff;padding:12px 14px;font:14px/1.65 system-ui,sans-serif;direction:rtl;box-shadow:0 6px 18px rgba(0,0,0,.3)';
    d.innerHTML = '<div style="display:flex;gap:10px;align-items:flex-start"><div style="font-size:20px">\uD83D\uDCF2</div><div style="flex:1"><b>التثبيت على الآيفون بيتم من سفاري بس</b><div style="opacity:.92;margin-top:4px">المتصفح اللي انت فيه مش بيثبت تطبيقات على الآيفون. افتح اللينك في <b>سفاري</b>، وبعدين دوس زرار <b>المشاركة</b> (المربع اللي فيه سهم لفوق) \u2190 <b>\u00ABإضافة إلى الشاشة الرئيسية\u00BB</b>.</div></div><button id="iosx" style="background:transparent;border:0;color:#fff;font-size:22px;line-height:1;padding:0 6px;cursor:pointer">\u00D7</button></div>';
    document.body.appendChild(d);
    document.getElementById('iosx').onclick = function(){ sessionStorage.setItem('inappHide','1'); d.remove(); };
  }
  window.__iosBanner = iosBrowserBanner;


  function isSA(){ try{ return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone===true; }catch(e){ return false; } }
  var standalone = isSA();
  if (standalone) { try{ localStorage.setItem('instInstalled','1'); }catch(e){} return; }
  // migration: old build set this flag on dismiss, so it lied for people who never installed
  try{ if(localStorage.getItem('instInstalled')==='1') localStorage.removeItem('instInstalled'); }catch(e){}

  // ---- small install hint bar (all pages) ----
  function installHint(){
    var LS_HINT='instHintDone';
    try{ if(localStorage.getItem(LS_HINT)==='1') return; }catch(e){}
    var ua=navigator.userAgent||'';
    var ios=/iPad|iPhone|iPod/.test(ua) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
    var inapp=false; try{ inapp=isInApp(ua); }catch(e){}
    var txt;
    if(inapp){
      txt = ios
        ? 'من جوه واتساب: <b>المشاركة</b> فوق \u2190 <b>\u00ABفتح في سفاري\u00BB</b>، وبعدها ثبّت من سفاري.'
        : 'من جوه واتساب: <b>\u22EE</b> فوق يمين \u2190 <b>\u00ABفتح في كروم\u00BB</b>، وبعدها ثبّت من كروم.';
    } else {
      txt = ios
        ? 'من <b>سفاري</b>: زرار المشاركة، ثم <b>\u00ABإضافة إلى الشاشة الرئيسية\u00BB</b>'
        : 'من <b>كروم</b>: النقط الثلاث فوق يمين، ثم <b>إضافة إلى الشاشة الرئيسية</b>';
    }
    var bar=document.createElement('div');
    bar.id='insthint';
    bar.style.cssText='position:fixed;top:0;left:0;right:0;z-index:100000;background:#fff7ed;border-bottom:2px solid #fdba74;box-shadow:0 4px 14px rgba(0,0,0,.12);padding:8px 10px;display:flex;align-items:center;gap:8px;direction:rtl;font:13px/1.45 system-ui,sans-serif;color:#1c1917';
    bar.innerHTML='<div style="width:26px;height:26px;flex:0 0 auto;border-radius:7px;overflow:hidden;background:#fff"><img src="icon-192.png" alt="" width="26" height="26" style="display:block;width:26px;height:26px"></div>'
      +'<div style="flex:1;min-width:0"><b>ثبّت التطبيق على موبايلك</b><div id="insthinttxt" style="color:#57534e;font-size:12px;line-height:1.35;margin-top:2px">'+txt+'</div></div>'
      +'<button id="insthintok" type="button" style="flex:0 0 auto;background:#c2410c;color:#fff;border:0;border-radius:9px;padding:8px 14px;font:700 13px system-ui,sans-serif;cursor:pointer">تمام</button>';
    function reserve(){
      try{
        var h=Math.round(bar.getBoundingClientRect().height);
        if(!h) return;
        document.documentElement.style.setProperty('--ih',h+'px');
        if(!document.getElementById('insthintfix')){
          var st=document.createElement('style'); st.id='insthintfix';
          st.textContent='body{padding-top:var(--ih,0px)}header{top:var(--ih,0px)}.secbar{top:calc(48px + var(--ih,0px))}';
          (document.head||document.documentElement).appendChild(st);
        }
      }catch(e){}
    }
    function unreserve(){
      try{ var st=document.getElementById('insthintfix'); if(st) st.remove(); }catch(e){}
      try{ document.documentElement.style.removeProperty('--ih'); }catch(e){}
    }
    function mount(){ if(document.body){ document.body.appendChild(bar); reserve(); } else document.addEventListener('DOMContentLoaded',mount); }
    mount();
    window.addEventListener('load',reserve); window.addEventListener('resize',reserve);
    var ok=document.getElementById('insthintok');
    var tx=document.getElementById('insthinttxt');
    function canPrompt(){ return !!window.__bip; }
    function sync(){
      if(!ok) return;
      if(canPrompt()){
        ok.textContent='ثبّت';
        if(tx) tx.innerHTML='دوس <b>ثبّت</b> وهتلاقي التطبيق على شاشة موبايلك.';
        ok.onclick=function(){
          var pr=window.__bip;
          try{ pr.prompt(); }catch(e){}
          try{ pr.userChoice.then(function(c){ if(c&&c.outcome==='accepted'){ try{ localStorage.setItem(LS_HINT,'1'); }catch(e){} try{ bar.remove(); }catch(e){} unreserve(); } }).catch(function(){}); }catch(e){}
        };
      }else{
        ok.textContent='تمام';
        ok.onclick=function(){ try{ localStorage.setItem(LS_HINT,'1'); }catch(e){} try{ bar.remove(); }catch(e){} unreserve(); };
      }
    }
    sync();
    window.addEventListener('bipready',sync);
    window.addEventListener('beforeinstallprompt',function(){ setTimeout(sync,0); });
  }
  try{ installHint(); }catch(e){}

  // ---- big install screen on first open (all pages) ----
  var LS_OK2='instInstalled';
  function g2(k){ try{ return localStorage.getItem(k) }catch(e){ return null } }
  function s2(k,v){ try{ localStorage.setItem(k,v) }catch(e){} }
  function appName(){
    try{
      var mf=document.querySelector('link[rel="manifest"]');
      var h=mf?(mf.getAttribute('href')||''):'';
      if(/restaurant/.test(h)) return 'لوحة المطعم';
      if(/driver/.test(h)) return 'لوحة المندوب';
      if(/admin/.test(h)) return 'لوحة الإدارة';
    }catch(e){}
    return 'طلبات منطقتي';
  }
  function isIOSDev(ua){ ua=ua||navigator.userAgent||''; return /iPad|iPhone|iPod/.test(ua) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1); }
  function bigScreen(){
    var ua=navigator.userAgent||'';
    var ios=isIOSDev(ua);
    var inapp=isInApp(ua);
    var name=appName();
    var stepsHtml;
    if(ios) stepsHtml='<ol style="padding-inline-start:20px;margin:6px 0 0;color:#44403c;font-size:13.5px;line-height:1.8"><li>افتح اللينك في <b>سفاري</b>.</li><li>دوس زرار <b>المشاركة</b> (المربع اللي فيه سهم لفوق).</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b> ثم <b>«إضافة»</b>.</li></ol>';
    else if(inapp) stepsHtml='<ol style="padding-inline-start:20px;margin:6px 0 0;color:#44403c;font-size:13.5px;line-height:1.8"><li>دوس <b>⋮</b> فوق يمين.</li><li>اختار <b>«فتح في كروم»</b>.</li><li>دوس <b>«ثبّت التطبيق»</b>.</li></ol>';
    else stepsHtml='<ol style="padding-inline-start:20px;margin:6px 0 0;color:#44403c;font-size:13.5px;line-height:1.8"><li>دوس <b>⋮</b> فوق يمين (أو أيقونة التثبيت في شريط العنوان).</li><li>اختار <b>«تثبيت التطبيق»</b>.</li><li>دوس <b>«تثبيت»</b>.</li></ol>';
    var d=document.createElement('div');
    d.id='instbig';
    d.style.cssText='position:fixed;inset:0;z-index:99998;background:rgba(28,25,23,.55);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:system-ui,sans-serif';
    d.innerHTML='<div style="background:#fff;border-radius:20px;max-width:420px;width:100%;padding:20px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35);max-height:88vh;overflow:auto">'
      +'<div style="width:72px;height:72px;margin:0 auto 10px;border-radius:18px;overflow:hidden;background:#fff7ed;display:flex;align-items:center;justify-content:center"><img src="icon-192.png" width="72" height="72" alt="" style="display:block;width:72px;height:72px"></div>'
      +'<h2 style="margin:0 0 14px;font-size:20px;color:#1c1917">'+name+'</h2>'
      +'<button id="instbiggo" style="width:100%;background:#c2410c;color:#fff;border:0;border-radius:14px;padding:15px;font:800 16px system-ui;cursor:pointer">ثبّت التطبيق</button>'
      +'<div id="instbigsteps" style="display:none;text-align:right">'+stepsHtml+'</div>'
      +'<button id="instbigx" style="margin-top:14px;background:transparent;border:0;color:#a8a29e;font:600 13px system-ui;cursor:pointer">متابعة من غير تثبيت</button>'
      +'</div>';
    document.body.appendChild(d);
    try{ var _b=document.getElementById('instbar'); if(_b) _b.remove(); var _bb=document.getElementById('instbtn'); if(_bb) _bb.remove(); }catch(e){}
    var _ia=false; try{ _ia=isInApp(navigator.userAgent||''); }catch(e){}
    if(_ia){ var _gb=document.getElementById('instbiggo'); if(_gb) _gb.textContent = ios ? 'إزاي أفتحه في سفاري؟' : 'إزاي أفتحه في كروم؟'; }
    var go=document.getElementById('instbiggo');
    var st=document.getElementById('instbigsteps');
    function canP(){ return !!window.__bip && !_ia; }
    function syncBig(){ if(!go) return; if(canP() && st) st.style.display='none'; }
    go.onclick=function(){
      var pr=window.__bip;
      if(canP()){
        try{ pr.prompt(); }catch(e){}
        try{ pr.userChoice.then(function(c){ if(c&&c.outcome==='accepted'){ try{ sessionStorage.setItem('instBigSession','1'); }catch(e){} try{ d.remove() }catch(e){} } }).catch(function(){}); }catch(e){}
        return;
      }
      if(st){ st.style.display='block'; try{ st.scrollIntoView({behavior:'smooth',block:'nearest'}) }catch(e){} }
    };
    syncBig();
    window.addEventListener('bipready',syncBig);
    window.addEventListener('beforeinstallprompt',function(){ setTimeout(syncBig,0); });
    document.getElementById('instbigx').onclick=function(){ try{ sessionStorage.setItem('instBigSession','1'); }catch(e){} d.remove(); };
    d.onclick=function(e){ if(e&&e.target===d){ try{ sessionStorage.setItem('instBigSession','1'); }catch(_){} try{ d.remove() }catch(_){} } };
    try{ var _wi=setInterval(function(){ if(!document.getElementById('instbig')){ clearInterval(_wi); return; } if(window.__view==='cart'||window.__view==='checkout'||window.__view==='track'){ clearInterval(_wi); try{ d.remove() }catch(_){} } },400); }catch(_){}
    window.addEventListener('appinstalled',function(){ s2(LS_OK2,'1'); try{ d.remove() }catch(e){} });
  }
  window.__bigInstallScreen=bigScreen;
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); window.__bip=e; });
  var bigSess=false; try{ bigSess = sessionStorage.getItem('instBigSession')==='1'; }catch(e){}
  var canShowBig = !isSA() && !bigSess && !/[?&]instskip=1/.test(location.search);
  var isCustomerPage = (function(){ try{ var mf=document.querySelector('link[rel="manifest"]'); return !!mf && /(^|\/)manifest\.json/.test(mf.getAttribute('href')||''); }catch(e){ return false; } })();
  var BLOCKVIEW={cart:1,checkout:1,track:1};
  window.__bigInstallMaybe=function(){
    if(!canShowBig || window.__bigShown) return;
    if(!localStorage.role && !isCustomerPage) return;
    if(BLOCKVIEW[window.__view]){
      if(!window.__bigWait){ var n=0; window.__bigWait=setInterval(function(){
        n++;
        if(!BLOCKVIEW[window.__view]){ clearInterval(window.__bigWait); window.__bigWait=null; window.__bigInstallMaybe(); }
        if(n>20){ clearInterval(window.__bigWait); window.__bigWait=null; }
      },3000); }
      return;
    }
    window.__bigShown=1;
    setTimeout(bigScreen, 900);
  };
  if (canShowBig && /[?&]instbig=1/.test(location.search)) { setTimeout(function(){ window.__bigInstallMaybe(); }, 700); }
  return;


  var forced = /[?&]inapptest=1/.test(location.search);
  if (isInApp() || forced) { inAppBanner(); return; }
  var uaX = navigator.userAgent || '';
  var isIOSX = /iPad|iPhone|iPod/.test(uaX) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOSX && /CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/i.test(uaX)) iosBrowserBanner();

  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var isCustomerApp = !!document.querySelector('link[rel="manifest"][href="manifest.json"]');

  function steps(){
    if (isIOS) return '<li>افتح التطبيق من متصفح <b>سفاري</b> (مش من جوه واتساب أو فيسبوك).</li><li>دوس زرار <b>المشاركة</b> (المربع اللي فيه سهم لفوق) تحت في النص.</li><li>انزل في القائمة واختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>«إضافة»</b> — كده التطبيق بقى أيقونة على موبايلك زي أي برنامج.</li>';
    if (isAndroid) return '<li>افتح التطبيق من متصفح <b>كروم</b>.</li><li>دوس على النقط الثلاثة <b>⋮</b> فوق يمين.</li><li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>«تثبيت»</b> — الأيقونة بتنزل على شاشة موبايلك.</li>';
    return '<li>افتح التطبيق من كروم أو إيدج على الكمبيوتر.</li><li>دوس أيقونة <b>التثبيت</b> اللي في شريط العنوان (مربع فيه سهم لتحت).</li><li>دوس <b>«تثبيت»</b>.</li>';
  }
  function dialog(){
    var d = document.createElement('div');
    d.id = 'instdlg';
    d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl';
    d.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:420px;width:100%;padding:18px;font:14px/1.7 system-ui,sans-serif;color:#1c1917;max-height:85vh;overflow:auto">'
      + '<h3 style="margin:0 0 8px;font-size:17px">📲 ثبّت التطبيق على موبايلك</h3>'
      + '<div style="color:#57534e;margin-bottom:10px">من غير أي ملف APK ومن غير رسالة تحذير — التطبيق بيتثبت من المتصفح مباشرة.</div>'
      + '<ol style="padding-inline-start:20px;margin:0 0 12px">' + steps() + '</ol>'
      + '<div style="color:#57534e;font-size:13px;margin-bottom:12px">بعد التثبيت هتلاقي أيقونة «طلبات منطقتي» على شاشتك، وبتفتح زي أي تطبيق عادي.</div>'
      + '<button id="instdone" style="background:#c2410c;color:#fff;border:0;border-radius:10px;padding:10px 18px;font:600 14px system-ui">تمام</button> '
      + '<button id="instnever" style="background:#f5f5f4;color:#44403c;border:0;border-radius:10px;padding:10px 14px;font:600 13px system-ui">متظهرش تاني</button>'
      + '</div>';
    document.body.appendChild(d);
    document.getElementById('instdone').onclick = function(){ d.remove(); };
    document.getElementById('instnever').onclick = function(){ try{localStorage.setItem('instNever','1')}catch(e){}; d.remove(); hide(false); };
    d.onclick = function(ev){ if (ev.target === d) d.remove(); };
  }

  var LS_OK='instInstalled', LS_SEEN='instSeen', LS_NEVER='instNever';
  function get(k){ try{ return localStorage.getItem(k) }catch(e){ return null } }
  function set(k,v){ try{ localStorage.setItem(k,v) }catch(e){} }

  if (!isCustomerApp){
    if (get('hideInstall') === '1') return;
    var dp0 = null;
    window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); dp0 = e; });
    var btn = document.createElement('button');
    btn.id = 'instbtn'; btn.type = 'button'; btn.textContent = '📲 ثبّت التطبيق';
    btn.style.cssText = 'position:fixed;bottom:82px;left:12px;z-index:9990;background:#c2410c;color:#fff;border:0;border-radius:999px;padding:9px 14px;font:600 13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;direction:rtl';
    document.body.appendChild(btn);
    btn.onclick = function(){ if (dp0) { dp0.prompt(); dp0.userChoice.then(function(){ dp0=null; }).catch(function(){}); return; } dialog(); };
    return;
  }

  // ---- customer app: install bar ----
  var test = /[?&]installtest=1/.test(location.search);
  if (!test){
    if (get(LS_OK) === '1' || get(LS_NEVER) === '1') return;
    var seen = +(get(LS_SEEN) || 0);
    if (seen && (Date.now() - seen) < 30*864e5) return;
  }

  var dp = window.__bip || null;
  var bar = document.createElement('div');
  bar.id = 'instbar';
  bar.style.cssText = 'position:fixed;left:8px;right:8px;bottom:calc(64px + env(safe-area-inset-bottom));z-index:9990;background:#fff;color:#1c1917;border:1px solid #fed7aa;border-radius:14px;box-shadow:0 10px 26px rgba(0,0,0,.20);padding:10px 12px;display:flex;align-items:center;gap:10px;font:14px/1.45 system-ui,sans-serif;direction:rtl;transform:translateY(160%);transition:transform .35s ease,opacity .35s ease;opacity:0';
  bar.innerHTML = '<div style="width:38px;height:38px;flex:0 0 auto;border-radius:10px;overflow:hidden;background:#fff7ed"><img src="icon.svg" alt="" width="38" height="38" style="display:block;width:38px;height:38px"></div>'
    + '<div style="flex:1;min-width:0"><b style="display:block;font-size:14px;line-height:1.35">ثبّت التطبيق على شاشتك</b><span id="instsub" style="display:block;color:#78716c;font-size:12px;line-height:1.35"></span></div>'
    + '<button id="instgo" type="button" style="flex:0 0 auto;background:#c2410c;color:#fff;border:0;border-radius:10px;padding:9px 14px;font:700 13px system-ui,sans-serif;cursor:pointer;white-space:nowrap"></button>'
    + '<button id="instx" type="button" aria-label="قفل" style="flex:0 0 auto;background:transparent;border:0;color:#a8a29e;font-size:22px;line-height:1;padding:0 2px;cursor:pointer">×</button>';

  function hide(remember){
    try{ bar.style.transform='translateY(160%)'; bar.style.opacity='0'; }catch(e){}
    setTimeout(function(){ try{ bar.remove() }catch(e){} }, 400);
    if (remember) set(LS_SEEN, String(Date.now()));
  }
  function label(){
    var go = document.getElementById('instgo'), sub = document.getElementById('instsub');
    if (!go) return;
    if (dp){ go.textContent = 'تثبيت'; sub.textContent = 'ضغطة واحدة والأيقونة تبقى على شاشتك'; }
    else if (isIOS){ go.textContent = 'إزاي؟'; sub.textContent = 'المشاركة ← إضافة إلى الشاشة الرئيسية'; }
    else { go.textContent = 'إزاي؟'; sub.textContent = 'ثبتها من قائمة المتصفح في ثانية'; }
  }
  function grab(){
    if (window.__bip && !dp){ dp = window.__bip; label(); }
  }
  window.addEventListener('bipready', grab);
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); window.__bip = e; grab(); });
  window.addEventListener('appinstalled', function(){ set(LS_OK,'1'); hide(false); });

  document.body.appendChild(bar);
  label();
  setTimeout(function(){ try{ bar.style.transform='translateY(0)'; bar.style.opacity='1'; }catch(e){} }, 1200);

  document.getElementById('instx').onclick = function(){ hide(true); };
  document.getElementById('instgo').onclick = function(){
    if (!dp){ dialog(); return; }
    var p = dp;
    try{ p.prompt(); }catch(e){ dialog(); return; }
    p.userChoice.then(function(c){
      dp = null;
      if (c && c.outcome === 'accepted'){ set(LS_OK,'1'); hide(false); }
      else hide(true);
    }).catch(function(){ hide(true); });
  };
})();
