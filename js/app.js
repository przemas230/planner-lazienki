import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {ROOM0,ROOMF,SURF,WALLS,METAL,ROT,FRONT,MATS,HANDLE,MODS,READY,CAT,PROJ,LAYOUT,makeProject as rawProject,mirrorCab,mk,setUid,fin} from './data.js';
import {PATS,FINS,SIZES,swatch,sweep} from './tex.js';
import {buildItem,buildRoom,plumbing,metal,kelvin,spots,litres,foot,fit,place,wallLine,wallLen} from './build.js';
import {audit,areas,drain,overlap,inRoom} from './check.js';
import {itemQ,surfQ,PART,url} from './search.js';
import {estimate,total,line,zl,TIER,ORDER,SRC} from './cost.js';
import {plan,elevation,ELEV,number,esc} from './draw.js';
const $=id=>document.getElementById(id),KEY='lazienka-planer-1';
const n1=v=>(Math.round(v*10)/10).toString().replace('.',',');
const h=(tag,p={},...c)=>{const e=document.createElement(tag);for(const k in p){const v=p[k];if(v==null||v===false)continue;if(k==='on')for(const q in v)e.addEventListener(q,v[q]);else if(k==='style')e.style.cssText=v;else if(k==='cls')e.className=v;else e.setAttribute(k,v===true?'':v);}e.append(...c.flat().filter(x=>x!=null&&x!==false));return e;};
const btn=(t,f,on,p={})=>h('button',{type:'button',cls:on?'on':'',...p,on:{click:f}},t);

// gotowy projekt, opcjonalnie w innym układzie; dodatki, które się nie mieszczą, odpadają
const EXTRA=new Set(['kinkiet','roslina','wieszak','grzejnik','stolek','polka','mur','dywan','kosz']);
function makeProject(id,room,layout){const s=rawProject(id,room,layout);if(layout){const k=[];for(const i of s.items){if(EXTRA.has(i.type)&&!/blat|ścianka|stelaż/i.test(i.name)&&(!inRoom(i,s.room)||k.some(o=>overlap(o,i))))continue;k.push(i);}s.items=k;}return s;}
// koszty: porównanie wszystkich projektów liczymy raz, dla wymiarów z rzutu
let NOW;const now=()=>NOW??=rawProject('teraz');const costOf=s=>estimate(s,now());
let CMP;const cmpCost=()=>CMP??=PROJ.filter(p=>p.id!=='teraz').map(p=>({p,t:total(costOf(rawProject(p.id))),l:litres(rawProject(p.id))}));
// ---------- stan ----------
// czyści stan z linku, bazy lub pamięci: tylko liczby, kolory #rrggbb i znane typy
const HEX=/^#[0-9a-f]{6}$/i,NUM=['id','x','y','z','w','d','h','gl','bw','bp','nisze'];
function clean(s){if(!valid(s))return null;try{s=structuredClone(s);const num=(o,k,d=0)=>{if(o[k]!=null)o[k]=Number.isFinite(+o[k])?+o[k]:d;},col=o=>{for(const k of ['c','c2','g','top'])if(o[k]!=null&&!HEX.test(o[k]))o[k]='#cccccc';};
  const F=f=>{col(f);num(f,'a',30);num(f,'b',60);f.a=Math.max(2,Math.min(300,f.a));f.b=Math.max(2,Math.min(300,f.b));if(!PATS[f.pat])f.pat='prosto';if(!FINS[f.fin])f.fin='gladkie';if(!HEX.test(f.c))f.c='#eeeeee';f.g??='#cccccc';f.c2??='#ffffff';f.ori=f.ori==='v'?'v':'h';};
  s.room={...ROOM0,...s.room};for(const k in s.room)num(s.room,k,ROOM0[k]);
  for(const k in SURF){const q=s.surf[k];num(q,'split');F(q.lo);q.hi??=structuredClone(q.lo);F(q.hi);}
  s.items=s.items.filter(i=>i&&CAT[i.type]).slice(0,80).map(i=>{i={...structuredClone(CAT[i.type][1]),...i};NUM.forEach(k=>num(i,k));col(i);if(!ROT[i.rot])i.rot='S';i.name=String(i.name||CAT[i.type][0]).slice(0,60);if(i.own)F(i.own);if(i.as&&!SURF[i.as])i.as='E';
    if(i.cols){i.cols=(Array.isArray(i.cols)?i.cols:[]).slice(0,4).map(c=>({mods:(c.mods||[]).filter(m=>MODS[m.t]).slice(0,12).map(m=>({t:m.t,h:+m.h||0}))})).filter(c=>c.mods.length);if(!i.cols.length)i.cols=[{mods:[{t:'puste',h:0}]}];if(!FRONT[i.front])i.front='gladki';}delete i.alt?.own;return i;});
  if(!METAL[s.metal])s.metal='chrom';num(s,'light',3000);num(s,'bright',1);num(s,'lamps',3);s.name=String(s.name||'Mój projekt').slice(0,60);if(s.cost)for(const k in s.cost)if(!Number.isFinite(s.cost[k]))delete s.cost[k];return s;}catch{return null;}}
const valid=s=>s&&s.v===1&&s.room&&s.surf&&Array.isArray(s.items)&&Object.keys(SURF).every(k=>s.surf[k]?.lo);
let st=null;const ui={tab:'proj',sel:null,surf:'E',part:'lo',view:'drzwi',dims:2,open:false,pipes:false,cmp:false,col:0,mode:'3d'};
let past=[],future=[],lastKey='',lastT=0;
try{const s=JSON.parse(localStorage.getItem(KEY));const c=clean(s);if(c)st=c;}catch{}
const boot=d=>{const c=clean(d?.st);if(c){st=c;Object.assign(ui,d.ui||{});}};
st??=makeProject('duo1');
const bump=()=>setUid(Math.max(0,...st.items.map(i=>i.id))+1);bump();
// zmiana z historią; ten sam klucz w krótkim odstępie łączy się w jeden krok
// Pilnowanie wymiarów: zmiana, która tworzy nowy błąd w kontroli, jest cofana
const badKey=i=>(i.id||'')+i.t.replace(/[\d,]+/g,'#'),bads=s=>new Map(audit(s).filter(i=>i.l==='bad').map(i=>[badKey(i),i.t]));
let guard=true;try{guard=localStorage.getItem(KEY+'-pilnuj')!=='0';}catch{}
const newBad=(old)=>{if(!guard)return null;for(const [k,t] of bads(st))if(!old.has(k))return t;return null;};
function edit(fn,key='',force=false){const t=Date.now(),snap=JSON.stringify(st),old=guard&&!force?bads(st):null;ui.cmp=false;fn(st);
  if(old){const b=newBad(old);if(b){st=JSON.parse(snap);if(!item())ui.sel=null;toast('Nie da się: '+b);changed();return false;}}
  if(!key||key!==lastKey||t-lastT>900){past.push(snap);if(past.length>80)past.shift();future=[];}lastKey=key;lastT=t;changed();return true;}
function step(a,b){if(!a.length)return;b.push(JSON.stringify(st));st=JSON.parse(a.pop());lastKey='';if(!item())ui.sel=null;ui.cmp=false;changed();}
let raf=0;function changed(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch{}cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{rebuild();panel();chrome();});}
const item=()=>st.items.find(i=>i.id===ui.sel);
const shown=()=>ui.cmp?(shown.c??=makeProject('teraz')):st;
let tt;function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,Math.max(3200,t.length*65));}

// ---------- scena ----------
// mapowanie tonów, które nie przekłamuje kolorów płytek (Khronos PBR Neutral)
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,`vec3 CustomToneMapping(vec3 color){color*=toneMappingExposure;float x=min(color.r,min(color.g,color.b));float o=x<.08?x-6.25*x*x:.04;color-=o*.3;float p=max(color.r,max(color.g,color.b));if(p<.68)return color;float d=.32;float n=1.-d*d/(p+d-.68);color*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(color,vec3(n),g);}`);
const stage=$('stage'),R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const PR=Math.min(devicePixelRatio||1,2);R.setPixelRatio(PR);R.toneMapping=THREE.CustomToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
stage.prepend(R.domElement);const cv=R.domElement;cv.tabIndex=0;cv.setAttribute('aria-label','Model 3D łazienki. Strzałki przesuwają zaznaczony element albo kamerę.');$('wait').remove();
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.03,40);scene.background=new THREE.Color('#d8d8d4');
{const p=new THREE.PMREMGenerator(R);scene.environment=p.fromScene(new RoomEnvironment(R),.04).texture;}
const root=new THREE.Group();root.scale.setScalar(.01);scene.add(root);
const hemi=new THREE.HemisphereLight('#ffffff','#b9ada0',.55);scene.add(hemi);
const lamps=[0,1,2].map(()=>{const l=new THREE.SpotLight('#fff',6,6,1.25,.9,1.7);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0006;l.shadow.normalBias=.02;l.shadow.radius=5;l.shadow.camera.near=.1;scene.add(l,l.target);return l;});
let room,meshes=new Map(),pipes,sel3,dimL,dirty=true;
const free=o=>o.traverse(q=>{if(q.isMesh||q.isLineSegments){q.geometry.dispose();if(q.dispose&&q.isReflector)q.dispose();}});
function rebuild(){
  if(room){root.remove(room.g,room.out,room.inn);[room.g,room.out,room.inn].forEach(free);}
  for(const g of meshes.values()){root.remove(g);free(g);}meshes.clear();if(pipes){root.remove(pipes);free(pipes);pipes=null;}
  sweep();const s=shown(),lum=kelvin(s.light);
  room=buildRoom(s);root.add(room.g,room.out,room.inn);
  const ctx={surf:s.surf,mt:metal(s.metal),lum,mirrors:true,px:innerWidth<820?700:1024};
  for(const it of s.items){const g=buildItem(it,{...ctx,open:ui.open||(ui.sel===it.id&&ui.tab==='items'&&ui.inside)});root.add(g);meshes.set(it.id,g);}
  if(ui.pipes){pipes=plumbing(s,drain(s));root.add(pipes);pipes.traverse(o=>{if(o.isMesh){o.material.depthTest=false;}});}
  spots(s.room).forEach(([x,y],i)=>{const l=lamps[i];l.color.set(lum);l.intensity=3.6*s.bright;l.position.set(x/100,s.room.H/100-.04,y/100);l.target.position.set(x/100,0,y/100);});
  hemi.intensity=.42*s.bright;R.shadowMap.needsUpdate=true;mark();if(ui.mode==='draw')drawings();
}
function mark(){
  for(const o of [sel3,dimL])if(o){root.remove(o);o.geometry.dispose();}sel3=dimL=null;
  const it=!ui.cmp&&item();
  if(it){const f=foot(it),g=new THREE.EdgesGeometry(new THREE.BoxGeometry(f.w+1,it.h+1,f.d+1));sel3=new THREE.LineSegments(g,mark.a??=new THREE.LineBasicMaterial({color:'#12a5ad',depthTest:false,transparent:true}));sel3.position.set(f.x+f.w/2,it.z+it.h/2,f.y+f.d/2);sel3.renderOrder=9;root.add(sel3);}
  const P=dimLines();if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.flatMap(q=>[...q.a,...q.b]),3));dimL=new THREE.LineSegments(g,mark.b??=new THREE.LineBasicMaterial({color:'#16211f',depthTest:false,transparent:true}));dimL.renderOrder=8;root.add(dimL);}
  labels(P);dirty=true;
}
// ---------- wymiary w 3D ----------
function dimLines(){
  if(!ui.dims)return[];const s=shown(),r=s.room,L=[],D=(a,b,t,c='r')=>L.push({a,b,t,c});
  const top=r.H-5,o=outside();
  if(o){D([0,r.H,r.D+16],[r.W,r.H,r.D+16],n1(r.W));D([r.W+16,r.H,0],[r.W+16,r.H,r.D],n1(r.D));D([0,r.H,-14],[r.sw,r.H,-14],n1(r.sw));D([-14,r.H,0],[-14,r.H,r.sd],n1(r.sd));D([-14,0,r.D+4],[-14,r.H,r.D+4],n1(r.H));
    D([0,0,r.D+16],[r.dx,0,r.D+16],n1(r.dx));D([r.dx,0,r.D+16],[r.dx+r.dw,0,r.D+16],n1(r.dw));D([r.dx+r.dw,0,r.D+16],[r.W,0,r.D+16],n1(r.W-r.dx-r.dw));}
  else{D([r.sw,top,3],[r.W,top,3],n1(r.W-r.sw));D([r.W-3,top,0],[r.W-3,top,r.D],n1(r.D));D([r.W-4,0,4],[r.W-4,r.H,4],n1(r.H));D([2,top,r.sd],[2,top,r.D],n1(r.D-r.sd));D([r.sw+2,top,0],[r.sw+2,top,r.sd],n1(r.sd));D([0,top,r.D-3],[r.W,top,r.D-3],n1(r.W));}
  const it=!ui.cmp&&item();
  if(it){const f=foot(it),z=it.z+it.h,x2=f.x+f.w,y2=f.y+f.d,zz=Math.min(z+4,r.H-1),lo=Math.max(it.z,2);
    D([f.x,zz,y2+2],[x2,zz,y2+2],n1(f.w),'s');D([x2+2,zz,f.y],[x2+2,zz,y2],n1(f.d),'s');D([x2+2,it.z,y2+2],[x2+2,z,y2+2],n1(it.h),'s');if(it.z>3)D([(f.x+x2)/2,0,y2],[(f.x+x2)/2,it.z,y2],n1(it.z)+' od podłogi','s');
    const my=(f.y+y2)/2,mx=(f.x+x2)/2,L0=my<r.sd?r.sw:0;if(f.x-L0>2)D([L0,lo,my],[f.x,lo,my],n1(f.x-L0),'s');if(r.W-x2>2)D([x2,lo,my],[r.W,lo,my],n1(r.W-x2),'s');const T0=mx<r.sw?r.sd:0;if(f.y-T0>2)D([mx,lo,T0],[mx,lo,f.y],n1(f.y-T0),'s');if(r.D-y2>2)D([mx,lo,y2],[mx,lo,r.D],n1(r.D-y2),'s');}
  return L;}
let LB=[];
function labels(P){const el=$('lab');LB=[];const s=shown();
  const mkL=(t,c,p,pr)=>{const e=h('span',{cls:c},t);LB.push({e,p:new THREE.Vector3(...p).multiplyScalar(.01),pr});return e;};
  const q=P.map(d=>mkL(d.t,d.c,[0,1,2].map(i=>(d.a[i]+d.b[i])/2),d.c==='s'?0:1));
  if(ui.dims===2)for(const it of s.items){if(it.id===ui.sel&&!ui.cmp||it.type==='dywan')continue;const f=foot(it);q.push(mkL(`${n1(it.w)}×${n1(it.d)}×${n1(it.h)}`,'',[f.x+f.w/2,it.z+it.h*.55,f.y+f.d/2],2));}
  el.replaceChildren(...q);LB.sort((a,b)=>a.pr-b.pr);LB.forEach(l=>{l.w=l.e.offsetWidth;l.h=l.e.offsetHeight;});}
function placeLabels(){const v=new THREE.Vector3(),used=[];for(const l of LB){v.copy(l.p).project(cam);const x=(v.x+1)/2*SW-l.w/2,y=(1-v.y)/2*SH-l.h/2;
  const ok=v.z<1&&v.z>-1&&x>-l.w*.3&&x+l.w*.7<SW&&y>52&&y+l.h<SH-56&&!used.some(u=>x<u[0]+u[2]+3&&u[0]<x+l.w+3&&y<u[1]+u[3]+3&&u[1]<y+l.h+3);
  l.e.style.visibility=ok?'visible':'hidden';if(ok){l.e.style.transform=`translate(${x|0}px,${y|0}px)`;used.push([x,y,l.w,l.h]);}}}

// ---------- kamera ----------
const VIEWS={drzwi:'Z drzwi',prysznic:'Prysznic',polki:'Półki w prysznicu',wc:'WC',umywalka:'Umywalka','3d':'Model 3D',gora:'Z góry'};
const C={x:0,y:1.6,z:0,yaw:0,pitch:0,fov:70,o:{az:2.2,el:.8,d:6,t:new THREE.Vector3()}};
const outside=()=>ui.view==='3d'||ui.view==='gora';
function setView(v){ui.view=v;ui.mode='3d';const r=st.room,W=r.W/100,D=r.D/100,a=SW/SH,wide=Math.min(98,Math.max(66,2*Math.atan(.62/a)*180/Math.PI));C.y=1.55;
  const look=(x,z,tx,tz,p,f=wide)=>{C.x=x;C.z=z;C.yaw=Math.atan2(tz-z,tx-x);C.pitch=p;C.fov=f;};
  if(v==='drzwi')look((r.dx+r.dw*.4)/100,D+.45,W*.6,.2,-.2);
  if(v==='prysznic')look(.62,D*.72,W,D*.36,-.2);
  if(v==='polki'){look(W-.55,.24,W-.2,1.15,-.12,Math.max(82,wide));}
  if(v==='wc')look(W-1.02,D*.62,0,D*.76,-.24);
  if(v==='umywalka')look((r.dx+r.dw*.35)/100,D+.1,(r.sw+66)/100,0,-.2);
  const k=Math.max(1,.95/a)*Math.max(1,.86*SH/Math.max(120,SH-130));if(v==='3d')Object.assign(C.o,{az:2.0,el:.8,d:6*k});if(v==='gora')Object.assign(C.o,{az:Math.PI/2,el:1.5707,d:5.6*k});C.o.t.set(W/2,v==='gora'?0:r.H/200-.15,D/2);
  mark();chrome();}
function zoom(f){if(ui.mode==='draw')return;if(outside())C.o.d=Math.max(1,Math.min(14,C.o.d*f));else{ // najpierw kąt widzenia, przy mocnym zbliżeniu podchodzimy
    const n=C.fov*f;C.fov=Math.max(14,Math.min(105,n));}
  dirty=true;}
function aim(){cam.up.set(0,1,0);if(outside()){const o=C.o,c=Math.cos(o.el);if(o.el>1.5)cam.up.set(-Math.cos(o.az),0,-Math.sin(o.az));cam.position.set(o.t.x+o.d*c*Math.cos(o.az),o.t.y+o.d*Math.sin(o.el),o.t.z+o.d*c*Math.sin(o.az));cam.lookAt(o.t);cam.fov=40;}
  else{const c=Math.cos(C.pitch);cam.position.set(C.x,C.y,C.z);cam.lookAt(C.x+Math.cos(C.yaw)*c,C.y+Math.sin(C.pitch),C.z+Math.sin(C.yaw)*c);cam.fov=C.fov;}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();}
function walk(f,s){const r=st.room,x=C.x+Math.cos(C.yaw)*f-Math.sin(C.yaw)*s,z=C.z+Math.sin(C.yaw)*f+Math.cos(C.yaw)*s;C.x=Math.max(.08,Math.min(r.W/100-.08,x));C.z=Math.max(.08,Math.min(r.D/100+1.2,z));if(C.x<r.sw/100+.06&&C.z<r.sd/100+.06){C.x=Math.max(C.x,r.sw/100+.07);}dirty=true;}
let SW=1,SH=1;
function size(){SW=stage.clientWidth||1;SH=stage.clientHeight||1;R.setSize(SW,SH);cam.aspect=SW/SH;dirty=true;}
const ro=new ResizeObserver(()=>{const a=SW/SH;size();if(Math.abs(a-SW/SH)>.25&&room)setView(ui.view);});
function draw(){aim();const o=outside(),p=cam.position,r=shown().room;room.out.visible=o;room.inn.visible=!o;
  room.g.children.forEach(c=>{if(c.userData.door)(o?p.z<r.D/100&&C.o.el<1.2||C.o.el>1.5:C.z<r.D/100-.25)?cam.layers.enable(2):cam.layers.disable(2);});
  // prawie prostopadłe meble zasłaniające widok z zewnątrz zostają, ściany znikają same (widać je tylko od środka)
  R.render(scene,cam);placeLabels();}
let lost=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;});cv.addEventListener('webglcontextrestored',()=>{lost=false;rebuild();});
R.setAnimationLoop(()=>{if(dirty&&room&&!lost&&ui.mode==='3d'){dirty=false;draw();}});

// ---------- wskaźnik ----------
const ray=new THREE.Raycaster(),ptr=new Map();let press=null;
const ndc=e=>{const b=cv.getBoundingClientRect();return new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);};
function hit(e,all){aim();ray.setFromCamera(ndc(e),cam);const hs=ray.intersectObjects([room.g,...meshes.values()],true).filter(q=>q.object.visible&&(all||!(q.object.material.transparent&&q.object.material.opacity<.7))&&q.face&&(q.object.material.side===2||q.face.normal.clone().transformDirection(q.object.matrixWorld).dot(ray.ray.direction)<0));
  for(const q of hs){let o=q.object;if(o.userData.surf)return{surf:o.userData.surf,p:q.point};let part=null;while(o&&o.userData.id==null){part??=o.userData.part||null;o=o.parent;}if(o)return{id:o.userData.id,p:q.point,part};}
  return null;}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size>1){if(press?.drag&&press.mv)endDrag();press=null;return;}
  press={x:e.clientX,y:e.clientY,b:e.button,mv:false,find:e.ctrlKey||e.metaKey};$('find').hidden=true;const it=item();if(it&&!ui.cmp&&e.button===0&&!e.ctrlKey&&!e.metaKey){const q=hit(e);if(q?.id===it.id){const f=foot(it),flat=outside()&&C.o.el>.55||Math.abs(C.pitch)>.75&&!outside();
    press.drag={old:bads(st),flat,x:it.x,y:it.y,z:it.z,p:q.p.clone(),pl:new THREE.Plane().setFromNormalAndCoplanarPoint(flat?new THREE.Vector3(0,1,0):it.rot==='S'||it.rot==='N'?new THREE.Vector3(0,0,1):new THREE.Vector3(1,0,0),q.p)};}}});
cv.addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];
  if(ptr.size===2){const q=[...ptr].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1]),b=Math.hypot(e.clientX-q[0],e.clientY-q[1]);if(b>0)zoom(a/b);pan(dx/2,dy/2);}
  else if(press){if(!press.mv&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<5)return;
    if(press.drag&&!press.mv){past.push(JSON.stringify(st));future=[];lastKey='';}press.mv=true;
    if(press.drag)dragTo(e);else if(press.b===2||press.b===1||e.shiftKey)pan(dx,dy);
    else if(ui.view==='gora')pan(dx,dy);else if(outside()){C.o.az+=dx*.007;C.o.el=Math.max(.05,Math.min(1.45,C.o.el+dy*.006));}
    else{const k=C.fov/9e3*Math.max(1,900/SH);C.yaw-=dx*k*2;C.pitch=Math.max(-1.45,Math.min(1.3,C.pitch+dy*k*2));}}
  o[0]=e.clientX;o[1]=e.clientY;dirty=true;});
function pan(dx,dy){if(outside()){const k=C.o.d/SH*.75,a=C.o.az,u=ui.view==='gora';C.o.t.x-=Math.sin(a)*dx*k;C.o.t.z+=Math.cos(a)*dx*k;if(u){C.o.t.x-=Math.cos(a)*dy*k;C.o.t.z-=Math.sin(a)*dy*k;}else C.o.t.y+=dy*k;}else walk(dy*.006,-dx*.006);dirty=true;}
const up=e=>{const was=press;ptr.delete(e.pointerId);if(!was)return;press=null;if(was.drag&&was.mv){endDrag(was);return;}if(!was.mv&&e.type==='pointerup'){if(was.find)findAt(e);else if(was.b===0)tap(e);}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('wheel',e=>{if(ui.mode==='draw')return;e.preventDefault();zoom(Math.exp(Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?30:1)))*(e.ctrlKey?.008:.0016)));},{passive:false});
function dragTo(e){const d=press.drag,it=item(),v=new THREE.Vector3();ray.setFromCamera(ndc(e),cam);if(!it||!ray.ray.intersectPlane(d.pl,v)||v.distanceTo(d.p)>6)return;v.sub(d.p).multiplyScalar(100);const r=st.room;
  const f=foot(it);let x=d.x,y=d.y,z=d.z;if(d.flat){x+=v.x;y+=v.z;}else{if(it.rot==='S'||it.rot==='N')x+=v.x;else y+=v.z;if(d.z>.5)z+=v.y;}
  const others=st.items.filter(o=>o!==it&&o.type!=='dywan'&&!(o.z>it.z+it.h||o.z+o.h<it.z)).map(foot);
  const snap=(p,w,L)=>{let b=null;for(const q of L)for(const c of [q,q-w])if(Math.abs(c-p)<3.5&&(b==null||Math.abs(c-p)<Math.abs(b-p)))b=c;return b??Math.round(p);};
  x=snap(x,f.w,[0,r.sw,r.W,...others.flatMap(o=>[o.x,o.x+o.w])]);y=snap(y,f.d,[0,r.sd,r.D,...others.flatMap(o=>[o.y,o.y+o.d])]);
  it.x=Math.max(0,Math.min(r.W-f.w,x));it.y=Math.max(0,Math.min(r.D-f.d,y));it.z=Math.max(0,Math.min(r.H-it.h,Math.round(z)));place(meshes.get(it.id),it);mark();const no=guard&&newBad(d.old);if(sel3)sel3.material.color.set(no?'#e02b20':'#12a5ad');}
// ---------- wyszukiwanie produktów ----------
function finder(r,first,auto){const el=$('find');let q=r.q.slice();if(first){const i=q.findIndex(x=>x[0]===first);if(i>0)q.unshift(q.splice(i,1)[0]);}
  const a=(t,u,c)=>h('a',{href:u,target:'_blank',rel:'noopener noreferrer',cls:c||''},t);
  el.replaceChildren(h('div',{cls:'fh'},h('b',{},'Szukaj: '+r.t),btn('×',()=>el.hidden=true,false,{'aria-label':'Zamknij'})),
    ...q.map(([n,t],i)=>{const inp=h('input',{id:'fq'+i,value:t,'aria-label':n+': treść wyszukiwania'}),g=a('Google',url(t),'go'),s=a('Zakupy',url(t,true));inp.addEventListener('input',()=>{g.href=url(inp.value);s.href=url(inp.value,true);});return h('div',{cls:'fr'},h('label',{for:'fq'+i},n),inp,g,s);}));
  el.hidden=false;if(auto)el.querySelector('a').click();}
function findAt(e){const q=hit(e,true),s=shown();if(!q)return;if(q.id!=null){const it=s.items.find(i=>i.id===q.id);if(it)finder(itemQ(s,it),PART[q.part],true);}
  else finder(surfQ(s,q.surf,s.surf[q.surf].split&&q.p.y*100>s.surf[q.surf].split?'hi':'lo'),null,true);}
function endDrag(w=press){const b=w?.drag&&newBad(w.drag.old);press=null;if(b&&past.length){st=JSON.parse(past.pop());toast('Tu się nie zmieści: '+b);}changed();}
function tap(e){if(ui.cmp)return;const q=hit(e);if(!q){ui.sel=null;mark();panel();chrome();return;}if(q.id!=null)select(q.id);else{ui.sel=null;ui.surf=q.surf;ui.part=st.surf[q.surf].split&&q.p.y*100>st.surf[q.surf].split?'hi':'lo';ui.tab='tiles';shut(false);mark();panel();chrome();}}
function select(id){ui.sel=id;ui.tab='items';ui.col=0;shut(false);if(ui.mode==='draw'){ui.mode='3d';chrome();}mark();panel();$('panel').scrollTop=0;chrome();}
document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))return;const k=e.key,c=e.ctrlKey||e.metaKey;
  if(c&&k.toLowerCase()==='z'){e.preventDefault();e.shiftKey?step(future,past):step(past,future);return;}if(c&&k.toLowerCase()==='y'){e.preventDefault();step(future,past);return;}if(c)return;
  const it=item();if((k==='Delete'||k==='Backspace')&&it){e.preventDefault();remove(it);return;}if(k==='Escape'){$('find').hidden=true;ui.sel=null;mark();panel();chrome();return;}
  if(k==='+'||k==='=')return zoom(.9);if(k==='-')return zoom(1.1);
  const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(a&&(document.activeElement===cv||document.activeElement===document.body)){e.preventDefault();if(it)edit(()=>{it.x+=a[0];it.y+=a[1];},'ar'+it.id);else if(outside()){C.o.az-=a[0]*.1;C.o.el=Math.max(.05,Math.min(1.45,C.o.el-a[1]*.08));dirty=true;}else walk(-a[1]*.1,a[0]*.1);return;}
  const w={w:[.1,0],s:[-.1,0],a:[0,-.1],d:[0,.1]}[k.toLowerCase()];if(w&&!outside())walk(...w);});

// ---------- pasek i nawigacja ----------
const TABS={proj:'Projekty',tiles:'Płytki',items:'Meble',cost:'Koszty',room:'Pokój',check:'Kontrola'};
const shut=v=>{$('panel').classList.toggle('shut',v);};
let issues=[];
function chrome(){
  $('title').textContent=ui.cmp?'Stan obecny':st.name;$('undo').disabled=!past.length;$('redo').disabled=!future.length;$('cmp').className=ui.cmp?'on':'';$('cmp').textContent=ui.cmp?'Wróć':innerWidth<600?'Porównaj':'Porównaj z obecną';
  $('views').replaceChildren(...Object.entries(VIEWS).map(([k,t])=>btn(t,()=>{setView(k);},ui.mode==='3d'&&ui.view===k)),btn('Rysunki z wymiarami',()=>{ui.mode=ui.mode==='draw'?'3d':'draw';drawings();chrome();dirty=true;},ui.mode==='draw'));
  const si=!ui.cmp&&ui.mode==='3d'&&item();$('act').hidden=!si;if(si)$('act').replaceChildren(h('b',{},si.name),btn('Obróć',()=>turn(si)),btn('Usuń',()=>remove(si)),btn('Gotowe',()=>{ui.sel=null;mark();panel();chrome();},false,{cls:'go'}));
  $('draw').hidden=ui.mode!=='draw';stage.classList.toggle('dr',ui.mode==='draw');$('lab').style.display=ui.mode==='draw'?'none':'';
  $('tools').replaceChildren(...(ui.mode==='draw'?[copyBtn(),dl&&btn('Pobierz listę CSV',()=>save('lazienka-lista.csv','\ufeff'+csv(),'text/csv')),dl&&btn('Pobierz rysunki SVG',saveSvg)]:[
    btn(['Bez wymiarów','Wymiary pokoju','Wszystkie wymiary'][ui.dims],()=>{ui.dims=(ui.dims+2)%3;mark();chrome();if(ui.dims===2)toast('Szerokość × głębokość × wysokość w cm');},ui.dims>0),btn('Otwórz szafki',()=>{ui.open=!ui.open;rebuild();chrome();},ui.open),btn('Woda i odpływy',()=>{ui.pipes=!ui.pipes;rebuild();chrome();},ui.pipes),
    btn('−',()=>zoom(1.15),false,{'aria-label':'Oddal'}),btn('+',()=>zoom(.87),false,{'aria-label':'Przybliż'}),dl&&btn('Pobierz obraz',savePng)]).filter(Boolean));
  issues=audit(st);const bad=issues.filter(i=>i.l==='bad').length;
  $('nav').replaceChildren(...Object.entries(TABS).map(([k,t])=>{const b=btn(t,()=>{const same=ui.tab===k&&!$('panel').classList.contains('shut');if(same&&k==='items'&&ui.sel){ui.sel=null;mark();panel();return;}if(same&&innerWidth<820){shut(true);return;}shut(false);ui.tab=k;panel();chrome();$('panel').scrollTop=0;},ui.tab===k);if(k==='check'&&bad)b.append(h('i',{},String(bad)));return b;}));
}
$('undo').onclick=()=>step(past,future);$('redo').onclick=()=>step(future,past);$('cmp').onclick=()=>{ui.cmp=!ui.cmp;ui.mode='3d';rebuild();chrome();};

// ---------- pola ----------
function num(label,val,set,{min=0,max=400,step=1,id}={}){const i=h('input',{type:'text',inputmode:'decimal',value:n1(val),id:id||'n-'+label.replace(/\W+/g,'_'),'aria-label':label+' w cm'});
  const go=v=>{v=Math.max(min,Math.min(max,Math.round(v*10)/10));if(Number.isFinite(v)&&v!==val)set(v);else i.value=n1(val);};i.addEventListener('change',()=>go(parseFloat(i.value.replace(',','.'))));i.addEventListener('keydown',e=>{if(e.key==='Enter')i.blur();});i.addEventListener('focus',()=>i.select());
  return h('div',{cls:'num'},h('span',{},label),h('div',{},btn('−',()=>go(val-step),false,{'aria-label':label+' mniej'}),i,btn('+',()=>go(val+step),false,{'aria-label':label+' więcej'})));}
const chips=(o,cur,set)=>h('div',{cls:'row'},Object.entries(o).map(([k,t])=>btn(Array.isArray(t)?t[0]:t,()=>set(k),k===cur)));
const COL={plytki:['#f5f5f1','#e6dccb','#dccbb2','#b9afa2','#8d8a84','#3a3d3e','#8fa08a','#1f4637','#7cc4c0','#6f8fa6','#2f4660','#5d1f2b','#b5613f','#d9a08c','#e3b85c','#5a3a29'],meble:['#f3f2ef','#ece5d9','#d8cbb8','#8d8378','#2a2624','#e2cba4','#cfae84','#b48a5e','#8a5f42','#6b4a34','#8c9d87','#2f5a48','#7cc4c0','#2f4660','#5d1f2b','#b5613f']};
const colors=(cur,set,list,id)=>h('div',{cls:'row'},list.map(c=>h('button',{type:'button',cls:'sw'+(c===cur?' on':''),style:'background:'+c,'aria-label':'Kolor '+c,on:{click:()=>set(c)}})),h('input',{type:'color',value:cur,id,'aria-label':'Własny kolor',on:{change:e=>set(e.target.value)}}));
const tick=(t,v,set)=>h('label',{cls:'t'},h('input',{type:'checkbox',checked:v,on:{change:e=>set(e.target.checked)}}),t);
const H3=t=>h('h3',{},t);
function finEditor(f,set,key){const u=(o,k)=>set({...f,...o},key+(k||''));const tiled=!['farba','mikro'].includes(f.fin);const same=(a,b)=>['a','b','pat','fin','c','ori'].every(k=>a[k]===b[k]);
  return[H3('Gotowe płytki'),h('div',{cls:'tl'},READY.map(([n,q])=>h('button',{type:'button',cls:same(q,f)?'on':'',on:{click:()=>set({...q},key)}},h('i',{style:`background-image:${swatch(q)}`}),h('span',{},n)))),
   H3('Powierzchnia'),chips(FINS,f.fin,v=>u({fin:v})),
   H3('Kolor'),colors(f.c,c=>u({c}),COL.plytki,'fc'),
   tiled&&[H3('Rozmiar płytki'),h('div',{cls:'row'},SIZES.map(([a,b])=>btn(`${n1(a)}×${b}`,()=>u({a,b}),a===f.a&&b===f.b))),h('div',{cls:'grid',style:'margin-top:8px'},num('Krótszy bok',f.a,a=>u({a:Math.min(a,f.b),b:Math.max(a,f.b)}),{min:2,max:300}),num('Dłuższy bok',f.b,b=>u({b:Math.max(b,f.a),a:Math.min(b,f.a)}),{min:2,max:300})),
     H3('Układ'),chips(PATS,f.pat,v=>u({pat:v})),f.pat==='jodelka'&&f.b<=f.a&&h('p',{},'Jodełka potrzebuje płytki dłuższej niż szerszej, np. 7,5×30.'),
     f.a!==f.b&&!['jodelka','hex'].includes(f.pat)&&h('div',{cls:'row',style:'margin-top:8px'},btn('Poziomo',()=>u({ori:'h'}),f.ori==='h'),btn('Pionowo',()=>u({ori:'v'}),f.ori==='v')),
     (f.pat==='szach'||f.pat==='pasy')&&[H3('Drugi kolor'),colors(f.c2,c2=>u({c2}),COL.plytki,'fc2')],
     H3('Fuga'),colors(f.g,g=>u({g}),['#f2f2f0','#d8d2c4','#bdb5a8','#8d8a84','#4a4a48','#1d1d1d',f.c],'fg')]].flat(3).filter(Boolean);}

// miniatury katalogu, rysowane raz osobnym małym rendererem
const ICON={},PX='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';let icR=null;
const icon=k=>{if(ICON[k])return ICON[k];if(!icR){icR=1;setTimeout(drawIcons,60);}return PX;};
function drawIcons(){try{const q=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});q.setPixelRatio(1);q.setSize(240,180);q.toneMapping=THREE.CustomToneMapping;const sc=new THREE.Scene(),pm=new THREE.PMREMGenerator(q);sc.environment=pm.fromScene(new RoomEnvironment(q),.04).texture;
  sc.add(new THREE.HemisphereLight('#fff','#b9ada0',1.6));const l=new THREE.DirectionalLight('#fff',1.9);l.position.set(2,4,3);sc.add(l);const c=new THREE.PerspectiveCamera(28,4/3,.1,60),demo=makeProject('duo1');
  for(const k in CAT){const it=mk(k,0,0,'S');if(k==='mur')Object.assign(it,{nisze:3,d:14});const g=buildItem(it,{surf:demo.surf,mt:metal('nikiel'),lum:'#fff0de',mirrors:false,px:64,open:k==='slupek'});const w=new THREE.Group();w.scale.setScalar(.01);w.add(g);sc.add(w);
    const b=new THREE.Box3().setFromObject(w),m=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length()/2;c.position.copy(m).add(new THREE.Vector3(.55,.42,1).normalize().multiplyScalar(r/Math.sin(14*Math.PI/180)*1.02));c.lookAt(m);q.render(sc,c);ICON[k]=q.domElement.toDataURL('image/png');sc.remove(w);free(w);}
  q.dispose();q.forceContextLoss();}catch(e){console.warn('miniatury',e);}
  // materiały wspólne z główną sceną trzeba wgrać ponownie
  rebuild();if(ui.tab==='items')panel();}
// ---------- panele ----------
function panel(){const p=$('panel'),y=p.scrollTop,id=document.activeElement?.id,in_=p.contains(document.activeElement);p.replaceChildren(...PANEL[ui.tab]().flat(4).filter(Boolean));p.scrollTop=y;if(in_&&id)$(id)?.focus({preventScroll:true});}
let mine=[],db=null,dl=null;
const PANEL={
 proj(){return[h('h2',{},'Gotowe projekty'),h('p',{},'W każdym jest pralka i suszarka. WC zostaje na swoim miejscu, a prysznic stoi nad starym odpływem wanny.'),
   h('div',{cls:'row',style:'margin-bottom:14px'},h('input',{id:'pname',value:st.name,'aria-label':'Nazwa projektu',maxlength:60,style:'flex:1 1 150px;width:auto',on:{change:e=>edit(s=>s.name=e.target.value.trim()||'Mój projekt','nm')}}),btn('Zapisz projekt',saveMine,false,{cls:'go'}),alone&&btn('Wyślij ten projekt linkiem',share)),
   mine.length&&[H3('Moje projekty'),mine.map(m=>h('div',{cls:'li'},h('span',{},m.name),btn('Otwórz',()=>openMine(m)),btn('Usuń',e=>{if(e.currentTarget.dataset.k)delMine(m);else{e.currentTarget.dataset.k=1;e.currentTarget.textContent='Na pewno?';}})))],
   H3('Układ mebli'),h('div',{cls:'row'},Object.entries(LAYOUT).map(([k,t])=>btn(t,()=>setLayout(k),st.layout===k))),h('p',{style:'margin:8px 0 0'},'Zmienia ustawienie mebli, a płytki i armatura zostają Twoje.'),
   H3('Style'),
   PROJ.map(q=>h('button',{type:'button',cls:'card'+(st.base===q.id?' on':''),on:{click:()=>loadProj(q)}},
     h('img',{src:`thumbs/${q.id}.jpg`,alt:'',loading:'lazy',width:640,height:400}),h('div',{},h('b',{},q.name),h('small',{},q.tag),h('small',{},q.desc),q.id!=='teraz'&&h('small',{cls:'pr'},`Materiały: ok. ${zl(cmpCost().find(c=>c.p===q).t[1])}. Schowki: ok. ${cmpCost().find(c=>c.p===q).l} l`),h('span',{cls:'pal'},q.pal.map(c=>h('i',{style:'background:'+c})))))),
   h('p',{},'Inspiracje: ',[...new Map(PROJ.filter(q=>q.src).map(q=>[q.src[1],q.src])).values()].flatMap(([t,u],i)=>[i?', ':'',h('a',{href:u,target:'_blank',rel:'noopener'},t)]),'.')];},
 tiles(){const all=ui.surf==='ALL',k=all?'N':ui.surf,every=q=>{if(all)WALLS.forEach(o=>{if(o!==k)q.surf[o]=structuredClone(q.surf[k]);});},s=st.surf[k],w=WALLS.includes(k),part=w&&s.split?ui.part:'lo',upd=(f,key)=>edit(q=>{q.surf[k][part]=f;every(q);},key);
   return[h('h2',{},all?'Wszystkie ściany':SURF[k]),h('p',{},all?'Zmiana obejmie od razu wszystkie ściany łazienki. Podłoga i sufit zostają bez zmian.':'Każda powierzchnia osobno. Możesz też kliknąć ścianę w modelu, a z Ctrl wyszukać jej płytki w Google.'),h('div',{style:'margin-bottom:10px'},btn('Szukaj tych płytek w Google',()=>finder(surfQ(st,k,part)),false,{cls:'go'})),h('div',{cls:'row'},btn('Wszystkie ściany naraz',()=>{ui.surf='ALL';ui.part='lo';panel();},all),Object.entries(SURF).map(([q,t])=>btn(t,()=>{ui.surf=q;ui.part='lo';panel();},!all&&q===k))),
    w&&[H3('Podział na wysokości'),tick('Dół i góra w innym wykończeniu',!!s.split,v=>edit(q=>{q.surf[k].split=v?120:0;ui.part=v?'hi':'lo';every(q);})),s.split?[num('Wysokość podziału',s.split,v=>edit(q=>{q.surf[k].split=v;every(q);},'sp'+k),{min:5,max:st.room.H-5,step:5}),h('div',{cls:'row',style:'margin-top:8px'},btn('Edytuj dół',()=>{ui.part='lo';panel();},part==='lo'),btn('Edytuj górę',()=>{ui.part='hi';panel();},part==='hi'))]:null],
    finEditor(s[part],upd,'f'+k+part),
    w&&!all&&[H3('Skopiuj to wykończenie'),h('div',{cls:'row'},btn('Na wszystkie ściany',()=>edit(q=>WALLS.forEach(o=>q.surf[o]=structuredClone(s)))),WALLS.filter(o=>o!==k).map(o=>btn(SURF[o],()=>{edit(q=>q.surf[o]=structuredClone(s));toast('Skopiowano: '+SURF[o]);})))],
    H3('Ile płytek kupić (z zapasem 10%)'),areas(st).filter(a=>!['farba'].includes(a.f.fin)).map(a=>h('div',{cls:'li'},h('span',{},a.nm),h('em',{},a.f.fin==='mikro'?'mikrocement':`${n1(a.f.a)}×${n1(a.f.b)}`),h('em',{},n1(a.m2*1.1)+' m²'))),h('p',{},'Bez odejmowania miejsc za meblami. Zabudowy i ścianki dolicz osobno.')];},
 items(){const it=item();return it?itemPanel(it):[h('h2',{},'Meble i wyposażenie'),h('p',{},'Dotknij elementu w modelu albo na liście. Zaznaczony element przeciągniesz. Ctrl + klik szuka produktu w Google.'),
    h('p',{cls:'pr'},`Miejsce w szafkach: ok. ${litres(st)} l. Dziś masz ok. ${litres(now())} l.`),
    H3('Armatura i metal'),chips(METAL,st.metal,v=>edit(s=>s.metal=v)),
    H3(`W łazience (${st.items.length})`),st.items.map((i,n)=>h('button',{type:'button',cls:'li',on:{click:()=>select(i.id)}},h('em',{},String(n+1)),h('span',{},i.name),h('em',{},`${n1(i.w)}×${n1(i.d)}×${n1(i.h)}`))),
    h('h3',{id:'add'},'Dodaj element'),h('div',{cls:'tl'},Object.entries(CAT).map(([k,[n]])=>h('button',{type:'button',cls:'ic',on:{click:()=>addItem(k)}},h('img',{alt:'',src:icon(k),width:120,height:90}),h('span',{},n))))];},
 cost(){const L=costOf(st),o=st.cost||{},t=st.tier??1,T=total(L,o);if(!L.length)return[h('h2',{},'Koszt materiałów'),h('p',{},'W tym układzie jest wanna, więc to stan obecny. Wybierz projekt z prysznicem, a policzę koszt.'),compare()];
   const own=st.own||{},sum=L.reduce((a,l)=>a+line(l,t,o),0);
   return[h('h2',{},'Koszt materiałów'),h('p',{cls:'big'},zl(T[t])),h('p',{},`Widełki: od ${zl(T[0])} do ${zl(T[2])}. Ceny brutto z rezerwą 10%, bez robocizny, transportu i wywozu gruzu.`),
    h('div',{cls:'row'},TIER.map((n,i)=>btn(n,()=>edit(s=>s.tier=i),i===t))),
    H3('Co już masz'),tick('Pralka i suszarka',own.pm!==false,v=>edit(s=>s.own={...s.own,pm:v})),tick('WC ze stelażem',!!own.wc,v=>edit(s=>s.own={...s.own,wc:v})),L.kept?h('p',{},`Obecne płytki zostają na ${L.kept} powierzchniach, więc ich nie liczę. Ścianę prysznica trzeba uzupełnić tam, gdzie była wanna.`):null,
    ORDER.filter(g=>L.some(l=>l.g===g)).map(g=>{const q=L.filter(l=>l.g===g);return[h('h3',{cls:'gh'},h('span',{},g),h('span',{},zl(q.reduce((a,l)=>a+line(l,t,o),0)))),q.map((l,i)=>{const id='c'+ORDER.indexOf(g)+'-'+i;return h('div',{cls:'cl'},h('label',{for:id},l.name,(l.note||l.unit)&&h('small',{},[l.unit&&`${n1(l.qty)} m² z zapasem, razem ${zl(line(l,t,o))}`,l.note].filter(Boolean).join('. '))),h('input',{id,inputmode:'decimal',cls:o[l.id]!=null?'my':'',value:String(o[l.id]??(l.unit?Math.round(l.p[t]):line(l,t))).replace('.',','),on:{change:e=>{const v=parseFloat(e.target.value.replace(/\s/g,'').replace(',','.'));edit(s=>{s.cost={...s.cost};if(Number.isFinite(v)&&v>=0)s.cost[l.id]=v;else delete s.cost[l.id];});},focus:e=>e.target.select()}}),h('span',{},l.unit?'zł/m²':'zł'));})];}),
    h('h3',{cls:'gh'},h('span',{},'Rezerwa 10%'),h('span',{},zl(T[t]-sum))),h('p',{style:'margin-top:10px'},'Wpisz cenę z oferty, a suma się przeliczy. Puste pole przywraca szacunek.'),Object.keys(o).length?btn('Usuń moje ceny',()=>edit(s=>s.cost={})):null,compare(),
    h('p',{style:'margin-top:16px'},'Widełki oparte na cenach z 2026 r.: ',SRC.flatMap(([n,u],i)=>[i?', ':'',h('a',{href:u,target:'_blank',rel:'noopener'},n)]),'. Ceny mozaiki, kafelków zellige, wielkich płyt, rur, kabli i drobnych dodatków to moje przybliżenia.')];},
 room(){const r=st.room;return[h('h2',{},'Wymiary do sprawdzenia'),h('p',{},'Zmierz na żywo. Gdy wynik jest inny, odblokuj i wpisz swój. Elementy przy ścianach przesuną się same.'),tick('Pilnuj wymiarów: nie pozwól postawić tego, co się nie mieści',guard,v=>{guard=v;try{localStorage.setItem(KEY+'-pilnuj',v?'1':'0');}catch{}panel();}),tick('Odblokuj wymiary pomieszczenia',!!ui.unlock,v=>{ui.unlock=v;panel();}),ROOMF.map(([k,t,plan,d])=>h('div',{style:'margin-bottom:13px'},ui.unlock?num(t,r[k],v=>resize(k,v),{min:k==='H'?200:0,max:600,step:.5,id:'r-'+k}):h('div',{cls:'li'},h('span',{},t),h('b',{},n1(r[k])+' cm')),h('small',{style:'color:var(--mut)'},`${d[0].toUpperCase()+d.slice(1)}. ${plan?'Z rzutu':'Przyjęte'}: ${n1(ROOM0[k])} cm.`))),
    H3('Światło'),h('div',{cls:'row',style:'margin-bottom:8px'},'Oprawy w suficie',[3,4,5,6].map(k=>btn(String(k),()=>edit(s=>s.lamps=k),(st.lamps||3)===k))),h('p',{},'LED pod szafkami i przy lustrze włączasz w ustawieniach danej szafki.'),h('div',{cls:'row'},[[2700,'Ciepłe'],[3000,'Naturalne'],[4000,'Neutralne']].map(([k,t])=>btn(t,()=>edit(s=>s.light=k),st.light===k))),h('label',{},'Jasność',h('input',{type:'range',id:'bri',min:.4,max:1.6,step:.05,value:st.bright,on:{input:e=>edit(s=>s.bright=+e.target.value,'br')}})),
    ui.unlock&&btn('Przywróć wymiary z rzutu',()=>edit(s=>s.room={...ROOM0},'',true))];},
 check(){const b=issues.filter(i=>i.l==='bad').length,w=issues.filter(i=>i.l==='warn').length;return[h('h2',{},b?`Do poprawy: ${b}`:'Układ się mieści'),h('p',{},b?'Dotknij pozycji, żeby zaznaczyć element.':`Brak kolizji. Do ustalenia z fachowcem: ${w}.`),issues.map(i=>h('button',{type:'button',cls:'ck '+i.l,on:{click:()=>i.id&&select(i.id)}},i.t)),
    H3('Zanim zaczniesz remont'),h('p',{},'Położenie pionu i odpływów jest przyjęte z rzutu i zdjęć. Hydraulik musi je potwierdzić po odkryciu rur. Szachtu i ściany konstrukcyjnej nie kuj. Przesunięcie odpływów zwykle wymaga zgody spółdzielni lub wspólnoty.')];}
};
function compare(){const C=cmpCost().slice().sort((a,b)=>a.t[1]-b.t[1]),m=Math.max(...C.map(c=>c.t[2]));return[H3('Porównanie projektów'),h('p',{},'Średni poziom i widełki, z wymiarami z rzutu. Bez pralki i suszarki.'),C.map(({p,t,l})=>h('button',{type:'button',cls:'cb'+(st.base===p.id?' on':''),on:{click:()=>{loadProj(p);}}},h('span',{},p.name,h('small',{style:'display:block;color:var(--mut)'},`schowki ok. ${l} l`)),h('b',{},zl(t[1])),h('i',{style:`margin-left:${t[0]/m*100}%;width:${(t[2]-t[0])/m*100}%`},h('u',{style:`left:${(t[1]-t[0])/(t[2]-t[0])*100}%`}))))];}
function loadProj(q){edit(s=>{const n=makeProject(q.id,s.room),keep={own:s.own,tier:s.tier};for(const k in s)delete s[k];Object.assign(s,n,keep);},'',true);ui.sel=null;toast(`Wczytano: ${q.name}. Strzałka u góry cofa.`);}
function itemPanel(it){
  const up=(o,k)=>edit(()=>Object.assign(it,o),k?k+it.id:''),f=foot(it),r=st.room,T=it.type,box=T==='szafka'||T==='umywalka',O=[];
  O.push(h('div',{cls:'row'},btn('Wszystkie elementy',()=>{ui.sel=null;mark();panel();chrome();}),btn('Szukaj w Google',()=>finder(itemQ(st,it)),false,{cls:'go'})),h('h2',{style:'margin-top:12px'},it.name),issues.filter(i=>i.id===it.id&&i.l!=='ok').map(i=>h('div',{cls:'ck '+i.l},i.t)));
  const mn={prysznic:[70,70],wc:[34,48],umywalka:[40,30],szafka:[15,12],wanna:[120,65]}[T]||[1,1];
  if(T==='pralka')O.push(h('p',{style:'margin-top:12px'},`Sprzęt ma stały wymiar ${n1(it.w)}×${n1(it.d)}×${n1(it.h)} cm.`),h('div',{cls:'grid'},num('Od podłogi',it.z,z=>up({z},'z'),{max:r.H})));
  else O.push(H3('Wymiary (cm)'),h('div',{cls:'grid'},num('Szerokość',it.w,w=>up({w},'w'),{min:mn[0]}),T!=='szyba'&&T!=='lustro'&&num('Głębokość',it.d,d=>edit(()=>{const o=it.d;it.d=d;if(it.rot==='W')it.x+=o-d;if(it.rot==='N')it.y+=o-d;},'d'+it.id),{min:mn[1]}),num('Wysokość',it.h,v=>up({h:v},'h'),{min:1,max:r.H}),!['prysznic','wanna','dywan'].includes(T)&&num('Od podłogi',it.z,z=>up({z},'z'),{max:r.H})));
  const L0=f.y+f.d/2<r.sd?r.sw:0,T0=f.x+f.w/2<r.sw?r.sd:0;
  O.push(H3('Położenie (cm)'),h('div',{cls:'grid'},num(L0?'Od szachtu':'Od ściany za WC',f.x-L0,v=>up({x:v+L0},'x')),num('Od ściany prysznica',r.W-f.x-f.w,v=>up({x:r.W-f.w-v},'x')),num(T0?'Od szachtu (bok)':'Od ściany z umywalką',f.y-T0,v=>up({y:v+T0},'y')),num('Od ściany z drzwiami',r.D-f.y-f.d,v=>up({y:r.D-f.d-v},'y'))),
    h('p',{style:'margin-top:8px'},'Stoi '+ROT[it.rot]+'.'),h('div',{cls:'row'},btn('Obróć o 90°',()=>turn(it)),btn('Duplikuj',()=>{edit(s=>{const c=structuredClone(it);c.id=Math.max(...s.items.map(i=>i.id))+1;s.items.push(c);spot(c,s);ui.sel=c.id;});bump();}),btn('Usuń',()=>remove(it))));
  const top=x=>O.push(...[x].flat(3).filter(Boolean));
  if(box||T==='lustro'){const v=st.items.find(i=>i.type==='umywalka');top([T==='lustro'?btn('Zamień na szafkę z lustrem',()=>edit(s=>{const c=v?mirrorCab(it,v,s.items.some(i=>i.kind==='listwa'),s.items.some(i=>i.kind==='kula')):{...mk('szlustro',it.x,it.y,it.rot,{w:it.w})};c.id=it.id;s.items[s.items.indexOf(it)]=c;}),false,{cls:'go'}):it.front==='lustro'&&it.z>80&&it.x>st.room.sw-1?btn('Zamień na zwykłe lustro',()=>edit(s=>{const l=it.alt?{...structuredClone(it.alt)}:mk('lustro',it.x,it.y,it.rot,{w:it.w,h:it.h,z:it.z});l.id=it.id;s.items[s.items.indexOf(it)]=l;})):null]);}
  if(box){top([H3('Światło'),tick(it.front==='lustro'?'LED nad lustrem i pod szafką':'LED pod szafką',!!it.led,v=>up({led:v})),H3('Fronty'),chips(FRONT,it.front,v=>up({front:v})),H3('Materiał'),chips(MATS,it.mat,v=>up({mat:v})),h('div',{style:'height:8px'}),colors(it.c,c=>up({c}),COL.meble,'ic'),H3('Uchwyty'),chips(HANDLE,it.handle,v=>up({handle:v}))]);inside(it,O);}
  if(T==='umywalka')top([H3('Umywalka'),chips({okragla:'Misa okrągła',owalna:'Misa owalna',prostokatna:'Misa prostokątna',zintegrowana:'Zlana z blatem',podblatowa:'Podblatowa'},it.basin,v=>up({basin:v})),h('div',{cls:'grid',style:'margin-top:8px'},num('Szerokość misy',it.bw,bw=>up({bw},'bw'),{min:25,max:it.w-6}),num('Oś misy od lewej',it.w*it.bp/100,v=>up({bp:v/it.w*100},'bp'),{min:it.bw/2,max:it.w-it.bw/2})),H3('Bateria'),chips({blat:'Na blacie',sciana:'Ze ściany'},it.tap,v=>up({tap:v})),H3('Kolor blatu'),colors(it.top,c=>up({top:c}),COL.meble,'it')]);
  if(T==='prysznic')top([H3('Wejście'),chips({stala:'Stała szyba',drzwi:'Drzwi przesuwne',bez:'Bez szkła'},it.glass,v=>up({glass:v})),it.glass==='stala'&&h('div',{style:'margin-top:8px'},num('Długość szyby',it.gl,gl=>up({gl},'gl'),{max:it.w})),H3('Szyba po stronie'),chips({L:'Lewej',P:'Prawej'},it.gs,v=>up({gs:v})),H3('Szkło'),chips({czyste:'Przezroczyste',ryflowane:'Ryflowane',dymione:'Dymione',szprosy:'Ze szprosami'},it.gst,v=>up({gst:v})),H3('Podłoga'),chips({plaski:'Bez progu',brodzik:'Niski brodzik'},it.tray,v=>up({tray:v})),H3('Odpływ'),chips({L:'Lewa strona',sciana:'Przy ścianie',srodek:'Środek',P:'Prawa strona'},it.dr,v=>up({dr:v})),h('p',{style:'margin-top:8px'},'Stary odpływ wanny jest po lewej, przy ścianie z umywalką.')]);
  if(T==='natrysk')top([H3('Rodzaj'),chips({natynkowa:'Natynkowa',podtynkowa:'Podtynkowa'},it.kind,v=>up({kind:v}))]);
  if(T==='szyba')top([H3('Szkło'),chips({czyste:'Przezroczyste',ryflowane:'Ryflowane',dymione:'Dymione'},it.gst,v=>up({gst:v}))]);
  if(T==='kinkiet')top([H3('Rodzaj'),chips({kula:'Kula',listwa:'Listwa'},it.kind,v=>up({kind:v}))]);
  if(T==='lustro')top([H3('Kształt'),chips({prostokat:'Prostokąt',okragle:'Koło',owal:'Owal',luk:'Łuk',kapsula:'Kapsuła'},it.shape,v=>up({shape:v})),tick('Podświetlenie LED',it.led,v=>up({led:v})),tick('Metalowa rama',it.frame,v=>up({frame:v}))]);
  if(T==='mur')top([H3('Wnęki z LED'),chips({0:'Brak',1:'1',2:'2',3:'3',4:'4'},String(+it.nisze||0),v=>up({nisze:+v})),tick('Przycisk spłukiwania WC',it.plate,v=>up({plate:v})),H3('Wykończenie'),chips({as:'Jak ściana',own:'Własne'},it.own?'own':'as',v=>up({own:v==='own'?structuredClone(st.surf[it.as].lo):null})),it.own?finEditor(it.own,(f,k)=>up({own:f},k),'m'):[h('div',{style:'height:8px'}),chips(Object.fromEntries(WALLS.map(k=>[k,SURF[k]])),it.as,v=>up({as:v}))]]);
  if(T==='polka')top([H3('Materiał'),chips(MATS,it.mat,v=>up({mat:v})),tick('Dodatki na półce',it.decor,v=>up({decor:v}))]);
  if(['wc','pralka','wieszak','kosz','stolek','roslina','dywan','polka'].includes(T))top([H3('Kolor'),colors(it.c,c=>up({c}),COL.meble,'ic')]);
  top([H3('Nazwa'),h('input',{id:'iname',value:it.name,maxlength:50,'aria-label':'Nazwa elementu',on:{change:e=>up({name:e.target.value.trim()||CAT[T][0]})}})]);return O;}
function inside(it,O){ui.col=Math.min(ui.col,it.cols.length-1);const c=it.cols[ui.col],f=fit(it,c),n=it.cols.length;const cols=v=>edit(()=>{while(it.cols.length<v)it.cols.push(structuredClone(it.cols.at(-1)));it.cols.length=v;});
  O.push(H3('Wnętrze'),tick('Pokaż otwartą szafkę',!!ui.inside,v=>{ui.inside=v;rebuild();panel();}),h('div',{cls:'row'},'Kolumny',[1,2,3,4].map(v=>btn(String(v),()=>cols(v),v===n))),n>1&&h('div',{cls:'row',style:'margin-top:8px'},it.cols.map((_,i)=>btn('Kolumna '+(i+1),()=>{ui.col=i;panel();},i===ui.col))),
   h('p',{style:'margin:10px 0 8px'},`Od góry do dołu. Miejsce w środku: ${n1(it.w/n-3.6)} cm szerokości, ${n1(f.H)} cm wysokości. Wpisz 0, a moduł zajmie resztę.`),
   ...c.mods.map((m,i)=>({m,i})).reverse().map(({m,i})=>{const s=h('select',{id:`ms${i}`,'aria-label':'Zawartość modułu',on:{change:e=>edit(()=>{m.t=e.target.value;if(m.t==='pralka'||m.t==='suszarka')m.h=87;})}},Object.entries(MODS).map(([k,[t]])=>h('option',{value:k,selected:k===m.t},t))),q=h('input',{id:`mh${i}`,inputmode:'decimal',value:n1(+m.h||0),'aria-label':'Wysokość modułu w cm',title:`Teraz ${n1(f.mods[i].h)} cm`,on:{change:e=>{const v=Math.max(0,Math.min(250,parseFloat(e.target.value.replace(',','.'))||0));edit(()=>m.h=v);}}});
     return h('div',{cls:'mod'},s,q,btn('↑',()=>edit(()=>{if(i<c.mods.length-1)c.mods.splice(i+1,0,c.mods.splice(i,1)[0]);}),false,{'aria-label':'Przesuń wyżej',disabled:i===c.mods.length-1}),btn('×',()=>edit(()=>{if(c.mods.length>1)c.mods.splice(i,1);}),false,{'aria-label':'Usuń moduł',disabled:c.mods.length<2}));}),
   btn('+ Dodaj moduł na górze',()=>edit(()=>c.mods.push({t:'reczniki',h:0}))));}
function setLayout(k){edit(s=>{const id=!s.base||s.base==='teraz'?'duo3':s.base,p=PROJ.find(q=>q.id===id),n=makeProject(id,s.room,p?.lay===k?null:k);s.items=n.items;s.layout=k;if(s.cost)for(const c in s.cost)if(c.startsWith('i:'))delete s.cost[c];if(s.base==='teraz'){s.base=id;s.name=n.name;}},'',true);bump();ui.sel=null;toast(`Układ: ${LAYOUT[k]}. Strzałka u góry cofa.`);}
function turn(it){edit(()=>{const f=foot(it),cx=f.x+f.w/2,cy=f.y+f.d/2;it.rot={S:'W',W:'N',N:'E',E:'S'}[it.rot];const g=foot(it);it.x=cx-g.w/2;it.y=cy-g.d/2;const r=st.room;if(it.rot==='S')it.y=cx<r.sw?r.sd:0;if(it.rot==='N')it.y=r.D-g.d;if(it.rot==='E')it.x=cy<r.sd?r.sw:0;if(it.rot==='W')it.x=r.W-g.w;it.x=Math.max(0,Math.min(r.W-g.w,it.x));it.y=Math.max(0,Math.min(r.D-g.d,it.y));});}
function remove(it){if(edit(s=>{s.items=s.items.filter(i=>i!==it);ui.sel=null;}))toast(`Usunięto: ${it.name}. Strzałka u góry cofa.`);}
// szuka wolnego miejsca przy ścianach, z pominięciem wejścia
function spot(it,s){const r=s.room,ok=()=>inRoom(it,r)&&!s.items.some(o=>o!==it&&overlap(o,it))&&(it.z>100||!(foot(it).x<r.dx+r.dw-4&&foot(it).x+foot(it).w>r.dx+4&&foot(it).y+foot(it).d>r.D-60));
  for(const rot of ['S','N','E','W']){it.rot=rot;const f=foot(it),v=rot==='S'||rot==='N';for(let q=0;q<=(v?r.W-f.w:r.D-f.d);q+=2){if(v){it.x=q;it.y=rot==='N'?r.D-f.d:q<r.sw?r.sd:0;}else{it.y=q;it.x=rot==='W'?r.W-f.w:q<r.sd?r.sw:0;}if(ok())return true;}}
  it.rot='S';it.x=Math.max(r.sw,r.W/2-it.w/2);it.y=r.D/2-it.d/2;return false;}
function addItem(k){let ok;const done=edit(s=>{const it=mk(k,0,0,'S');it.id=Math.max(0,...s.items.map(i=>i.id))+1;s.items.push(it);if(k==='prysznic'){it.rot='W';it.x=s.room.W-it.d;it.y=0;ok=!s.items.some(o=>o!==it&&overlap(o,it));}else ok=spot(it,s);ui.sel=it.id;});bump();if(!done){toast('Nie ma już miejsca na: '+CAT[k][0].toLowerCase()+'. Usuń lub zmniejsz coś innego.');return;}toast(ok?'Dodano w wolnym miejscu. Przeciągnij, gdzie chcesz.':'Dodano, ale brakuje wolnego miejsca. Usuń lub przesuń coś innego.');}
function resize(k,v){edit(s=>{const r=s.room,o={...r};r[k]=v;const dW=r.W-o.W,dD=r.D-o.D,ds=r.sw-o.sw,dd=r.sd-o.sd;
  for(const it of s.items){const f=foot(it);if(f.x<1&&f.y>=o.sd-1&&f.y+f.d>=o.D-1.5&&(it.rot==='E'||it.rot==='W')){it.y+=dd;it.w=Math.max(20,it.w+dD-dd);if(k==='H'&&it.z+it.h>o.H-1)it.h+=v-o.H;continue;}if(it.type==='wc'&&k==='wy')it.y+=v-o.wy;if(dW&&f.x+f.w/2>o.W*.62)it.x+=dW;if(dD&&f.y+f.d>o.D-1.5&&f.y>1){it.y+=dD;}if(dD&&it.type==='prysznic'&&f.y<1){it.w+=dD;}if(dD&&it.type!=='prysznic'&&f.y+f.d<=o.D-1.5&&f.y>o.D*.55&&f.x>o.W*.5)it.y+=dD;if(ds&&f.y<o.sd-1&&f.x>=o.sw-1&&f.x<o.W*.62)it.x+=ds;if(dd&&f.x<1&&f.y>=o.sd-1)it.y+=dd;if(k==='H'&&it.z+it.h>o.H-1)it.h+=v-o.H;}
  if(dW){r.tx+=dW;}},'r'+k,true);}

// ---------- rysunki i eksport ----------
function drawings(){if(ui.mode!=='draw')return;const N=number(st);
  $('draw').innerHTML=`<h2>Rzut z góry</h2><p>Wymiary w cm. Numery odpowiadają tabeli na dole. Linią przerywaną: elementy wiszące powyżej 100 cm. Kropki: turkusowe to odpływy 40–50 mm, brązowe to pion i WC 110 mm.</p><div class="f" style="max-width:900px">${plan(st)}</div><div class="pair">${Object.entries(ELEV).map(([k,t])=>`<section><h2>${t}</h2><div class="f">${elevation(st,k)}</div></section>`).join('')}</div>
  <h2>Lista elementów</h2><div class="f"><table class="stack"><thead><tr><th>Nr</th><th>Element</th><th>Szer. × gł. × wys.</th><th>Od podłogi</th><th>Od ściany za WC</th><th>Od ściany z umywalką</th></tr></thead><tbody>${st.items.map(i=>{const f=foot(i);return`<tr><td data-l="Nr">${N.get(i.id)}</td><td data-l="Element">${esc(i.name)}</td><td data-l="Wymiary">${n1(i.w)} × ${n1(i.d)} × ${n1(i.h)}</td><td data-l="Od podłogi">${n1(i.z)}</td><td data-l="Od WC">${n1(f.x)}</td><td data-l="Od umywalki">${n1(f.y)}</td></tr>`;}).join('')}</tbody></table></div>`;}
$('draw').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b)return;if(e.ctrlKey||e.metaKey){const it=st.items.find(i=>i.id===+b.dataset.id);if(it)finder(itemQ(st,it),null,true);}else select(+b.dataset.id);});
addEventListener('keydown',e=>{if(e.key==='Control'||e.key==='Meta')cv.style.cursor='zoom-in';});addEventListener('keyup',()=>cv.style.cursor='');addEventListener('blur',()=>cv.style.cursor='');
const rows=()=>[['Projekt',st.name],[],['Nr','Element','Szerokość','Głębokość','Wysokość','Od podłogi','Od ściany za WC','Od ściany z umywalką','Wnętrze'],...st.items.map((i,k)=>{const f=foot(i);return[k+1,i.name,n1(i.w),n1(i.d),n1(i.h),n1(i.z),n1(f.x),n1(f.y),(i.cols||[]).map((c,q)=>`kolumna ${q+1} od dołu: `+fit(i,c).mods.map(m=>`${MODS[m.t][0]} ${n1(m.h)}`).join(', ')).join('; ')];}),[],['Powierzchnia','Płytka','Układ','Wykończenie','Kolor','m² z zapasem 10%'],...areas(st).map(a=>[a.nm,['farba','mikro'].includes(a.f.fin)?'':`${n1(a.f.a)}×${n1(a.f.b)}`,PATS[a.f.pat],FINS[a.f.fin],a.f.c,n1(a.m2*1.1)]),[],['Koszt materiałów',TIER[st.tier??1]],...costOf(st).map(l=>[l.name,l.unit?n1(l.qty)+' m²':'',line(l,st.tier??1,st.cost)+' zł']),['Razem z rezerwą 10%','',total(costOf(st),st.cost)[st.tier??1]+' zł'],[],['Pomieszczenie','cm'],...ROOMF.map(([k,t])=>[t,n1(st.room[k])])];
const csv=()=>rows().map(r=>r.map(c=>{c=String(c);if(/^[=+@-]/.test(c))c="'"+c;return /[;"\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c;}).join(';')).join('\r\n');
const copyBtn=()=>btn('Kopiuj listę',async()=>{try{await navigator.clipboard.writeText(rows().map(r=>r.join('\t')).join('\n'));toast('Skopiowano. Możesz wkleić do arkusza lub wiadomości.');}catch{toast('Przeglądarka zablokowała kopiowanie.');}});
async function save(filename,data,type){try{await dl.save({filename,data:data instanceof Blob?data:new Blob([data],{type})});}catch(e){toast('Plik nie został zapisany.');}}
function savePng(){draw();cv.toBlob(b=>b&&save('lazienka.png',b),'image/png');}
function saveSvg(){const css='text{font:500 8.5px sans-serif;text-anchor:middle}.w{fill:#3b4144;fill-rule:evenodd}.o,.o2{fill:#fff;stroke:#16211f}.t,.d,.x,.g,.g2,.fr{fill:none;stroke:#16211f;stroke-width:.7}.x,.g{stroke-width:.3}.i{fill:#fff;stroke:#16211f;stroke-width:.9}.h{fill:none;stroke-dasharray:4 2}.s{fill:#0b6e7422;stroke:#0b6e74}.q,.c{fill:#d8d8d4}.b text{fill:#fff}.p,.pp{fill:#0b6e74;stroke:#0b6e74}.k{fill:#8a4b2a}';let y=0,s='';
  [plan(st),...Object.keys(ELEV).map(k=>elevation(st,k))].forEach(q=>{const [a,b,w,hh]=q.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);s+=q.replace('<svg ',`<svg x="0" y="${y}" width="${w}" height="${hh}" `);y+=hh+20;});save('lazienka-rysunki.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${y}" width="1200"><style>${css}</style><rect width="400" height="${y}" fill="#fff"/>${s}</svg>`,'image/svg+xml');}

// ---------- moje projekty: baza artefaktu, a bez niej ta przeglądarka ----------
const LK=KEY+'-moje',readL=()=>{try{return JSON.parse(localStorage.getItem(LK))||[];}catch{return[];}},writeL=()=>{try{localStorage.setItem(LK,JSON.stringify(mine));return true;}catch{return false;}};
mine=readL().filter(m=>m&&m.id&&m.json);
async function saveMine(){const inp=$('pname');if(inp&&inp.value.trim()&&inp.value.trim()!==st.name)st.name=inp.value.trim();const old=mine.find(m=>m.name===st.name),m={id:old?.id||'p'+Date.now().toString(36),name:st.name,json:JSON.stringify(st),t:Date.now()};
  try{if(db)await db.doc('projects/'+m.id).set({name:m.name,json:m.json,t:m.t});else{mine=[m,...mine.filter(q=>q.id!==m.id)];if(!writeL())throw 0;panel();}toast(old?'Zaktualizowano zapisany projekt.':db?'Zapisano. Projekt zobaczysz też na innym urządzeniu.':'Zapisano w tej przeglądarce.');}catch{toast('Nie udało się zapisać.');}}
function openMine(m){try{const s=clean(JSON.parse(m.json));if(!s)throw 0;edit(q=>{for(const k in q)delete q[k];Object.assign(q,s);},'',true);bump();ui.sel=null;toast('Otwarto: '+m.name);}catch{toast('Tego projektu nie da się otworzyć.');}}
async function delMine(m){try{if(db)await db.doc('projects/'+m.id).delete();else{mine=mine.filter(q=>q!==m);writeL();panel();}}catch{toast('Nie udało się usunąć.');}}
// poza Claude (np. GitHub Pages): pobieranie zwykłym linkiem i wysyłanie projektu w adresie
const alone=!self.claude?.use;
if(alone)dl={save:async({filename,data})=>{const u=URL.createObjectURL(data),a=h('a',{href:u,download:filename});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5e3);}};
const b64=u=>btoa(Array.from(u,c=>String.fromCharCode(c)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(d,T)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(T)).arrayBuffer());
async function share(){try{const z=await pipe(new TextEncoder().encode(JSON.stringify(st,(k,v)=>k==='alt'?undefined:v)),new CompressionStream('deflate-raw')),u=location.href.split('#')[0]+'#p'+b64(z);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'Projekt łazienki: '+st.name,url:u});else{await navigator.clipboard.writeText(u);toast('Skopiowano link do tego projektu. Wklej go w wiadomości.');}}catch(e){if(e?.name!=='AbortError')toast('Nie udało się przygotować linku.');}}
async function fromLink(){const m=location.hash.match(/^#p([\w-]{20,60000})$/);if(!m)return;try{const s=clean(JSON.parse(new TextDecoder().decode(await pipe(un64(m[1]),new DecompressionStream('deflate-raw')))));if(!s)throw 0;edit(q=>{for(const k in q)delete q[k];Object.assign(q,s);},'',true);bump();ui.sel=null;toast('Otwarto projekt z linku: '+s.name+'. Strzałka u góry wraca do poprzedniego.');}catch{toast('Ten link do projektu jest uszkodzony.');}history.replaceState(null,'',location.pathname);}
if(self.claude?.use){claude.use('downloads').then(d=>{dl=d;chrome();}).catch(()=>{});
  claude.use('db').then(d=>{if(!d)return;const local=mine;d.collection('projects').onSnapshot(q=>{db=d;mine=q.docs.map(x=>({id:x.id,...x.data()})).filter(m=>m.json&&m.name).sort((a,b)=>b.t-a.t);if(ui.tab==='proj'&&document.activeElement?.id!=='pname')panel();},()=>{db=null;mine=local;});}).catch(()=>{});}

function start(){size();if(alone){fromLink();addEventListener('hashchange',fromLink);}rebuild();setView(ui.view);panel();chrome();ro.observe(stage);document.fonts?.ready.then(()=>{mark();});}
self.claude?.hot?.snapshot?.(()=>({st,ui:{tab:ui.tab,view:ui.view,dims:ui.dims,surf:ui.surf}}));
if(self.claude?.hot?.ready)self.claude.hot.ready(d=>{boot(d);start();});else{boot(self.claude?.hot?.data);start();}
{let seen=true;try{seen=localStorage.getItem(KEY+'-start');}catch{}if(!seen&&!self.claude?.use){const c=()=>{$('hello').hidden=true;try{localStorage.setItem(KEY+'-start','1');}catch{}};$('hello').hidden=false;$('hello').querySelector('button').onclick=c;}}
self.__p={share,clean,xy:(x,y,z)=>{aim();const v=new THREE.Vector3(x/100,y/100,z/100).project(cam),b=cv.getBoundingClientRect();return[b.left+(v.x+1)/2*b.width,b.top+(1-v.y)/2*b.height];},ui,C,setView,select,edit,rebuild,audit,makeProject,get st(){return st;},set st(v){st=v;},ready:()=>!dirty};
