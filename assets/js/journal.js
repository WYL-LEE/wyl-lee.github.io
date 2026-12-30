const $=q=>document.querySelector(q)
const source=$('#source')
const id=source?.dataset.id || new URLSearchParams(location.search).get('post')
const pages=$('#pages'), nav=$('nav'), viewer=$('#viewer')
const labels={diary:'日記',spots:'景點',food:'豪食',snaps:'隨手拍'}
const panels={},albums={spots:[],food:[],snaps:[]}, anchors=Object.create(null)
const titles={
  'new-year':['跨年旅行','New Year'],
  'austria-munich':['奧地利與德國','Austria & Germany'],
  'austria-slovakia':['奧地利與斯洛伐克','Austria & Slovakia'],
  'north-germany':['德國北部','Northern Germany'],
  italy:['義大利與梵蒂岡','Italy & Vatican City'],
  nordic:['北歐','Nordic Trip'],poland:['波蘭','Wrocław & Kraków'],
  benelux:['荷比盧與海德堡','Benelux & Heidelberg']
}
const notes={
  'new-year':['日內瓦湖、斷椅與花鐘｜策馬特觀景點、Gornergrat｜白金漢宮、國家美術館與倫敦眼','倫敦的第一晚，先到 The O₂ 吃海底撈。'],
  'austria-munich':['薩爾茲堡、哈修塔特｜新天鵝堡、寧芬堡宮｜柏林猶太博物館、布蘭登堡門與柏林大教堂','從薩爾茲堡的甜點、慕尼黑的冰淇淋，到柏林的雞肉 Döner 和水煎包。'],
  'north-germany':['布蘭登堡門、漢諾威、策勒、不來梅與漢堡。微縮景觀世界也在口袋名單上。','柏林的手搖飲和巧克力，還有漢堡的皇家啤酒屋（備選）。'],
  italy:['羅馬競技場、梵蒂岡博物館｜烏菲茲美術館、比薩斜塔與五漁村｜玻璃島、彩虹島與米蘭大教堂'],
  spain:['塞哥維亞、瓦倫西亞中央市場、托雷多、塞維亞與巴塞隆納。','瓦倫西亞的第一站，中央市場（Mercat Central de València）。'],
  nordic:['哥本哈根、卑爾根、挪威峽灣、弗洛姆景觀火車、奧斯陸與斯德哥爾摩。'],
  poland:['弗羅茨瓦夫、維利奇卡鹽礦與克拉科夫國家博物館。'],
  benelux:['艾登與高達的起司市集、小孩堤防、布魯塞爾、根特、布魯日、盧森堡與海德堡城堡。','這趟想逛兩個起司市集，先去艾登，再到高達。'],
  'austria-slovakia':['霍夫堡皇宮、美泉宮、聖史蒂芬大教堂｜藍色教堂、布拉提斯拉瓦城堡與 UFO 觀景台']
}
function node(tag,text,cls){
  const e=document.createElement(tag)
  if(text)e.textContent=text
  if(cls)e.className=cls
  return e
}
function button(text,label,action){
  const b=node('button',text)
  b.type='button'
  b.setAttribute('aria-label',label)
  b.onclick=action
  return b
}
$('#menu').onclick=()=>$('#links').showModal()
$('#links').onclick=e=>{if(e.target===$('#links'))$('#links').close()}
function select(key){
  if(!Object.prototype.hasOwnProperty.call(panels,key))key='diary'
  for(const [k,p] of Object.entries(panels)){
    p.hidden=k!==key
    nav.querySelector('[data-key="'+k+'"]').setAttribute('aria-pressed',String(k===key))
  }
}
function row(date,title){
  const d=node('details'),s=node('summary')
  if(date)s.append(node('b',date))
  s.append(node('span',title))
  d.append(s)
  panels.diary.append(d)
  return d
}
function paragraph(text){
  const p=node('p')
  let start=0
  for(const m of text.matchAll(/\[([^\]]+)\]\((https:\/\/maps\.app\.goo\.gl\/[\w-]+)\)/g)){
    const a=node('a',m[1])
    a.href=m[2];a.target='_blank';a.rel='noopener noreferrer'
    p.append(text.slice(start,m.index),a)
    start=m.index+m[0].length
  }
  p.append(text.slice(start))
  return p
}
function readText(text){
  let target=panels.diary,part=0,category='snaps',pending
  for(const line of text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)){
    const h=line.match(/^##+\s+(.+)/),day=line.match(/^(\d\d\/\d\d)｜(.+)/)
    const pic=line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
    if(h){
      pending='part-'+(++part)
      category=({豪食:'food',景點:'spots',隨手拍:'snaps',隨手記:'snaps'})[h[1]]||'snaps'
      target=category==='food'?panels.food:category==='spots'?panels.spots:
        /交通|門票|散步地圖/.test(h[1])?row('',h[1]):panels.diary
    }else if(day){
      target=row(day[1],day[2])
    }else if(pic){
      const u=new URL(pic[2],location.href)
      if(['https:','http:'].includes(u.protocol))albums[category].push({src:u.href,alt:pic[1],caption:pic[1]})
    }else if(!line.startsWith('# '))target.append(paragraph(line))
    if(pending&&target!==panels.diary){anchors[pending]=target;pending=null}
  }
}
function readAlbum(){
  const old=source.content
  const story=old.querySelector('.story')
  if(!story.querySelector('details')){
    row('','旅行日記').append(...story.childNodes)
  }else panels.diary.append(...story.childNodes)
  for(const group of old.querySelectorAll('[data-album]')){
    for(const f of group.querySelectorAll('figure')){
      const img=f.querySelector('img')
      albums[group.dataset.album].push({src:img.getAttribute('src'),alt:img.alt,caption:f.querySelector('figcaption')?.textContent||img.alt})
    }
  }
}
function swipe(el,step){
  let start
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  el.addEventListener('touchcancel',()=>start=null)
  el.addEventListener('touchend',e=>{
    if(!start||window.visualViewport?.scale>1.01)return
    const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY
    start=null
    if(Math.abs(x)>45&&Math.abs(x)>1.4*Math.abs(y))step(x<0?1:-1)
  },{passive:true})
  el.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowRight'?1:-1)
    }
  }
}
let advance
const full=viewer.querySelector('img')
viewer.querySelector('.close').onclick=()=>viewer.close()
viewer.onclick=e=>{if(e.target===full&&!(window.visualViewport?.scale>1.01))viewer.close()}
swipe(viewer,d=>advance(d))
function gallery(key,photos){
  const wrap=node('div','','album'),img=node('img'),caption=node('div','','caption')
  const controls=node('div','','controls'),counter=node('span')
  counter.setAttribute('aria-live','polite')
  const photo=button('','放大照片',()=>{
    advance=step
    viewer.showModal()
    render()
  })
  photo.className='photo'
  img.loading='lazy';img.draggable=false
  photo.append(img)
  let i=0
  function step(d){i=(i+d+photos.length)%photos.length;render()}
  function render(){
    const item=photos[i]
    img.src=item.src;img.alt=item.alt
    photo.setAttribute('aria-label','放大照片 '+item.alt)
    caption.textContent=item.caption
    counter.textContent=String(i+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0')
    if(viewer.open){
      full.src=item.src;full.alt=item.alt
      viewer.querySelector('span').textContent=counter.textContent+'　'+item.caption
      viewer.querySelectorAll('.controls button').forEach((b,n)=>{
        b.hidden=photos.length===1;b.onclick=()=>step(n?1:-1)
      })
    }
  }
  controls.append(button('←','上一張',()=>step(-1)),counter,button('→','下一張',()=>step(1)))
  controls.hidden=photos.length===1
  wrap.append(photo,controls,caption)
  panels[key].prepend(wrap)
  swipe(wrap,step)
  render()
}
async function init(){
  const list=await (await fetch('index.json',{cache:'no-cache'})).json()
  const item=list.find(x=>x.id===id&&/^[a-z0-9-]+$/.test(id))
  if(!item)throw Error()
  if(!source&&!item.href.includes('article.html')){
    location.replace('../'+item.href+location.hash);return
  }
  const [zh,en]=titles[id]||[item.zh,item.en]
  document.title=item.zh
  const canonical=document.createElement('link')
  canonical.rel='canonical'
  canonical.href=new URL('../'+item.href.replace(/[?&]v=\d+$/,''),location.href).href
  document.head.append(canonical)
  $('h1').append(zh,node('em',en))
  $('.dates').textContent=[item.start,item.end].filter(Boolean).map(d=>d.replaceAll('-','.')).join(' — ')
  pages.replaceChildren()
  for(const [key,label] of Object.entries(labels)){
    const p=panels[key]=node('section')
    p.id=key;p.hidden=true;p.setAttribute('aria-label',label)
    const b=button(label,label,()=>{
      select(key)
      history.replaceState(null,'','#'+key)
    })
    b.dataset.key=key;b.setAttribute('aria-controls',key)
    nav.append(b);pages.append(p)
  }
  if(source)readAlbum()
  else{
    const res=await fetch(id+'.md',{cache:'no-cache'})
    if(res.ok)readText(await res.text())
    else if(res.status===404){pages.replaceChildren(node('p','這趟旅行的日記還在整理中。'));return}
    else throw Error()
  }
  const first=panels.diary.querySelector('details')
  if(first)first.open=true
  for(const [key,photos] of Object.entries(albums)){
    const p=panels[key]
    if(photos.length)gallery(key,photos)
    else if(!p.childElementCount){
      const note=notes[id]?.[key==='spots'?0:key==='food'?1:2]
      p.append(note?paragraph(note):node('p','這一頁的照片還在整理中。','empty'))
    }
  }
  nav.hidden=false
  function route(){
    const key=location.hash.slice(1),a=anchors[key]
    select(a?.id||key)
    if(a?.tagName==='DETAILS'){a.open=true;a.scrollIntoView()}
  }
  route()
  addEventListener('hashchange',route)
}
init().catch(()=>{pages.replaceChildren(node('p','旅記暫時無法載入，請稍後重新整理。'))})
