const one = s => document.querySelector(s)
const root = document.documentElement
const daybreak = one('#daybreak')
const dialog = one('#wa-dialog')
const body = one('.wa-dialog-body')
const menu = one('#wa-menu')
const button = one('#wa-saved')
const key = '407.saved.v1'
if(root.dataset.tier!=='lean' && matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
  for(const action of document.querySelectorAll('#wa-menu,#heroForm button,.wa-place-tools a,.winter-top a')){
    action.addEventListener('pointermove',event=>{
      const bounds=action.getBoundingClientRect()
      action.style.setProperty('--glint',Math.round(event.clientX-bounds.left)+'px')
    },{passive:true})
  }
}
let cache, toastTimer
let saved = new Set()
function syncSaved(){
  try { saved = new Set(JSON.parse(localStorage.getItem(key)||'[]')) }catch{}
  refresh()
}
function toast(message){
  one('#wa-toast').textContent = message
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>one('#wa-toast').textContent='',2200)
}
function refresh(parent=document){
  const count=button.querySelector('small')
  count.hidden=!saved.size
  count.textContent=saved.size
  parent.querySelectorAll('[data-wa-save]').forEach(el=>{
    const active=saved.has(el.dataset.waSave)
    el.setAttribute('aria-pressed',String(active))
    el.setAttribute('aria-label',active?'Remove from saved places':'Save place')
    const label=el.querySelector('span')
    if(label&&label.textContent!==(active?'Saved':'Save'))label.textContent=active?'Saved':'Save'
  })
}
function show(title,photo=false){
  body.replaceChildren()
  dialog.classList.toggle('wa-lightbox',photo)
  one('#wa-title').textContent=title
  if(!dialog.open)dialog.showModal()
}
function node(tag,text,parent,cls){
  const el=document.createElement(tag)
  if(text)el.textContent=text
  if(cls)el.className=cls
  parent.append(el)
  return el
}
function link(parent,label,href){
  const a=node('a',label,parent,'wa-drawer-link')
  a.href=href
  return a
}
function getIndex(){
  return cache??=fetch('/guide/find.json').then(r=>{
    if(!r.ok)throw Error('Unavailable')
    return r.json()
  }).catch(err=>{cache=null;throw err})
}
function item(parent,p,tag='a'){
  const [id,name,district,category]=p
  const el=node(tag,null,parent,'wa-result')
  if(tag==='a')el.href='/venue/'+id+'.html'
  const img=node('img',null,el)
  const symbol=category.toLowerCase()
  const glyph=/coffee|baker|dessert/.test(symbol)?'coffee':/bar|night/.test(symbol)?'moon':/hotel/.test(symbol)?'bed':/attraction|park|museum|sport/.test(symbol)?'tickets':'utensils'
  img.loading='lazy'
  img.alt=''
  img.src=p[9]&&root.dataset.tier!=='lean'&&tag==='a'?(typeof p[9]==='string'?p[9]:'/assets/venue-'+id+'.webp'):'/guide/art/'+glyph+'.svg'
  const text=node('span',name,el)
  node('small',district+' · '+category,text)
  return el
}
async function openList(){
  show('Saved places')
  if(!saved.size){
    node('p','Tap the bookmark on a place to save it here on this device.',body)
    link(body,'Browse places','/archive.html')
    return
  }
  node('p','Loading places…',body)
  try{
    const places=await getIndex()
    if(!dialog.open||dialog.classList.contains('wa-lightbox'))return
    body.replaceChildren()
    for(const id of saved){
      const p=places.find(p=>p[0]===id)
      const row=node('div',null,body,'wa-row')
      if(p)item(row,p)
      else node('span','No longer listed',row)
      const b=node('button',null,row,'wa-save')
      b.type='button'
      b.dataset.waSave=id
      b.append(button.querySelector('svg').cloneNode(true))
    }
    refresh(body)
  }catch{body.textContent='Could not load places. Please try again.'}
}
function savePlace(el){
  const id=el.dataset.waSave
  if(saved.has(id))saved.delete(id)
  else saved.add(id)
  let message=saved.has(id)?'Place saved':'Removed from saved places'
  try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{message='Storage unavailable. Changes last until you leave this page.'}
  refresh()
  if(dialog.contains(el))openList()
  else toast(message)
}
const directory=one('#guide-menu')
directory.addEventListener('close',()=>menu.setAttribute('aria-expanded','false'))
directory.addEventListener('click',e=>{
  if(e.target.closest('a,button')||e.clientX<directory.getBoundingClientRect().left)directory.close()
})
function setMenu(state){
  menu.setAttribute('aria-expanded',String(state))
  if(state) directory.showModal()
  else directory.close()
}
function paintSwitch(){
  daybreak.setAttribute('aria-checked',String(root.dataset.theme==='dark'))
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',root.dataset.theme==='dark'?'#091b15':'#fbf7ec')
}
paintSwitch()
daybreak.addEventListener('click',()=>{
  const legacy=one('.topbar [data-theme-toggle]')
  if(legacy) legacy.click()
  else {
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
    try{localStorage.setItem('white-atlas-theme',root.dataset.theme)}catch{}
  }
  paintSwitch()
  window.dispatchEvent(new Event('wa-theme'))
})
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'))
button.addEventListener('click',openList)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
})
document.addEventListener('click',async e=>{

  const el=e.target.closest('[data-wa-save]')
  if(el)savePlace(el)
  if(e.target.closest('[data-wa-close]')||e.target===dialog)dialog.close()
  const photo=e.target.closest('[data-wa-expand]')
  if(photo&&!photo.closest('.photo-fold')){
    show('Photo details',true)
    body.append(photo.querySelector('img').cloneNode(true),photo.parentNode.querySelector('figcaption').cloneNode(true))
  }
  if(e.target.closest('[data-wa-share]')){
    try{
      if(navigator.share)await navigator.share({title:document.title,url:location.href})
      else {await navigator.clipboard.writeText(location.href);toast('Link copied')}
    }catch(err){if(err.name!=='AbortError')prompt('Copy this link',location.href)}
  }
})
syncSaved()
window.addEventListener('storage',syncSaved)
window.addEventListener('pageshow',syncSaved)
const list=one('#venueList')
if(list)new MutationObserver(records=>{
 for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)refresh(node)
}).observe(list,{childList:true,subtree:true})

function setupSearch(){
 const form=one('#heroForm'), input=one('#heroSearch'), results=one('#wa-results')
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const full=input.placeholder
 const resize=()=>input.placeholder=innerWidth<620?full.split(',')[0]+'…':full
 resize()
 window.addEventListener('resize',resize)
 let focus=-1, hits=[], run=0
 function close(){
   run++
   results.hidden=true
   input.setAttribute('aria-expanded','false')
   input.removeAttribute('aria-activedescendant')
   focus=-1
 }
 function go(){
   if(focus>=0&&hits[focus])location.assign('/venue/'+hits[focus][0]+'.html')
   else location.assign('/archive.html?q='+encodeURIComponent(input.value.trim()))
 }
 async function search(){
   close()
   const query=normalize(input.value.trim())
   if(query.length<2)return
   const token=run
   let places
   try{places=await getIndex()}catch{return}
   if(token!==run||document.activeElement!==input)return
   const words=query.split(/\s+/)
   hits=places.filter(p=>{
     const hay=normalize([p[1],p[2],p[3],p[4],p[8]].join(' '))
     return words.every(w=>hay.includes(w))
   })
   const rank=p=>normalize(p[1]).startsWith(query)?0:normalize(p[1]).includes(query)?1:2
   hits=hits.sort((a,b)=>rank(a)-rank(b)).slice(0,5)
   results.replaceChildren()
   const option=(el,i)=>{
     el.setAttribute('role','option')
     el.id='wa-opt-'+i
     el.addEventListener('click',()=>{focus=i;go()})
   }
   hits.forEach((p,i)=>option(item(results,p,'div'),i))
   option(node('div','Search all places for “'+input.value.trim()+'” →',results,'wa-result'),hits.length)
   results.hidden=false
   input.setAttribute('aria-expanded','true')
 }
 input.addEventListener('input',search)
 input.addEventListener('focus',search)
 input.addEventListener('keydown',e=>{
   if(e.key==='Escape')close()
   if(!results.hidden&&['ArrowDown','ArrowUp'].includes(e.key)){
     e.preventDefault()
     const n=hits.length+1
     focus=focus<0?(e.key==='ArrowDown'?0:n-1):(focus+(e.key==='ArrowDown'?1:-1)+n)%n
     Array.from(results.children).forEach((el,i)=>el.setAttribute('aria-selected',String(i===focus)))
     results.children[focus].scrollIntoView({block:'nearest'})
     input.setAttribute('aria-activedescendant','wa-opt-'+focus)
   }
 })
 form.addEventListener('submit',e=>{
   e.preventDefault()
   window.posthog?.capture?.('search',{query:input.value.trim(),results:hits.length})
   go()
 })
 document.addEventListener('click',e=>{if(!form.contains(e.target))close()})
 document.addEventListener('focusin',e=>{if(!form.contains(e.target))close()})
 function focusSearch(){if(location.hash==='#heroSearch')input.focus()}
 focusSearch()
 window.addEventListener('hashchange',focusSearch)
 one('#wa-random').addEventListener('click',async()=>{
   try{
     const places=await getIndex()
     location.assign('/venue/'+places[Math.floor(Math.random()*places.length)][0]+'.html')
   }catch{location.assign('/local-picks.html')}
 })
 one('#navNearLink').addEventListener('click',e=>{
   e.preventDefault()
   show('Near me')
   node('p','Sort the guide by distance. Your location stays in your browser.',body)
   const find=node('button','Find nearby places',body,'wa-drawer-link')
   const status=node('p','',body)
   status.setAttribute('role','status')
   const fallback=link(body,'Open the nearest places page →','/nearest.html')
   find.onclick=()=>{
     find.disabled=true
     status.textContent='Finding your location…'
     function fail(){
       status.textContent='Location unavailable. Enable location access or browse by neighborhood.'
       fallback.href='/#districts'
       fallback.textContent='Browse neighborhoods →'
       fallback.onclick=()=>dialog.close()
       find.disabled=false
     }
     if(!navigator.geolocation)return fail()
     navigator.geolocation.getCurrentPosition(async({coords})=>{
       if(!find.isConnected)return
       try{
         const places=await getIndex()
         const miles=p=>{
           const r=Math.PI/180
           const a=Math.sin((p[6]-coords.latitude)*r/2)**2+Math.cos(coords.latitude*r)*Math.cos(p[6]*r)*Math.sin((p[7]-coords.longitude)*r/2)**2
           return 7917.6*Math.asin(Math.sqrt(a))
         }
         if(!find.isConnected)return
         const sorted=places.filter(p=>Number.isFinite(p[6])&&Number.isFinite(p[7])).sort((a,b)=>miles(a)-miles(b))
         status.textContent='Closest places first'
         find.remove()
         for(const p of sorted.slice(0,30)){
           const row=node('div',null,body,'wa-row')
           item(row,p)
           node('small',miles(p).toFixed(1)+' mi',row)
         }
         body.append(fallback)
       }catch{fail()}
     },fail,{timeout:10000,maximumAge:120000})
   }
 })
 const clock=one('.wa-local time')
 const format=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})
 function tick(){clock.textContent=format.format(new Date())+' ET'}
 tick()
 setInterval(tick,30000)
 window.posthog?.capture?.('$pageview',{app_view:'home'})
}
if(one('#wa-home'))setupSearch()
const areaSearch=one('.area-search input')
if(areaSearch){
 const groups=Array.from(document.querySelectorAll('.area-group'))
 const simplify=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
 let expanded
 function filterAreas(){
   const q=simplify(areaSearch.value)
   if(q&&!expanded)expanded=groups.map(g=>g.open)
   groups.forEach((g,i)=>{
     const links=Array.from(g.querySelectorAll('a'))
     for(const a of links)a.hidden=!simplify(a.dataset.name).includes(q)&&!simplify(g.querySelector('strong').textContent).includes(q)
     const count=links.filter(a=>!a.hidden).length
     g.hidden=count===0
     g.querySelector('small').textContent=count+(count===1?' area':' areas')
     if(q)g.open=count>0
     else if(expanded)g.open=expanded[i]
   })
   if(!q)expanded=null
   one('.area-empty').hidden=groups.some(g=>!g.hidden)
 }
 areaSearch.addEventListener('input',filterAreas)
 areaSearch.onkeydown=e=>{
   if(e.key==='Enter'&&areaSearch.value.trim())one('.area-group:not([hidden]) a:not([hidden])')?.click()
 }
 filterAreas()
}
const library=one('.library .switchboard')
if(library){
 function choose(hash){
   for(const a of library.children){
     const active=a.hash===(hash==='#past'?'#past':'#today')
     a.setAttribute('aria-current',active?'true':'false')
     one(a.hash).hidden=!active
   }
 }
 library.onclick=e=>{
   const a=e.target.closest('a')
   if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   if(location.hash!==a.hash)history.pushState(null,'',a.hash)
   choose(a.hash)
 }
 addEventListener('popstate',()=>choose(location.hash))
 choose(location.hash)
}
// Without scripting the same links are an ordinary contents list below the article.
const contents=one('#page-contents')
if(contents&&one('.open-contents')){
 const trigger=one('.open-contents')
 trigger.setAttribute('aria-haspopup','dialog')
 trigger.setAttribute('aria-controls','wa-dialog')
 contents.hidden=true
 trigger.onclick=e=>{
   e.preventDefault()
   show(contents.getAttribute('aria-label'))
   const links=contents.cloneNode(true)
   links.removeAttribute('id')
   links.hidden=false
   links.className='chapter-links'
   body.append(links)
   links.onclick=event=>{
     const a=event.target.closest('a')
     if(!a)return
     dialog.close()
     if(a.hash&&a.pathname===location.pathname){
       const target=document.getElementById(decodeURIComponent(a.hash.slice(1)))
       if(target){
         if(!target.hasAttribute('tabindex'))target.tabIndex=-1
         target.focus({preventScroll:true})
       }
     }
   }
 }
}
const dock=one('#wa-links')
const tabs=Array.from(dock.children)
function magnify(x){
 if(root.dataset.tier!=='full')return
 for(const tab of tabs){
   const b=tab.getBoundingClientRect()
   const amount=Math.max(0,1-Math.abs(x-b.left-b.width/2)/148)
   tab.style.setProperty('--zoom',1+.38*amount**2)
 }
}
dock.onpointermove=e=>magnify(e.clientX)
dock.onpointerleave=()=>magnify(-500)
dock.onfocusin=e=>{const b=e.target.getBoundingClientRect(); magnify(b.left+b.width/2)}
dock.onfocusout=()=>magnify(-500)
export {show,body}
