// Budowa sceny 3D. Jednostka: cm, cały model skalowany do metrów w app.js.
import * as THREE from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {matOf,wood} from './tex.js';
import {METAL,WALLS} from './data.js';
const PI=Math.PI, V2=THREE.Vector2;
const pool={};
const std=(c,o={})=>pool[c+JSON.stringify(o)]??=new THREE.MeshStandardMaterial({color:c,roughness:.6,envMapIntensity:o.metalness>.3?1:.38,...o});
const WHITE=()=>std('#f7f6f3',{roughness:.14,side:2}),DARK=()=>std('#1a1a1a',{roughness:.4}),INNER=()=>std('#e9e4da',{roughness:.7});
export const metal=k=>{const [,c,r]=METAL[k]||METAL.chrom;return std(c,{metalness:k==='czarny'?.35:.95,roughness:r});};
const GLASS={czyste:()=>std('#dff0ef',{transparent:true,opacity:.16,roughness:.03,depthWrite:false,side:2}),dymione:()=>std('#3a322c',{transparent:true,opacity:.5,roughness:.04,depthWrite:false,side:2}),
  ryflowane:()=>std('#eef3ef',{transparent:true,opacity:.6,roughness:.25,depthWrite:false,side:2}),szprosy:()=>std('#dff0ef',{transparent:true,opacity:.16,roughness:.03,depthWrite:false,side:2})};
const glow=(c='#ffe9c8')=>pool['glow'+c]??=new THREE.MeshBasicMaterial({color:c,toneMapped:false});
export const facing=(mat,c)=>mat==='drewno'?wood(c):std(c,{roughness:mat==='mat'?.8:.28});

function add(g,geo,m,x=0,y=0,z=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=!m.transparent&&!m.isMeshBasicMaterial;o.receiveShadow=!m.isMeshBasicMaterial;g.add(o);return o;}
// bryła z UV w cm
export function box(g,x1,y1,z1,x2,y2,z2,m){
  const geo=new THREE.BoxGeometry(Math.max(.05,x2-x1),Math.max(.05,y2-y1),Math.max(.05,z2-z1)),p=geo.attributes.position,n=geo.attributes.normal,u=geo.attributes.uv;
  for(let i=0;i<24;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),X=p.getX(i)-x1+(x1+x2)/2,Y=p.getY(i)+(y1+y2)/2,Z=p.getZ(i)+(z1+z2)/2;u.setXY(i,nx>.5?Z:X,ny>.5?Z:Y);}
  return add(g,geo,m,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);}
const rbox=(g,x1,y1,z1,x2,y2,z2,r,m)=>add(g,new RoundedBoxGeometry(x2-x1,y2-y1,z2-z1,3,Math.min(r,(x2-x1)/2.01,(y2-y1)/2.01,(z2-z1)/2.01)),m,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
const cyl=(g,x,y,z,r,h,m,rt=r,seg=28)=>add(g,new THREE.CylinderGeometry(rt,r,h,seg),m,x,y+h/2,z);
const rod=(g,a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=add(g,new THREE.CylinderGeometry(r,r,A.distanceTo(B),14),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());return o;};
const tube=(g,pts,r,m)=>add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),24,r,10),m);
function rrect(w,h,r,cx=0,cy=0,S=THREE.Shape){const s=new S(),x=cx-w/2,y=cy-h/2;r=Math.min(r,w/2,h/2);
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,1.5*PI);return s;}
const ext=(s,d)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:20});
// płyta pozioma: kształt w (x,z), od y do y+h
function slab(g,s,y,h,m){const o=add(g,ext(s,h),m,0,y+h,0);o.rotation.x=PI/2;return o;}
// bryła z pierścieni [y,skalaX,skalaZ,przesZ], obrys pts
function loft(g,pts,rings,m,cap=true){
  const n=pts.length,pos=[],idx=[];
  for(const [y,sx,sz,dz=0] of rings)for(const [x,z] of pts)pos.push(x*sx,y,z*sz+dz);
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,c,b,b,c,d);}
  if(cap){const l=(rings.length-1)*n,[y,sx,sz,dz=0]=rings.at(-1);let zz=0;pts.forEach(p=>zz+=p[1]);pos.push(0,y,zz/n*sz+dz);const k=pos.length/3-1;for(let i=0;i<n;i++)idx.push(l+i,k,l+(i+1)%n);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));geo.setIndex(idx);geo.computeVertexNormals();
  const o=add(g,geo,m);return o;}
const oval=(a,b,n=40)=>Array.from({length:n},(_,i)=>[a*Math.cos(-i/n*2*PI),b*Math.sin(-i/n*2*PI)]);
// front ryflowany lub lamelowy: profil w (x,z) wyciągnięty w górę
function ribs(g,x1,y1,z,w,h,pitch,round,m){
  const n=Math.max(2,Math.round(w/pitch)),p=w/n,s=new THREE.Shape();s.moveTo(0,0);
  for(let i=0;i<n;i++){const a=i*p;if(round)for(let q=0;q<=6;q++){const t=PI-q/6*PI;s.lineTo(a+p/2+Math.cos(t)*p/2,.8+Math.sin(t)*p*.38);}
    else{s.lineTo(a+p*.18,.5);s.lineTo(a+p*.18,2);s.lineTo(a+p*.82,2);s.lineTo(a+p*.82,.5);}}
  s.lineTo(w,0);const o=add(g,ext(s,h),m,x1,y1+h,z);o.rotation.x=PI/2;return o;}
let CTX={};
function front(g,x1,y1,x2,y2,z,it,mt,hside,drawer){
  const m=facing(it.mat,it.c),w=x2-x1,h=y2-y1;
  if(it.front==='ryflowany')ribs(g,x1,y1,z,w,h,2.8,true,m);
  else if(it.front==='lamele')ribs(g,x1,y1,z,w,h,3.6,false,m);
  else if(it.front==='rama'){box(g,x1,y1,z,x2,y2,z+1,m);const f=Math.min(5.5,h/4,w/4);box(g,x1,y1,z+1,x1+f,y2,z+2,m);box(g,x2-f,y1,z+1,x2,y2,z+2,m);box(g,x1+f,y1,z+1,x2-f,y1+f,z+2,m);box(g,x1+f,y2-f,z+1,x2-f,y2,z+2,m);}
  else if(it.front==='szklo'){box(g,x1+2,y1+2,z+.6,x2-2,y2-2,z+1.2,GLASS.dymione());for(const r of [[x1,y1,x1+2,y2],[x2-2,y1,x2,y2],[x1,y1,x2,y1+2],[x1,y2-2,x2,y2]])box(g,r[0],r[1],z,r[2],r[3],z+1.8,mt);}
  else if(it.front==='lustro'){box(g,x1,y1,z,x2,y2,z+1.7,std('#d5dadb',{metalness:.8,roughness:.15}));
    if(CTX.mirrors&&!CTX.open){const q=new Reflector(new THREE.PlaneGeometry(w-.4,h-.4),{textureWidth:Math.min(1024,CTX.px),textureHeight:Math.min(1024,CTX.px),clipBias:.001,color:0xf2f5f5});q.camera?.layers.enable(2);q.position.set((x1+x2)/2,(y1+y2)/2,z+1.8);g.add(q);}
    else{const q=new THREE.Mesh(new THREE.PlaneGeometry(w-.4,h-.4),std('#e8ecee',{metalness:1,roughness:.04}));q.position.set((x1+x2)/2,(y1+y2)/2,z+1.8);g.add(q);}}
  else box(g,x1,y1,z,x2,y2,z+1.8,m);
  if(it.handle==='uchwyt'){if(drawer)box(g,(x1+x2)/2-Math.min(16,w*.25),y2-5,z+3.6,(x1+x2)/2+Math.min(16,w*.25),y2-3.8,z+4.8,mt);else{const x=hside>0?x2-4.5:x1+3.3,c=Math.max(y1+12,Math.min(y2-12,105-it.z));box(g,x,c-9,z+3.6,x+1.2,c+9,z+4.8,mt);}}
  if(it.handle==='galka'){const c=drawer?y2-h/2:Math.max(y1+8,Math.min(y2-8,105-it.z));add(g,new THREE.SphereGeometry(1.5,16,12),mt,drawer?(x1+x2)/2:hside>0?x2-3:x1+3,c,z+4);}
}
const part=(g,p)=>{const o=new THREE.Group();o.userData.part=p;g.add(o);return o;};
function appliance(g,x,y,z,w,d,h,dryer,c='#f4f4f2'){ // z: tył
  g=part(g,dryer?'suszarka':'pralka');
  rbox(g,x-w/2,y,z,x+w/2,y+h,z+d-2,1.5,std(c,{roughness:.3}));const cy=y+h*.46;
  const ring=add(g,new THREE.TorusGeometry(16.5,2.6,12,40),dryer?DARK():metal('grafit'),x,cy,z+d-1.6);ring.scale.z=.6;
  const gl=cyl(g,x,cy,z+d-2.4,15,1.4,std(dryer?'#101417':'#2a3338',{roughness:.05,metalness:.3}));gl.rotation.x=PI/2;gl.position.set(x,cy,z+d-1.6);
  box(g,x-w/2+3,y+h-11,z+d-2.1,x+w/2-3,y+h-2.5,z+d-1.6,std('#e7e7e4'));box(g,x-4,y+h-9.5,z+d-1.7,x+13,y+h-4,z+d-1.3,DARK());const k=cyl(g,x+20,y+h-7,z+d-1.6,2.6,1.6,metal('chrom'));k.rotation.x=PI/2;k.position.set(x+20,y+h-6.8,z+d-1);
}
const TOW=['#c98b6b','#e9ded0','#9fb0a0','#d9c4a5','#8d7f74'];
const rnd=s=>{const v=Math.sin(s*127.1)*43758.5;return v-Math.floor(v);};
function bottles(g,x1,x2,y,z,hmax,big){let x=x1+4,i=0;while(x<x2-3){const r=big?4:2.4+rnd(i+x1)*1.2,h=Math.min(hmax-3,big?22+rnd(i*3)*6:10+rnd(i*3+y)*11);if(h<4)break;
  const c=big?['#2f6fb0','#e0e4e6','#d2523e','#5a9a5b'][i%4]:['#f4f1ea','#b98f62','#40524a','#d9b8a6','#eef0ee','#8c5b45'][(i+Math.abs(x1|0))%6];cyl(g,x+r,y,z+rnd(i+9)*4,r,h*.82,std(c,{roughness:.35}));cyl(g,x+r,y+h*.82,z+rnd(i+9)*4,r*.4,h*.18,std('#33302d'));x+=2*r+2.2;i++;}}
function towels(g,x1,x2,y,z1,z2,hmax){const w=Math.min(26,x2-x1-3),n=Math.max(1,Math.floor((x2-x1)/(w+3)));for(let k=0;k<n;k++){let yy=y,q=0;const cx=x1+(k+.5)*(x2-x1)/n;while(yy+6<y+hmax-3&&q<4){rbox(g,cx-w/2,yy,Math.max(z1+1,z2-30),cx+w/2,yy+5.6,z2-1,2.4,std(TOW[(q+k*2)%5],{roughness:.95}));yy+=5.8;q++;}}}
function content(g,t,x1,x2,y1,y2,d,mt){
  const h=y2-y1,w=x2-x1,cx=(x1+x2)/2,sh=wood('#c7a77c'),z2=d-3;
  const shelf=y=>box(g,x1,y-.9,1,x2,y+.9,z2,sh);
  const shelves=(step,fn)=>{const n=Math.max(1,Math.round(h/step)),s=h/n;for(let i=0;i<n;i++){if(i)shelf(y1+i*s);fn(y1+i*s+.9,s-1.8,i);}};
  if(t==='reczniki')shelves(30,(y,s)=>towels(g,x1,x2,y,1,z2,s));
  else if(t==='kosmetyki')shelves(24,(y,s)=>bottles(g,x1,x2,y,d*.55,s));
  else if(t==='chemia')shelves(33,(y,s)=>bottles(g,x1,x2,y,d*.5,s,true));
  else if(t==='papier'){for(let i=0;x1+6+i*12<x2-5;i++)for(let j=0;j<Math.min(3,Math.floor((h-2)/11));j++){const c=cyl(g,x1+7+i*12,y1+j*10.6,z2-7,5.6,10,std('#fbfaf7',{roughness:.95}));}}
  else if(t==='kosz'){rbox(g,x1+3,y1+1,3,x2-3,y1+Math.min(h-6,58),z2-1,3,std('#c9ae85',{roughness:.95}));rbox(g,x1+6,y1+Math.min(h-6,58)-2,6,x2-6,y1+Math.min(h-6,58)+3,z2-4,3,std('#e9e2d6',{roughness:1}));}
  else if(t==='pralka'||t==='suszarka')appliance(g,cx,y1,Math.max(1,d-63),Math.min(60,w),60,85,t==='suszarka');
  else if(t==='odkurzacz'){rod(g,[cx-8,y1+8,z2-10],[cx-8,y1+Math.min(h-14,108),z2-14],1.6,metal('grafit'));rbox(g,cx-20,y1,z2-20,cx+4,y1+7,z2-6,2,DARK());cyl(g,cx-8,y1+Math.min(h-14,108)-12,z2-14,5,22,std('#b5483a',{roughness:.3}));rod(g,[cx+12,y1+2,z2-16],[cx+12,y1+Math.min(h-4,125),z2-20],1.2,wood('#c7a77c'));rbox(g,cx+5,y1,z2-22,cx+19,y1+6,z2-10,2,std('#dfe5e6',{roughness:1}));}
  else if(t==='szlafroki'){rod(g,[x1,y2-6,d*.5],[x2,y2-6,d*.5],1.2,mt);const n=Math.max(1,Math.floor(w/16));for(let i=0;i<n;i++)rbox(g,x1+4+i*16,y2-9-Math.min(h-14,95),d*.5-8,x1+15+i*16,y2-9,d*.5+8,3,std(TOW[(i*2+1)%5],{roughness:.95}));}
  else if(t==='wneka'){box(g,x1+1,y2-1,z2-3,x2-1,y2-.3,z2-1.5,glow());bottles(g,x1,x2-(w>30?14:0),y1,d*.5,h);if(w>30)plant(g,x2-8,y1,d*.5,Math.min(h-4,20),4,'#ece4d8');}
}
function plant(g,x,y,z,h,r,c){cyl(g,x,y,z,r*.75,h*.35,std(c,{roughness:.7}),r);const mat=pool.leaf??=new THREE.MeshStandardMaterial({color:'#4f7048',roughness:.6,side:2});
  for(let i=0;i<16;i++){const s=new THREE.PlaneGeometry(h*.13,h*.6,2,5),p=s.attributes.position;for(let k=0;k<p.count;k++){const t=p.getY(k)/(h*.6)+.5;p.setX(k,p.getX(k)*Math.sin(PI*(.12+t*.86)));p.setZ(k,t*t*h*.26);p.setY(k,t*h*.6);}s.computeVertexNormals();
    const o=add(g,s,mat,x,y+h*.33,z);o.rotation.set((i%3)*.22,i*2.4,0,'YXZ');}}
export function segments(col){const S=[];for(const m of col){if(m.t==='szuflada')S.push({k:'s',y1:m.y1,y2:m.y2});else if(m.t==='wneka')S.push({k:'o',y1:m.y1,y2:m.y2});else if(S.at(-1)?.k==='d')S.at(-1).y2=m.y2;else S.push({k:'d',y1:m.y1,y2:m.y2});}return S;}
// podział kolumny na moduły: h=0 dzieli resztę miejsca
export function fit(it,col){const pl=it.z<1&&it.type==='szafka'?6:0,H=it.h-pl-3.6,fx=col.mods.reduce((s,m)=>s+(+m.h||0),0),au=col.mods.filter(m=>!+m.h).length,rest=H-fx,out=[];let y=pl+1.8;
  for(const m of col.mods){const h=+m.h||Math.max(4,rest/au);out.push({t:m.t,y1:y,y2:Math.min(it.h-1.8,y+h),h});y+=h;}
  if(!au&&rest>2)out.push({t:'puste',y1:y,y2:it.h-1.8,h:rest});return{mods:out,rest,H};}
function cabinet(g,it,open,mt,noTop){
  const {w,d,h}=it,body=facing(it.mat,it.c),a=-w/2,b=w/2,pl=it.z<1&&it.type==='szafka'?6:0,fz=d-2,n=it.cols.length,cw=w/n;
  if(pl)box(g,a+1,0,2,b-1,pl,fz-4,DARK());
  box(g,a,pl,0,a+1.8,h,fz,body);box(g,b-1.8,pl,0,b,h,fz,body);box(g,a,pl,0,b,pl+1.8,fz,body);if(!noTop)box(g,a,h-1.8,0,b,h,fz,body);box(g,a+1.8,pl+1.8,0,b-1.8,h-1.8,.8,INNER());
  it.cols.forEach((col,ci)=>{const x1=a+ci*cw,x2=x1+cw;if(ci){box(g,x1-.9,pl+1.8,.8,x1+.9,h-1.8,fz-1,INNER());box(g,x1-.9,pl+1.8,fz-1,x1+.9,h-1.8,fz-.2,it.front==='bez'?INNER():DARK());}
    const f=fit(it,col),ix1=x1+(ci?.9:1.8),ix2=x2-(ci<n-1?.9:1.8),see=open||it.front==='bez'||it.front==='szklo';
    f.mods.forEach((m,i)=>{if(i)box(g,ix1,m.y1-.9,.8,ix2,m.y1+.9,fz-.3,INNER());if(m.t!=='szuflada'&&(see||m.t==='wneka'))content(g,m.t,ix1,ix2,m.y1+.9,m.y2-.5,fz,mt);});
    if(it.front!=='bez'||f.mods.some(m=>m.t==='szuflada'))segments(f.mods).forEach((s,si,arr)=>{if(s.k==='o')return;
      const y1=s.y1-(si?0:1.6)+.2,y2=s.y2+(si===arr.length-1?1.6:0)-.2;
      if(s.k==='s'){const dg=new THREE.Group(),out=open?Math.max(6,d*.62-si*8):0;dg.position.z=out;g.add(dg);front(dg,x1+.2,y1,x2-.2,y2,fz,it.front==='bez'||it.front==='szklo'?{...it,front:'gladki'}:it,mt,1,true);
        if(open){const bh=Math.min(14,(y2-y1)*.7);box(dg,ix1+1,y1+2,3,ix2-1,y1+3,fz,INNER());box(dg,ix1+1,y1+3,3,ix1+2.2,y1+bh,fz,INNER());box(dg,ix2-2.2,y1+3,3,ix2-1,y1+bh,fz,INNER());box(dg,ix1+1,y1+3,3,ix2-1,y1+bh,4.2,INNER());
          if(si%2)towels(dg,ix1+3,ix2-3,y1+3,6,fz-2,Math.max(9,bh+4));else for(let q=0;q<3;q++)bottles(dg,ix1+3,ix2-3,y1+3,fz-8-q*9,15);}
        return;}
      const lv=cw>62?2:1,lw=cw/lv;for(let q=0;q<lv;q++){const L=lv===2?q===0:ci%2===0||n===1,dg=new THREE.Group(),hx=L?x1+q*lw:x1+(q+1)*lw;dg.position.set(hx,0,fz);if(open)dg.rotation.y=(L?-1:1)*1.75;g.add(dg);
        front(dg,L?.2:-lw+.2,y1,L?lw-.2:-.2,y2,0,it,mt,L?1:-1);}
    });
  });
}
function faucet(g,x,y,z,mt,wallZ){g=part(g,'bateria');
  if(wallZ!=null){const c=cyl(g,x,y+18,0,3,2,mt);c.rotation.x=PI/2;c.position.set(x,y+20,1);rod(g,[x,y+20,1],[x,y+20,wallZ],1.1,mt);rod(g,[x,y+20.3,wallZ],[x,y+18,wallZ],1.1,mt);const k=cyl(g,x+9,y+18,0,2.4,4,mt);k.rotation.x=PI/2;k.position.set(x+9,y+20,2);return;}
  cyl(g,x,y,z,2.4,1,mt);tube(g,[[x,y,z],[x,y+17,z],[x,y+22,z+3],[x,y+22,z+9],[x,y+18.5,z+12]],1.1,mt);rod(g,[x+1,y+6,z],[x+6,y+8,z],.7,mt);}
function bowl(g,k,cx,y,cz,bw,bd,m){g=part(g,'misa');
  if(k==='prostokatna'){const s=rrect(bw,bd,4,cx,cz);s.holes.push(rrect(bw-2.4,bd-2.4,3,cx,cz,THREE.Path));slab(g,s,y+1.5,11,m);slab(g,rrect(bw,bd,4,cx,cz),y,1.6,m);cyl(g,cx,y+1.6,cz,2,.4,metal('chrom'));return;}
  const o=new THREE.Group();o.position.set(cx,y,cz);g.add(o);const A=bw/2,B=(k==='owalna'?bd:Math.min(bw,bd))/2,p=oval(1,1,48);
  const R=(y,s)=>[y,A*s,B*s];const b=loft(o,p,[R(0,.55),R(1,.68),R(5,.88),R(10,.98),R(12,1),R(12.4,.985),R(12,.965),R(8,.9),R(4,.72),R(2,.4),R(1.7,.12)],m);b.material=m;cyl(o,0,1.8,0,2,.3,metal('chrom'));}
// taśma LED pod szafką, a przy szafce z lustrem także pasek nad frontem
function ledUnder(g,it,c){const w=it.w/2-2,d=it.d,l=new THREE.PointLight(c.lum,.3,2.4,1.6);
  if(it.z>5){box(g,-w,-.6,d-5,w,0,d-3.4,glow(c.lum));l.position.set(0,-6,d*.6);g.add(l);}
  if(it.front==='lustro'){box(g,-w,it.h,d-6,w,it.h+2,d+3,c.mt);box(g,-w+.5,it.h-.5,d+.6,w-.5,it.h,d+2.6,glow(c.lum));const t=new THREE.PointLight(c.lum,.45,3,1.6);t.position.set(0,it.h+2,d+14);g.add(t);}}
const B={
  szafka(g,it,c){cabinet(g,it,c.open,c.mt);if(it.led)ledUnder(g,it,c);},
  umywalka(g,it,c){
    cabinet(g,it,c.open,c.mt,true);if(it.led)ledUnder(g,it,c);const {w,d,h}=it,x=(it.bp/100-.5)*w,bw=Math.min(it.bw,w-6),top=h,tm=it.top===it.c&&it.mat==='drewno'?wood(it.top):std(it.top,{roughness:.22}),cz=d/2+2;
    if(it.basin==='zintegrowana'||it.basin==='podblatowa'){const bd=Math.min(33,d-13),z0=d/2+2.5,s=rrect(w,d+1,1,0,(d+1)/2),r=it.basin==='podblatowa'?Math.min(bw,bd)/2:5;s.holes.push(rrect(bw,bd,r,x,z0,THREE.Path));slab(g,s,top,4,tm);
      const wm=it.basin==='podblatowa'?WHITE():tm,q=rrect(bw+1.6,bd+1.6,r,x,z0);q.holes.push(rrect(bw,bd,r,x,z0,THREE.Path));slab(g,q,top-8,8.1,wm);slab(g,rrect(bw+1.6,bd+1.6,r,x,z0),top-9,1.2,wm);cyl(g,x,top-7.8,z0,2.2,.3,c.mt);
      faucet(g,x,top+4,5,c.mt,it.tap==='sciana'?z0-3:null);}
    else{slab(g,rrect(w,d+1,.6,0,(d+1)/2),top,4,tm);bowl(g,it.basin,x,top+4,cz,bw,Math.min(it.basin==='owalna'?bw*.7:bw,d-8),WHITE());faucet(g,it.tap==='sciana'?x:Math.min(w/2-5,x+0),top+4,it.tap==='sciana'?0:4,c.mt,it.tap==='sciana'?cz-3:null);}
    if(w>=90){const s=x<=0?1:-1;const bx=s>0?w/2-14:-w/2+4;bottles(g,bx,bx+11,top+4,d*.3,22);}
  },
  wc(g,it){const w=it.w/2,d=it.d,m=std(it.c,{roughness:.13,side:2}),pts=[];const N=28;for(let i=0;i<=N;i++){const t=i/N*PI;pts.push([w*Math.cos(t),d-w*1.15+w*1.15*Math.sin(t)]);}pts.push([-w,1],[w,1]);pts.reverse();
    const top=it.h;loft(g,pts,[[top-31,.55,.42],[top-29,.68,.55],[top-22,.84,.76],[top-10,.96,.95],[top-4,1,1],[top-3,1,1],[top-2.6,.97,.985]],m);
    const lid=pts.map(([x,z])=>[x*1.01,z]);loft(g,lid,[[top-2,1,.99,.3],[top+.4,1,.99,.3],[top+.6,.98,.98,.5]],m);loft(g,lid,[[top+.8,1,.99,.3],[top+2.6,1,.99,.3],[top+3.3,.95,.96,1]],m);},
  mur(g,it,c){const {w,d,h}=it,m=matOf(it.own||c.surf[it.as]?.lo||c.surf.E.lo),n=+it.nisze||0;
    const sf=c.surf[it.as],sp=!it.own&&sf?.split?sf.split-it.z:0;
    if(!n&&sp>1&&sp<h-1){box(g,-w/2,0,0,w/2,sp,d,m);box(g,-w/2,sp,0,w/2,h,d,matOf(sf.hi));}
    else if(!n)box(g,-w/2,0,0,w/2,h,d,m);
    else{const y0=Math.min(95,h*.25),nh=Math.min(30,(h-y0-20)/n-10),gap=(h-y0-n*nh-12)/Math.max(1,n),fr=8,dd=Math.min(d-1.5,12);
      box(g,-w/2,0,0,w/2,h,d-dd,m);box(g,-w/2,0,d-dd,-w/2+fr,h,d,m);box(g,w/2-fr,0,d-dd,w/2,h,d,m);let y=0;
      for(let i=0;i<=n;i++){const y1=i<n?y0+i*(nh+gap):h;box(g,-w/2+fr,y,d-dd,w/2-fr,y1,d,m);if(i<n){box(g,-w/2+fr+1,y1+nh-.8,d-dd+.3,w/2-fr-1,y1+nh-.2,d-dd+1.3,glow());bottles(g,-w/2+fr+2,w/2-fr-2,y1,d-dd*.5,nh-2);}y=y1+nh;}}
    if(it.plate){g=part(g,'przycisk');rbox(g,-12.5,h-24,d,12.5,h-8,d+1,.6,c.mt);for(const x of [-4,4]){const k=cyl(g,x,0,0,3.4,.5,c.mt);k.rotation.x=PI/2;k.position.set(x,h-16,d+1.2);}}},
  prysznic(g,it,c){const {w,d,h}=it,a=-w/2,b=w/2,L=it.gs==='L';let y=.3;
    if(it.tray==='brodzik'){const m=std('#f1f0ec',{roughness:.45});rbox(g,a,0,0,b,3.5,d,1,m);y=3.6;}else box(g,a,-.5,0,b,.3,d,matOf(c.surf.T.lo));
    const mt=c.mt,dx=it.dr==='L'?a+7:b-7;
    const og=part(g,'odplyw');if(it.dr==='sciana')box(og,a+w*.15,y,3,b-w*.15,y+.25,9,mt);else if(it.dr==='srodek'){box(og,-6,y,d/2-6,6,y+.25,d/2+6,mt);}else box(og,dx-3,y,8,dx+3,y+.25,d-8,mt);
    const pane=(x1,x2,z)=>{const gm=GLASS[it.gst]();if(it.gst==='ryflowane'){box(g,x1,y,z,x2,h,z+.8,gm);const n=Math.round((x2-x1)/3);for(let i=0;i<n;i++)box(g,x1+(i+.45)*(x2-x1)/n,y,z+.8,x1+(i+.6)*(x2-x1)/n,h,z+1,std('#ffffff',{transparent:true,opacity:.3,depthWrite:false}));}
      else box(g,x1,y,z,x2,h,z+.8,gm);
      const t=it.gst==='szprosy'?2:1.2;for(const r of [[x1,y,x1+t,h],[x2-t,y,x2,h],[x1,h-t,x2,h],[x1,y,x2,y+t]])box(g,r[0],r[1],z-.4,r[2],r[3],z+1.2,mt);
      if(it.gst==='szprosy'){for(let i=1;i<4;i++)box(g,x1,h*i/4-.7,z-.3,x2,h*i/4+.7,z+1.1,mt);const n=Math.max(1,Math.round((x2-x1)/45));for(let i=1;i<n;i++)box(g,x1+(x2-x1)*i/n-.7,y,z-.3,x1+(x2-x1)*i/n+.7,h,z+1.1,mt);}};
    const gl=it.glass==='drzwi'?w/2+2:Math.min(it.gl,w);
    if(it.glass!=='bez'&&gl>3){L?pane(a,a+gl,d-1):pane(b-gl,b,d-1);
      if(it.glass==='drzwi'){const o=c.open?w/2-4:0;L?pane(b-w/2-o,b-o,d-3.2):pane(a+o,a+w/2+o,d-3.2);box(g,a,h,d-4,b,h+3,d,mt);const hx=L?b-w/2-o+5:a+w/2+o-5;box(g,hx-.8,90,d,hx+.8,125,d+3,mt);}
      else{const x=L?a+gl-2:b-gl+2;rod(g,[x,h-1,d-.5],[x,h-1,0],.8,mt);}}},
  natrysk(g,it,c){const mt=c.mt,h=it.h,d=it.d;
    if(it.kind==='podtynkowa'){rbox(g,-7,2,0,7,30,1,1,mt);for(const y of [9,22]){const k=cyl(g,0,0,0,2.8,3,mt);k.rotation.x=PI/2;k.position.set(0,y,2.4);}rod(g,[0,h-6,0],[0,h-6,d-14],1.1,mt);cyl(g,0,h-10,d-14,14,1.2,mt);rod(g,[12,2,2.5],[12,62,2.5],.9,mt);rod(g,[12,46,3],[14,54,10],1.3,mt);}
    else{rbox(g,-13,2,2,13,6.5,7,1.6,mt);rod(g,[0,6,4.5],[0,h-4,4.5],1.1,mt);tube(g,[[0,h-6,4.5],[0,h-1,6],[0,h,12],[0,h,d-14]],1.1,mt);rod(g,[0,h,d-14],[0,h-5,d-14],1.1,mt);cyl(g,0,h-7,d-14,13,1.2,mt);rod(g,[0,52,6],[2,60,12],1.2,mt);const hd=cyl(g,2,58,14,5,2,mt);hd.rotation.x=1;}
    tube(g,it.kind==='podtynkowa'?[[12,46,3],[18,20,8],[10,-6,8],[6,6,2]]:[[0,52,6],[14,20,10],[12,-14,9],[6,2,5]],.6,mt);},
  szyba(g,it,c){const m=GLASS[it.gst]();box(g,-it.w/2,0,0,it.w/2,it.h,.8,m);for(const x of [-it.w/2,it.w/2-1.2])box(g,x,0,-.3,x+1.2,it.h,1.1,c.mt);},
  wanna(g,it,c){const {w,d,h}=it,s=rrect(w,d,2,0,d/2),m=WHITE();s.holes.push(rrect(w-14,d-14,16,0,d/2,THREE.Path));slab(g,s,h-3,3.5,m);
    const pts=rrect(1,1,.2).getPoints(8).map(p=>[p.x,p.y]).reverse();const o=new THREE.Group();o.position.set(0,0,d/2);g.add(o);const W=w-14,D=d-14;loft(o,pts,[[h,W,D],[h-6,W*.98,D*.96],[h-25,W*.9,D*.86],[h-38,W*.8,D*.72],[h-41,W*.55,D*.4]],pool.tub??=new THREE.MeshStandardMaterial({color:'#f7f6f3',roughness:.14,side:2}));
    box(g,-w/2,0,0,w/2,8,d,m);rbox(g,-11,h+12,0,11,h+17,6,1.5,c.mt);const k=cyl(g,-w/2+9,h-14,d/2,3.5,1.5,c.mt);k.rotation.z=PI/2;},
  pralka(g,it){appliance(g,0,0,0,it.w,it.d,it.h,/susz/i.test(it.name),it.c);},
  lustro(g,it,c){const {w,h}=it,R=it.shape==='prostokat'?1.5:it.shape==='kapsula'?Math.min(w,h)/2:0;let s;
    const mkS=(w,h)=>{if(it.shape==='okragle'||it.shape==='owal'){const e=new THREE.Shape();e.absellipse(0,0,w/2,it.shape==='okragle'?Math.min(w,h)/2:h/2,0,2*PI);return e;}
      if(it.shape==='luk'){const e=new THREE.Shape(),r=w/2;e.moveTo(-r,-h/2);e.lineTo(r,-h/2);e.lineTo(r,h/2-r);e.absarc(0,h/2-r,r,0,PI);e.lineTo(-r,-h/2);return e;}
      return rrect(w,h,R);};
    if(it.led)add(g,ext(mkS(w-3,h-3),.6),glow(c.lum),0,h/2,.3);
    if(it.led){const l=new THREE.PointLight(c.lum,.5,3,1.6);l.position.set(0,h/2,22);g.add(l);}
    add(g,ext(mkS(w,h),1.6),it.frame?c.mt:std('#cfd3d4',{metalness:.6,roughness:.3}),0,h/2,1);
    const inn=mkS(w-(it.frame?2.4:.6),h-(it.frame?2.4:.6)),geo=new THREE.ShapeGeometry(inn,32);
    const mir=c.mirrors?new Reflector(geo,{textureWidth:Math.min(1024,c.px),textureHeight:Math.min(1024,c.px),clipBias:.001,color:0xf2f5f5}):new THREE.Mesh(geo,std('#e8ecee',{metalness:1,roughness:.03}));mir.camera?.layers.enable(2);mir.position.set(0,h/2,2.7);g.add(mir);},
  polka(g,it){box(g,-it.w/2,0,0,it.w/2,it.h,it.d,facing(it.mat,it.c));if(it.decor){bottles(g,-it.w/2+2,it.w/2-16,it.h,it.d/2,20);if(it.w>30)plant(g,it.w/2-9,it.h,it.d/2,22,4,'#ece4d8');}},
  grzejnik(g,it,c){const {w,h}=it;for(const x of [-w/2+1.5,w/2-1.5])rod(g,[x,0,6],[x,h,6],1.5,c.mt);const n=Math.round(h/7);for(let i=0;i<=n;i++){if(i%6===5)continue;rod(g,[-w/2+1.5,2+i*(h-4)/n,7],[w/2-1.5,2+i*(h-4)/n,7],.9,c.mt);}
    for(const y of [8,h-8])for(const x of [-w/2+4,w/2-4])rod(g,[x,y,0],[x,y,6],.8,c.mt);rbox(g,-w/2+5,h*.42,5,w/2-6,h*.78,9.6,1.2,std('#e9ded0',{roughness:1}));},
  kinkiet(g,it,c){if(it.kind==='listwa'){box(g,-3,0,0,3,it.h,it.d-2,c.mt);box(g,-it.w/2,0,it.d-3,it.w/2,it.h-1,it.d,c.mt);box(g,-it.w/2+1,-.4,it.d-2.7,it.w/2-1,0,it.d-.3,glow(c.lum));}
    else{const k=cyl(g,0,0,0,4,1.5,c.mt);k.rotation.x=PI/2;k.position.set(0,it.h*.35,.8);rod(g,[0,it.h*.35,1],[0,it.h*.35,it.d/2],.8,c.mt);cyl(g,0,it.h*.35-1,it.d/2,2.4,3,c.mt);add(g,new THREE.SphereGeometry(5.5,24,18),glow(c.lum),0,it.h*.35+7,it.d/2);}
    const l=new THREE.PointLight(c.lum,.35,3,1.6);l.position.set(0,it.h*.5,it.d+6);g.add(l);},
  wieszak(g,it,c){rod(g,[-it.w/2,it.h-2,6],[it.w/2,it.h-2,6],.9,c.mt);for(const x of [-it.w/2+1,it.w/2-1])rod(g,[x,it.h-2,0],[x,it.h-2,6],.9,c.mt);rbox(g,-it.w/2+4,2,4.2,it.w/2-4,it.h-1,8.2,1.4,std(it.c,{roughness:1}));},
  kosz(g,it){cyl(g,0,0,it.d/2,it.w*.42,it.h-3,std(it.c,{roughness:.95}),it.w/2);cyl(g,0,it.h-3,it.d/2,it.w/2,3,wood('#a87c50'));},
  stolek(g,it){cyl(g,0,it.h-3.5,it.d/2,it.w/2,3.5,wood(it.c));for(let i=0;i<3;i++){const a=i*2.09+.5;rod(g,[Math.cos(a)*it.w*.3,it.h-3,it.d/2+Math.sin(a)*it.w*.3],[Math.cos(a)*it.w*.42,0,it.d/2+Math.sin(a)*it.w*.42],1.4,wood(it.c));}},
  roslina(g,it){plant(g,0,0,it.d/2,it.h,it.w*.32,it.c);},
  dywan(g,it){rbox(g,-it.w/2,.3,0,it.w/2,it.h+.3,it.d,.7,std(it.c,{roughness:1}));}
};
export const foot=it=>it.rot==='S'||it.rot==='N'?{x:it.x,y:it.y,w:it.w,d:it.d}:{x:it.x,y:it.y,w:it.d,d:it.w};
export function place(g,it){const f=foot(it),p={S:[f.x+f.w/2,f.y,0],N:[f.x+f.w/2,f.y+f.d,PI],E:[f.x,f.y+f.d/2,PI/2],W:[f.x+f.w,f.y+f.d/2,-PI/2]}[it.rot];g.position.set(p[0],it.z,p[1]);g.rotation.y=p[2];}
export function buildItem(it,ctx){CTX=ctx;const g=new THREE.Group();B[it.type]?.(g,it,ctx);if(it.type==='natrysk')g.traverse(o=>o.castShadow=false);place(g,it);g.userData.id=it.id;return g;}

// Ściany: odcinek p0→p1 oglądany od środka, x rośnie w prawo
export const wallLine=(k,r)=>({N:[[r.sw,0],[r.W,0]],E:[[r.W,0],[r.W,r.D]],S:[[r.W,r.D],[0,r.D]],C:[[0,r.D],[0,r.sd]],Q:[[0,r.sd],[r.sw,r.sd]],P:[[r.sw,r.sd],[r.sw,0]]})[k];
export const wallLen=(k,r)=>{const [a,b]=wallLine(k,r);return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);};
function quad(g,m,o,X,x1,y1,x2,y2,key){if(x2-x1<.1||y2-y1<.1)return;const geo=new THREE.BufferGeometry(),P=(x,y)=>[o[0]+X[0]*x,y,o[1]+X[1]*x],n=[-X[1],0,X[0]];
  geo.setAttribute('position',new THREE.Float32BufferAttribute([...P(x1,y1),...P(x2,y1),...P(x2,y2),...P(x1,y2)],3));geo.setAttribute('normal',new THREE.Float32BufferAttribute([...n,...n,...n,...n],3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([x1,y1,x2,y1,x2,y2,x1,y2],2));geo.setIndex([0,1,2,0,2,3]);
  const q=new THREE.Mesh(geo,m);q.receiveShadow=true;q.userData.surf=key;g.add(q);}
export const outline=r=>[[r.sw,0],[r.W,0],[r.W,r.D],[0,r.D],[0,r.sd],[r.sw,r.sd]];
export function buildRoom(st){
  const r=st.room,g=new THREE.Group(),out=new THREE.Group(),inn=new THREE.Group();
  const sh=s=>{const q=new THREE.Shape();outline(r).forEach(([x,y],i)=>i?q.lineTo(x,s*y):q.moveTo(x,s*y));q.closePath();return q;};
  const fl=new THREE.Mesh(new THREE.ShapeGeometry(sh(-1)),matOf(st.surf.F.lo));fl.rotation.x=-PI/2;fl.receiveShadow=true;fl.userData.surf='F';g.add(fl);
  const ce=new THREE.Mesh(new THREE.ShapeGeometry(sh(1)),matOf(st.surf.U.lo));ce.rotation.x=PI/2;ce.position.y=r.H;ce.userData.surf='U';ce.receiveShadow=true;g.add(ce);
  for(const k of WALLS){const [a,b]=wallLine(k,r),L=wallLen(k,r),X=[(b[0]-a[0])/L,(b[1]-a[1])/L],s=st.surf[k],sp=Math.min(r.H,Math.max(0,s.split||0)),lo=matOf(s.lo),hi=sp?matOf(s.hi):lo;
    const Q=(x1,y1,x2,y2)=>{if(sp){quad(g,lo,a,X,x1,y1,x2,Math.min(y2,sp),k);quad(g,hi,a,X,x1,Math.max(y1,sp),x2,y2,k);}else quad(g,lo,a,X,x1,y1,x2,y2,k);};
    if(k==='S'){const d1=r.W-r.dx-r.dw,d2=r.W-r.dx;Q(0,0,d1,r.H);Q(d1,r.dh,d2,r.H);Q(d2,0,L,r.H);}else Q(0,0,L,r.H);}
  // drzwi
  const dr=wood('#c9bda8'),D=r.D;const dg=new THREE.Group();box(dg,r.dx,0,D-1,r.dx+5,r.dh,D+10,dr);box(dg,r.dx+r.dw-5,0,D-1,r.dx+r.dw,r.dh,D+10,dr);box(dg,r.dx,r.dh-5,D-1,r.dx+r.dw,r.dh,D+10,dr);box(dg,r.dx+5,0,D+5,r.dx+r.dw-5,r.dh-5,D+9,dr);
  const kn=metal(st.metal);rod(dg,[r.dx+12,102,D+5],[r.dx+12,102,D],.9,kn);rod(dg,[r.dx+12,102,D],[r.dx+24,102,D],.9,kn);dg.userData.door=true;dg.traverse(o=>o.layers.set(2));g.add(dg);
  // wieniec ścian widoczny z zewnątrz
  const ring=new THREE.Shape();const t=9;[[-t,t],[r.W+t,t],[r.W+t,-r.D-t],[-t,-r.D-t]].forEach(([x,y],i)=>i?ring.lineTo(x,y):ring.moveTo(x,y));ring.closePath();const ho=new THREE.Path();outline(r).forEach(([x,y],i)=>i?ho.lineTo(x,-y):ho.moveTo(x,-y));ho.closePath();ring.holes.push(ho);
  const cap=new THREE.Mesh(new THREE.ShapeGeometry(ring),std('#3b4144',{roughness:.9}));cap.rotation.x=-PI/2;cap.position.y=r.H;out.add(cap);
  // oprawy w suficie
  spots(r,st.lamps).forEach(([x,y],i)=>{if(i>2){const l=new THREE.PointLight(kelvin(st.light),.55*(st.bright||1),4,1.6);l.position.set(x,r.H-14,y);inn.add(l);}const c=add(inn,new THREE.CylinderGeometry(4.2,4.2,.8,28),metal(st.metal),x,r.H-.3,y);c.castShadow=false;const q=add(inn,new THREE.CylinderGeometry(3.2,3.2,.4,28),glow(kelvin(st.light)),x,r.H-.9,y);});
  return{g,out,inn};
}
export const spots=(r,n=3)=>[[r.W-45,r.D*.36],[r.sw+70,r.D*.42],[r.sw/2+12,r.sd+(r.D-r.sd)/2],[r.dx+r.dw*.6,r.D*.78],[r.W-45,r.D*.8],[r.sw+28,r.D*.6]].slice(0,Math.max(3,n));
// miejsce w szafkach w litrach, bez pralki i suszarki
export const litres=st=>Math.round(st.items.reduce((s,i)=>s+(i.cols||[]).reduce((q,c)=>q+fit(i,c).mods.filter(m=>m.t!=='pralka'&&m.t!=='suszarka').reduce((a,m)=>a+m.h*(i.w/i.cols.length-3)*(i.d-4)/1000,0),0),0)/10)*10;
export const kelvin=k=>k<2800?'#ffe2c0':k<3500?'#fff0de':'#fdfbf8';
export function plumbing(st,shower){const r=st.room,g=new THREE.Group(),A=std('#0b7d84',{emissive:'#0b7d84',emissiveIntensity:.6}),Z=std('#8a4b2a',{emissive:'#8a4b2a',emissiveIntensity:.6});
  const dot=(x,y,z,m)=>add(g,new THREE.SphereGeometry(4,18,14),m,x,z,y);dot(r.bx,2,52,A);dot(2,r.wy,22,Z);dot(r.tx,r.ty,2,A);const c=cyl(g,r.rx,0,r.ry,5.5,r.H,Z);
  if(shower){const p=[shower[0],1.2,shower[1]];dot(shower[0],shower[1],2,A);if(Math.hypot(shower[0]-r.tx,shower[1]-r.ty)>3)rod(g,p,[r.tx,1.2,r.ty],1.6,A);}
  rod(g,[r.tx,1.2,r.ty],[r.tx,1.2,2],1.6,A);rod(g,[r.tx,1.2,2],[r.sw,1.2,2],1.6,A);rod(g,[r.bx,52,2],[r.bx,1.2,2],1.6,A);
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.renderOrder=5;}});return g;}
