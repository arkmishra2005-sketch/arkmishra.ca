(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const menu=$('#menu')
function close(){menu.setAttribute('aria-expanded','false');$('#chapters').classList.remove('open')}
menu.onclick=()=>menu.getAttribute('aria-expanded')==='true'?close():(menu.setAttribute('aria-expanded','true'),$('#chapters').classList.add('open'))
$('#chapters').onclick=close
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
const links=all('nav a'),chapters=links.map(a=>$(a.hash))
function scroll(){
 let progress=window.scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)
 $('#progress').style.transform='scaleX('+progress+')'
 let i=chapters.filter(c=>c.getBoundingClientRect().top<innerHeight*.27).length-1
 links.forEach((a,j)=>a.classList.toggle('active',i===j))
}
window.addEventListener('scroll',scroll,{passive:true});scroll()
const charts=[
 ['Airport passengers','Calendar years',['2020','2021','2022','2023','2024','2025'],[737447,829804,1718059,2032624,2133582,2315432],['737k','830k','1.72m','2.03m','2.13m','2.32m']],
 ['UBCO students','Academic years',['21/22','22/23','23/24','24/25','25/26'],[11989,11978,11913,11681,11791],['11,989','11,978','11,913','11,681','11,791']]
]
$('#charts').innerHTML=charts.map(([label,note,years,values,labels])=>'<div><b>'+label+'</b><span class="note">'+note+'</span><div class="bars">'+values.map((v,i)=>'<div title="'+years[i]+' · '+v.toLocaleString('en-CA')+'" aria-label="'+years[i]+', '+v.toLocaleString('en-CA')+'"><span style="--bar:'+v/Math.max(...values)*100+'%"><strong>'+labels[i]+'</strong></span><small>'+years[i]+'</small></div>').join('')+'</div></div>').join('')
function city(after){
 // Two matched axonometric drawings keep streets and platform in registration.
 let s='<svg viewBox="0 0 1120 465" role="img" aria-label="'+(after?'Homes over shops and a pedestrian passage':'An industrial block with a long detour')+'"><rect width="1120" height="465" fill="'+(after?'#dce9e3':'#e5ebef')+'"/>'
 const pt=(x,y,z=0)=>[545+(x-y)*1.64,88+(x+y)*.62-z]
 function poly(pts,color,edge='none',w=1){s+='<polygon points="'+pts.map(a=>pt(...a).join(',')).join(' ')+'" fill="'+color+'" stroke="'+edge+'" stroke-width="'+w+'"/>'}
 function rect(x,y,w,h,z,c){poly([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],c)}
 function box(x,y,w,h,z,cl,cr,top,base=0){
 poly([[x,y+h,base],[x+w,y+h,base],[x+w,y+h,z],[x,y+h,z]],cl)
 poly([[x+w,y,base],[x+w,y+h,base],[x+w,y+h,z],[x+w,y,z]],cr)
 rect(x,y,w,h,z,top)}
 function block(x,y,w,h,z){
 box(x,y,w,h,z,after?'#b6a389':'#aab7c2',after?'#788e91':'#748998','#fcfbf5')
 for(let k=4;k<z-5;k+=12){
 for(let u=x+3;u<x+w-5;u+=9)poly([[u,y+h,k],[u+5,y+h,k],[u+5,y+h,k+6],[u,y+h,k+6]],'#40596a')
 for(let v=y+4;v<y+h-6;v+=9)poly([[x+w,v,k],[x+w,v+5,k],[x+w,v+5,k+6],[x+w,v,k+6]],'#3a555f')
 }
 box(x+8,y+9,15,9,z+5,'#b4bfc6','#8a9b9c','#dee5e4',z)}
 function plant(x,y){
 let [a,b]=pt(x,y);s+='<ellipse cx="'+(a+7)+'" cy="'+b+'" rx="14" ry="4" fill="#1b434733"/><path stroke="#7b725e" stroke-width="3" d="M'+a+' '+b+'v-21"/><ellipse cx="'+a+'" cy="'+(b-22)+'" rx="10" ry="15" fill="#699580"/>'}
 for(let y of [-65,49,224,303])rect(-300,y,880,22,0,'#a1b3bb')
 for(let x of [-12,255,367])rect(x,-300,26,1000,0,'#a1b3bb')
 for(let i=0;i<9;i++){rect(24+i*24,56,10,2,0,'#f4f9fb');rect(24+i*24,235,10,2,0,'#f4f9fb')}
 for(let x of [-104,24,104,182,301])box(x,-30,54,61,30,'#c3d1d2','#a4babb','#f8fbfa')
 box(-95,94,64,92,38,'#c3d1d2','#a4babb','#f8fbfa')
 if(after){rect(22,80,220,135,0,'#b1c9b0');rect(119,65,25,173,0,'#faf6e9');block(22,77,88,46,79);block(156,77,83,46,64);block(22,146,88,62,58);block(158,148,81,60,49)
 for(let y=87;y<221;y+=27)plant(147,y);for(let x=42;x<244;x+=29)plant(x,219)}
 else {rect(19,75,228,143,0,'#bcc9cf');block(27,89,208,85,30);for(let x=37;x<230;x+=12)rect(x,186,1,25,0,'#f5f8f9')}
 for(let y of [268,274,286,292])rect(-320,y,971,1.8,0,'#537386')
 box(62,248,138,16,6,'#879896','#6e8080','#fff9eb')
 for(let x=75;x<124;x+=15)box(x,257,2,2,28,'#184354','#234341','#fff')
 box(70,247,57,19,29,'#b58b69','#587d7c','#295b61',26)
 for(let x=85;x<230;x+=24)plant(x,328)
 const points=after?[[129,46],[129,250]]:[[129,46],[9,46],[9,221],[129,221],[129,250]]
 const d=points.map(p=>pt(...p).join(',')).join(' ')
 for(let [col,size,dash] of [['#fff',8,'none'],[after?'#007368':'#0c50cf',4,'8 5']])s+='<polyline points="'+d+'" stroke="'+col+'" stroke-linejoin="round" stroke-width="'+size+'" stroke-dasharray="'+dash+'" fill="none"/>'
 for(let [y,txt] of [[46,'Home'],[250,'Station']]){
 let [a,b]=pt(129,y);s+='<circle cx="'+a+'" cy="'+b+'" r="8" fill="#0e3751" stroke="white" stroke-width="3"/><rect x="'+(a-51)+'" y="'+(b-48)+'" width="102" height="32" rx="5" fill="#102e42"/><text x="'+a+'" y="'+(b-25)+'" text-anchor="middle" font-size="19" font-weight="700" fill="white">'+txt+'</text>'}
 return s+'</svg>'
}
$('#block').innerHTML=city(false)+city(true)
$('#split').oninput=e=>$('#comparison').style.setProperty('--cut',e.target.value+'%')
const appear=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');appear.unobserve(e.target)}}),{threshold:.12})
all('.vehicle,.history,.charts,.wide').forEach(el=>appear.observe(el))
})()
