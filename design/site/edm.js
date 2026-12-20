const toggles=document.querySelectorAll('.fx-toggle')
const hide=hidden=>toggles.forEach(btn=>btn.hidden=hidden)
const root=document.documentElement
const effects=[document.querySelector('#beams'),document.querySelector('#tiles')]
const active=new Map()
let paused=false
const io=new IntersectionObserver(entries=>{
 for(const entry of entries) {
  const node=entry.target
  node.inView=entry.isIntersecting
  update(node)
 }
})
document.addEventListener('visibilitychange',()=>effects.forEach(update))
let stage
function update(node){
 if(!stage)return
 const on=!paused&&!document.hidden&&node.inView&&root.dataset.tier!=='lean'
 if(on&&!active.has(node))active.set(node,stage(node,root.dataset.tier))
 if(!on&&active.has(node)){
   active.get(node)()
   active.delete(node)
 }
}
for(const toggle of toggles)toggle.onclick=()=>{
 paused=!paused
 toggles.forEach(btn=>btn.textContent=paused?'Play effects':'Pause effects')
 effects.forEach(update)
}
async function init(){
 if(root.dataset.tier==='lean'){
   hide(true)
   effects.forEach(update)
   return
 }
 if(!window.WebGL2RenderingContext)return
 if(!stage){
   stage=(await import('./fx/night.js')).stage
   effects.forEach(el=>{if(el)io.observe(el)})
 }
 hide(false)
 effects.forEach(update)
}
const refresh=()=>init().catch(()=>hide(true))
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-tier']})
refresh()
