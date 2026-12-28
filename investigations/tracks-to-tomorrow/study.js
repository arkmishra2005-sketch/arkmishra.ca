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
const appear=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');appear.unobserve(e.target)}}),{threshold:.12})
all('.vehicle,.history,.charts,.wide').forEach(el=>appear.observe(el))
})()
