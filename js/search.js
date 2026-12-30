// Zapytania do wyszukiwarki na podstawie wymiarów i wyglądu elementów projektu
import {SURF} from './data.js';
const n=v=>(Math.round(v*10)/10).toString().replace('.',',');
const NAMES=[['białe','#f6f5f2'],['kremowe','#efe4d2'],['beżowe','#dccbb2'],['szarobeżowe','#b9afa2'],['jasnoszare','#c4c8c8'],['szare','#9a9a98'],['niebieskie','#7f9bab'],['grafitowe','#4b4d50'],['czarne','#1d1d1d'],['miętowe','#a9cfc0'],['szałwiowe','#8fa08a'],['butelkowa zieleń','#1f4637'],['turkusowe','#7cc4c0'],['błękitne','#8fb0c6'],['niebieskie','#5f86a5'],['granatowe','#2f4660'],['bordowe','#5d1f2b'],['terakota','#b5613f'],['różowe','#d9a08c'],['żółte','#e3b85c'],['brązowe','#6a4632'],['karmelowe','#a87c50']];
const WOOD=[['jasny jesion','#e2cba4'],['dąb jasny','#cfae84'],['dąb naturalny','#b48a5e'],['dąb ciemny','#8a5f42'],['orzech','#6b4a34'],['heban','#2a2624']];
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const near=(c,L)=>{const a=rgb(c);return L.map(([t,h])=>[t,rgb(h).reduce((s,v,i)=>s+(v-a[i])**2,0)]).sort((x,y)=>x[1]-y[1])[0][0];};
const fem=s=>s.replace(/kie$/,'ka').replace(/([^o])e$/,'$1a');
const FIN={gladkie:'',zellige:'zellige błyszczące',drewno:'drewnopodobne',marmur:'imitacja marmuru',trawertyn:'trawertyn',lastryko:'lastryko',beton:'imitacja betonu',ryfel:'ryflowane 3D'};
const MET={chrom:'chrom',nikiel:'nikiel szczotkowany',czarny:'czarny mat',mosiadz:'złoty szczotkowany',miedz:'miedź',grafit:'grafit'};
const GL={czyste:'szkło przezroczyste',dymione:'szkło grafitowe',ryflowane:'szkło ryflowane',szprosy:'szprosy loft'};
const mat=i=>i.mat==='drewno'?near(i.c,WOOD):fem(near(i.c,NAMES));
const FR={gladki:'',ryflowany:'ryflowana',lamele:'lamele',rama:'frezowana',szklo:'przeszklona',lustro:'z lustrem',bez:'otwarta'};
const clean=s=>s.replace(/\s+/g,' ').trim();
export function tileQ(f,where){
  if(f.fin==='farba')return[...(where==='U'?[['Oprawy','oprawa sufitowa wpuszczana LED IP44 łazienka']]:[]),['Farba',`farba do łazienki odporna na wilgoć ${fem(near(f.c,NAMES))}`]];
  if(f.fin==='mikro')return[['Mikrocement',`mikrocement do łazienki zestaw ${near(f.c,NAMES)}`]];
  const kind=f.b<=6?'mozaika':where==='F'||where==='T'?'płytki podłogowe':'płytki ścienne',shape=f.pat==='hex'?'heksagon':f.pat==='szach'?`i ${near(f.c2,NAMES)}`:'';
  const col=f.fin==='drewno'?near(f.c,WOOD):near(f.c,NAMES);
  return[['Płytki',`${kind} ${n(f.a)}x${n(f.b)} cm ${FIN[f.fin]} ${col} ${shape} ${where==='T'?'antypoślizgowe R10':''}`],['Fuga',`fuga epoksydowa ${fem(near(f.g,NAMES))} łazienka`]].map(([a,q])=>[a,clean(q)]);
}
export function surfQ(st,k,part){return{t:SURF[k],q:tileQ(st.surf[k][part]||st.surf[k].lo,k)};}
export function itemQ(st,it){
  const m=MET[st.metal],w=n(it.w),d=n(it.d),h=n(it.h),Q=[],add=(a,q)=>Q.push([a,clean(q)]),T=it.type,has=t=>it.cols?.some(c=>c.mods.some(q=>q.t===t));
  const app=t=>t==='pralka'?add('Pralka','pralka ładowana od przodu szerokość 60 cm wysokość 85 cm'):add('Suszarka','suszarka do ubrań z pompą ciepła szerokość 60 cm wysokość 85 cm');
  if(T==='szafka'&&it.front==='lustro'&&it.d<=22){add('Szafka z lustrem',`szafka łazienkowa z lustrem ${it.led?'LED':''} ${w} cm wysokość ${h} cm głębokość ${d} cm`);add('Na wymiar',`szafka lustrzana na wymiar ${w}x${h}x${d} cm łazienka`);add('Oświetlenie','kinkiet LED nad szafkę lustrzaną IP44 '+w+' cm');}
  else if(T==='szafka'){const p=has('pralka'),s=has('suszarka');
    if(p||s)add('Zabudowa',`szafka słupek na ${[p&&'pralkę',s&&'suszarkę'].filter(Boolean).join(' i ')} zabudowa ${w}x${d}x${h} cm ${mat(it)}`);
    else add('Szafka',`${it.h>=140&&it.z<20?'słupek łazienkowy':it.z>=20?'szafka łazienkowa wisząca':'szafka łazienkowa stojąca'} szerokość ${w} cm głębokość ${d} cm wysokość ${h} cm ${FR[it.front]} ${mat(it)}`);
    add('Na wymiar',`meble łazienkowe na wymiar zabudowa ${w}x${d}x${h} cm ${FR[it.front]} ${mat(it)}`);if(p)app('pralka');if(s)app('suszarka');
    if(has('kosz'))add('Kosz do szafki','kosz na pranie do zabudowy wysuwany');}
  if(T==='umywalka'){add('Szafka pod umywalkę',`szafka pod umywalkę ${it.z>5?'wisząca':'stojąca'} ${w} cm głębokość ${d} cm ${FR[it.front]} ${mat(it)}`);
    add('Umywalka',({okragla:`umywalka nablatowa okrągła ${n(it.bw)} cm`,owalna:`umywalka nablatowa owalna ${n(it.bw)} cm`,prostokatna:`umywalka nablatowa prostokątna ${n(it.bw)} cm`,zintegrowana:`umywalka meblowa ${w}x${d} cm`,podblatowa:`umywalka podblatowa ${n(it.bw)} cm`})[it.basin]);
    add('Bateria',`bateria umywalkowa ${it.tap==='sciana'?'podtynkowa ścienna':['okragla','owalna','prostokatna'].includes(it.basin)?'wysoka':'stojąca'} ${m}`);add('Blat',`blat łazienkowy na wymiar ${w}x${d} cm`);}
  if(T==='prysznic'){if(it.glass==='stala')add('Szyba',`ścianka prysznicowa walk-in ${n(it.gl)}x${h} cm ${GL[it.gst]} ${m}`);if(it.glass==='drzwi')add('Drzwi',`drzwi prysznicowe przesuwne wnękowe ${w}x${h} cm ${GL[it.gst]} ${m}`);
    if(it.tray==='brodzik')add('Brodzik',`brodzik prostokątny ${w}x${d} cm niski konglomerat`);else add('Odpływ',it.dr==='srodek'?`odpływ punktowy prysznicowy niski syfon ${m}`:`odpływ liniowy ${n(Math.floor((it.dr==='sciana'?it.w*.7:it.d-16)/10)*10)} cm niski syfon ${m}`);
    add('Deszczownica',`zestaw prysznicowy z deszczownicą ${m}`);}
  if(T==='natrysk')add('Deszczownica',it.kind==='podtynkowa'?`zestaw prysznicowy podtynkowy termostat deszczownica ${m}`:`kolumna prysznicowa natynkowa termostat wysokość ${h} cm ${m}`);
  if(T==='szyba')add('Szyba',`${it.z>30?'parawan nawannowy':'ścianka prysznicowa'} ${w}x${h} cm ${GL[it.gst]} ${m}`);
  if(T==='wanna')add('Wanna',`wanna prostokątna ${w}x${d} cm`);
  if(T==='wc'){add('Miska WC',`miska WC wisząca bezrantowa ${w}x${d} cm ${fem(near(it.c,NAMES))}`);add('Stelaż','stelaż podtynkowy WC zestaw');}
  if(T==='mur'){if(it.plate){add('Stelaż',`stelaż podtynkowy WC wysokość ${h} cm`);add('Przycisk',`przycisk spłukujący do stelaża ${m}`);}if(+it.nisze)add('Wnęka','wnęka prysznicowa gotowa do zabudowy LED');Q.push(...tileQ(it.own||st.surf[it.as].lo,it.as));}
  if(T==='pralka')app(/susz/i.test(it.name)?'suszarka':'pralka');
  if(T==='lustro')add('Lustro',`lustro łazienkowe ${it.led?'LED':''} ${({prostokat:'prostokątne',okragle:'okrągłe',owal:'owalne',luk:'łukowe',kapsula:'kapsuła'})[it.shape]} ${it.shape==='okragle'?n(Math.min(it.w,it.h)):w+'x'+h} cm ${it.frame?'rama '+m:''}`);
  if(T==='polka')add('Półka',`${it.d>=40?'blat łazienkowy na wymiar':'półka ścienna'} ${w}x${d} cm grubość ${h} cm ${mat(it)}`);
  if(T==='grzejnik')add('Grzejnik',`grzejnik łazienkowy elektryczny drabinka ${w}x${h} cm ${m}`);
  if(T==='kinkiet')add('Lampa',it.kind==='listwa'?`kinkiet nad lustro LED ${w} cm IP44 ${m}`:`kinkiet łazienkowy kula IP44 ${m}`);
  if(T==='wieszak')add('Wieszak',`wieszak na ręczniki ${w} cm ${m}`);
  if(T==='kosz')add('Kosz',`kosz na pranie ${w}x${d}x${h} cm`);if(T==='stolek')add('Stołek',`stołek łazienkowy drewniany wysokość ${h} cm`);
  if(T==='roslina')add('Roślina','roślina do łazienki bez okna wilgoć');if(T==='dywan')add('Dywanik',`dywanik łazienkowy ${w}x${d} cm ${near(it.c,NAMES)}`);
  if(it.led&&it.cols&&it.front!=='lustro')add('LED','profil LED z taśmą IP65 do łazienki pod szafkę');
  return{t:it.name,q:Q};}
// najbardziej pasujące zapytanie do klikniętej części
export const PART={pralka:'Pralka',suszarka:'Suszarka',bateria:'Bateria',misa:'Umywalka',odplyw:'Odpływ',przycisk:'Przycisk',szklo:null};
export const url=(q,shop)=>`https://www.google.com/search?hl=pl&gl=pl${shop?'&udm=28':''}&q=${encodeURIComponent(q)}`;
