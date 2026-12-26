const colors={ink:'#29434e',muted:'#647e84',grid:'#d4e4e6',mint:'#0d8172',blue:'#3679ad',orange:'#dc8751',purple:'#8067b1',red:'#c64c56',bg:'#f4f8f8'};
const VIZ={
scale:['A lépték megválasztása','Válts mérési szintet, és figyeld meg, milyen jelenség látható.',[{key:'mode',label:'Mérési szint',options:['Mikro – akciós potenciál','Mezo – LFP','Makro – EEG'],value:0}]],
impedance:['Elektródimpedancia frekvenciafüggése','Egyszerű Rs + (Rct ∥ Cdl) modell. Állítsd a vizsgált frekvenciát logaritmikusan.',[{key:'f',label:'log₁₀(f/Hz)',min:0,max:4,step:.1,value:1}]],
ap:['Akciós potenciál időbeli lefutása','Mozgasd az időcsúszkát az akciós potenciál fázisain végig.',[{key:'t',label:'Idő (ms)',min:0,max:8,step:.1,value:2.4}]],
recording:['Ugyanaz a sejt, három mérési mód','Hasonlítsd össze a sejten belül mért feszültséget, a rögzített membránfeszültséget és a sejten kívüli spike-ot.',[{key:'mode',label:'Mérési mód',options:['Current clamp','Voltage clamp','Extracelluláris'],value:0}]],
eegNoise:['EEG és közös módusú hálózati zavar','Változtasd a közös hálózati zaj amplitúdóját és a két bemenet eltérését.',[{key:'noise',label:'50 Hz zavar (µV)',min:0,max:100,step:5,value:60},{key:'mismatch',label:'Bemenetek eltérése (%)',min:0,max:20,step:1,value:5}]],
bands:['EEG frekvenciasávok','Válassz tipikus ritmust: azonos időablakban látható, hogyan változik a hullámok száma.',[{key:'mode',label:'EEG-sáv',options:['Delta (2 Hz)','Theta (6 Hz)','Alfa (10 Hz)','Béta (20 Hz)','Gamma (40 Hz)'],value:2}]],
erp:['ERP átlagolása','A kiinduló ingerhez időzárt válasz az ismétlések átlagolásával egyre jobban látszik.',[{key:'n',label:'Epochok száma',min:1,max:160,step:1,value:10}]],
megEmg:['MEG és EMG – két eltérő jel','Válassz módszert és változtasd a szemléltetett synchronitást / rekrutációt.',[{key:'mode',label:'Módszer',options:['MEG – mágneses jel','EMG – motoros egységek'],value:1},{key:'n',label:'Aktív egységek',min:1,max:12,step:1,value:5}]],
dipole:['A forrás iránya és a mérhető mező','Forgasd az idealizált dipólust a radiális és tangenciális irány között.',[{key:'theta',label:'Eltérés a radiálistól (°)',min:0,max:90,step:1,value:35}]],
ecg:['EKG és szívfrekvencia','Változtasd a frekvenciát, és figyeld az RR-intervallumot. Az alak szemléltető jel, nem diagnosztikai EKG.',[{key:'hr',label:'Szívfrekvencia (ütés/perc)',min:45,max:140,step:1,value:75}]],
xray:['Röntgencsillapítás','Változtasd a réteg vastagságát és az anyagot, majd figyeld meg az átjutó intenzitást.',[{key:'d',label:'Rétegvastagság (cm)',min:0,max:30,step:.5,value:8},{key:'mat',label:'Szemléltető anyag',options:['Kis csillapítás (μ=0,03/cm)','Lágyrész modell (μ=0,15/cm)','Nagy csillapítás (μ=0,45/cm)'],value:1}]],
ct:['CT-projekció és szinogram','Forgasd a mérési irányt. A detektoron az útintegrálok változnak, és egy pont a szinogramban szinuszos pályát fut be.',[{key:'theta',label:'Projekció szöge (°)',min:0,max:179,step:1,value:30}]],
pet:['Koincidencia és Time of Flight','Változtasd az annihiláció helyzetét az idealizált detektorpár között. A két foton eltérő utat tesz meg.',[{key:'x',label:'Hely a gyűrű közepéhez képest (cm)',min:-30,max:30,step:1,value:10}]],
ultrasound:['Ultrahang visszhang és termográfia','Válts a pulse-echo mélységmérés és a termográfiás felszíni hőtérkép között.',[{key:'mode',label:'Képalkotás',options:['Ultrahang','Termográfia'],value:0},{key:'d',label:'Mélység (cm) / relatív hőkontraszt paramétere',min:1,max:12,step:.5,value:5}]],
relax:['T1, T2 és T2* relaxáció','Csúszkákkal módosíthatod a relaxációs állandókat, a görbe alakja és a jelérték követi őket.',[{key:'t1',label:'T1 (ms)',min:200,max:1800,step:50,value:800},{key:'t2',label:'T2 (ms)',min:30,max:250,step:5,value:100},{key:'te',label:'Megfigyelési idő (ms)',min:0,max:2000,step:10,value:100}]],
kspace:['K-tér: közép és periféria','Interaktív, valódi diszkrét Fourier-transzformációjú fantom. Szűrd a térfrekvenciákat és figyeld a rekonstruált képet.',[{key:'mode',label:'Megtartott térfrekvenciák',options:['Központi tartomány (low-pass)','Külső tartomány (high-pass)','Teljes k-tér'],value:0},{key:'r',label:'Vágás sugara (% a k-tér feléig)',min:5,max:100,step:5,value:25}]],
parallel:['Párhuzamos képalkotás','A gyorsítás ritkítja a gyűjtött k-tér sorokat. Válts SENSE és GRAPPA szemléltetés között.',[{key:'r',label:'Gyorsítási faktor R',min:1,max:4,step:1,value:2},{key:'mode',label:'Rekonstrukció',options:['SENSE (képtér)','GRAPPA (k-tér)'],value:0}]],
bold:['A BOLD hemodinamikai válasz','A stimulus kezdetét követő másodpercekben a véráramlás és az oxigenizáció módosítja a T2*-érzékeny jelet.',[{key:'time',label:'Inger óta eltelt idő (s)',min:0,max:25,step:.5,value:5}]],
hrf:['Kísérleti design és HRF-konvolúció','Válassz block vagy event-related ingerelrendezést; a választ a kanonikus HRF-fel történő numerikus konvolúció adja.',[{key:'mode',label:'Paradigma',options:['Block design','Event-related design'],value:0},{key:'dur',label:'Események / blokkok időköze (s)',min:6,max:20,step:1,value:12}]],
diffusion:['Diffúziós tenzor és FA','Módosítsd a hosszanti és keresztirányú sajátérték arányát. Figyeld az ellipszoidot, az FA-t és a jelcsillapítást.',[{key:'ratio',label:'λ₁ / λ₂ (λ₂=λ₃)',min:1,max:10,step:.25,value:4},{key:'b',label:'b (s/mm²)',min:0,max:2000,step:50,value:1000}]]
};
const fmt=(n,d=1)=>Number(n).toLocaleString('hu-HU',{maximumFractionDigits:d});
function line(c,a,b,color=colors.grid,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}
function txt(c,s,x,y,color=colors.ink,size=15,align='left',bold=false){c.fillStyle=color;c.font=(bold?'600 ':'')+size+'px "Segoe UI", Arial';c.textAlign=align;c.fillText(s,x,y)}
function circle(c,x,y,r,fill,stroke=null,w=1){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function rect(c,x,y,w,h,fill,stroke=null){c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.strokeRect(x,y,w,h)}}
const lin=(n,a,b)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
const gauss=(x,m,s)=>Math.exp(-(((x-m)/s)**2)/2);
function plot(c,box,xr,yr,curves,opts={}){
 const [x,y,w,h]=box, X=q=>x+(q-xr[0])/(xr[1]-xr[0])*w,Y=q=>y+h-(q-yr[0])/(yr[1]-yr[0])*h;
 rect(c,x,y,w,h,'#ffffff','#dce9e9');
 for(let i=0;i<=4;i++){let xx=x+w*i/4,yy=y+h*i/4;line(c,[xx,y],[xx,y+h],colors.grid);line(c,[x,yy],[x+w,yy],colors.grid);txt(c,fmt(xr[0]+(xr[1]-xr[0])*i/4,2),xx,y+h+20,colors.muted,12,'center');txt(c,fmt(yr[1]-(yr[1]-yr[0])*i/4,2),x-7,yy+4,colors.muted,12,'right')}
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let cur of curves){c.beginPath();c.strokeStyle=cur.color||colors.mint;c.lineWidth=cur.width||2.6;c.setLineDash(cur.dash||[]);cur.points.forEach(([a,b],i)=>i?c.lineTo(X(a),Y(b)):c.moveTo(X(a),Y(b)));c.stroke();c.setLineDash([])}
 if(opts.cursor!==undefined){line(c,[X(opts.cursor),y],[X(opts.cursor),y+h],colors.orange,2)}
 c.restore(); if(opts.x)txt(c,opts.x,x+w/2,y+h+40,colors.muted,13,'center');if(opts.y)txt(c,opts.y,x,y-9,colors.ink,13,'left',true);return{X,Y};
}
function legend(c,items,x,y){items.forEach(([label,col])=>{line(c,[x,y-4],[x+22,y-4],col,3);txt(c,label,x+29,y,colors.ink,13);x+=c.measureText(label).width+57})}
function arrow(c,x,y,xx,yy,col=colors.mint){line(c,[x,y],[xx,yy],col,3);let a=Math.atan2(yy-y,xx-x);c.fillStyle=col;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx-12*Math.cos(a-.5),yy-12*Math.sin(a-.5));c.lineTo(xx-12*Math.cos(a+.5),yy-12*Math.sin(a+.5));c.closePath();c.fill()}
function points(xs,fn){return xs.map(x=>[x,fn(x)])}
function schematicLabel(c,x,y,r,label,color){circle(c,x,y,r,'#e0f0eb',color,2);txt(c,label,x,y+r+21,color,13,'center',true)}
function waveAP(t){const a=[[0,-70],[1,-70],[1.55,-55],[2.25,34],[2.65,26],[3.1,-13],[3.85,-75],[4.5,-84],[5.3,-77],[6.5,-70],[8,-70]];for(let i=1;i<a.length;i++)if(t<=a[i][0]){let u=(t-a[i-1][0])/(a[i][0]-a[i-1][0]);u=u*u*(3-2*u);return a[i-1][1]+u*(a[i][1]-a[i-1][1])}return -70}
function normalNoise(i,j){let t=Math.sin((i+1)*127.1+(j+1)*311.7)*43758.5453;return((t-Math.floor(t))-.5)*2}
function hrf(t){if(t<0)return 0;const g=(x,a,fac)=>x**(a-1)*Math.exp(-x)/fac;return g(t,6,120)-.18*g(t,16,1307674368000)}
function hrfNorm(t){return hrf(t)/hrf(5)}
function drawViz(key,c,s){const W=760,H=330;c.clearRect(0,0,W,H);rect(c,0,0,W,H,colors.bg);let result='';
 if(key==='scale'){
   let n=s.mode, count=[1,7,24][n];for(let i=0;i<24;i++){let xx=62+((i%6)*49),yy=77+Math.floor(i/6)*55,active=i<count;circle(c,xx,yy,17,active?'#98cfc3':'#e0e9ea',active?colors.mint:'#c6d5d9',1.8);line(c,[xx,yy-17],[xx,yy-31],active?colors.mint:'#b6c8c8',1.4);line(c,[xx,yy+17],[xx,yy+30],active?colors.mint:'#b6c8c8',1.4)}
   txt(c,['Egyetlen sejt','Lokális populáció','Nagy populáció'][n],185,24,colors.ink,16,'center',true);
   const fun=[x=>waveAP(x*8)/100,x=>.42*Math.sin(x*40)+.16*Math.sin(x*75),x=>.25*Math.sin(x*23)+.2*Math.sin(x*61)+.15*Math.sin(x*99)][n];
   plot(c,[395,50,335,220],[0,1],[-1,1],[{points:points(lin(400,0,1),fun)}],{y:'Normalizált jel',x:'Relatív idő'});
   result=['Mikro: egyetlen sejt membránpotenciálját vagy AP-ját vizsgáljuk.','Mezo: az LFP lokális soksejt-aktivitást tükröz.','Makro: a skalp EEG sok, rendezett forrás összegzett jele.'][n];
 }else if(key==='impedance'){
   const Rs=1000,Rct=90000,C=1e-6,f=10**s.f;const Z=p=>{let q=2*Math.PI*10**p*Rct*C;return Math.hypot(Rs+Rct/(1+q*q),-Rct*q/(1+q*q))/1000};
   const p=plot(c,[70,40,645,235],[0,4],[0,100],[{points:points(lin(300,0,4),Z)}],{x:'log₁₀(f/Hz)',y:'|Z| (kΩ)',cursor:s.f});circle(c,p.X(s.f),p.Y(Z(s.f)),5,colors.orange);result='f = '+fmt(f,0)+' Hz · |Z| = '+fmt(Z(s.f),2)+' kΩ. Modell: Rs=1 kΩ, Rct=90 kΩ, Cdl=1 µF. Nagy frekvencián Rs-hez tart.';
 }else if(key==='ap'){
   let t=s.t;const p=plot(c,[65,42,665,240],[0,8],[-95,45],[{points:points(lin(400,0,8),waveAP),color:colors.mint},{points:[[0,-55],[8,-55]],color:colors.blue,dash:[5,5],width:1.5}],{x:'Idő (ms)',y:'Membránpotenciál (mV)',cursor:t});circle(c,p.X(t),p.Y(waveAP(t)),6,colors.orange);txt(c,'Na⁺ be',p.X(2.2)+10,p.Y(30),colors.blue,13);txt(c,'K⁺ ki',p.X(3.2)+8,p.Y(-20),colors.orange,13);txt(c,'Utóhiperpolarizáció',p.X(4.4),p.Y(-84)+20,colors.muted,12,'center');result=fmt(t)+' ms: '+fmt(waveAP(t),0)+' mV · '+(t<1.5?'Nyugalom / küszöb':t<2.35?'Depolarizáció, Na⁺ beáramlás':t<3.9?'Repolarizáció, K⁺ kiáramlás':t<6.5?'Utóhiperpolarizáció és visszatérés':'Nyugalom')+'. A görbe illusztratív.';
 }else if(key==='recording'){
   circle(c,155,150,82,'#d7eae6',colors.mint,3);circle(c,155,150,26,'#92c4b8');line(c,[236,150],[325,150],colors.mint,5);const mode=s.mode;
   line(c,[38,48],[mode===2?80:150,mode===2?90:135],colors.ink,7);circle(c,mode===2?80:150,mode===2?90:135,5,colors.orange);txt(c,mode===2?'Extracelluláris elektród':'Intracelluláris elektród',45,30,colors.ink,15,'left',true);txt(c,'Sejtmembrán',155,255,colors.muted,14,'center');arrow(c,320,150,363,150);
   let fn=mode===0?x=>waveAP(x):mode===1?x=>-4*gauss(x,2,.4)+3*gauss(x,3.8,1):x=>-100*gauss(x,2.4,.15)+50*gauss(x,2.75,.22);let ys=[[-100,40],[-5,5],[-120,80]][mode];plot(c,[420,55,310,215],[0,8],ys,[{points:points(lin(400,0,8),fn)}],{y:['Vₘ (mV)','Kompenzáló áram (nA)','Vextra (µV)'][mode],x:'Idő (ms)'});
   result=['Current clamp: áramot állítunk be, a membránpotenciál változását mérjük.','Voltage clamp: a rögzített Vₘ fenntartásához szükséges áramot regisztráljuk.','Extracelluláris: a mért spike rövid és lehet többfázisú; nem azonos a belső AP-val.'][mode];
 }else if(key==='eegNoise'){
   const ns=s.noise,mm=s.mismatch/100,xs=lin(600,0,1),signal=x=>12*Math.sin(2*Math.PI*10*x)+4*Math.sin(2*Math.PI*6*x),noise=x=>ns*Math.sin(2*Math.PI*50*x);
   plot(c,[65,30,665,110],[0,1],[-120,120],[{points:points(xs,x=>signal(x)+noise(x)),color:colors.blue}],{y:'Egy bemenet (µV)'});
   plot(c,[65,185,665,95],[0,1],[-40,40],[{points:points(xs,signal),color:colors.mint},{points:points(xs,x=>signal(x)+noise(x)*mm),color:colors.orange,width:1.6}],{y:'Differenciális jel (µV)',x:'Idő (s)'});legend(c,[['Eredeti',colors.mint],['Maradék zavar',colors.orange]],440,172);
   result='Az idealizált közös módusú zavar maradék amplitúdója: '+fmt(ns*mm)+' µV. Az egyenlő kontaktusok csökkentik a differenciális zavart.';
 }else if(key==='bands'){
   const f=[2,6,10,20,40][s.mode],a=[45,30,25,12,8][s.mode];plot(c,[70,38,650,235],[0,2],[-55,55],[{points:points(lin(1000,0,2),x=>a*Math.sin(2*Math.PI*f*x))}],{y:'Amplitúdó (µV; példa)',x:'Idő (s)'});
   result=['Delta: mély N3 alvásban jellemző.','Theta: álmosságban és egyes kognitív folyamatokban.','Alfa: nyugodt csukott szemű éberségben hátul gyakran domináns.','Béta: aktív éberség és szenzomotoros feldolgozás.','Gamma: gyors oszcilláció, EMG-szennyezésre figyelni kell.'][s.mode]+' Szemléltető frekvencia: '+f+' Hz.';
 }else if(key==='erp'){
   const ns=s.n,xs=lin(320,-100,700),sig=x=>-2.7*gauss(x,110,24)+5*gauss(x,300,65)-1.5*gauss(x,450,50);
   const avg=xs.map((x,i)=>{let v=0;for(let j=0;j<ns;j++)v+=12*normalNoise(i,j)+3*Math.sin(x/11+j*1.35);return [x,sig(x)+v/ns]});
   plot(c,[65,38,665,235],[-100,700],[-16,16],[{points:points(xs,sig),color:colors.blue,dash:[5,4],width:2},{points:avg,color:colors.mint,width:2}],{y:'Feszültség (µV)',x:'Idő az eseményhez képest (ms)',cursor:0});legend(c,[['Alapul vett ERP',colors.blue],['Átlagolt jel',colors.mint]],380,20);
   result=ns+' epoch: ideális SNR-növekedés ≈ √'+ns+' = '+fmt(Math.sqrt(ns),2)+'×. A valódi mérésben a zaj nem mindig független.';
 }else if(key==='megEmg'){
   let n=s.n;txt(c,s.mode?'Motoros egységek':'Rendezett kérgi áramok',155,25,colors.ink,16,'center',true);
   for(let i=0;i<12;i++){let x=40+(i%4)*75,y=70+Math.floor(i/4)*75;circle(c,x,y,15,i<n?'#9dd2c3':'#dce7e6',i<n?colors.mint:'#b9cbca',1.5);if(i<n)arrow(c,x,y+12,x,y-18,colors.mint)}
   let f=s.mode?x=>{let sum=0;for(let i=0;i<n;i++)sum+=Math.sin((i+1)*x*43+1.6*i)*Math.cos(x*17+i);return sum*11}:x=>n*4*Math.sin(x*2*Math.PI*9);
   plot(c,[380,48,350,230],[0,1],[-70,70],[{points:points(lin(700,0,1),f)}],{y:s.mode?'EMG (relatív)':'MEG (relatív)',x:'Idő (s)'});result=s.mode?n+' aktív motoros egység: több rekrutált egység összetettebb interferenciajelet adhat.':n+' rendezett szinkron forrás összeadódó mágneses jele. A valódi MEG geometriafüggő.';
 }else if(key==='dipole'){
   let theta=s.theta*Math.PI/180,cx=195,cy=168;
   circle(c,cx,cy,122,'#e7f2ef','#96bcb7',3);circle(c,cx,cy,93,'#c7e4dc','#7da9a1',2);line(c,[cx,cy],[cx,cy-117],colors.muted,1.5);let x=cx,y=cy-60,dx=Math.sin(theta)*56,dy=-Math.cos(theta)*56;arrow(c,x-dx*.45,y-dy*.45,x+dx*.75,y+dy*.75,colors.red);circle(c,x,y,5,colors.red);txt(c,'Idealizált fejmodell',cx,316,colors.ink,14,'center',true);
   rect(c,390,40,335,235,'#fff','#dce9e9');txt(c,'Relatív MEG-érzékenység',405,65,colors.ink,15,'left',true);let widths=Math.sin(theta);rect(c,405,105,300,30,'#dce9e6');rect(c,405,105,300*widths,30,colors.mint);txt(c,fmt(widths*100,0)+'%',405+150,162,colors.mint,26,'center',true);txt(c,'Radiális: 0°',405,210,colors.muted,15);txt(c,'Tangenciális: 90°',405,237,colors.muted,15);
   result='A gömbszimmetrikus fejmodellben a tisztán radiális dipólus külső MEG-je nulla, a tangenciális komponens erősebb. Az EEG mindkét orientációt érzékelheti.';
 }else if(key==='ecg'){
   let rr=60/s.hr;const ecg=t=>{let p=((t+rr*.20)%rr+rr)%rr/rr;return .15*gauss(p,.16,.035)-.11*gauss(p,.31,.012)+1.2*gauss(p,.34,.012)-.27*gauss(p,.375,.017)+.29*gauss(p,.63,.075)};
   let p=plot(c,[70,38,650,235],[0,3],[-.5,1.5],[{points:points(lin(1500,0,3),ecg)}],{y:'Feszültség (mV; példa)',x:'Idő (s)'});for(let n=0;n<3/rr;n++){let r=n*rr+.14*rr;if(r<3){txt(c,'R',p.X(r),p.Y(1.25)-5,colors.red,12,'center',true)}}result='RR = 60/'+s.hr+' = '+fmt(rr,3)+' s ('+fmt(rr*1000,0)+' ms). A P, QRS és T komponens szemléltető; a valós hullámforma frekvenciafüggése összetettebb.';
 }else if(key==='xray'){
   const mu=[.03,.15,.45][s.mat],T=Math.exp(-mu*s.d);let right=120+s.d/30*210;
   txt(c,'Forrás',55,40,colors.ink,15,'center',true);circle(c,55,102,17,colors.orange);for(let i=0;i<9;i++){let y=56+i*11;line(c,[70,102],[120,y],colors.orange,1.7);line(c,[right,y],[375,y], 'rgba(217,133,81,'+(.10+T*.9)+')',2)}
   rect(c,120,48,Math.max(1,right-120),110,'#9cc8c2','#648f90');rect(c,375,45,10,115,'#496873');txt(c,'Réteg',190,182,colors.ink,15,'center');txt(c,'Detektor',380,182,colors.ink,14,'center');
   let p=plot(c,[460,40,265,215],[0,30],[0,1],[{points:points(lin(250,0,30),x=>Math.exp(-mu*x))}],{y:'I/I₀',x:'x (cm)',cursor:s.d});circle(c,p.X(s.d),p.Y(T),5,colors.orange);
   txt(c,fmt(T*100,1)+'% átjutó intenzitás',52,252,colors.ink,22,'left',true);result='I/I₀ = exp(−'+fmt(mu,2)+'·'+fmt(s.d)+') = '+fmt(T*100,2)+'%. A modell monoenergetikus nyalábra, szórás nélküli homogén közegre érvényes.';
 }else if(key==='ct'){
   let a=s.theta*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),cx=164,cy=155,phant=[[-.32,.22,.21,.9],[.25,-.25,.28,.65],[.28,.35,.13,1.2]];
   circle(c,cx,cy,110,'#e0edea','#7fada4',2);for(let [x,y,r,d] of phant)circle(c,cx+x*95,cy+y*95,r*95,'#5d9f9b','#2d706e',1);
   for(let i=-4;i<=4;i++){let o=i*25;line(c,[cx+cs*150-sn*o,cy+sn*150+cs*o],[cx-cs*150-sn*o,cy-sn*150+cs*o],'#3d759977',1.6)}
   const projection=(angle,offset)=>phant.reduce((sum,[x,y,r,d])=>{let dist=offset-(-x*Math.sin(angle)+y*Math.cos(angle));return sum+(Math.abs(dist)<r?2*d*Math.sqrt(r*r-dist*dist):0)},0);
   plot(c,[365,38,365,110],[-1,1],[0,1.2],[{points:points(lin(220,-1,1),x=>projection(a,x))}],{y:'Vetület pθ(s)'});
   const box=[380,189,350,110];rect(c,...box,'#fff','#dce9e9');for(let i=0;i<180;i+=2){for(let j=0;j<100;j++){let v=projection(i*Math.PI/180,-1+2*j/99);if(v>.001)rect(c,box[0]+i/180*box[2],box[1]+(99-j)/100*box[3],box[2]*2/180+0.3,box[3]/100+.3,'rgba(24,93,89,'+Math.min(1,v)+')')}}line(c,[box[0]+s.theta/180*box[2],box[1]],[box[0]+s.theta/180*box[2],box[1]+box[3]],colors.orange,2);txt(c,'Szinogram (szög →, s ↑)',box[0],181,colors.ink,13,'left',true);txt(c,s.theta+'°',cx,298,colors.ink,16,'center',true);result='A bal ábra idealizált párhuzamos nyalábot, a jobb szinogram valóban számított körfantom-projekciókat mutat. A kiválasztott szög narancssárgával jelölt.';
 }else if(key==='pet'){
   let cx=245,cy=165,r=132,x=cx+s.x/40*r;circle(c,cx,cy,r,'#dfeee9','#598c85',3);for(let i=0;i<32;i++){let a=2*Math.PI*i/32;circle(c,cx+r*Math.cos(a),cy+r*Math.sin(a),7,'#4a8d83')}
   arrow(c,x,cy,cx-r,cy,colors.blue);arrow(c,x,cy,cx+r,cy,colors.orange);circle(c,x,cy,9,colors.red);txt(c,'511 keV',cx-r/2,cy-17,colors.blue,14,'center',true);txt(c,'511 keV',cx+r/2,cy+27,colors.orange,14,'center',true);
   txt(c,'LOR és TOF',450,55,colors.ink,18,'left',true);txt(c,'Bal oldali út: '+fmt(40+s.x)+' cm',450,90,colors.blue,16);txt(c,'Jobb oldali út: '+fmt(40-s.x)+' cm',450,120,colors.orange,16);txt(c,'Δt = '+fmt(2*s.x/.0299792458,0)+' ps',450,178,colors.ink,22,'left',true);txt(c,'x = c·Δt/2',450,220,colors.ink,17);
   result='A két foton egyenként 511 keV energiájú. A helyzet '+fmt(s.x)+' cm a középponttól; az ideális érkezési időkülönbség '+fmt(2*s.x/.0299792458,0)+' ps. A tényleges TOF térbeli bizonytalansága a detektor időfelbontásától függ.';
 }else if(key==='ultrasound'){
   if(!s.mode){let t=2*s.d/0.154;rect(c,94,34,132,27,'#397e83');for(let i=0;i<7;i++)rect(c,100+i*18,38,12,18,'#c0e0d9');rect(c,45,65,230,225,'#dcebe7','#a1bdb7');let y=65+s.d/12*205;line(c,[45,y],[275,y],colors.orange,4);arrow(c,145,65,145,y-3,colors.blue);arrow(c,177,y-3,177,65,colors.mint);txt(c,'Határfelület',160,Math.min(308,y+23),colors.ink,14,'center');plot(c,[355,52,365,220],[0,180],[0,1],[{points:points(lin(600,0,180),x=>gauss(x,t,3)*Math.exp(-s.d/25))}],{y:'A-mód (relatív amplitúdó)',x:'Visszhangidő (µs)',cursor:t});result='Mélység = '+fmt(s.d)+' cm. c=1540 m/s feltételezéssel a visszhangidő '+fmt(t,1)+' µs. A jobb ábra az echo időhelyzetét mutatja.';}
   else{let d=s.d,temp=32+d/2;for(let i=0;i<110;i++)for(let j=0;j<78;j++){let dx=(i-55)/55,dy=(j-39)/39,v=32+d/2*Math.exp(-((dx-.15)**2+dy**2)*6);let u=Math.max(0,Math.min(1,(v-31)/8));rect(c,42+i*4.2,12+j*4,4.4,4.2,'hsl('+Math.max(0,230-230*u)+',85%,'+(28+25*u)+'%)')}txt(c,'Szemléltető felületi térkép',540,70,colors.ink,15,'left',true);txt(c,'Alap: 32 °C',540,120,colors.ink,17);txt(c,'Csúcs: '+fmt(temp)+' °C',540,151,colors.red,17,'left',true);txt(c,'Nem diagnosztikai mérés',540,215,colors.muted,13);result='A hőkamera a felületi infravörös sugárzásból becsül hőmérsékletet. Itt a szimulált melegebb terület intenzitása változik; emisszivitás és környezet a valódi mérést módosíthatja.'}
 }else if(key==='relax'){
   const t1=s.t1,t2=s.t2,tstar=t2*.60,tt=s.te,xs=lin(700,0,2000),a=t=>1-Math.exp(-t/t1),b=t=>Math.exp(-t/t2),d=t=>Math.exp(-t/tstar);
   plot(c,[65,50,665,220],[0,2000],[0,1],[{points:points(xs,a),color:colors.mint},{points:points(xs,b),color:colors.blue},{points:points(xs,d),color:colors.orange}],{y:'Normalizált mágnesezettség',x:'Idő (ms)',cursor:tt});legend(c,[['Mz (T1)',colors.mint],['Mxy (T2)',colors.blue],['FID (T2*)',colors.orange]],340,27);result='t='+fmt(tt,0)+' ms: Mz='+fmt(a(tt)*100,1)+'%, Mxy(T2)='+fmt(b(tt)*100,1)+'%, Mxy(T2*)='+fmt(d(tt)*100,1)+'%. A példában T2* = 0,6·T2.';
 }else if(key==='kspace'){return drawKspace(c,s)}
 else if(key==='parallel'){
   let R=s.r,mode=s.mode;txt(c,'Teljes k-tér',115,25,colors.ink,15,'center',true);txt(c,'Ritkított k-tér',368,25,colors.ink,15,'center',true);txt(c,mode===0?'SENSE – képtér':'GRAPPA – k-tér',625,25,colors.ink,15,'center',true);
   for(let i=0;i<24;i++){let y=45+i*9;line(c,[40,y],[190,y],colors.mint,4);line(c,[293,y],[443,y],i%R===0?colors.mint:'#d4e0e0',i%R===0?4:1);if(mode===1)line(c,[550,y],[700,y],i%R===0?colors.mint:colors.blue,4)}
   arrow(c,205,155,280,155);arrow(c,457,155,537,155);
   if(mode===0){rect(c,550,48,150,197,'#e2efea','#96bdb3');for(let i=0;i<R;i++){circle(c,585+(i%2)*52,96+Math.floor(i/2)*65,25,['#34998c','#74b1d5','#d29862','#ceb0e0'][i]);txt(c,'P'+(i+1),585+(i%2)*52,101+Math.floor(i/2)*65,'#fff',14,'center',true)}}
   txt(c,'24 sor',115,282,colors.ink,14,'center');txt(c,Math.ceil(24/R)+' mért sor',368,282,colors.ink,14,'center',true);txt(c,mode===0?'Érzékenységi profilok':'Hiányzó sorok becslése',625,282,colors.ink,13,'center');result='R='+R+': kb. '+fmt(100/R,0)+'% fáziskódolt sor mérve (kalibráció nélkül). '+(mode===0?'SENSE: az aliasolt pixelek szétválasztása képtérben.':'GRAPPA: hiányzó k-tér sorok pótlása ACS alapján.')+' Gyorsulásért SNR-veszteséggel fizetünk.';
 }else if(key==='bold'){
   let xs=lin(450,0,25),t=s.time,p=plot(c,[65,40,665,235],[0,25],[-.3,1.2],[{points:points(xs,x=>hrfNorm(x)),color:colors.mint},{points:[[0,0],[0,1],[1,1],[1,0],[25,0]],color:colors.blue,dash:[5,4],width:1.5}],{y:'Normalizált válasz',x:'Inger óta eltelt idő (s)',cursor:t});circle(c,p.X(t),p.Y(hrfNorm(t)),5,colors.orange);legend(c,[['Inger',colors.blue],['BOLD (HRF)',colors.mint]],390,23);result=fmt(t)+' s: relatív BOLD-válasz '+fmt(hrfNorm(t)*100,0)+'%. Szemléltető HRF; az aktiváció utáni csúcs gyakran kb. 4–6 s-nál jelenik meg.';
 }else if(key==='hrf'){
   let period=s.dur,dt=.1,n=601,u=Array.from({length:n},(_,i)=>s.mode?(i*dt%period<.7?1:0):(i*dt%period<period/2?1:0));let h=Array.from({length:200},(_,i)=>hrfNorm(i*dt));let y=u.map((_,i)=>{let sum=0;for(let j=0;j<Math.min(i+1,h.length);j++)sum+=u[i-j]*h[j]*dt;return sum});let max=Math.max(...y,1);y=y.map(x=>x/max);
   plot(c,[65,35,665,100],[0,60],[0,1],[{points:u.map((x,i)=>[i*dt,x]),color:colors.blue,width:2}],{y:'Ingerfüggvény u(t)'});plot(c,[65,180,665,100],[0,60],[-.2,1.15],[{points:y.map((x,i)=>[i*dt,x]),color:colors.mint}],{y:'Konvolvált regresszor',x:'Idő (s)'});result=(s.mode?'Event-related: rövid eseményekből késleltetett, átfedhető válaszok.':'Block: hosszabb ingerszakaszok, a BOLD válasz összeadódik.')+' A görbe numerikusan számított u*h, a szemléltetéshez normalizálva.';
 }else if(key==='diffusion'){
   let ratio=s.ratio,l2=.3,l1=l2*ratio,md=(l1+2*l2)/3,fa=Math.sqrt(1.5)*Math.sqrt(((l1-md)**2+2*(l2-md)**2)/(l1*l1+2*l2*l2));
   txt(c,'Diffúziós ellipszoid (síkbeli vetület)',197,25,colors.ink,15,'center',true);line(c,[50,160],[345,160],colors.grid,1);line(c,[197,38],[197,277],colors.grid,1);c.beginPath();c.ellipse(197,160,40*Math.sqrt(ratio),40,0,0,2*Math.PI);c.fillStyle='#9dccca';c.fill();c.strokeStyle=colors.mint;c.lineWidth=3;c.stroke();arrow(c,197,160,197+40*Math.sqrt(ratio),160,colors.mint);txt(c,'λ₁',197+40*Math.sqrt(ratio)+13,165,colors.mint,14,'left',true);
   const signal=(b,adc)=>Math.exp(-b*adc/1000);let p=plot(c,[440,48,285,225],[0,2000],[0,1],[{points:points(lin(250,0,2000),b=>signal(b,l1)),color:colors.blue},{points:points(lin(250,0,2000),b=>signal(b,l2)),color:colors.orange}],{y:'S/S₀',x:'b (s/mm²)',cursor:s.b});legend(c,[['Hosszanti',colors.blue],['Keresztirányú',colors.orange]],440,24);
   txt(c,'FA = '+fmt(fa,3),197,298,colors.mint,21,'center',true);
   result='λ₁='+fmt(l1,2)+', λ₂=λ₃=0,30 ×10⁻³ mm²/s. FA='+fmt(fa,3)+'; S/S₀ hosszanti='+fmt(signal(s.b,l1),3)+', keresztirányú='+fmt(signal(s.b,l2),3)+'. A tenzor idealizált.';
 }return result;
}
let kData=null;
function fft(re,im,inverse){let n=re.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}for(let len=2;len<=n;len<<=1){let ang=(inverse?2:-2)*Math.PI/len;for(let i=0;i<n;i+=len)for(let j=0;j<len/2;j++){let c=Math.cos(ang*j),s=Math.sin(ang*j),u=i+j,v=u+len/2,vr=re[v]*c-im[v]*s,vi=re[v]*s+im[v]*c;re[v]=re[u]-vr;im[v]=im[u]-vi;re[u]+=vr;im[u]+=vi}}if(inverse){for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}}}
function fft2(re,im,n,inv){for(let y=0;y<n;y++){let r=re.slice(y*n,(y+1)*n),m=im.slice(y*n,(y+1)*n);fft(r,m,inv);re.set(r,y*n);im.set(m,y*n)}for(let x=0;x<n;x++){let r=Float64Array.from({length:n},(_,y)=>re[y*n+x]),m=Float64Array.from({length:n},(_,y)=>im[y*n+x]);fft(r,m,inv);for(let y=0;y<n;y++){re[y*n+x]=r[y];im[y*n+x]=m[y]}}}
function drawKspace(c,s){const n=64;if(!kData){let img=new Float64Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let dx=(x-32)/32,dy=(y-32)/32;let v=dx*dx/.72**2+dy*dy/.88**2<1?.65:0;if((dx+.23)**2/.19**2+(dy+.05)**2/.38**2<1)v=.2;if((dx-.22)**2/.15**2+(dy+.05)**2/.27**2<1)v=.88;if(dx*dx+((dy-.46)*2)**2<.018)v=1;img[y*n+x]=v}let re=img.slice(),im=new Float64Array(n*n);fft2(re,im,n,false);kData={img,re,im}}
 let re=kData.re.slice(),im=kData.im.slice(),mag=new Float64Array(n*n);let max=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){let i=y*n+x,rx=x<n/2?x:x-n,ry=y<n/2?y:y-n,keep=s.mode===2||(s.mode===0?Math.hypot(rx,ry)<=32*s.r/100:Math.hypot(rx,ry)>=32*s.r/100);mag[((y+n/2)%n)*n+(x+n/2)%n]=keep?Math.log1p(Math.hypot(re[i],im[i])):0;max=Math.max(max,mag[((y+n/2)%n)*n+(x+n/2)%n]);if(!keep){re[i]=0;im[i]=0}}fft2(re,im,n,true);
 const draw=(v,x0,scale,label)=>{txt(c,label,x0+96,34,colors.ink,15,'center',true);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=Math.round(255*Math.max(0,Math.min(1,scale(v[y*n+x]))));rect(c,x0+x*3,50+y*3,3.1,3.1,'rgb('+a+','+a+','+a+')')}};
 draw(kData.img,48,v=>v,'Eredeti fantom');draw(mag,284,v=>v/max,'Megtartott k-tér');draw(re,520,v=>Math.abs(v)*(s.mode===1?3:1),'Rekonstrukció');arrow(c,248,145,278,145);arrow(c,484,145,514,145);txt(c,s.mode===1?'A nagyfrekvenciás komponensek az éleket hangsúlyozzák.':'A középső komponensek nagy léptékű intenzitásokat őriznek meg.',380,285,colors.ink,14,'center');return s.mode===2?'A teljes k-tér inverz 2D FFT-je visszaállítja a fantomot.':s.mode===0?'Csak a kiválasztott központi térfrekvenciák maradnak: az élek elmosódnak.':'A központi alacsony frekvenciák hiányában az élek maradnak, az alapintenzitás eltűnik. (Az élek láthatósága kedvéért 3× értékfényesség.)';
}
function mountVisual(key,host){
 const def=VIZ[key];if(!def)return;const [title,desc,defs]=def, state={};
 host.innerHTML='<div class="visual-head"><span class="spark">∿</span><h2>'+title+'</h2></div><p class="sub">'+desc+'</p><div class="visual-stage"><canvas width="760" height="330" role="img" aria-label="'+title+' szemléltető ábrája"></canvas></div><div class="visual-controls"></div><div class="visual-result" aria-live="polite"></div>';
 const cv=host.querySelector('canvas'),controls=host.querySelector('.visual-controls'),result=host.querySelector('.visual-result'),c=cv.getContext('2d');
 function draw(){result.textContent=drawViz(key,c,state)}
 defs.forEach(d=>{state[d.key]=d.value;let label=document.createElement('label'),name=document.createElement('span');name.textContent=d.label;label.append(name);let input;if(d.options){input=document.createElement('select');d.options.forEach((v,i)=>{let opt=document.createElement('option');opt.value=i;opt.textContent=v;input.append(opt)});input.value=d.value}
 else{input=document.createElement('input');input.type='range';input.min=d.min;input.max=d.max;input.step=d.step;input.value=d.value;let out=document.createElement('output');out.textContent=fmt(d.value,2);label.append(out);input.addEventListener('input',()=>out.textContent=fmt(+input.value,2))}
 label.append(input);controls.append(label);input.addEventListener('input',()=>{state[d.key]=Number(input.value);draw()})});draw();
}
