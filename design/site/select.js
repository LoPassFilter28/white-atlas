// Glide Select. Native select owns the value, form submission and mobile picker.
if(matchMedia('(pointer:fine)').matches && 'showPopover' in HTMLElement.prototype){
 for(const select of document.querySelectorAll('.select-wrap select,#holiday-filter')){
  const btn=document.createElement('button')
  btn.type='button'
  btn.className='glide-trigger'
  const list=document.createElement('div')
  list.className='glide-options'
  list.popover='auto'
  list.id=select.id+'-options'
  list.setAttribute('role','listbox')
  const label=select.labels[0]?.textContent.trim()||'Filter'
  list.setAttribute('aria-label',label)
  btn.setAttribute('aria-haspopup','listbox')
  btn.setAttribute('aria-controls',list.id)
  btn.setAttribute('aria-expanded','false')
  select.after(btn)
  select.hidden=true
  select.style.display='none'
  document.body.append(list)
  let active=0,rows=[],buffer='',timer
  const mark=document.createElement('i')
  function sync(){
   const text=select.selectedOptions[0]?.textContent||label
   btn.textContent=text
   btn.setAttribute('aria-label',label+', '+text)
  }
  function highlight(i,focus=true){
   active=i
   const row=rows[i]
   if(!row)return
   mark.style.transform='translateY('+row.offsetTop+'px)'
   if(focus)row.focus({preventScroll:true})
   if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop
   if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight
  }
  function choose(i){
   select.selectedIndex=i
   select.dispatchEvent(new Event('change',{bubbles:true}))
   list.hidePopover()
   btn.focus({preventScroll:true})
  }
  function position(){
   const r=btn.getBoundingClientRect()
   const width=Math.min(innerWidth-24,Math.max(222,r.width))
   const above=innerHeight-r.bottom<255&&r.top>innerHeight-r.bottom
   Object.assign(list.style,{width:width+'px',left:Math.max(12,Math.min(r.left,innerWidth-width-12))+'px',
    maxHeight:Math.min(330,Math.max(95,(above?r.top:innerHeight-r.bottom)-18))+'px',
    top:above?'auto':r.bottom+6+'px',bottom:above?innerHeight-r.top+6+'px':'auto',transformOrigin:above?'bottom left':'top left'})
  }
  function open(){
   list.replaceChildren(mark)
   rows=Array.from(select.options,(option,i)=>{
    const row=document.createElement('button')
    row.type='button'
    row.tabIndex=-1
    row.setAttribute('role','option')
    row.setAttribute('aria-selected',String(option.selected))
    row.textContent=option.textContent
    row.onpointermove=()=>{if(active!==i)highlight(i,false)}
    row.onclick=()=>choose(i)
    list.append(row)
    return row
   })
   if(!rows.length)return
   position()
   list.showPopover()
   btn.setAttribute('aria-expanded','true')
   highlight(Math.max(select.selectedIndex,0))
  }
  list.ontoggle=()=>{if(!list.matches(':popover-open'))btn.setAttribute('aria-expanded','false')}
  btn.onpointerdown=()=>{btn.wasOpen=list.matches(':popover-open')}
  btn.onclick=e=>{
   if(list.matches(':popover-open'))list.hidePopover()
   else if(!e.detail||!btn.wasOpen)open()
   btn.wasOpen=false
  }
  btn.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open()}}
  list.onkeydown=e=>{
   if(e.key==='Tab'||e.key==='Escape'){list.hidePopover();btn.focus({preventScroll:true});return}
   e.preventDefault()
   if(e.key==='Enter'||e.key===' ')choose(active)
   else if(e.key==='Home')highlight(0)
   else if(e.key==='End')highlight(rows.length-1)
   else if(e.key==='ArrowDown'||e.key==='ArrowUp')highlight((active+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length)
   else if(e.key.length===1){
    buffer+=e.key.toLowerCase()
    clearTimeout(timer)
    timer=setTimeout(()=>buffer='',650)
    const i=rows.findIndex(r=>r.textContent.toLowerCase().startsWith(buffer))
    if(i>=0)highlight(i)
   }
  }
  addEventListener('scroll',()=>{if(list.matches(':popover-open'))position()},{passive:true})
  addEventListener('resize',()=>{if(list.matches(':popover-open'))position()})
  document.addEventListener('change',sync)
  document.addEventListener('click',()=>requestAnimationFrame(sync))
  new MutationObserver(sync).observe(select,{childList:true})
  select.labels[0]?.addEventListener('click',e=>{e.preventDefault();btn.focus()})
  sync()
 }
}
