(()=>{
 const $=s=>document.querySelector(s), film=$('#cutaway'), still=$('#still')
 const output=$('.description span'), count=$('.description b')
 const control=$('.playback'), play=$('#play'), time=$('.clock span'), scrub=$('#scrub')
 const buttons=[...document.querySelectorAll('.chapters button')]
 const chapters=[
  [0,.65,'desk','The concrete column beside the desks will stay in place.'],
  [5.25,6.12,'strip','The crew removes ceiling tiles and carpet, exposing the concrete above and below.'],
  [10.5,14.52,'services','The open wall gives the crew access to the water lines and drains before the drywall goes up.'],
  [15.875,22.58,'home','The same column now stands between the living room and the kitchen.']
 ]
 // Time each caption to its camera angle. Slow or unsupported devices can show the still sequence.
 const cues=[
  [0,output.textContent],
  [2.25,'The desks move out. The windows and concrete frame stay.'],
  [5.25,'Ceiling tiles and carpet come out next.'],
  [7.25,'The crew dismantles the meeting room, leaving the slab intact.'],
  [10.5,'Both apartments connect to a shared drain in the wall between them.'],
  [13.75,'The pipes are still accessible before drywall goes up.'],
  [15.875,'Each apartment gets a bedroom and a living room along the original windows.'],
  [20.875,chapters[3][3]]
 ]
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const total=24
 let fallback=false,run=false,active=false,current=0,prev=-1,request=0,stamp=0
 function paint(t){
  current=Math.min(t,total)
  let k=chapters.findLastIndex(c=>current>=c[0])
  if(k<0)k=0
  const cue=fallback?k:cues.findLastIndex(c=>current>=c[0])
  if(prev!==cue){
   prev=cue
   for(const [i,el] of buttons.entries())el.setAttribute('aria-pressed',i===k)
   count.textContent='0'+(k+1)
   if(fallback){
    still.src=chapters[k][2]+'-view.webp'
    still.alt=buttons[k].textContent+' interior'
    output.textContent=chapters[k][3]
   }else output.textContent=cues[cue][1]
  }
  let txt='0:'+String(Math.floor(current)).padStart(2,'0')
  time.textContent=txt
  scrub.value=current
  scrub.setAttribute('aria-valuetext',txt+' · '+buttons[k].textContent)
  control.style.setProperty('--pos',(100*current/total)+'%')
 }
 function label(){
  let action=run?'pause':current>=total-.001?'replay':'play'
  play.dataset.action=action
  play.setAttribute('aria-label',({play:'Play',pause:'Pause',replay:'Replay'})[action]+' conversion')
 }
 function tick(now){
  if(!run||!active||document.hidden)return
  if(fallback)paint(current+(stamp?(now-stamp)/1000:0))
  else if(!film.seeking)paint(film.currentTime)
  stamp=now
  if(current>=total||film.ended&&!fallback){end();return}
  request=requestAnimationFrame(tick)
 }
 function end(){run=false;paint(total);label();cancelAnimationFrame(request)}
 function update(){
  label()
  cancelAnimationFrame(request);stamp=0
  if(run&&active&&!document.hidden){
   if(!fallback){
    film.muted=true
    film.play().catch(err=>{
     if(err.name==='AbortError'||fallback)return
     if(err.name==='NotSupportedError'){useStills();return}
     run=false;label()
    })
   }
   request=requestAnimationFrame(tick)
  }else film.pause()
 }
 function useStills(){
  if(fallback)return
  film.pause();film.hidden=true;fallback=true;prev=-1;still.hidden=false
  paint(current);update()
 }
 function seek(t){
  run=false
  if(!fallback){film.pause();film.currentTime=t}
  paint(t);update()
 }
 play.onclick=()=>{
  if(current>=total-.001)seek(0)
  run=!run;update()
 }
 scrub.oninput=()=>seek(Number(scrub.value))
 buttons.forEach((button,i)=>button.onclick=()=>seek(chapters[i][1]))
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
 film.onended=end
 film.onerror=useStills
 film.controls=false
 control.hidden=false
 paint(0)
 run=!reduce.matches
 if(film.error||!film.canPlayType('video/mp4'))useStills()
 const visibility=new IntersectionObserver(([entry])=>{
  active=entry.isIntersecting&&entry.intersectionRatio>.09
  update()
 },{threshold:[0,.1,.5]})
 visibility.observe($('.model'))
 document.addEventListener('visibilitychange',update)
 reduce.addEventListener('change',e=>{if(e.matches){run=false;update()}})
})()
