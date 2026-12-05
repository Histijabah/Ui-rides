const $=s=>document.querySelector(s),LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},SV=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sid=LS('ui_session',null);if(!sid)location.href='index.html';
const users=()=>LS('ui_users',[]),byId=id=>users().find(u=>u.id===id),meU=()=>byId(sid);
if(!meU()){localStorage.removeItem('ui_session');location.href='index.html';throw 0}
const ME=meU(),isD=ME.role==='driver';
$('#uName').textContent=ME.name;$('#uRole').textContent=isD?'Driver':'Rider';
$('#out').onclick=()=>{if(isD)setOnline(false);localStorage.removeItem('ui_session');location.href='index.html'};
// ---- Campus (preset coordinates are approximate; search and map-pin cover every other place)
const VERIFIED={'Main Gate':[7.4406,3.9036],'Mellanby Hall':[7.4457,3.9000],'Tedder Hall':[7.4456,3.8990],'Trenchard Hall':[7.4450,3.9000],'Kenneth Dike Library':[7.4470,3.8961]}; // checked against Bing Maps, Wikidata, Waze and WorldPlaces
const PLACES=Object.assign({},LS('ui_places_v3',{}),VERIFIED); // other places are loaded from OpenStreetMap below
const BOUNDS=[[7.418,3.870],[7.470,3.9042]],CENTER=[7.4445,3.9000];
const inCampus=p=>p.lat>=BOUNDS[0][0]&&p.lat<=BOUNDS[1][0]&&p.lng>=BOUNDS[0][1]&&p.lng<=BOUNDS[1][1];
const dist=(a,b)=>{const R=6371,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dg=r(b.lng-a.lng),h=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dg/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const ORDER=['Main Gate','Queen Elizabeth II Hall','Trenchard Hall','Mellanby Hall','Tedder Hall','SUB (Student Union)','Kenneth Dike Library']; // order of the road from the gate
const placeNames=()=>Object.keys(PLACES).sort((a,b)=>{const ia=ORDER.indexOf(a),ib=ORDER.indexOf(b);if(ia>=0&&ib>=0)return ia-ib;if(ia>=0)return -1;if(ib>=0)return 1;return dist(P(a),P('Main Gate'))-dist(P(b),P('Main Gate'))});
const P=n=>PLACES[n]?{lat:PLACES[n][0],lng:PLACES[n][1]}:{lat:CENTER[0],lng:CENTER[1]};
const nearest=p=>Object.keys(PLACES).reduce((a,b)=>dist(p,P(b))<dist(p,P(a))?b:a);
const eta=km=>Math.max(1,Math.round(km*1.3/15*60));
// ---- Real map (integer zoom steps keep tiles sharp; satellite view for the clearest detail)
const map=L.map('map',{minZoom:15,maxZoom:19,zoomSnap:1,zoomControl:false,maxBounds:L.latLngBounds(BOUNDS).pad(.02),maxBoundsViscosity:1}).setView(CENTER,16);
L.control.zoom({position:'bottomright'}).addTo(map);
const streets=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
const satImg=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,maxNativeZoom:18,attribution:'Imagery © Esri',zIndex:1});
const satRoads=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,maxNativeZoom:18,zIndex:2});
const satNames=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,maxNativeZoom:18,zIndex:3});
const sat=L.layerGroup([satImg,satRoads,satNames]); // satellite photo plus road and place names
L.control.layers({'Streets':streets,'Satellite':sat},null,{position:'topright'}).addTo(map);
const [[s0,w0],[n0,e0]]=BOUNDS;
L.polygon([[[-85,-180],[-85,180],[85,180],[85,-180]],[[s0,w0],[s0,e0],[n0,e0],[n0,w0]]],{stroke:false,fillColor:'#0B1F4B',fillOpacity:.35,interactive:false}).addTo(map);
L.rectangle(BOUNDS,{color:'#F5B800',weight:3,fill:false,interactive:false}).addTo(map);
const placeLayer=L.layerGroup().addTo(map);
function drawPlaces(){placeLayer.clearLayers();Object.keys(PLACES).forEach(n=>L.circleMarker(PLACES[n],{radius:6,color:'#0B1F4B',fillColor:'#fff',fillOpacity:1,weight:3}).bindTooltip(n,{permanent:true,direction:'right',offset:[8,0],className:'place-label'}).addTo(placeLayer))}
drawPlaces();
// ---- Real landmark positions from OpenStreetMap (Overpass). Saved in the browser so they also work offline next time.
const WANT=[['Main Gate',/main gate|u\.?i\.? gate|university of ibadan gate/i],['Queen Elizabeth II Hall',/queen elizabeth/i],['Trenchard Hall',/trenchard/i],['Mellanby Hall',/mellanby/i],['Tedder Hall',/tedder/i],['SUB (Student Union)',/student union|students' union/i],['Kenneth Dike Library',/kenneth dike|\bkdl\b/i],['Awolowo Hall',/awolowo/i],['Kuti Hall',/kuti hall/i],['Bello Hall',/bello hall/i],['Faculty of Technology',/faculty of technology/i],['Faculty of Science',/faculty of science/i]];
const OQ='[out:json][timeout:25];nwr["name"~"Queen Elizabeth|Trenchard|Mellanby|Tedder|Student Union|Kenneth Dike|Awolowo|Kuti|Bello|Faculty of Technology|Faculty of Science|Main Gate|UI Gate|University of Ibadan Gate",i][!"highway"]('+BOUNDS[0][0]+','+BOUNDS[0][1]+','+BOUNDS[1][0]+','+BOUNDS[1][1]+');out center tags;';
fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(OQ)}).then(r=>r.json()).then(j=>{
 const got={},bld=e=>e.tags&&e.tags.building?1:0,real=e=>e.tags&&(e.tags.building||e.tags.amenity||e.tags.office);
 (j.elements||[]).sort((a,b)=>bld(b)-bld(a)).forEach(e=>{const nm=(e.tags&&e.tags.name)||'',c=e.center||(e.lat!=null?{lat:e.lat,lon:e.lon}:null);if(!c||!real(e)||!inCampus({lat:c.lat,lng:c.lon}))return;
  for(const [k,re] of WANT){if(re.test(nm)&&!got[k]&&!VERIFIED[k]){got[k]=[+c.lat.toFixed(5),+c.lon.toFixed(5)];break}}});
 if(Object.keys(got).length){Object.assign(PLACES,got);SV('ui_places_v3',Object.assign(LS('ui_places_v3',{}),got));drawPlaces()}
}).catch(()=>{});
const zl=()=>$('#map').classList.toggle('zlow',map.getZoom()<16);map.on('zoomend',zl);zl(); // landmark names show from zoom 16
const layer=L.layerGroup().addTo(map);
const Y='#F5B800',O='#F26A1B',G='#9aa3b8',N='#0B1F4B';
const dotI=c=>L.divIcon({className:'',html:`<div class="mk" style="background:${c}"></div>`,iconSize:[18,18]});
const ringI=c=>L.divIcon({className:'',html:`<div class="mk ring" style="border-color:${c}"></div>`,iconSize:[26,26]});
// ---- GPS
let pos=null,sim=false,pickMode=null,pins={},found=[],selFrom='me',selTo='',note='';
const gpsMsg=h=>$('#gps').innerHTML=h;
function setPos(p,s){pos=p;sim=s;gpsMsg(s?'Demo location (GPS is outside campus). Tap the map to move yourself.':'Live GPS on campus.<br>Near '+esc(nearest(p)))}
function fallback(m){setPos(P('Kenneth Dike Library'),true);gpsMsg(esc(m)+'<br>Demo location in use. Tap the map to move.')}
{if(navigator.geolocation)navigator.geolocation.watchPosition(g=>{const p={lat:g.coords.latitude,lng:g.coords.longitude};inCampus(p)?setPos(p,false):setPos(sim&&pos?pos:P('Kenneth Dike Library'),true)},()=>fallback('GPS unavailable.'),{enableHighAccuracy:true,maximumAge:3000});else fallback('GPS not supported.')}
map.on('click',e=>{const p={lat:e.latlng.lat,lng:e.latlng.lng};
 if(pickMode){if(!inCampus(p)){note='That spot is outside the campus.'}else{pins[pickMode]={...p,name:'Pinned spot near '+nearest(p)};if(pickMode==='from')selFrom='pin-from';else selTo='pin-to';note=''}pickMode=null;lastSig='';tick()}
 else if(sim){setPos(p,true);tick()}});
// ---- Data
const rides=()=>LS('ui_rides',[]),saveRides=r=>SV('ui_rides',r),posAll=()=>LS('ui_pos',{});
const upd=(id,fn)=>{const r=rides(),x=r.find(q=>q.id===id);if(x){fn(x);saveRides(r)}};
function setOnline(v){const u=users(),m=u.find(x=>x.id===sid);m.online=v;SV('ui_users',u)}
const act=r=>['pending','accepted','ongoing'].includes(r.status);
const loc=k=>k==='me'?(pos?{...pos,name:'Near '+nearest(pos)}:null):k.startsWith('pin-')?pins[k.slice(4)]:k.startsWith('F:')?found[+k.slice(2)]:PLACES[k]?{...P(k),name:k}:null;
// Real road routes from OSRM (falls back to a straight dashed line)
const RC={};let lastFetch=0;
function road(a,b){const k=[a.lat,a.lng,b.lat,b.lng].map(x=>x.toFixed(3)).join();if(RC[k])return RC[k];
 if(Date.now()-lastFetch>4000){lastFetch=Date.now();fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`).then(r=>r.json()).then(j=>{if(j.routes&&j.routes[0])RC[k]=j.routes[0].geometry.coordinates.map(c=>[c[1],c[0]])}).catch(()=>{})}return null}
// ---- Panel
const panel=$('#panel');let lastSig='';
const opts=(sel)=>{const l=[['me','My current location']];if(pins.from&&sel!=='to'||pins.to&&sel==='to')l.push(['pin-'+sel,'📌 Pinned spot']);found.forEach((f,i)=>l.push(['F:'+i,'🔎 '+f.name]));placeNames().forEach(n=>l.push([n,n]));return(sel==='to'?[['','Choose destination']]:[]).concat(sel==='to'?l.slice(1):l)};
const optHtml=(sel,cur)=>opts(sel).map(([v,t])=>`<option value="${esc(v)}"${v===cur?' selected':''}>${esc(t)}</option>`).join('');
function tick(){
 const R=rides(),pa=posAll(),U=users(),now=Date.now(),fresh=id=>pa[id]&&now-pa[id].t<8000;
 if(pos&&(!isD||meU().online)){pa[sid]={...pos,t:now};SV('ui_pos',pa)}
 const drivers=U.filter(u=>u.role==='driver'),online=drivers.filter(u=>u.online&&fresh(u.id)),busy=new Set(R.filter(r=>r.status==='accepted'||r.status==='ongoing').map(r=>r.driver));
 layer.clearLayers();
 const mk=(p,ic,tip,perm)=>L.marker([p.lat,p.lng],{icon:ic}).bindTooltip(tip,{permanent:!!perm,direction:'top',offset:[0,-10]}).addTo(layer);
 const line=(a,b)=>{const g=road(a,b);L.polyline(g||[[a.lat,a.lng],[b.lat,b.lng]],{color:N,weight:5,opacity:.8,dashArray:g?null:'4 8'}).addTo(layer)};
 const nearby=(ref,ex)=>online.filter(u=>!busy.has(u.id)&&u.id!==ex).map(u=>({u,d:dist(pa[u.id],ref)})).sort((x,y)=>x.d-y.d).slice(0,3);
 const nearHtml=(n,a)=>n.length?n.map(({u,d})=>`<div class="card"><div><b>${esc(u.name)}</b><small>${esc(u.vehicle.type)} · ${esc(u.vehicle.plate)}</small></div><span class="pill">${eta(d)} min</span><button class="b gold sm" data-a="${a}" data-id="${u.id}">Book</button></div>`).join(''):'<p class="muted">No other drivers available nearby right now.</p>';
 let html='',sig='';
 {
  const mine=isD?R.find(r=>r.driver===sid&&act(r)):R.find(r=>r.rider===sid&&(act(r)||(r.status==='done'&&!r.ack)));
  online.forEach(u=>mk(pa[u.id],dotI(busy.has(u.id)?O:Y),u.id===sid?'You (driver)':u.name+' · '+u.vehicle.type+(busy.has(u.id)?' (on a trip)':' (available)'),u.id===sid||(mine&&u.id===mine.driver)));
  if(!isD&&pos)mk(pos,dotI(N),'You',true);
  if(mine){const a=mine.from,b=mine.toPos,other=byId(isD?mine.rider:mine.driver),op=other&&fresh(other.id)?pa[other.id]:null;
   mk(a,ringI('#2E9E4F'),'Pickup: '+mine.fromName,true);mk(b,ringI('#D93025'),'Destination: '+mine.to,true);
   if(isD&&op&&mine.status!=='pending')mk(op,dotI(N),'Rider: '+other.name,true);
   const dp=isD?pos:op,tgt=mine.status==='ongoing'?b:a,e=dp?eta(dist(dp,tgt)):null;
   if(dp&&(mine.status==='accepted'||mine.status==='ongoing'))line(dp,tgt);
   const route=`<div class="card"><div><small>From</small>${esc(mine.fromName)}</div><div><small>To</small>${esc(mine.to)}</div></div>`;
   if(mine.status==='pending'){const n=nearby(a);sig='p'+mine.id+n.map(x=>x.u.id+eta(x.d));html=`<h3>Looking for a driver</h3>${route}<p class="muted">Or choose a nearby driver:</p>${nearHtml(n,'want')}<button class="b line" data-a="cancel">Cancel request</button>`}
   else if(mine.status==='done'){sig='d'+mine.id;html=`<h3>Trip complete</h3><p class="muted">You reached ${esc(mine.to)}. Thanks for riding with UI Rides.</p><button class="b gold" data-a="ack">Book another ride</button>`}
   else if(!isD){const v=other.vehicle,late=mine.status==='accepted'&&mine.eta0&&now-mine.accT>(mine.eta0+2)*60000,n=mine.status==='accepted'?nearby(a,other.id):[];
    sig='a'+mine.id+mine.status+e+late+n.map(x=>x.u.id+eta(x.d));
    html=`<h3>${mine.status==='ongoing'?'On the way to '+esc(mine.to):'Your driver is coming'}</h3><div class="card"><div><b>${esc(other.name)}</b><small>${esc(v.type)} · ${esc(v.model||'')} · ${esc(v.plate)}</small><small>${esc(other.phone)}</small></div>${e?`<span class="pill">${e} min</span>`:''}</div>${route}`+(mine.status==='accepted'?`${late?'<div class="warn">Your driver is running late. Book a closer driver below and your current ride will be cancelled.</div>':'<p class="muted">Driver not arriving? Switch to a closer one:</p>'}${nearHtml(n,'switch')}<button class="b line" data-a="cancel">Cancel ride</button>`:'')}
   else{sig='j'+mine.id+mine.status+e;html=`<h3>${mine.status==='ongoing'?'Heading to drop-off':'Go to pickup'}</h3><div class="card"><div><b>${esc(other.name)}</b><small>${esc(other.phone)}</small></div>${e?`<span class="pill">${e} min</span>`:''}</div>${route}<button class="b gold" data-a="${mine.status==='accepted'?'pick':'finish'}">${mine.status==='accepted'?'Rider picked up':'Complete trip'}</button>`}
  }else if(!isD){
   if(pins.from)mk(pins.from,ringI('#2E9E4F'),'Pickup pin');if(pins.to)mk(pins.to,ringI('#D93025'),'Destination pin');
   sig=['rf',online.length,selFrom,selTo,pickMode,found.length,note,!!pins.from,!!pins.to].join();
   html=`<h3>Where to?</h3><p class="muted">${online.filter(u=>!busy.has(u.id)).length} driver(s) available now.</p><div class="row2"><input class="in" id="q" placeholder="Search a place on campus"><button class="b line sm" data-a="search">Search</button></div><label>Pickup</label><select class="in" id="from">${optHtml('from',selFrom)}</select><label>Destination</label><select class="in" id="to">${optHtml('to',selTo)}</select><div class="row2"><button class="b line sm" data-a="pick-from">${pickMode==='from'?'Tap the map…':'Pin pickup on map'}</button><button class="b line sm" data-a="pick-to">${pickMode==='to'?'Tap the map…':'Pin destination on map'}</button></div><button class="b gold" data-a="request">Request ride</button><p class="err">${esc(note)}</p>`;
  }else if(!meU().online){sig='off';html=`<h3>You're offline</h3><p class="muted">Go online to see ride requests near you.</p><button class="b gold" data-a="online">Go online</button>`}
  else{const pend=R.filter(r=>r.status==='pending'&&(!r.want||r.want===sid||now-r.t>60000)).map(r=>({r,d:pos?dist(pos,r.from):0})).sort((x,y)=>x.d-y.d);
   pend.forEach(({r})=>mk(r.from,ringI('#2E9E4F'),'Pickup: '+r.fromName));
   sig='dq'+pend.map(x=>x.r.id+eta(x.d)).join();
   html=`<div class="sw"><h3>Online</h3><button class="b line sm" data-a="offline">Go offline</button></div>`+(pend.length?pend.map(({r,d})=>`<div class="card"><div><b>${esc(byId(r.rider)?.name)}</b><small>${esc(r.fromName)} to ${esc(r.to)}</small><small>${eta(d)} min away${r.want===sid?' · chose you':''}</small></div><button class="b gold sm" data-a="accept" data-id="${r.id}">Accept</button></div>`).join(''):'<p class="muted">No requests yet. New ones appear here automatically.</p>')}
 }
 if(sig!==lastSig){lastSig=sig;panel.innerHTML=html}
}
panel.onchange=e=>{if(e.target.id==='from')selFrom=e.target.value;if(e.target.id==='to')selTo=e.target.value;lastSig='';tick()};
panel.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,R=rides(),mine=isD?R.find(r=>r.driver===sid&&act(r)):R.find(r=>r.rider===sid&&act(r));
 if(a==='search'){const q=$('#q').value.trim();if(!q)return;b.textContent='Searching…';
  fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=6&bounded=1&viewbox=${BOUNDS[0][1]},${BOUNDS[1][0]},${BOUNDS[1][1]},${BOUNDS[0][0]}&q=${encodeURIComponent(q)}`).then(r=>r.json()).then(j=>{found=j.map(x=>({lat:+x.lat,lng:+x.lon,name:x.display_name.split(',')[0]}));note=found.length?'':'No match on campus. Pin it on the map instead.';if(found.length)selTo='F:0';lastSig='';tick()}).catch(()=>{note='Search needs internet. Pin it on the map instead.';lastSig='';tick()});return}
 if(a==='pick-from'||a==='pick-to'){pickMode=a.slice(5);note='';lastSig='';tick();return}
 if(a==='request'){const f=loc(selFrom),t=loc(selTo);
  if(!t){note='Choose a destination.';lastSig='';return tick()}
  if(!f){note='Waiting for your location. Try again in a moment.';lastSig='';return tick()}
  if(!inCampus(f)||!inCampus(t)){note='Both places must be inside the campus.';lastSig='';return tick()}
  if(dist(f,t)<.03){note='Pickup and destination are the same.';lastSig='';return tick()}
  R.push({id:'r'+Date.now(),rider:sid,from:{lat:f.lat,lng:f.lng},fromName:f.name,to:t.name,toPos:{lat:t.lat,lng:t.lng},status:'pending',driver:null,t:Date.now()});saveRides(R);note=''}
 if(a==='cancel'&&mine)upd(mine.id,r=>r.status='cancelled');
 if(a==='want'&&mine)upd(mine.id,r=>{r.want=b.dataset.id;r.t=Date.now()});
 if(a==='switch'&&mine){const old=R.find(r=>r.id===mine.id);old.status='cancelled';R.push({...old,id:'r'+Date.now(),status:'pending',driver:null,want:b.dataset.id,t:Date.now(),eta0:null,accT:null});saveRides(R)}
 if(a==='ack'){const r=R.find(q=>q.rider===sid&&q.status==='done'&&!q.ack);if(r)upd(r.id,x=>x.ack=true)}
 if(a==='online')setOnline(true);if(a==='offline')setOnline(false);
 if(a==='accept'){const r=R.find(q=>q.id===b.dataset.id);if(r&&r.status==='pending')upd(r.id,x=>{x.status='accepted';x.driver=sid;x.accT=Date.now();x.eta0=pos?eta(dist(pos,x.from)):5});else alert('That request is no longer available.')}
 if(a==='pick'&&mine)upd(mine.id,r=>r.status='ongoing');
 if(a==='finish'&&mine)upd(mine.id,r=>r.status='done');
 lastSig='';tick()};
setInterval(tick,1500);addEventListener('storage',()=>{lastSig='';tick()});tick();
