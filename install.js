(function(){
  try{ if('serviceWorker' in navigator){ window.addEventListener('load', function(){ navigator.serviceWorker.getRegistration().then(function(r){ if(!r) navigator.serviceWorker.register('sw.js').catch(function(){}) }).catch(function(){}) }); } }catch(e){}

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

  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;

  var forced = /[?&]inapptest=1/.test(location.search);
  if (isInApp() || forced) { inAppBanner(); return; }

  if (localStorage.getItem('hideInstall') === '1') return;
  var dp = null;
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(navigator.userAgent);
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); dp = e; });
  var btn = document.createElement('button');
  btn.id = 'instbtn';
  btn.type = 'button';
  btn.textContent = '📲 ثبّت التطبيق';
  btn.style.cssText = 'position:fixed;bottom:82px;left:12px;z-index:9990;background:#c2410c;color:#fff;border:0;border-radius:999px;padding:9px 14px;font:600 13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;direction:rtl';
  document.body.appendChild(btn);
  setTimeout(function(){ try{ btn.style.display='none' }catch(e){} }, 12000);
  function steps(){
    if (isIOS) return '<li>افتح التطبيق من متصفح <b>سفاري</b> (مش من جوه واتساب أو فيسبوك).</li><li>دوس زرار <b>المشاركة</b> (المربع اللي فيه سهم لفوق) تحت في النص.</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b> من القائمة.</li><li>دوس <b>«إضافة»</b> — كده التطبيق بقى أيقونة على موبايلك زي أي برنامج.</li>';
    if (isAndroid) return '<li>افتح التطبيق من متصفح <b>كروم</b>.</li><li>دوس على النقط الثلاثة <b>⋮</b> فوق يمين.</li><li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>«تثبيت»</b> — الأيقونة بتنزل على شاشة موبايلك.</li>';
    return '<li>افتح التطبيق من كروم أو إيدج على الكمبيوتر.</li><li>دوس أيقونة <b>التثبيت</b> اللي في شريط العنوان (مربع فيه سهم لتحت).</li><li>دوس <b>«تثبيت»</b>.</li>';
  }
  function open(){
    var d = document.createElement('div');
    d.id = 'instdlg';
    d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl';
    d.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:420px;width:100%;padding:18px;font:14px/1.7 system-ui,sans-serif;color:#1c1917;max-height:85vh;overflow:auto">'
      + '<h3 style="margin:0 0 8px;font-size:17px">📲 ثبّت التطبيق على موبايلك</h3>'
      + '<div style="color:#57534e;margin-bottom:10px">من غير أي ملف APK ومن غير رسالة تحذير — التطبيق بيتثبت من المتصفح مباشرة.</div>'
      + '<ol style="padding-inline-start:20px;margin:0 0 12px">' + steps() + '</ol>'
      + '<div style="color:#57534e;font-size:13px;margin-bottom:12px">بعد التثبيت هتلاقي أيقونة «مطاعم منطقتي» على شاشتك، وبتفتح زي أي تطبيق عادي.</div>'
      + '<button id="instdone" style="background:#c2410c;color:#fff;border:0;border-radius:10px;padding:10px 18px;font:600 14px system-ui">تمام</button> '
      + '<button id="insthide" style="background:#f5f5f4;color:#44403c;border:0;border-radius:10px;padding:10px 14px;font:600 13px system-ui">متظهرش تاني</button>'
      + '</div>';
    document.body.appendChild(d);
    document.getElementById('instdone').onclick = function(){ d.remove(); };
    document.getElementById('insthide').onclick = function(){ localStorage.setItem('hideInstall','1'); d.remove(); btn.remove(); };
    d.onclick = function(ev){ if (ev.target === d) d.remove(); };
  }
  btn.onclick = function(){
    if (dp) { dp.prompt(); dp.userChoice.then(function(){ dp = null; }).catch(function(){}); return; }
    open();
  };
})();
