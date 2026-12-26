'use strict'

const $ = (selector, parent=document) => parent.querySelector(selector)
const $$ = (selector, parent=document) => Array.from(parent.querySelectorAll(selector))
const clamp = (x,min=0,max=1) => Math.min(max,Math.max(min,x))
const count = menu.length
const wrap = x => ((x%count)+count)%count
const two = n => String(n).padStart(2,'0')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const mobile = matchMedia('(max-width: 760px)')
const hero = $('.hero'), stage = $('.stage'), title = $('h1'), scene = $('.scene')
const dialog = $('dialog'), sheet = $('.sheet')
const svg = (name,cls='') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#${name}"/></svg>`
const image = (dish,alt='') => `<img src="${dish.id}.webp" width="1536" height="1024" alt="${alt}" draggable="false" style="height:auto">`
const tag = d => `<div class="eyebrow">${d.type} &nbsp; / &nbsp; ${d.pieces} pieces</div>`
const chip = n => `<i class="chip" style="background-position:${n%3*50}% ${Math.floor(n/3)*50}%"></i>`
function gradient([a,b,c]) {
  return `radial-gradient(ellipse 72% 77% at 50% 51%,${a},${b} 56%,${c} 108%)`
}
function populate(selector, mapper) {
  const holder = $(selector)
  holder.innerHTML = menu.map(mapper).join('')
  return [...holder.children]
}
const themes = populate('.themes',d => `<div class="theme" style="background:${gradient(d.colors)};opacity:0"></div>`)
const words = populate('.headline',d => `<div aria-hidden="true" class="word">${[...d.title.toUpperCase()].map(c=>`<span>${c}</span>`).join('')}</div>`)
const plates = populate('.plates',(d,i)=>`<button class="plate" data-plate="${i}" aria-label="${d.name}">${image(d)}</button>`)
const ticks = populate('.track',(d,i)=>`<button aria-label="Show ${d.name}" data-act="go" data-idx="${i}"></button>`)
const rail = populate('.rail',(d,i)=>`<button aria-label="Jump to ${d.name}" data-act="jump" data-idx="${i}">${two(i+1)}</button>`)
const panels = populate('.panels',(d,i)=>`
  <article class="panel" data-name="${d.title}" style="background:${gradient(d.colors)}" inert>
    <div class="panel-art">${image(d)}<div class="garnish">${chip(d.garnish[0])}</div><div class="garnish">${chip(d.garnish[2])}</div></div>
    <div class="panel-copy">${tag(d)}<h3>${d.name}</h3><p>${d.story}</p>
      <div class="pair"><button class="pill light" data-act="add" data-idx="${i}">Add to tray · $${d.price} ${svg('plus')}</button>
      <button class="link" data-act="details" data-idx="${i}">Dish details</button></div>
    </div>
  </article>`)
const wheel = populate('.wheel',(d,i)=>`<button data-act="details" data-idx="${i}" aria-label="Explore ${d.name}">${image(d)}</button>`)

const air = $('.air')
// [left, top, width, rotation, depth of field blur] in the wide and compact compositions
const accents = [
  [[11.4,30,7,-25,.6],[9,18,12,-22,.5]],
  [[29,35,3.3,-24,0],[26,27,7,-21,0]],
  [[21.7,51,6.2,64,.5],[9,48,11,64,.4]],
  [[76,70,8,20,.2],[83,57,14,18,.25]],
  [[67,82,4.4,75,0],[29,58,7,65,0]],
  [[89,83,4.1,-36,2],[92,24,5,-36,1]],
  [[86,31,4.5,-17,1.6],[4,67,9,-18,2]]
]
const seeds = [[20,24],[24,31],[24.8,29],[33,70],[32,72.5],[36,77],[39,80],[18,40],[69,32],[73,41],[79,38],[70,73],[79,75],[78.4,78],[22,61],[81,24],[29,60],[72,56],[65,77],[61,83],[88,65]]
const garnishes = accents.map(()=>air.appendChild(Object.assign(document.createElement('div'),{className:'garnish'})))
const grains = seeds.map(()=>air.appendChild(Object.assign(document.createElement('i'),{className:'seed'})))
let playing=false, elapsed=0
const toggle=$('.player'), timer=$('.timer')
function play(enabled) {
  playing=enabled
  elapsed=0
  toggle.setAttribute('aria-pressed',String(enabled))
  toggle.setAttribute('aria-label',enabled?'Pause slideshow':'Play all dishes')
  $('span',toggle).textContent=enabled?'Pause':'Play all'
  timer.style.strokeDashoffset=100
}
let renderSticks
try { renderSticks = makeChopsticks() } catch(e) { console.info('Using CSS chopsticks') }

let width, height, reelY, reelRange, roomY, roomRange, orbitY, orbitH, wordScale
let position=0, destination=0, speed=0, active=-1, verticalIndex=-1, drag=null
let mx=0, my=0, pointerX=0, pointerY=0, lastScroll=-1, previous=0, t=0, started=null
const room=$('.room'), reel=$('.reel'), finale=$('.finale')
const topOf = el => el.getBoundingClientRect().top + scrollY
function measure(){
  width = scene.clientWidth
  height = scene.clientHeight
  reelY = topOf($('.intro')) + $('.intro').offsetHeight
  reelRange = $('#collection').offsetHeight - $('.intro').offsetHeight - reel.offsetHeight
  roomY = topOf($('#story'))
  roomRange = $('#story').offsetHeight - room.offsetHeight
  orbitY = topOf(finale)
  orbitH = finale.offsetHeight
  wordScale = words.map((el,i)=>{
    const factor = (menu[i].title.length===4 ? 0.78:1)
    const w = Math.min((mobile.matches ? 0.935:.69)*width, height*(mobile.matches?1:1.47))*factor
    return [w/(el.offsetWidth+7),title.offsetHeight/116.5]
  })
  accents.forEach((pair,i)=>{
    const [x,y,s,,blur]=pair[+mobile.matches]
    Object.assign(garnishes[i].style,{left:x+'%',top:y+'%',width:s+'%',filter:`blur(${blur}px)`})
  })
  seeds.forEach(([x,y],i)=>{
    const offset = x<50?-1:1
    grains[i].style.left = (mobile.matches?50+offset*(29+i*7%19):x)+'%'
    grains[i].style.top = (mobile.matches?y*.64+5:y)+'%'
  })
  lastScroll = -1
}
const animate = (el,frames,ms,delay=0) => {
  if(reduce.matches)return
  el.getAnimations().forEach(a=>a.cancel())
  el.animate(frames,{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.19,1,.22,1)'})
}
function setCurrent(elements,n) {
  elements.forEach((e,i)=>i===n?e.setAttribute('aria-current','true'):e.removeAttribute('aria-current'))
}
function caption(n) {
  if(n===active)return
  const d = menu[n], first = active<0
  active=n
  title.setAttribute('aria-label',d.title)
  $('#count').textContent=two(n+1)
  setCurrent(ticks,n)
  $('.kanji span').textContent = d.jp
  $('#caption').innerHTML = `${tag(d)}<h2>${d.name}</h2><p>${d.intro}</p>`
  $$('#caption > *, .kanji span, #count').forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],530,Math.min(i,2)*48+(first?230:0)))
  garnishes.forEach((el,i)=>{
    el.innerHTML=chip(d.garnish[i])
    if(!first)animate(el.firstChild,[{opacity:0,transform:'scale(.4) rotate(-45deg)'},{opacity:1,transform:'none'}],490,20*i)
  })
  plates.forEach((p,i)=>{
    p.tabIndex = n===i?0:-1
    p.setAttribute('aria-label', (i===n?'Explore ':'Show ')+menu[i].name)
  })
}
function go(n,automatic=false){
  if(playing&&!automatic)play(false)
  destination=n
  if(reduce.matches) {position=n;speed=0}
}
function nearest(n){return destination+wrap(n-destination+count/2)-count/2}
function drawHero(intro) {
  caption(wrap(Math.round(position)))
  const small = mobile.matches
  const pulse = Math.sin(Math.PI*position)**2
  const parallax = reduce.matches?0:1
  const drift = (Math.sin(t*1.38)*4+my*4)*parallax
  const lift = (1-intro)
  const depth = Math.min(width*.22,350)
  const distance = width * (small ? 0.67:.486)
  plates.forEach((plate,i)=>{
    const diff = wrap(i-position+3)-3, a = Math.abs(diff)
    const visible = a<1.62
    plate.hidden = !visible
    if(visible) {
      const side = .5-.5*Math.cos(Math.PI*Math.min(1,a))
      const z = -side*depth
      // Offset compensates for perspective to keep the adjacent plates at the edges.
      const x = distance * diff * (1-z/1400) * (1+lift*.27) + mx*9
      const y = height*((small?-.035:-.047)*side+lift*.27)+drift - pulse*height*.043
      const s = (1-side*(small ? 0.39:.32))*(1-lift*.35)
      plate.style.transform=`translate3d(calc(-50% + ${x}px),calc(-50% + ${y}px),${z}px) rotateY(${-diff*9+mx*3}deg) rotateX(${-my*3}deg) rotateZ(${diff*7-lift*17+mx*1.3}deg) scale(${s})`
      plate.style.opacity=clamp(intro*2-a*.12)
      plate.style.filter=`blur(${side*1.6}px) brightness(${1-side*.14})`
    }
    const word = words[i]
    word.style.visibility = a<.85?'visible':'hidden'
    if(a<.85){
      const [sx,sy]=wordScale[i]
      word.style.transform=`translate(-50%,-50%) translate(${diff*width*.15-mx*8}px,${my*-7}px) scale(${sx},${sy})`
      word.style.opacity=clamp(1.3-a*2.5)
      ;[...word.children].forEach((letter,j)=>{
        const enter=clamp(lift*1.5+j*.05*lift)
        const offset = diff*(j%2?1:-1)*diff
        letter.style.transform=`translateY(${enter*94+offset*63}%) rotate(${diff*9}deg)`
        letter.style.opacity=1-enter
      })
    }
    themes[i].style.opacity = a>=1?0:diff<=0?1:1-diff
    themes[i].style.zIndex=diff<=0?0:1
  })
  garnishes.forEach((el,i)=>{
    const phase = i*1.8, angle=accents[i][+small][3]
    const strength = (small ? 0.5:1)*(1+i%3*.38)
    const x = (Math.cos(t*.72+phase)*6*parallax+mx*21+Math.sin(phase)*pulse*76)*strength
    const y = (Math.sin(t*1.27+phase)*10*parallax+my*16+Math.cos(phase)*pulse*65)*strength
    el.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,${lift*320}px) rotate(${angle+Math.sin(t*.72+phase)*13+position*180*(i%2?-1:1)+lift*60}deg) scale(${intro})`
  })
  grains.forEach((e,i)=>{
    const amp = (small ? 0.58:1)*parallax
    const a = Math.cos(i*24.3+t*.68)
    const scale=.65+i%5*.155
    e.style.transform=`translate(${amp*(mx*17+a*13+pulse*39*a)}px,${amp*(my*12+Math.sin(i+t)*11+pulse*40*a)}px) rotate(${i*47+position*180+a*44}deg) scale(${intro*scale})`
  })
  const sticks=$('.sticks')
  sticks.style.transform=`translate(${lift*85}%,${lift*-80}%) rotate(${lift*15}deg)`
  sticks.style.opacity=intro
  renderSticks?.(pulse,clamp(speed/7,-1,1),mx,my,t)
}
function drawScroll() {
  const y = scrollY, vh = innerHeight
  if(y===lastScroll)return
  lastScroll=y
  if(y+vh>=reelY-5 && y<=reelY+reelRange+vh+5) {
    const index = clamp((y-reelY)/reelRange)*(count-1)
    const now = Math.round(index)
    if(now!==verticalIndex) {
      verticalIndex=now
      setCurrent(rail,now)
      panels.forEach((el,i)=>{el.inert=i!==now;el.classList.toggle('is-current',i===now)})
    }
    panels.forEach((el,i)=>{
      const diff = i-index
      const gap = Math.abs(diff)
      el.style.visibility=gap<1?'visible':'hidden'
      if(gap>=1)return
      const offset = reduce.matches?(i===now?0:1):Math.sign(diff)*clamp((gap-.16)/.68)
      const smooth=offset*offset*(3-2*Math.abs(offset))*Math.sign(offset)
      el.style.transform=`translateY(${smooth*100}%)`
      $('.panel-art',el).style.transform=`translateY(${smooth*-39}%) rotate(${smooth*23}deg) scale(${1-Math.abs(smooth)*.26})`
      $('.panel-copy',el).style.transform=`translateY(${smooth*32}%)`
      $$('.garnish',el).forEach((g,k)=>g.style.transform=`translateY(${(k?1:-1)*diff*84}%) rotate(${diff*80}deg)`)
    })
  }
  if(y+vh>=roomY-1 && y<orbitY) {
    const f = reduce.matches?1:clamp((y-roomY+vh*.35)/(roomRange*.95))
    const open = f*f*(3-2*f)
    $$('.shoji').forEach(el=>el.style.transform=`translateX(${-103*open}%)`)
    $('.room img').style.transform=`scale(${1.23-open*.23})`
    $('.story-text').style.opacity=clamp(open*2-.64)
    $('.story-text').style.transform=`translateY(${(1-open)*75}px)`
  }
}
function frame(now) {
  const dt = Math.min(.05,(now-previous)*.001)
  previous=now
  if(started===null)started=now
  const on = !reduce.matches && !dialog.open
  if(on)t+=dt
  if(playing && !on)play(false)
  if(playing && scrollY<height*.45) {
    elapsed+=dt
    if(elapsed>=3.8) {elapsed=0;go(destination+1,true)}
    timer.style.strokeDashoffset=100-elapsed/3.8*100
  }
  if(scrollY<height) {
    const delta = position-destination
    if(!drag && (Math.abs(delta)>.0001||Math.abs(speed)>.001)) {
      // Exact critically damped spring. Changing direction preserves release velocity.
      const damp = 9.8, r = Math.exp(-damp*dt), c = speed+damp*delta
      position=destination+(delta+c*dt)*r
      speed=(speed-damp*c*dt)*r
    } else if(!drag) {position=destination;speed=0}
    mx+=(pointerX-mx)*(1-Math.exp(-6*dt))
    my+=(pointerY-my)*(1-Math.exp(-6*dt))
    const intro=reduce.matches?1:1-(1-clamp((now-started)/1450))**4
    if(on || intro<1 || active<0 || position!==lastPosition || lastScroll===-1)drawHero(intro)
    lastPosition=position
  }
  drawScroll()
  if(scrollY+innerHeight>orbitY && (on||lastWheel!==scrollY)){
    lastWheel=scrollY
    const rotation = reduce.matches?0:t*.085+(scrollY-orbitY)*.00125
    wheel.forEach((el,i)=>{
      const angle = Math.PI*2*i/count+rotation
      const depth = Math.sin(angle)
      const x = Math.cos(angle)*finale.clientWidth*(mobile.matches ? 0.39:.36)
      const y = depth*orbitH*(mobile.matches ? 0.37:.336)
      el.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotate(${Math.cos(angle)*10}deg) scale(${1+depth*.2})`
    })
  }
  requestAnimationFrame(frame)
}
let lastPosition, lastWheel
stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  if(playing)play(false)
  drag={x:e.clientX,y:e.clientY,origin:position,id:e.pointerId,plate:e.target.closest('.plate'),moved:false}
  speed=0
})
scene.addEventListener('pointermove',e=>{
  if(!reduce.matches && e.pointerType==='mouse'){
    pointerX=e.clientX/width*2-1
    pointerY=e.clientY/height*2-1
  }
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x
  if(!drag.moved && Math.abs(dx)<6)return
  if(!drag.moved) {
    drag.moved=true
    stage.setPointerCapture(e.pointerId)
    stage.classList.add('dragging')
  }
  position = drag.origin - dx/(width*(mobile.matches ? 0.72:.43))
})
scene.addEventListener('pointerleave',()=>{pointerX=pointerY=0})
let lastWheelTime=-Infinity
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey || Math.abs(e.deltaX)<Math.abs(e.deltaY)*1.4 || !e.deltaX) return
  e.preventDefault()
  if(e.timeStamp-lastWheelTime>240 || e.timeStamp<lastWheelTime)go(destination+Math.sign(e.deltaX))
  lastWheelTime=e.timeStamp
},{passive:false})
function release(e){
  if(!drag||drag.id!==e.pointerId)return
  const {origin,moved}=drag
  drag=null
  stage.classList.remove('dragging')
  if(moved){
    const d=position-origin
    go(Math.round(position+Math.sign(d)*.32))
  }
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
stage.addEventListener('click',e=>{
  const plate=e.target.closest('.plate')
  if(!plate)return
  const n=Number(plate.dataset.plate)
  if(n===active)details(n)
  else go(nearest(n))
})
document.addEventListener('keydown',e=>{
  if(dialog.open || e.metaKey || e.ctrlKey || e.altKey || !['ArrowRight','ArrowLeft'].includes(e.key))return
  const dir=e.key==='ArrowRight'?1:-1
  if(scrollY<height*.65)go(destination+dir)
  else if(scrollY>=reelY-20 && scrollY<=reelY+reelRange+10)jump(clamp(verticalIndex+dir,0,count-1))
})
function jump(n) {window.scrollTo({top:reelY+reelRange*n/(count-1),behavior:reduce.matches?'instant':'smooth'})}
function resize(){measure();lastWheel=undefined;drawHero(1)}
measure()
window.addEventListener('resize',resize)
document.fonts.ready.then(measure)
reduce.addEventListener('change',()=>{mx=my=pointerX=pointerY=0;resize()})
requestAnimationFrame(frame)

// All choices stay in the browser. No backend or customer data is required.
function readTray(){
  try {
    const source=JSON.parse(localStorage.getItem('senko-tray'))
    return menu.map(d=>clamp(Math.trunc(Number(source?.[d.id]))||0,0,12))
  } catch {return menu.map(()=>0)}
}
const tray=readTray()
const amount=()=>tray.reduce((s,q)=>s+q,0)
const total=()=>tray.reduce((s,q,i)=>s+q*menu[i].price,0)
function syncTray(){
  const badge=$('.bag span')
  badge.textContent=amount()
  badge.hidden=!amount()
  $('.bag').setAttribute('aria-label',`View tray, ${amount()} dishes`)
  try {localStorage.setItem('senko-tray',JSON.stringify(Object.fromEntries(menu.map((d,i)=>[d.id,tray[i]]))))} catch {}
}
syncTray()
function openSheet(content,mode,animateIn=true){
  sheet.innerHTML=content
  dialog.className=mode
  if(playing)play(false)
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  if(animateIn){
    $('.close').focus({preventScroll:true})
    animate(sheet,[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],480)
  }
}
function details(n){
  const d=menu[n]
  openSheet(`<div class="dish-art" style="background:${gradient(d.colors)}">${image(d,d.name)}</div>
    <div class="body">${tag(d)}<h2 id="dialog-name">${d.name}</h2><p>${d.story}</p>
    <dl><dt>Ingredients</dt><dd>${d.ingredients}</dd><dt>Contains</dt><dd>${d.allergens}</dd></dl>
    <button class="pill dark wide" data-act="add" data-idx="${n}">${tray[n]>=12?'View tray · Limit reached':'Add to tray · $'+d.price} ${svg('bag')}</button>
    <button class="text-btn" data-act="menu">See full menu</button></div>`,'detail')
}
function row(d,i,quantity) {
  const label = quantity ? `<div class="quantity">
    <button data-act="less" data-idx="${i}" aria-label="Remove one ${d.name}">−</button>
    <span>${tray[i]}</span><button data-act="more" data-idx="${i}" aria-label="Add another ${d.name}" ${tray[i]===12?'disabled':''}>+</button></div>` :
    `<button data-act="add" data-idx="${i}" class="circle" aria-label="Add ${d.name} to tray">${svg('plus')}</button>`
  return `<div class="row"><button data-act="details" data-idx="${i}">${image(d)}
    <span>${d.name}<small>${d.pieces} pcs · $${d.price}</small></span></button>${label}</div>`
}
function showMenu(){
  openSheet(`<div class="body"><h2 id="dialog-name">Full menu</h2>
    ${menu.map((d,i)=>row(d,i,false)).join('')}
    <button class="pill dark wide" data-act="tray">View tray (${amount()}) ${svg('bag')}</button></div>`,'list')
}
function showTray(animateIn=true) {
  const top=dialog.scrollTop
  openSheet(`<div class="body"><h2 id="dialog-name">Your tray</h2>
    ${!amount()?`<p>Pick a plate from the menu to start your tasting selection.</p>
      <button class="pill dark wide" data-act="menu">Browse menu ${svg('arrow')}</button>`:`
    ${menu.map((d,i)=>tray[i]?row(d,i,true):'').join('')}
    <div class="total"><span>Subtotal</span> $${total()}</div>
    <p>Your selection is saved on this device. Include it in your visit plan to take it with you.</p>
    <button class="pill dark wide" data-act="book">Plan a visit ${svg('arrow','diag')}</button>
    <button class="text-btn" data-act="menu">Add more dishes</button>`}</div>`,'list',animateIn)
  if(!animateIn)dialog.scrollTop=top
}
function dateString(d){return [d.getFullYear(),two(d.getMonth()+1),two(d.getDate())].join('-')}
function booking(){
  const tomorrow=new Date()
  tomorrow.setDate(tomorrow.getDate()+1)
  const min=dateString(tomorrow)
  openSheet(`<div class="body">
    <div class="eyebrow">Senko Sushi</div>
    <h2 id="dialog-name">Book a table</h2>
    <p>Choose an evening at the counter. This demo creates a personal calendar plan only. It won’t reserve a real table.</p>
    <form>
      <label>Date<input type="date" name="date" min="${min}" value="${min}" required></label>
      <label>Party size<select name="seats">${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${i===1?'selected':''}>${i+1} ${i?'guests':'guest'}</option>`).join('')}</select></label>
      <fieldset><legend>Seating time</legend>
        ${['17:30','18:00','18:30','19:00','19:30','20:00'].map((time,i)=>`<label><input type="radio" name="time" value="${time}" ${i===3?'checked':''}><span>${time}</span></label>`).join('')}
      </fieldset>
      ${amount()?`<label class="check"><input name="include" type="checkbox" checked> Include your tray (${amount()} · $${total()})</label>`:''}
      <button type="submit" class="pill dark wide">Create visit plan ${svg('arrow')}</button>
    </form></div>`,'planner')
}
let calendarURL
function clearDownload(){
  if(calendarURL)URL.revokeObjectURL(calendarURL)
  calendarURL=null
}
dialog.addEventListener('submit',e=>{
  e.preventDefault()
  const {date,time,seats,include}=Object.fromEntries(new FormData(e.target))
  const day=new Date(date+'T12:00:00')
  const list=include?menu.flatMap((d,i)=>tray[i]?[`${tray[i]} × ${d.name}`]:[]):[]
  const start=date.replaceAll('-','')+'T'+time.replace(':','')+'00'
  const end=new Date(date+'T'+time)
  end.setMinutes(end.getMinutes()+90)
  const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  const notes=['Personal plan only. No reservation has been made.',...list].join('\\n')
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Senko//Visit Plan//EN','BEGIN:VEVENT',
    'UID:'+Date.now()+'@senko.example','DTSTAMP:'+stamp,'DTSTART:'+start,
    'DTEND:'+date.replaceAll('-','')+'T'+two(end.getHours())+two(end.getMinutes())+'00',
    'SUMMARY:Senko Sushi - visit plan for '+seats,
    'DESCRIPTION:'+notes,'END:VEVENT','END:VCALENDAR',''].join('\r\n')
  clearDownload()
  calendarURL=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}))
  openSheet(`<div class="body"><div class="eyebrow">Demo itinerary</div><h2 id="dialog-name">Your visit plan</h2>
    <h3>${day.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</h3>
    <p>${time} · ${seats} ${seats==='1'?'guest':'guests'} · 90 minutes</p>
    ${include?`<div class="summary">${list.join('<br>')}<br><b>Subtotal &nbsp; $${total()}</b></div>`:''}
    <p>This is a personal itinerary. No reservation or order has been sent.</p>
    <a download="senko-visit.ics" class="pill dark wide" href="${calendarURL}">Add to calendar ${svg('arrow','diag')}</a>
    <button class="text-btn" data-act="book">Change date or time</button></div>`,'planner')
})
function navigation(){
  openSheet(`<div class="body"><h2 id="dialog-name">Senko</h2>
    <a href="#signatures">Signatures</a><a href="#collection">Collection</a><a href="#story">Our story</a>
    <button data-act="menu">Full menu</button><button data-act="book">Book a table</button></div>`,'navigation')
}
dialog.addEventListener('close',clearDownload)
dialog.addEventListener('click',e=>{
  if(e.target===dialog || e.target.closest('a[href^="#"]'))dialog.close()
})
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-act]')
  const storyLink=e.target.closest('a[href="#story"]')
  if(storyLink){
    e.preventDefault()
    window.scrollTo({top:roomY+roomRange*.6,behavior:reduce.matches?'instant':'smooth'})
  }
  if(!button)return
  const {act,idx}=button.dataset, n=Number(idx)
  switch(act) {
    case 'play':
      play(!playing)
      if(playing)go(destination+1,true)
      break
    case 'close': dialog.close();break
    case 'prev': go(destination-1);break
    case 'next': go(destination+1);break
    case 'go': go(nearest(n));break
    case 'jump': jump(n);break
    case 'explore': details(active);break
    case 'details': details(n);break
    case 'book': booking();break
    case 'nav': navigation();break
    case 'menu': showMenu();break
    case 'tray': showTray();break
    case 'add': case 'more': case 'less': {
      tray[n]=clamp(tray[n]+(act==='less'?-1:1),0,12)
      syncTray()
      showTray(act==='add')
      if(act!=='add') {
        const same=$(`[data-act="${act}"][data-idx="${n}"]:enabled`,sheet)
        ;(same||$('.wide',sheet)).focus({preventScroll:true})
      }
    }
  }
})
