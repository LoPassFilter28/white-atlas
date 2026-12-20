const scene=document.querySelector('.wa-scene')
const slides=[...scene.querySelectorAll('img')]
const controls=document.querySelector('.wa-slide-controls')
const link=controls.querySelector('a')
const dots=[...controls.querySelectorAll('[aria-pressed]')]
const root=document.documentElement
const mode=()=>root.dataset.tier
const wrap=n=>(n+slides.length)%slides.length
let current=0, gesture=null, transition=null, lens, animate
function picture(i){
 const key=i===0&&root.dataset.theme==='light'?'sunrise':slides[i].dataset.key
 const img=slides[i]
 if(img.dataset.loaded!==key){
   img.dataset.loaded=key
   const small='/guide/art/'+key+'-sm.webp'
   const large='/guide/art/'+key+'.webp'
   if(key==='eola'&&img.getAttribute('src')===large)return img
   img.sizes='(max-width: 800px) 265px, 80vw'
   img.srcset=mode()==='full'?small+' 800w, '+large+' 1920w':small+' 800w'
   img.src=mode()==='full'?large:small
 }
 return img
}
picture(0)
window.addEventListener('wa-theme',()=>{if(!current)picture(0)})
if(mode()!=='lean')import('./motion.js').then(m=>{
 animate=m.animate
 if(mode()==='full')animate('.wa-overline',{opacity:[.4,1],transform:['translateY(8px)','none']},{duration:.5})
})
let loading=false
function warm(){
 if(mode()!=='full'||loading)return
 loading=true
 import('./liquid.js').then(m=>lens=m.makeLens(scene)).catch(()=>{})
 picture(wrap(current+1))
}
scene.addEventListener('pointermove',warm,{once:true})
scene.addEventListener('pointerdown',warm)
controls.addEventListener('pointerenter',warm)
scene.addEventListener('focus',warm)
function commit(i){
 current=i
 const img=picture(i)
 slides.forEach((s,j)=>{s.hidden=i!==j;s.style.opacity='';s.style.zIndex=''})
 dots.forEach((d,j)=>d.setAttribute('aria-pressed',String(i===j)))
 link.href=img.dataset.href
 link.querySelector('span').textContent=img.dataset.name
 if(animate&&mode()!=='lean')animate(link,{opacity:[.3,1],transform:['translateY(5px)','none']},{duration:.32})
}
function draw(){
 const tx=transition
 if(!tx?.ready)return
 if(tx.liquid)lens.draw(tx.t,tx.pivot)
 else if(mode()!=='lean'){
   tx.img.style.zIndex='1'
   tx.img.style.opacity=tx.t
   tx.img.hidden=false
 }
}
function finish(tx){
 if(tx!==transition)return
 if(tx.target)commit(tx.index)
 else {tx.img.hidden=true;tx.img.style.opacity='';tx.img.style.zIndex=''}
 lens?.end()
 transition=null
}
function settle(target){
 const tx=transition
 if(!tx)return
 tx.target=target
 if(!tx.ready)return
 const from=tx.t, start=performance.now()
 const duration=(tx.liquid?820:400)*Math.sqrt(Math.abs(target-from))
 if(mode()==='lean'||duration<12)return finish(tx)
 function frame(now){
   if(tx!==transition)return
   const f=Math.min(1,Math.max(0,(now-start)/duration))
   tx.t=from+(target-from)*(f*f*(3-2*f))
   draw()
   if(f===1)finish(tx)
   else requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
async function begin(index,dir){
 const img=picture(index)
 const tx=transition={img,index,t:0,pivot:.5}
 try{await img.decode()}catch{
   if(tx===transition)transition=null
   img.dataset.loaded=''
   return
 }
 if(transition!==tx)return
 try{tx.liquid=mode()==='full'&&lens?.start(slides[current],img,dir)}catch{tx.liquid=false}
 tx.ready=true
 draw()
 if(tx.target!==undefined)settle(tx.target)
}
function move(n){
 if(transition||n===0||gesture)return
 begin(wrap(current+n),Math.sign(n))
 settle(1)
}
controls.querySelectorAll('[data-delta]').forEach(b=>b.onclick=()=>move(+b.dataset.delta))
dots.forEach((d,i)=>d.onclick=()=>move(i-current))
for(const area of [controls,scene])area.addEventListener('keydown',e=>{
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
})
scene.onpointerdown=e=>{
 if(transition||gesture||!e.isPrimary||e.button!==0)return
 gesture={x:e.clientX,y:e.clientY,id:e.pointerId,time:performance.now()}
 scene.setPointerCapture(e.pointerId)
}
scene.onpointermove=e=>{
 const g=gesture
 if(!g||e.pointerId!==g.id)return
 const dx=g.x-e.clientX
 if(!g.dir){
   if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(g.y-e.clientY))return
   g.dir=Math.sign(dx)
   begin(wrap(current+g.dir),g.dir)
 }
 if(!transition)return
 transition.t=Math.max(0,Math.min(1,dx*g.dir/(scene.clientWidth*.72)))
 transition.pivot=(e.clientY-scene.getBoundingClientRect().top)/scene.clientHeight
 if(!g.frame)g.frame=requestAnimationFrame(()=>{g.frame=0;draw()})
}
function release(e){
 if(gesture?.id!==e.pointerId)return
 const dx=(gesture.x-e.clientX)*gesture.dir
 const velocity=dx/Math.max(1,performance.now()-gesture.time)
 if(transition)settle(+(e.type==='pointerup'&&(transition.t>.2||dx>35&&velocity>.3)))
 gesture=null
}
scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=release
