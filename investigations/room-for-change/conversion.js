(()=>{
 const $=q=>document.querySelector(q)
 const images=[...document.querySelectorAll('.plates img')]
 const before=$('.before'), after=$('.after'), line=$('.separator'), wipe=$('#wipe')
 const output=$('.description span'), number=$('.description b'), layer=$('.plates')
 const control=$('.playback'), play=$('#play'), clock=$('.clock span'), scrub=$('#scrub')
 const buttons=[...document.querySelectorAll('.chapters button')]
 const names=buttons.map(b=>b.textContent)
 const captions=[
  'The concrete column beside the desks sets a limit on where new walls can go.',
  'Removing carpet and ceiling tiles exposes the concrete slabs above and below.',
  'The copper pipes on the right mark the future kitchen wall.',
  'The column now separates the kitchen from a living room with the same view.',
  'Drag the divider to compare the office and the apartment.'
 ]
 // Each pass changes just the visible area of a plate. Switch the hidden
 // picture only when the shared boundary is completely outside the frame.
 const split=.48
 const passes=[
  {start:.85,end:2.85,left:0,right:3,from:split,to:1},
  {start:3.8,end:6.9,left:0,right:1,from:1,to:0},
  {start:8.1,end:11.2,left:2,right:1,from:0,to:1},
  {start:12.45,end:15.95,left:2,right:3,from:1,to:0},
  {start:17.9,end:20,left:0,right:3,from:0,to:split}
 ]
 const stops=[2.85,6.9,11.2,15.95,20]
 const total=Number(scrub.max)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=x=>Math.max(0,Math.min(1,x))
 const ease=x=>x*x*(3-2*x)
 const inverse=x=>.5-Math.sin(Math.asin(1-2*clamp(x))/3)
 const seconds=t=>'0:'+String(Math.floor(t)).padStart(2,'0')
 let t=0, running=false, visible=false, request=0, previous=0
 let shown=-1, left=-1, right=-1, fraction=split
 let transit=null
 // Keep the reveals and the handle on one browser timeline. Each photo is
 // uncovered at full resolution. Hidden layers reset behind an opaque layer.
 const duration=total*1000, easing='cubic-bezier(.333333,0,.666667,1)'
 let animations=[]
 const native=typeof line.animate==='function'
 function animateLayer(el,property,points,format){
  const keys=points.map(([time,value])=>({offset:time/total,[property]:format(value),easing:property==='width'?'linear':easing}))
  const animation=el.animate(keys,{duration,fill:'both'})
  animation.currentTime=t*1000
  animations.push(animation)
 }
 function startMotion(){
  const [open,strip,studs,home,compare]=passes
  for(const [i,img] of images.entries()){
   img.style.visibility='visible'
   img.style.zIndex=[1,2,3,0][i]
   img.style.clipPath='none'
  }
  const clip=x=>'inset(0 '+100*(1-x)+'% 0 0)'
  animateLayer(images[0],'clipPath',[[0,split],[open.start,split],[open.end,1],[strip.end,1],[studs.start,0],[compare.start,0],[total,split]],clip)
  animateLayer(images[1],'clipPath',[[0,1],[strip.start,1],[strip.end,0],[studs.end,0],[home.start,1],[total,1]],x=>'inset(0 0 0 '+100*x+'%)')
  animateLayer(images[2],'clipPath',[[0,0],[studs.start,0],[studs.end,1],[home.start,1],[home.end,0],[total,0]],clip)
  const path=[[0,split]],alpha=[[0,1]]
  for(const p of passes){
   path.push([p.start,p.from],[p.end,p.to])
   if(p.from!==split)alpha.push([p.start,0],[p.start+.42,1])
   if(p.to!==split)alpha.push([p.end-.42,1],[p.end,0])
  }
  alpha.push([total,1])
  animateLayer(line,'opacity',alpha,x=>x)
  animateLayer(line,'transform',path,x=>'translate3d('+100*x+'%,0,0)')
  animateLayer($('.rail span'),'width',[[0,0],[total,100]],x=>x+'%')
 }
 function endMotion(){
  if(!animations.length)return
  for(const anim of animations)anim.cancel()
  animations=[]
  const a=left
  left=-1
  reveal(a,right,fraction)
 }

 function reveal(a,b,x){
  if(a!==left||b!==right){
   left=a; right=b
   if(!animations.length)for(const [i,img] of images.entries()){
    img.style.visibility=i===a||i===b?'visible':'hidden'
    img.style.zIndex=i===a?'1':'0'
    if(i!==a)img.style.clipPath='none'
   }
   before.textContent=names[a];after.textContent=names[b]
   wipe.setAttribute('aria-label',names[a]+' on the left, '+names[b].toLowerCase()+' on the right')
  }
  fraction=x
  if(!animations.length){
   images[a].style.clipPath='inset(0 '+(100-100*x)+'% 0 0)'
   line.style.transform='translate3d('+100*x+'%,0,0)'
   line.style.opacity=clamp(Math.min(x,1-x)*18)
  }
  before.style.opacity=clamp((x-.23)*10)
  after.style.opacity=clamp((.77-x)*10)
  wipe.value=Math.round(1000*x)
  const pct=Math.round(100*x)
  const summary=names[a]+' '+pct+'%, '+names[b]+' '+(100-pct)+'%'
  if(wipe.getAttribute('aria-valuetext')!==summary){
   wipe.setAttribute('aria-valuetext',summary)
   layer.setAttribute('aria-label',summary+'. '+images[a].alt+'. '+images[b].alt+'.')
  }
 }
 function track(time,k){
  t=time
  if(shown!==k){
   const changed=shown>=0
   shown=k
   for(const [i,btn] of buttons.entries())btn.setAttribute('aria-pressed',String(i===k))
   number.textContent=k===4?'↔':'0'+(k+1)
   output.textContent=captions[k]
   if(changed && !reduce.matches && output.animate)output.animate([{opacity:.65},{opacity:1}],{duration:220})
  }
  const text=seconds(t)
  if(clock.textContent!==text)clock.textContent=text
  scrub.value=t
  const value=text+' · '+names[k]
  if(value!==scrub.getAttribute('aria-valuetext'))scrub.setAttribute('aria-valuetext',value)
  if(!animations.length)control.style.setProperty('--pos',(100*t/total)+'%')
 }
 function paint(time){
  let i=0
  while(i<passes.length-1 && time>=passes[i].end)i++
  const p=passes[i], u=ease(clamp((time-p.start)/(p.end-p.start)))
  const position=p.from+(p.to-p.from)*u
  reveal(p.left,p.right,position)
  const k=i===0?(u<.35?4:0):i===4?(u<.35?3:4):(u<.5?i-1:i)
  track(time,k)
 }
 function label(){
  const action=running?'pause':t>=total-.001?'replay':'play'
  play.dataset.action=action
  play.setAttribute('aria-label',({play:'Play',pause:'Pause',replay:'Replay'})[action]+' conversion')
 }
 function tick(now){
  const dt=previous?Math.max((now-previous)/1000,0):0
  previous=now
  if(transit){
   transit.elapsed+=dt
   const step=transit.queue[0], ratio=clamp(transit.elapsed/step.duration)
   const x=step.start+(step.end-step.start)*ease(ratio)
   reveal(step.a,step.b,x)
   const to=stops[transit.goal]
   track(transit.from+(to-transit.from)*ease(clamp((transit.delay+transit.elapsed)/transit.length)),transit.goal)
   if(ratio===1){
    transit.delay+=step.duration;transit.elapsed=0;transit.queue.shift()
    if(!transit.queue.length){
     const again=transit.replay
     transit=null;paint(to)
     if(again){paint(0);running=true;update();return}
     label()
    }
   }
  }else if(running){
   paint(Math.min(total,animations.length?animations[0].currentTime/1000:t+dt))
   if(t===total){running=false;endMotion();control.style.setProperty('--pos','100%');label()}
  }
  if(transit||running)request=requestAnimationFrame(tick)
 }
 function update(){
  cancelAnimationFrame(request);previous=0
  endMotion()
  control.style.setProperty('--pos',100*t/total+'%')
  label()
  if((running||transit)&&visible&&!document.hidden){
   if(running && native)startMotion()
   request=requestAnimationFrame(tick)
  }
 }
 function stopAt(time){
  running=false;transit=null;paint(time);update()
 }
 // Direct stage selection takes the short path, even for non-adjacent views.
 function go(k,replay=false){
  if(reduce.matches && !replay)return stopAt(stops[k])
  const queue=[]
  let a=left,b=right,x=fraction
  function move(end){
   if(Math.abs(end-x)>.001)queue.push({a,b,start:x,end,duration:.12+.52*Math.abs(end-x)})
   x=end
  }
  if(k===4 && a===0 && b===3)move(split)
  else if(k===a||k===b)move(k===a?1:0)
  else if(k===4 && (a===0 || b===3)){
   move(a===0?1:0)
   a=0;b=3;move(split)
  }
  else{
   move(x>=.5?1:0)
   const target=k===4?(x===1?3:0):k
   if(x===1){b=target;move(0)}else{a=target;move(1)}
   if(k===4){a=0;b=3;move(split)}
  }
  if(!queue.length){
   if(replay){paint(0);running=true;update();return}
   return stopAt(stops[k])
  }
  running=false
  transit={goal:k,from:t,replay,queue,delay:0,elapsed:0,length:queue.reduce((sum,m)=>sum+m.duration,0)}
  update()
 }
 play.onclick=()=>{
  if(transit){const goal=transit.goal;transit=null;paint(stops[goal])}
  if(t>=total-.001)return go(4,true)
  running=!running;update()
 }
 scrub.oninput=()=>stopAt(Number(scrub.value))
 buttons.forEach((btn,k)=>btn.onclick=()=>go(k))
 wipe.onpointerdown=()=>{
  running=false
  if(transit){const goal=transit.goal;transit=null;paint(stops[goal])}
  update()
 }
 wipe.oninput=()=>{
  const x=Number(wipe.value)/1000
  if(transit){const goal=transit.goal;transit=null;paint(stops[goal])}
  const pair=left===0&&right===3
  const pass=pair?passes[4]:passes.find(p=>p.left===left&&p.right===right)
  if(!pass)return
  const u=inverse((x-pass.from)/(pass.to-pass.from))
  running=false
  reveal(left,right,x)
  track(pair?total:pass.start+(pass.end-pass.start)*u,pair?4:x>=.5?left:right)
  update()
 }
 wipe.onkeydown=e=>{
  if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const direction=['ArrowRight','ArrowUp'].includes(e.key)?1:-1
  wipe.value=Number(wipe.value)+direction*(e.shiftKey?100:10)
  wipe.oninput()
 }
 const hero=$('.hero'), expand=$('#expand')
 const outside=[...document.querySelectorAll('.skip,header,#research,footer')]
 function cinema(on){
  hero.classList.toggle('cinema',on)
  const title=on?'Exit fullscreen':'Enter fullscreen'
  expand.title=title
  expand.setAttribute('aria-label',title)
  outside.forEach(el=>el.inert=on)
  expand.focus({preventScroll:true})
 }
 expand.hidden=false
 expand.onclick=async()=>{
  if(document.fullscreenElement===hero){await document.exitFullscreen();return}
  if(hero.classList.contains('cinema')){cinema(false);return}
  if(document.fullscreenEnabled&&hero.requestFullscreen){
   try{await hero.requestFullscreen();return}catch{/* Use the viewport if the browser declines. */}
  }
  cinema(true)
 }
 document.addEventListener('fullscreenchange',()=>cinema(document.fullscreenElement===hero))
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!document.fullscreenElement&&hero.classList.contains('cinema'))cinema(false)
 })
 function start(){
  paint(0)
  wipe.hidden=false;control.hidden=false
  running=!reduce.matches
  new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting&&entry.intersectionRatio>.09
   update()
  },{threshold:[0,.1]}).observe($('.model'))
  document.addEventListener('visibilitychange',update)
  reduce.addEventListener('change',e=>{if(e.matches){running=false;transit=null;paint(total);update()}})
 }
 Promise.all(images.map(img=>img.decode())).then(start).catch(()=>{
  const img=images.find(i=>i.naturalWidth>0)
  if(img){
   images.forEach(i=>i.style.visibility=i===img?'visible':'hidden')
   img.style.clipPath='none'
   before.textContent=names[images.indexOf(img)]
   after.hidden=line.hidden=true
   output.textContent=captions[images.indexOf(img)]
  }
 })
})()
