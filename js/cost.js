// Szacunek kosztu materiałów w zł brutto, bez robocizny. Każda pozycja ma ceny [oszczędnie, średnio, wyżej].
import {areas} from './check.js';
import {SURF} from './data.js';
import {FINS} from './tex.js';
export const TIER=['Oszczędnie','Średnio','Wyższa półka'];
// zł za m²
const TILE={gladkie:[50,100,180],zellige:[100,190,320],drewno:[70,130,250],marmur:[110,190,320],trawertyn:[87,140,265],lastryko:[80,150,280],beton:[70,130,245],ryfel:[90,170,320],mikro:[110,180,260],farba:[8,15,25]};
export const tileP=f=>{const p=TILE[f.fin]||TILE.gladkie;if(['mikro','farba'].includes(f.fin))return p;if(f.b<=6)return[120,220,400];if(f.b>=200)return[220,350,600];return p;};
const n=v=>(Math.round(v*10)/10).toString().replace('.',',');
const key=f=>[f.a,f.b,f.pat,f.fin,f.c].join('|');
const X=(p,k)=>p.map(v=>v*k);
export function estimate(st,now){
  const L=[],add=(g,id,name,p,o={})=>L.push({g,id,name,p,qty:1,...o}),I=st.items,own=st.own||{},pm=own.pm!==false;
  if(I.some(i=>i.type==='wanna'))return[];
  // powierzchnie, z rozpoznaniem tych, które zostają
  const G=new Map(),put=(f,m2,nm)=>{const k=key(f),e=G.get(k)||{f,m2:0,nm:new Set()};e.m2+=m2;e.nm.add(nm);G.set(k,e);};let kept=0;
  const r=st.room;
  for(const a of areas(st)){const old=now.surf[a.k];if(a.k!=='T'&&!st.surf[a.k].split&&!old.split&&key(a.f)===key(old.lo)){kept++;if(a.k==='E')put(a.f,a.m2*.25,'uzupełnienie po wannie');}else put(a.f,a.m2,SURF[a.k][0].toLowerCase()+SURF[a.k].slice(1));}
  const uf=st.surf.U.lo,ua=(r.W*r.D-r.sw*r.sd)/1e4;if(key(uf)!==key(now.surf.U.lo))put(uf,ua,'sufit');
  let wall=0;for(const m of I.filter(i=>i.type==='mur')){const face=(m.w*m.h+m.d*m.h)/1e4,f=m.own||st.surf[m.as].lo;if(!(m.plate&&key(f)===key(now.surf.C.lo))){put(f,face,'zabudowy');wall+=face;}}
  let tiled=0;[...G.values()].forEach(e=>{const paint=e.f.fin==='farba',mk=e.f.fin==='mikro',waste=e.f.pat==='jodelka'?1.15:paint||mk?1:1.1,q=Math.max(.5,Math.ceil(e.m2*waste*10)/10);if(!paint&&!mk)tiled+=e.m2;
    add('Płytki i ściany','t:'+key(e.f),paint?'Farba do łazienki':mk?'Mikrocement, zestaw':`Płytki ${n(e.f.a)}×${n(e.f.b)}, ${FINS[e.f.fin].toLowerCase()}`,tileP(e.f),{qty:q,unit:'m²',note:[...e.nm].join(', '),c:e.f.c});});
  const s=I.find(i=>i.type==='prysznic');
  if(tiled)add('Chemia i instalacje','k','Klej, fuga, grunt, silikon',[tiled*22+80,tiled*35+130,tiled*50+220],{note:`${n(tiled)} m² płytek`});
  if(s){const wet=(s.w+2*s.d)*Math.min(210,r.H)/1e4+(r.W*r.D-r.sw*r.sd)/1e4;add('Chemia i instalacje','h','Hydroizolacja z taśmami',[wet*40+60,wet*60+100,wet*80+160],{note:`prysznic i podłoga, ${n(wet)} m²`});}
  if(wall)add('Chemia i instalacje','g','Ścianki i zabudowy: profile, płyty',X([60,95,150],wall),{note:n(wall)+' m²'});
  add('Chemia i instalacje','w','Wylewka i wyrównanie pod prysznicem',[150,300,600]);
  const moved=I.some(i=>i.cols?.some(c=>c.mods.some(m=>m.t==='pralka'))&&i.x>r.W*.6);
  add('Chemia i instalacje','r','Rury, zawory, kable, puszki',moved?[600,1150,2100]:[400,800,1500],moved?{note:'z doprowadzeniem do pralki przy drzwiach'}:{});
  const gold=['mosiadz','miedz','nikiel'].includes(st.metal)?1.35:st.metal==='chrom'?1:1.12,fancy=i=>['ryflowany','lamele','rama','lustro','szklo'].includes(i.front)?1.2:1;
  for(const i of I){const k='i:'+i.id,T=i.type,A=(g,nm,p,o)=>add(g,k+(o?.x||''),nm,p,o);
    if(T==='prysznic'){if(i.glass!=='bez')A('Prysznic',i.glass==='drzwi'?'Drzwi prysznicowe':'Szyba walk-in',X(i.glass==='drzwi'?[1200,2000,4500]:[800,1200,3000],(i.gst==='czyste'?1:1.15)*(gold>1.2?1.1:1)));
      if(i.tray==='brodzik')A('Prysznic','Niski brodzik z syfonem',[450,800,1400],{x:'b'});else A('Prysznic','Odpływ liniowy',[400,700,1200],{x:'o'});}
    if(T==='natrysk')A('Prysznic',i.kind==='podtynkowa'?'Zestaw podtynkowy z deszczownicą':'Kolumna z deszczownicą i baterią',X(i.kind==='podtynkowa'?[700,1600,2800]:[400,900,1900],gold));
    if(T==='wc'&&!own.wc)A('Umywalka i WC','Stelaż, miska, deska, przycisk',X([850,1400,2600],gold>1.2?1.1:1));
    if(T==='umywalka'){const q=Math.pow(i.w/60,.75);A('Meble',`${i.name} ${n(i.w)} cm`,X([700,1800,3500],q*fancy(i)));
      const int=i.basin==='zintegrowana';A('Umywalka i WC',int?'Umywalka zlana z blatem':'Umywalka i blat',X(int?[300,700,1700]:[350,800,1900],Math.pow(i.w/60,.6)),{x:'u'});A('Umywalka i WC','Bateria umywalkowa z syfonem',X(i.tap==='sciana'?[400,800,1600]:[200,450,950],gold),{x:'t'});}
    if(T==='szafka'){if(i.front==='lustro'&&i.d<=22){A('Światło, lustro, grzejnik',`Szafka z lustrem ${n(i.w)}×${n(i.h)}`,X([350,900,2200],Math.pow(i.w*i.h/6000,.7)));continue;}const m2=i.w*i.h/1e4,q=m2*(i.d>50?1.25:i.d>30?1.1:1)*fancy(i);A('Meble',`${i.name} ${n(i.w)}×${n(i.h)}`,[Math.max(250,q*550),Math.max(500,q*1150),Math.max(900,q*1900)]);}
    if(!pm){const ap=(t,x)=>A('Pralka i suszarka',t==='pralka'?'Pralka':'Suszarka z pompą ciepła',t==='pralka'?[1300,2000,3500]:[2000,2800,4500],{x});if(T==='pralka')ap(/susz/i.test(i.name)?'suszarka':'pralka','p');i.cols?.forEach((c,a)=>c.mods.forEach((m,b)=>{if(m.t==='pralka'||m.t==='suszarka')ap(m.t,'p'+a+b);}));}
    if(T==='mur'&&+i.nisze)A('Prysznic',`Wnęki na kosmetyki z LED, ${i.nisze} szt.`,X([50,120,300],+i.nisze),{x:'n'});
    if(T==='szyba')A('Prysznic',i.name,[600,1100,2500]);
    if(T==='polka')i.d>=40?A('Meble',i.name,[150,400,1000]):A('Dodatki',i.name,[60,180,450]);
    const D={lustro:i.led?[200,450,1200]:[120,300,800],grzejnik:X([350,800,1800],gold),kinkiet:X([80,200,500],gold),wieszak:X([40,100,250],gold),kosz:[60,130,300],stolek:[60,150,350],roslina:[30,70,150],dywan:[40,100,250]}[T];if(D)A(T==='lustro'||T==='kinkiet'||T==='grzejnik'?'Światło, lustro, grzejnik':'Dodatki',i.name,D);}
  const lm=st.lamps||3;add('Światło, lustro, grzejnik','l',`Oprawy sufitowe IP44, ${lm} szt.`,X([33,80,165],lm));const led=I.filter(i=>i.led&&i.cols).reduce((s,i)=>s+i.w/100*(i.front==='lustro'?2:1),0);if(led)add('Światło, lustro, grzejnik','ld','Taśmy LED, profile, zasilacz',[60+led*35,110+led*70,220+led*130],{note:`ok. ${n(led)} m pod szafkami i przy lustrze`});
  return Object.assign(L,{kept});}
export const ORDER=['Płytki i ściany','Chemia i instalacje','Prysznic','Umywalka i WC','Meble','Pralka i suszarka','Światło, lustro, grzejnik','Dodatki'];
const r10=v=>Math.round(v/10)*10;
export const line=(l,t,o)=>{const u=o?.[l.id];return l.unit?Math.round((u??l.p[t])*l.qty):u??r10(l.p[t]);};
export function total(L,o){const s=t=>L.reduce((a,l)=>a+line(l,t,o),0);return[0,1,2].map(t=>Math.round(s(t)*1.1/100)*100);} // z rezerwą 10%
export const zl=v=>Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g,'\u00a0')+' zł';
export const SRC=[['Oferteo: materiały','https://www.oferteo.pl/artykuly/ile-kosztuje-remont-lazienki'],['Dekordia: trawertyn 60×120','https://dekordia.pl/produkty/plytki/plytki-trawertyn/plytki-60x120'],['Szklana Łazienka: szyby','https://szklanalazienka.pl/pl/c/Scianki-prysznicowe-Walk-in-na-Listwie-Sciennej/274'],['daart.pl: odpływy','https://daart.pl/montaz-scianki-prysznicowej-cena'],['Łączy Nas Drewno: meble na wymiar','https://laczynasdrewno.eu/meble-lazienkowe-na-wymiar-szczecin-2026/'],['Łazienki.eco: zestawy WC','https://lazienki.eco/pl/c/Zestawy-podtynkowe-WC/32'],['ceny-uslug.pl: lustra, mikrocement','https://ceny-uslug.pl/koszt-remontu-lazienki-5m2'],['moje-remonty.pl: grzejniki','https://moje-remonty.pl/ile-kosztuje-wykonczenie-lazienki-5m2']];
