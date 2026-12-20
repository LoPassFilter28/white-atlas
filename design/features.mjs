import {icon,save} from './ui.mjs'

const alternate = {
  ava:'The dining room at AVA Mediterranean in Winter Park',
  'rusteak-thornton-park':'A second view of the food at Rusteak in Thornton Park'
}
export function fold(html,id){
 if(!alternate[id]&&id!=='edc')return html
 const wrap=body=>`<div class="photo-fold" role="group" aria-label="Photo gallery">${body.replace('<figure>', '<figure class="expanded">')}</div>`
 if(id==='edc'){
  return html.replace(/<div class="band">[\s\S]*?<\/figure>\s*<\/div>/,band=>wrap(
    [...band.matchAll(/<figure[^>]*>[\s\S]*?(<img[\s\S]*?\/>)[\s\S]*?(<figcaption>[\s\S]*?<\/figcaption>)/g)].map(([,img,caption],i)=>
    `<figure><button type="button" aria-label="View stage photo ${i+1}">${img}${icon('expand')}</button>${caption}</figure>`).join('')))
 }
 return html.replace(/<figure><button aria-label="View full photograph"[\s\S]*?<\/figure>/,first=>wrap(
   first+`<figure><button type="button" aria-label="View second photograph"><img src="/assets/picks/${id}.webp" alt="${alternate[id]}" loading="lazy">${icon('expand')}</button><figcaption>${alternate[id]}. <a href="/local-picks.html">Local picks</a></figcaption></figure>`))
}

export function nightlife(html,files,places){
 const feature=`<aside class="music-library">
   <div id="tiles" aria-hidden="true"></div>
   <div><span>From xMella</span><h2>Living Library</h2>
    <a href="https://xmella.me/living-library/">Open the library ${icon('up')}</a>
   </div>
   <button class="fx-toggle" type="button" hidden>Pause effects</button>
 </aside>`
 return html.replace('<header class="hero">','<header class="hero"><div id="beams" aria-hidden="true"></div>')
  .replace('<h1>The Orlando Sound</h1>','<h1>The Orlando <em>Sound</em></h1>')
  .replace('<a href="#practical">Practical notes</a>','<a href="#practical">Practical notes</a><a href="#library">Living Library</a>')
  .replace('<section class="sec" id="crews">',feature.replace('<aside ','<aside id="library" ')+'<section class="sec" id="crews">')
  .replace(/<article class="card">\s*(<h3><a href="\/venue\/([\w-]+)\.html">)/g,(_,title,id)=>{
   const photo=files.has('venue-'+id+'.webp')?`<img class="room-img" src="/assets/venue-${id}.webp" alt="" loading="lazy">`:''
   return `<article class="card">${photo}${places.has(id)?save(id):''}${title}`
  })
  .replace('</header>','<button class="fx-toggle" type="button" hidden>Pause effects</button></header>')
}
