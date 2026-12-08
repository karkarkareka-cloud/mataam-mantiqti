/* وقت الوصول المتوقع — ETA helpers (customer pages) */
window.ETA_TRAVEL=window.ETA_TRAVEL||{ein:12,marg:18,khosous:15,nakhl:14};
window.etaLeft=function(o){
  if(!o)return null;
  if(o.status==='delivered')return {txt:'✅ اتسلم',late:false,m:0};
  if(!o.eta_at)return null;
  var ms=new Date(o.eta_at).getTime()-Date.now();
  var m=Math.round(ms/60000);
  if(m>=0)return {txt:'⏱️ باقي ~'+m+' دقيقة',late:false,m:m};
  return {txt:'⏰ متأخر '+Math.abs(m)+' دقيقة',late:true,m:m};
};
window.etaLine=function(o){
  var e=window.etaLeft(o);if(!e)return '';
  return '<div style="'+(e.late?'color:#b91c1c;font-weight:700':'')+'">'+e.txt+'</div>';
};
window.estEta=function(rid,ar){
  var arr=(typeof rests!=='undefined'&&rests)?rests:((window.rests)||[]);
  var r=arr.filter(function(x){return x.id===rid})[0];
  var prep=Number(r&&r.prep_min)||20;
  var t=(window.ETA_TRAVEL||{})[ar];
  var tr=(t==null?15:t);
  return prep+tr;
};
