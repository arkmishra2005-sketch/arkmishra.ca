'use strict'

// All coordinates are in native drawing pixels. A replaced drawing falls back to
// the ordinary gallery until its aligned program regions have been mapped.
const planKey = {
  circulation: ['Circulation', '#ffecb1'],
  recreation: ['Recreation', '#cce4fa'],
  learning: ['Learning', '#e7d8f1'],
  amenities: ['Public amenities', '#ffdfc1'],
  outdoor: ['Outdoor space', '#bed2af'],
  change: ['Change rooms', '#ffcfcf'],
  wc: ['Washrooms', '#99bddf'],
  support: ['Support', '#d3e7dd']
}
const planMaps = {
  'images/cc-ground.webp': {
    width:1444, height:1089,
    routes:[
      'M452 887 H605 Q636 887 650 878 L667 867 Q675 862 696 862 H743 Q775 862 775 814 Q775 797 794 797 H846 Q874 797 874 770 V545 Q874 525 858 516 Q846 510 846 489 V269',
      'M825 797 V755 M874 791 H957 M874 624 H1015 M846 489 H675 M846 461 H960 M846 269 H928'
    ],
    stops:[[452,887],[825,755],[957,791],[1015,624],[675,489],[960,461],[928,269]],
    regions:{
      recreation:['M86 200H388V68H580V198H708V826H86Z',
        'The two courts share a column-free hall. Bleachers line both sides, with equipment storage behind the end wall.'],
      learning:['M926 741L957 702L1009 746L1062 684V598L1337 810V1032H1132V845L1088 812H1061V864H926Z',
        'The library occupies the corner beside the lobby. The children’s area sits at the far end, next to the stepped seating.'],
      amenities:['M892 147H965V215H1013V113H1042V67H1337V239L1203 398H936V302H892Z',
        'The community kitchen serves the multipurpose room alongside the café. A glazed wall looks out over the courtyard.'],
      outdoor:['M894 403H1200L1313 484L1240 681L1063 593H999L894 515Z',
        'The café doors open onto a sheltered courtyard between the library and the multipurpose room.'],
      change:['M711 199H799V462H711Z M711 515H799V773H711Z',
        'Two change rooms flank the gym entrance, with lockers and showers along the walls.'],
      wc:['M839 866H924V914H839Z M957 704L1001 650H1058V684L1010 747Z M967 145H1010V212H967Z',
        'Washrooms are grouped beside reception, the elevator and the multipurpose room.'],
      support:['M583 67H795V197H583Z M796 961H840V915H925V865H1061V814H1087L1131 846V1034H1059V980H936V1034H796Z',
        'Staff and library offices sit behind reception. Loading and building services occupy the far end of the concourse.']
    }
  },
  'images/cc-upper.webp': {
    width:1408, height:1117,
    routes:[
      'M756 652V481 Q756 461 776 461 H914 Q935 461 935 440 V246 Q935 228 955 207 L1008 152',
      'M756 461H705 Q689 461 689 445V356 M893 461V719 M893 634H954 M935 376H888 M935 376H986 M955 207H891'
    ],
    stops:[[756,652],[1008,152],[689,356],[893,719],[954,634],[888,376],[986,376],[891,207]],
    regions:{
      learning:['M646 610H741V794H860V690H912L969 734L999 694V606L1258 831V1064H998V1011H866V983H961V940H865V841H646Z',
        'The upper stacks connect to a smaller reading area overlooking the gym. The library stair leads back down to the children’s area.'],
      amenities:['M827 129H914V219H827Z M827 266H914V397H827Z M959 275L1005 219H1075V398H959Z',
        'Three meeting rooms open off the corridor between the lounge and the roof terrace.'],
      outdoor:['M960 104H991V53H1289V231L1153 401H1082V212H1006L960 175Z',
        'The roof above the multipurpose room becomes an outdoor seating area beside the meeting rooms.'],
      wc:['M827 221H914V265H827Z M917 690L940 660H998V698L970 734Z',
        'One washroom sits between the meeting rooms. The other is beside the library entrance.'],
      support:['M730 989H775V888H864V942H960V982H864V1065H730Z',
        'The upper library has its own staff work area and storage beside the west stair.']
    }
  }
}

function mappedPlans(figures){
 return figures.length>0 && figures.every(f=>{
  const plan=planMaps[f.image]
  return plan && plan.width===f.width && plan.height===f.height
 })
}

function initPlan(panel,figures,openImage){
 const floors=panel.querySelector('.floorSwitch')
 const legend=panel.querySelector('.programList')
 const note=panel.querySelector('.planNote')
 const sheet=panel.querySelector('.planSheet')
 const clear=panel.querySelector('.clearPlan')
 let index=0, selected='circulation'

 function show(key){
  const f=figures[index],map=planMaps[f.image]
  const svg=sheet.querySelector('svg')
  selected=key
  for(const button of legend.children)button.setAttribute('aria-pressed',button.dataset.region===key)
  clear.disabled=!key
  if(key==='circulation'){
   // Paint all casings below the paths so branches meet without gaps.
   const lines=['halo','ink'].map(style=>`<g class="route ${style}">${map.routes.map((d,i)=>`<path class="line${i}" d="${d}" pathLength="1"/>`).join('')}</g>`).join('')
   const stops=map.stops.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11"/>`).join('')
   svg.innerHTML=lines+stops
   note.textContent=f.caption
  }else if(key){
   const [path,description]=map.regions[key]
   svg.innerHTML=`<g class="litRegion"><path fill="#122849" opacity=".32" fill-rule="evenodd" d="M0 0H${map.width}V${map.height}H0Z ${path}"/><path d="${path}" fill="none" stroke="#0753c8" stroke-width="5" stroke-linejoin="round"/></g>`
   note.textContent=description
  }else{
   svg.replaceChildren()
   note.textContent='Choose a program to highlight its rooms, or select the drawing to view the full plan.'
  }
 }
 function floor(n){
  index=n
  const f=figures[n],map=planMaps[f.image]
  for(const [i,b] of Array.from(floors.children).entries())b.setAttribute('aria-pressed',i===n)
  sheet.setAttribute('aria-label','Enlarge '+f.title.toLowerCase()+' plan')
  sheet.innerHTML=`<img width="${map.width}" height="${map.height}" alt="${esc(f.title)} plan" loading="lazy" src="${esc(f.image)}">
   <svg class="locations" aria-hidden="true" viewBox="0 0 ${map.width} ${map.height}"></svg>
   <span class="fitIcon">${icon('expand')}</span>`
  legend.replaceChildren()
  for(const [key,[label,colour]] of Object.entries(planKey)){
   if(key!=='circulation'&&!map.regions[key])continue
   const b=btn(label,()=>show(selected===key?'':key))
   b.style.setProperty('--swatch',colour)
   b.dataset.region=key
   legend.append(b)
  }
  show(selected && selected!=='circulation' && !map.regions[selected]?'circulation':selected)
 }
 figures.forEach((f,n)=>floors.append(btn(f.title,()=>floor(n))))
 sheet.onclick=()=>openImage(index,{
  layer:selected?sheet.querySelector('svg').cloneNode(true):null,
  title:figures[index].title+(selected?' · '+planKey[selected][0]:''),
  caption:selected?note.textContent:''
 })
 clear.onclick=()=>show('')
 floor(0)
}
