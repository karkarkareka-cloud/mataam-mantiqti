(function(){
  var A='مطاعم منطقتي', B='طلبات منطقتي';
  function fixText(n){ if(n && n.nodeValue && n.nodeValue.indexOf(A)>=0){ n.nodeValue=n.nodeValue.split(A).join(B); } }
  function walk(root){
    if(!root) return;
    if(root.nodeType===3){ fixText(root); return; }
    if(root.nodeType!==1 && root.nodeType!==9 && root.nodeType!==11) return;
    try{
      var tw=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var n; while((n=tw.nextNode())) fixText(n);
    }catch(e){}
  }
  function run(){
    try{ walk(document.body); if(document.title && document.title.indexOf(A)>=0) document.title=document.title.split(A).join(B); }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', run); else run();
  try{
    new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){ var ad=ms[i].addedNodes; if(ad) for(var j=0;j<ad.length;j++) walk(ad[j]); }
    }).observe(document.documentElement,{childList:true,subtree:true});
  }catch(e){}
  setTimeout(run,800); setTimeout(run,2500); setTimeout(run,6000);
})();
