// Generator płytek i materiałów. Współrzędne UV wszystkich brył są w centymetrach.
import * as THREE from 'three';
export const PATS={prosto:'Prosto',c2:'Cegiełka 1/2',c3:'Cegiełka 1/3',jodelka:'Jodełka',szach:'Szachownica',pasy:'Pasy',hex:'Heksagon'};
export const FINS={gladkie:'Gładkie',zellige:'Ręczne (zellige)',drewno:'Drewno',marmur:'Marmur',trawertyn:'Trawertyn',lastryko:'Lastryko',beton:'Beton',ryfel:'Ryflowane 3D',mikro:'Mikrocement',farba:'Farba'};
export const SIZES=[[5,5],[10,10],[7.5,30],[20,20],[20,60],[20,120],[30,60],[60,60],[60,120],[120,280]];
const ROUGH={gladkie:.28,zellige:.12,drewno:.6,marmur:.16,trawertyn:.55,lastryko:.35,beton:.7,ryfel:.45,mikro:.75,farba:.92,fornir:.55};
const small=Math.min(screen.width,screen.height)<700, MAX=small?768:1024;
const hex=c=>parseInt(c.slice(1),16);
const shade=(c,d)=>{const n=hex(c);return `rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v+d)))).join()})`;};
const lum=c=>{const n=hex(c);return (.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255;};
const rng=s=>{s=(s*7919+17)%2147483647;return()=>(s=(s*16807)%2147483647)/2147483647;};
const VAR={gladkie:2,zellige:9,drewno:13,marmur:3,trawertyn:5,lastryko:2,beton:5,ryfel:3};

// Zwraca listę płytek (środek, wymiary, obrót, kolor nr) i okres powtarzania w cm
function layout(f){
  const tw=f.ori==='v'?f.a:f.b, th=f.ori==='v'?f.b:f.a, T=[];
  if(f.fin==='mikro'||f.fin==='fornir'||f.fin==='farba'){const W=f.fin==='fornir'?90:240,H=240;return{W,H,T:[{x:W/2,y:H/2,w:W,h:H,r:0,c:0}],solid:true};}
  if(f.pat==='jodelka'&&f.b>f.a){
    const a=f.a,k=Math.max(2,Math.round(f.b/a)),b=k*a,n=2*k,P=n*a,q=Math.SQRT1_2;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const m=((i-j)%n+n)%n;let t;
      if(m===0)t=[i*a+b/2,j*a+a/2,b,a]; else if(m===k)t=[i*a+a/2,(j-k+1)*a+b/2,a,b]; else continue;
      for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){const cx=t[0]+u*P,cy=t[1]+v*P,x=(cx-cy)*q,y=(cx+cy)*q,S=P*Math.SQRT2;
        if(x>=0&&x<S&&y>=0&&y<S)T.push({x,y,w:t[2],h:t[3],r:Math.PI/4,c:0});}}
    return{W:P*Math.SQRT2,H:P*Math.SQRT2,T};
  }
  if(f.pat==='hex'){
    const a=f.a,s=a/Math.sqrt(3),H0=3*s,nx=Math.max(1,Math.min(10,Math.round(110/a))),ny=Math.max(1,Math.min(8,Math.round(110/H0)));
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){T.push({x:(i+.5)*a,y:j*H0+s,w:a,h:2*s,hex:s,r:0,c:0});T.push({x:(i+1)*a,y:j*H0+2.5*s,w:a,h:2*s,hex:s,r:0,c:0});}
    return{W:nx*a,H:ny*H0,T};
  }
  const rows=f.pat==='c2'?2:f.pat==='c3'?3:1, ev=f.pat==='szach'||f.pat==='pasy'?2:1;
  let nx=Math.max(1,Math.min(20,Math.round(120/tw))),ny=Math.max(1,Math.min(20,Math.round(120/th)));
  const v=f.ori==='v'; // przesunięcie: pionowe płytki przesuwamy w kolumnach
  if(rows>1){if(v)nx=Math.ceil(nx/rows)*rows;else ny=Math.ceil(ny/rows)*rows;}
  if(ev>1){nx=Math.ceil(nx/2)*2;ny=Math.ceil(ny/2)*2;}
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const ox=rows>1&&!v?(j%rows)*tw/rows:0, oy=rows>1&&v?(i%rows)*th/rows:0;
    const c=f.pat==='szach'?(i+j)%2:f.pat==='pasy'?(v?i:j)%2:0;
    T.push({x:(i+.5)*tw+ox,y:(j+.5)*th+oy,w:tw,h:th,r:0,c});
  }
  return{W:nx*tw,H:ny*th,T};
}
function paintTile(g,f,w,h,r,col){
  const L=lum(col), long=Math.max(w,h), hor=w>=h;
  g.fillStyle=shade(col,(r()-.5)*2*(VAR[f.fin]??0));g.fillRect(-w/2,-h/2,w,h);
  const X=()=>(r()-.5)*w,Y=()=>(r()-.5)*h;
  if(f.fin==='zellige'){const a=r()*6.3,q=g.createLinearGradient(-Math.cos(a)*w/2,-Math.sin(a)*h/2,Math.cos(a)*w/2,Math.sin(a)*h/2);q.addColorStop(0,`rgba(255,255,255,${.04+r()*.08})`);q.addColorStop(.5,'rgba(128,128,128,0)');q.addColorStop(1,`rgba(0,0,0,${.03+r()*.09})`);g.fillStyle=q;g.fillRect(-w/2,-h/2,w,h);}
  else if(f.fin==='drewno'||f.fin==='fornir'){
    const n=f.fin==='fornir'?260:Math.max(20,Math.min(60,w*h/40)), vert=f.fin==='fornir'||!hor;
    for(let k=0;k<n;k++){g.fillStyle=r()<.7?`rgba(40,22,8,${r()*.16})`:`rgba(255,240,215,${r()*.12})`;const len=long*(.15+r()*.5),t=.08+r()*.3;
      vert?g.fillRect(X(),Y()-len/2,t,len):g.fillRect(X()-len/2,Y(),len,t);}
    if(f.fin==='drewno'&&r()<.55){g.fillStyle='rgba(45,28,15,.4)';g.beginPath();g.ellipse(X()*.8,Y()*.8,hor?1.6:.7,hor?.7:1.6,0,0,7);g.fill();}
  }else if(f.fin==='marmur'){
    const v=L>.45?'96,88,80':'240,232,222';
    for(let k=0;k<2+long/40;k++){g.strokeStyle=`rgba(${v},${.06+r()*.26})`;g.lineWidth=.12+r()*.8;g.beginPath();let x=-w*.6+r()*w*.8,y=-h/2-2;g.moveTo(x,y);
      const st=8,dx=w*(.25+r()*.6)/st;for(let q=1;q<=st;q++){x+=dx*(.2+r()*1.6);y=-h/2+(h+4)*q/st+(r()-.5)*h*.06;g.lineTo(x,y);if(r()<.25){g.moveTo(x,y);g.lineTo(x+w*.12*r(),y+h*.12*r());g.moveTo(x,y);}}g.stroke();}
    for(let k=0;k<3;k++){const x=X(),y=Y(),R=long*.35,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${v},.09)`);q.addColorStop(1,`rgba(${v},0)`);g.fillStyle=q;g.fillRect(-w/2,-h/2,w,h);}
  }else if(f.fin==='trawertyn'){
    for(let k=0;k<h*1.1;k++){g.fillStyle=r()<.55?`rgba(120,88,55,${r()*.12})`:`rgba(255,250,238,${r()*.2})`;const y=Y(),t=.2+r()*1.6;g.fillRect(-w/2,y,w,t);}
    for(let k=0;k<w*h/70;k++){g.fillStyle=`rgba(95,68,42,${.12+r()*.3})`;g.beginPath();g.ellipse(X(),Y(),.2+r()*1.4,.08+r()*.2,0,0,7);g.fill();}
  }else if(f.fin==='lastryko'){
    const P=['#6d6a66','#b48a72','#f6f3ec','#8f9a90','#45423f','#cfa98a'];
    for(let k=0;k<w*h/5.5;k++){g.fillStyle=P[r()*6|0];g.beginPath();g.ellipse(X(),Y(),.2+r()*.75,.15+r()*.45,r()*3,0,7);g.fill();}
  }else if(f.fin==='beton'||f.fin==='mikro'){
    for(let k=0;k<(f.fin==='mikro'?70:16);k++){const x=X(),y=Y(),R=6+r()*long*.18,d=r()<.5;
      for(const ax of f.fin==='mikro'?[-w,0,w]:[0])for(const ay of f.fin==='mikro'?[-h,0,h]:[0]){const q=g.createRadialGradient(x+ax,y+ay,0,x+ax,y+ay,R);q.addColorStop(0,d?'rgba(255,255,255,.07)':'rgba(0,0,0,.05)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x+ax-R,y+ay-R,2*R,2*R);}}
  }else if(f.fin==='ryfel'){
    const n=Math.max(1,Math.round(w/2.5)),p=w/n;for(let k=0;k<n;k++){const x=-w/2+k*p,q=g.createLinearGradient(x,0,x+p,0);q.addColorStop(0,'rgba(0,0,0,.34)');q.addColorStop(.25,'rgba(0,0,0,.03)');q.addColorStop(.55,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=q;g.fillRect(x,-h/2,p+.05,h);}
  }
}
function render(f,W,H,T,solid,p,bump){
  const cv=document.createElement('canvas');cv.width=Math.max(8,Math.round(W*p));cv.height=Math.max(8,Math.round(H*p));
  const g=cv.getContext('2d');g.scale(cv.width/W,cv.height/H);
  g.fillStyle=bump?'#000':(f.g||'#ccc');g.fillRect(0,0,W,H);
  const gap=solid?0:Math.max(.2,1.3/p);
  T.forEach((t,id)=>{const R=Math.hypot(t.w,t.h)/2;
    for(const ox of [-W,0,W])for(const oy of [-H,0,H]){const x=t.x+ox,y=t.y+oy;
      if(x+R<0||x-R>W||y+R<0||y-R>H)continue;
      g.save();g.translate(x,y);g.rotate(t.r);g.beginPath();
      if(t.hex){const s=t.hex-gap*.58;for(let q=0;q<6;q++){const an=Math.PI/6+q*Math.PI/3;g.lineTo(s*Math.cos(an),s*Math.sin(an));}g.closePath();}
      else g.rect(-t.w/2+gap/2,-t.h/2+gap/2,t.w-gap,t.h-gap);
      if(bump){const r=rng(id+5);g.fillStyle=shade('#e0e0e0',(r()-.5)*(f.fin==='zellige'?50:4));g.fill();}
      else{g.clip();paintTile(g,f,t.w,t.h,rng(id+3),t.c?(f.c2||'#fff'):f.c);}
      g.restore();}});
  return cv;
}
const cache=new Map();let tick=0;
export function matOf(f){
  const key=[f.a,f.b,f.ori,f.pat,f.fin,f.c,f.pat==='szach'||f.pat==='pasy'?f.c2:'',f.g].join('|');
  let e=cache.get(key);
  if(!e){
    const m=new THREE.MeshStandardMaterial({roughness:ROUGH[f.fin]??.5,envMapIntensity:.38});
    if(f.fin==='farba')m.color.set(f.c);
    else{
      const {W,H,T,solid}=layout(f),p=Math.min(9,MAX/Math.max(W,H));
      const wrap=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/W,1/H);t.anisotropy=8;return t;};
      m.map=wrap(new THREE.CanvasTexture(render(f,W,H,T,solid,p,false)));m.map.colorSpace=THREE.SRGBColorSpace;
      if(!solid){m.bumpMap=wrap(new THREE.CanvasTexture(render(f,W,H,T,solid,p*.75,true)));m.bumpScale=f.fin==='zellige'?1.6:.8;}
    }
    cache.set(key,e={m});
  }
  e.t=tick;return e.m;
}
export const wood=c=>matOf({a:20,b:200,ori:'v',pat:'prosto',fin:'fornir',c,g:c});
export function sweep(){tick++;for(const [k,e] of cache)if(e.t<tick-6){e.m.map?.dispose();e.m.bumpMap?.dispose();e.m.dispose();cache.delete(k);}}
// podgląd kafelka jako obrazek do przycisków
const sw=new Map();
export function swatch(f){const k=JSON.stringify(f);if(!sw.has(k)){if(f.fin==='farba')return `linear-gradient(${f.c},${f.c})`;
  const {W,H,T,solid}=layout(f),p=Math.min(2.2,150/Math.max(W,H));sw.set(k,`url(${render(f,W,H,T,solid,p,false).toDataURL('image/jpeg',.8)})`);}return sw.get(k);}
