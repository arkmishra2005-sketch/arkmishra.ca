(()=>{
 const group=document.querySelector('#studies')
 const toggle=group.querySelector('#motionPreview')
 const clips=[...group.querySelectorAll('.photo')]
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const seen=new Set()
 let running=!reduce.matches
 function update(){
  toggle.classList.toggle('stopped',!running)
  toggle.querySelector('span').textContent=running?'Pause previews':'Play previews'
  for(const p of clips){
   const active=running && seen.has(p) && !document.hidden && !document.querySelector('dialog[open]')
   p.classList.toggle('moving',active)
   const video=p.querySelector('video')
   if(!video)continue
   if(!active){video.pause();continue}
   video.muted=true
   video.play().catch(()=>{}) // The finished model remains visible if autoplay is unavailable.
  }
 }
 const watcher=new IntersectionObserver(entries=>{
  for(const e of entries) e.intersectionRatio>.1?seen.add(e.target):seen.delete(e.target)
  update()
 },{threshold:[0,.1,.15]})
 clips.forEach(p=>watcher.observe(p))
 toggle.hidden=false
 toggle.onclick=()=>{running=!running;update()}
 reduce.addEventListener('change',e=>{running=!e.matches;update()})
 document.addEventListener('visibilitychange',update)
 const dialogs=new MutationObserver(update)
 document.querySelectorAll('dialog').forEach(node=>dialogs.observe(node,{attributes:true,attributeFilter:['open']}))
 update()
})()
