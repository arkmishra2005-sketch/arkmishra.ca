/* One locked camera. The sky changes continuously, while each apartment bay
   changes on its own schedule. Coordinates refer to the 1672 × 941 views. */
(()=>{
'use strict'
const dayWidth=1672,H=941
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=t=>Math.min(1,Math.max(0,t))
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
const bays=[[857,1057],[1073,1280],[1296,1500]]
const rows=[210,276,343,411,478,546,613,679,746,812,878]
// Minutes past 5 PM. A few apartments go dark again as the evening progresses.
const on=[[145,86,24],[75,22,153],[102,180,50],[46,129,6],[155,69,90],[13,100,169],[48,188,114],[97,53,32],[133,9,67],[29,148,94],[80,37,201]]
const off={2:158,3:219,7:222,11:122,16:210,22:176,26:133,30:190}
function setup(root){
 const sunset=root.querySelector('img'), canvas=root.querySelector('canvas')
 const consoleBar=root.querySelector('.console'), small=!consoleBar
 const button=root.querySelector('.play'),slider=root.querySelector('input')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const img=new Image()
 const duration=small?4550:15000
 let value=reduce.matches?1:0,playing=!reduce.matches,visible=false,ready=false,previous=null,frame=0
 const mask=new Path2D(),panes=[]
 mask.rect(0,0,dayWidth,H)
 rows.forEach((y,i)=>bays.forEach(([left,right],j)=>{
  const x=left+(i>=7?1:0),w=right-left,h=47,k=i*3+j
  mask.rect(x,y,w,h)
  panes.push({x,y,w,h,start:on[i][j],end:off[k]||300,strength:[.97,.85,1,.9,.96,.8,.99][k%7]})
 }))
 function render(){
  const time=value*240,blue=smooth((value+.015)/.96)
  ctx.globalAlpha=1
  ctx.drawImage(sunset,0,0,dayWidth,H)
  // The sky, city, structure and side reflections share the same exposure.
  ctx.save()
  ctx.clip(mask,'evenodd')
  ctx.globalAlpha=blue
  ctx.drawImage(img,0,0,dayWidth,H)
  ctx.restore()
  for(const p of panes){
   const intensity=smooth((time-p.start)/4.5)*(1-smooth((time-p.end)/5.5))*p.strength
   if(blue>0){
    ctx.fillStyle='rgba(2,15,38,'+blue*.49+')'
    ctx.fillRect(p.x,p.y,p.w,p.h)
   }
   if(intensity<=0)continue
   ctx.globalAlpha=intensity
   ctx.drawImage(img,p.x*img.naturalWidth/dayWidth,p.y,p.w*img.naturalWidth/dayWidth,p.h,p.x,p.y,p.w,p.h)
   ctx.globalAlpha=1
   const flicker=Math.max(0,1-Math.abs(time-p.start-4)/6)
   if(flicker>0)ctx.shadowColor='rgba(255,159,64,.35)'
   ctx.shadowBlur=flicker*26
   ctx.fillStyle='rgba(255,175,71,'+(intensity*(.024+flicker*.095))+')'
   ctx.fillRect(p.x,p.y,p.w,p.h)
   ctx.shadowBlur=0
  }
  if(!small){
   const minute=Math.round(time),stamp=(5+Math.floor(minute/60))+':'+String(minute%60).padStart(2,'0')+' PM'
   const stage=minute<7?'Office hours':minute<55?'First lights':minute<130?'Dusk':minute<190?'Blue hour':'After dark'
   slider.value=minute
   slider.setAttribute('aria-valuetext',stamp+', '+stage)
   consoleBar.style.setProperty('--hour',100*value+'%')
   const clock=consoleBar.querySelector('time')
   if(clock.textContent!==stamp)clock.textContent=stamp
   const caption=consoleBar.querySelector('.moment span')
   if(caption.textContent!==stage)caption.textContent=stage
  }
 }
 function controls(){
  if(!button)return
  const action=playing?'pause':value>=1?'replay':'play'
  button.dataset.action=action
  button.setAttribute('aria-label',({play:'Play',pause:'Pause',replay:'Replay'})[action]+' time-lapse')
 }
 function tick(now){
  frame=0
  if(previous===null)previous=now
  const elapsed=now-previous
  if(elapsed>=(small?42:30)){
   value=clamp(value+Math.min(elapsed,140)/duration)
   previous=now
   render()
   if(value===1){playing=false;controls();return}
  }
  frame=requestAnimationFrame(tick)
 }
 function schedule(){
  cancelAnimationFrame(frame);previous=null
  if(playing && ready && visible && !document.hidden)frame=requestAnimationFrame(tick)
  controls()
 }
 if(!small){
  button.onclick=()=>{
   if(value>=1){value=0;render()}
   playing=!playing;schedule()
  }
  slider.oninput=()=>{playing=false;value=Number(slider.value)/240;render();schedule()}
 }
 const threshold=small ? .32 : .04
 const observer=new IntersectionObserver(([e])=>{
  visible=e.isIntersecting&&e.intersectionRatio>=threshold
  if(e.isIntersecting&&!ready&&!img.getAttribute('src')){
   img.src=canvas.dataset.evening
   Promise.all([img.decode(),sunset.decode()]).then(()=>{
    ready=true;render()
    if(consoleBar)consoleBar.hidden=false
    schedule()
   }).catch(()=>{canvas.hidden=true})
  }
  schedule()
 },{threshold:[0,threshold]})
 observer.observe(root)
 document.addEventListener('visibilitychange',schedule)
 reduce.addEventListener('change',e=>{
  if(e.matches){value=1;playing=false;if(ready)render();schedule()}
 })
}
document.querySelectorAll('[data-dusk]').forEach(setup)
})()
