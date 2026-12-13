// Identity-locked whole cels. Every pose, including the first frame on page
// load, comes from the same manifest. No roster scales or canvas deformation.
const maine=(()=>{
 const {clips}=maineData
 const cache=new Map()
 const owners=new WeakMap()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const src=id=>'paint/maine/'+id+'.webp'
 const main=(i,r)=>+i===3&&+r===3
 const nameOf=name=>clips[name]?name:'idle'
 function load(id){
  if(!cache.has(id)){
   const im=new Image()
   im.src=src(id)
   if(cache.size>=32)cache.delete(cache.keys().next().value)
   cache.set(id,im.decode().then(()=>im).catch(()=>{cache.delete(id);return null}))
  }
  return cache.get(id)
 }
 function prepare(key){
  return Promise.all([...new Set(clips[nameOf(key)].frames)].map(load))
 }
 async function prepareCare(action){
  const moves=[['eat'],['ready','play'],['ready','swipe'],['settle','sleep','wake']][action]
  if(!moves)return
  // Let the entire timed action use already decoded images. A stalled
  // connection must never lock the care controls indefinitely.
  let timeout
  try{
   await Promise.race([
    Promise.all(moves.map(prepare)),
    new Promise(resolve=>{timeout=setTimeout(resolve,1800)})
   ])
  }finally{clearTimeout(timeout)}
 }
 function cancel(img){
  const owner=owners.get(img)
  if(owner){cancelAnimationFrame(owner.raf);clearTimeout(owner.timer);owners.delete(img)}
 }
 function put(img,id,index,key){
  if(img.dataset.drawing!==id||img.getAttribute('src')!==src(id)){
   img.src=src(id);img.dataset.drawing=id
  }
  img.dataset.frame=index;img.dataset.clip=key
 }
 function perform(img,key,options={}){
  cancel(img)
  const clip=options.clip||clips[nameOf(key)]
  const job={}
  owners.set(img,job)
  img.style.animation='none'
  img.style.opacity=''
  const live=()=>owners.get(img)===job&&img.isConnected
  const finish=()=>{
   if(owners.get(img)!==job)return
   owners.delete(img)
   options.done?.()
  }
  const begin=()=>{
   if(!live())return finish()
   options.onReady?.()
   let last=performance.now(),clock=0,frame=-1
   const length=clip.frames.length
   function tick(now){
    if(!live())return finish()
    if(!document.hidden&&(!options.garden||!document.querySelector('dialog[open]')))clock+=Math.max(0,Math.min(now-last,100))
    last=Math.max(now,last)
    const time=clock*clip.fps/1000
    const loop=options.loop
    if(!loop&&time>=length){
     put(img,clip.frames.at(-1),length-1,key)
     options.advance?.(length)
     finish();return
    }
    const t=loop&&key==='idle'?time%36:time
    const f=reduced.matches?(loop?0:length-1):t>=length?0:Math.floor(t)
    if(f!==frame){
     put(img,clip.frames[f],f,key)
     frame=f
    }
    options.advance?.(time)
    if(reduced.matches){if(!loop)finish();return}
    // No redraws are needed during the neutral hold.
    if(loop&&key==='idle'&&t>=length&&!document.hidden){
     job.timer=setTimeout(()=>{
      if(!live())return finish()
      clock=0
      last=performance.now()
      job.raf=requestAnimationFrame(tick)
     },(36-t)*1000/clip.fps)
    }else job.raf=requestAnimationFrame(tick)
   }
   tick(last)
  }
  const ready=options.clip?Promise.all([...new Set(clip.frames)].map(load)):prepare(key)
  ready.then(list=>list.every(Boolean)?begin():finish())
 }
 // Travel is sampled with the cel. A planted paw should not glide for
 // 80 ms while the same drawing stays on screen. Share large contact
 // changes with adjacent drawings to avoid a single long step.
 function footfalls(frames){
  // Relative forward travel per take, estimated from supporting paw pads.
  // Run launch, suspension and braking are not planted contacts.
  const travel={stride:23,walk1:30,walk2:45,walk3:31,walk4:34,walk5:35,
   walk6:23,walk7:29,walk8:46,walk9:29,walk10:29,walk11:33,
   passing:24,run0:57,run1:52,run2:44,run3:60,support:63,run4:47,run5:55,
   run6:60,run7:52,run8:65,run9:55,run10:46,run11:57}
  const weights=frames.map(id=>travel[id])
  let sum=0
  const points=[0,...weights.map(w=>sum+=w)]
  return t=>{
   const n=Math.min(frames.length-1,Math.floor(t))
   const floating=['run0','run6'].includes(frames[n])
   const progress=floating?t-n:Math.min(1,(t-n)*.12)
   return (points[n]+progress*weights[n])/sum
  }
 }
 function actor(el,img){
  const field=el.parentNode
  const inBattle=field.classList.contains('fight')
  let next='walk',dead=false,pos=.5
  const margin=()=>Math.min(.5,(Math.max(img.clientWidth*.59,el.querySelector('.bubble')?94:0)+9)/Math.max(1,field.clientWidth))
  function place(p){
   const bound=margin()
   pos=Math.max(bound,Math.min(1-bound,p))
   el.style.left=pos*100+'%'
  }
  const resize=!inBattle&&new ResizeObserver(()=>{
   if(el.isConnected)place(pos)
   else resize.disconnect()
  })
  if(resize)resize.observe(field)
  function rest(){if(!dead&&el.isConnected)perform(img,'idle',{loop:true,garden:!inBattle})}
  function play(name,done){
   if(dead)return
   if(name!=='walk'&&name!=='run'){perform(img,name,{done});return}
   const width=field.clientWidth,unit=Math.min(img.clientWidth,img.clientHeight)
   const clip=clips[name]
   const gap=margin()
   const dir=pos>.5?-1:pos<.5?1:-1
   const room=Math.abs((dir>0?1-gap:gap)-pos)*width
   const stride=unit*clip.stride
   if(!stride||reduced.matches||room<unit*.09){done?.();return}
   // Finish on a footfall. A narrow garden can fit a single step rather
   // than playing a long sequence in place. Each run starts and ends upright.
   const steps=Math.max(1,Math.round(2*room/stride))
   const distance=Math.min(stride*steps/2,room)
   const start=pos
   const frames=[]
   const phase=2
   const count=Math.round(steps*clip.frames.length/2)
   for(let i=0;i<count;i++)frames.push(clip.frames[(i+phase)%clip.frames.length])
   if(name==='run'){frames.unshift('passing');frames.push('passing')}
   const distanceAt=footfalls(frames)
   perform(img,name,{clip:{...clip,frames},done,garden:true,
    onReady:()=>{img.style.scale=dir>0?'-1 1':''},
    advance:t=>place(start+dir*(t>=frames.length?1:distanceAt(t))*distance/width)
   })
  }
  function stop(center){
   cancel(img)
   if(center){
    if(resize)resize.disconnect()
    dead=true
    if(!inBattle){el.style.left='50%';img.style.scale='';pos=.5}
    put(img,'anchor',0,'idle')
   }
  }
  return {start(done){
   const key=next
   next=key==='walk'?'run':'walk'
   play(key,()=>{rest();done?.()})
  },stop,rest,play,pet(){
    if(!['pet','happy'].includes(img.dataset.clip))play('pet',rest)
  },hide:()=>cancel(img),destroy:()=>stop(true)}
 }
 function pose(el,name){
  const img=el.querySelector('img')
  perform(img,name||'idle')
  return true
 }
 return {src,main,actor,prepare,prepareCare,pose,put,clips,cancel}
})()
