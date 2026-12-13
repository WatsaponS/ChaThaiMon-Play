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
 // Native 3 by 2 plates. Both speeds share six drawings. Other actions
 // stay with the original, costume-matched base poses.
 const revisions={
  '3-5':[0,1,2,3,4,5],
  '15-5':[0,1,2,3,4,5],
  '6-1':[0,1,2,3,4,5],
  '6-4':[0,1,2,3,4,5],
  '6-5':[0,1,2,3,4,5],
  '7-4':[0,1,2,3,4,5],
  '12-1':[0,1,2,3,4,5],
  '12-2':[0,1,2,3,4,5],
  '13-3':[0,1,2,3,4,5]
 }
 function tracks(i,r){
  const sequence=original(i,r),walk=revisions[i+'-'+r]
  if(!walk)return sequence
  return {...sequence,walk,run:walk,
   idle:[12,12,12,12,16,16,16,16,16,12,12,12],
   pet:[12,12,13,13,15,15,15,15,13,13,12,12],
   happy:[12,16,16,13,17,17,17,17,13,16,16,12]}
 }
 function sheet(i,r,name,f,before=false){
  const id=i+'-'+r,standard=!isChai(i,r),page=Math.floor(f/12)
  if(standard&&!before&&revisions[id]&&f<6){
   // One camera per form, measured at eye and shoulder against the
   // standing artwork. Neither tail nor cape determines the zoom.
   const scale={'3-5':1.19,'15-5':1.19,'6-1':.95,'6-4':1.055,'6-5':1.105,'7-4':1.13,'12-1':.95,'13-3':1.065}[id]||1
   return {file:'lineage/'+id,cols:3,rows:2,cell:f,scale,offset:0}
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
 const sheetURL=name=>'paint/'+name+'.webp'+(name.startsWith('roster/4-')?'?halo=1':name.startsWith('lineage/')?'?take=2':'')
 function load(name){
  if(!sheets.has(name)){
   const img=new Image()
   img.src=sheetURL(name)
   const ready=img.decode().then(()=>{
    const small=name.startsWith('lineage/')
    if(img.naturalWidth!==(small?1536:2048)||img.naturalHeight!==(small?1024:1536))throw Error(name)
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
  // Walk and attack live on different pages. Keep a compact array when
  // the entire clip uses one page. Mixed clips retain [motion, base].
  const frames=tracks(i,r)[name]
  const names=[sheet(i,r,name,0).file,'roster/base-'+i+'-'+r]
  return Promise.all(names.filter((_,page)=>frames.some(f=>Math.floor(f/12)===page)).map(load))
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
  const resize=()=>{
   const size=Math.min(img.clientWidth,img.clientHeight)
   layer.style.width=layer.style.height=size+'px'
   const gap=Math.min(.5,(size*.64+8)/field.clientWidth)
   if(inBattle)return size
   position=Math.max(gap,Math.min(1-gap,position))
   el.style.left=position*100+'%'
   return size
  }
  const observer=new ResizeObserver(()=>{if(el.isConnected)resize();else destroy()})
  observer.observe(img)
  function hide(){
   ++token;cancelAnimationFrame(raf);clearTimeout(idleTimer);active=''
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
   active=name
   const pages=await assets(name,breed,rank)
   if(request!==token)return
   if(!el.isConnected){done?.();return}
   if(pages.some(p=>!p)){hide();if(!loop&&name!=='idle')done?.();return}
   const [fps,travel]=clips[name],size=resize(),width=field.clientWidth
   // The six-pose plates use the same footfall distances at both cadences.
   const shared=travel&&revisions[breed+'-'+rank]
   const stride=shared?clips.walk[1]:travel
   const count=sequence[name]?.length||12
   const gap=Math.min(.5,(Math.max(size*.64,el.querySelector('.bubble')?94:0)+10)/width)
   const origin=position
   if(stride)dir=origin>.5?-1:origin<.5?1:-1
   const limit=.5+dir*(.5-gap)
   const available=Math.abs(limit-origin)*width/(stride*size)
   const cycles=stride?Math.max(1,Math.floor(available+.001)):1
   if(stride&&(!size||reduced.matches)){
    if(name==='run'&&!reduced.matches)return play('walk',done)
    done?.();return
   }
   layer.style.display='block'

   layer.style.scale=dir===1?'-1 1':'1'
   img.style.opacity='0';img.style.scale=dir===1?'-1 1':''
   layer.dataset.clip=name
   let previous=-1,elapsed=0,last=performance.now(),idleWait=0
   function tick(now){
    if(request!==token)return
    if(!el.isConnected){destroy();done?.();return}
    const dt=Math.max(0,now-last);last=Math.max(now,last)
    const paused=document.hidden||document.querySelector('dialog[open]')
    if(!paused)elapsed+=Math.min(dt,idleWait+100)
    idleWait=0
    const frames=elapsed*fps/1000
    // Hold the relaxed pose between glances.
    const time=loop&&name==='idle'?Math.min(frames%34,11):frames
    const index=reduced.matches?0:Math.floor(time)%count
    const f=sequence[name]?.[index]??index
    if(f!==previous){
     const page=Math.floor(f/12)
     const src=previous<0||page!==Math.floor(previous/12)?pages[pages.length===1?0:page].src:null
     showCel(layer,sheet(breed,rank,name,f),src)
     layer.dataset.frame=index;previous=f
    }
    if(stride&&!reduced.matches){
     // Advance most of the distance on a change of supporting leg.
     // Avoid moving a planted foot across the ground during the hold.
     const step=shared?Math.floor(frames)+frames%1*.14:frames
     position=origin+dir*Math.min(step/count,cycles)*Math.min(1,available)*stride*size/width
     el.style.left=position*100+'%'
    }
    if(stride&&(field.clientWidth!==width||reduced.matches)){
     resize();done?.();return
    }
    if(!loop&&frames>=count*cycles){done?.();return}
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

