import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
import {photos} from './photos.mjs'
const read = f=>readFileSync(f,'utf8')
const files = new Set(readdirSync('dist',{recursive:true}).map(p=>p.replaceAll('\\','/')))
const errors = new Map()
let count=0, structured=0, venues=0
const data=JSON.parse(read('places.json')).places
const built=JSON.parse(read('dist/places.json')).places
assert.equal(data.length,built.length)
for(const p of built){
 const url=p.photo?(p.photoUrl||'/assets/venue-'+p.id+'.webp'):'/guide/art/'+p.glyph+'.svg'
 assert(files.has(url.slice(1)),p.id+' has missing artwork')
 if(photos.has(p.id)){
  const page=read('dist/venue/'+p.id+'.html')
  assert(page.includes(photos.get(p.id).src)&&page.includes(photos.get(p.id).credit),p.id)
 }
}
const areas=new Set(data.map(p=>p.district_id))
let chapters=0, listings=0
assert.equal(JSON.parse(read('dist/guide/find.json')).length,data.length)
for(const f of files) {
 if(!f.endsWith('.html')) continue
 count++
 const html=read('dist/'+f)
 assert.equal(html.match(/id="wa-nav"/g)?.length,1,f)
 assert.equal(html.match(/id="guide-menu"/g)?.length,1,f)
 assert(html.includes('href="/stories.html"')&&html.includes(' Menu</button>'),f)
 if(f==='index.html')assert.equal(html.match(/<a [^>]*data-name=/g)?.length,areas.size)
 if(f==='stories.html'){
  assert.equal(html.match(/<article>/g)?.length,24)
  assert(read('dist/sitemap.xml').includes('407.fyi/stories.html'))
 }
 if(f==='archive.html'){
   assert(html.includes('id="districtChoice"')&&!html.includes('id="districtTabs"'))
   const card=html.slice(html.indexOf('function card(p)'),html.indexOf('function districtMatches('))
   assert.match(card,/class="venue-media"><button[^>]*data-wa-save=/)
   assert.match(card,/class="venue-quick-actions">\s*<a class="quick-page"[\s\S]*?<a class="quick-directions"/)
   for(const action of ['quick-ig','copy-place','flag-closure'])assert(card.includes('class="'+action+'"'),action)
   assert(html.includes('<dialog class="export-layer"')&&html.includes("$('#exportLayer').showModal()"))
   // A legacy phone rule once forced the whole action group into a single narrow column.
   for(const [,css] of html.matchAll(/href="\/(guide\/[\w-]+\.css)"/g)){
     assert.doesNotMatch(read('dist/'+css),/\.venue-quick-actions\s*\{(?:[^}]*;)?\s*width:\s*\d+px/i,css)
   }
 }
 if(f.endsWith('-finder.html')){
   for(const [card] of html.matchAll(/<article class="vcard">[\s\S]*?<\/article>/g)){
     assert(card.includes('class="place-notes"')&&card.includes('class="dirs"'),f)
     listings++
   }
 }
 if(html.includes('class="open-contents"')){
   const index=html.match(/<nav id="page-contents"[\s\S]*?<\/nav>/)?.[0]
   assert(index,f+' has no contents list')
   for(const [,id] of index.matchAll(/href="#([^"]+)"/g)){
     assert(html.includes('id="'+id+'"'),f+' lacks '+id)
     chapters++
   }
 }
 if(f==='index.html'||f==='events.html')assert(html.includes('/christmas.html#unwrap'),f)
 if(f==='edm.html'){
   assert(html.includes('id="beams"')&&html.includes('id="tiles"'))
   assert(html.includes('xmella.me/living-library'))
   assert(files.has('guide/fx/night.js'))
 }
 if(f==='christmas.html'){
   assert(files.has('guide/fx/season.js'))
   assert.equal(html.match(/<article data-area=/g)?.length,6)
   assert(read('dist/sitemap.xml').includes('407.fyi/christmas.html'))
 }
 if(['edc.html','venue/ava.html','venue/rusteak-thornton-park.html'].includes(f)){
   assert(html.includes('class="photo-fold"')&&html.includes('/guide/fold.js')&&html.includes('<figure class="expanded">'),f)
   for(const [,src] of read(f).matchAll(/<img [^>]*src="([^"]+)"/g))assert(html.includes(src),src)
 }
 for(const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/g)){
   JSON.parse(match[1])
   structured++
 }
 if(f.startsWith('venue/')){
   const original=read(f)
   assert(html.includes(original.match(/<h1>[\s\S]*?<\/h1>/)[0]),f)
   assert(html.includes(original.match(/<section class="sec" id="story">[\s\S]*?<\/section>/)[0].replaceAll('\r\n','\n')),f)
   for(const img of original.matchAll(/<img [^>]+>/g))assert(html.includes(img[0]),f)
   venues++
 }
 const body=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<!--[\s\S]*?-->/g,'')
 for(const [,url] of body.matchAll(/\b(?:href|src)="([^"?#]+)(?:[?#][^"]*)?"/g)){
   if(/^(?:\w+:|\/\/)/.test(url))continue
   const dest=decodeURIComponent(new URL(url,'https://407.fyi/'+f).pathname).slice(1)||'index.html'
   if(!files.has(dest))errors.set(dest,f)
 }
}
console.log({count,structured,venues,chapters,listings,photos:built.filter(p=>p.photo).length,missing:errors.size})
if(errors.size) {console.error([...errors].slice(0,18));process.exitCode=1}
