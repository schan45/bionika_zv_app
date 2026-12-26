/* Newly authored schematic, educational visualizations. No clinical prediction. */
window.mountAdditionalVisual = function(id,host) {
 if(!host || !['e1','k1','k2'].includes(id))return;
 host.hidden=false;
 const models={
  e1:{title:'EOG: a szem mint forgó elektromos dipólus',intro:'Forgasd el a szem egyszerűsített dipólusát. A szaruhártya felőli oldal pozitív, a retina felőli oldal relatíve negatív. A két oldalsó elektród különbségi jele megváltozik.',min:-60,max:60,step:1,value:20,label:'Tekintés iránya (°)'},
  k1:{title:'Fotoelektromos elnyelődés és Compton-szórás',intro:'Válts a két kölcsönhatás között: az elsőben a beeső foton megszűnik, a másodikban kisebb energiájú és más irányú foton folytatja az útját. A modell nem méretarányos.',min:20,max:150,step:1,value:80,label:'Beeső foton energiája (keV)'},
  k2:{title:'Hounsfield-skála: a csillapítás átalakítása',intro:'Változtasd a lineáris csillapítási együtthatót. A HU relatív érték: a víz 0, a levegő −1000. Itt rögzített, szemléltető referenciaértékekkel számolunk.',min:0.0002,max:0.5,step:0.0002,value:0.2,label:'Lineáris csillapítási együttható (1/cm)'}
 };
 const m=models[id];
 host.innerHTML='<div class="label">Új interaktív szemléltetés · saját modell</div><h2>'+m.title+'</h2><p>'+m.intro+'</p>'+(id==='k1'?'<div class="extra-controls"><button class="outline" type="button" data-kind="photo" aria-pressed="true">Fotoelektromos</button><button class="outline" type="button" data-kind="compton" aria-pressed="false">Compton</button></div>':'')+'<div class="extra-controls"><label for="extraRange">'+m.label+': <output id="extraValue"></output></label><input id="extraRange" type="range" min="'+m.min+'" max="'+m.max+'" step="'+m.step+'" value="'+m.value+'"></div><canvas width="740" height="340" aria-label="'+m.title+'"></canvas><p id="extraReadout"></p>';
 const c=host.querySelector('canvas').getContext('2d'),input=host.querySelector('input'),out=host.querySelector('#extraValue'),read=host.querySelector('#extraReadout');let kind='photo';
 const C={ink:'#153b49',a:'#168878',b:'#d47730',grid:'#c2d6d5'};
 function line(x1,y1,x2,y2,stroke=C.ink,width=2){c.beginPath();c.strokeStyle=stroke;c.lineWidth=width;c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
 function text(str,x,y,align='left',size=17,col=C.ink){c.font='600 '+size+'px Arial';c.fillStyle=col;c.textAlign=align;c.fillText(str,x,y)}
 function dot(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();}
 function arrow(x1,y1,x2,y2,color=C.a){line(x1,y1,x2,y2,color,3);let a=Math.atan2(y2-y1,x2-x1);line(x2,y2,x2-13*Math.cos(a-.5),y2-13*Math.sin(a-.5),color,3);line(x2,y2,x2-13*Math.cos(a+.5),y2-13*Math.sin(a+.5),color,3)}
 const fmt=(n,d=1)=>n.toLocaleString('hu-HU',{maximumFractionDigits:d});
 function draw(){
  let v=+input.value;out.textContent=fmt(v,id==='k2'?4:0);c.clearRect(0,0,740,340);c.fillStyle='#f6faf8';c.fillRect(0,0,740,340);
  if(id==='e1'){
   let a=v*Math.PI/180,x=370,y=140,r=88;dot(x,y,r,'#d7e8e5');c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=C.ink;c.lineWidth=2;c.stroke();
   let px=x+Math.sin(a)*r*.85,py=y-Math.cos(a)*r*.85,nx=x-Math.sin(a)*r*.85,ny=y+Math.cos(a)*r*.85;dot(px,py,22,C.b);dot(nx,ny,22,'#4567a0');text('+',px,py+7,'center',23,'white');text('−',nx,ny+7,'center',23,'white');arrow(nx,ny,px,py,C.ink);
   dot(170,y,12,C.a);dot(570,y,12,C.a);text('Bal elektród',170,110,'center');text('Jobb elektród',570,110,'center');
   line(170,250,570,250,C.grid,3);line(370,230,370,270,C.ink,1);const rel=Math.sin(a);line(370,250,370+rel*180,250,rel<0?'#4567a0':C.b,12);text('Relatív Ujobb − Ubal',370,306,'center');
   read.textContent='Szemléltető relatív különbség: '+fmt(rel,2)+' (normalizált; nem mV).';
  } else if(id==='k1'){
   const E=v,center=[370,160];arrow(65,160,320,160,C.b);text('Beeső foton: '+fmt(E,0)+' keV',65,138);
   c.beginPath();c.arc(...center,38,0,Math.PI*2);c.strokeStyle='#8faeaa';c.lineWidth=2;c.stroke();dot(...center,12,C.a);text('elektron',370,219,'center');
   if(kind==='photo'){
    const binding=10,K=Math.max(0,E-binding);arrow(385,150,620,66,C.a);text('Kilökött elektron',550,47,'center');text('E − Eₖ = '+fmt(K)+' keV',560,105,'center');
    text('A foton elnyelődik',370,284,'center',20);
    read.textContent='Szemléltető kötési energia: 10 keV; az elektron kinetikus energiája '+fmt(K)+' keV. A maradék a kötési energia.';
   }else{
    const theta=Math.PI/3,Es=E/(1+E/511*(1-Math.cos(theta))),K=E-Es;arrow(385,145,600,40,C.b);arrow(385,174,600,259,C.a);text('Szórt foton: '+fmt(Es)+' keV',570,27,'center');text('Visszalökött e⁻: '+fmt(K)+' keV',567,290,'center');text('Szög: 60°',370,238,'center');
    read.textContent='Szabad, nyugvó elektronon, 60°-os szórásnál: E′ = '+fmt(Es)+' keV; átadott energia ≈ '+fmt(K)+' keV.';
   }
  }else{
   const muw=.2,mua=.0002,hu=1000*(v-muw)/(muw-mua),xmin=-1000,xmax=1502,x=n=>75+590*(n-xmin)/(xmax-xmin);
   line(75,172,665,172,C.ink,3);for(const n of [-1000,-500,0,500,1000,1500]){let xx=x(n);line(xx,165,xx,190,C.ink,2);text(n,xx,213,'center',15)}
   dot(x(-1000),172,7,'#4567a0');text('levegő',x(-1000),143,'center',15);dot(x(0),172,7,C.a);text('víz',x(0),143,'center',15);let xx=Math.max(75,Math.min(665,x(hu)));arrow(xx,79,xx,159,C.b);text('Mért HU: '+fmt(hu,0),370,63,'center',21);
   text('HU = 1000 · (μ − μvíz) / (μvíz − μlevegő)',370,278,'center',20);
   read.textContent='A csillapítási együttható értékéből számolt HU: '+fmt(hu,0)+'. A skála szemléltető.';
  }
 }
 input.oninput=draw;host.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;host.querySelectorAll('[data-kind]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()});draw();
};
