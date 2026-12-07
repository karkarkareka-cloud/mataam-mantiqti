/* MapLibre shim: keeps the app's Leaflet-style map calls, rendered by MapLibre GL */
(function(){
  var MAP_STYLE='https://tiles.openfreemap.org/styles/liberty';
  var inst=null, seq=0, ready=false, loading=false, queue=[];
  /* تحميل ماپ‌ليبري بعد ما الواجهة تبان (مش بيوقف أول رسم) */
  function loadLib(){
    if(window.maplibregl){onReady();return}
    if(loading)return; loading=true;
    var l=document.createElement('link');l.rel='stylesheet';l.href='https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css';document.head.appendChild(l);
    var s=document.createElement('script');s.src='https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js';s.async=true;
    s.onload=function(){onReady()};
    s.onerror=function(){loading=false;setTimeout(loadLib,2500)};
    document.head.appendChild(s);
  }
  function onReady(){if(ready)return;ready=true;var q=queue.slice();queue.length=0;q.forEach(function(f){try{f()}catch(e){}})}
  function whenReady(fn){if(ready){try{fn()}catch(e){}}else queue.push(fn)}
  function bounds(sw,ne){
    return {_sw:sw,_ne:ne,
      extend:function(o){return bounds([Math.min(sw[0],o._sw[0]),Math.min(sw[1],o._sw[1])],[Math.max(ne[0],o._ne[0]),Math.max(ne[1],o._ne[1])])},
      pad:function(f){return bounds([sw[0]-f,sw[1]-f],[ne[0]+f,ne[1]+f])},
      isValid:function(){return true}};
  }
  function toLL(p){if(Array.isArray(p))return {lat:p[0],lng:p[1]};return {lat:p.lat,lng:p.lng};}
  function bboxOf(x){
    if(!x)return null;
    if(x._sw)return [[x._sw[1],x._sw[0]],[x._ne[1],x._ne[0]]];
    if(Array.isArray(x)){
      if(!x.length)return null;
      var pts=x.map(toLL),la=pts.map(function(p){return p.lat}),ln=pts.map(function(p){return p.lng});
      return [[Math.min.apply(null,ln),Math.min.apply(null,la)],[Math.max.apply(null,ln),Math.max.apply(null,la)]];
    }
    return null;
  }
  function circleGeo(lat,lng,r){
    var n=72,pts=[];
    for(var i=0;i<=n;i++){var a=i*2*Math.PI/n;
      pts.push([lng+(r/111320/Math.cos(lat*Math.PI/180))*Math.cos(a),lat+(r/110540)*Math.sin(a)]);}
    return {type:'Feature',geometry:{type:'Polygon',coordinates:[pts]},properties:{}};
  }
  function run(fn){
    whenReady(function(){
      if(inst&&inst.isStyleLoaded()){try{fn()}catch(e){}}
      else if(inst){inst.once('load',function(){try{fn()}catch(e){}})}
    });
  }
  function map(id,opts){
    var zoom=13;
    loadLib();
    whenReady(function(){
      var m=new maplibregl.Map({container:id,style:MAP_STYLE,center:[31.33,30.145],zoom:13,minZoom:(opts&&opts.minZoom)||10,maxZoom:19,
        attributionControl:{compact:true},dragRotate:false,pitchWithRotate:false,touchZoomRotate:false,fadeDuration:200});
      try{m.touchZoomRotate.disableRotation()}catch(e){}
      inst=m; zoom=m.getZoom();
      m.on('zoom',function(){zoom=m.getZoom()});
    });
    var w={
      get _m(){return inst},
      setView:function(ll,z){whenReady(function(){inst.jumpTo({center:[ll[1],ll[0]],zoom:z})})},
      fitBounds:function(x,o){var bb=bboxOf(x);if(!bb)return;whenReady(function(){var m=inst;var p=(o&&o.padding)?o.padding[0]:40;var h=(m.getContainer()||{}).clientHeight||window.innerHeight;var top=Math.max(p,128),bot=Math.max(p,72);if(top+bot>h*0.78){top=Math.round(h*0.4);bot=Math.round(h*0.3)}m.fitBounds(bb,{padding:{top:top,bottom:bot,left:34,right:34},maxZoom:(o&&o.maxZoom)||17,duration:650})})},
      setMaxBounds:function(x){var bb=bboxOf(x);if(bb)whenReady(function(){inst.setMaxBounds(bb)})},
      on:function(ev,cb){if(ev==='click')whenReady(function(){inst.on('click',function(e){cb({latlng:{lat:e.lngLat.lat,lng:e.lngLat.lng}});})})},
      removeLayer:function(l){try{l.remove()}catch(e){}},
      getContainer:function(){return document.getElementById(id)},
      invalidateSize:function(){whenReady(function(){inst.resize()})},
      getZoom:function(){return zoom}
    };
    return w;
  }
  function marker(ll,o){
    var el=document.createElement('div');
    el.innerHTML=(o.icon&&o.icon.html)||'';
    var node=el.firstElementChild||el;
    var pos=[ll[1],ll[0]],mk=null;
    function ensure(){
      if(!mk)mk=new maplibregl.Marker({element:node,anchor:'center',draggable:!!o.draggable}).setLngLat(pos);
      return mk;
    }
    var w={
      setLatLng:function(p){pos=[p[1],p[0]];if(mk)mk.setLngLat(pos);return w},
      getLatLng:function(){return {lat:pos[1],lng:pos[0]}},
      setIcon:function(ic){var d=document.createElement('div');d.innerHTML=ic.html;var n=d.firstElementChild;if(n)node.innerHTML=n.innerHTML;return w},
      on:function(ev,cb){if(ev==='dragend')whenReady(function(){ensure().on('dragend',function(){cb(w.getLatLng())})});return w},
      addTo:function(){whenReady(function(){ensure().addTo(inst)});return w},
      remove:function(){if(mk){try{mk.remove()}catch(e){}}}
    };
    return w;
  }
  function circle(ll,o){
    var id='shp'+(++seq),feat=circleGeo(ll[0],ll[1],o.radius),added=false;
    var w={
      addTo:function(){
        run(function(){
          inst.addSource(id,{type:'geojson',data:feat});
          inst.addLayer({id:id,type:'fill',source:id,paint:{'fill-color':o.fillColor||'#c2410c','fill-opacity':o.fillOpacity==null?0.07:o.fillOpacity}});
          inst.addLayer({id:id+'l',type:'line',source:id,paint:{'line-color':o.color||'#c2410c','line-width':o.weight||1.5,'line-dasharray':[3,2]}});
          added=true;
        });
        return w;
      },
      remove:function(){run(function(){if(!added)return;try{inst.removeLayer(id+'l')}catch(e){}try{inst.removeLayer(id)}catch(e){}try{inst.removeSource(id)}catch(e){}added=false;})}
    };
    return w;
  }
  function polyline(pts,o){
    var id='shp'+(++seq);
    var feat={type:'Feature',geometry:{type:'LineString',coordinates:pts.map(function(p){return [p[1],p[0]]})},properties:{}};
    var added=false;
    var w={
      addTo:function(){
        run(function(){
          inst.addSource(id,{type:'geojson',data:feat});
          inst.addLayer({id:id,type:'line',source:id,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':o.color||'#c2410c','line-width':o.weight||4,'line-dasharray':[2,1.6]}});
          added=true;
        });
        return w;
      },
      remove:function(){run(function(){if(!added)return;try{inst.removeLayer(id)}catch(e){}try{inst.removeSource(id)}catch(e){}added=false;})}
    };
    return w;
  }
  window.L={
    map:map, marker:marker, circle:circle, polyline:polyline,
    latLngBounds:function(a,b){return bounds(a,b)},
    divIcon:function(o){return o}
  };
})();
