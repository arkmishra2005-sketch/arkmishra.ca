'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)],on=(q,f)=>$(q).addEventListener('click',f);
const [roads,houses,parcels]=calgaryStudy;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const main=$('#city'),ctx=main.getContext('2d'),pins=all('.pin');
let W,H,K,cx,cy,C,S,T,Z,dx=0,dy=0,zoom=1,tilt=1,mode=1,seed=984;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const route=[[-64,31],[146,31],[344,30],[443,30],[475,31],[496,34],[590,61],[615,64],[634,65],[738,65]];
const len=[0];for(let i=1;i<route.length;i++)len.push(len[i-1]+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]));
const anchors=[[85,31],[390,118],[443,30],[535,152]];
function project(x,y,z=0){x-=327;y-=50;return [cx+K*(x*C+y*S),cy+K*((y*C-x*S)*T-z*Z)]}
function polygon(points,fill,color,width=1,closed=true){
 ctx.beginPath();ctx.moveTo(...points[0]);for(let j=1;j<points.length;j++)ctx.lineTo(...points[j]);if(closed)ctx.closePath();
 if(fill){ctx.fillStyle=fill;ctx.fill()}if(color){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
}
function land(pts,col,stroke,w){polygon(pts.map(p=>project(...p)),col,stroke,w)}
function line(pts,color,w){polygon(pts.map(p=>project(...p)),null,color,w*K,false)}
function rect(x,y,a,b,col){land([[x,y],[a,y],[a,b],[x,b]],col)}
const city=[],trees=[];
function box(x,y,w,d,h,type=0,rot=0,base=0){
 let co=Math.cos(rot),si=Math.sin(rot);
 let corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w*co/2-j*d*si/2,y+i*w*si/2+j*d*co/2]);
 city.push({x,y,w,d,h,type,base,corners})
}
function tree(x,y,size=4+rand()*3){trees.push([x,y,size])}
for(let [x,y,w,d,a] of houses){box(x,y,w,d,6+rand()*5,0,a);if(rand()>.45)tree(x+11,y-6,4+rand()*3)}
// Context blocks. The architectural volumes are interpreted from the phasing plan.
for(let [x,y,w,d,h] of [[36,-159,148,31,10],[16,-192,128,16,8],[91,-140,24,34,7],[301,-66,39,50,13],[291,-179,19,20,7],[22,149,93,36,11],[59,199,61,60,9],[5,309,86,31,12],[89,325,39,56,11],[687,-53,27,102,10],[355,-173,34,24,7],[587,-153,22,33,8],[-151,121,81,42,8],[-191,32,65,35,12],[-119,-51,31,76,13],[-184,-139,103,36,14],[-134,226,37,68,13],[-167,334,82,44,12]])box(x,y,w,d,h,1);
for(let i=0;i<19;i++)box(169+i*17,370,12,17,10);
for(let i=0;i<11;i++)box(502+i*15,365,10,16,9);
// Gateway & Oak and Olive
function block(x,y,w,d,h,type=2){box(x,y,w,d,h,type)}
block(-3,65,86,26,11);block(-21,63,43,19,36);block(18,63,30,19,28);block(95,65,74,26,12);block(102,64,46,20,30);
block(-3,-18,94,60,12);block(-22,-7,49,28,34);block(26,-15,18,53,29);block(96,-3,50,21,28);block(87,-40,20,66,30);
// Broadcast frontages
for(let x of [198,288]){
 block(x,1,78,25,13);block(x,3,68,18,33);block(x,61,78,28,12);block(x,62,68,20,28);
 block(x,108,75,19,22);block(x-28,141,19,49,22);block(x+28,141,19,49,22)
}
for(let x of [658,703]){block(x,-16,27,112,26);block(x,-89,26,33,26);block(x,131,26,87,27)}
block(602,111,21,58,19);block(683,216,68,28,14);
for(let x of [610,662,703])block(x,287,25,64,15);
for(let i=0;i<3;i++)for(let j=0;j<4;j++)block(376+i*43,201+j*24,30,14,14);
for(let [ax,ay,bx,by] of parcels[3].filter(r=>r.length>=4).map(r=>{let xx=r.map(p=>p[0]),yy=r.map(p=>p[1]);return [Math.min(...xx),Math.min(...yy),Math.max(...xx),Math.max(...yy)]})){
 if(ax>=150&&bx<=340&&ay>=190&&by<=330)box((ax+bx)/2,(ay+by)/2,(bx-ax)*.88,(by-ay)*.78,11,1)
}
// Proposal outlines: The Rise and the joint library / recreation concept.
for(const v of [[394,109,68,116,11],[378,76,28,39,61],[413,131,24,49,52],[386,150,35,19,37],[489,-9,74,60,20],[478,-2,48,48,29]])block(...v,3);
for(let i=0;i<58;i++){
 let x=-52+i*13.4,y=x<470?30:x>610?65:30+(x-470)*.25;
 if([147,344,443,634].every(p=>Math.abs(x-p)>10)){tree(x,y-10,5.6);tree(x,y+10,5.6)}
}
for(let i=0;i<42;i++){let x=-46+i*18.6;tree(x,-206+rand()*2,6+rand()*3);tree(x,329,5)}
for(let i=0;i<35;i++){let y=-194+i*14;tree(-49,y,6);tree(728,y,6)}
for(let i=0;i<170;i++){
 let x=456+rand()*162,y=76+rand()*236;
 if(((x-533)/60)**2+((y-153)/78)**2>1.02&&(y<180||x>506&&x<580)&&(x<588||y>145))tree(x,y,4+rand()*5)
}
for(let i=0;i<85;i++){let x=rand()*880-89;tree(x,-258-rand()*44,4+rand()*6)}
const palettes=[['#fefefe','#c9d6e4','#a8bdd3','#c9d7e5'],['#ffffff','#c4d5e9','#94acce','#abc3da'],['#578dfa','#2254db','#083b9e','#d5e6ff'],['#d4e7ffdc','#c2daf892','#accbfa91','#1a57c7']];
function blockDraw(o){
 const {x,y,h,type:t,corners}=o;let [u,v]=project(x,y);let limit=(Math.max(o.w,o.d)+h)*K;
 if(u < -limit||u>W+limit||v < -limit||v>H+limit)return;
 const colors=palettes[t],bt=corners.map(pt=>project(...pt)),top=bt.map(p=>[p[0],p[1]-h*Z*K]);
 if(t===3)ctx.setLineDash([4,3]);
 if(Z>.02)for(let i=0;i<4;i++){
  let j=(i+1)%4,a=bt[i],b=bt[j];
  if(a[0]<=b[0])continue;
  polygon([a,b,top[j],top[i]],colors[b[1]>a[1]?2:1],t===3?colors[3]:null,.95);
  if(t>=2&&K>.39){
   if(t===3)ctx.setLineDash([]);
   ctx.beginPath();let ht=Z*K*h;
   for(let z=4;z<h-1;z+=4){ctx.moveTo(a[0],a[1]-z*K*Z);ctx.lineTo(b[0],b[1]-z*K*Z)}
   if(t===2)for(let scale=6/Math.hypot(a[0]-b[0],a[1]-b[1])*K,f=scale;f<.995;f+=scale){
    let x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;ctx.moveTo(x,y);ctx.lineTo(x,y-ht)
   }
   ctx.lineWidth=t===3?.55:.57;ctx.strokeStyle=t===3?'#2054a693':'#d8edff99';ctx.stroke();
   if(t===3)ctx.setLineDash([4,3])
  }
 }
 polygon(top,colors[0],colors[3],t===3?1.3:t===2?.9:.5);
 if(t===3)ctx.setLineDash([]);
 if(t===2&&K>.42){
  polygon(top.map(([a,b])=>[u+(a-u)*.86,v-h*Z*K+(b-v+h*Z*K)*.78]),'#4279ec','#87b6ff',.68);
  let f=Math.min(4,K*4);ctx.fillStyle='#8cb6ff';ctx.fillRect(u-f*1.3,v-h*Z*K-f*.5,2*f,f)
 }
}
let lastTilt=null;
function render(){
 const mobile=W<=800, base=mobile?Math.min(W/1000,H/715):Math.min(W/1510,H/695);
 K=base*zoom; cx=W*(mobile?.485:.681)+dx;cy=H*(mobile?.502:.497)+dy;
 C=Math.cos(.46*tilt);S=Math.sin(.46*tilt);T=1-.37*tilt; Z=.82*tilt;
 ctx.clearRect(0,0,W,H);ctx.lineJoin='round';ctx.lineCap='round';
 let grid='#c6d6e565';
 for(let n=-1300;n<=1780;n+=50){line([[n,-1300],[n,1300]],grid,.75);line([[-1450,n],[1910,n]],grid,.75)}
 for(let f of parcels[3])land(f,'#e1e9f1','#c3d2e0',.62);
 for(let [width,p] of roads)line(p,'#c4d3e296',width+2.2);
 for(let [width,p] of roads)line(p,'#ffffff',width);
 for(let [width,p] of roads)if(width===13)line(p,'#d6dfeb',.85)
 // Park, paths and the storm pond
 land([[453,46],[483,46],[594,77],[594,147],[625,150],[626,181],[582,181],[587,325],[501,325],[501,186],[452,186]],'#acdaba','#8abfa9',1);
 let lake=[[503,85],[568,138],[568,158],[581,184],[566,210],[534,221],[497,178],[478,151],[494,120],[496,99],[503,85]];
 line([[470,59],[464,163],[503,210],[525,235],[525,320]],'#f7ffef',4);
 line([[615,169],[577,167],[585,190],[567,219],[525,235],[568,296],[535,322]],'#f7ffef',5);
 line([[493,63],[578,124],[577,167]],'#f7ffef',4);
 line([[591,145],[572,120],[493,63],[464,109],[479,133]],'#f8fff9',3);
 land(lake,'#60bde0','#f5fffb',2.7);line([[502,99],[493,130],[483,149],[510,188],[533,211]],'#a8e8ff',2);
 rect(511,239,557,263,'#85c899');rect(106,-110,136,14,'#b8dbbf');
 // Quiet ground shadows followed by depth-sorted facades.
 if(lastTilt!==tilt){city.sort((a,b)=>(a.y-b.y)*C-(a.x-b.x)*S+(a.h-b.h)*.42);lastTilt=tilt}
 if(Z>0)for(let ob of city){
 let [x,y]=project(ob.x,ob.y);if(x<-120||y<-120||x>W+120||y>H+120)continue;
 let ps=ob.corners.map(p=>project(...p)),d=ob.h*K*.68*Z;polygon([ps[0],ps[1],[ps[1][0]+d,ps[1][1]+d*.65],[ps[2][0]+d,ps[2][1]+d*.65],[ps[3][0]+d,ps[3][1]+d*.65],ps[3]],ob.type>1?'#21478031':'#58759128');
 }
 for(let obj of city)blockDraw(obj);
 for(let [x,y,r] of trees){
  let [a,b]=project(x,y,4);if(a<0||b<0||a>W||b>H)continue;let active=x>-55&&x<733&&y>-222&&y<336;
  r*=K;ctx.beginPath();ctx.ellipse(a+r*.8,b+r*.8,r*1.1,r*.75,-.25,0,Math.PI*2);ctx.fillStyle='#224d6c1a';ctx.fill();ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fillStyle=active?'#70ad9b':'#c3d5d9';ctx.fill();ctx.beginPath();ctx.arc(a-r*.21,b-r*.26,r*.78,0,Math.PI*2);ctx.fillStyle=active?'#a0d4b6':'#e1ece9';ctx.fill()
 }
 function roadLabel(x,y,angle,name){
 ctx.save();ctx.translate(...project(x,y));ctx.rotate(angle);ctx.font='700 '+Math.max(10,Math.min(14,K*13))+'px Manrope';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#fafcff';ctx.strokeText(name,0,0);ctx.fillStyle='#59718e';ctx.fillText(name,0,0);ctx.restore()
 }
 let rot=Math.atan2(-S*T,C);
 if(!mobile||zoom>1.28){roadLabel(221,-228,rot,'OLD BANFF COACH RD SW');roadLabel(208,343,rot,'8A AVE SW')}
 roadLabel(-69,165,Math.atan2(C*T,S),'85 ST SW');roadLabel(745,-46,Math.atan2(C*T,S),'77 ST SW');
 document.querySelector('.north').style.transform='rotate('+Math.atan2(-S,C*T)+'rad)';
 let path=route.map(p=>project(...p).join(',')).join('L');
 $('#pathOutline').setAttribute('d','M'+path);$('#pathTrack').setAttribute('d','M'+path);
 let h=mobile?[42,79,60,23]:[72,84,88,30];
 pins.forEach((el,i)=>{
 let [a,b]=project(...anchors[i]),w=el.offsetWidth/2,top=i%2===0;
 let off=h[i]*(.85+.15*tilt);
 if(mobile&&i===3) a+=6;
 if(i===1&&W<1120)off+=12;
 if(i===0&&mobile)off-=6;
 el.style.left=a+'px';el.style.top=b+'px';el.style.setProperty('--h',off+'px');
 el.style.visibility=(!mobile&&a-w<W*.37)||a<w+3||a>W-w-3||b<(top?off+38:8)||b>H-(top?5:off+37)?'hidden':'visible'
 });
 move();$('#plus').disabled=zoom>=2;$('#minus').disabled=zoom<=.8;
}
function resize(){
 let dpi=Math.min(window.devicePixelRatio,2);W=main.clientWidth;H=main.clientHeight;
 main.width=Math.round(W*dpi);main.height=Math.round(H*dpi);ctx.setTransform(dpi,0,0,dpi,0,0);dx=dy=0;render()
}
function move(){
 let metres=+$('#distance').value,f=metres/810,target=f*len.at(-1),i=1;
 while(i<route.length-1&&target>len[i])i++;
 let p=route[i-1],q=route[i],part=(target-len[i-1])/(len[i]-len[i-1]),pt=project(p[0]+(q[0]-p[0])*part,p[1]+(q[1]-p[1])*part);
 $('#walker').setAttribute('transform','translate('+pt.join(' ')+')');
 $('#pathDone').setAttribute('d','M'+[...route.slice(0,i).map(a=>project(...a)),pt].map(a=>a.join(',')).join('L'));
 $('.meter').style.setProperty('--amount',f*100+'%');$('#metres').textContent=metres;
 $('#distance').setAttribute('aria-valuetext',metres+' metres from 85 Street');
 all('.ticks i').forEach(i=>i.classList.toggle('on',parseFloat(i.style.getPropertyValue('--p'))<=100*f))
}

const notes=[
['Broadcast Ave','Street design','The developer describes 20-foot sidewalks, about 6.1 m. The space left for walking depends on how shops use that width.','The developer describes a 20 ft sidewalk with space for walking and cycling. That is about 6.1 m across. A café terrace, a bike rack and a queue at a door can change how much room is left to pass.','Measure the narrowest clear path on each block.','Street illustration · West District','https://hellowestdistrict.com/'],
['The Rise','Proposed housing','Alberta anticipates more than 550 homes here. The corner matters because it could put shops directly on the walk to the park.','Alberta lists The Rise as proposed, with a preliminary estimate of more than 550 homes and space for shops and restaurants. Along 81 St, the placement of a garage ramp could matter as much to a walker as the number of apartments above it.','Check where vehicles cross the sidewalk on the permit drawings.','Street concept · West District, February 2025, slide 30','https://majorprojects.alberta.ca/details/The-Rise-Apartments-West-District/12112'],
['YMCA + Library','Design complete · Funding pending','The proposed facility puts a pool and a public library at Broadcast and 80 St. Radio Park is across the street.','YMCA Calgary describes 60,000 sq ft of recreation space and a 9,000 sq ft library, with over 200 underground parking stalls. Detailed design finished in summer 2026. Construction depends on funding.','Trace the route from the library entrance to the park. Where does it meet the drop-off lane?','Proposed exterior · YMCA Calgary / GEC Architecture','https://www.ymcacalgary.org/westdistrict'],
['Radio Park','Opened September 2025','An 8.4-acre park brings play space, paths and stormwater storage to the same block. It is a destination people can already walk to.','Calgary celebrated the opening of Radio Park on September 20, 2025. Its 8.4 acres include a playground, an amphitheatre and paths around a storm pond. The pond gives the walk a destination while the surrounding buildings are still taking shape.','Compare the direct route to the playground with the route around the pond.','Storm pond at Radio Park · West District','https://www.calgary.ca/content/dam/www/programs-services/city-planning/parks-projects-and-developments/2025-imagine-parks-annual-monitoring-report.pdf#page=15']
];
const tour=[
 'A café terrace can make a sidewalk lively. How much clear space does it leave?',
 'More than 550 homes are proposed beside this stretch of Broadcast.',
 'A proposed library and recreation centre would bring two destinations to one corner.',
 'The path around the storm pond makes Radio Park a place to linger.'
];
let tourStep=-1;
function visit(n){
 if(n===tourStep)return;
 tourStep=n;
 select(n);$('#detail').classList.add('tour');
 $('#insight').textContent=tour[n];
 let img=all('.photos img')[n].cloneNode(false);img.hidden=false;img.loading="eager";
 $('#detail').prepend(img)
}
let selected=-1, playing=false,start=0,frame=0;
function stop(){
 playing=false;cancelAnimationFrame(frame);$('#play use').setAttribute('href','#iPlay');$('#play strong').textContent=+$('#distance').value>=810?'Replay walk':+$('#distance').value>0?'Resume walk':'Play the walk'
}
function clock(t){
 if(!playing)return;$('#distance').value=Math.min(810,Math.round((t-start)*810/20000));move();const m=+$('#distance').value;
 visit(m<305?0:m<488?1:m<596?2:3);
 if(m===810)stop();else frame=requestAnimationFrame(clock)
}
on('#play',()=>{
 if(playing)return stop();
 select(-1);if(zoom!==1||dx||dy){dx=dy=0;zoom=1;render()}
 if(+$('#distance').value>=810)$('#distance').value=0;
 playing=true;start=performance.now()-Number($('#distance').value)*20000/810;$('#play use').setAttribute('href','#iPause');$('#play strong').textContent='Pause walk';frame=requestAnimationFrame(clock)
});
$('#distance').oninput=()=>{stop();select(-1);if(dx||dy||zoom!==1){dx=dy=0;zoom=1;render()}else move()};
function select(i){
 if(!playing)tourStep=-1;
 $('#detail img')?.remove();$('#detail').classList.remove('tour');
 selected=i;$('#detail').hidden=i===-1;
 pins.forEach((p,n)=>p.setAttribute('aria-pressed',n===i));
 if(i<0)return;
 if(!playing)stop();let [name,state,copy]=notes[i];$('#status').textContent=state;$('#place').textContent=name;$('#insight').textContent=copy;
 $('#detail a').onclick=()=>{stop();chapter(i)}
}
pins.forEach((btn,i)=>{btn.insertAdjacentHTML('beforeend','<i></i>');btn.onclick=()=>{stop();select(selected===i?-1:i)}});
on('#detail .x',()=>{stop();pins[selected]?.focus({preventScroll:true});select(-1)});
let cam;
function changeView(v){
 cancelAnimationFrame(cam);let from=tilt,init=performance.now();mode=v;
 dx=dy=0;$('#plan').setAttribute('aria-pressed',!v);$('#oblique').setAttribute('aria-pressed',!!v);
 function next(t){let n=reduced.matches?1:Math.min((t-init)/600,1);tilt=from+(mode-from)*(.5-.5*Math.cos(n*Math.PI));render();if(n<1)cam=requestAnimationFrame(next)}
 cam=requestAnimationFrame(next)
}
on('#oblique',()=>changeView(1));on('#plan',()=>changeView(0));
on('#plus',()=>{zoom=Math.min(zoom+.25,2);render()});on('#minus',()=>{zoom=Math.max(zoom-.25,.8);render()});
on('#fit',()=>{dx=dy=0;zoom=1;select(-1);render()});
let drag=null,pending=false;main.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;main.setPointerCapture(e.pointerId);drag=[e.clientX-dx,e.clientY-dy]};
main.onpointermove=e=>{if(!drag||!e.buttons||!main.hasPointerCapture(e.pointerId))return;dx=Math.max(-W*.25,Math.min(W*.25,e.clientX-drag[0]));dy=Math.max(-H*.4,Math.min(H*.4,e.clientY-drag[1]));if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;render()})}};
main.onpointercancel=main.onpointerup=main.onlostpointercapture=()=>drag=null;
const toPath=pts=>'M'+pts.map(p=>p.join(' ')).join('L');
function drawSheet(id,index){
 let after=index===3,d=$('#'+id),ink=after?'#e8f5ff':'#284163';
 let paths=parcels[index].map(f=>{
 let x=f.map(a=>a[0]),y=f.map(a=>a[1]),w=Math.max(...x)-Math.min(...x),h=Math.max(...y)-Math.min(...y),fill=after?(w*h<300?'#669eff':w*h<3200?'#3973dc':'#1a52ac'):(w*h<3200?'#afc3d8':'#c8d7e7');
 return '<path d="'+toPath(f)+'Z" fill="'+fill+'" stroke="'+(after?'#b6ddff':'#6a88a6')+'" stroke-width=".85"/>'
 }).join('');
 let lab=(x,y,l,a=0,size=12)=>'<text font-size="'+size+'" text-anchor="middle" transform="translate('+x+' '+y+') rotate('+a+')" font-weight="700" stroke="'+(after?'#0b3987':'#e6f0fa')+'" stroke-linejoin="round" stroke-width="4" paint-order="stroke" fill="'+ink+'">'+l+'</text>';
 d.innerHTML=paths+'<path d="'+toPath(route)+'" fill="none" stroke="'+(after?'#95edff':'#175ad5')+'" stroke-width="3.2" stroke-dasharray="8 5"/><rect x="150" y="190" width="190" height="140" fill="#fbbb2e" fill-opacity=".16" stroke="'+(after?'#ffe69a':'#99640b')+'" stroke-width="2.4"/><g class="distLabels">'+lab(338,-222,'OLD BANFF COACH RD SW')+lab(-64,68,'85 ST SW',-90)+lab(738,68,'77 ST SW',90)+lab(248,21,'BROADCAST AVE SW')+lab(244,352,'STUDY BLOCK')+'</g><g class="blockLabels">'+lab(245,183,'8 AVE SW',0,5)+lab(245,339,'8A AVE SW',0,5)+lab(141,260,'83 ST SW',-90,5)+lab(350,260,'81 ST SW',90,5)+'</g>';
}
drawSheet('before',0);drawSheet('after',3);
let full=true,sweeping=false,anim,fitAnim;
function viewScope(isWide){
 full=isWide;$('#wide').setAttribute('aria-pressed',full);$('#block').setAttribute('aria-pressed',!full);$('.compare').classList.toggle('focused',!full);
 cancelAnimationFrame(fitAnim);
 let t0=performance.now(),xs=$('#before').getAttribute('viewBox').split(' ').map(Number),goal=full?[-108,-252,892,628]:[115,165,260,190];
 function update(t){let p=reduced.matches?1:Math.min(1,(t-t0)/650);let arr=xs.map((x,i)=>x+(goal[i]-x)*(.5-.5*Math.cos(Math.PI*p)));all('.sheet').forEach(d=>d.setAttribute('viewBox',arr.join(' ')));if(p<1)fitAnim=requestAnimationFrame(update)}
 fitAnim=requestAnimationFrame(update)
}
on('#wide',()=>viewScope(true));on('#block',()=>viewScope(false));
function split(n){$('.compare').style.setProperty('--split',n+'%');$('#divide').value=n;$('#divide').setAttribute('aria-valuetext',Math.round(n)+'% in 2014, '+(100-Math.round(n))+'% in 2026');$('.left').style.visibility=n<12?'hidden':'visible';$('.right').style.visibility=n>88?'hidden':'visible'}
function halt(){sweeping=false;cancelAnimationFrame(anim);$('.sweep span').textContent='Animate change';$('.sweep use').setAttribute('href','#iPlay')}
on('.sweep',()=>{if(sweeping)return halt();let begin=performance.now(),x=+$('#divide').value;sweeping=true;$('.sweep span').textContent='Pause change';$('.sweep use').setAttribute('href','#iPause');
 function sweep(t){let n=(t-begin)/1000,e=(a,b,k)=>a+(b-a)*(.5-.5*Math.cos(Math.PI*k));split(n<1.1?e(x,100,n/1.1):n<1.8?100:n<5.8?e(100,0,(n-1.8)/4):0);if(n<5.8)anim=requestAnimationFrame(sweep);else halt()}
 anim=requestAnimationFrame(sweep)
});
$('#divide').oninput=e=>{halt();split(+e.target.value)};split(42);
$('#chapters').innerHTML=notes.map(([name,st,tip,desc,ask,credit,href],i)=>'<div class="chapter"><button aria-expanded="false" aria-controls="text'+i+'">'+name+'</button><div id="text'+i+'" hidden><span class="kicker">'+st+'</span><p>'+desc+'</p><p><strong>Field check</strong> · '+ask+'</p><a class="text" href="'+href+'">View source</a><a href="#district" class="text maplink">Show on map</a></div></div>').join('');
let current=0;
function chapter(idx){
 current=idx;
 all('.chapter').forEach((d,i)=>{let active=i===idx;d.querySelector('button').setAttribute('aria-expanded',active);d.querySelector('div').hidden=!active;all('.photos img')[i].hidden=!active});
 $('figcaption').textContent=notes[idx][5];
}
all('.chapter>button').forEach((c,i)=>c.onclick=()=>{let same=current===i;if(same){let expanded=c.getAttribute('aria-expanded')==='true';c.setAttribute('aria-expanded',!expanded);c.nextElementSibling.hidden=expanded;return}chapter(i);if(innerWidth<=800)$('figure').scrollIntoView({block:'start'})});
all('.maplink').forEach((c,i)=>c.onclick=()=>{dx=dy=0;zoom=1;render();select(i)});
chapter(0);
all('a[href^="https"]').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
let source=$('#sources');all('.sources').forEach(b=>b.onclick=()=>{stop();halt();source.showModal();source.scrollTop=0});
on('#sources .x',()=>source.close());source.addEventListener('click',e=>{if(e.clientX<source.getBoundingClientRect().left)source.close()});
const menu=()=>{let open=$('nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',open);$('#menu').setAttribute('aria-label',open?'Close navigation':'Open navigation')};
on('#menu',menu);all('nav a').forEach(a=>a.onclick=()=>{if($('nav').classList.contains('open'))menu()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!source.open){stop();select(-1);if($('nav').classList.contains('open'))menu()}});
function active(){
 if(playing&&$('#scrub').getBoundingClientRect().bottom<0)stop();
 let n=$('#notes').getBoundingClientRect().top<innerHeight*.38?2:$('#change').getBoundingClientRect().top<innerHeight*.38?1:0;
 all('nav a').forEach((a,i)=>{if(i===n)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
addEventListener('scroll',active,{passive:true});active();new ResizeObserver(resize).observe(main);resize();document.fonts.ready.then(()=>{if(!reduced.matches && !location.hash && mode===1){tilt=.18;changeView(1)}else render()})
