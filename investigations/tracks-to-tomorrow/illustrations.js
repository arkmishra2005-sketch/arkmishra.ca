// Side elevations for three first lines, followed by the Bennett Bridge profile.
(() => {
'use strict'
const many = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const seeded = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647
const rect = (x,y,w,h,c,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const shape = (d,c) => `<path fill="${c}" d="${d}"/>`
const stroke = (d,c,w=1) => `<path fill="none" d="${d}" stroke="${c}" stroke-width="${w}"/>`
const group = (x,y,s,inside) => `<g transform="translate(${x} ${y}) scale(${s})">${inside}</g>`
const gradient = (id,...stops) => `<linearGradient id="${id}" x2="0" y2="1">${stops.map((col,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${col}"/>`).join('')}</linearGradient>`
const disk = (x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const fir = (x,y,s,c) => group(x,y,s,shape("M-1 0v-5h-8l5-8h-3l5-8h-3L0-34l5 13H2l5 8H4l5 8H1v5z",c))
const tower = (x,y,w,h,c,glass) => group(x,y-h,1,rect(0,0,w,h,c)+rect(w*.68,0,w*.32,h,'#122e4829')+
 many(Math.max(0,Math.floor(h/6)-1),i=>rect(2,4+i*6,w-4,2,glass)))
// Two mirrored halves give each streetcar matching cabs. Dimensions are in drawing units.
function rollingStock(id,halfOnly=false) {
 const old=id==='ctrain',ion=id==='ion', shell=old?'#f6f5eb':ion?'#ecf5f8':'#faf0d6'
 const face=old?'M0-6V-16L6-27H125V-3H2Z':'M0-6Q4-26 15-27H125V-3H5Q0-3 0-6'
 const glass=old?'M1-15L6-25H16V-15Z':'M3-13Q8-26 18-25L16-14Z'
 let section = rect(13,-5,107,4,'#0a2734')+rect(27,-30,37,4,'#455969',1)+
 [17,28,80,92].map(x=>disk(x,-3,3,'#142b36')+disk(x,-3,1.6,'#778385')).join('')+
 shape(face,shell)+shape(glass,'#152d41')+rect(19,-23,106,13,old?'#dadde1':'#223a45')+
 (old?rect(1,-11,124,3,'#32629b')+rect(2,-7,123,2,'#603d76'):
 ion?shape('M1-10L24-25H125V-21H30L10-5H2Z','#0085bd')+shape('M2-8H125V-3H5Z','#0f4e88'):
 shape('M3-5L26-26H65L32-22L9-3Z M29-3Q48-11 77-10L54-3Z M64-3Q85-12 125-9V-5L79-3Z','#1d5957'))+
 [21,55,72,110].map(x=>rect(x,-21,13,9,'#153044',1)+rect(x+1,-20,11,7,'#447185',1)+shape(`M${x+1}-20h7l-7 6Z`,'#85a4ae')).join('')+
 [36,88].map(x=>group(x,0,1,rect(0,-23,16,20,old?'#314765':ion?'#0774aa':'#c39969',.6)+rect(1,-21,6,10,'#1b394b')+rect(9,-21,6,10,'#1b394b')+rect(7.6,-23,.8,20,'#1c2e40'))).join('')+
 rect(2,-10,4,1.8,'#fff6b2')+rect(123,-26,3,23,'#233546')
 if(!old)section+=rect(69,-26.5,3,24,'#182f35')
 if(halfOnly)return section
 return section+'<g transform="translate(250 0) scale(-1 1)">'+section+'</g>'+stroke('M83-29l19-8-10-6h-8 20','#263a46',2)
}
function cityView(id) {
 const y=155, ion=id==='ion', old=id==='ctrain', ocean=id==='okanagan', rand=seeded(id.charCodeAt(0)*743)
 let scene=gradient('sky-'+id,old?'#f2d7bb':ion?'#c2def0':'#b0d7da','#fff6e5')+
 rect(0,0,480,y,`url(#sky-${id})`)+disk(old?71:363,44,22,'#fff9df')
 scene+=many(4,i=>rect(65+rand()*350,20+rand()*50,rand()*75+20,2+rand()*2,'#ffffff8a',3))
 if(!ion){
   scene+=shape('M0 67L48 50 100 79 123 74 154 82 202 53 225 62 256 50 288 62 305 54 352 77 423 52 480 63V155H0Z',old?'#e4b996':'#91bec1')
   scene+=shape('M0 81L75 60 160 103 225 91 275 68 312 83 339 82 419 68 480 89V155H0Z',old?'#c59578':'#689a9e')
 } else scene+=shape('M0 108Q100 70 210 94T480 77V155H0Z','#a9c3bc')
 if(ocean){
   scene+=shape('M0 66L51 74 88 99 166 112 180 120H0Z','#476e71')+rect(0,117,480,40,'#8abdc7')
   scene+=many(23,i=>rect(rand()*201,119+rand()*28,10+rand()*27,1.4,'#d5eeea'))
   scene+=shape('M53 130l21-36v36zm24-30v30h13z','#fff7e7')+shape('M48 133h48l-6 5H55z','#304b60')
   for(let i=0;i<16;i++) scene+=tower(222+rand()*248,134,29,17+rand()*30,'#648b8c','#ccdad7')
   for(let [x,h] of [[243,52],[281,84],[319,71],[354,105],[419,65]]){
    scene+=tower(x,142,29,h,'#3f6976','#adcaca')+rect(x+4,139-h,20,4,'#407680')
    scene+=many(Math.floor(h/12),i=>rect(x-2,149-h+i*12,33,2,'#f6edcf'))
   }
 } else {
   scene+=many(26,i=>tower(rand()*470,138,12+rand()*26,24+rand()*47,ion?'#90b2c1':'#bd866c','#f6f2dc7a'))
   if(old){
    for(let [x,h] of [[48,70],[91,54],[155,76],[201,111],[238,83],[334,74],[370,99],[413,53]])scene+=tower(x,141,32,h,'#7c6664','#d9b899')
    scene+=shape('M274 137L280 54H293L299 137Z','#776454')+shape('M286 137L289 54H293L299 137Z','#eacda6')+
    shape('M264 30h45l-6 19-12 8h-11l-11-8Z','#a94032')+rect(262,28,49,5,'#453f47')+rect(267,36,39,4,'#463e46')+
    rect(278,23,17,5,'#8f5a4f')+rect(286,6,1,17,'#343e4b')
   } else {
    for(let [x,h] of [[42,87],[102,74],[240,89],[316,95],[377,60]])scene+=tower(x,138,32,h,'#6287a0','#c4dbe2')
    scene+=rect(124,68,11,57,'#955b3e')+rect(122,65,15,6,'#814a39')+
      rect(47,97,157,45,'#ae7355')+rect(40,93,168,5,'#844a35')+rect(62,81,100,13,'#b37856')+
      many(11,i=>rect(53+i*13,105,8,17,'#453f40',2)+rect(54+i*13,106,6,13,'#bcd0c8',1))+
      shape('M275 132V83L401 61 421 135Z','#416c7c')+stroke('M273 84L403 60','#f6f7e7',5)+
      many(9,i=>rect(284+i*14,85-i*2.4,2,42+i*2.4,'#bfd7d6'))
   }
 }
 for(let i=0;i<30;i++){
  let x=(ocean?207:0)+rand()*(ocean?273:480)
  if(ion)scene+=disk(x,133,7+rand()*10,i%2?'#315858':'#507c6a')
  else scene+=fir(x,150,.5+rand()*1.1,i%2?'#204959':'#45706b')
 }
 scene+=rect(0,143,480,12,'#43575b')+stroke('M0 117H480','#213846',1)+many(3,i=>stroke(`M${50+185*i} 144v-42m0 9h15l-8 6`,'#3a5159',2))
 return scene
}
const metrics={ion:[19,19],okanagan:[13.16,10],ctrain:[10.9,16]}
const cityRows=document.querySelectorAll('.cities article')
cityRows.forEach(el=>{
 const id=el.dataset.id,[km,count]=metrics[id], len=km/19*454
 const dots=many(count,i=>disk(13+i*len/(count-1),175,5,'var(--accent)')+disk(13+i*len/(count-1),175,2.4,'white'))
 el.querySelector('.art').innerHTML=`<svg viewBox="0 0 480 185" focusable="false">
 <defs><clipPath id="crop-${id}"><rect width="480" height="155" rx="8"/></clipPath></defs>
 <g clip-path="url(#crop-${id})">${cityView(id)}
 <g class="miniTrain" style="--arrive:${13+len-202}px">${group(0,148,.81,rollingStock(id))}</g>
 ${rect(0,148,480,2,'#afb6ac')}</g>
 ${stroke('M13 175H467','#dbe3e6',2)}
 <g class="stopPath">${rect(13,173,len,4,'var(--accent)')}${dots}</g></svg>`
})
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('arrived');observer.unobserve(e.target)}
}),{threshold:.16})
cityRows.forEach(el=>observer.observe(el))

// South elevation, looking north. The horizontal rhythm follows the western
// fixed spans, two transitions and the string of nine connected pontoons.
// Vertical relief and the vehicles are exaggerated for legibility.
const root=document.querySelector('.crossing'), motion=document.querySelector('#motion')
const rand=seeded(8701), W=1600
const interpolate=(a,b,t)=>a+(b-a)*t
const profile=x=>{
 // Round off the crest and the approaches with parabolic vertical curves.
 const turn=(start,end)=>x<=start?0:x>=end?x-(start+end)/2:Math.pow(x-start,2)/(2*(end-start))
 return 301-.175*x+.366*turn(202,407)-.191*turn(650,850)-.083*turn(1315,1440)
}
const angle=(x,d)=>Math.atan2(profile(x+d)-profile(x-d),2*d)*180/Math.PI
const curve=(a,b,offset=0)=>{
 const n=Math.ceil((b-a)/8)
 return many(n+1,i=>{const x=interpolate(a,b,i/n);return (i?'L':'M')+x+' '+(profile(x)+offset).toFixed(2)})
}
const band=(a,b,dy,w,c)=>stroke(curve(a,b,dy),c,w)
function ridge(points,color,noise,forest) {
 let j=1,s='M0 300',trees=''
 for(let x=0;x<=W;x+=4){
  if(x>points[j][0])j++
  const [x1,y1]=points[j-1],[x2,y2]=points[j]
  let y=interpolate(y1,y2,(x-x1)/(x2-x1))+noise*(Math.sin(x*.104)+Math.sin(x*.287)*.4+rand()-.5)
  s+='L'+x+' '+Math.round(y)
  if(forest&&rand()<.55)trees+=fir(x,y+2,.08+rand()*.18,color)
 }
 return shape(s+'V300Z',color)+trees
}
let background=`<defs>${gradient('evening','#7baaca','#ffe6bf','#efae83')}${gradient('water','#91b3bb','#467891','#174764')}
 <radialGradient id="glow"><stop stop-color="#ffefa4" stop-opacity=".86"/><stop offset="1" stop-color="#fcba79" stop-opacity="0"/></radialGradient>
 <linearGradient id="pillar"><stop stop-color="#f7d2a3"/><stop offset=".3" stop-color="#ae9e8d"/><stop offset=".67" stop-color="#536274"/><stop offset="1" stop-color="#3b5163"/></linearGradient>
 <linearGradient id="haze"><stop stop-color="#ffd58b" stop-opacity="0"/><stop offset=".5" stop-color="#ffc986" stop-opacity=".58"/><stop offset="1" stop-color="#ffd58b" stop-opacity="0"/></linearGradient>
 </defs>`
background+=rect(0,0,W,295,'url(#evening)')+disk(650,176,260,'url(#glow)')+
 many(40,i=>{let x=rand()*1600,y=35+rand()*80;return shape(`M${x} ${y}l${rand()*220} -7 -82 5 47 2Z`,'#fff1cf55')})+disk(650,153,39,'#fffae0')
background+=ridge([[0,125],[109,86],[200,140],[285,105],[396,147],[484,130],[554,147],[650,185],[775,155],[874,159],[936,125],[1000,143],[1130,91],[1280,140],[1525,97],[1600,69]],'#c4a79b',2,false)
background+=ridge([[0,73],[92,111],[182,103],[307,165],[396,172],[500,196],[631,208],[693,196],[746,210],[1014,153],[1096,163],[1320,115],[1600,126]],'#9c9499',1.4,false)
background+=ridge([[0,119],[140,149],[235,196],[375,188],[548,219],[630,230],[711,221],[810,183],[880,179],[910,165],[1030,168],[1160,106],[1260,115],[1415,198],[1600,163]],'#758899',1.7,true)
background+=ridge([[0,125],[42,158],[121,169],[217,212],[278,213],[361,236],[513,249],[635,253],[814,250],[1010,218],[1210,211],[1332,185],[1450,221],[1600,152]],'#466d83',1.7,true)
background+=ridge([[0,164],[121,207],[175,242],[385,259],[511,271],[802,271],[912,246],[985,239],[1088,198],[1156,188],[1230,150],[1280,159],[1365,208],[1479,236],[1600,178]],'#30576a',1.4,true)
background+=many(128,i=>{let x=rand()*1600,y=270-rand()*(x>960?31:8);return rect(x,y,3+rand()*11,2+rand()*5,i%3?'#fae1bb80':'#fff0d7ab')})
for(let [x,w,h] of [[1042,23,42],[1073,32,72],[1106,31,58],[1158,35,94],[1208,24,50],[1237,26,75],[1288,22,90],[1322,31,112],[1374,42,153],[1425,37,112],[1481,39,82],[1524,28,108],[1564,32,70]]){
 background+=tower(x,274,w,h,'#2d485f','#75919d')+rect(x+3,271-h,w-8,4,'#405a65')+rect(x,274-h,4,h,'#f7bd7b')
 background+=many(Math.floor(h/9),i=>rect(x+3+rand()*(w-8),279-h+6*Math.floor(rand()*h/6),4,2,'#ffdd99'))
}
background+=many(136,i=>fir(870+rand()*730,279,.2+rand()*.45,'#234355'))+rect(0,277,1600,245,'url(#water)')+
 rect(459,277,356,245,'url(#haze)')+many(630,()=>rect(rand()*1600,278+rand()*245,4+rand()*63,.5+rand()*1.2,rand()>.38?'#dbe9e63d':'#073a5638'))+
 '<g class="wake">'+many(180,()=>rect(627+(rand()-.5)*200,279+rand()*245,3+rand()*56,.7+rand()*2.1,'#ffdf9b9c'))+'</g>'
// Fixed piers support the west navigation spans only.
let spans='',reflection=''
for(let x of [148,215,282,366,432]) {
 const y=profile(x)+4
 spans+=rect(x-5,y,10,355-y,'url(#pillar)')+rect(x-14,y,28,8,'#526270')+rect(x-14,348,28,11,'#81796d',1)+
 rect(x-12,348,24,3,'#e8cea9')+rect(x-6,y+7,12,6,'#314759')
 reflection+=rect(x-6,360,12,36+rand()*33,'#16384b69')
}
let pontoons=[505,580,685,790,909,1022,1140,1242,1353,1430]
for(let i=0;i<9;i++){
 let x=pontoons[i],w=pontoons[i+1]-x
 spans+=rect(x,345,w-.8,14,'#4b5660')+rect(x,345,w-.8,4,'#c8bba3')+rect(x,353,w-.8,2,'#233e4d')
}
for(let x=505;x<1431;x+=26) {
 let y=profile(x)+8
 if(y<345)spans+=rect(x-2.5,y,5,345-y,'#424f59')+rect(x-2.5,y,1.5,345-y,'#c5b49c')
}
spans+=shape('M0 302L78 289 145 365H0Z','#304f50')+shape('M1600 310L1494 324 1440 365H1600Z','#385662')+
 many(155,i=>{let x=rand()*120;return disk(i%2?x:1600-x,360-rand()*15,2+rand()*7,rand()>.6?'#76796e':'#495a59')})
let road=band(-5,1605,5,9,'#573d3a')+band(-5,1605,2,2,'#ab6443')+band(-5,1605,-1,5,'#ddd2bc')+band(-5,1605,-3,1.5,'#fff2d8')
road+=many(28,i=>{let x=i*59+8,y=profile(x)-2;return stroke(`M${x} ${y}v-26q0-9 9-9`,'#374c58',1.3)+rect(x+6,y-36,7,2.1,'#ffeeb8',1)})
const traffic=many(16,i=>group(0,0,1,shape('M-7 0V-4L-2-6H6L10-3H13V0Z',['#ede6d4','#182b3a','#a3442d','#eee4d2','#385167'][i%5])+shape('M-3-4L0-5H5L7-3H-3Z','#243e55')+rect(10,-3,3,1.2,'#fef6c2')))
const front=band(-5,1605,13,5,'#162f3c')+band(-5,1605,10,2.5,'#a9c4c6')+band(-5,1605,8,2,'#214051')+
   band(-5,1605,-20,1,'#304e57')+many(18,i=>{let x=27+i*92,y=profile(x);return stroke(`M${x} ${y+8}v-34m0 1h10l-7 5`,'#1e3b47',2)})
const shore=many(34,i=>{let x=rand()*62;return fir(i%2?x:1600-x,354,.7+rand()*2.8,rand()>.5?'#143944':'#23494c')})
const boat=group(340,395,1,shape('M-26 0H32L20 9H-15Z','#f4e3c8')+shape('M0-55V-4H-22ZM4-48V-4H25Z','#fff1ce')+stroke('M2-57V0','#364958',1.5)+rect(-19,10,45,3,'#15374a8a'))
const reflectionLine=rect(130,359,1325,4,'#1d415780')+many(85,()=>rect(133+rand()*1310,360+rand()*16,rand()*55,1.2,'#163a5166'))
// Hinge at the articulation so neither cab floats over a change in grade.
const half=group(-41.25,0,.66,rollingStock('okanagan',true))
const train='<g>'+half+'</g><g><g transform="scale(-1 1)">'+half+'</g></g>'
document.querySelector('#span').innerHTML=`<svg viewBox="0 0 1600 510" role="img" aria-label="West at left, Kelowna at right. A conceptual train follows a separate alignment along the low floating section of the Bennett Bridge and climbs above the western boat channel.">
 ${background}${reflection}${spans}${reflectionLine}<g id="traffic">${traffic}</g>${road}${front}
 <g id="westbound">${train}</g>${shore}<g id="sail">${boat}</g></svg>`
const carriages=document.getElementById('westbound'),cars=[...document.querySelector('#traffic').children],sail=document.getElementById('sail')
function place(el,x,dy,d){
 let y=(profile(x-d)+profile(x+d))*.5+dy
 el.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle(x,d).toFixed(2)})`)
}
let timer=0,t=0,prev=0,visible=false,paused=reduced.matches
const offsets=cars.map((_,i)=>(i%8)*205+rand()*92)
function paint(){
 // Use the same curved grade for the train and traffic, moving in opposite directions.
 const hinge=1700-((t*90+752)%1800)
 place(carriages.children[0],hinge-41,7.4,41)
 place(carriages.children[1],hinge+41,7.4,41)
 cars.forEach((car,i)=>{
  let x=(offsets[i]+t*(i<8?72:84))%1660-30
  place(car,i<8?x:1600-x,i<8?-4:-7,8)
 })
 sail.setAttribute('transform',`translate(${(Math.sin(t*.18)*90).toFixed(2)} ${Math.sin(t*1.5).toFixed(2)})`)
}
function tick(ms){
 if(prev)t+=Math.min(ms-prev,64)/1000
 prev=ms;paint();timer=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(timer);prev=0
 const play=visible&&!paused&&!document.hidden
 if(play)timer=requestAnimationFrame(tick)
 root.classList.toggle('still',!play)
 motion.setAttribute('aria-label',paused?'Play bridge animation':'Pause bridge animation')
 motion.querySelector('use').setAttribute('href',paused?'#go':'#pause')
}
motion.addEventListener('click',()=>{paused=!paused;sync()})
reduced.addEventListener('change',()=>{paused=reduced.matches;sync()})
document.addEventListener('visibilitychange',sync)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(root)
paint();sync()
})()

