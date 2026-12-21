import {createGiftScene} from '../gift/GiftBox/giftScene'
import {createOpening,OPEN_END} from '../gift/GiftBox/opening'
export function mount(canvas,theme='dark'){
 const gift=createGiftScene({theme,pixelRatio:1,distance:5.9,boxColor:'#086143',ribbonColor:'#ffc669'})
 const renderer=gift.attach(canvas)
 const opening=createOpening(gift)
 const size=canvas.width
 // Match the 160% canvas in winter.css. Leave room for the lid and spark burst.
 const frame=zoom=>{
   const span=size*zoom/1.6
   return {x:(size-span)/2,y:(size-span)/2,size:span}
 }
 renderer.setSize(size,size,false)
 opening.start({width:size,height:size,time:0,from:frame(1.18),to:frame(1.38),center:[size/2,size/2],tiles:[]})
 opening.renderIdle(0)
 return {
   draw(t){opening.render(Math.min(OPEN_END,t*OPEN_END))},
   dispose(){opening.dispose();renderer.dispose();renderer.forceContextLoss()}
 }
}
