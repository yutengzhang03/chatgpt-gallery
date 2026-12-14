const works = {
  doro: {
    file: '清明上河Doro图-全卷.png', ratio: 15411/724,
    alt: '粉发 Dora 穿梭在汴京的花市、城门、虹桥和田野间',
    stops: [['花市',.060],['城门',.196],['驼队',.292],['码头',.439],['虹桥',.569],['扬帆',.684],['柳岸',.788],['春郊',.931]]
  },
  duo: {
    file: 'Qingming-DeepSeek-Claude.png', ratio: 16410/770,
    alt: '蓝发的 DeepSeek 和橙发的 Claude 一起看舞狮、乘船、逛汴京',
    stops: [['舞狮',.147],['城门',.279],['驼队',.379],['码头',.485],['食肆',.602],['虹桥',.731],['扬帆',.816],['春郊',.948]]
  },
  'gusu-dora': {
    file: 'Gusu-Doro.png', ratio: 15376/444,
    alt: '粉发 Dora 乘画舫、抬花轿、赛龙舟，在姑苏城外的桃树下野餐',
    stops: [['山塔',.038],['画舫',.149],['花轿',.293],['龙舟',.388],['水门',.478],['水市',.603],['长桥',.722],['绣坊',.841],['春耕',.945]]
  },
  'gusu-rice': {
    file: 'Gusu-DeepSeek.png', ratio: 15376/444,
    alt: '蓝发的 DeepSeek 捧着白饭游姑苏，沿河的货船上也堆满了饭碗',
    stops: [['山塔',.038],['画舫',.183],['花轿',.304],['龙舟',.386],['水门',.478],['水市',.603],['长桥',.725],['绣坊',.851],['春耕',.945]]
  }
}
const $ = id => document.getElementById(id)
const stage = $('stage'), canvas = $('canvas'), map = $('map')
const clamp = (x, low, high) => Math.min(high, Math.max(low, x))
const pad = n => String(n).padStart(2,'0')
const tabs = document.querySelectorAll('[data-scroll]')
let work, slug, tiles, x, y, zoom = 1, index = -1
let width, height, vw, vh, frame, touring = false
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function select(id, scene) {
  stop()
  slug = id
  work = works[id]
  tabs.forEach(tab => tab.setAttribute('aria-pressed', tab.dataset.scroll === id))
  const title = document.querySelector('[data-scroll="'+id+'"]').lastChild.textContent
  document.title = title + ' · 长卷漫游'
  $('downloadLink').download = title + '.png'
  $('downloadLink').href = 'originals/' + work.file
  canvas.setAttribute('aria-label', work.alt)
  canvas.style.backgroundImage = map.style.backgroundImage = 'url(images/' + id + '-map.webp)'
  canvas.replaceChildren()
  tiles = []
  $('stops').replaceChildren(...work.stops.map(([name, pos], i) => {
    const btn = document.createElement('button')
    btn.textContent = name
    btn.style.left = pos*100 + '%'
    btn.onclick = () => go(i)
    return btn
  }))
  index = -1
  zoom = 1
  y = .5
  x = work.stops.find(([name]) => name === scene)?.[1] ?? x ?? work.stops[0][1]
  render()
}
function render() {
  vw = stage.clientWidth
  vh = stage.clientHeight
  height = Math.max(vh, vw/work.ratio) * zoom
  width = height*work.ratio
  const half = vw/width/2, halfY = vh/height/2
  x = clamp(x, half, 1-half)
  y = clamp(y, halfY, 1-halfY)
  canvas.style.width = width + 'px'
  canvas.style.height = height + 'px'
  canvas.style.transform = 'translate3d(' + (vw/2-x*width) + 'px,' + (vh/2-y*height) + 'px,0)'
  // Keep only this scroll's tiles, loading the visible section and a small margin.
  for(let i = 0; i < 8; i++) {
    if(tiles[i] || i/8 > x+half+.035 || (i+1)/8 < x-half-.035) continue
    const img = new Image()
    img.alt = ''
    img.draggable = false
    img.style.left = i*12.5 + '%'
    img.onload = () => img.classList.add('ready')
    img.onerror = () => {img.remove(); if(tiles[i] === img) tiles[i] = null}
    img.src = 'images/' + slug + '-' + i + '.webp'
    canvas.append(img)
    tiles[i] = img
  }
  map.style.setProperty('--start', (x-half)*100+'%')
  map.style.setProperty('--end', (1-x-half)*100+'%')
  map.setAttribute('aria-valuenow', Math.round(100*(x-half)/(1-2*half || 1)))
  const closest = work.stops.reduce((best, [,pos], i) =>
    Math.abs(pos-x) < Math.abs(work.stops[best][1]-x) ? i : best, 0)
  if(index !== closest) {
    index = closest
    $('place').textContent = work.stops[index][0]
    $('count').textContent = pad(index+1) + ' / ' + pad(work.stops.length)
    Array.from($('stops').children).forEach((el,i) => el.setAttribute('aria-current', i === index))
  }
  $('zoom').textContent = Math.round(zoom*100) + '%'
  $('out').disabled = zoom <= 1
  $('in').disabled = zoom >= 4
  $('prev').disabled = x <= half+.00001
  $('next').disabled = x >= 1-half-.00001
}
function stop() {
  cancelAnimationFrame(frame)
  if(touring) setTour(false)
}
function interact() {
  $('hint').style.display = 'none'
  stop()
}
function go(i) {
  interact()
  const target = work.stops[i]?.[1] ?? (i<0 ? 0 : 1)
  const before = x, start = performance.now()
  function tick(now) {
    const t = reduced.matches ? 1 : clamp((now-start)/480,0,1)
    x = before + (target-before)*t*t*(3-2*t)
    render()
    if(t < 1) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}
function step(dir) {
  const pos = work.stops[index][1]
  go((pos-x)*dir*width > vw*.42 ? index : index+dir)
}
function setTour(active) {
  touring = active
  $('tour').querySelector('use').setAttribute('href',active ? '#pause' : '#play')
  const label = active ? '暂停漫游' : '自动漫游'
  $('tour').querySelector('span').textContent = label
  $('tour').setAttribute('aria-label',label)
  $('tour').title = label+' (空格)'
}
function tour() {
  if(touring) return stop()
  interact()
  setTour(true)
  if($('next').disabled) x = 0
  let last = performance.now()
  function tick(now) {
    x += Math.min(60,now-last)*.065/width
    last = now
    render()
    if($('next').disabled) stop()
    else frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}
function magnify(value, dx=0, dy=0) {
  interact()
  const next = clamp(value, 1, 4)
  x += dx/width*(1-zoom/next)
  y += dy/height*(1-zoom/next)
  zoom = next
  render()
}
const pointers = new Map()
function gesture() {
  const [a,b] = pointers.values()
  if(!b) return {...a, dist:0}
  return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, dist:Math.hypot(a.x-b.x,a.y-b.y)}
}
stage.onpointerdown = e => {
  if(e.button !== 0 || e.target.closest('button')) return
  interact()
  stage.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
}
stage.onpointermove = e => {
  if(!pointers.has(e.pointerId)) return
  const a = gesture()
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const b = gesture()
  x -= (b.x-a.x)/width
  y -= (b.y-a.y)/height
  if(a.dist && b.dist) magnify(zoom*b.dist/a.dist,b.x-vw/2,b.y-stage.getBoundingClientRect().top-vh/2)
  else render()
}
stage.onlostpointercapture = e => pointers.delete(e.pointerId)
stage.ondblclick = e => {
  if(!e.target.closest('button')) magnify(zoom>1 ? 1 : 2,e.clientX-vw/2,e.clientY-stage.getBoundingClientRect().top-vh/2)
}
stage.addEventListener('wheel', e => {
  if(e.ctrlKey || e.metaKey) return
  e.preventDefault()
  interact()
  x += (Math.abs(e.deltaX)>Math.abs(e.deltaY) ? e.deltaX : e.deltaY)*(e.deltaMode ? 24 : 1)/width
  render()
},{passive:false})
let offset
const position = e => (e.clientX-map.getBoundingClientRect().left)/map.clientWidth
map.onpointerdown = e => {
  interact()
  map.setPointerCapture(e.pointerId)
  offset = e.target === $('window') ? position(e)-x : 0
  x = position(e)-offset
  render()
}
map.onpointermove = e => {
  if(!map.hasPointerCapture(e.pointerId)) return
  x = position(e)-offset
  render()
}
tabs.forEach(tab => tab.onclick = () => {
  if(tab.dataset.scroll === slug) return
  interact()
  const scene = slug.startsWith('gusu-') === tab.dataset.scroll.startsWith('gusu-')
    ? work.stops[index][0] : openingScene(tab.dataset.scroll)
  history.replaceState(null,'','#'+tab.dataset.scroll)
  select(tab.dataset.scroll, scene)
})
$('prev').onclick = () => step(-1)
$('next').onclick = () => step(1)
$('in').onclick = () => magnify(zoom+.25)
$('out').onclick = () => magnify(zoom-.25)
$('zoom').onclick = () => magnify(1)
$('tour').onclick = tour
$('full').hidden = !document.fullscreenEnabled
$('full').onclick = async () => {
  if(document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
document.onfullscreenchange = () => {
  const full = !!document.fullscreenElement
  $('full').querySelector('use').setAttribute('href',full ? '#shrink' : '#expand')
  $('full').title = full ? '退出全屏 (F)' : '全屏 (F)'
  $('full').setAttribute('aria-label', $('full').title)
}
document.onkeydown = e => {
  if(e.ctrlKey || e.altKey || e.metaKey) return
  if(e.key === ' ' && e.target.closest('button,a')) return
  const action = {
    ArrowLeft: () => step(-1), ArrowRight: () => step(1),
    Home: () => go(-1), End: () => go(work.stops.length),
    '+': () => $('in').click(), '=': () => $('in').click(),
    '-': () => $('out').click(), '0': () => magnify(1),
    ' ': tour, f: () => {if(document.fullscreenEnabled) $('full').click()}
  }[e.key]
  if(action) {e.preventDefault(); action()}
}
function openingScene(id) {
  return id.startsWith('gusu-') ? '龙舟' : id === 'duo' ? '舞狮' : '虹桥'
}
function openFromLink() {
  const key = location.hash.slice(1)
  const id = Object.hasOwn(works, key) ? key : 'doro'
  select(id, openingScene(id))
}
window.addEventListener('hashchange', openFromLink)
openFromLink()
new ResizeObserver(render).observe(stage)
