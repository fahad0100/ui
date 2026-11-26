export function createMapPicker({dialog,modal,toast}) {
 let point={lat:24.7136,lng:46.6753},zoom=12,choose=null;
 const project=p=>{const n=2**zoom;return {x:(p.lng+180)/360*n,y:(1-Math.asinh(Math.tan(p.lat*Math.PI/180))/Math.PI)/2*n};};
 const inverse=(x,y)=>({lng:x/2**zoom*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*y/2**zoom)))*180/Math.PI});
 function paint(){
  const el=document.querySelector('#location-map');if(!el)return;
  const center=project(point), width=el.clientWidth||320, height=260;
  el.innerHTML=Array.from({length:9},(_,i)=>{const dx=i%3-1,dy=Math.floor(i/3)-1,x=Math.floor(center.x)+dx,y=Math.floor(center.y)+dy,n=2**zoom;return `<img alt="" draggable="false" src="https://tile.openstreetmap.org/${zoom}/${(x+n)%n}/${Math.max(0,Math.min(n-1,y))}.png" style="left:${width/2+(x-center.x)*256}px;top:${height/2+(y-center.y)*256}px">`;}).join('')+'<span class="map-cross">＋</span><a class="map-attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
  document.querySelector('#location-coordinates').textContent=point.lat.toFixed(6)+', '+point.lng.toFixed(6);
 }
 function open(callback,initial){choose=callback;point=initial?{...initial}:{lat:24.7136,lng:46.6753};dialog('تحديد الموقع على الخريطة','<p class="small">اضغط على النقطة المطلوبة. يمكنك التكبير أو تحريك الخريطة بالأسهم، ثم تأكيد الموقع.</p><div class="row map-tools"><button class="outline" data-action="map-zoom" data-step="1">+</button><button class="outline" data-action="map-zoom" data-step="-1">−</button><button class="outline" data-action="map-pan" data-x="-1">→</button><button class="outline" data-action="map-pan" data-y="-1">↑</button><button class="outline" data-action="map-pan" data-y="1">↓</button><button class="outline" data-action="map-pan" data-x="1">←</button></div><div id="location-map" role="group" aria-label="اختر نقطة على الخريطة"></div><p id="location-coordinates" class="tiny ltr"></p><button class="outline wide" data-action="map-geolocate">استخدام موقعي الحالي</button><p class="tiny muted">الخريطة تحتاج اتصالًا بالإنترنت. لا يُطلب موقع جهازك إلا عند الضغط على استخدام موقعي.</p>','<button class="outline" data-action="close-modal">إلغاء</button><button class="primary" data-action="map-confirm">تأكيد الموقع</button>');paint();}
 document.addEventListener('click',e=>{
  const map=e.target.closest('#location-map');if(map&&!e.target.closest('a')){const r=map.getBoundingClientRect(),c=project(point);point=inverse(c.x+(e.clientX-r.left-r.width/2)/256,c.y+(e.clientY-r.top-130)/256);paint();return;}
  const b=e.target.closest('[data-action]');if(!b)return;
  if(b.dataset.action==='map-zoom'){zoom=Math.min(18,Math.max(3,zoom+Number(b.dataset.step)));paint();}
  if(b.dataset.action==='map-pan'){const c=project(point);point=inverse(c.x+Number(b.dataset.x||0)*.5,c.y+Number(b.dataset.y||0)*.5);paint();}
  if(b.dataset.action==='map-confirm'){choose?.({...point});modal.close();}
  if(b.dataset.action==='map-geolocate')navigator.geolocation?.getCurrentPosition(p=>{point={lat:p.coords.latitude,lng:p.coords.longitude};paint();},()=>toast('تعذر تحديد موقعك. اختر النقطة من الخريطة.'),{timeout:10000});
 });
 return {open};
}
