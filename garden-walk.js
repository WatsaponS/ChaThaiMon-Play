// Paw divisions in the 256px standing paintings, by breed and age.
// Each triple separates the front paws, belly and hind paws. Optional fourth
// boundary leaves trailing cloth attached to the body.
const pawCuts=[
 [[99,133,167],[92,129,170],[82,122,174],[59,102,160],[57,92,147]],
 [[94,127,161],[82,119,158,204],[71,109,157,200],[61,98,149,194],[57,91,136,176]],
 [[91,116,146],[83,113,151],[66,98,140],[59,95,141],[53,89,130,164]],
 [[88,111,145],[74,106,142],[94,158,158],[58,94,140,181],[55,91,141,190]],
 [[78,105,146],[73,104,146],[54,82,133],[57,87,137,204],[47,78,126,174]],
 [[86,112,141],[75,109,151],[63,103,148],[57,97,153,209],[49,92,145,193]],
 [[100,127,163],[87,120,165],[80,121,175],[69,116,175],[58,97,147,189]],
 [[97,127,162],[85,122,166],[68,111,176],[57,107,180],[48,100,168]],
 [[89,122,158],[83,127,173],[74,129,186],[61,121,180],[60,117,177]],
 [[90,119,159],[75,113,158],[59,98,154],[55,101,161],[53,92,146,196]],
 [[98,126,160],[84,121,158],[62,112,160],[62,108,158],[68,115,157]],
 [[88,122,161],[73,110,154],[58,97,144],[52,95,152,206],[59,98,148,185]],
 [[99,127,156],[83,122,161],[75,121,171],[68,109,157],[58,96,150,199]],
 [[103,135,171],[93,131,175],[71,118,178],[47,101,171],[41,97,167,213]],
 [[96,129,169],[82,118,167],[66,105,161],[58,103,166],[50,94,153,204]],
 [[93,120,153],[83,110,151],[56,92,146],[48,88,151,205],[50,91,143,193]]
]

function gardenWalk(el,img){
 const breed=+img.dataset.breed,rank=+img.dataset.rank
 const field=el.parentNode,biped=useLeaf(breed,rank)
 const cuts=pawCuts[breed][rank-1]
 const base=preloadLeaf(breed,rank)[0]
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 canvas.style.cssText='position:absolute;pointer-events:none;bottom:0;left:50%;translate:-50% 0;filter:drop-shadow(0 3px 2px #34240c22)'
 canvas.setAttribute('aria-hidden','true')
 const ctx=canvas.getContext('2d')
 const hip=biped?183:breed===10?216:[0,210,205,198,197,199][rank]
 const stride=biped?65:breed===10?34:[0,40,46,51,53,54][rank]
 const legs=biped?[0,94,158]:[0,...cuts.slice(0,3),cuts[3]||256]
 let frame,dir=-1,position=.5
 function paint(t,weight){
  const bob=weight*1.7*(1-Math.cos(4*Math.PI*t))
  ctx.clearRect(0,0,256,256)
  ctx.drawImage(base,0,0,base.width,base.height,0,-bob,256,256)
  ctx.clearRect(0,hip,legs.at(-1),256-hip)
  // Each foot stays planted for half a cycle. The knee flexes while
  // the paw swings forward, then straightens before the next contact.
  for(const i of biped?[0,1]:[0,2,3,1]){
   const phase=(t+[0,.5,.66,.16][i])%1
   const swing=Math.max(0,phase*2-1)
   const lift=Math.sin(Math.PI*swing)
   const dx=weight*stride*(phase-.25-swing*swing*(3-2*swing))
   const dy=-weight*lift*(245-hip)*.26
   const knee=hip+Math.round((245-hip)*.49),end=233
   const x=legs[i],w=legs[i+1]-x
   function segment(y,bottom,x1,y1,x2,y2){
    const scale=base.width/256
    ctx.save()
    ctx.setTransform(1,0,(x2-x1)/(bottom-y),(y2-y1)/(bottom-y),x+x1,y1)
    ctx.drawImage(base,x*scale,y*scale,w*scale,(bottom-y)*scale,0,0,w,bottom-y+.55)
    ctx.restore()
   }
   const flex=dx*.46+weight*lift*(i<2&&!biped?4:-4)
   const joint=knee+dy*.4-bob*.5
   segment(hip, knee,0,hip,flex,joint)
   segment(knee,end,flex,joint,dx,end+dy)
   segment(end,256,dx,end+dy,dx,256+dy)
  }
 }
 function stop(center=false){
  cancelAnimationFrame(frame)
  canvas.remove()
  img.style.opacity=''
  if(center){
   leafPose(el,'idle')
   position=.5;dir=-1;el.style.left='50%'
  }
  img.style.scale=dir===1?'-1 1':''
 }
 function start(done){
  if(!base.naturalWidth)return done()
  const width=field.clientWidth,size=Math.min(img.clientWidth,img.clientHeight)
  const bound=Math.min(.5,Math.max(size*.52,el.querySelector('.bubble')?94:0)/width+.022)
  const distance=Math.min(.5-bound,.19+Math.random()*.105)
  if(distance<.04)return done()
  dir=position>.5?-1:position<.5?1:-1
  const target=.5+dir*distance,origin=position
  const cycles=Math.abs(target-origin)*width*256/(stride*size)
  const duration=cycles*(biped?850:rank===1?610:730)
  cancelAnimationFrame(img.pending)
  canvas.style.width=canvas.style.height=size+'px'
  canvas.style.scale=dir===1?'-1 1':''
  img.src=base.src;img.dataset.cel='0'
  img.style.opacity='0';el.append(canvas)
  const begin=performance.now()
  function tick(now){
   if(!el.isConnected)return
   if(document.hidden||document.querySelector('dialog[open]')||width!==field.clientWidth||matchMedia('(prefers-reduced-motion: reduce)').matches){
    stop(width!==field.clientWidth);done();return
   }
   const u=Math.min(1,Math.max(0,(now-begin)/duration))
   const progress=u-Math.sin(u*2*Math.PI)*.065
   position=origin+(target-origin)*progress
   el.style.left=position*100+'%'
   const weight=Math.min(1,u*7,(1-u)*7)
   paint(progress*cycles,weight)
   if(u<1)frame=requestAnimationFrame(tick)
   else{stop();done()}
  }
  tick(begin)
 }
 return {start,stop}
}
