// Both the game and inspector resolve sheet coordinates through paintedActor.
// The Maine Coon pilot uses whole files and retains its older historical baseline.
// The 79 cast-based companions use original full images with variable holds.
// Timed care steps interrupt a clip or extend its last pose until the next cue.
function inspectCast(i,r,key){
 const bite=['dip','bite','chew']
 const track={eat:['lower',...bite,...bite,...bite,'rise'],sleep:['settle','sleep','wake'],guard:['guard'],hit:['hit']}[key]
 const frames=[],before=[],starts=[]
 let duration=0
 for(const step of track){
  const poses=castClips[step]
  let left=careDuration[step]??Infinity
  for(const [j,[id,ms]] of poses.entries()){
   if(left<=0)break
   const hold=j===poses.length-1&&Number.isFinite(left)?left:Math.min(ms,left)
   starts.push(duration)
   frames.push({path:castPath(i,r,id),hold})
   before.push({path:castPath(i,r,id||signature(i,r)),hold})
   duration+=hold;left-=hold
  }
 }
 return {frames,before,starts,duration}
}
let previewMatte='garden',previewRate='1'
let previewZoom='1',previewOnion='none',previewLines=false
// Keep the same part of each painting in view even when the three
// comparison panels have different sizes on a phone.
let detailX=.42,detailY=.49
function inspectionZoom(pair,selector){
 const reset=document.createElement('button')
 reset.id='recenter'
 reset.textContent='จัดภาพเข้ากลาง'
 selector.after(reset)
 const tip=document.createElement('span')
 tip.textContent='ลากภาพเพื่อดูรายละเอียด'
 reset.after(tip)
 let drag
 const clamp=x=>Math.min(1,Math.max(0,x))
 function center(x=.42,y=.49){
  detailX=clamp(x);detailY=clamp(y)
  pair.style.setProperty('--detail-center',detailX*100+'% '+detailY*100+'%')
 }
 function apply(){
  previewZoom=selector.value
  const zoomed=+previewZoom>1
  pair.classList.toggle('zoomed',zoomed)
  reset.hidden=tip.hidden=!zoomed
  pair.style.setProperty('--zoom',previewZoom)
  if(zoomed)center(detailX,detailY)
  else center()
 }
 reset.onclick=()=>center()
 selector.value=previewZoom
 selector.onchange=apply
 apply()
 for(const stage of pair.querySelectorAll('.proofStage')){
  stage.onclick=e=>{if(+previewZoom>1)e.stopPropagation()}
  stage.onpointerdown=e=>{
   if(+previewZoom<=1||!e.isPrimary||e.button!==0)return
   stage.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:detailX,cy:detailY}
   holdSelection()
  }
  stage.onpointermove=e=>{
   if(drag?.id!==e.pointerId||+previewZoom<=1)return
   const range=stage.clientWidth*(+previewZoom-1)
   center(drag.cx-(e.clientX-drag.x)/range,drag.cy-(e.clientY-drag.y)/range)
  }
  stage.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null}
 }
}
function inspectFrames(i,r,key,ready){
 const pilot=maine.main(i,r)
 const revised=paintedActor.revised(i,r)
 const cast=!pilot&&['eat','sleep','guard','hit'].includes(key)?inspectCast(i,r,key):null
 const changed=cast?.frames.some((f,n)=>f.path!==cast.before[n].path)||revised&&['walk','run','idle','pet','happy'].includes(key)
 const sheetURL=cel=>cel.path||paintedActor.sheetURL(cel.file)
 const drawCell=(el,cel)=>{
  if(!cel.path)return paintedActor.showCel(el,cel,sheetURL(cel))
  el.style.backgroundImage='url("'+cel.path+'")'
  el.style.backgroundSize='100% 100%'
  el.style.transform='none'
 }
 const pair=document.getElementById('pair'),label=document.getElementById('label')
 pair.classList.add('inspection')
 // Optional bookends let reviewers inspect the change to and from the
 // actual neutral drawing without adding any duplicate frames to the game.
 const eligible=key!=='idle'&&key!=='evolve'
 const bookends=eligible&&transitions
 const action=pilot?maine.clips[key]:cast||paintedActor.inspect(i,r,key)
 const old=pilot?paintedActor.previous(key):cast?{frames:cast.before}:paintedActor.inspect(i,r,key,true)
 const neutral=pilot?maine.clips.idle.frames[0]:paintedActor.inspect(i,r,'idle').frames[0]
 const clip=bookends?{...action,frames:[neutral,...action.frames,neutral]}:action
 const total=clip.frames.length
 const atRest=n=>bookends&&(n===0||n===total-1)
 const poseLabel=n=>atRest(n)?(n?'กลับท่ายืน':'ก่อนออกท่า'):'เฟรมที่ '+(n+(bookends?0:1))+' จาก '+action.frames.length
 // Each neutral stop lasts half a second at 1x. Keep the clip's native
 // frame times between stops, including variable holds during care.
 const starts=bookends?[0,...action.frames.map((_,n)=>500+(cast?cast.starts[n]:1000*n/action.fps)),500+(cast?cast.duration:1000*action.frames.length/action.fps)]:null
 let active=true,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
 let elapsed=0,last=0,raf,current=-1
 const cards=['ต้นฉบับ · Master',pilot?'ก่อนแก้ · 768ddd9':'ก่อนแก้ · 247b79c',cast?'ท่าที่ใช้ในเกม':pilot||changed?'ภาพใหม่ · ตรวจเอกลักษณ์':'ภาพที่ใช้ในเกม']
 pair.innerHTML=cards.map((text,n)=>'<article><h2>'+text+'</h2><div class="proofStage"><div class="proofBody"><img alt="" class="proofImage"><div class="guide"></div></div></div></article>').join('')
 let [master,prior,frame]=pair.querySelectorAll('.proofImage')
 master.src=pilot?'Azure/maine/frames/0.png':castPath(i,r,0)
 master.alt=cats[i][0]+' '+forms[i][r]+' ต้นฉบับ'
 if(!pilot){
  const sheet=document.createElement('span')
  sheet.className='proofImage oldSheet'
  frame.replaceWith(sheet);frame=sheet
 }
 const ghost=document.createElement(pilot?'img':'span')
 ghost.alt='';ghost.className=pilot?'ghost':'ghost oldSheet';frame.after(ghost)
 const previous=document.createElement('div')
 previous.className='oldSheet'
 prior.replaceWith(previous)
 const panel=document.createElement('div')
 panel.id='scrubber'
 panel.innerHTML='<div class="proofButtons"><button id=backFrame aria-label="เฟรมก่อนหน้า">◀</button><button id=togglePlay></button><button id=stepFrame aria-label="เฟรมถัดไป">▶</button><output id=frameNo></output><select aria-label="ความเร็ว" id=rate><option value="1">1×</option><option value=".5">0.5×</option><option value=".25">0.25×</option><option value=".1">0.1×</option></select><select id="zoom" aria-label="ขยายภาพ"><option value="1">100%</option><option value="1.5">150%</option><option value="2">200%</option></select></div><input aria-label="เลือกเฟรม" id=seek type=range min=0 step=1 value=0 max="'+(total-1)+'"><div class=proofButtons><label><input type=checkbox id=lines> เส้นแนวเท้าและจุดอ้างอิง</label><label>ภาพซ้อน <select id=onion><option value=none>ปิด</option><option value=prev>เฟรมก่อน</option><option value=ref>ต้นฉบับ</option><option value=rest>ท่ายืนใหม่</option></select></label><label>พื้นหลัง <select id=matte><option value=garden>สวน</option><option value=night>เข้ม</option><option value=paper>สว่าง</option></select></label></div><div id=film></div><small role=status id=warnings></small>'
 pair.after(panel)
 const q=id=>panel.querySelector('#'+id)
 const film=q('film')
 q('rate').value=previewRate
 q('rate').onchange=e=>{previewRate=e.target.value}
 if(eligible){
  const toggle=document.createElement('label')
  toggle.innerHTML='<input type=checkbox id=transitions> ยืนก่อนและหลังออกท่า'
  const input=toggle.firstElementChild
  input.checked=transitions
  input.onchange=()=>{
   transitions=input.checked
   holdSelection()
   show()
   document.getElementById('transitions')?.focus({preventScroll:true})
  }
  q('lines').parentNode.before(toggle)
 }
 q('matte').value=pair.dataset.matte=previewMatte
 q('matte').onchange=e=>{previewMatte=pair.dataset.matte=e.target.value}
 const warning=q('warnings')
 const issues=new Set()
 const warn=text=>{issues.add(text);warning.textContent=Array.from(issues).join(' · ')}
 inspectionZoom(pair,q('zoom'))
 master.onerror=()=>warn('โหลดต้นฉบับไม่ได้')
 if(cast)warn('ภาพต้นฉบับ 256 × 256 · แสดงตามเวลาของแต่ละท่า')
 if(!pilot&&!changed)warn('ท่านี้ใช้ภาพชุดเดิมทั้งสองช่อง')
 if(revised&&key==='run'&&!paintedActor.hasSprint(i,r))warn('ใช้ภาพท่าเดินที่เร่งจังหวะ')
 if(pilot&&(key==='run'||key==='walk'))warn('กำลังตรวจจังหวะก้าวและการวางเท้า')
 if(pilot&&key==='evolve')warn('แสดงช่วงก่อนเปลี่ยนร่าง')
 if(pilot&&key==='attack')warn('ตรวจจุดกระทบที่เฟรม 10')

 if(!pilot&&signature(i,r)){
  const swap=document.createElement('button')
  let standing=true
  swap.textContent='ใช้ภาพประจำตัว'
  swap.onclick=()=>{
   standing=!standing
   master.src=standing?castPath(i,r,0):castPath(i,r)
   swap.textContent=standing?'ใช้ภาพประจำตัว':'ใช้ภาพยืน'
   draw(current,true)
  }
  q('lines').parentNode.parentNode.append(swap)
 }
 const status=()=>{q('togglePlay').textContent=playing?'หยุด':'เล่น'}
 // Care and defensive reactions used Azure frames, not the roster atlas.
 const careKeys=pilot&&{eat:['lower','dip','bite','chew','rise'],sleep:['sleep'],guard:['guard'],hit:['hit']}[key]
 const baseline=careKeys?careKeys.flatMap(k=>leafClips[k].map(([cel])=>cel)):old.frames
 const oldSrc=f=>!pilot?sheetURL(f):careKeys?leafDir+f+'.png':'paint/roster/'+(f<12?'':'base-')+'3-3.webp'
 const oldNeutral=bookends?(pilot?(careKeys?0:paintedActor.previous('idle').frames[0]):paintedActor.inspect(i,r,'idle',true).frames[0]):null
 const preload=[...new Set((bookends?[...baseline,oldNeutral]:baseline).map(oldSrc))].map(path=>{
  const im=new Image()
  im.src=path
  return im.decode().catch(()=>warn('โหลดภาพก่อนแก้ไม่ครบ'))
 })
 if(careKeys)previous.style.backgroundSize='100% 100%'
 const hold={sleep:18,guard:9,hit:6,idle:28,attack:7,eat:5,special:8,pet:6,evolve:8}[key]||0
 let loaded=false
 function schedule(){
  cancelAnimationFrame(raf)
  if(active&&playing&&loaded)raf=requestAnimationFrame(tick)
 }
 function draw(n,force=false){
  if(n===current&&!force||n<0)return
  current=n
  const src=clip.frames[n]
  if(pilot)frame.src=maine.src(src)
  else drawCell(frame,src)
  frame.setAttribute('aria-label',poseLabel(n))
  frame.dataset.clip=atRest(n)?'idle':key;frame.dataset.frame=n
  const which=q('onion').value
  ghost.hidden=which==='none';ghost.toggleAttribute('data-master',which==='ref')
  if(!ghost.hidden){
   const prev=clip.frames[(n+total-1)%total]
   if(pilot)ghost.src=which==='ref'?master.src:maine.src(which==='rest'?'anchor':prev)
   else if(which==='ref'){
    ghost.style.backgroundImage='url("'+master.src+'")'
    ghost.style.backgroundSize='100% 100%'
    ghost.style.transform='none'
   }else drawCell(ghost,which==='rest'?(cast?{path:castPath(i,r,0)}:paintedActor.inspect(i,r,'idle').frames[0]):prev)
  }
  const f=atRest(n)?oldNeutral:baseline[Math.floor((n-(bookends?1:0))/action.frames.length*baseline.length)]
  previous.style.backgroundImage='url("'+oldSrc(f)+'")'
  if(!pilot)drawCell(previous,f)
  else if(!careKeys){
   previous.style.backgroundPosition=(f%4*100/3)+'% '+Math.floor((f%12)/4)*50+'%'
   const [scale,dx]=celRegistration['3-3'][f]
   previous.style.transform='translateX('+(dx/512*100)+'%) scale('+scale+')'
  }
  q('seek').value=n
  q('frameNo').value=atRest(n)?poseLabel(n):(n+(bookends?0:1))+' / '+action.frames.length+(cast?' · '+src.hold+' ms':'')
  for(const [j,b] of Array.from(film.children).entries())b.setAttribute('aria-pressed',String(j===n))
 }
 function seek(n){
  holdSelection();playing=false;status();schedule()
  const t=(n+total)%total
  elapsed=bookends?starts[t]:cast?cast.starts[t]:(t+.00001)*1000/clip.fps;draw(t)
 }
 clip.frames.forEach((id,n)=>{
  const b=document.createElement('button')
  const number=atRest(n)?'ยืน':n+(bookends?0:1)
  if(atRest(n))b.classList.add('restCel')
  if(pilot)b.innerHTML='<img src="'+maine.src(id)+'" alt="">'+number
  else{
   const thumb=document.createElement('span')
   thumb.className='filmCell'
   drawCell(thumb,id)
   b.append(thumb,number)
  }
  b.setAttribute('aria-label',poseLabel(n))
  b.title=pilot?id+'.webp':id.path||sheetURL(id)+' #'+id.cell
  b.onclick=()=>seek(n)
  film.append(b)
 })
 q('seek').oninput=e=>seek(Number(e.target.value))
 q('backFrame').onclick=()=>seek(current-1)
 q('stepFrame').onclick=()=>seek(current+1)
 q('togglePlay').onclick=()=>{playing=!playing;if(!playing)holdSelection();last=0;status();schedule()}
 q('lines').checked=previewLines
 pair.classList.toggle('guided',previewLines)
 q('lines').onchange=e=>{
  previewLines=e.target.checked
  pair.classList.toggle('guided',previewLines)
 }
 q('onion').value=previewOnion
 q('onion').onchange=e=>{
  previewOnion=e.target.value
  draw(current,true)
 }
 const keys=e=>{
  if(['INPUT','SELECT'].includes(e.target.tagName))return
  if(e.key===','||e.key==='.'){e.preventDefault();seek(current+(e.key==='.'?1:-1))}
 }
 document.addEventListener('keydown',keys)
 function tick(now){
  if(!active)return
  if(playing&&!document.hidden&&last)elapsed+=Math.min(100,now-last)*Number(q('rate').value)
  last=now
  if(bookends){
   const ms=elapsed%(starts[total-1]+500)
   const next=starts.findIndex(t=>t>ms)
   draw(next<0?total-1:next-1)
  }else if(cast){
   const ms=elapsed%(cast.duration+500)
   const next=cast.starts.findIndex(t=>t>ms)
   draw(next<0?total-1:next-1)
  }else{
   const t=Math.floor(elapsed*clip.fps/1000)%(total+hold)
   draw(t<total?t:key==='idle'?0:total-1)
  }
  schedule()
 }
 status();draw(0)
 const assets=pilot?maine.prepare(key):cast?Promise.all([...new Set(action.frames.map(sheetURL))].map(path=>{
  const im=new Image()
  im.src=path
  return im.decode().then(()=>im).catch(()=>null)
 })):paintedActor.load(key,i,r)
 const idle=bookends?paintedActor.load('idle',i,r):[]
 Promise.all([assets,idle,...preload]).then(([poses,rest])=>{
  const list=poses.concat(rest)
  if(!active)return
  if(list.some(im=>!im||pilot&&(im.naturalWidth!==512||im.naturalHeight!==512)))warn('ภาพไม่ครบหรือขนาดไม่ใช่ 512 × 512')
  if(list.every(Boolean)){
   label.textContent=cast?action.frames.length+' จังหวะ · '+cast.duration+' ms · กด , หรือ . เพื่อเลื่อนทีละภาพ':action.frames.length+' เฟรม · '+clip.fps+' FPS · กด , หรือ . เพื่อเลื่อนทีละเฟรม'
   loaded=true;schedule()
  }else label.textContent='โหลดภาพไม่ครบ'
  // Include the neutral poses and use actual playback time at slow speeds.
  const duration=bookends?starts[total-1]+500:cast?cast.duration+500:(total+hold)*1000/clip.fps
  ready(()=>loaded&&playing&&elapsed<duration)
 })
 return ()=>{active=false;cancelAnimationFrame(raf);panel.remove();delete pair.dataset.matte;pair.style.removeProperty('--zoom');document.removeEventListener('keydown',keys);pair.classList.remove('inspection','guided','zoomed');pair.style.removeProperty('--detail-center')}
}
