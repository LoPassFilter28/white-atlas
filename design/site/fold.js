// Expand on hover/focus, glide the focal point and open the full-size original.
import {show,body} from './site.js'
function setup(){
 for(const group of document.querySelectorAll('.photo-fold')){
  const frames=Array.from(group.querySelectorAll('figure'))
  const keys=frames.map(f=>f.querySelector('button'))
  const select=index=>{
   frames.forEach((frame,i)=>{
    frame.style.setProperty('--offset',Math.sign(index-i))
    frame.classList.toggle('expanded',i===index)
    keys[i].setAttribute('aria-pressed',String(index===i))
   })
  }
  keys.forEach((key,i)=>{
   key.onpointerenter=e=>{if(e.pointerType==='mouse')select(i)}
   key.onfocus=()=>{if(key.matches(':focus-visible'))select(i)}
   key.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      const next=(i+(e.key==='ArrowLeft'?-1:1)+frames.length)%frames.length
      select(next)
      keys[next].focus()
    }
   }
   key.onclick=()=>{
    if(!frames[i].classList.contains('expanded')){select(i);return}
    show('Photo '+(i+1)+' of '+frames.length,true)
    body.append(key.querySelector('img').cloneNode(true),frames[i].querySelector('figcaption').cloneNode(true))
   }
  })
  select(0)
 }
}
setup()
