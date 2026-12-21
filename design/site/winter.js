const button=document.querySelector('#gift')
const label=button.querySelector('span')
const list=document.querySelector('#outings')
const tier=()=>document.documentElement.dataset.tier
const filter=document.querySelector('#holiday-filter')
const articles=[...list.querySelectorAll('article')]
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date())
for(const card of articles){
 if(today>card.dataset.end)card.querySelector('.season-date').append(' · Ended')
}
filter.onchange=()=>{
 let n=0
 for(const card of articles){
   card.hidden=filter.selectedIndex!==0&&card.dataset.area!==filter.value
   if(!card.hidden)n++
 }
 list.querySelector('.season-count').textContent=n+' outing'+(n===1?'':'s')
}
let active=false,engine,frame,deadline,run=0
function finish(){
 if(!active)return
 active=false
 clearTimeout(deadline)
 cancelAnimationFrame(frame)
 engine?.dispose()
 engine=null
 button.querySelector('canvas')?.remove()
 label.textContent='Open again'
 button.setAttribute('aria-label','Open gift again')
 button.classList.remove('playing')
 if(tier()!=='lean'){
   button.classList.add('replay')
   setTimeout(()=>button.classList.remove('replay'),1100)
 }
 list.focus({preventScroll:true})
 list.scrollIntoView({behavior:tier()==='lean'?'instant':'smooth'})
}
async function open(){
 if(active){finish();return}
 active=true
 const ticket=++run
 button.classList.remove('replay')
 if(tier()==='lean')return finish()
 label.textContent='Skip opening'
 button.setAttribute('aria-label','Skip opening')
 deadline=setTimeout(finish,5200)
 try{
  const {mount}=await import('./fx/season.js')
  if(!active||ticket!==run)return
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=tier()==='full'?896:576
  canvas.setAttribute('aria-hidden','true')
  button.append(canvas)
  engine=mount(canvas)
  button.classList.add('playing')
  let start
  function draw(now){
    if(!active)return
    start??=now
    const t=Math.min(1,(now-start)/2450)
    engine.draw(t)
    if(t===1)finish()
    else frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
 }catch{if(ticket===run)finish()}
}
button.onclick=open
button.parentNode.querySelector('a').onclick=()=>{if(active)finish()}
addEventListener('keydown',e=>{if(active&&e.key==='Escape')finish()})
addEventListener('wheel',()=>{if(active&&scrollY>45)finish()},{passive:true})
if(location.hash==='#unwrap'){
 history.replaceState(null,'',location.pathname)
 open()
}
