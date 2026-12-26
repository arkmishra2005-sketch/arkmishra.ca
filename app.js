const $=s=>document.querySelector(s)
const num=i=>String(i).padStart(2,'0')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const arrow='<span class="arrow"><svg aria-hidden="true" width="0.89em" height="0.89em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 20L20 4M4 4H20V20"/></svg></span>'
const pic=src=>esc((window.images||{})[src]||src)
const btn=(name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;return b}
const menu=$('#menu')
function toggle(open){
 $('nav').classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'Close ×':'Menu +'
}
menu.onclick=()=>toggle(!$('nav').classList.contains('open'))
$('.links').onclick=()=>toggle(false)
async function start(){
 const work=window.projects||await (await fetch('projects.json')).json()
 let slides=work.filter(p=>p.featured),index=0
 if(!slides.length)slides=work
 function slide(n){
  index=(n+slides.length)%slides.length
  const p=slides[index]
  $('#hero').innerHTML=`<img class="back" fetchpriority="high" src="${pic(p.cover)}" alt=""><div class="shade"></div><div class="intro" aria-live="polite"><div class="tag micro">Featured project &nbsp; / &nbsp; ${num(index+1)}</div><h1><a href="#${esc(p.slug)}">${esc(p.title)} ${arrow}</a></h1><div class="desc">${esc([p.discipline,p.location].filter(Boolean).join('   ·   '))}</div></div>`
  $('#count').textContent=num(index+1)+' / '+num(slides.length)
 }
 slide(0)
 $('#prev').onclick=()=>slide(index-1)
 $('#next').onclick=()=>slide(index+1)
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');observer.unobserve(e.target)}}))
 function list(category){
  const items=work.filter(p=>category==='All'||p.category===category)
  $('#total').textContent='('+num(items.length)+')'
  for(const b of $('#filters').children)b.setAttribute('aria-pressed',b.textContent===category)
  $('#grid').innerHTML=items.map(p=>`<a href="#${esc(p.slug)}"><div class="photo"><img loading="lazy" src="${pic(p.cover)}" alt=""></div><h3>${esc(p.title)} ${arrow}</h3><div class="meta"><span>${esc(p.discipline)}</span><span>${esc(p.location)}</span></div></a>`).join('')
  observer.disconnect()
  for(const a of $('#grid').children)observer.observe(a)
 }
 for(const c of new Set(['All',...work.map(p=>p.category)]))$('#filters').append(btn(c,()=>list(c)))
 list('All')
 const d=$('#detail'),z=$('#zoom'),base=document.title
 $('#dismiss').onclick=()=>z.close()
 $('#zoom img').onclick=()=>z.classList.toggle('large')
 function close(){d.close();history.replaceState(null,'',location.href.split('#')[0]);document.title=base}
 d.oncancel=e=>{e.preventDefault();close()}
 function route(){
  const i=work.findIndex(p=>p.slug===decodeURIComponent(location.hash.slice(1)))
  if(z.open)z.close()
  if(i<0){d.close();document.title=base;return}
  const p=work[i],next=work[(i+1)%work.length]
  document.title=p.title+' — Ark Mishra'
  d.innerHTML=`<nav><button id="close">← Back</button><a href="#${esc(next.slug)}">Next project →</a></nav><img class="lead" src="${pic(p.cover)}" alt="${esc(p.title)}"><section><div class="micro">${esc([p.discipline,p.location].filter(Boolean).join(' / '))}</div><h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p><div class="meta">${esc(p.credits)}</div><div class="gallery"></div><a href="#${esc(next.slug)}">Next &nbsp; / &nbsp; ${esc(next.title)} →</a></section>`
  $('#close').onclick=close
  function expand(img){z.classList.remove('large');$('#zoom img').src=img.src;$('#zoom img').alt=img.alt;z.showModal();z.scrollTo(0,0)}
  for(const [j,src] of (p.gallery||[]).entries()){
   const img=new Image();img.loading='lazy';img.src=(window.images||{})[src]||src;img.alt=p.title+' — '+(j+1)
   const b=btn('',()=>expand(img));b.append(img);$('.gallery').append(b)
  }
  if(!d.open)d.showModal()
  d.scrollTop=0
 }
 window.addEventListener('hashchange',route);route()
}
start().catch(e=>{$('#hero').textContent='Could not load projects. Open the standalone preview or serve the website over HTTP.';console.error(e)})
