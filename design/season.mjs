import {icon,logo} from './ui.mjs'
const events = [
 ['Eola Wonderland Christmas Tree Show','Downtown','Lake Eola Park, Washington St & Rosalind Ave, Orlando','Dec 4 – Jan 6','2027-01-06','The tree lights up to music on the west side of the lake. Shows start at 5:45 p.m. and repeat hourly through 9:45 p.m.','https://www.orlando.gov/Events/Eola-Wonderland-Christmas-Tree-Show-2026'],
 ['Merry Market','Downtown','Lake Eola Park, east side, Orlando','Dec 17 – 22','2026-12-22','Follow the path to the east shore for local jewelry, handmade soaps and candles. The final run is open from 5:30 to 9:30 p.m.','https://www.orlando.gov/Events/Merry-Market-2026'],
 ['Frontyard Holiday Festival','Downtown','Dr. Phillips Center for the Performing Arts, Orlando','Nov 27 – Dec 31','2026-12-31','Stop by the arts center lawn for a free evening of live sets, outdoor films and falling snow. The program changes nightly.','https://www.drphillipscenter.org/frontyard-holiday-fest-returns-2026-7kc8'],
 ['Dazzling Nights','Leu Gardens','Harry P. Leu Gardens, Orlando','Nov 20 – Jan 3','2027-01-03','Walk through illuminated garden paths with seasonal music and snow effects. Choose a ticket time and check the parking options before heading out.','https://www.leugardens.org/Events/Calendar-of-Events/Dazzling-Nights'],
 ['Now Snowing','Celebration','Market Street, Celebration, FL','Nov 28 – Dec 31','2026-12-31','Watch snow fall on Market Street, then walk down to the lake. Admission is free. Check the town calendar for individual activity times.','https://celebrationtowncenter.com/events/now-snowing-nightly-2026'],
 ['Asian Lantern Festival','Sanford','Central Florida Zoo & Botanical Gardens, Sanford, FL','Nov 13 – Jan 17','2027-01-17','Follow the lantern trail after dark at the zoo. On select evenings, timed entry starts at 6, 7 or 8 p.m. Book online in advance.','https://www.centralfloridazoo.org/events/asian-lantern-festival/']
]
export const invitation=`<a class="winter-invite" href="/christmas.html#unwrap"><img src="/guide/art/present.webp" width="104" height="104" alt=""><span><small>Holiday guide · 2026</small><strong>Christmas in Orlando</strong></span><span class="winter-tip">Tree shows, night markets and lights across Central Florida</span><b>Open gift ${icon('next')}</b></a>`
export function christmas(){
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Christmas in Orlando 2026 · 407 FYI</title><meta name="description" content="Six holiday outings in Greater Orlando, from the Lake Eola Christmas tree to the lantern trail in Sanford. Dates, directions and organizer links for winter 2026.">
<link rel="canonical" href="https://407.fyi/christmas.html"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/fonts/fonts.css"></head><body>
<main id="winter">
 <header class="winter-top">
  <div class="wa-wrap">
   <div>
    <p>Greater Orlando &nbsp; / &nbsp; Winter 2026</p>
    <h1>Christmas<br>in Orlando<span>.</span></h1>
    <a href="#outings">See all six outings ${icon('next')}</a>
   </div>
   <button id="gift" aria-label="Open the Christmas gift"><img src="/guide/art/present.webp" width="440" height="440" alt=""><span>Open gift</span></button>
  </div>
 </header>
 <section class="wa-wrap" id="outings" tabindex="-1">
   <div class="winter-tools">
    <h2>Holiday nights</h2>
    <div><label for="holiday-filter">Area</label><select id="holiday-filter"><option>All areas</option>${[...new Set(events.map(e=>e[1]))].map(area=>`<option>${area}</option>`).join('')}</select></div>
   </div>
   <p class="season-note">November 2026 – January 2027. All times are local. Check each organizer’s schedule for holiday closures and ticket availability.</p>
   <span role="status" class="season-count"></span>
   ${events.map(([name,area,venue,date,end,copy,link])=>`<article data-area="${area}" data-end="${end}">
     <div class="season-date">${date}<small>${area}</small></div>
     <div><h3>${name}</h3><p>${copy}</p></div>
     <div class="winter-actions"><a href="${link}">Event details ${icon('up')}</a><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(venue)}">Directions ${icon('locate')}</a></div>
   </article>`).join('')}
   <footer>${logo}<a href="/events.html">Full events calendar ${icon('next')}</a></footer>
 </section>
</main>
<script type="module" src="/guide/winter.js"></script></body></html>`
}
