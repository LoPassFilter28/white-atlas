import {icon, candy, save, placeArt} from './ui.mjs'
import {photos} from './photos.mjs'

// The source files own editorial copy, outbound links, photo credits and JSON-LD.
// Only the region between the header and the write-up changes shape.
export function venue(source,id,place) {
  const old = source.match(/<header class="hero[^>]*>[\s\S]*?<\/header>/)?.[0]
  if(!old) throw Error('Missing venue header '+id)
  const title = old.match(/<h1>[\s\S]*?<\/h1>/)[0]
  const sub = old.match(/<p class="sub">[\s\S]*?<\/p>/)[0]
  const crumbs = old.match(/<p class="crumbs">[\s\S]*?<\/p>/)[0]
  const extra=photos.get(id)
  const caption = old.match(/<p class="hero-cap">[\s\S]*?<\/p>/)?.[0] || (extra&&`<p class="hero-cap">${extra.credit}</p>`)
  const image = old.match(/<img [^>]*>/)?.[0] || (extra&&`<img src="${extra.src}" alt="${extra.alt}" fetchpriority="high">`)
  const directions = source.match(/<a class="action" href="https:\/\/www.google.com\/maps[^>]*>/)?.[0]
  const art = placeArt(place)
  const hero = `<header class="wa-wrap wa-place">
    <div class="wa-place-copy">
      ${crumbs}
      ${title}
      ${sub}
      <div class="wa-place-tools">
        ${directions?directions+icon('locate')+' Directions</a>':''}
        ${place?save(id,true):''}
        <button type="button" data-wa-share>${icon('share')} Share</button>
      </div>
    </div>
    ${image?`<figure><button aria-label="View full photograph" data-wa-expand type="button">${image}${icon('expand')}</button>
    <figcaption>${caption}</figcaption></figure>`:`<div class="wa-place-art" aria-hidden="true">${candy(art,165)}</div>`}
  </header>`
  return source.replace(old,()=>hero)
}
