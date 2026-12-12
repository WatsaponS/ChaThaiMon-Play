const asset=name=>'art/'+name+'.webp'
const foods=[['fish','ปลาสด',35,0,0],['meat','ไก่ย่าง',25,15,0],['cake','เค้กเบอร์รี',15,0,20]]
const wait=ms=>new Promise(done=>setTimeout(done,ms))
const $=selector=>document.querySelector(selector)
const colors=['#ff6522','#15cfff','#e56dff','#79db32','#ffbd28','#8ddaff','#9858ff','#ff4217','#d39454','#ffca15','#ff546e','#5dadff','#fd4763','#20d5ba','#945cec','#7ae561']
let busy=false
function lock(on){
 busy=on
 document.querySelectorAll('main button:not(#sound):not(#music)').forEach(b=>b.disabled=on)
}
function pose(el,name=''){
 if(leafPose(el,name))return
 const id=el.classList.contains('enemy')?fight.i:data.id
 el.querySelector('img').src=art(id,name,el.classList.contains('enemy')?fight.rank:undefined)
}
function say(el,text){el.querySelector('.bubble').textContent=text}
function prop(name,cls){
 const el=document.createElement('img')
 el.className='prop '+cls;el.src=asset(name);el.alt=''
 $('.field').append(el);return el
}
function pop(el,text,color='#fff'){
 const n=document.createElement('b')
 n.className='float';n.textContent=text;n.style.color=color
 n.style.left=el.offsetLeft+'px';$('.field').append(n)
 setTimeout(()=>n.remove(),850)
}
function pantry(){
 dialogStyle('pantry')
 modal.innerHTML='<h2>มื้อนี้กินอะไรดี?</h2><p>ความอิ่ม '+pet().food+' / 100</p>'+foods.map(([img,name,f,e,j],i)=>
 '<button class=meal onclick="care(0,'+i+')"><img src="'+asset(img)+'"><span>'+name+'<br><small>อิ่ม +'+f+(e?' · พลัง +'+e:'')+(j?' · สุข +'+j:'')+'</small></span></button>').join('')+'<button onclick="modal.close()">กลับ</button>'
 modal.showModal()
}
async function care(k,meal){
 if(busy||fight||!pet().rank||(k===2&&pet().rank<2))return
 if(!k&&meal===undefined)return pantry()
 modal.close()
 let p=pet(),l=level(p),cat=$('.pet'),field=$('.field')
 if(k===2&&(p.food<15||p.energy<20))return sound('warn'),home('ต้องอิ่ม 15 และมีพลัง 20 ก่อนนะ')
 if(k===1&&p.energy<5)return sound('warn'),home('ขอพักก่อนนะ')
 lock(true)
 let [img,name,f,e,j]=foods[meal??0]
 if(!k){
  say(cat,name+' หอมจัง!')
  const reach=useLeaf(data.id,p.rank)?.46:[0,.31,.355,.392,.414,.436][p.rank]
  field.style.setProperty('--reach',String(reach))
  sound('dish');prop('dish','dish')
  const food=prop(img,'food')
  leafPose(cat,'lower');await wait(420)
  say(cat,'ง่ำ ๆ')
  for(let i=0;i<3;i++){
   pose(cat,'dip');await wait(145);sound('bite',i);pose(cat,'bite');await wait(205)
   food.style.scale=String((2-i)/3)
   pop(food,i===2?'♥':'✦','#ffdd55')
   if(leafPose(cat,'chew'))await wait(320)
   else{pose(cat,'dip');await wait(140);pose(cat);await wait(180)}
  }
  if(leafPose(cat,'rise'))await wait(360)
 }else if(k===3){
  say(cat,'ฝันดีนะ…');music('sleep');field.classList.add('night')
  if(!leafPose(cat,'settle'))pose(cat,'dip');await wait(280);pose(cat,'sleep')
  for(let n=0;n<3;n++){sound('sleep',n);pop(cat,'z Z','#c1edff');await wait(550)}
  music('home');field.classList.remove('night');if(leafPose(cat,'wake'))await wait(460);else{pose(cat,'dip');await wait(220)}
 }else{
  const toy=prop(k===1?'ball':'bag','toy')
  say(cat,k===1?'มานี่เลย!':'ฝึกตะปบกัน!')
  for(let n=0;n<3;n++){
   pose(cat,'ready');await wait(240);sound(k===1?'bounce':'punch',n);if(!leafPose(cat,k===1?'play':'swipe'))pose(cat,'swipe')
   cat.animate([{translate:'0'},{translate:'-7px -8px'},{translate:'0'}],300)
   toy.animate(k===1?[{transform:'none'},{transform:'translate(-60%,-75%) rotate(-150deg)'},{transform:'none'}]:[{rotate:'0deg'},{rotate:'-30deg'},{rotate:'0deg'}],450)
   glints(toy,'#ffeca4',7);pop(toy,k===1?'♥':'✴','#ffde66')
   await wait(200);if(!cat.classList.contains('leaf'))pose(cat);await wait(280)
  }
 }
 let [df,de,dj,x,msg]=[[f,e,j,0,'อร่อยจัง!'],[0,-5,30,0,'จับไหมพรมได้แล้ว!'],[-15,-20,-10,25,'เก่งขึ้นแล้ว! +25 EXP'],[0,50,0,0,'สดชื่นแล้ว เมี้ยว~']][k]
 const clamp=v=>Math.min(100,Math.max(0,v))
 p.food=clamp(p.food+df);p.energy=clamp(p.energy+de);p.joy=clamp(p.joy+dj);p.xp+=x
 recordCare(p,k,meal)
 sound(level(p)>l?'level':'happy');lock(false);home(level(p)>l?'เลเวลขึ้นแล้ว! Lv. '+level(p):msg)
}
async function strike(from,to,id,dmg,special,block){
 const dir=from.classList.contains('enemy')?-1:1
 const dx=to.offsetLeft-from.offsetLeft
 const title=special?cats[id][3]:'ตะปบ'
 say(from,title+'!');$('.log').textContent=cats[id][0]+' ใช้'+title
 if(!special||!leafPose(from,'charge'))pose(from,'ready');await wait(245)
 let fx=document.createElement('div')
 fx.style.setProperty('--color',colors[id]);$('.field').append(fx)
 if(special){
  sound('special',[0,1,2,3,2,1,2,0,0,1,0,1,2,3,2,3][id]);pose(from,'roar')
  fx.className='bolt';fx.innerHTML=icon('spell'+id)
  fx.style.left=(from.offsetLeft+dir*from.offsetWidth*.29)+'px'
  const travel=dx-dir*from.offsetWidth*.54
  await fx.animate([{translate:'0',scale:.25},{translate:'0',scale:1,offset:.4},{translate:travel+'px',scale:1.2}],620).finished
  fx.remove()
 }else{
  let reach=dx-dir*from.offsetWidth*.68
  from.animate([{translate:'0'},{translate:reach+'px -16px',offset:.42},{translate:reach+'px 0',offset:.6},{translate:'0'}],540)
  sound('slash');await wait(95);leafPose(from,'play');await wait(70);pose(from,'swipe');await wait(80)
  fx.className='slashes';fx.style.left=(to.offsetLeft-dir*to.offsetWidth*.22)+'px'
  setTimeout(()=>fx.remove(),240)
 }
 glints(to,block?'#acffff':special?colors[id]:'#fff6b2')
 sound(block?'block':'hit');pop(to,'−'+dmg,block?'#8efaff':'#fff7ac')
 if(!block&&!leafPose(to,'hit'))pose(to,'dip')
 to.animate([{filter:'brightness(3)',translate:dir*14+'px'},{filter:'brightness(1)',translate:'0'}],320)
 if(dir===1)fight.foe=Math.max(0,fight.foe-dmg)
 else fight.hp=Math.max(0,fight.hp-dmg)
 const bar=document.querySelectorAll('#info .bar')[dir===1?1:0]
 const hp=dir===1?fight.foe:fight.hp,max=dir===1?fight.max:fight.cap
 bar.firstChild.style.width=100*hp/max+'%'
 bar.previousElementSibling.querySelector('small').textContent=hp+' / '+max
 await wait(410);pose(from);pose(to)
}
async function turn(k){
 if(busy||!fight)return
 let f=fight,p=pet(),atk=cats[data.id][4]+2*power(p)+level(p)-1+(p.joy>=70?4:0)
 if(k===2&&f.charge<2)return sound("warn"),arena('พลังยังไม่ครบ 2 เลือกโจมตีหรือป้องกัน')
 lock(true)
 let hit=[atk,0,atk*2][k],hurt=Math.round((cats[f.i][4]+level(p)-1)*(f.t%3?1:2)*(k===1?.15:1))
 f.charge=k===2?0:Math.min(2,f.charge+1)
 const mine=$('.pet'),other=$('.enemy')
 if(k===1){
  say(mine,'ตั้งรับ!');sound('guard');pose(mine,'guard');mine.classList.add('shield');await wait(350)
 }else await strike(mine,other,data.id,hit,k===2,false)
 if(f.foe>0)await strike(other,mine,f.i,hurt,f.t%3===0,k===1)
 if(!f.foe||!f.hp){
  const loser=f.foe?mine:other
  sound(f.foe?'lose':'win');if(!leafPose(loser,'down'))pose(loser,'sleep');leafPose(loser===mine?other:mine,'victory');say(loser,'หมดแรงแล้ว…');say(loser===mine?other:mine,'ชนะแล้ว!')
  await wait(950);lock(false);return finish(f.foe===0)
 }
 f.t++;lock(false);arena((k===2?cats[data.id][3]:k?'ตั้งรับ':'โจมตี')+' '+hit+' • ได้รับความเสียหาย '+hurt)
}
function glints(target,color,count=14){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const host=target.closest('.field')
 for(let j=0;j<count;j++){
  const spark=document.createElement('i')
  spark.className='glint'
  spark.style.left=target.offsetLeft+'px'
  spark.style.top=target.offsetTop+target.offsetHeight*.53+'px'
  spark.style.background=color
  host.append(spark)
  const a=j*2.4,dist=target.offsetWidth*(.22+.045*(j%6))
  spark.animate([{opacity:1,scale:.25},{opacity:1,scale:1,offset:.35},{translate:Math.cos(a)*dist+'px '+Math.sin(a)*dist+'px',scale:0,opacity:0}],{duration:470+j%5*50,easing:'ease-out'}).onfinish=()=>spark.remove()
 }
}
function cacheArt(...names){
 for(const name of names){
  const image=new Image()
  image.fetchPriority='low'
  image.src=asset(name)
 }
}
window.addEventListener('load',()=>cacheArt('arena','sleep','shield','magic','claw','cake','meat','dish'))
