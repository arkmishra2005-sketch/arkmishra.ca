(()=>{
'use strict'
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const info=[
 ['YLW Airport','Step off a flight with a suitcase. How far is the walk to the platform? A terminal connection still needs a route across airport access roads.'],
 ['UBCO','Can someone roll a suitcase from the platform to a lecture hall? The climb from the trail needs a grade check and a step-free route.'],
 ['Sexsmith','An optional stop for nearby workplaces. Test whether early-shift workers could reach the platform across Highway 97 before adding another stop.'],
 ['McCurdy','At the edge of Rutland, place the crossing where cyclists and early-shift workers can reach both sides of the corridor.'],
 ['Enterprise','Near Highway 33, the line turns towards Midtown. A protected crossing here could link the trail with the streets leading into Rutland.'],
 ['Dilworth','Orchard Park sits south of the trail. Walk the route from the platform to the mall and count the streets and turning lanes a rider has to cross.'],
 ['Spall','The corridor narrows around the proposed Clement connection. Check where a platform, a road and the trail could cross without cutting one another off.'],
 ['Gordon','A stop here could bring the North End closer to downtown. Check which blocks have a continuous sidewalk to the platform.'],
 ['North End','Can new homes open onto a short walking route to the platform? A long industrial block can put the nearest entrance on the wrong side.'],
 ['Waterfront','An optional stop near the lake. Protect the public promenade and compare walking access with North End before keeping both stops.'],
 ['Downtown Central','Walk to Bernard Avenue from Queensway. This is the end of the core line. The westward extension follows the William R. Bennett Bridge on a separate crossing.'],
 ['Westside','The first possible landing beyond the lake. A stop depends on the slopes, the highway interchange and planning with Westbank First Nation.'],
 ['Boucherie','The climb from the waterfront shapes this stop. A route that looks short on a map can feel very different on the ride home uphill.'],
 ['Westbank Central','The western terminus would put the line in central Westbank. Place the exit where people can walk straight to shops and homes without doubling back.']
]
const labels=['YLW Airport','UBCO','Sexsmith','McCurdy','Enterprise','Dilworth','Spall','Gordon','North End','Waterfront','Downtown','Westside','Boucherie','Westbank']
const basin=$('#basin'),canvas=$('#terrain'),ctx=canvas.getContext('2d'),image=new Image(),jump=$('#jump'),slider=$('#seek'),playBtn=$('#play')
const stops=geo.stops,pin=[],seconds=[3.8,5,4.6,3.1,3.1,3.3,3.6,3.0,2.7,2.9,7,5.6,6.8]
let w,h,dpr,active=-1,pos=0,playing=false,follow=false,expanded=false,speed=1,leg=0,time=0,frame=0,last=0,inView=false
let camera=null
function smooth(pts){
 const line=[pts[0]]
 for(let i=1;i<pts.length-1;i++){
 const a=pts[i-1],b=pts[i],c=pts[i+1],cut=Math.min(19,dist(a,b)*.34,dist(b,c)*.34)
 const p=lerp(b,a,cut/dist(a,b)),q=lerp(b,c,cut/dist(b,c))
 for(let j=0;j<=6;j++){let t=j/6;line.push(lerp(lerp(p,b,t),lerp(b,q,t),t))}
 }
 line.push(pts.at(-1));return line
}
const path=smooth(geo.rail),trail=smooth(geo.trail),lengths=[0]
for(let i=1;i<path.length;i++)lengths.push(lengths.at(-1)+dist(path[i],path[i-1]))
function nearest(s){
 let best=Infinity,len=0
 for(let i=1;i<path.length;i++){
 let a=path[i-1],b=path[i],dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((s[0]-a[0])*dx+(s[1]-a[1])*dy)/(dx*dx+dy*dy),0,1),d=dist(lerp(a,b,t),s)
 if(d<best){best=d;len=mix(lengths[i-1],lengths[i],t)}
 }
 return len
}
const miles=stops.map(nearest)
function point(s){
 let i=lengths.findIndex(v=>v>=s)
 if(i<=0)i=i===0?1:lengths.length-1
 return lerp(path[i-1],path[i],(s-lengths[i-1])/(lengths[i]-lengths[i-1]))
}
function section(a,b){return [point(a),...path.filter((p,i)=>lengths[i]>a&&lengths[i]<b),point(b)]}
const coords=miles.map(point),main=section(miles[1],miles[10]),air=section(0,miles[1]),west=section(miles[10],miles.at(-1))
const short={0:'YLW Airport',1:'UBCO',4:'Enterprise',8:'North End',10:'Downtown',13:'Westbank'}
info.forEach(([name],i)=>{
 const opt=new Option(String(i+1).padStart(2,'0')+'   '+name,i);jump.add(opt)
 const btn=document.createElement('button');btn.innerHTML='<span>'+labels[i]+'</span>';btn.setAttribute('aria-label','Inspect '+name)
 btn.addEventListener('click',()=>seek(i));$('#stations').append(btn);pin.push(btn)
 const tick=document.createElement('i');tick.style.left=i/13*100+'%';$('#ticks').append(tick)
 const link=document.createElement('button');link.style.left=tick.style.left;link.title=name;link.setAttribute('aria-label','Show '+name+' on map')
 if(i in short){link.className='keyStop';link.innerHTML='<span>'+short[i]+'</span>'}
 link.onclick=()=>openAt(i,false);$('#strip').append(link)
})
function update(){
 let id=Math.round(pos)
 slider.value=pos;slider.setAttribute('aria-valuetext',pos===id?info[id][0]:info[Math.floor(pos)][0]+' to '+info[Math.ceil(pos)][0])
 $('.scrub').style.setProperty('--pct',pos/13*100+'%')
 $('#prev').disabled=pos<=0;$('#next').disabled=pos>=13
 if(id===active)return
 active=id;jump.value=id;$('#stopName').textContent=info[id][0];$('#text').textContent=info[id][1]
 $('#stopID').textContent='Stop '+String(id+1).padStart(2,'0')+' / 14'
 $('#phase').textContent=(id===0?'Phase 2':id<11?'Phase 1':'Phase 3')+([2,9,11].includes(id)?' · Optional':'')
 pin.forEach((btn,i)=>{btn.classList.toggle('current',i===id);btn.setAttribute('aria-pressed',String(i===id))})
}
function toggle(state){
 playing=state;playBtn.querySelector('use').setAttribute('href',state?'#pause':pos>=13?'#replay':'#go')
 playBtn.setAttribute('aria-label',state?'Pause route':pos>=13?'Replay route':'Play route');last=0;request()
}
function seek(v,play=false){
 pos=clamp(v,0,13);leg=Math.floor(pos)
 time=leg>=13?0:pos===leg?0:1.25+seconds[leg]*Math.acos(1-2*(pos-leg))/Math.PI
 update();toggle(play&&pos<13);request()
}
// Trace the unbuilt alignment on its first entrance without taking over page scrolling.
let reveal=reduced.matches?1:0
function trace(){
 const b=basin.getBoundingClientRect()
 reveal=Math.max(reveal,clamp((innerHeight-b.top)/Math.min(b.height*.74,innerHeight*.5),0,1))
 if(reveal>=1)window.removeEventListener('scroll',trace)
 request()
}
window.addEventListener('scroll',trace,{passive:true})
function trackMode(on){follow=on;$('#follow').setAttribute('aria-pressed',String(on));request()}
function openAt(i,run){
 reveal=1
 trackMode(run&&!reduced.matches);seek(i,run)
 const el=$('.mapBox');const top=el.getBoundingClientRect().top+window.scrollY;const room=window.innerHeight-$('header').offsetHeight-16;window.scrollTo({top:Math.max($('#route').getBoundingClientRect().top+window.scrollY-$('header').offsetHeight,top-$('header').offsetHeight-8-Math.max(0,room-el.offsetHeight)*.55),behavior:reduced.matches?'instant':'smooth'})
}
$('#ride').onclick=e=>{e.preventDefault();openAt(0,true)}
$('#cross').onclick=e=>{e.preventDefault();openAt(10,true)}
$('#prev').onclick=()=>seek(Math.ceil(pos)-1)
$('#next').onclick=()=>seek(Math.floor(pos)+1)
playBtn.onclick=()=>{if(pos>=13)seek(0,true);else toggle(!playing)}
$('#speed').onclick=e=>{speed=speed===1?2:speed===2?4:1;e.currentTarget.textContent=speed+'×'}
$('#follow').onclick=()=>trackMode(!follow)
jump.onchange=()=>seek(+jump.value)
slider.oninput=()=>seek(+slider.value)
for(let el of document.querySelectorAll('.layers input'))el.onchange=()=>{request()}
function big(){
 expanded=!expanded;document.body.classList.toggle('big',expanded)
 $('#expand').setAttribute('aria-pressed',expanded);$('#expand').setAttribute('aria-label',expanded?'Exit expanded map':'Expand map')
 $('#expand svg path').setAttribute('d',expanded?'M4 9h5V4M20 9h-5V4M20 15h-5v5M4 15h5v5':'M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5')
 document.querySelectorAll('header,main>section:not(#route),.lineStrip,footer,#route>:not(.mapBox)').forEach(el=>el.inert=expanded)
 $('#expand').focus({preventScroll:true});request()
}
$('#expand').onclick=big
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded)big()})
new ResizeObserver(()=>{w=basin.clientWidth;h=basin.clientHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);camera=null;request()}).observe(basin)
new IntersectionObserver(([e])=>{inView=e.isIntersecting;last=0;request()}).observe(basin)
document.addEventListener('visibilitychange',()=>{last=0;request()})
function request(){if(!frame)frame=requestAnimationFrame(draw)}
function xy(p){return [(p[0]-camera[0])*camera[2]+w*.5,(p[1]-camera[1])*camera[2]+h*.5]}
function stroke(points,color,width,dash=[],offset=0){
 ctx.beginPath();points.forEach((p,i)=>{let [x,y]=xy(p);ctx[i?'lineTo':'moveTo'](x,y)})
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.lineDashOffset=offset;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0
}
function circle(x,y,r,c,l=0,s=''){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()
 if(l){ctx.lineWidth=l;ctx.strokeStyle=s;ctx.stroke()}
}
const labelPrefs=[[-1,-1],[-1,0],[-1,0],[1,-1],[1,0],[1,1],[0,1],[0,-1],[0,-1],[-1,-1],[-1,1],[-1,-1],[-1,-1],[1,0]]
const placement=[[1,0],[-1,0],[0,-1],[0,1],[1,-1],[-1,1],[-1,-1],[1,1]]
function labelsAt(){
 // Place higher-priority anchors first, then omit minor labels when callouts would collide.
 const size=w<530?12:w<800?13:14,pts=coords.map(xy)
 const taken=[[0,0,Math.min(200,w*.7),56],[w-211,h-30,w,h],...pts.map(([x,y])=>[x-8,y-8,x+8,y+8])]
 function fits(r){return r[0]>2&&r[1]>3&&r[2]<w-2&&r[3]<h-3&&!taken.some(a=>r[0]<a[2]+2&&r[1]<a[3]+1&&r[2]>a[0]-2&&r[3]>a[1]-1)}
 ctx.font='700 '+size+'px Manrope, sans-serif'
 for(let i of new Set([active,0,1,10,13,4,12,3,7,5,8,11,2,6,9])){
 const [x,y]=pts[i],btn=pin[i],span=btn.firstChild,visible=x>=9&&y>=9&&x<w-9&&y<h-9
 btn.hidden=!visible;if(!visible)continue
 btn.style.left=x+'px';btn.style.top=y+'px';btn.style.fontSize=size+'px'
 const bw=ctx.measureText(labels[i]).width+14,bh=size+10
 span.hidden=true
 for(const [dx,dy] of [labelPrefs[i],...placement]){
 const off=i===active?16:10,xx=x+dx*(off+bw/2)-bw/2,yy=y+dy*(off+bh/2)-bh/2
 const rect=[xx,yy,xx+bw,yy+bh]
 if(!fits(rect))continue
 span.style.left=xx-x+14+'px';span.style.top=yy-y+14+'px';span.hidden=false;taken.push(rect);break
 }
 }
 const names=[['OKANAGAN LAKE',[3070,2900]],['KELOWNA',[3680,2400]],['WEST KELOWNA',[2150,2410]],['RUTLAND',[4660,2110]],['HWY 97',[4860,1520]],['Harvey Ave',[3850,2280]],['Orchard Park',[4015,2375]],['Kelowna General Hospital',[3485,2480]],['Pandosy',[3460,2660]],['Bennett Bridge',[3170,2385]],['Knox Mountain',[3480,1550]]]
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(let [s,p] of names){
 let [x,y]=xy(p),lake=s==='OKANAGAN LAKE',sz=lake?13:12
 ctx.font=(lake?'italic 15px Georgia':'700 '+sz+'px Manrope')
 if(lake)s='Okanagan Lake'
 let width=ctx.measureText(s).width*.5+4,r=[x-width,y-10,x+width,y+10]
 if(!fits(r))continue
 taken.push(r);ctx.strokeStyle='#0b263b';ctx.lineWidth=3;ctx.strokeText(s,x,y);ctx.fillStyle=lake?'#88c9e6':'#bfced6';ctx.fillText(s,x,y)
 }
}
function car(s){
 const scale=camera[2],k=w<630?.8:1
 for(let i=2;i>=0;i--){
 let t=s-i*12*k/scale,[x,y]=xy(point(t)),p=xy(point(t+4/scale)),q=xy(point(t-4/scale))
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(p[1]-q[1],p[0]-q[0]));ctx.scale(k,k)
 ctx.fillStyle='#fff6dc';ctx.strokeStyle='#12313e';ctx.lineWidth=1.25
 ctx.beginPath();ctx.roundRect(-7,-4.9,14,9.8,i===0?[2,5,5,2]:i===2?[5,2,2,5]:1);ctx.fill();ctx.stroke()
 ctx.fillStyle='#24535b';ctx.fillRect(-5,-3,9,6);ctx.fillStyle='#d7bb91';ctx.fillRect(-2,-2,3.8,4)
 if(!i){ctx.fillStyle='#0a2735';ctx.fillRect(3,-2.5,2,5)}
 ctx.restore()
 }
}
function draw(t){
 frame=0;if(!w||!h)return
 const dt=last?Math.min(1.4,(t-last)/1000):0;last=t
 if(playing&&inView&&!document.hidden){
 time+=dt*speed
 while(leg<13&&time>=1.25+seconds[leg]){time-=1.25+seconds[leg];leg++}
 if(leg>=13){pos=13;toggle(false)}else{let prog=clamp((time-1.25)/seconds[leg],0,1);pos=leg+(1-Math.cos(Math.PI*prog))/2}
 update()
 }
 const n=Math.min(Math.floor(pos),12),s=mix(miles[n],miles[n+1],pos-n),pt=point(s)
 const fit=Math.min((w-(w<560?46:115))/2851,(h-(w<520?94:86))/2159)
 const zoom=Math.max(.065,fit),target=follow?[...pt,Math.max(.33,zoom*2.38)]:[3290,2065,zoom]
 if(!camera||reduced.matches)camera=target
 let moving=dist(camera.slice(0,2),target.slice(0,2))*target[2]>.14||Math.abs(camera[2]-target[2])>.00015
 camera=moving?lerp(camera,target,dt?1-Math.exp(-dt*8):.18):target
 let [x,y]=xy([0,0]),sc=camera[2]
 ctx.clearRect(0,0,w,h)
 if(image.naturalWidth){let sx=Math.max(0,-x/sc),sy=Math.max(0,-y/sc),dw=Math.min(7000-sx,w/sc),dh=Math.min(5000-sy,h/sc);ctx.drawImage(image,sx*.512,sy*.512,dw*.512,dh*.512,Math.max(0,x),Math.max(0,y),dw*sc,dh*sc)}
 ctx.lineJoin='round';ctx.lineCap='round'
 if($('#radii').checked){
 let [a,b]=xy(coords[active]);ctx.setLineDash([4,3])
 for(let r of [800,400]){let radius=r/6.3*sc;circle(a,b,radius,'#ffe4ad18',1.5,'#ffde9e')}
 ctx.setLineDash([])
 }
 if($('#showTrail').checked){
 ctx.save();ctx.translate(-6, -5);stroke(trail,'#022c28a8',4);stroke(trail,'#66ffae',2.5,[1,5]);ctx.restore()
 }
 if(reveal<1&&!playing&&pos===0)stroke(section(0,reveal*miles.at(-1)),'#c4fff2',10)
 stroke(path,'#001627a8',6)
 stroke(main,'#61c8ff',4.4);stroke(west,'#f9eed9',3,[7,7]);stroke(air,'#f9eed9',3,[7,7])
 if(s>0){stroke(section(0,Math.min(s,miles[1])),'#fff5c8',3,[7,7]);if(s>miles[1])stroke(section(miles[1],Math.min(s,miles[10])),'#fff5c8',3);if(s>miles[10])stroke(section(miles[10],s),'#fff5c8',3,[7,7])}
 for(let [i,q] of coords.entries()){
 const [cx,cy]=xy(q),cond=[2,9,11].includes(i)
 circle(cx,cy,i===active?7:5,'#0e3447',1.7,'#e9fbff')
 if(!cond)circle(cx,cy,i===active?4:2.5,'#f4fcff')
 }
 let c=xy(pt);circle(...c,13,'#ffdf8725',1.5,'#ffdf98')
 car(s);labelsAt()
 // scale approximately at Kelowna's latitude
 let bar=sc*(sc<.25?317:158.5);ctx.strokeStyle='#dce9e9';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(18,h-21);ctx.lineTo(18,h-16);ctx.lineTo(18+bar,h-16);ctx.lineTo(18+bar,h-21);ctx.stroke()
 ctx.textAlign='left';ctx.font='12px Manrope';ctx.fillStyle='white';ctx.fillText(sc<.25?'2 km':'1 km',18,h-31)
 if((playing&&inView&&!document.hidden)||moving)request()
}
image.onload=trace;image.src='media/basin.webp'
document.fonts.ready.then(request)
seek(0)
})()
