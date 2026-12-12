// A cel is always shown intact. Travel is measured in character widths per cycle.
const paintedActor=(()=>{
 const clips={idle:[12,0],walk:[12,.47],run:[18,1.05],pet:[12,0],happy:[16,0],attack:[20,0],special:[24,0],evolve:[18,0]}
 const order={
  attack:[0,1,2,3,4,5,6,7,8,9,10,11,16,17,18,19,20,21,22,23],
  special:Array.from({length:24},(_,i)=>i),
  evolve:[0,1,2,3,4,5,6,7,12,13,8,9,10,11,14,15,16,17,18,19,20,21,22,23]
 }
 const sheets=new Map()
 function load(name){
  if(!sheets.has(name)){
   const img=new Image()
   img.src='paint/'+name+'.webp'
   const ready=img.decode().then(()=>{
    if(img.naturalWidth!==2048||img.naturalHeight!==1536)throw Error(name)
    return img
   }).catch(()=>{sheets.delete(name);return null})
   if(sheets.size>=3)sheets.delete(sheets.keys().next().value)
   sheets.set(name,ready)
  }
  return sheets.get(name)
 }
 const assets=name=>Promise.all((order[name]?[name+'A',name+'B']:[name]).map(load))
 function actor(el,img){
  const field=el.parentNode,layer=document.createElement('span')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  layer.setAttribute('aria-hidden','true')
  layer.style.cssText='display:none;position:absolute;bottom:0;left:50%;translate:-50% 0;pointer-events:none;background-size:400% 300%;background-repeat:no-repeat;filter:drop-shadow(0 3px 2px #34240c22)'
  el.append(layer)
  const inBattle=field.classList.contains('fight')
  let token=0,raf,position=parseFloat(el.style.left)/100||.5,dir=inBattle&&!el.classList.contains('enemy')?1:-1,next='walk',active='',dead=false
  const resize=()=>{
   const size=Math.min(img.clientWidth,img.clientHeight)
   layer.style.width=layer.style.height=size+'px'
   const gap=Math.min(.5,(size*.5+8)/field.clientWidth)
   if(inBattle)return size
   position=Math.max(gap,Math.min(1-gap,position))
   el.style.left=position*100+'%'
   return size
  }
  const observer=new ResizeObserver(()=>{if(el.isConnected)resize();else destroy()})
  observer.observe(img)
  function hide(){
   ++token;cancelAnimationFrame(raf);active=''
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
   cancelAnimationFrame(raf)
   active=name
   const pages=await assets(name)
   if(request!==token)return
   if(!el.isConnected){done?.();return}
   if(pages.some(p=>!p)){hide();done?.();return}
   const [fps,stride]=clips[name],size=resize(),width=field.clientWidth
   const gap=Math.min(.5,(Math.max(size*.5,el.querySelector('.bubble')?94:0)+10)/width)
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
   const count=order[name]?.length||12
   layer.style.scale=dir===1?'-1 1':'1'
   img.style.opacity='0';img.style.scale=dir===1?'-1 1':''
   layer.dataset.clip=name
   let previous=-1,elapsed=0,last=performance.now()
   function tick(now){
    if(request!==token)return
    if(!el.isConnected){destroy();done?.();return}
    const dt=Math.max(0,now-last);last=Math.max(now,last)
    if(!document.hidden&&!document.querySelector('dialog[open]'))elapsed+=Math.min(dt,100)
    const frames=elapsed*fps/1000
    // Hold the relaxed pose between glances.
    const time=loop&&name==='idle'?Math.min(frames%34,11):frames
    const index=reduced.matches?0:Math.floor(time)%count
    const f=order[name]?.[index]??index
    if(f!==previous){
     const page=Math.floor(f/12)
     if(previous<0||page!==Math.floor(previous/12))layer.style.backgroundImage='url("'+pages[page].src+'")'
     layer.style.backgroundPosition=(f%4*100/3)+'% '+(Math.floor((f%12)/4)*50)+'%'
     layer.dataset.frame=index;previous=f
    }
    if(stride&&!reduced.matches){
     position=origin+dir*Math.min(frames/12,cycles)*Math.min(1,available)*stride*size/width
     el.style.left=position*100+'%'
    }
    if(stride&&(field.clientWidth!==width||reduced.matches)){
     resize();done?.();return
    }
    if(!loop&&frames>=count*cycles){done?.();return}
    if(!reduced.matches)raf=requestAnimationFrame(tick)
    else if(!loop)done?.()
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
 actor.matches=el=>el?.querySelector('img')?.matches('[data-breed="0"][data-rank="3"]')
 actor.load=assets
 actor.once=async(el,state)=>{
  const a=actor(el,el.querySelector('img'))
  try{await new Promise(done=>a.play(state,done))}finally{a.destroy()}
 }
 return actor
})()
