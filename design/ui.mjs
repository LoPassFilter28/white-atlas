const lines = {
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  explore:'<circle cx="12" cy="12" r="9.5"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4Z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15"/>',
  spark:'<path d="M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z" fill="currentColor"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5.5 5.5"/>',
  next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  prev:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  up:'<path d="M5 19 19 5M6 5h13v13"/>',
  locate:'<path d="m21 3-7.9 18-2.4-7.6L3 11z"/>',
  shuffle:'<path d="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2q2.5 0 5-3.5M14 9q2-3 5-3h2m-3-3 3 3-3 3"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  save:'<path d="M5 5q0-2 2-2h10q2 0 2 2v16l-7-4.5L5 21z"/>',
  menu:'<path d="M3 8h18M3 16h18"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  expand:'<path d="M14 4h6v6M4 14v6h6M20 4l-6 6M4 20l6-6"/>',
  share:'<path d="M12 15V2m-5 5 5-5 5 5M5 11H3v10h18V11h-2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>'
}
export const icon = key => `<svg class="wa-icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${lines[key]}</svg>`
export const candy = (name,size=42) => `<img class="wa-candy" src="/guide/art/${name}.svg" width="${size}" height="${size}" alt="">`
export const categoryArt={
 'Seafood':'fish','American':'chef-hat','Latin & Caribbean':'citrus','Noodles & Southeast Asian':'bowl-chopsticks',
 'Burgers & sandwiches':'hamburger','Indian':'cooking-pot','Breakfast & brunch':'egg-fried','Bakeries':'croissant',
 'Fine dining & steak':'beef','Mexican':'flame','Nightlife & music':'music','Museums & landmarks':'landmark',
 'Japanese & sushi':'fish-symbol','Coffee & cafes':'coffee','Attractions':'tickets','Italian':'grape',
 'Parks & outdoors':'trees','Markets & shops':'shopping-bag','Sweets':'ice-cream-cone','Bars & lounges':'martini',
 'Chinese':'soup','BBQ':'drumstick','Pizza':'pizza','Hotels':'bed','Breweries':'beer','Mediterranean':'salad'
}
export const placeArt=place=>categoryArt[place?.category]||'utensils'
export const escape = value => String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
export const save = (id,label='') => `<button type="button" data-wa-save="${id}" aria-pressed="false" class="wa-save" aria-label="Save place">${icon('save')}${label?'<span>Save</span>':''}</button>`
const links = [['Stories','/stories.html'],['All places','/archive.html?all=1'],['Neighborhoods','/#districts'],['Events','/events.html']]
export const logo = `<a class="wa-logo" aria-label="407 FYI home" href="/"><img src="/guide/mark.svg" alt="" width="43" height="43">407<span>.fyi</span></a>`
export function nav(page) {
  return `<div id="wa-nav">
    <div class="wa-wrap">
      ${logo}
      <nav id="wa-links" aria-label="Main">${links.map(([name,url],i)=>`<a href="${url}" ${i===page?'aria-current="page"':''}>${icon(['book','grid','map','calendar'][i])}<span>${name}</span></a>`).join('')}</nav>
      <div class="wa-tools">
        ${page==='home'?'':`<a class="wa-search" aria-label="Find places" href="/#heroSearch">${icon('search')}</a>`}
        <button type="button" id="wa-saved" aria-label="Saved places">${icon('save')}<span>Saved</span><small hidden></small></button>
        <button type="button" id="daybreak" aria-label="Dark mode" role="switch" aria-checked="true" title="Daybreak · Switch theme"><span aria-hidden="true"><i></i><b></b></span></button>
        <button type="button" id="wa-menu" aria-expanded="false" aria-controls="guide-menu" aria-haspopup="dialog">${icon('menu')} Menu</button>
      </div>
    </div>
  </div>`
}
const branches=[
 ['Things to do',[['Local picks','local-picks'],['EDM & nightlife','edm'],['EDC Orlando','edc'],['Sports','sports'],['Parks & gardens','parks'],['Nature & springs','nature'],['History','history']]],
 ['Plan a visit',[['Convention guide','convention'],['I-Drive playbook','i-drive-playbook'],['Downtown date night','downtown-date-night-guide'],['Winter Park for families','winter-park-family-guide'],['Universal for families','universal-family-guide']]],
 ['Guide tools',[['Nearest first','nearest'],['What’s new','whats-new'],['District history','district-history'],['Privacy','privacy']]]
]
export const drawer = `<dialog id="guide-menu" aria-label="Explore 407 FYI">
 <div class="gm-top">${logo}<a class="gm-search" href="/#heroSearch" aria-label="Search places">${icon('search')}</a><button type="button" autofocus aria-label="Close menu">${icon('close')}</button></div>
 <nav aria-label="Guide directory">
 ${[...links,['Christmas in Orlando','/christmas.html']].map(([name,url],i)=>`<a style="--i:${i}" href="${url}">${name}${icon(i===4?'spark':'up')}</a>`).join('')}
 ${branches.map(([name,list],i)=>`<details style="--i:${5+i}"><summary>${name}${icon('chevron')}</summary><div>${list.map(([title,url])=>`<a href="/${url}.html">${title}</a>`).join('')}</div></details>`).join('')}
 </nav>
</dialog><dialog id="wa-dialog" aria-labelledby="wa-title">
  <div class="wa-dialog-head"><h2 id="wa-title">Saved places</h2><button aria-label="Close" type="button" data-wa-close>${icon('close')}</button></div>
  <div class="wa-dialog-body"></div>
</dialog><div id="wa-toast" role="status"></div>`
export const init = `<script>
(function(){
 const root=document.documentElement
 try{root.dataset.theme=localStorage.getItem('white-atlas-theme')==='light'?'light':'dark'}catch{root.dataset.theme='dark'}
 const n=navigator, c=n.connection||{}, h=n.hardwareConcurrency||4, gb=n.deviceMemory||4
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function mode(){
   const lean=reduced.matches||c.saveData||/2g|3g/.test(c.effectiveType)||gb<=2||h<=2
   const full=matchMedia('(min-width: 900px) and (pointer:fine)').matches&&h>=6&&gb>=4
   root.dataset.tier=lean?'lean':full?'full':'standard'
   root.dataset.motion=lean?'off':'on'
 }
 mode()
 reduced.addEventListener?.('change',mode)
 c.addEventListener?.('change',mode)
 matchMedia('(min-width: 900px) and (pointer:fine)').addEventListener?.('change',mode)
})()
</script>`
