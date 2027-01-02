'use strict'
const $=s=>document.querySelector(s)
const num=n=>String(n).padStart(2,'0')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
  up:'M5 19 19 5M5 5H19V19',right:'M3 12H21M13 4L21 12 13 20',left:'M21 12H3M11 4L3 12 11 20',
  expand:'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',close:'M5 5L19 19M5 19L19 5',
  stack:'M2 8L12 3 22 8 12 13Z M2 12L12 17 22 12M2 16L12 21 22 16'
}
const icon=k=>`<svg viewBox="0 0 24 24" class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const btn=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b}
const meta=(...parts)=>parts.filter(Boolean).map(esc).join(' &nbsp;/&nbsp; ')
const menu=$('#menu'),dialog=$('#detail'),zoom=$('#zoom')
const title=document.title
function toggle(open){
 $('.topnav').classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'Close ×':'Menu +'
}
menu.onclick=()=>toggle(!$('.topnav').classList.contains('open'))
document.addEventListener('click',e=>{if(e.target!==menu)toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.topnav').classList.contains('open')){toggle(false);menu.focus()}})
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}
}),{rootMargin:'0px 0px 30px'})
const reveal=root=>root.querySelectorAll('.reveal').forEach(n=>observer.observe(n))
reveal(document)
function release(parent){parent.querySelectorAll('.reveal').forEach(el=>observer.unobserve(el))}

// Measure unbroken words against the actual column, including after the webfont loads.
function fitHeadline(){
 const heading=$('#intro h1')
 if(!heading)return
 heading.style.removeProperty('font-size')
 const available=heading.clientWidth-4
 const widest=Math.max(...Array.from(heading.querySelectorAll('.word'),el=>el.getBoundingClientRect().width))
 if(available>0&&widest>available){
  heading.style.fontSize=(parseFloat(getComputedStyle(heading).fontSize)*available/widest)+'px'
 }
}

// Build one aligned line drawing on demand. Moving the lens only changes CSS.
function blueprint(img){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 const factor=Math.min(1,1800/img.naturalWidth,1400/img.naturalHeight)
 const w=canvas.width=Math.round(img.naturalWidth*factor)
 const h=canvas.height=Math.round(img.naturalHeight*factor)
 const ctx=canvas.getContext('2d')
 ctx.filter='blur(0.8px)'
 ctx.drawImage(img,0,0,w,h)
 ctx.filter='none'
 const data=ctx.getImageData(0,0,w,h),px=data.data,gray=new Uint8Array(w*h)
 for(let i=0;i<gray.length;i++)gray[i]=(px[4*i]*2+px[4*i+1]*5+px[4*i+2])>>3
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const n=y*w+x
  const dx=Math.abs(gray[n+1]-gray[n-1])||0,dy=Math.abs(gray[n+w]-gray[n-w])||0
  const edge=Math.min(1,Math.max(0,(dx+dy-5)/78))
  const light=gray[n]*.17
  px[4*n]=3+light*.45+edge*218
  px[4*n+1]=34+light+edge*198
  px[4*n+2]=92+light*1.6+edge*158
  px[4*n+3]=255
 }
 ctx.putImageData(data,0,0)
 // Minor and major grid lines with registration marks at the intersections.
 const step=Math.max(20,Math.round(w/34))
 for(let x=0;x<w;x+=step){
  ctx.fillStyle=x%(step*4)?'#8ccfff24':'#92d9ff4d'
  ctx.fillRect(x,0,1,h)
 }
 for(let y=0;y<h;y+=step){
  ctx.fillStyle=y%(step*4)?'#8ccfff24':'#92d9ff4d'
  ctx.fillRect(0,y,w,1)
  if(y%(step*4)===0)for(let x=0;x<w;x+=step*4){
   ctx.fillStyle='#b0efff9c'
   ctx.fillRect(x-6,y,13,1);ctx.fillRect(x,y-6,1,13)
  }
 }
 return canvas
}
function inspector(scene,trace){
 const mode=$('#mode')
 let x=50,y=50,inspect=null,active=false,frame=0
 const clamp=n=>Math.max(0,Math.min(n,100))
 function position(u,v){
  x=clamp(u);y=clamp(v)
  if(frame)return
  frame=requestAnimationFrame(()=>{
   frame=0
   if(!active)return
   inspect.style.setProperty('--x',x+'%')
   inspect.style.setProperty('--y',y+'%')
   inspect.querySelector('.coords').textContent='X '+num(Math.round(x))+'%   Y '+num(Math.round(y))+'%'
  })
 }
 function effect(on){
  active=on
  scene.classList.toggle('traced',on)
  trace.setAttribute('aria-pressed',on)
  mode.textContent=on?'Rendering':'Blueprint'
  const link=scene.querySelector('a')
  if(link)link.inert=on
  if(inspect){
   inspect.hidden=!on
   inspect.setAttribute('aria-pressed','false')
   if(on)position(48,48)
  }
 }
 function keys(e){
  if(!active)return
  if(e.key==='Escape'){effect(false);trace.focus({preventScroll:true});return}
  const step=e.shiftKey?10:3
  const move={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key]
  if(move){e.preventDefault();position(x+move[0],y+move[1])}
 }
 function build(img){
  const canvas=blueprint(img)
  img.after(canvas)
  // Freeze the subtle opening scale animation to keep both views registered.
  img.style.animation='none'
  scene.insertAdjacentHTML('beforeend',`<div class="scan" aria-hidden="true"></div>
   <button hidden type="button" class="inspector" aria-pressed="false" aria-label="Large inspection lens. Move with the arrow keys. Escape returns to the rendering.">
    <span class="scopeRing" aria-hidden="true"></span>
    <span class="readout" aria-hidden="true"><span class="hint"></span><span class="coords"></span></span>
   </button>`)
  inspect=scene.querySelector('.inspector')
  inspect.classList.toggle('panLens',img.parentElement.classList.contains('pan'))
  const source=img.cloneNode()
  source.alt='';source.draggable=false
  inspect.prepend(source)
  inspect.onkeydown=keys
  let start=null,dragged=false
  function point(e){
   const box=inspect.getBoundingClientRect()
   position(100*(e.clientX-box.left)/box.width,100*(e.clientY-box.top)/box.height)
  }
  inspect.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   start=[e.clientX,e.clientY];dragged=false
   inspect.setPointerCapture(e.pointerId)
   point(e)
  }
  inspect.onpointermove=e=>{
   if(!e.isPrimary)return
   if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)dragged=true
   point(e)
  }
  inspect.onpointerup=inspect.onpointercancel=()=>{start=null}
  inspect.onclick=e=>{
   if(e.detail&&dragged)return
   inspect.setAttribute('aria-pressed',inspect.getAttribute('aria-pressed')!=='true')
  }
  canvas.getBoundingClientRect()
 }
 trace.onkeydown=keys
 trace.onclick=async()=>{
  const img=scene.querySelector('a img')
  if(!img)return
  try{
   if(!inspect){
    await img.decode()
    if(!scene.contains(img)||inspect)return
    build(img)
   }
   effect(!active)
  }catch{
   if(scene.contains(img)){effect(false);mode.textContent='Retry blueprint'}
  }
 }
 return ()=>{effect(false);inspect=null}
}
function featured(projects){
 let slides=projects.filter(p=>p.featured),index=0
 if(!slides.length)slides=projects
 const scene=$('#scene'),trace=$('#trace'),counter=$('#counter')
 const resetBlueprint=inspector(scene,trace)
 counter.innerHTML='<span></span><i></i><span>'+num(slides.length)+'</span>'
 function slide(n){
  index=(n+slides.length)%slides.length
  const p=slides[index],ref='#'+esc(p.slug)
  resetBlueprint()
  const words=p.title.split(' ').map((word,i)=>`<span class="word" style="--n:${i}"><span>${esc(word)}</span></span>`).join(' ')
  $('#intro').innerHTML=`<h1 class="${p.title.split(' ').some(w=>w.length>10)?'long':''}"><a href="${ref}">${words}</a></h1><div class="heroMeta">${esc(p.focus||p.discipline)}</div><a class="viewerlink" href="${ref}">View project ${icon('right')}</a>`
  fitHeadline()
  scene.innerHTML=`<a class="${p.panorama?'pan':''}" href="${ref}" aria-label="View ${esc(p.title)}"><img fetchpriority="high" src="${esc(p.cover)}" alt="${esc(p.title)}"></a>`
  counter.firstElementChild.textContent=num(index+1)
  counter.style.setProperty('--progress',(index+1)/slides.length)
  $('.stamp').dataset.page=num(index+1)+' / '+num(slides.length)
  $('#expand').onclick=()=>view([{image:p.cover,title:p.title,caption:p.summary||p.discipline}],0)
 }
 slide(0)
 document.fonts.ready.then(fitHeadline)
 new ResizeObserver(fitHeadline).observe($('.blue'))
 window.addEventListener('resize',fitHeadline)
 $('#prev').onclick=()=>slide(index-1)
 $('#next').onclick=()=>slide(index+1)
 if(slides.length===1)$('.controls').style.visibility='hidden'
 let from
 const visual=$('.visual')
 visual.addEventListener('touchstart',e=>{from=!scene.classList.contains('traced')&&e.touches.length===1?e.touches[0]:null},{passive:true})
 visual.addEventListener('touchend',e=>{
  if(!from)return
  const d=e.changedTouches[0],x=d.clientX-from.clientX
  if(Math.abs(x)>60&&Math.abs(x)>Math.abs(d.clientY-from.clientY)*1.5)slide(index+(x<0?1:-1))
  from=null
 },{passive:true})
}
function catalogue(work){
 const grid=$('#grid'),filters=$('#filters')
 function list(category){
  const items=work.filter(p=>category==='All'||p.category===category)
  $('#total').textContent=num(items.length)
  for(const b of filters.children)b.setAttribute('aria-pressed',b.textContent===category)
  release(grid)
  grid.innerHTML=items.map(p=>`<a class="card reveal ${p.panorama?'pan':''}" href="#${esc(p.slug)}"><div class="photo"><img loading="lazy" decoding="async" src="${esc(p.thumbnail||p.cover)}" alt=""></div><div class="meta">${meta(p.discipline,p.location)}</div><div class="photoheader"><h3>${esc(p.title)}</h3>${icon('up')}</div><p class="projectAim">${esc(p.summary)}</p></a>`).join('')
  reveal(grid)
 }
 for(const c of new Set(['All',...work.map(p=>p.category).filter(Boolean)]))filters.append(btn(c,()=>list(c)))
 list('All')
}

// Full-size sheets are fetched only in the viewer.
const viewport=$('#viewport'),printImage=$('#print')
let collection=[],pointer=0,scale=1,drag=null,wasDrag=false
function resizeImage(amount,focus){
 if(!printImage.naturalWidth)return
 const {clientWidth:w,clientHeight:h}=viewport
 const iw=printImage.naturalWidth,ih=printImage.naturalHeight
 const fit=Math.min(w/iw,h/ih,1)
 const x=focus?.x??w/2,y=focus?.y??h/2
 const frame=viewport.getBoundingClientRect(),rect=printImage.getBoundingClientRect()
 const rx=rect.width?(frame.left+x-rect.left)/rect.width:.5,ry=rect.height?(frame.top+y-rect.top)/rect.height:.5
 scale=Math.max(1,Math.min(amount,Math.max(4,1/fit)))
 const width=iw*fit*scale,height=ih*fit*scale
 printImage.style.width=width+'px';printImage.style.height=height+'px'
 viewport.classList.toggle('big',scale>1)
 viewport.scrollLeft=rx*width-x;viewport.scrollTop=ry*height-y
 $('#fit').textContent=Math.round(scale*100)+'%'
 $('#fit').setAttribute('aria-label','Fit image to screen')
 $('#minus').disabled=scale<=1
 $('#plus').disabled=scale>=Math.max(4,1/fit)
}
function changeImage(n){
 pointer=(n+collection.length)%collection.length
 const f=collection[pointer]
 $('#position').textContent=num(pointer+1)+' / '+num(collection.length)
 $('#cap').innerHTML=`<b>${esc(f.title)}</b><small>${esc(f.caption)}</small>`
 for(const id of ['#prior','#following'])$(id).style.visibility=collection.length===1?'hidden':'visible'
 $('#paper .locations')?.remove()
 printImage.style.visibility='hidden'
 printImage.alt=f.title
 printImage.onload=()=>{
  resizeImage(1)
  if(f.layer)printImage.after(f.layer)
  printImage.style.visibility='visible'
 }
 printImage.onerror=()=>{$('#cap').textContent='Image unavailable. Try the next drawing.'}
 printImage.src=f.image
}
function view(figures,i){
 collection=figures
 zoom.showModal()
 $('#dismiss').focus()
 changeImage(i)
}
zoom.addEventListener('close',()=>{
 if(zoom.open)return
 printImage.onload=null
 $('#paper .locations')?.remove()
 collection=[]
})
$('#dismiss').onclick=()=>zoom.close()
$('#plus').onclick=()=>resizeImage(scale*1.5)
$('#minus').onclick=()=>resizeImage(scale/1.5)
$('#fit').onclick=()=>resizeImage(1)
$('#prior').onclick=()=>changeImage(pointer-1)
$('#following').onclick=()=>changeImage(pointer+1)
zoom.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();changeImage(pointer+(e.key==='ArrowLeft'?-1:1))}
 if(e.key==='+'||e.key==='=')resizeImage(scale*1.5)
 if(e.key==='-')resizeImage(scale/1.5)
})
printImage.onclick=e=>{
 if(wasDrag)return
 const rect=viewport.getBoundingClientRect()
 resizeImage(scale===1?2.25:1,{x:e.clientX-rect.left,y:e.clientY-rect.top})
}
printImage.onpointerdown=e=>{
 wasDrag=false
 if(scale===1||e.pointerType==='touch')return
 drag=[e.clientX,e.clientY,viewport.scrollLeft,viewport.scrollTop]
 printImage.setPointerCapture(e.pointerId)
 viewport.classList.add('dragging')
}
printImage.onpointermove=e=>{
 if(!drag)return
 const dx=drag[0]-e.clientX,dy=drag[1]-e.clientY
 if(Math.abs(dx)+Math.abs(dy)>4)wasDrag=true
 viewport.scrollTo(drag[2]+dx,drag[3]+dy)
}
printImage.onpointerup=printImage.onpointercancel=()=>{drag=null;viewport.classList.remove('dragging')}
window.addEventListener('resize',()=>{if(zoom.open)resizeImage(1)})

// Keep each photo at its own aspect ratio. The detail strip opens in the
// same sequence as the other project drawings, with full captions on zoom.
function photoAlbum(figures,photos){
 const items=figures.map((f,i)=>{
  const id=photos.push(f)-1
  const ratio=Number(f.width)/Number(f.height)||1
  const detail=i>=2&&i<figures.length-1
  return `<figure style="--shape:${ratio}">
   <button type="button" data-image="${id}" class="figureBtn" aria-label="Enlarge ${esc(f.title)}">
    <img loading="lazy" decoding="async" src="${esc(f.preview||f.image)}" alt="${esc(f.title)}">
    <span class="fitIcon">${icon('expand')}</span>
   </button>
   <figcaption><b>${esc(f.title)}</b>${detail?'':'<p>'+esc(f.caption)+'</p>'}</figcaption>
  </figure>`
 })
 return `<div class="album">
  <div class="modelPair reveal">${items.slice(0,2).join('')}</div>
  <div class="modelDetails reveal">${items.slice(2,-1).join('')}</div>
  <div class="modelFinal reveal">${items.at(-1)}</div>
 </div>`
}

function reader(work){
 let lastHash='',active=-1
 const returnToIndex=()=>{
   if(!dialog.open)return
   history.replaceState(null,'',location.pathname+location.search+lastHash)
   dialog.close();document.title=title;release(dialog)
 }
 dialog.oncancel=e=>{e.preventDefault();returnToIndex()}
 function route(){
  const hash=location.hash
  let slug
  try{slug=decodeURIComponent(hash.slice(1))}catch{slug=''}
  const [project,chapter]=slug.split('/')
  const i=work.findIndex(p=>p.slug===project)
  if(zoom.open)zoom.close()
  release(dialog)
  if(i<0){dialog.close();lastHash=hash;document.title=title;return}
  const p=work[i],next=work[(i+1)%work.length]
  const cover={image:p.cover,title:p.title,caption:p.summary||p.discipline}
  const photos=[cover]
  const sections=p.sections||[]
  const plans=[]
  const blocks=sections.map((s,j)=>{
    const figs=s.figures||[]
    if(s.plans && typeof mappedPlans==='function' && mappedPlans(figs)){
      const start=photos.length
      photos.push(...figs)
      plans.push({figs,start})
      return `<section class="scope planSection" tabindex="-1">
       <h3><span>${num(j+1)}</span>${esc(s.subheading||s.heading)}</h3>
       ${s.intro?`<p class="planIntro">${esc(s.intro)}</p>`:''}
       <div class="planPanel reveal">
        <div class="floorSwitch" role="group" aria-label="Floor"></div>
        <div class="planLayout">
         <button class="planSheet figureBtn"></button>
         <div class="programKey">
          <div class="keyHeading"><span class="micro">Program key</span><button class="clearPlan">Show all</button></div>
          <div class="programList" role="group" aria-label="${esc(s.body)}"></div>
         </div>
        </div>
        <p class="planNote" aria-live="polite"></p>
       </div>
      </section>`
    }
    if(s.album&&figs.length>=4){
      return `<section class="scope photoSection" tabindex="-1">
       <h3><span>${num(j+1)}</span>${esc(s.subheading||s.heading)}</h3>
       <p>${esc(s.body)}</p>${photoAlbum(figs,photos)}
      </section>`
    }
    const compareAt=s.compare?figs.findIndex((f,k)=>!f.wide && figs[k+1] && !figs[k+1].wide):-1
    let narrow=0
    const gallery=figs.map((f,k)=>{
      const id=photos.push(f)-1,shape=f.width&&f.height?f.width/f.height:1.7
      if(compareAt>=0&&k===compareAt+1)return ''
      if(k===compareAt){
        const other=figs[k+1]
        const pair=[f,other]
        const splitCaption=pair.map((item,m)=>`<div><button type="button" data-image="${id+m}" aria-label="Enlarge ${esc(item.title)}">${esc(item.title)} ${icon('expand')}</button><p>${esc(item.caption)}</p></div>`).join('')
        return `<figure class="full comparison reveal">
        <div class="split" style="--ratio:${Number(shape)||1.7}">
         <img src="${esc(other.preview||other.image)}" loading="lazy" alt="${esc(other.title)}">
         <img class="original" src="${esc(f.preview||f.image)}" loading="lazy" alt="${esc(f.title)}">
         <div class="sliderRule"><span>${icon('left')}${icon('right')}</span></div>
         <span class="before">Existing</span><span class="after">Proposed</span>
         <input aria-label="Compare existing and proposed views" type="range" min="0" max="100" value="50">
        </div><figcaption>${splitCaption}</figcaption></figure>`
      }
      const full=f.wide || (narrow%2===0 && (!figs[k+1]||figs[k+1].wide||k+1===compareAt))
      if(!full)narrow++
      const render=shape>1.55&&shape<2.2&&!f.preview
      return `<figure class="reveal ${full?'full':''} ${render?'render':''}" style="--shape:${Number(shape)||1.7};--native:${Number(f.width)||3200}px">
       <button class="figureBtn" data-image="${id}" aria-label="Enlarge ${esc(f.title)}"><img src="${esc(f.preview||f.image)}" loading="lazy" decoding="async" alt="${esc(f.title)}"><span class="fitIcon">${icon('expand')}</span></button>
       <figcaption><b>${esc(f.title)}</b><p>${esc(f.caption)}</p></figcaption></figure>`
    }).join('')
    return `<section class="scope" tabindex="-1"><h3><span>${num(j+1)}</span>${esc(s.subheading||s.heading)}</h3><p>${esc(s.body)}</p>${gallery?'<div class="art">'+gallery+'</div>':''}</section>`
  }).join('')
  document.title=p.title+' — Ark Mishra'
  const facts=[['Location',p.location],['Studio',p.course],[p.credits?.includes('|')?'Team':'Design',p.credits?.split('|').map(x=>x.trim()).join(' · ')]]
  const nextLabel=`href="#${esc(next.slug)}"`
  dialog.innerHTML=`<nav class="casebar pad"><button id="close">${icon('left')} All projects</button><span class="micro">Ark Mishra &nbsp; / &nbsp; ${num(i+1)} of ${num(work.length)}</span><a ${nextLabel}>Next project ${icon('right')}</a></nav>
  <div class="leadin pad"><div class="micro">${esc(p.discipline)}</div><h2 id="caseName">${esc(p.title)}</h2>
  <div class="introgrid"><div class="projectIntent"><p>${esc(p.brief||p.summary)}</p>
  ${p.lesson?`<div class="takeaway"><h3 class="micro">What I learned</h3><p>${esc(p.lesson)}</p></div>`:''}</div><dl>${facts.filter(f=>f[1]).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl></div></div>
  <button class="banner" data-image="0" aria-label="View cover at full size"><img src="${esc(p.banner||p.cover)}" alt="${esc(p.title)}"><span class="fitIcon">${icon('expand')}</span></button>
  ${blocks?'<div class="reader pad"><nav class="outline" aria-label="Project sections"><div class="micro">In this project</div></nav><div>'+blocks+'</div></div>':''}
  <a class="end pad" ${nextLabel}><span><span class="micro">Next project</span><strong>${esc(next.title)}</strong></span>${icon('right')}</a>`
  const banner=$('.banner img')
  const constrain=()=>{if(banner.naturalWidth&&banner.parentElement)banner.parentElement.style.maxWidth=banner.naturalWidth+'px'}
  if(banner.complete)constrain();else banner.onload=constrain
  $('#close').onclick=returnToIndex
  for(const b of dialog.querySelectorAll('[data-image]'))b.onclick=()=>view(photos,Number(b.dataset.image))
  for(const range of dialog.querySelectorAll('.split input')){
    range.oninput=()=>range.parentElement.style.setProperty('--split',range.value+'%')
  }
  dialog.querySelectorAll('.planPanel').forEach((panel,i)=>{
    const {figs,start}=plans[i]
    initPlan(panel,figs,(k,selection)=>{
      const collection=photos.slice()
      collection[start+k]={...figs[k],...selection}
      view(collection,start+k)
    })
  })
  const scopeList=[...dialog.querySelectorAll('.scope')]
  const jump=sections.map((s,j)=>{
   const b=btn('',()=>{scopeList[j].scrollIntoView({block:'start'});scopeList[j].focus({preventScroll:true})})
   b.innerHTML='<b>'+num(j+1)+'</b>'+esc(s.heading)
   $('.outline').append(b)
   return b
  })
  if(!dialog.open)dialog.showModal()
  dialog.scrollTo({top:0,behavior:'instant'})
  $('#close').focus({preventScroll:true})
  active=-1
  const bar=$('.casebar')
  let queued=false
  function update(){
    queued=false
    if(!dialog.open)return
    const bottom=dialog.scrollHeight-dialog.clientHeight
    bar.style.setProperty('--read',dialog.scrollTop/Math.max(bottom,1))
    if(!scopeList.length)return
    const j=dialog.scrollTop>=bottom-2?scopeList.length-1:Math.max(0,scopeList.findLastIndex(el=>el.getBoundingClientRect().top<Math.max(175,dialog.clientHeight*.3)))
    if(j===active)return
    active=j
    jump.forEach((b,i)=>b.setAttribute('aria-current',i===j))
    const nav=$('.outline')
    if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=jump[j].offsetLeft-22
  }
  dialog.onscroll=()=>{if(!queued){queued=true;requestAnimationFrame(update)}}
  update()
  reveal(dialog)
  if(chapter){
   const target=sections.findIndex(s=>s.heading.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')===chapter)
   if(target>=0)Promise.allSettled([document.fonts.ready,banner.decode()]).then(()=>{
    if(!dialog.open||location.hash!==hash||!scopeList[target].isConnected)return
    scopeList[target].scrollIntoView({block:'start',behavior:'instant'})
    scopeList[target].focus({preventScroll:true})
   })
  }
 }
 window.addEventListener('hashchange',route)
 route()
}
async function start(){
 const openedStudies=location.hash==='#studies'
 const response=await fetch('projects.json?v=5')
 if(!response.ok)throw Error('Missing project data')
 const work=await response.json()
 if(!work.length)throw Error('No projects')
 featured(work)
 catalogue(work)
 reader(work)
 // The asynchronously populated project grid moves the gallery below the original hash target.
 if(openedStudies)document.fonts.ready.then(()=>requestAnimationFrame(()=>{
  if(location.hash==='#studies')$('#studies').scrollIntoView({behavior:'instant',block:'start'})
 }))
}
start().catch(e=>{$('#intro').textContent='Projects could not load. Please refresh the page.';console.error(e)})
