// Pomieszczenie z rzutu, katalog elementów i gotowe projekty. Wszystko w cm.
export const ROOM0={W:263.5,D:187,H:250,sw:44,sd:100,dx:84,dw:90,dh:205,
  rx:22,ry:50,  // pion w szachcie (przyjęty w środku szachtu)
  wy:143.5,     // odpływ WC w ścianie za miską
  bx:140,       // odpływ umywalki
  tx:219,ty:22};// odpływ wanny
export const ROOMF=[
  ['W','Długość łazienki',1,'od ściany za WC do ściany prysznica'],['D','Szerokość łazienki',1,'od ściany z umywalką do ściany z drzwiami'],['H','Wysokość',0,'przyjęta, na rzucie jej nie ma'],
  ['sw','Szacht: szerokość',1,'wzdłuż ściany z umywalką'],['sd','Szacht: głębokość',1,'od ściany z umywalką'],
  ['dx','Drzwi: od ściany za WC',1,'do początku otworu'],['dw','Drzwi: szerokość otworu',1,'skrzydło 80, otwiera się na korytarz'],['dh','Drzwi: wysokość otworu',0,'przyjęta'],
  ['bx','Odpływ umywalki: od ściany za WC',0,'przyjęty ze zdjęcia'],['wy','Odpływ WC: od ściany z umywalką',0,'przyjęty na środku wnęki'],
  ['tx','Odpływ wanny: od ściany za WC',0,'przyjęty ze zdjęcia'],['ty','Odpływ wanny: od ściany z umywalką',0,'przyjęty ze zdjęcia']];
export const SURF={N:'Ściana z umywalką',E:'Ściana prysznica',S:'Ściana z drzwiami',C:'Ściana za WC',P:'Szacht: bok przy pralce',Q:'Szacht: bok przy WC',F:'Podłoga',T:'Podłoga prysznica',U:'Sufit'};
export const WALLS=['N','E','S','C','P','Q'];
export const METAL={chrom:['Chrom','#dfe3e6',.12],nikiel:['Nikiel szczotkowany','#b9b2a6',.32],czarny:['Czarny mat','#1b1b1b',.55],mosiadz:['Mosiądz','#c39a52',.25],miedz:['Miedź','#b87351',.28],grafit:['Grafit','#55585b',.35]};
export const ROT={S:'plecami do ściany z umywalką',N:'plecami do ściany z drzwiami',E:'plecami do ściany za WC',W:'plecami do ściany prysznica'};
export const FRONT={gladki:'Gładki',ryflowany:'Ryflowany',lamele:'Lamele',rama:'Z ramką',szklo:'Szkło',lustro:'Lustro',bez:'Bez frontów'};
export const MATS={lakier:'Lakier',mat:'Mat',drewno:'Drewno'};
export const HANDLE={bez:'Bez uchwytów',uchwyt:'Listwa',galka:'Gałka'};
// moduły wnętrza: nazwa, domyślna wysokość, minimalna wysokość
export const MODS={reczniki:['Ręczniki',60,20],kosmetyki:['Kosmetyki',45,15],chemia:['Chemia i detergenty',40,30],papier:['Papier toaletowy',28,14],kosz:['Kosz na pranie',50,35],szuflada:['Szuflada',25,12],pralka:['Pralka',87,85],suszarka:['Suszarka',87,85],odkurzacz:['Odkurzacz i mop',130,110],szlafroki:['Drążek na szlafroki',110,70],wneka:['Otwarta wnęka z LED',35,20],puste:['Puste',30,5]};
export const fin=(a,b,ori,pat,f,c,g,c2)=>({a,b,ori,pat,fin:f,c,g:g||'#cfcbc3',c2:c2||'#ffffff'});
const paint=c=>fin(60,60,'h','prosto','farba',c,c);
export const READY=[
  ['Biała 30×60',fin(30,60,'h','prosto','gladkie','#eeeeec','#c4c4c0')],['Trawertyn 60×120',fin(60,120,'v','prosto','trawertyn','#dccbb2','#cdbda5')],
  ['Zellige terakota',fin(10,10,'h','prosto','zellige','#b5613f','#c9a48e')],['Szałwia 7,5×30',fin(7.5,30,'v','prosto','zellige','#8fa08a','#b3bfae')],
  ['Aqua 10×10',fin(10,10,'h','prosto','zellige','#7cc4c0','#d5ebe8')],['Burgund 7,5×30',fin(7.5,30,'v','prosto','zellige','#5d1f2b','#7d4a52')],
  ['Czekolada 10×10',fin(10,10,'h','prosto','zellige','#5a3a29','#6f5241')],['Marmur 60×120',fin(60,120,'v','prosto','marmur','#efebe4','#dcd6cc')],
  ['Butelkowa jodełka',fin(7.5,30,'h','jodelka','zellige','#1f4637','#3f6456')],['Drewno 20×120',fin(20,120,'v','c3','drewno','#80644a','#4a3a2c')],
  ['Szachownica 20×20',fin(20,20,'h','szach','gladkie','#f0eadb','#d8d2c4','#2f5a48')],['Lastryko 60×60',fin(60,60,'h','prosto','lastryko','#e6e0d6','#cfc9bf')],
  ['Ryflowana 30×60',fin(30,60,'v','prosto','ryfel','#d9ccb8','#cbbda8')],['Heksagon 10',fin(10,10,'h','hex','gladkie','#e9e6df','#a7a39a')],
  ['Mikrocement',fin(60,60,'h','prosto','mikro','#b9afa2','#b9afa2')],['Farba biała',paint('#f3f0ea')]];
// Katalog: nazwa, wartości domyślne
export const CAT={
  umywalka:['Szafka z umywalką',{w:80,d:46,h:50,z:32,front:'gladki',mat:'drewno',c:'#b48a5e',top:'#f2efe9',handle:'bez',basin:'okragla',bw:40,bp:50,tap:'blat',cols:[{mods:[{t:'szuflada',h:0},{t:'szuflada',h:0}]}]}],
  szafka:['Szafka',{w:60,d:40,h:200,z:0,front:'gladki',mat:'drewno',c:'#b48a5e',top:'#b48a5e',handle:'bez',cols:[{mods:[{t:'reczniki',h:0},{t:'chemia',h:50}]}]}],
  szlustro:['Szafka z lustrem',{type:'szafka',w:60,d:16,h:100,z:118,front:'lustro',mat:'lakier',c:'#f3f2ef',top:'#f3f2ef',handle:'bez',led:true,cols:[{mods:[{t:'kosmetyki',h:0}]}]}],
  slupek:['Słupek z pralką i suszarką',{type:'szafka',w:66,d:68,h:250,z:0,front:'gladki',mat:'lakier',c:'#ece8e0',top:'#ece8e0',handle:'bez',cols:[{mods:[{t:'pralka',h:87},{t:'suszarka',h:87},{t:'chemia',h:0}]}]}],
  prysznic:['Prysznic',{w:113,d:90,h:200,z:0,glass:'stala',gl:50,gs:'L',gst:'czyste',tray:'plaski',dr:'L'}],
  natrysk:['Deszczownica',{w:30,d:45,h:125,z:100,kind:'natynkowa'}],
  szyba:['Szyba / parawan',{w:80,d:1,h:200,z:0,gst:'czyste'}],
  wanna:['Wanna',{w:170,d:75,h:56,z:0}],
  wc:['WC podwieszane',{w:37,d:53,h:42,z:0,c:'#f6f5f2'}],
  mur:['Ścianka / zabudowa',{w:90,d:8,h:250,z:0,nisze:0,as:'E',own:null}],
  suszarka:['Suszarka',{type:'pralka',w:60,d:60,h:85,z:0,c:'#f4f4f2'}],
  pralka:['Pralka',{w:60,d:60,h:85,z:0,c:'#f4f4f2'}],
  lustro:['Lustro',{w:80,d:3,h:80,z:110,shape:'prostokat',led:true,frame:false}],
  polka:['Półka / blat',{w:60,d:20,h:4,z:120,mat:'drewno',c:'#b48a5e',decor:true}],
  grzejnik:['Grzejnik drabinkowy (elektr.)',{w:50,d:10,h:120,z:70}],
  kinkiet:['Kinkiet',{w:12,d:14,h:22,z:165,kind:'kula'}],
  wieszak:['Wieszak z ręcznikiem',{w:45,d:9,h:70,z:85,c:'#d8cbb8'}],
  kosz:['Kosz na pranie',{w:36,d:36,h:50,z:0,c:'#c7ad86'}],
  stolek:['Stołek',{w:34,d:34,h:45,z:0,c:'#b48a5e'}],
  roslina:['Roślina',{w:34,d:34,h:70,z:0,c:'#e2dbcf'}],
  dywan:['Dywanik',{w:80,d:50,h:1.5,z:0,c:'#e4dccd'}]
};
let uid=1;export const setUid=n=>uid=Math.max(uid,n);
export const mk=(t,x,y,rot,o={})=>{const d=structuredClone(CAT[t]);return{id:uid++,type:d[1].type||t,name:o.name||d[0],x,y,rot,...d[1],...o};};
const m=(...a)=>({mods:a.map(([t,h])=>({t,h}))});
const wall=(lo,split=0,hi=null)=>({split,lo,hi:hi||paint('#f3f0ea')});
const all=(f,o={})=>{const s={};for(const k in SURF)s[k]=wall(structuredClone(f));return Object.assign(s,o);};

// wspólne części układów
const wcZone=(r,o={})=>[mk('mur',0,r.sd,'E',{name:'Zabudowa stelaża WC',w:r.D-r.sd,d:20,h:115,as:'C',plate:true,...o.mur}),mk('wc',20,r.wy-18.5,'E',o.wc)];
const wcCab=(r,o)=>mk('szafka',0,r.sd,'E',{name:'Szafka nad WC',w:r.D-r.sd,d:20,h:90,z:150,cols:[m(['papier',30],['kosmetyki',0]),m(['reczniki',0])],...o});
// układ A: słupek z pralką przy drzwiach, prysznic nad starym odpływem, szeroka umywalka
const towerA=(r,o)=>[...wcZone(r,o),
  mk('prysznic',r.W-90,0,'W',{w:r.D-78,gl:48,...o.pr}),
  mk('natrysk',r.W-45,(r.D-78)/2-15,'W',o.nat),
  mk('mur',r.W-90,r.D-78,'N',{name:'Ścianka prysznic–słupek',nisze:3,w:90,d:12,as:'E',h:r.H,...o.sc}),
  mk('slupek',r.W-68,r.D-66,'W',{h:r.H,...o.sl}),
  mk('umywalka',r.sw+3,0,'S',{w:120,d:48,...o.um}),
  mk('lustro',r.sw+13,0,'S',{w:100,h:80,z:112,...o.lu}),
  wcCab(r,o.sz)];
// układ B: prysznic na całej ścianie, pralka z suszarką w zabudowie obok umywalki
const walkinB=(r,o)=>[...wcZone(r,o),
  mk('prysznic',r.W-90,0,'W',{w:r.D-15,gl:95,...o.pr}),
  mk('natrysk',r.W-45,62,'W',o.nat),
  mk('mur',r.W-90,r.D-15,'N',{name:'Przedścianka z wnękami',w:90,d:15,h:r.H,nisze:3,as:'S',...o.ni}),
  mk('slupek',r.sw,0,'S',{h:r.H,...o.sl}),
  mk('umywalka',r.sw+67,0,'S',{w:60,d:46,cols:[m(['szuflada',0],['szuflada',0])],...o.um}),
  mk('lustro',r.sw+69,0,'S',{w:56,h:90,z:105,...o.lu}),
  wcCab(r,o.sz)];
// układ C: pralka pod blatem z zabudową nad nią, suszarka w słupku przy drzwiach
const counterC=(r,o)=>[...wcZone(r,o),
  mk('prysznic',r.W-90,0,'W',{w:r.D-78,gl:48,...o.pr}),
  mk('natrysk',r.W-45,(r.D-78)/2-15,'W',o.nat),
  mk('mur',r.W-90,r.D-78,'N',{name:'Ścianka prysznic–słupek',nisze:3,w:90,d:12,h:r.H,as:'E',...o.sc}),
  mk('slupek',r.W-68,r.D-66,'W',{name:'Słupek z suszarką',h:r.H,cols:[m(['kosz',52],['suszarka',87],['reczniki',0])],...o.sl}),
  mk('pralka',r.sw+2,0,'S',{name:'Pralka pod blatem'}),
  mk('umywalka',r.sw+64,0,'S',{w:62,d:50,h:70,z:16,basin:'podblatowa',bw:40,...o.um}),
  mk('polka',r.sw,0,'S',{name:'Blat nad pralką',w:64,d:62,h:4,z:86,decor:false,...o.bl}),
  mk('szafka',r.sw,0,'S',{name:'Zabudowa nad pralką',w:64,d:35,h:r.H-140,z:140,cols:[m(['chemia',38],['kosmetyki',0])],...o.nad}),
  mk('lustro',r.sw+66,0,'S',{w:58,h:85,z:112,...o.lu}),
  wcCab(r,o.sz)];
// układ D: dwa słupki, pralka z suszarką przy szachcie i drugi słupek obok prysznica
const duoD=(r,o)=>[...wcZone(r,o),
  mk('prysznic',r.W-90,0,'W',{w:r.D-78,gl:48,...o.pr}),
  mk('natrysk',r.W-45,(r.D-78)/2-15,'W',o.nat),
  mk('mur',r.W-90,r.D-78,'N',{name:'Ścianka prysznic–słupek',nisze:3,w:90,d:12,h:r.H,as:'E',...o.sc}),
  mk('slupek',r.sw,0,'S',{d:65,h:r.H,...o.sl}),
  mk('szafka',r.W-60,r.D-66,'W',{name:'Słupek obok prysznica',w:66,d:60,h:r.H,cols:[m(['kosz',52],['reczniki',0],['kosmetyki',60])],...o.sl,...o.s2}),
  mk('umywalka',r.sw+67,0,'S',{w:60,d:46,h:62,z:20,cols:[m(['szuflada',0],['szuflada',0])],...o.um}),
  mk('lustro',r.sw+69,0,'S',{w:56,h:90,z:105,...o.lu}),
  wcCab(r,{d:24,z:140,h:r.H-140,led:true,...o.sz})];
// układ E: pralka z suszarką na ścianie prysznica przy drzwiach, wąski słupek między umywalką a prysznicem
const narrowE=(r,o)=>[...wcZone(r,o),
  mk('prysznic',r.W-90,0,'W',{w:r.D-78,gl:48,...o.pr}),
  mk('natrysk',r.W-45,(r.D-78)/2-15,'W',o.nat),
  mk('mur',r.W-90,r.D-78,'N',{name:'Ścianka prysznic–pralka',nisze:3,w:90,d:12,h:r.H,as:'E',...o.sc}),
  mk('slupek',r.W-68,r.D-66,'W',{h:r.H,...o.sl}),
  mk('szafka',r.W-90-2-36,0,'S',{name:'Wąski słupek przy umywalce',w:36,d:40,h:r.H,cols:[m(['chemia',45],['reczniki',0],['kosmetyki',70])],...o.sl,...o.s2}),
  mk('umywalka',r.sw+2,0,'S',{w:r.W-90-2-36-r.sw-3,d:48,h:62,z:20,cols:[m(['szuflada',0],['szuflada',0]),m(['szuflada',0],['szuflada',0])],...o.um}),
  mk('lustro',r.sw+4,0,'S',{w:82,h:90,z:105,...o.lu}),
  wcCab(r,{d:24,z:140,h:r.H-140,led:true,...o.sz})];
export const LAYOUT={D:'Dwa słupki: pralka przy szachcie',E:'Dwa słupki: pralka na ścianie prysznica',A:'Jeden słupek przy drzwiach',B:'Zabudowa przy umywalce',C:'Pralka pod blatem'};
const RAW={A:towerA,B:walkinB,C:counterC,D:duoD,E:narrowE};let force=null;
const pick=(o,...k)=>Object.fromEntries(k.filter(q=>o&&o[q]!==undefined).map(q=>[q,o[q]]));
// styl projektu przeniesiony do innego układu: bez wymiarów i pozycji z pierwowzoru
const slim=(o,to)=>{const um=pick(o.um,'front','mat','c','top','handle','basin','tap'),big=to==='A',sl=pick(o.sl,'front','mat','c','top','handle'),lu=pick(o.lu,'shape','led','frame');
  um.bw=big?46:38;if(to==='C'&&['okragla','owalna','prostokatna'].includes(um.basin||'okragla'))um.basin='podblatowa';if(um.basin==='zintegrowana')um.bw=big?60:46;
  if(big)um.cols=[m(['szuflada',0],['szuflada',0]),m(['szuflada',0],['szuflada',0])];if(lu.shape==='okragle')Object.assign(lu,big||to==='E'?{w:80,h:80}:{w:56,h:56,z:125});delete lu.x;
  return{...pick(o,'mur','wc','sz','nat','sc'),um,sl,s2:{},nad:sl,lu,pr:pick(o.pr,'gst','tray','glass'),ni:pick(o.ni,'own'),bl:{mat:um.mat==='drewno'&&um.top===um.c?'drewno':'lakier',c:um.top||'#f2efe9'}};};
const lay=k=>(r,o)=>force&&force!==k?RAW[force](r,slim(o,force)):RAW[k](r,o);
const tower=lay('A'),walkin=lay('B'),counter=lay('C'),duo=lay('D'),narrow=lay('E');
const H='https://www.hansgrohe.pl/lazienka/inspiracja/lazienki-marzen/trendy-plytek-do-lazienki',P5='https://planner5d.com/blog/bathroom-design-trends/';
export const PROJ=[
 {id:'teraz',name:'Stan obecny',tag:'Punkt odniesienia',desc:'Wanna, wieża pralka + suszarka, umywalka 60. Bez kaloryfera, tak jak na zdjęciach.',pal:['#eeeeec','#80644a','#f4f4f2'],metal:'chrom',
  surf:r=>{const w=fin(30,60,'h','prosto','gladkie','#eeeeec','#c4c4c0'),d=fin(20,120,'v','c3','drewno','#80644a','#4a3a2c');return all(w,{E:wall(d),C:wall(d),F:wall(fin(60,60,'h','prosto','gladkie','#e8e7e3','#bdbbb5')),T:wall(d),U:wall(paint('#f6f5f2'))});},
  items:r=>[...wcZone(r,{}),wcCab(r,{h:85,z:135,mat:'mat',c:'#eceae5',d:22}),
   mk('wanna',r.W-75,0,'W'),mk('mur',r.W-88,0,'W',{name:'Zabudowa wanny',w:r.D,d:13,h:56,as:'E'}),mk('mur',r.W-75,170,'N',{name:'Półka przy wannie',w:75,d:r.D-170,h:56,as:'E'}),
   mk('mur',r.W-75,r.D-14,'N',{name:'Słupek z wnękami',w:75,d:14,h:r.H-56,z:56,nisze:3,as:'S'}),mk('szyba',r.W-84,0,'W',{name:'Parawan nawannowy',w:75,h:140,z:57}),
   mk('natrysk',r.W-45,70,'W',{z:70,h:120}),mk('pralka',r.sw+2,0,'S'),mk('pralka',r.sw+2,0,'S',{name:'Suszarka',z:87}),
   mk('umywalka',r.sw+65,0,'S',{w:60,d:46,mat:'lakier',c:'#f3f2ef',handle:'uchwyt',basin:'zintegrowana',bw:48}),mk('lustro',r.sw+66,0,'S',{w:58,h:80,z:105,led:false}),mk('kinkiet',r.sw+70,0,'S',{kind:'listwa',w:50,h:4,d:12,z:192})]},
 {id:'duo1',lay:'D',name:'Dwa słupki: jasny dąb',tag:'Najwięcej schowków',desc:'Pralka i suszarka w słupku przy szachcie, drugi słupek obok prysznica. W ściance prysznica są trzy podświetlone półki. Kremowe ściany i jasny dąb.',src:['Planner 5D',P5],pal:['#ece2d2','#cfae84','#dccbb2','#1b1b1b'],metal:'czarny',
  surf:r=>all(fin(60,120,'v','prosto','gladkie','#ece2d2','#dbcfbd'),{E:wall(fin(7.5,30,'v','prosto','zellige','#dccbb2','#c9b89f')),F:wall(fin(60,60,'h','prosto','beton','#cbbfae','#b8ac9b')),T:wall(fin(5,5,'h','prosto','beton','#cbbfae','#b8ac9b')),U:wall(paint('#f8f4ec'))}),
  items:r=>[...duo(r,{sl:{c:'#cfae84'},um:{front:'ryflowany',c:'#cfae84',top:'#f2ebdf',bw:38},lu:{shape:'kapsula'},sz:{mat:'mat',c:'#ece2d2'}}),mk('grzejnik',24,r.D-10,'N',{w:45,z:90,h:110})]},
 {id:'duo4',lay:'E',name:'Dwa słupki: orzech i kamień',tag:'Słupek 36 cm przy umywalce',desc:'Pralka i suszarka w zabudowie na ścianie prysznica, a wąski słupek 36 cm stoi między umywalką a prysznicem. Umywalka ma prawie 90 cm.',src:['Planner 5D',P5],pal:['#d9cfc0','#6b4a34','#ece6dc','#b9b2a6'],metal:'nikiel',
  surf:r=>all(fin(60,120,'v','prosto','gladkie','#e4dacb','#d2c7b6'),{E:wall(fin(60,120,'v','prosto','marmur','#d9cfc0','#c8bdac')),N:wall(fin(60,120,'v','prosto','marmur','#d9cfc0','#c8bdac')),F:wall(fin(60,60,'h','prosto','beton','#bfb4a5','#ada293')),T:wall(fin(5,5,'h','prosto','beton','#bfb4a5','#ada293')),U:wall(paint('#f6f2ea'))}),
  items:r=>[...narrow(r,{sl:{mat:'mat',c:'#e4dacb'},s2:{front:'ryflowany',mat:'drewno',c:'#6b4a34'},um:{front:'ryflowany',c:'#6b4a34',top:'#ece6dc',basin:'zintegrowana',bw:56},lu:{},sz:{c:'#6b4a34'}}),mk('grzejnik',25,r.D-10,'N',{w:45,z:90,h:45})]},
 {id:'duo2',lay:'D',name:'Dwa słupki: dymny błękit',tag:'Przygaszony niebieski',desc:'Błękitne kafelki w prysznicu i dwa słupki w tym samym kolorze. Mosiądz i lastryko ocieplają całość.',src:['Weranda','https://www.weranda.pl/urzadzamy/lazienka/modne-plytki-lazienkowe-2027'],pal:['#7f9bab','#e9e4da','#c39a52','#e6e0d6'],metal:'mosiadz',
  surf:r=>all(fin(10,10,'h','prosto','zellige','#efe9de','#ddd5c6'),{E:wall(fin(7.5,30,'h','jodelka','zellige','#7f9bab','#b4c4cc')),F:wall(fin(60,60,'h','prosto','lastryko','#e6e0d6','#cfc9bf')),T:wall(fin(5,5,'h','hex','gladkie','#efe9de','#cfc6b6')),U:wall(paint('#f8f5ee'))}),
  items:r=>[...duo(r,{sl:{front:'rama',mat:'mat',c:'#8aa3b1',handle:'uchwyt'},um:{front:'rama',mat:'mat',c:'#8aa3b1',handle:'uchwyt',top:'#f4efe6',basin:'zintegrowana',bw:46},lu:{shape:'luk',frame:true,led:false,w:54},sz:{front:'rama',mat:'mat',c:'#efe9de',handle:'uchwyt'}}),mk('kinkiet',r.sw+72,0,'S',{kind:'listwa',w:46,h:4,d:12,z:203}),mk('wieszak',24,r.D-9,'N',{c:'#8aa3b1'})]},
 {id:'duo3',lay:'D',name:'Dwa słupki: Twoje płytki',tag:'Bez skuwania ścian',desc:'Zostają białe płytki i ściana z „drewna”. Dochodzą dwa białe słupki, prysznic w miejscu wanny i czarna armatura.',src:['Murator','https://muratordom.pl/remont-domu/odnawianie-wnetrz/aranzacja-malej-lazienki-w-bloku-wymiana-wanny-na-prysznic-wszystko-co-musisz-wiedziec-o-kosztach-montazu-i-problemach-aa-qkR6-dP8b-CtBy.html'],pal:['#eeeeec','#80644a','#f3f2ef','#1b1b1b'],metal:'czarny',
  surf:r=>{const w=fin(30,60,'h','prosto','gladkie','#eeeeec','#c4c4c0'),d=fin(20,120,'v','c3','drewno','#80644a','#4a3a2c');return all(w,{E:wall(d),C:wall(d),F:wall(fin(60,60,'h','prosto','gladkie','#e8e7e3','#bdbbb5')),T:wall(fin(60,60,'h','prosto','beton','#8d8a84','#7a7771')),U:wall(paint('#f6f5f2'))});},
  items:r=>[...duo(r,{pr:{tray:'brodzik'},sl:{mat:'mat',c:'#f0eeea',handle:'uchwyt'},um:{mat:'lakier',c:'#f3f2ef',handle:'uchwyt',basin:'zintegrowana',bw:46},lu:{h:80,z:110},sz:{mat:'mat',c:'#f0eeea',handle:'uchwyt'}}),mk('grzejnik',24,r.D-10,'N',{w:45,z:90,h:110})]},
 {id:'trawertyn',lay:'A',name:'Trawertyn i dąb',tag:'Ciepły minimalizm',desc:'Duże płyty trawertynu, ryflowany dąb i szczotkowany nikiel. Pralka z suszarką znika w słupku, a zyskujesz umywalkę 120 cm.',src:['refreshbathrooms.nl','https://refreshbathrooms.nl/en/blog/badkamertrends-2027/'],pal:['#dccbb2','#b98f62','#f1ebe0','#b9b2a6'],metal:'nikiel',
  surf:r=>all(fin(60,120,'v','prosto','trawertyn','#dccbb2','#cdbda5'),{P:wall(fin(60,60,'h','prosto','mikro','#e6dccb')),S:wall(fin(60,60,'h','prosto','mikro','#e6dccb')),Q:wall(fin(60,60,'h','prosto','mikro','#e6dccb')),F:wall(fin(60,60,'h','prosto','trawertyn','#cfbda2','#bdab92')),T:wall(fin(5,5,'h','prosto','trawertyn','#cfbda2','#bdab92')),U:wall(paint('#f6f1e8'))}),
  items:r=>[...tower(r,{um:{front:'ryflowany',c:'#b98f62',top:'#eee5d6',bw:42,cols:[m(['szuflada',0],['szuflada',0]),m(['szuflada',0],['szuflada',0])]},lu:{shape:'kapsula'},sl:{mat:'mat',c:'#e6dccb'},sz:{mat:'mat',c:'#e6dccb'}}),mk('grzejnik',24,r.D-10,'N',{w:45,z:90,h:110}),mk('roslina',r.sw+88,8,'S',{w:16,d:16,h:28,z:86})]},
 {id:'terakota',lay:'B',name:'Terakotowe SPA',tag:'Kolory ziemi',desc:'Ręcznie robione kafelki w kolorze gliny na całej ścianie prysznica, reszta w kości słoniowej. Pralka z suszarką w zabudowie obok umywalki, prysznic na prawie całą ścianę.',src:['Penny Modern','https://pennymodern.com/2027-bathroom-trends/'],pal:['#b5613f','#efe4d2','#c79f6d','#c39a52'],metal:'mosiadz',
  surf:r=>all(fin(10,10,'h','prosto','zellige','#efe4d2','#ddcfb9'),{E:wall(fin(10,10,'h','prosto','zellige','#b5613f','#c9a48e')),F:wall(fin(60,60,'h','prosto','trawertyn','#d8c3a5','#c3ae90')),T:wall(fin(10,10,'h','prosto','zellige','#a9583a','#c9a48e')),U:wall(paint('#f7efe2'))}),
  items:r=>[...walkin(r,{ni:{own:fin(10,10,'h','prosto','zellige','#b5613f','#c9a48e')},um:{front:'lamele',c:'#c79f6d',top:'#efe4d2',bw:38},lu:{shape:'luk',h:95},sl:{mat:'mat',c:'#efe4d2'},sz:{mat:'drewno',c:'#c79f6d'}}),mk('stolek',r.W-40,125,'S'),mk('grzejnik',24,r.D-10,'N',{w:45,z:90,h:110})]},
 {id:'szalwia',lay:'A',name:'Szałwia bez granic',tag:'Colour drenching',desc:'Jeden kolor na ścianach, suficie i meblach, dzięki czemu mała łazienka traci wyraźne krawędzie. Pralka i suszarka w słupku w tym samym kolorze.',src:['Duravit','https://www.duravit.com/en-en/planning-inspiration/magazine/style-trends/bathroom-trends-for-2027/'],pal:['#8fa08a','#a9b7a2','#e6e0d6','#c39a52'],metal:'mosiadz',
  surf:r=>all(fin(7.5,30,'v','prosto','zellige','#8fa08a','#a7b5a1'),{F:wall(fin(60,60,'h','prosto','lastryko','#e6e0d6','#cfc9bf')),T:wall(fin(10,10,'h','prosto','zellige','#8fa08a','#a7b5a1')),U:wall(paint('#a9b7a2')),S:wall(paint('#97a791'))}),
  items:r=>[...tower(r,{um:{front:'rama',mat:'mat',c:'#7f917a',top:'#ece7dd',handle:'galka',basin:'zintegrowana',bw:60,cols:[m(['szuflada',0],['szuflada',0]),m(['szuflada',0],['szuflada',0])]},lu:{shape:'luk',w:70,x:r.sw+28,h:100,z:108,led:false,frame:true},sl:{front:'rama',mat:'mat',c:'#8c9d87',handle:'galka'},sz:{front:'rama',mat:'mat',c:'#8c9d87',handle:'galka'}}),mk('kinkiet',r.sw+7,0,'S'),mk('kinkiet',r.sw+107,0,'S'),mk('wieszak',20,r.D-9,'N',{c:'#ece7dd'})]},
 {id:'aqua',lay:'C',name:'Aqua Splash',tag:'Kolor roku Pantone 2027',desc:'Wodny turkus na dwóch ścianach mokrych, reszta biała i jasna brzoza. Pralka stoi pod blatem, nad nią jest zabudowa na chemię, a suszarka siedzi w słupku przy drzwiach.',src:['in360.pl','https://in360.pl/porady/kolor-roku-2027-aqua-splash-w-lazience/'],pal:['#7cc4c0','#f5f5f1','#dcc29b','#dfe3e6'],metal:'chrom',
  surf:r=>all(fin(10,10,'h','prosto','gladkie','#f5f5f1','#d9dad4'),{E:wall(fin(10,10,'h','prosto','zellige','#7cc4c0','#d5ebe8')),N:wall(fin(10,10,'h','prosto','zellige','#7cc4c0','#d5ebe8')),F:wall(fin(60,60,'h','prosto','trawertyn','#e7dece','#d3c9b7')),T:wall(fin(5,5,'h','prosto','gladkie','#f5f5f1','#cfd6d2')),U:wall(paint('#fbfbf8'))}),
  items:r=>[...counter(r,{um:{c:'#dcc29b',top:'#f7f5f0',basin:'podblatowa',bw:42,cols:[m(['szuflada',0],['szuflada',0])]},bl:{mat:'lakier',c:'#f7f5f0'},lu:{shape:'kapsula'},nad:{c:'#dcc29b'},sl:{c:'#dcc29b'},sz:{c:'#dcc29b'}}),mk('grzejnik',24,r.D-10,'N',{w:45,z:90,h:110})]},
 {id:'burgund',lay:'A',name:'Burgund i marmur',tag:'Głębokie czerwienie',desc:'Lamperia z cegiełek w kolorze wina do 120 cm, nad nią ciepły tynk. W prysznicu jasny marmur, pralka i suszarka w słupku.',src:['Weranda','https://www.weranda.pl/urzadzamy/lazienka/modne-plytki-lazienkowe-2027'],pal:['#5d1f2b','#efebe4','#ead9c8','#c39a52'],metal:'mosiadz',
  surf:r=>{const b=fin(7.5,30,'v','prosto','zellige','#5d1f2b','#7d4a52'),p=paint('#ead9c8'),l=()=>wall(structuredClone(b),120,structuredClone(p));return{N:l(),S:l(),C:l(),P:l(),Q:l(),E:wall(fin(60,120,'v','prosto','marmur','#efebe4','#dcd6cc')),F:wall(fin(20,20,'h','szach','marmur','#efebe4','#cfc6ba','#6b2a36')),T:wall(fin(5,5,'h','hex','marmur','#efebe4','#cfc6ba')),U:wall(paint('#f4e9dd'))};},
  items:r=>[...tower(r,{um:{front:'rama',mat:'lakier',c:'#5d1f2b',top:'#efebe4',handle:'uchwyt',basin:'zintegrowana',bw:60,cols:[m(['szuflada',0],['szuflada',0]),m(['szuflada',0],['szuflada',0])]},lu:{shape:'okragle',w:85,h:85,x:r.sw+20,z:125,frame:true},sl:{front:'rama',mat:'mat',c:'#ead9c8',handle:'uchwyt'},sz:{front:'rama',mat:'mat',c:'#ead9c8',handle:'uchwyt'},mur:{h:120}}),mk('kinkiet',r.sw+4,0,'S'),mk('kinkiet',r.sw+110,0,'S')]},
 {id:'czekolada',lay:'B',name:'Czekoladowy kokon',tag:'Tile drenching',desc:'Ta sama brązowa płytka na ścianach i podłodze. Zaciera granice pomieszczenia, a pralka z suszarką znikają za kremowymi frontami.',src:['Planner 5D',P5],pal:['#5a3a29','#7a553e','#eadfce','#b87351'],metal:'miedz',
  surf:r=>all(fin(10,10,'h','prosto','zellige','#6a4632','#7f5c47'),{F:wall(fin(10,10,'h','prosto','zellige','#5a3a29','#7f5c47')),T:wall(fin(10,10,'h','prosto','zellige','#5a3a29','#7f5c47')),U:wall(paint('#e4d6c3'))}),
  items:r=>[...walkin(r,{pr:{gst:'dymione'},um:{c:'#8a5f42',front:'ryflowany',top:'#eadfce',bw:38},lu:{shape:'okragle',w:58,h:58,x:r.sw+68,z:122},sl:{mat:'mat',c:'#cbb69c'},sz:{c:'#8a5f42'}}),mk('polka',20,r.D-14,'N',{w:55,d:14,z:130,c:'#8a5f42'})]},
 {id:'retro',lay:'C',name:'Retro szachownica',tag:'Małe kwadraty',desc:'Kafelki 10×10, zielono-kremowa szachownica na podłodze i kolorowa miska WC. Pralka pod blatem, suszarka na wygodnej wysokości w słupku.',src:['Dobrze Mieszkaj','https://www.dobrzemieszkaj.pl/lazienka/ceramika_i_armatura/115/male_kwadraty_jodelka_i_mocne_kolory_takie_beda_lazienki_2027,321886.html'],pal:['#2f5a48','#f0eadb','#e3b85c','#dfe3e6'],metal:'chrom',
  surf:r=>{const g=fin(10,10,'h','prosto','gladkie','#f0eadb','#cfc8b6'),l=()=>wall(structuredClone(g),150,paint('#e9c777'));return{N:l(),S:l(),C:l(),P:l(),Q:l(),E:wall(fin(10,10,'h','prosto','zellige','#2f5a48','#cfd8cf')),F:wall(fin(20,20,'h','szach','gladkie','#f0eadb','#cfc8b6','#2f5a48')),T:wall(fin(10,10,'h','szach','gladkie','#f0eadb','#cfc8b6','#2f5a48')),U:wall(paint('#f8f3e6'))};},
  items:r=>[...counter(r,{wc:{c:'#9db79f'},um:{mat:'lakier',c:'#2f5a48',top:'#f7f3e8',basin:'zintegrowana',bw:46,handle:'galka'},bl:{mat:'lakier',c:'#f7f3e8'},lu:{shape:'prostokat',led:false,frame:true},nad:{mat:'lakier',c:'#2f5a48',handle:'galka'},sl:{mat:'lakier',c:'#f0eadb',handle:'galka'},sz:{mat:'lakier',c:'#f0eadb',handle:'galka',cols:[m(['wneka',35],['papier',0]),m(['wneka',35],['reczniki',0])]}}),mk('kinkiet',r.sw+64,0,'S',{kind:'listwa',w:60,h:4,d:12,z:205}),mk('wieszak',20,r.D-9,'N',{c:'#e3b85c'})]},
 {id:'hotel',lay:'A',name:'Hotelowy marmur',tag:'Wielkie płyty',desc:'Płyty 120×280 prawie bez fug, orzechowe lamele i dymione szkło. Pralka z suszarką za lamelami. Mało fug, ale trudny montaż.',src:['Planner 5D',P5],pal:['#ece6dc','#6b4a34','#2a2624','#c39a52'],metal:'mosiadz',
  surf:r=>all(fin(120,280,'v','prosto','marmur','#ece6dc','#ddd5c8'),{F:wall(fin(60,120,'h','prosto','marmur','#e2dacd','#cfc6b8')),T:wall(fin(5,5,'h','prosto','marmur','#e2dacd','#cfc6b8')),U:wall(paint('#f5f1ea'))}),
  items:r=>[...tower(r,{pr:{gst:'dymione'},um:{front:'lamele',c:'#6b4a34',top:'#ece6dc',basin:'zintegrowana',bw:64,tap:'sciana',cols:[m(['szuflada',0]),m(['szuflada',0])],h:42,z:40},lu:{w:120,x:r.sw+3,h:95,z:105},sl:{front:'lamele',c:'#6b4a34'},sz:{front:'lustro',cols:[m(['wneka',30],['kosmetyki',0]),m(['wneka',30],['reczniki',0])],c:'#6b4a34'},nat:{kind:'podtynkowa'}})]},
 {id:'mikro',lay:'B',name:'Mikrocement i czerń',tag:'Łazienka bez fug',desc:'Gładkie ściany w ciepłej szarości, szprosy i czarna armatura. W prysznicu ławka i wnęki, pralka z suszarką w zabudowie.',src:['Archiproducts','https://www.archiproducts.com/en/news/bathroom-trends_111612'],pal:['#b9afa2','#8d8378','#1b1b1b','#a87c50'],metal:'czarny',
  surf:r=>all(fin(60,60,'h','prosto','mikro','#beb4a7'),{E:wall(fin(60,60,'h','prosto','mikro','#a89d90')),F:wall(fin(60,60,'h','prosto','mikro','#a2978a')),T:wall(fin(60,60,'h','prosto','mikro','#968b7e')),U:wall(paint('#e9e3da'))}),
  items:r=>[...walkin(r,{pr:{gst:'szprosy',gl:90},ni:{nisze:2,own:fin(60,60,'h','prosto','mikro','#a89d90')},um:{c:'#a87c50',top:'#8d8378',basin:'prostokatna',bw:44},lu:{shape:'prostokat',frame:true},sl:{mat:'mat',c:'#b3a89b'},sz:{c:'#a87c50'},nat:{kind:'podtynkowa'}}),mk('mur',r.W-38,r.D-15-45,'W',{name:'Ławka w prysznicu',w:45,d:38,h:45,as:'E'}),mk('grzejnik',24,r.D-10,'N',{w:45,z:90,h:110})]},
 {id:'las',lay:'A',name:'Leśna zieleń i orzech',tag:'Jodełka i ciemne barwy',desc:'Butelkowa jodełka w prysznicu i za umywalką, spokojny beż po stronie drzwi. Pralka i suszarka razem w słupku, umywalka 120 cm.',src:['hansgrohe',H],pal:['#1f4637','#6b4a34','#e3d8c6','#c39a52'],metal:'mosiadz',
  surf:r=>{const j=fin(7.5,30,'h','jodelka','zellige','#1f4637','#3f6456'),b=fin(60,60,'h','prosto','mikro','#e3d8c6');return all(b,{E:wall(j),N:wall(structuredClone(j)),F:wall(fin(20,120,'h','c3','drewno','#9a7450','#7a5a3c')),T:wall(fin(5,5,'h','hex','gladkie','#1f4637','#3f6456')),U:wall(paint('#f1e9dc'))});},
  items:r=>[...tower(r,{um:{front:'ryflowany',c:'#6b4a34',top:'#e3d8c6',bw:42,cols:[m(['szuflada',0],['szuflada',0]),m(['szuflada',0],['szuflada',0])]},lu:{shape:'owal',w:70,x:r.sw+28,h:95,z:110},sl:{mat:'mat',c:'#e3d8c6'},sz:{c:'#6b4a34'}}),mk('roslina',r.sw+92,8,'S',{w:18,d:18,h:28,z:86}),mk('wieszak',20,r.D-9,'N')]},
 {id:'japandi',lay:'C',name:'Japandi z reliefem',tag:'Struktura zamiast koloru',desc:'Ryflowana płytka 3D, jasny jesion i czarne detale. Pralka pod blatem z szafką nad nią, suszarka w słupku z lamelami.',src:['ABC Płytki','https://www.abcplytki.pl/news/213/modna-lazienka-2027'],pal:['#d9ccb8','#cfae84','#f0ebe2','#1b1b1b'],metal:'czarny',
  surf:r=>all(fin(60,120,'v','prosto','gladkie','#ece5d9','#dcd3c4'),{E:wall(fin(30,60,'v','prosto','ryfel','#d9ccb8','#cbbda8')),F:wall(fin(60,60,'h','prosto','beton','#cdc3b4','#bbb1a2')),T:wall(fin(5,5,'h','prosto','beton','#cdc3b4','#bbb1a2')),U:wall(paint('#f7f3ec'))}),
  items:r=>[...counter(r,{pr:{gst:'ryflowane'},um:{c:'#cfae84',top:'#cfae84',basin:'podblatowa',bw:40},bl:{c:'#cfae84'},lu:{shape:'okragle',w:58,h:58,z:125},nad:{front:'lamele',c:'#cfae84'},sl:{front:'lamele',c:'#cfae84'},sz:{c:'#cfae84',cols:[m(['wneka',30],['papier',0]),m(['wneka',30],['reczniki',0])]}}),mk('grzejnik',24,r.D-10,'N',{w:45,z:90,h:110}),mk('roslina',r.sw+6,8,'S',{w:20,d:20,h:36,z:90})]},
 {id:'swiezo',lay:'B',name:'Odśwież bez skuwania',tag:'Najmniejszy remont',desc:'Zostają białe płytki, ściana z „drewna”, wieża z pralką i miska. Wymieniasz tylko strefę wanny na prysznic i dokładasz zabudowę.',src:['Murator','https://muratordom.pl/remont-domu/odnawianie-wnetrz/aranzacja-malej-lazienki-w-bloku-wymiana-wanny-na-prysznic-wszystko-co-musisz-wiedziec-o-kosztach-montazu-i-problemach-aa-qkR6-dP8b-CtBy.html'],pal:['#eeeeec','#80644a','#c9b497','#1b1b1b'],metal:'czarny',
  surf:r=>{const w=fin(30,60,'h','prosto','gladkie','#eeeeec','#c4c4c0'),d=fin(20,120,'v','c3','drewno','#80644a','#4a3a2c');return all(w,{E:wall(d),C:wall(d),F:wall(fin(60,60,'h','prosto','gladkie','#e8e7e3','#bdbbb5')),T:wall(fin(60,60,'h','prosto','beton','#8d8a84','#7a7771')),U:wall(paint('#f6f5f2'))});},
  items:r=>[...walkin(r,{pr:{tray:'brodzik',gl:95},um:{mat:'lakier',c:'#f3f2ef',handle:'uchwyt',basin:'zintegrowana',bw:48},lu:{w:58,h:80,z:110},sl:{mat:'mat',c:'#eceae5'},sz:{mat:'mat',c:'#eceae5',h:85,z:140}}),mk('grzejnik',24,r.D-10,'N',{w:45,z:90,h:110})]}
];
// zwykłe lustro zamienione na szafkę z lustrem i LED, wyśrodkowaną nad umywalką
export function mirrorCab(l,v,bar,ball){const big=v.w>=80,w=v.w>=100?(ball?86:112):big?v.w-2:Math.min(60,v.w),n=big?2:1;
  return mk('szlustro',v.x+(v.w-w)/2,l.y,l.rot,{w,h:bar?82:100,mat:v.mat==='drewno'?'drewno':'lakier',c:v.c,top:v.c,cols:Array.from({length:n},()=>m(['kosmetyki',0])),alt:structuredClone(l)});}
export function makeProject(id,room,layout){const p=PROJ.find(q=>q.id===id)||PROJ[1],r=room||{...ROOM0};
  let items;force=layout||null;try{items=p.items(r);}finally{force=null;}
  if(id!=='teraz'){const v=items.find(i=>i.type==='umywalka'),bar=items.some(i=>i.type==='kinkiet'&&i.kind==='listwa'),ball=items.some(i=>i.type==='kinkiet'&&i.kind==='kula');
    items=items.map(i=>i.type!=='lustro'||!v?i:mirrorCab(i,v,bar,ball));if(v)v.led=true;}
  const s={layout:layout||p.lay||null,v:1,name:p.name,base:p.id,room:structuredClone(r),surf:p.surf(r),items,metal:p.metal,light:3000,bright:1,lamps:4};
  s.items.forEach((it,i)=>it.id=i+1);setUid(s.items.length+1);return s;}
