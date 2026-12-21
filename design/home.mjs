import {icon, candy, save, escape, logo} from './ui.mjs'
import {neighborhoods} from './stories.mjs'
import {photoCredits} from './photos.mjs'

const guides = [
  ['Local picks','local-picks','food','star','The places a local sends you to first.'],
  ['EDM & nightlife','edm','music','zap','Clubs, crews and festival weeks.'],
  ['Sports','sports','sports','trophy','Teams, games and where to watch.'],
  ['Parks & gardens','parks','trees','flower','Lake loops and green spaces.'],
  ['Nature & springs','nature','springs','waves','Trails, springs and wild Florida.'],
  ['History','history','history','landmark','Stories behind the street names.']
]
const slides = [
  ['Lake Eola Park','venue/lake-eola','eola','Lake Eola fountain and downtown Orlando reflected in the lake'],
  ['Mills 50','mills-50-district-guide','mills','Colorful mural in Mills 50'],
  ['Universal Orlando','universal-district-guide','islands','Coaster tracks over the lagoon at sunset'],
  ['International Drive','i-drive-playbook','wheel','The illuminated wheel on International Drive']
]
export function home({places,areas,footer,season,records}) {
 const choices = ['ava','quesa-loco','rusteak-thornton-park','boxi-park'].map(id=>places.find(p=>p.id===id)).filter(Boolean)
 return `<main id="wa-home">
  <section class="wa-hero" aria-label="Orlando highlights" aria-roledescription="carousel">
    <div class="wa-scene" tabindex="0" aria-label="Orlando photographs. Use left and right arrows or drag to change views." role="group">
      ${slides.map(([title,path,src,alt],i)=>`<img data-name="${title}" data-href="/${path}.html" data-key="${src}" alt="${alt}" draggable="false" ${i?'hidden':'fetchpriority="high" src="/guide/art/eola.webp" srcset="/guide/art/eola-sm.webp 800w, /guide/art/eola.webp 1920w" sizes="(prefers-reduced-motion: reduce) 200px, (max-width: 800px) 265px, 80vw"'}>`).join('')}
    </div>
    <div class="wa-wrap wa-front">
      <div class="wa-lead">
        <div class="wa-overline"><i></i> A local field guide to</div>
        <h1>Orlando<span>.</span><svg viewBox="0 0 80 72" aria-hidden="true"><path d="M10 40Q15 24 24 10M26 48Q45 29 60 21M35 61Q54 54 70 54" stroke="currentColor" fill="none" stroke-width="6" stroke-linecap="round"/></svg></h1>
        <form id="heroForm" action="/archive.html" role="search">
          ${icon('search')}<input name="q" type="search" id="heroSearch" placeholder="Search ${places.length} places, cuisines, neighborhoods…" aria-label="Search Orlando places" autocomplete="off" role="combobox" aria-controls="wa-results" aria-autocomplete="list" aria-expanded="false">
          <button aria-label="Search" type="submit">${icon('next')}</button>
          <div id="wa-results" role="listbox" hidden></div>
        </form>
        <div class="wa-shortcuts">
          <a id="navNearLink" href="/nearest.html">${icon('locate')} Near me</a>
          <button type="button" id="wa-random">${icon('shuffle')} Surprise me</button>
          <a href="/archive.html?all=1">Browse all ${icon('up')}</a>
        </div>
      </div>
      <div class="wa-slide-controls">
        <a aria-live="polite" href="/venue/lake-eola.html" id="wa-photo-link">${icon('pin')}<span>Lake Eola Park</span>${icon('up')}</a>
        <div class="wa-progress">${slides.map(([name],i)=>`<button aria-label="Show ${name}" aria-pressed="${!i}"></button>`).join('')}</div>
        <button aria-label="Previous photo" data-delta="-1">${icon('prev')}</button>
        <button aria-label="Next photo" data-delta="1">${icon('next')}</button>
      </div>
    </div>
  </section>
  <div class="wa-wrap">
    <section id="sections" class="wa-block">
      <div class="wa-section-head"><h2>Explore the guide</h2><span class="wa-local"><i></i><time></time></span></div>
      <div class="wa-covers">${guides.map(([label,path,pic,sweet,desc])=>`
        <a href="/${path}.html" class="wa-cover" title="${desc}">
          <img src="/guide/art/${pic}.webp" class="wa-cover-img" alt="" loading="lazy" width="520" height="400">
          ${candy(sweet,49)}${icon('up')}<strong>${label}</strong>
        </a>`).join('')}
      </div>
    </section>
    <a id="events-feature" href="/events.html">
      ${candy('calendar-days',57)}
      <div><span>${escape(season)}</span><h2>Events calendar</h2></div>
      <p>Concerts, games, festivals and holiday nights, week by week. Check the dates before you go.</p>
      <b>See events ${icon('next')}</b>
    </a>
    <section class="wa-block" id="local">
      <div class="wa-section-head"><h2>Local picks</h2><a href="/local-picks.html">See all picks ${icon('next')}</a></div>
      <div class="wa-pick-grid">${choices.map(p=>`<article>
        <a href="/venue/${p.id}.html"><div><img src="/assets/picks/${p.id}.webp" alt="" loading="lazy"></div>
        <h3>${escape(p.name)}</h3><span>${escape(p.district)} · ${escape(p.category)}</span></a>
        ${save(p.id)}</article>`).join('')}</div>
    </section>
    <a class="story-invite" href="/stories.html">
      <div class="postcards" aria-hidden="true">${['winter-park','disney-springs','mills-50'].map(key=>`<img src="${records.find(r=>r.key===key).src}" alt="" loading="lazy">`).join('')}</div>
      <div><span class="folio">District guides & local history</span><h2>Orlando stories</h2></div>
      <b>Read the stories ${icon('next')}</b>
    </a>
    ${neighborhoods(areas,records)}
    <footer class="wa-foot">${footer.slice(footer.indexOf('<div class="foot-col foot-main">')).replace('<strong>407 FYI</strong>',logo).replace(' · Details',' Details')}
      <nav class="foot-about" aria-label="More about the guide">
        <a href="/whats-new.html">What’s new</a><a href="/archive.html?flashbacks=1">Flashbacks</a><a href="/archive.html?export=1">Export the guide</a>
      </nav>
      <details><summary>Photo & design credits</summary>
        <p>Lake Eola by Mick Haupt at <a href="https://unsplash.com/photos/Ci8vCyxLXsQ">night</a> and <a href="https://unsplash.com/photos/kr0aojmITZc">sunrise</a> and <a href="https://unsplash.com/photos/I6-A1uDpkMc">Universal at sunset</a> by Agustin Leandro, via Unsplash. Mills 50 mural by PJSVEJDA, photographed by 407 FYI. The Wheel by ADellaGuardia (CC0).</p>
        <p>Guide covers adapted from AVA MediterrAegean, the 407 FYI music archive, <a href="https://commons.wikimedia.org/wiki/File:Orlando_City_SC_vs_Atlanta_United_by_timoteeburns_(20200905234512).jpg">timoteeburns</a> (stadium crop under <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), <a href="https://www.thedrivecollegepark.com/">College Park Main Street</a>, <a href="https://floridakayaktours.com/blue-springs-manatee-tours">Kayaking Florida</a> and the NYPL public domain archive.</p>
        <p>Daybreak, Candy Icons, Switchboard, Glass Dock and Postcards adapted from <a href="https://xmella.me/divino/">Divino</a>. Gallery inspired by <a href="https://reactbits.dev/components/liquid-drag">Liquid Drag</a>. Menus, controls, galleries and nightlife effects inspired by or built with <a href="https://reactbits.dev/">React Bits</a>. Animation by <a href="https://motion.dev/">Motion</a>.</p>
        <p>See <a href="/stories.html">district photo credits</a> and the <a href="/winter-garden-finder.html">Winter Garden photograph</a>.</p>
        ${photoCredits()}
      </details>
    </footer>
  </div>
 </main>`
}
