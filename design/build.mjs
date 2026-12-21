import {readFileSync,writeFileSync,mkdirSync,cpSync,readdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {christmas, invitation} from './season.mjs'
import {fold,nightlife} from './features.mjs'
import {home} from './home.mjs'
import {venue} from './venue.mjs'
import {init, nav, drawer, candy, save, icon, placeArt, escape} from './ui.mjs'
import {catalog,storiesPage,storyLinks} from './stories.mjs'
import {photos} from './photos.mjs'

const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n')
const out = 'dist/'
const write = (file,data) => writeFileSync(out+file,data)
const directory = JSON.parse(read('places.json'))
const {places} = directory
const records = catalog(read)
const byId = new Map(places.map(p=>[p.id,p]))
const files = new Set(readdirSync('assets'))
const pages = []
for(const dir of ['','venue/','history/']){
  mkdirSync(out+dir,{recursive:true})
  for(const name of readdirSync(dir||'.',{withFileTypes:true})){
    if(name.isDirectory()||name.name.startsWith('.')||name.name==='vercel.json') continue
    const file=dir+name.name
    if(file.endsWith('.html')) pages.push(file)
    else if(/\.(png|svg|ico|txt|xml|webmanifest|json|webp|jpg|css|js)$/.test(file)) cpSync(file,out+file)
  }
}
for(const dir of ['assets','fonts','img','history/img','design/site']){
  cpSync(dir,out+(dir==='design/site'?'guide':dir),{recursive:true})
}
for(const p of places) if(!pages.includes('venue/'+p.id+'.html')) throw Error('Missing venue '+p.id)
for(const [id,photo] of photos){
 const place=byId.get(id)
 if(!place||!files.has(photo.src.slice(8)))throw Error('Missing photo or place '+id)
 place.photo=true
 place.photoUrl=photo.src
}
for(const p of places)if(!p.photo)p.glyph=placeArt(p)
write('places.json',JSON.stringify(directory))
write('guide/find.json',JSON.stringify(places.map(p=>[p.id,p.name,p.district,p.category,p.categoryDetail,p.price,p.lat,p.lng,p.tags.join(' '),p.photoUrl||+files.has('venue-'+p.id+'.webp')])))
const shared = new Set()
function cached(code,ext) {
 const name='guide/'+createHash('sha256').update(code).digest('hex').slice(0,16)+'.'+ext
 if(!shared.has(name)){write(name,code);shared.add(name)}
 return '/'+name
}

// Archive records and old hand-edited guides stay usable without a framework.
// Publish common inline styles and repeated widgets once, under immutable URLs.
function bundle(source){
 return source.replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi,(all,attrs,css)=>{
   if(css.length<340||/url\(\s*['"]?(?!data:|\/|https?:|#)[a-z.]/i.test(css)||attrs.includes('$'))return all
   return `<link rel="stylesheet"${attrs} href="${cached(css,'css')}">`
 }).replace(/<script id="(fyi-chat-js|ask-local-js)">([\s\S]*?)<\/script>/g,(_,id,js)=>`<script id="${id}" src="${cached(js,'js')}"></script>`)
}
function landing(src) {
 const areas=[...src.matchAll(/<div class="di-group"><h3>(.*?)<\/h3><ul>(.*?)<\/ul>/g)].map(([,title,links])=>
 [title,[...links.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(([,href,name])=>[name,href])])
 const other=pages.filter(f=>f.endsWith('-finder.html')&&!areas.some(([,list])=>list.some(([,href])=>href==='/'+f||href==='/'+f.replace('-finder','-district-guide')||href==='/'+f.replace('-finder','-guide'))))
 for(const file of other){
   const title=read(file).match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1]
   if(title)areas[3][1].push([title,'/'+file])
 }
 const footer=src.match(/<footer class="footer">([\s\S]*?)<\/footer>/)[1]
 const season=src.match(/<span class="evf-kicker">(.*?)<\/span>/)?.[1]||'Orlando'
 const head=src.slice(0,src.indexOf('<style>')).replace(/<script>\/\* Home build[\s\S]*?<\/script>/,'').replaceAll(' across 12 districts',' across Greater Orlando')
 const meta=src.slice(src.indexOf('<link rel="icon"'),src.indexOf('<style id="phase2-home-css">'))
 const widget=src.match(/<style id="fyi-chat-css">[\s\S]*?<\/style>/)[0]
 const chat=src.slice(src.indexOf('<button class="fyi-chat-btn"'),src.indexOf('</script>',src.indexOf('<script id="fyi-chat-js">'))+9)
 return head+meta+widget+'<link rel="preload" href="/fonts/urbanist-latin.woff2" as="font" type="font/woff2" crossorigin></head><body>'+
 home({areas,places,footer,season,records})+chat+'</body></html>'
}
function listings(html){
 return html.replace(/<article class="vcard">(\s*<h3><a href="\/venue\/([\w-]+)\.html">[\s\S]*?)<\/article>/g,(original,content,id)=>{
   const p=byId.get(id)
   const src=photos.get(id)?.src||(files.has('venue-'+id+'.webp')?'/assets/venue-'+id+'.webp':'')
   const glyph=placeArt(p)
   const image=`<a class="wa-list-photo${src?'':' illustrated'}" href="/venue/${id}.html" tabindex="-1" aria-hidden="true">${src?`<img src="${src}" alt="" loading="lazy" decoding="async">`:candy(glyph,64)}</a>`
   if(!content.includes('class="desc"')&&p?.description)content+=`<p class="desc">${escape(p.description)}</p>`
   if(!content.includes('class="dirs"')){
     const directions=read('venue/'+id+'.html').match(/<a class="action" href="https:\/\/www.google.com\/maps[^>]*>[^<]*<\/a>/)?.[0]
     if(directions)content+=`<p class="dirs">${directions}</p>`
   }
   const details=content.replace(/<p class="desc">([\s\S]*?)<\/p>/,(_,desc)=>`<details class="place-notes"><summary>About this place ${icon('chevron')}</summary><p class="desc">${desc}</p></details>`)
   return `<article class="vcard">${image}${p?save(id):''}${details}</article>`
 })
}
function essayCards(html){
 return html.replace(/<a class="vcard2-photo" href="\/venue\/([\w-]+)\.html"([^>]*)><span class="vcard2-plate">[^<]*<\/span><\/a>/g,(all,id,attrs)=>{
   const src=photos.get(id)?.src
   const glyph=placeArt(byId.get(id))
   return `<a class="vcard2-photo${src?'':' illustrated'}" href="/venue/${id}.html"${attrs}>${src?`<img src="${src}" alt="" loading="lazy">`:candy(glyph,54)}</a>`
 }).replace(/(<div class="card-grid wide">[\s\S]*?<\/article><\/div>)/,(_,grid)=>`<details class="directory-list"><summary>Browse the full list ${icon('chevron')}</summary>${grid}</details>`)
}
const css = ['base','home','inside'].map(name=>'/guide/'+name+'.css')
pages.push('christmas.html','stories.html')
write('sitemap.xml',read('sitemap.xml').replace('</urlset>','<url><loc>https://407.fyi/christmas.html</loc></url>\n<url><loc>https://407.fyi/stories.html</loc></url>\n</urlset>'))
for(const file of pages){
 let html=file==='christmas.html'?christmas():file==='stories.html'?storiesPage(records):read(file)
 const id=file.split('/').at(-1).slice(0,-5)
 const kind=file.startsWith('venue/')?'venue':file.startsWith('history/')?'story':id==='index'?'home':id==='archive'?'archive':id.endsWith('-finder')?'district':html.includes('class="glide')?'essay':'guide'
 if(kind==='home') html=landing(html).replace('<a id="events-feature"',invitation+'<a id="events-feature"')
 if(id==='events')html=html.replace('<section class="sec cal-sec"', '<div class="wa-wrap calendar-gift">'+invitation+'</div><section class="sec cal-sec"')
 if(id==='edm') html=nightlife(html,files,byId)
 if(kind==='essay')html=essayCards(html)
 if(['guide','story','essay','district'].includes(kind))html=storyLinks(html,kind,id,records)
 if(kind!=='venue')html=html.replaceAll('href="/?district=','href="/archive.html?district=')
 if(kind==='venue') html=venue(html,id,byId.get(id))
 if(kind==='district') html=listings(html).replace(/Unknown author\s*Unknown author/g,'Unknown author')
 if(kind==='venue'||id==='edc') html=fold(html,id)
 if(kind==='archive') html=html.replace(/<button class="category-pill"[^>]+data-category-chip="(\w+)"[^>]*>/g,(all,k)=>all+candy(({eat:'utensils',drink:'moon',do:'tickets',shop:'shopping-bag',stay:'bed',coffee:'coffee'})[k],26))
   .replace('<div class="venue-media">',()=>'<div class="venue-media">'+save('${esc(p.id)}'))
   .replace('>View venue</a>',()=>'>View venue '+icon('next')+'</a>')
   .replace('>Directions</a>',()=>'>Directions '+icon('up')+'</a>')
 const page=kind==='home'?'home':kind==='archive'||kind==='venue'?1:kind==='district'?2:['essay','story'].includes(kind)||id==='stories'?0:id==='events'?3:-1
 const styles=['navigation','polish','reading']
 if(kind==='archive'||kind==='district')styles.push('listings')
 if(['home'].includes(kind)||['events','christmas'].includes(id))styles.push('winter')
 const folded=html.includes('class="photo-fold"')
 const picker=['archive','christmas'].includes(id)
 if(folded||picker)styles.push('control')
 if(id==='edm')styles.push('fx/night','edm')
 const links=[css[0],css[kind==='home'?1:2],...styles.map(s=>'/guide/'+s+'.css')].map(url=>`<link rel="stylesheet" href="${url}">`).join('')
 const extra=[folded&&'fold',picker&&'select',id==='edm'&&'edm',kind==='home'&&'gallery']
   .filter(Boolean).map(module=>`<script type="module" src="/guide/${module}.js"></script>`).join('')
 html=html.replace(/<link rel="icon" href="\/favicon.svg"/g,'<link rel="icon" href="/guide/mark.svg"')
   .replace(/<\/head>/i,()=>init+links+'<script type="module" src="/guide/site.js"></script>'+extra+'</head>')
   .replace(/<body([^>]*)>/i,(_,attrs)=>`<body${attrs} data-wa="${kind}" data-page="${id}"><a class="wa-skip" href="#wa-content">Skip to content</a>${nav(page)}<div id="wa-content" tabindex="-1"></div>`)
   .replace(/<\/body>/i,()=>drawer+'</body>')
 if(!html.includes('id="wa-nav"')||!html.includes('/guide/site.js'))throw Error(file+' has invalid markup')
 if(kind==='archive')html=html.replace('<span class="venue-plate">${esc(p.district||\'\')}</span>',()=>candy("${esc(p.glyph||'compass')}"))
 write(file,bundle(html))
}
console.log('Built '+pages.length+' pages, '+places.length+' places, '+shared.size+' cached resources.')
