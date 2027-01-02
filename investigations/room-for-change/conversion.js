(()=>{
 const $=s=>document.querySelector(s), film=$('#cutaway'), still=$('#still')
 const output=$('.description span'), count=$('.description b')
 const control=$('.playback'), play=$('#play'), time=$('.clock span'), scrub=$('#scrub')
 const buttons=[...document.querySelectorAll('.chapters button')]
 const chapters=[
  [0,1.25,'office',output.textContent],
  [3.45,6.42,'strip','The crew removes the meeting room walls and carpet. The concrete slab and columns stay in place.'],
  [9.7,12.15,'plumbing','The new kitchens and bathrooms share a plumbing wall. Short branches connect both homes to the same vertical pipes.'],
  [15.84,21.2,'homes','Two apartments share the old office frontage. Each has a bedroom and a living room beside the windows.']
 ]
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const total=22
 let fallback=false,run=false,active=false,current=0,prev=-1,request=0,stamp=0
 function paint(t){
  current=Math.min(t,total)
  let k=chapters.findLastIndex(c=>current>=c[0])
  if(k<0)k=0
  let frame=k===2&&current>13.85
  if(prev!==k+Number(frame)*.5){
   prev=k+Number(frame)*.5
   for(const [i,el] of buttons.entries())el.setAttribute('aria-pressed',i===k)
   output.textContent=frame?'New wall studs mark out the bedrooms along the windows.':chapters[k][3]
   count.textContent='0'+(k+1)
   if(fallback)still.src=(frame?'frame':chapters[k][2])+'.webp'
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
