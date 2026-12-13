// Each entry is a hand-selected cel and its hold in milliseconds.
const watercolorDemo=new URLSearchParams(location.search).has('watercolor')
const leafDir='Azure/maine/frames/'
const leafClips={
 lower:[[9,95],[10,115],[1,180]],
 dip:[[1,70],[11,75]],bite:[[2,205]],chew:[[11,85],[1,55]],
 rise:[[10,105],[9,100],[0,155]],
 settle:[[10,95],[1,90],[17,95]],sleep:[[17,110],[8,1550]],wake:[[17,120],[1,100],[10,90],[9,75],[0,120]],
 ready:[[10,80],[3,80],[12,85]],swipe:[[4,165],[3,100],[10,90],[9,75],[0,80]],
 play:[[13,100],[4,95],[12,85],[3,100],[10,80],[0,80]],
 guard:[[14,145],[5,900]],charge:[[14,100],[15,145]],
 roar:[[6,190],[16,385],[14,160],[0,100]],hit:[[7,185],[10,130],[9,90],[0,60]],
 down:[[7,130],[1,140],[17,125],[8,600]],victory:[[14,110],[6,500],[14,140],[0,200]],
 clean:[[9,160],[14,180],[0,140]]
}
// 0 stand, 1 crouch, 2 bite, 3 sleep, 4 lift, 5 leap,
// 6 claw, 7 shield, 8 cast, 9 stagger. Timings follow the game sound cues.
const castClips={
 lower:[[0,80],[4,80],[1,200]],dip:[[1,145]],bite:[[2,205]],chew:[[2,55],[1,160]],
 rise:[[1,90],[4,110],[0,160]],settle:[[0,65],[1,140],[2,75]],
 sleep:[[3,1650]],wake:[[3,65],[2,80],[1,135],[4,85],[0,95]],
 ready:[[4,130],[1,110]],swipe:[[6,165],[4,110],[1,80],[0,125]],
 play:[[5,115],[6,115],[1,110],[4,75],[0,95]],
 guard:[[4,110],[7,1200]],charge:[[4,100],[7,145]],
 roar:[[8,310],[6,265],[4,160],[0,100]],hit:[[9,185],[7,100],[4,90],[0,60]],
 down:[[9,140],[1,140],[2,100],[3,630]],victory:[[4,120],[8,500],[4,120],[0,200]],
 clean:[[1,120],[4,220],[0,140]]
}
const castCache=new Map()
function useLeaf(i,r){return i===3&&r===3}
function signature(i,r){
 if(r<2||useLeaf(i,r))return 0
 return [4,0,7,0,0,4,7,4,7,0,4,0,7,8,0,4][i]
}
function castPath(i,r,cel=signature(i,r)){
 if(useLeaf(i,r))return maine.src(maineData.map[cel]||'anchor')
 return 'Azure/cast/'+i+'-'+r+'-'+cel+'.webp'
}
function preloadLeaf(i,r,ids=[0]){
 const key=i+'-'+r
 let list=castCache.get(key)
 if(!list){
  if(castCache.size>=4)castCache.delete(castCache.keys().next().value)
  castCache.set(key,list=[])
 }
 for(const id of !r||useLeaf(i,r)?[0]:ids){
  if(list[id])continue
  const img=list[id]=new Image()
  img.onerror=()=>{if(list[id]===img)delete list[id]}
  img.src=castPath(i,r,id)
 }
 return list
}
const careDuration={lower:420,dip:145,bite:205,chew:320,rise:360,settle:280,sleep:1650,wake:460}
const careClips=[['lower','dip','bite','chew','rise'],['ready','play'],['ready','swipe'],['settle','sleep','wake']]
async function prepareLeafCare(i,r,action){
 if(useLeaf(i,r))return maine.prepareCare(action)
 if(!careClips[action])return
 const ids=new Set(careClips[action].flatMap(key=>castClips[key].map(([id])=>id)))
 const list=preloadLeaf(i,r,ids)
 let timer
 try{
  await Promise.race([
   Promise.allSettled([...ids].map(id=>list[id].decode?.())),
   new Promise(resolve=>{timer=setTimeout(resolve,1800)})
  ])
 }finally{clearTimeout(timer)}
}
function leafPose(el,key='idle'){
 el.showOriginal?.()
 const image=el.querySelector('img')
 const i=Number(image.dataset.breed),r=Number(image.dataset.rank)
 if(!r)return false
 if(useLeaf(i,r))return maine.pose(el,key)
 const frames=castClips[key]||[[0,1]]
 const list=preloadLeaf(i,r,frames.map(([id])=>id)),start=performance.now()
 cancelAnimationFrame(image.pending)
 function tick(now){
  if(!image.isConnected)return
  let t=now-start,index=0
  while(index<frames.length-1&&t>=frames[index][1])t-=frames[index++][1]
  // Cel 0 is a real standing pose. Portrait signatures include defensive and casting poses.
  const id=frames[index][0],source=list[id]
  if(source&&image.src!==source.src){
   image.src=source.getAttribute('src')
  }
  if(source)image.dataset.cel=id
  if(index<frames.length-1)image.pending=requestAnimationFrame(tick)
 }
 tick(start)
 return true
}
function leafDemoSetup(){
 if(!watercolorDemo)return
 data={id:3,pets:cats.map(()=>({...freshPet(),food:90,energy:100,joy:100,xp:100}))}
}
function previewRank(rank){
 Object.assign(pet(),{rank,age:ages[Math.min(rank,4)],food:85,energy:100,joy:100,clean:100,sick:false})
 home()
}
