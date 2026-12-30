// Rysunki techniczne z wymiarami (SVG, 1 jednostka = 1 cm)
import {foot,wallLen,outline} from './build.js';
import {drain} from './check.js';
const n1=v=>(Math.round(v*10)/10).toString().replace('.',',');
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const T=(x,y,t,o='')=>`<text x="${x}" y="${y}" ${o}>${t}</text>`;
// łańcuch wymiarowy: poziomy (y stałe) lub pionowy (x stałe)
function chain(pts,at,v,base,flip){pts=[...new Set(pts.map(p=>Math.round(p*10)/10))].sort((a,b)=>a-b).filter((p,i,a)=>!i||p-a[i-1]>.4);let s='',up=0;
  const P=(a,b)=>v?[b,a]:[a,b];const [x1,y1]=P(pts[0],at),[x2,y2]=P(pts.at(-1),at);s+=`<path class="d" d="M${x1} ${y1}L${x2} ${y2}"/>`;
  pts.forEach(p=>{const [x,y]=P(p,at);s+=`<path class="d" d="M${x-2} ${y+2}l4 -4"/>`;if(base!=null){const [a,b]=P(p,base);s+=`<path class="x" d="M${a} ${b}L${x} ${y}"/>`;}});
  for(let i=1;i<pts.length;i++){const w=pts[i]-pts[i-1],m=(pts[i]+pts[i-1])/2,tight=w<14;up=tight?(up+1)%2:0;const off=tight&&up?(flip?9:-9):0,[x,y]=P(m,at);
    s+=v?`<text x="${x-2+off}" y="${y}" transform="rotate(-90 ${x-2+off} ${y})">${n1(w)}</text>`:T(x,y-2+off,n1(w));}
  return s;}
export const drawable=st=>st.items.filter(i=>i.type!=='dywan'||1).slice().sort((a,b)=>(a.z+a.h)-(b.z+b.h));
export const number=st=>new Map(st.items.map((i,k)=>[i.id,k+1]));
const badge=(x,y,n,id)=>`<g class="b" data-id="${id}"><circle cx="${x}" cy="${y}" r="6.5"/><text x="${x}" y="${y+2.7}">${n}</text></g>`;
export function plan(st){
  const r=st.room,N=number(st);let s='';const pad=44;
  const pts=outline(r).map(p=>p.join(' ')).join('L');
  s+=`<path class="w" d="M-12 -12H${r.W+12}V${r.D+12}H-12Z M${pts}Z"/>`;
  s+=`<path class="o" d="M${r.dx} ${r.D}h${r.dw}v12h${-r.dw}z"/><path class="t" d="M${r.dx+5} ${r.D+12}v${r.dw-10}a${r.dw-10} ${r.dw-10} 0 0 0 ${r.dw-10} ${-(r.dw-10)}"/>`;
  const used=[];
  for(const it of drawable(st)){const f=foot(it),hi=it.z>=100;s+=`<rect class="${hi?'i h':it.type==='prysznic'?'i s':'i'}" data-id="${it.id}" x="${f.x}" y="${f.y}" width="${Math.max(1,f.w)}" height="${Math.max(1,f.d)}"/>`;}
  for(const it of drawable(st)){const f=foot(it);let x=f.x+f.w/2,y=f.y+f.d/2,k=0;while(used.some(u=>Math.hypot(u[0]-x,u[1]-y)<14)&&k<8){k++;x=f.x+f.w/2+(k%2?1:-1)*Math.ceil(k/2)*14*(f.w>=f.d?1:.0);y=f.y+f.d/2+(f.w>=f.d?0:(k%2?1:-1)*Math.ceil(k/2)*14);if(k>5)y+=15;}used.push([x,y]);s+=badge(x,y,N.get(it.id),it.id);}
  const P=(x,y,c)=>`<circle class="${c}" cx="${x}" cy="${y}" r="3.4"/>`;s+=P(r.bx,3,'p')+P(r.tx,r.ty,'p')+P(3,r.wy,'k')+P(r.rx,r.ry,'k')+T(r.rx,r.ry-7,'pion','class="m"');
  const d=drain(st);if(d)s+=`<path class="pp" d="M${d[0]} ${d[1]}L${r.tx} ${r.ty}"/>`+P(d[0],d[1],'p');
  const sideN=st.items.filter(i=>i.rot==='S'&&foot(i).y<1&&i.z<100).flatMap(i=>[foot(i).x,foot(i).x+foot(i).w]),E=st.items.filter(i=>foot(i).x+foot(i).w>r.W-1&&i.z<100).flatMap(i=>[foot(i).y,foot(i).y+foot(i).d]);
  s+=chain([0,r.sw,...sideN,r.W],-24,false,0)+chain([0,r.W],-44,false);
  s+=chain([0,r.dx,r.dx+r.dw,r.W],r.D+30,false,r.D);
  s+=chain([0,r.sd,r.D],-22,true,0)+chain([0,r.D],-40,true)+chain([0,...E,r.D],r.W+28,true,r.W);
  return svg(s,-pad-4,-pad-14,r.W+2*pad+8,r.D+pad+8+(r.dw+14)+4);}
const svg=(s,x,y,w,h)=>`<svg viewBox="${x} ${y} ${w} ${h}" style="--r:${(w/h).toFixed(3)}">${s}</svg>`;
export const ELEV={N:'Ściana z umywalką',E:'Ściana prysznica',S:'Ściana z drzwiami',W:'Ściana WC i szacht'};
export function elevation(st,k){
  const r=st.room,L=k==='N'||k==='S'?r.W:r.D,N=number(st),bk={N:'S',E:'W',S:'N',W:'E'}[k];let s='';
  const U=f=>k==='N'?[f.x,f.x+f.w]:k==='E'?[f.y,f.y+f.d]:k==='S'?[r.W-f.x-f.w,r.W-f.x]:[r.D-f.y-f.d,r.D-f.y];
  const touch=f=>k==='N'?f.y<1||(f.x<r.sw&&f.y<r.sd+1&&0):k==='E'?f.x+f.w>r.W-1:k==='S'?f.y+f.d>r.D-1:f.x<1||(Math.abs(f.x-r.sw)<1&&f.y<r.sd);
  const paint=(u1,u2,key)=>{const q=st.surf[key],sp=q.split||0,R=(z1,z2,f)=>{const tw=f.ori==='v'?f.a:f.b,th=f.ori==='v'?f.b:f.a;let g=`<rect x="${u1}" y="${r.H-z2}" width="${u2-u1}" height="${z2-z1}" fill="${f.c}" fill-opacity=".45"/>`;
      if(!['farba','mikro'].includes(f.fin)&&f.pat==='prosto'&&Math.min(tw,th)>=7){let p='';for(let u=u1+tw;u<u2-.5;u+=tw)p+=`M${u} ${r.H-z2}V${r.H-z1}`;for(let z=Math.ceil((z1+.1)/th)*th;z<z2-.5;z+=th)p+=`M${u1} ${r.H-z}H${u2}`;g+=`<path class="g" d="${p}"/>`;}return g;};
    s+=sp?R(0,sp,q.lo)+R(sp,r.H,q.hi):R(0,r.H,q.lo);};
  if(k==='N'){paint(r.sw,r.W,'N');s+=`<rect class="c" x="0" y="0" width="${r.sw}" height="${r.H}"/>`+T(r.sw/2,r.H/2,'szacht','class="m"');}
  else if(k==='W'){paint(0,r.D-r.sd,'C');paint(r.D-r.sd,r.D,'P');s+=`<path class="d" d="M${r.D-r.sd} 0V${r.H}"/>`;}
  else paint(0,L,k);
  if(k==='S')s+=`<rect class="o2" x="${r.W-r.dx-r.dw}" y="${r.H-r.dh}" width="${r.dw}" height="${r.dh}"/>`+T(r.W-r.dx-r.dw/2,r.H-r.dh/2,`drzwi ${n1(r.dw)}×${n1(r.dh)}`,'class="m"');
  const list=drawable(st).filter(i=>touch(foot(i))&&i.type!=='dywan'),ue=[0,L],ze=[0,r.H],used=[];
  for(const it of list){const [a,b]=U(foot(it)),back=it.rot===bk;s+=`<rect class="${it.type==='prysznic'?'i s':back?'i':'i q'}" data-id="${it.id}" x="${a}" y="${r.H-it.z-it.h}" width="${Math.max(1,b-a)}" height="${it.h}"/>`;ue.push(a,b);if(it.type!=='prysznic')ze.push(it.z,it.z+it.h);
    if(it.cols&&back){let g='';const c=it.cols.length;for(let q=1;q<c;q++)g+=`M${a+(b-a)*q/c} ${r.H-it.z-it.h}v${it.h}`;s+=`<path class="g2" d="${g}"/>`;}}
  for(const it of list){const [a,b]=U(foot(it));let x=(a+b)/2,y=r.H-it.z-it.h/2,q=0;while(used.some(u=>Math.abs(u[0]-x)<30&&Math.abs(u[1]-y)<22)&&q<8){q++;y=r.H-it.z-it.h/2+(q%2?1:-1)*Math.ceil(q/2)*24;}used.push([x,y]);
    s+=badge(x,y-4,N.get(it.id),it.id);if(b-a>26)s+=T(x,y+11,`${n1(b-a)}×${n1(it.h)}`,'class="n"');}
  if(k==='W')ue.push(r.D-r.sd);if(k==='N')ue.push(r.sw);if(k==='S')ue.push(r.W-r.dx-r.dw,r.W-r.dx);
  s+=`<rect class="fr" x="0" y="0" width="${L}" height="${r.H}"/>`+chain(ue,r.H+24,false,r.H)+chain([0,L],r.H+39,false);
  s+=chain(ze.map(z=>r.H-z),L+18,true,L)+chain([0,r.H],-10,true);
  return svg(s,-26,-10,L+26+34,r.H+56);}
