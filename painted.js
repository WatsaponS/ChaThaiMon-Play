// A cel is always shown intact. Travel is measured in character widths per cycle.
const paintedActor=(()=>{
 const clips={idle:[12,0],walk:[12,.47],run:[18,1.05],pet:[12,0],happy:[16,0],attack:[20,0],special:[24,0],evolve:[18,0]}
 const order={
  attack:[0,1,2,3,4,5,6,7,8,9,10,11,16,17,18,19,20,21,22,23],
  special:Array.from({length:24},(_,i)=>i),
  evolve:[0,1,2,3,4,5,6,7,12,13,8,9,10,11,14,15,16,17,18,19,20,21,22,23]
 }
 // Indices 0–5 are gait drawings, 6–11 expression and gallop poses.
 // 12–21 reuse the ten original painted actions, 22 is the next form.
 const roster={
  idle:[12,12,12,12,12,6,6,12,12,12,12,12],
  walk:[0,1,2,3,4,5],
  run:[10,0,1,2,11,5,3,10],
  pet:[12,6,7,7,7,6,8,8,8,6,6,12],
  happy:[6,7,8,8,7,9,9,9,7,8,7,6],
  attack:[12,12,16,16,13,13,13,13,16,17,18,18,18,17,13,13,13,16,12,12],
  special:[12,12,13,13,13,19,19,19,19,16,16,20,20,20,20,20,20,20,16,16,19,19,12,12],
  evolve:[12,12,12,16,16,13,13,19,19,19,19,19,19,20,20,20,20,20,22,22,22,22,22,22]
 }
 const isChai=(i,r)=>i===0&&r===3
 // Keep accessories and body type continuous where the expression sheet
 // changes the costume. These variants use a paw lift instead of a blink.
 function original(i,r){
  if(isChai(i,r))return order
  if(i===3&&r===3)return {...roster,
   idle:[6,6,6,6,6,7,7,7,6,6,6,6],
   pet:[6,6,7,7,7,7,8,8,8,7,6,6],
   run:[0,1,2,3,4,5]}
  if(i===4||i===6||i===14||i===3||r===5||celRegistration[i+'-'+r][6][0]>1.22)
   return {...roster,idle:[12,12,12,12,16,16,16,16,16,12,12,12],
    pet:[12,12,13,13,15,15,15,15,13,13,12,12],
    happy:[12,16,16,13,17,17,17,17,13,16,16,12],run:roster.walk}
  return roster
 }
 // Native three-column walk plates. Most forms share drawings at two speeds. Other actions
 // stay with the original, costume-matched base poses.
 const revisions={
  '2-5':1.19,
  '2-4':1.115,
  '2-2':.99,
  '2-1':.88,
  '14-1':.9,
  '13-2':.99,
  '2-3':1.09,
  '10-2':.99,
  '7-3':1.08,
  '14-2':.96,'6-2':1.01,
  '7-5':1.11,
  '11-5':1.05,
  '0-5':1.13,
  '5-5':1.04,
  '4-5':1.17,
  '14-5':1.1,
  '3-5':1.19,'6-1':.95,'6-4':1.055,'6-5':1.105,'7-4':1.13,
  '12-1':.95,'12-2':1,'13-3':1.065,'15-5':1.19
 }
 const fullWalk=Array.from({length:12},(_,n)=>n)
 // Cumulative distance in 512px cell space at each forepaw contact.
 // The last value includes the transfer back to the first supporting leg.
 const footfalls={
  '2-5':[0,43,56,66,75,98,113,144,162,188,196,222,237],
  '2-4':[0,55,73,82,99,121,136,183,195,217,227,237,252],
  '2-2':[0,23,48,63,92,110,125,173,183,195,208,242,257],
  '2-1':[0,29,60,69,80,91,106,137,153,169,181,194,209],
  '14-1':[0,26,77,90,100,108,123,172,183,195,205,224,244],
  '13-2':[0,53,72,106,115,124,139,194,225,231,239,254,275],
  '2-3':[0,37,68,84,98,122,140,163,202,239,242,247,270],
  '10-2':[0,62,75,91,106,124,137,170,182,191,211,233,246],
  '7-3':[0,50,77,90,113,129,142,156,194,226,237,246,259],
  '14-2':[0,40,90,96,104,111,127,151,191,216,223,232,248],
  '6-2':[0,52,100,120,126,136,153,171,199,232,239,275,285]
 }
 function stepProgress(t,marks,cycles){
  const n=marks.length-1,k=Math.floor(t)%n
  if(t>=cycles*n)return cycles
  return Math.floor(t/n)+(marks[k]+(marks[k+1]-marks[k])*(t%1)*.08)/marks[n]
 }
 const sprint=Array.from({length:16},(_,i)=>i)
 const hasSprint=(i,r)=>i===4&&r===5
 // Two setup poses, a repeatable twelve-frame bound, two recovery poses.
 // Short travel while the foot is planted, continuous motion during flight.
 const advance=[15,46,59,54,53,53,53,50,50,33,21,8]
 const contact=[0]
 for(const step of advance)contact.push(contact.at(-1)+step)
 const flightShadow={6:.72,7:.45,8:.63,9:.86}
 function boundPose(t,duration){
  if(t<2)return Math.floor(t)
  if(t>=duration-2)return Math.min(15,14+Math.floor(t-duration+2))
  return 2+Math.floor(t-2)%12
 }
 function boundProgress(t,cycles){
  const stride=Math.min(cycles*12,Math.max(0,t-2))
  const repeat=Math.floor(stride/12),local=stride%12,n=Math.floor(local)
  const flight=n>=4&&n<=7
  return repeat+(contact[n]+advance[n]*(local-n)*(flight?1:.12))/contact[12]
 }
 function tracks(i,r){
  const sequence=original(i,r),walk=footfalls[i+'-'+r]?fullWalk:roster.walk
  if(!revisions[i+'-'+r])return sequence
  return {...sequence,walk,run:hasSprint(i,r)?sprint:walk,
   idle:[12,12,12,12,16,16,16,16,16,12,12,12],
   pet:[12,12,13,13,15,15,15,15,13,13,12,12],
   happy:[12,16,16,13,17,17,17,17,13,16,16,12]}
 }
 function sheet(i,r,name,f,before=false){
  const id=i+'-'+r,standard=!isChai(i,r),page=Math.floor(f/12)
  if(!before&&name==='run'&&hasSprint(i,r))
   return {file:'run/'+id,cols:4,rows:4,cell:f,scale:1.2,offset:0}
  if(standard&&!before&&revisions[id]&&(name==='walk'||name==='run')){
   // One camera per form, measured at eye and shoulder against the
   // standing artwork. Neither tail nor cape determines the zoom.
   const scale=revisions[id]
   return {file:'lineage/'+id,cols:3,rows:footfalls[id]?4:2,cell:f,scale,offset:0}
  }
  const fitKey=standard?id:order[name]?name+(page?'B':'A'):name
  const [scale,offset]=celRegistration[fitKey][standard?f:f%12]
  return {file:standard?'roster/'+(page?'base-':'')+id:fitKey,cols:4,rows:3,cell:f%12,scale,offset}
 }
 function showCel(layer,cel,src){
  const {cols,rows,scale,offset,cell}=cel
  if(src)layer.style.backgroundImage='url("'+src+'")'
  layer.style.backgroundSize=cols*100+'% '+rows*100+'%'
  layer.style.backgroundPosition=(cell%cols*100/(cols-1))+'% '+(Math.floor(cell/cols)*100/(rows-1))+'%'
  layer.style.transform='translateX('+(offset*100/512)+'%) scale('+scale+')'
 }
 const sheets=new Map()
 const sheetURL=name=>'paint/'+name+'.webp'+(name.startsWith('roster/4-')?'?halo=1':name.startsWith('lineage/')?'?take=3':'')
 function load(name){
  if(!sheets.has(name)){
   const img=new Image()
   img.src=sheetURL(name)
   const ready=img.decode().then(()=>{
    const small=name.startsWith('lineage/')
    const tall=name.startsWith('run/')||(small&&footfalls[name.slice(8)])
    const height=tall?2048:small?1024:1536
    if(img.naturalWidth!==(small?1536:2048)||img.naturalHeight!==height)throw Error(name)
    return img
   }).catch(()=>{sheets.delete(name);return null})
   if(sheets.size>=3)sheets.delete(sheets.keys().next().value)
   sheets.set(name,ready)
  }
  return sheets.get(name)
 }
 function assets(name,i=0,r=3){
  if(isChai(i,r))return Promise.all((order[name]?[name+'A',name+'B']:[name]).map(load))
  if(maine.main(i,r))return maine.prepare(name)
  if(name==='run'&&hasSprint(i,r))return Promise.all([load('run/'+i+'-'+r)])
  // Walk and attack live on different pages. Keep a compact array when
  // the entire clip uses one page. Mixed clips retain [motion, base].
  const frames=tracks(i,r)[name]
  const names=[sheet(i,r,name,0).file,'roster/base-'+i+'-'+r]
  return Promise.all(names.filter((_,page)=>frames.some(f=>Math.floor(f/12)===page)).map(load))
 }
 // A late sprint may warm the cache for next time, but must never
 // interrupt another action or hold the garden scheduler indefinitely.
 async function sprintPages(i,r){
  let timer
  const timeout=new Promise(resolve=>{timer=setTimeout(()=>resolve([null]),900)})
  try{return await Promise.race([assets('run',i,r),timeout])}
  finally{clearTimeout(timer)}
 }
 function actor(el,img){
  if(maine.main(img.dataset.breed,img.dataset.rank))return maine.actor(el,img)
  const breed=+img.dataset.breed, rank=+img.dataset.rank
  const sequence=tracks(breed,rank)
  const field=el.parentNode,layer=document.createElement('span')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  layer.setAttribute('aria-hidden','true')
  layer.style.cssText='display:none;position:absolute;bottom:0;left:50%;translate:-50% 0;pointer-events:none;transform-origin:50% 95.703125%;background-size:400% 300%;background-repeat:no-repeat;filter:drop-shadow(0 3px 2px #34240c22)'
  el.append(layer)
  const inBattle=field.classList.contains('fight')
  let token=0,raf,idleTimer,position=parseFloat(el.style.left)/100||.5,dir=inBattle&&!el.classList.contains('enemy')?1:-1,next='walk',active='',dead=false
  const form=breed+'-'+rank
  const contacts=footfalls[form]
  const bubble=el.querySelector('.bubble')
  const garden=contacts&&!inBattle&&bubble
  // The widest idle, walk, pet and happy drawings reach 59.6% of
  // the cell from centre. Reserve the same bounds for every pose.
  // On narrow lawns fit one full stride plus both margins, rather
  // than shortening the travel under the planted foot.
  const margin=garden ? .60 : .64,pad=garden?4:10
  if(garden){
   const stride=contacts.at(-1)*revisions[form]/512
   el.style.maxWidth='calc((100% - '+(2*pad+2)+'px) / '+(2*margin+stride)+')'
  }
  const clearance=(size,width)=>Math.min(.5,(Math.max(size*margin,bubble?94:0)+pad)/width)
  // On a narrow lawn the first full stride may not fit between center
  // and the left edge. Give it room before the first painting appears.
  if(!inBattle&&contacts&&position===.5&&!reduced.matches&&(!el.dataset.mood||el.dataset.mood==='well')){
   const size=Math.min(img.clientWidth,img.clientHeight),width=field.clientWidth
   if(size&&width){
    const edge=clearance(size,width)
    const step=contacts.at(-1)*revisions[form]*size/(512*width)
    position=Math.min(1-edge,Math.max(.5,edge+step))
    el.style.left=position*100+'%'
   }
  }
  const resize=()=>{
   const size=Math.min(img.clientWidth,img.clientHeight)
   layer.style.width=layer.style.height=size+'px'
   const gap=garden?clearance(size,field.clientWidth):Math.min(.5,(size*.64+8)/field.clientWidth)
   if(inBattle)return size
   position=Math.max(gap,Math.min(1-gap,position))
   el.style.left=position*100+'%'
   return size
  }
  const observer=new ResizeObserver(()=>{if(el.isConnected)resize();else destroy()})
  observer.observe(img)
  function hide(){
   ++token;cancelAnimationFrame(raf);clearTimeout(idleTimer);active=''
   el.style.removeProperty('--paw-shadow')
   layer.style.display='none';img.style.opacity=''
  }
  function destroy(){
   dead=true;hide();observer.disconnect();layer.remove()
   if(!inBattle)el.style.left='50%'
   img.style.scale=''
  }
  async function play(name,done,loop=false){
   if(dead)return
   const request=++token
   cancelAnimationFrame(raf);clearTimeout(idleTimer)
   el.style.removeProperty('--paw-shadow')
   active=name
   const dash=name==='run'&&hasSprint(breed,rank)
   const pages=await (dash?sprintPages(breed,rank):assets(name,breed,rank))
   if(request!==token)return
   if(!el.isConnected){done?.();return}
   if(dash&&!pages[0])return play('walk',done)
   if(pages.some(p=>!p)){hide();if(!loop&&name!=='idle')done?.();return}
   const [fps,travel]=clips[name],size=resize(),width=field.clientWidth
   // Shared walk plates use the same footfall distances at both cadences.
   const shared=travel&&!dash&&revisions[form]
   const marks=shared&&contacts
   const stride=marks?marks.at(-1)*shared/512:shared?clips.walk[1]:travel
   const count=sequence[name]?.length||12
   const gap=clearance(size,width)
   const origin=position
   if(stride)dir=origin>.5?-1:origin<.5?1:-1
   const limit=.5+dir*(.5-gap)
   const available=Math.abs(limit-origin)*width/(stride*size)
   const cycles=stride?Math.max(1,Math.floor(available+.001)):1
   const duration=dash?4+12*cycles:count*cycles
   if(stride&&(!size||reduced.matches)){
    if(name==='run'&&!reduced.matches)return play('walk',done)
    done?.();return
   }
   layer.style.display='block'

   layer.style.scale=dir===1?'-1 1':'1'
   img.style.opacity='0';img.style.scale=dir===1?'-1 1':''
   layer.dataset.clip=name
   let previous=-1,frames=0,last=performance.now(),idleWait=0
   function tick(now){
    if(request!==token)return
    if(!el.isConnected){destroy();done?.();return}
    const dt=Math.max(0,now-last);last=Math.max(now,last)
    const paused=document.hidden||document.querySelector('dialog[open]')
    // Missing a contact makes the next step jump twice as far. Only
    // slow garden travel if the browser misses a whole pose.
    if(!paused)frames+=travel?Math.min(1,dt*fps/1000):Math.min(dt,idleWait+100)*fps/1000
    idleWait=0
    // Hold the relaxed pose between glances.
    // Keep the last pose until the next action is ready. Wrapping a
    // finished one-shot to frame zero flashes its initial pose.
    const time=loop?(name==='idle'?Math.min(frames%34,11):frames):Math.min(frames,duration-1)
    const index=reduced.matches?0:dash?boundPose(time,duration):Math.floor(time)%count
    const f=sequence[name]?.[index]??index
    if(f!==previous){
     const page=Math.floor(f/12)
     const src=previous<0||pages.length>1&&page!==Math.floor(previous/12)?pages[pages.length===1?0:page].src:null
     showCel(layer,sheet(breed,rank,name,f),src)
     if(dash){
      if(flightShadow[index])el.style.setProperty('--paw-shadow',flightShadow[index])
      else el.style.removeProperty('--paw-shadow')
     }
     layer.dataset.frame=index;previous=f
    }
    if(stride&&!reduced.matches){
     // Advance most of the distance on a change of supporting leg.
     // Avoid moving a planted foot across the ground during the hold.
     const step=shared?Math.floor(frames)+frames%1*.14:frames
     const progress=dash?boundProgress(frames,cycles):
      marks?stepProgress(frames,marks,cycles):Math.min(step/count,cycles)
     position=origin+dir*progress*Math.min(1,available)*stride*size/width
     el.style.left=position*100+'%'
    }
    if(stride&&(field.clientWidth!==width||reduced.matches)){
     resize();done?.();return
    }
    if(!loop&&frames>=duration){done?.();return}
    if(reduced.matches){if(!loop)done?.();return}
    if(loop&&name==='idle'){
     // Skip repeated drawings and the long neutral hold. Never queue work
     // past a change of actor, care action or removed garden.
     const phase=frames%34
     let next=Math.floor(phase)+1
     while(next<34){
      const n=Math.min(next,11)%count
      if((sequence[name]?.[n]??n)!==f)break
      next++
     }
     idleWait=paused?180:(next-phase)*1000/fps
     idleTimer=setTimeout(()=>{
      if(request===token)raf=requestAnimationFrame(tick)
     },idleWait)
    }else raf=requestAnimationFrame(tick)
   }
   tick(last)
  }
  const rest=()=>{if(!dead&&el.isConnected)play('idle',null,true)}
  function start(done){
   const name=next
   next=name==='walk'?'run':'walk'
   play(name,()=>{rest();done()})
  }
  function pet(){
   if(active!=='pet'&&active!=='happy')play('pet',rest)
  }
  return {start,stop:center=>center?destroy():hide(),rest,pet,play,hide,destroy}
 }
 actor.previous=key=>({frames:original(3,3)[key]||[12]})
 actor.hasSprint=hasSprint
 actor.revised=(i,r)=>!!revisions[i+'-'+r]
 actor.sheetURL=sheetURL
 actor.showCel=showCel
 actor.inspect=(i,r,name,before=false)=>{
  const frames=(before?original:tracks)(i,r)[name]||Array.from({length:12},(_,n)=>n)
  return {fps:clips[name][0],frames:frames.map(f=>sheet(i,r,name,f,before))}
 }
 actor.matches=el=>+el?.querySelector('img')?.dataset.rank>0
 actor.describe=(i,r,key)=>{
  if(maine.main(i,r)){
   const {fps,frames}=maine.clips[key]
   return {fps,count:frames.length,unique:new Set(frames).size}
  }
  const sequence=tracks(i,r)
  const poses=sequence[key]||Array.from({length:12},(_,n)=>n)
  return {fps:clips[key][0],count:poses.length,unique:new Set(poses).size}
 }
 actor.prepare=(el,key)=>{
  const img=el.querySelector('img')
  return assets(key,+img.dataset.breed,+img.dataset.rank)
 }
 actor.load=assets
 actor.once=async(el,state)=>{
  const a=actor(el,el.querySelector('img'))
  try{await new Promise(done=>a.play(state,done))}finally{a.destroy()}
 }
 return actor
})()

