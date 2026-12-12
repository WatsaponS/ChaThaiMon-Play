// Timings use the painted poses of each rig, with a longer hold on relaxed poses.
Object.assign(castClips,{
 sniff:[[1,470],[4,240],[0,120]],
 stretch:[[4,420],[1,570],[4,190],[0,150]],
 nod:[[1,230],[4,480],[0,160]],
 cuddle:[[1,220],[3,620],[1,150],[0,160]],
 paw:[[4,560],[0,190]]
})
Object.assign(leafClips,{
 sniff:[[9,130],[10,240],[1,330],[10,190],[9,100],[0,100]],
 stretch:[[9,130],[10,130],[1,430],[17,440],[1,140],[10,130],[9,100],[0,120]],
 nod:[[9,175],[10,310],[9,205],[0,165]],
 cuddle:[[9,100],[10,120],[1,150],[17,540],[1,150],[10,90],[9,110],[0,100]],
 paw:[[10,120],[3,180],[12,390],[3,160],[10,95],[0,150]]
})

function homeCompanion(el){
 const img=el.querySelector('.painted'),field=el.parentNode
 const egg=Number(img.dataset.rank)===0
 const painted=+img.dataset.breed===0&&+img.dataset.rank===3?paintedActor(el,img):null
 const walker=egg?null:painted||gardenWalk(el,img)
 if(painted){
  el.showOriginal=()=>painted.hide()
  painted.rest()
  paintedActor.load('walk')
 }
 let walkNext=true
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const bubble=el.querySelector('.bubble'),original=bubble?.textContent
 const poses=['sniff','paw','stretch','paw']
 let timer,reset,anim,pointer=null,previous,travel=0,last=-Infinity,combo=0
 let phase=Number(img.dataset.breed)%poses.length,stopped=false
 const active=()=>!stopped&&el.isConnected
 img.draggable=false
 img.style.cssText+=';cursor:grab;touch-action:none;user-select:none;-webkit-touch-callout:none;transform-origin:50% 95%'
 img.tabIndex=0
 img.setAttribute('role','button')
 img.setAttribute('aria-label',egg?'สัมผัสไข่':'ลูบแมว')
 img.title=egg?'แตะไข่เบา ๆ':'แตะหรือลากเพื่อลูบ'
 function sway(angle,dx,dy,duration){
  anim?.cancel()
  if(reduced.matches)return
  anim=img.animate([
   {rotate:'0deg',translate:'0'},
   {rotate:angle+'deg',translate:dx+'px '+dy+'px',offset:.36},
   {rotate:-angle*.42+'deg',translate:-dx*.26+'px 0',offset:.77},
   {rotate:'0deg',translate:'0'}
  ],{duration,easing:'ease-in-out'})
 }
 function schedule(delay){
  clearTimeout(timer)
  timer=setTimeout(()=>{
   if(!active())return
   if(pointer===null&&!document.hidden&&!document.querySelector('dialog[open]')&&!reduced.matches){
    if(walker&&walkNext){
     walkNext=false
     walker.start(()=>schedule(painted?2400:650))
     return
    }
    walkNext=true
    const pose=poses[phase++%poses.length]
    if(painted){schedule(350);return}
    if(!egg)leafPose(el,pose)
    if(egg)sway(5,2,-2,940)
    else if(pose==='paw')sway(-2,-5,-img.clientHeight*.052,1020)
    else sway(2.3,4,2,pose==='stretch'?1600:1140)
   }
   schedule(egg?5200:2300+Math.random()*1800)
  },delay)
 }
 function heart(x,y,i){
  const n=document.createElement('span')
  n.setAttribute('aria-hidden','true')
  const size=i===0?32:20
  const ox=Math.max(size,Math.min(field.clientWidth-size,x))
  const oy=Math.max(48,y)
  n.style.cssText='position:absolute;z-index:6;pointer-events:none;width:'+size+'px;left:'+(ox-size/2)+'px;top:'+(oy-size/2)+'px;filter:drop-shadow(0 2px 3px #96254c52)'
  n.innerHTML='<svg viewBox="0 0 32 32"><path fill="'+(i?'#ffa5b3':'#f86187')+'" stroke="#fff3dc" stroke-width="1.7" d="M16 28C10 24 2 18 2 11C2 3 12 1 16 8C21 1 30 3 30 11C30 18 21 25 16 28Z"/><path d="M6 11Q7 7 10 8" fill="none" stroke="white" stroke-width="2.6" stroke-linecap="round"/></svg>'
  field.append(n)
  const dx=i*29+(Math.random()-.5)*14,dy=Math.min(oy-12,85+Math.random()*42)
  const frames=reduced.matches?[{opacity:1},{opacity:0}]:[
   {transform:'scale(.25)',opacity:0},
   {transform:'translate('+dx*.56+'px,-22px) scale(1.15)',opacity:1,offset:.22},
   {transform:'translate('+dx+'px,-'+dy*.68+'px) rotate('+dx*.6+'deg)',opacity:1,offset:.66},
   {transform:'translate('+dx*1.25+'px,-'+dy+'px) scale(.6)',opacity:0}]
  n.animate(frames,{duration:reduced.matches?450:1130,easing:'ease-out'}).onfinish=()=>n.remove()
 }
 function petAt(x,y,direction){
  const now=performance.now()
  if(!active()||now-last<145)return
  if(painted&&combo===3)painted.play('happy',painted.rest)
  else if(painted)painted.pet()
  else walker?.stop()
  walkNext=true
  const fresh=now-last>1450
  combo=fresh?1:combo+1
  last=now
  const rect=field.getBoundingClientRect()
  heart(x-rect.left,y-rect.top,0)
  if(combo%4===3&&!reduced.matches){
   heart(x-rect.left,y-rect.top,-1);heart(x-rect.left,y-rect.top,1)
  }
  if(fresh||combo%5===3){
   if(!painted&&!egg&&!reduced.matches)leafPose(el,fresh?'nod':'cuddle')
   sound('purr',fresh?0:1)
  }
  if(!painted&&(fresh||combo%2===1))sway(direction*(egg?6:3),direction*5,egg?-4:3,650)
  if(bubble)bubble.textContent=egg?'ก๊อก ก๊อก ♥':combo>=3?'ครืดดด… สบายจัง ♥':combo===2?'อีกนิดนะ เมี้ยว ♡':'เมี้ยว~ ♥'
  clearTimeout(reset)
  reset=setTimeout(()=>{
   if(!active())return
   if(bubble)bubble.textContent=original
   if(!painted&&!egg)leafPose(el,'idle')
  },1570)
  schedule(4500)
 }
 img.onpointerdown=e=>{
  if(!active()||e.button!==0||pointer!==null)return
  pointer=e.pointerId;img.setPointerCapture(pointer)
  img.style.cursor='grabbing'
  previous=[e.clientX,e.clientY];travel=0
  petAt(...previous,1)
 }
 img.onpointermove=e=>{
  if(!active()||e.pointerId!==pointer)return
  const dx=e.clientX-previous[0]
  travel+=Math.hypot(dx,e.clientY-previous[1])
  previous=[e.clientX,e.clientY]
  const r=img.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return
  if(travel>Math.max(17,r.width*.085)&&performance.now()-last>=150){
   travel=0;petAt(...previous,dx<0?-1:1)
  }
 }
 img.onlostpointercapture=()=>{pointer=null;img.style.cursor=stopped?'default':'grab'}
 img.onkeydown=e=>{
  if((e.key==='Enter'||e.key===' ')&&!e.repeat){
   e.preventDefault()
   const r=img.getBoundingClientRect()
   petAt(r.left+r.width*.5,r.top+r.height*.48,1)
  }
 }
 el.stopCompanion=()=>{
  walker?.stop(true)
  stopped=true;clearTimeout(timer);clearTimeout(reset);anim?.cancel()
  cancelAnimationFrame(img.pending)
  img.style.cursor='default';img.tabIndex=-1;img.style.touchAction='auto'
  if(bubble)bubble.textContent=original
 }
 schedule(egg?2600:1850)
}
