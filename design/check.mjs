import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
const read = f=>readFileSync(f,'utf8')
const files = new Set(readdirSync('dist',{recursive:true}).map(p=>p.replaceAll('\\','/')))
const errors = new Map()
let count=0, structured=0, venues=0
const data=JSON.parse(read('places.json')).places
assert.equal(JSON.parse(read('dist/guide/find.json')).length,data.length)
for(const f of files) {
 if(!f.endsWith('.html')) continue
 count++
 const html=read('dist/'+f)
 assert.equal(html.match(/id="wa-nav"/g)?.length,1,f)
 assert.equal(html.match(/id="guide-menu"/g)?.length,1,f)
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
console.log({count,structured,venues,missing:errors.size})
if(errors.size) {console.error([...errors].slice(0,18));process.exitCode=1}
