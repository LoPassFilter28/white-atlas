
import {icon} from './ui.mjs'

export function catalog(read){
 const records=Array.from(read('history.html').matchAll(/<h3><a href="\/history\/([\w-]+)\.html">([^<]+?): ([^<]+)<\/a><\/h3>\s*<p class="history-story">([^<]+)<\/p>/g),
 ([,key,name,title,desc])=>{
  const base=({downtown:'downtown-orlando','i-drive':'international-drive'})[key]||key
  const guide=base+(key==='milk-district'?'-guide':'-district-guide')
  const old=read('history/'+key+'.html')
  const modern=read(guide+'.html')
  const src=modern.match(/<img class="scene-img" src="\/?([^"]+)"/)[1]
  const then=old.match(/<header[\s\S]*?<img [^>]*?src="([^"]+)"/)[1]
  const sub=modern.match(/<p class="sub">([^<]+)<\/p>/)[1]
  const credit=key==='mills-50'?'Mural by PJSVEJDA, photographed by 407 FYI.':modern.match(/<p class="photo-credit">([\s\S]*?)<\/p>/)?.[1]
  return {key,name,title,desc,sub,src:'/'+src,then,credit,guide,finder:base+'-finder'}
 })
 if(records.length!==12)throw Error('Incomplete story directory')
 return records
}

export function storiesPage(records){
 const group=history=>`<div class="reading-grid" id="${history?'past':'today'}">
 ${records.map(r=>`<article>
   <a href="${history?'/history/'+r.key:'/'+r.guide}.html">
    <div class="reading-cover"><img src="${history?r.then:r.src}" alt="" loading="lazy"></div>
    <div class="reading-title"><h2>${r.name}</h2>${icon('up')}</div>
    <p>${history?r.title:r.sub}</p>
   </a>
 </article>`).join('')}</div>`
 return `<!doctype html><html lang="en"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Orlando Stories · District guides and history · 407 FYI</title>
 <meta name="description" content="Read 12 illustrated guides to Orlando neighborhoods and the histories behind them, from Winter Park to Disney Springs.">
 <link rel="canonical" href="https://407.fyi/stories.html"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/fonts/fonts.css">
 </head><body>
 <main class="wa-wrap library">
  <header><div><p class="folio">Greater Orlando &nbsp; / &nbsp; ${records.length} districts</p>
  <h1>Stories<span>.</span></h1></div>
  <nav class="switchboard" aria-label="Story collection">
    <a href="#today">District guides</a><a href="#past">Local history</a>
  </nav></header>
  <noscript><h2>District guides</h2></noscript>
  ${group(false)}<noscript><h2>Local history</h2></noscript>${group(true)}
  <footer><a href="/history.html">Explore the history archive ${icon('next')}</a>
  <details class="source-list"><summary>Photo credits</summary>${records.map(r=>`<p><strong>${r.name}</strong> · ${r.credit||`<a href="/${r.guide}.html">Guide credits</a>`} <a href="/history/${r.key}.html">Historical photograph and sources</a></p>`).join('')}</details>
  </footer>
 </main></body></html>`
}

export function neighborhoods(areas,records){
 const groups=['Central Orlando','Winter Park & north','Visitor corridors','East, west & beyond']
 const thumbnails=['downtown','winter-park','i-drive','winter-garden']
 return `<section id="districts" class="wa-block">
  <div class="wa-section-head"><h2>Neighborhoods</h2><label class="area-search">${icon('search')}<input type="search" aria-label="Find a neighborhood" placeholder="Find a neighborhood"></label></div>
  <div class="area-directory">${areas.map(([,links],i)=>`<details class="area-group">
   <summary><img loading="lazy" alt="" src="/assets/hero-${thumbnails[i]}${i===3?'-finder.webp':'.jpg'}"><strong>${groups[i]}</strong><small>${links.length} areas</small>${icon('chevron')}</summary>
   <div>${links.map(([name,url])=>{
      const r=records.find(r=>url==='/'+r.guide+'.html')
      return `<a href="${url}" data-name="${name} ${r?.key||''}">${name} ${icon('up')}</a>`
    }).join('')}</div>
   </details>`).join('')}</div>
   <p role="status" class="area-empty" hidden>No matching neighborhoods. Try another name or <a href="/archive.html?all=1">browse all places</a>.</p>
  </section>`
}

export function storyLinks(html,kind,id,records){
 const r=records.find(x=>id===x.finder||id===x.guide||(kind==='story'&&id===x.key))
 const contents=html.match(/<nav class="anchor-nav"[^>]*>([\s\S]*?)<\/nav>/)
 const title=kind==='story'?'Chapters':'On this page'
 const links=[]
 if(r){
  if(id!==r.guide)links.push(['District guide','/'+r.guide+'.html'])
  if(kind!=='story')links.push(['Local history','/history/'+r.key+'.html'])
  if(id!==r.finder)links.push(['Places','/'+r.finder+'.html'])
 }
 if(!contents&&!r)return html
 const jump=contents?`<a class="open-contents" href="#page-contents">${icon('menu')}${title}${icon('chevron')}</a>`:''
 const related=links.map(([label,url])=>`<a href="${url}">${label} ${icon('up')}</a>`).join('')
 const tools=`<nav class="reading-tools" aria-label="Reading options">${jump}${related}</nav>`
 if(contents){
  const items=contents[1].replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g,(_,attrs,label)=>`<a${attrs}>${label}${icon('next')}</a>`)
  html=html.replace(contents[0],()=>tools).replace('</main>',()=>`</main><nav id="page-contents" aria-label="${title}">${items}</nav>`)
 }else{
  html=html.replace(/(<div class="hero-in">[\s\S]*?)(\s*<\/div>)/,(_,start,end)=>start+tools+end)
 }
 if(kind==='story')html=html.replace(/<p class="crumbs">[\s\S]*?<\/p>/,'<p class="crumbs"><a href="/stories.html#past">← All stories</a></p>').replace('href="/history.html">More district stories','href="/stories.html#past">More district stories')
 if(id===r?.guide)html=html.replace(/<a class="hero-brand"[^>]*>[\s\S]*?<\/a>/,'<a class="story-back" href="/stories.html">← All stories</a>')
 if(kind==='district')html=html.replace('<a href="/">407 FYI</a> &middot;','<a href="/#districts">Neighborhoods</a> &middot;')
 return html
}
