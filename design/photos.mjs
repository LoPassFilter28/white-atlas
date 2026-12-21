
import {escape} from './ui.mjs'

// Additional photographs. The fifth field reuses an already credited local image.
const records = {
 'morse-museum':['Morse Museum.jpg','Tetraeder','zero/1.0','The entrance to the Morse Museum on Park Avenue'],
 'mead-botanical-garden':['The Grove at Mead Botanical Garden.jpg','Jennaraehn','zero/1.0','The outdoor stage at Mead Botanical Garden'],
 'hyatt-regency-orlando':['Hyatt Regency Orlando.JPG','Miosotis jade','by-sa/4.0','The Hyatt Regency towers above International Drive'],
 'rosen-centre':['Rosen Centre Hotel (Orlando, Florida) 001.jpg','Leonard J. DeFrancisci','by-sa/3.0','The Rosen Centre hotel from across the lawn'],
 'orlando-science-center':['Orlando Science Center.jpg','Marc Averette','by-sa/1.0','Orlando Science Center across the lake'],
 'gatorland':['Gatorland entrance -Florida-23Feb2006.jpg','Bobak at English Wikipedia','by-sa/2.5','The giant alligator jaws at the Gatorland entrance in 2006'],
 'big-thunder-mountain-railroad':['Big Thunder Mountain at Magic Kingdom 01.jpg','Bobby Bokista','by-sa/2.0','The Big Thunder Mountain Railroad train'],
 'dinosaur-world':['Dinosaur World, Plant City FL 2016 - panoramio.jpg','Jana Taylor','by-sa/3.0','A dinosaur model at Dinosaur World in Plant City'],
 'kia-center':['Kia Center 12-22-24.jpg','Csab6482','zero/1.0','The Kia Center in downtown Orlando','hero-sports.webp'],
 'wekiwa-springs':['Wekiwa Springs State Park.jpg','Bart Everson','by/2.0','The spring at Wekiwa Springs State Park','hero-nature.webp'],
 'secret-lake-park':['Casselberry northtriplet.jpg','Seldom4','PD','North Triplet Lake from Secret Lake Park','hero-casselberry-finder.webp'],
 'casa-feliz':['Winter Park Casa Feliz pano01.jpg','Ebyabe','by-sa/2.5','The Spanish Revival facade of Casa Feliz in Winter Park','hero-winter-park.jpg'],
 'disney-springs-district':['Characters in Flight, Disney Springs.jpg','Michael Rivera','by-sa/4.0','The balloon at Disney Springs','hero-disney-springs.jpg']
}
export const photos = new Map(Object.entries(records).map(([id,[title,author,license,alt,asset]])=>{
 const source='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(title.replaceAll(' ','_'))
 const zero=license.startsWith('zero')
 const path=zero?'publicdomain':'licenses'
 const name=zero?'CC0':'CC '+license.toUpperCase().replace('/',' ')
 const terms=license==='PD'?'Public domain':`<a href="https://creativecommons.org/${path}/${license}/">${name}</a>`
 const change=asset?.endsWith('.jpg')?'Cropped and color adjusted':'Resized for the web'
 const credit=`<a href="${source}">${escape(title.replace(/\.jpe?g$/i,''))}</a> by ${author}, Wikimedia Commons · ${terms}. ${change}${license.startsWith('by-sa')?' under the same license':''}.`
 return [id,{asset,alt,credit,src:'/assets/'+(asset||'venue-'+id+'.webp')}]
}))
export function photoCredits(){
 return `<details class="source-list"><summary>Additional place photography</summary>${Array.from(photos.values(),p=>`<p>${p.credit}</p>`).join('')}</details>`
}
