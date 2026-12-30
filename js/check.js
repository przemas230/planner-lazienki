import {foot,fit} from './build.js';
import {SURF,WALLS} from './data.js';
import {wallLen} from './build.js';
const n1=v=>(Math.round(v*10)/10).toString().replace('.',',');
const inter=(a,b,t=.6)=>a.x+t<b.x+b.w&&b.x+t<a.x+a.w&&a.y+t<b.y+b.d&&b.y+t<a.y+a.d;
const SOFT=new Set(['dywan']);
export function overlap(p,q){
  if(SOFT.has(p.type)||SOFT.has(q.type))return false;
  if(p.z+p.h<=q.z+.6||q.z+q.h<=p.z+.6)return false;
  if(p.type==='prysznic'||q.type==='prysznic'){const o=p.type==='prysznic'?q:p;if(['natrysk','mur','polka','stolek','szyba','wieszak'].includes(o.type))return false;}
  if(p.type==='natrysk'&&q.type==='szyba'||q.type==='natrysk'&&p.type==='szyba')return false;
  if([p.type,q.type].includes('wanna')&&[p.type,q.type].some(t=>t==='natrysk'||t==='szyba'))return false;
  return inter(foot(p),foot(q));}
export function inRoom(it,r){const f=foot(it);return f.x>-.6&&f.y>-.6&&f.x+f.w<r.W+.6&&f.y+f.d<r.D+.6&&it.z+it.h<r.H+.6&&!inter(f,{x:0,y:0,w:r.sw,d:r.sd});}
export function drain(st){const s=st.items.find(i=>i.type==='prysznic');if(!s)return null;const f=foot(s),c=[f.x+f.w/2,f.y+f.d/2];if(s.dr==='srodek')return c;
  // lokalne osie: lewy koniec patrząc od frontu
  const L={S:[f.x+7,c[1]],N:[f.x+f.w-7,c[1]],E:[c[0],f.y+f.d-7],W:[c[0],f.y+7]}[s.rot],P={S:[f.x+f.w-7,c[1]],N:[f.x+7,c[1]],E:[c[0],f.y+7],W:[c[0],f.y+f.d-7]}[s.rot],B={S:[c[0],f.y+6],N:[c[0],f.y+f.d-6],E:[f.x+6,c[1]],W:[f.x+f.w-6,c[1]]}[s.rot];
  return s.dr==='L'?L:s.dr==='P'?P:B;}
// wolne miejsce przed frontem elementu (pas o szerokości bw)
function ahead(st,it,bw){const f=foot(it),r=st.room,cx=f.x+f.w/2,cy=f.y+f.d/2,v=it.rot==='S'||it.rot==='N';let free=it.rot==='S'?r.D-f.y-f.d:it.rot==='N'?f.y:it.rot==='E'?r.W-f.x-f.w:f.x;
  const lim=[...st.items.filter(o=>o!==it&&!SOFT.has(o.type)&&!['natrysk','lustro','polka','wieszak','kinkiet','szyba'].includes(o.type)&&o.z<120).map(foot),{x:0,y:0,w:r.sw,d:r.sd}];
  for(const o of lim){if(v?!(o.x<cx+bw/2&&o.x+o.w>cx-bw/2):!(o.y<cy+bw/2&&o.y+o.d>cy-bw/2))continue;const g=it.rot==='S'?o.y-f.y-f.d:it.rot==='N'?f.y-o.y-o.d:it.rot==='E'?o.x-f.x-f.w:f.x-o.x-o.w;if(g>-1)free=Math.min(free,Math.max(0,g));}
  return free;}
export function entry(st,s){const cut=st.items.filter(i=>i.type==='mur'&&i.h>60).map(foot),f=foot(s),v=s.rot==='W'||s.rot==='E',a=v?f.y:f.x,L=v?f.d:f.w;
  const left=s.rot==='W'||s.rot==='S'?s.gs==='L':s.gs!=='L',gl=s.glass==='stala'?Math.min(s.gl,L):s.glass==='drzwi'?L/2+2:0;let lo=a+(left?gl:0),hi=a+L-(left?0:gl);
  const fr=s.rot==='W'?[f.x-1,f.x+8]:s.rot==='E'?[f.x+f.w-8,f.x+f.w+1]:s.rot==='S'?[f.y+f.d-8,f.y+f.d+1]:[f.y-1,f.y+8];
  for(const m of cut){const p=v?[m.y,m.y+m.d,m.x,m.x+m.w]:[m.x,m.x+m.w,m.y,m.y+m.d];if(p[2]<fr[1]&&p[3]>fr[0]){if(p[0]<=lo+1&&p[1]>lo)lo=p[1];if(p[1]>=hi-1&&p[0]<hi)hi=p[0];}}
  return Math.max(0,hi-lo);}
export function audit(st){
  const R=[],r=st.room,add=(l,t,id)=>R.push({l,t,id}),I=st.items;
  for(const it of I)if(!inRoom(it,r))add('bad',`${it.name}: wystaje poza pomieszczenie albo wchodzi w szacht.`,it.id);
  for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++)if(overlap(I[i],I[j]))add('bad',`${I[i].name} i ${I[j].name} nachodzą na siebie.`,I[i].id);
  for(const it of I)if(it.z<r.dh-10&&!SOFT.has(it.type)&&!['prysznic','natrysk'].includes(it.type)&&inter(foot(it),{x:r.dx+4,y:r.D-60,w:r.dw-8,d:60},2))add('bad',`${it.name}: blokuje wejście (potrzeba 60 cm wolnego za drzwiami).`,it.id);
  const wc=I.find(i=>i.type==='wc');
  if(wc){const f=foot(wc),a=ahead(st,wc,60),v=wc.rot==='E'||wc.rot==='W',c=v?f.y+f.d/2:f.x+f.w/2;add(a<60?'bad':'ok',`Przed miską WC jest ${n1(a)} cm wolnego (minimum 60).`,wc.id);
    const s1=v?Math.min(c-(f.x<r.sw?r.sd:0),r.D-c):Math.min(c,r.W-c);add(s1<38?'warn':'ok',`Od osi miski do najbliższej ściany bocznej: ${n1(s1)} cm (wygodnie od 38).`,wc.id);
    const off=wc.rot==='E'?Math.hypot(c-r.wy,Math.max(0,f.x-25)):999;add(off>30?'bad':off>8?'warn':'ok',off>30?'WC jest za daleko od obecnego odpływu. Rura 110 mm w bloku praktycznie nie daje się przesunąć w podłodze.':off>8?`WC przesunięte o ${n1(off)} cm. Da się zwykle zrobić kolanem w zabudowie stelaża, potwierdź z hydraulikiem.`:'WC zostaje na obecnym odpływie 110 mm.',wc.id);}
  for(const u of I.filter(i=>i.type==='umywalka')){const a=ahead(st,u,50),f=foot(u),ux=u.rot==='S'?f.x+u.w*u.bp/100:f.x+f.w/2,uy=u.rot==='S'?2:f.y+f.d/2,off=Math.abs(ux-r.bx)+uy-2,run=Math.abs(ux-r.sw)+uy+20;
    add(a<60?'bad':a<70?'warn':'ok',`Przed umywalką jest ${n1(a)} cm wolnego (minimum 60).`,u.id);
    add(run>300?'bad':off>80?'warn':'ok',off<4?'Umywalka zostaje na obecnym odpływie.':`Odpływ umywalki przesuwa się o ok. ${n1(off)} cm. Rura 40–50 mm w bruździe lub zabudowie, spadek 2 cm na metr.`,u.id);
    const th=u.z+u.h+4+(['okragla','owalna','prostokatna'].includes(u.basin)?12:0);add(th<80||th>98?'warn':'ok',`Krawędź umywalki na wysokości ${n1(th)} cm (typowo 84–92).`,u.id);}
  const s=I.find(i=>i.type==='prysznic');
  if(s){const e=entry(st,s),d=drain(st),dist=Math.hypot(d[0]-r.tx,d[1]-r.ty),k=dist/50;
    add(e<50?'bad':e<60?'warn':'ok',`Wejście do prysznica: ${n1(e)} cm (wygodnie od 60).`,s.id);add(Math.min(s.w,s.d)<80?'warn':'ok',`Prysznic ${n1(s.w)}×${n1(s.d)} cm.`,s.id);
    add(dist>150?'bad':dist>60?'warn':'ok',`Odpływ prysznica ${n1(dist)} cm od starego odpływu wanny: spadek rury ok. ${n1(k)} cm.`,s.id);
    add('warn',s.tray==='plaski'?`Prysznic bez progu wymaga ok. ${Math.round(8+k)}–${Math.round(12+k)} cm pod płytką na syfon i spadek. Jeśli wylewka jest cieńsza, prysznic będzie na podeście albo wybierz niski brodzik.`:'Niski brodzik z syfonem też potrzebuje miejsca pod spodem. Sprawdź grubość wylewki, bo może wyjść stopień.',s.id);}
  else if(I.some(i=>i.type==='wanna'))add('ok','Wanna zostaje na obecnym odpływie.');
  for(const it of I){
    if(it.cols)it.cols.forEach((c,ci)=>{const f=fit(it,c),nm=it.cols.length>1?`${it.name}, kolumna ${ci+1}`:it.name;if(f.rest<-.5)add('bad',`${nm}: moduły są o ${n1(-f.rest)} cm za wysokie.`,it.id);
      for(const m of c.mods){if(m.t==='pralka'||m.t==='suszarka'){if(it.w/it.cols.length-3.6<60.5)add('bad',`${nm}: ${m.t} 60 cm nie wejdzie, wnętrze ma ${n1(it.w/it.cols.length-3.6)} cm.`,it.id);if(it.d<64)add('warn',`${nm}: z wężami i wentylacją pralka potrzebuje ok. 65 cm głębokości, jest ${n1(it.d)}.`,it.id);}}
      if(c.mods.some(m=>m.t==='pralka'||m.t==='suszarka')){const a=ahead(st,it,50);if(a<60)add('warn',`${nm}: do otwarcia drzwi pralki jest ${n1(a)} cm (wygodnie od 60).`,it.id);
        const fo=foot(it);if(fo.x>r.sw+70)add('warn',`${nm}: pralka w nowym miejscu. Trzeba doprowadzić wodę, odpływ i osobny obwód prądu za ścianką prysznica.`,it.id);}});
    if(it.type==='mur'&&+it.nisze&&it.d<12)add('warn',`${it.name}: wnęki potrzebują co najmniej 12 cm grubości. Nie kuj ich w ścianie konstrukcyjnej.`,it.id);
    if(it.type==='grzejnik')add('warn','Grzejnik elektryczny: osobne zabezpieczenie i odległość od prysznica ustal z elektrykiem.',it.id);}
  const has=re=>I.some(i=>i.type==='pralka'&&(re==='suszarka'?/susz/i.test(i.name):!/^susz/i.test(i.name))||i.cols?.some(c=>c.mods.some(m=>m.t===re))),p=has('pralka'),s2=has('suszarka');
  add(p&&s2?'ok':'bad',p&&s2?'Pralka i suszarka zostają w łazience.':`Brakuje: ${[!p&&'pralki',!s2&&'suszarki'].filter(Boolean).join(' i ')}. Dodaj słupek albo wstaw moduł do szafki.`);
  const o={bad:0,warn:1,ok:2};return R.sort((a,b)=>o[a.l]-o[b.l]);
}
export function areas(st){const r=st.room,out=[];for(const k in SURF){if(k==='U')continue;let a;if(WALLS.includes(k))a=wallLen(k,r)*r.H-(k==='S'?r.dw*r.dh:0);else if(k==='T'){const s=st.items.find(i=>i.type==='prysznic');if(!s||s.tray!=='plaski')continue;a=s.w*s.d;}else{const s=st.items.find(i=>i.type==='prysznic');a=r.W*r.D-r.sw*r.sd-(s?s.w*s.d:0);}
    const s=st.surf[k],sp=WALLS.includes(k)&&s.split?s.split/r.H:0;const P=(f,q,nm)=>out.push({k,nm,f,m2:a*q/1e4});if(sp){P(s.lo,sp,SURF[k]+' (dół)');P(s.hi,1-sp,SURF[k]+' (góra)');}else P(s.lo,1,SURF[k]);}
  return out;}
