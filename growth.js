const ages=[0,60,300,900,1800]
const phases=['ไข่','แรกเกิด','วัยเล่น','นักสู้','ผู้พิทักษ์','ร่างลับ']
const forms=[
 ['ไข่ถ่านดาว','ลูกไฟ','ส้มซ่า','พยัคฆ์เพลิง','ราชันปีกอัคคี','สุริยันเก้าชีวิต'],
 ['ไข่หยดฟ้า','ฟองน้อย','เหมียวละออง','เสือแก้ววารี','เจ้าสมุทรผลึก','มุกแห่งขั้วฟ้า'],
 ['ไข่แสงจันทร์','ปุยฝัน','หางดาว','มายาจันทรา','ผู้ทอราตรี','จักรพรรดินีคราส'],
 ['ไข่เมล็ดฝน','ยอดอ่อน','เหมียวเฟิร์น','สิงห์พนา','ขุนเขาเขียว','วิญญาณไทรทอง'],
 ['ไข่อรุณ','หยดแสง','มณีคู่','ปีกตะวัน','เทวาผลึก','สุริยคราม'],
 ['ไข่หิมะ','เกล็ดหนาว','หางน้ำค้าง','เขี้ยวเหมันต์','ขุนพลธารแข็ง','มหาพายุขาว'],
 ['ไข่เสียงสะท้อน','หูน้อย','ปีกพลบ','นักล่าฝัน','ภูตโสตมายา','ราชันค้างคาว'],
 ['ไข่ลาวา','ถ่านส้ม','ลายไฟ','เขี้ยวภูผา','เสือเกราะหลอม','พยัคฆ์ภูเขาไฟ'],
 ['ไข่กรวด','ก้อนหมอก','แก้มศิลา','อัศวินหิน','ป้อมหินเดินได้','เจ้าผาพันปี'],
 ['ไข่ประจุ','เปรี๊ยะ','ลายอสนี','เสือสายฟ้า','ผู้คุมพายุ','อัสนีทองคำ'],
 ['ไข่เตาถ่าน','ก้อนกลม','ขาสั้นจอมเด้ง','หมัดสะเก็ดไฟ','ดาวกลิ้งเพลิง','อุกกาบาตจิ๋ว'],
 ['ไข่ฟองคลื่น','ปุยฟ้า','โบทะเล','นักเต้นสายน้ำ','เทพธิดาเกลียวคลื่น','รุ้งใต้สมุทร'],
 ['ไข่ทำนอง','หูพับ','จังหวะน้อย','นักสั่นคลื่น','ผู้คุมทำนอง','เสียงแห่งจักรวาล'],
 ['ไข่พีระมิด','ทรายทอง','หูทะเลทราย','นักรบมรกต','องครักษ์สุสาน','ฟาโรห์นิรันดร์'],
 ['ไข่ราตรี','ควันจิ๋ว','เงาเงิน','นักย่องเงา','ผู้เฝ้าประตูมิติ','จ้าวสุญญากาศ'],
 ['ไข่สายลม','ลมอ่อน','หางเหยี่ยว','นักล่าเวหา','ครุฑวายุ','จักรพรรดิฟ้า']
]
const trials=[['ฝึกฝน',3],['ให้อาหารครบทุกชนิด',3],['พักผ่อน',3],['เล่นด้วย',3]]

function initPet(p){
 const legacy=p.food!==75||p.energy!==85||p.joy!==80||p.xp||p.w
 if(p.age===undefined)Object.assign(p,{age:legacy?900:0,rank:legacy?3:0,clean:100,sick:false,training:0,play:0,rests:0,meals:[],speed:1,wear:0})
}
data.pets.forEach(initPet)
function swapSlot(){
 const i=data.id
 data.reserve??=cats.map(()=>null)
 const other=data.reserve[i]||{food:75,energy:85,joy:80,xp:0,w:0}
 initPet(other)
 data.reserve[i]=pet()
 data.pets[i]=other
 modal.close();home()
}
function art(id,pose='',rank=data.pets[id].rank){
 const ids=useLeaf(id,rank)?{dip:1,bite:2,sleep:8,ready:3,swipe:4,guard:5,roar:6}:{dip:1,bite:2,sleep:3,ready:4,swipe:6,guard:7,roar:8}
 return castPath(id,rank,rank&&ids[pose]||signature(id,rank))
}
function trial(p,i){return [p.training,p.meals.length,p.rests,p.play][i%4]}
function eligible(p,i){return p.rank===4&&p.w>=2&&p.joy>=80&&p.clean>=70&&!p.sick&&trial(p,i)>=trials[i%4][1]}
function power(p){return Math.max(0,p.rank-2)}
function timeLabel(n){
 n=Math.max(0,Math.ceil(n))
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
function clockText(p){
 if(p.rank>=4)return p.rank===5?'✦ ปลดล็อกร่างลับแล้ว':'✦ ดูเงื่อนไขร่างลับในสมุด'
 const left=ages[p.rank+1]-p.age
 return (p.rank?'วัยถัดไป':'ฟักใน')+' '+timeLabel(left/p.speed)+' · ×'+p.speed
}
function showLife(){
 const p=pet(),i=data.id,r=p.rank
 if(!r){
  $('.field .bubble').textContent='ไข่ธาตุ'+cats[i][2]+' รอวันฟัก'
  $('.pet').classList.add('egg')
  $('.actions').innerHTML='<button class=orange onclick="warm()">'+icon('heart')+'กกไข่ <span>+15 วินาที</span></button>'
  info.innerHTML='<div class="future">'+pic(i,1)+'<div><h2>'+cats[i][0]+'</h2><small>ร่างแรกเกิด · '+forms[i][1]+'</small></div></div><small>'+cats[i][1]+' • ธาตุ'+cats[i][2]+'</small><div class=incubate>'+meter('ความคืบหน้าการฟัก',Math.floor(p.age),'#f6ab46',60)+'</div><small>กกไข่ 4 ครั้ง หรือรอ 1 นาที<br>เปิดต่อสู้เมื่อถึงวัยเล่น</small>'
 }else{
  if(r===1)$('.actions button:nth-child(3)').disabled=true
  const btn=info.querySelector('button')
  if(r===1||p.sick){btn.disabled=true;btn.textContent=p.sick?'รักษาก่อนต่อสู้':'ฝึกและสู้ได้เมื่อถึงวัยเล่น'}
  if(p.sick)say($('.pet'),'ไม่สบาย ขอไปหาหมอหน่อย')
 }
 info.insertAdjacentHTML('afterbegin','<div class=phase>'+phases[r]+' · '+forms[i][r]+'</div>')
 info.insertAdjacentHTML('beforeend','<div id=countdown>'+clockText(p)+'</div>')
 stage.insertAdjacentHTML('beforeend','<div class=tools><button onclick="growthMenu()">'+icon('timer')+'เร่งโต ×'+p.speed+'</button><button onclick="book()">'+icon('book')+'สมุดร่าง</button>'+(r?'<button id=wash onclick="wash()">'+washLabel()+'</button>':'')+'</div>')
 if(r>=4){const btn=$('.tools button');btn.textContent='✦ '+(r===5?'ร่างลับ':'คำใบ้ลับ');btn.onclick=book}
 if(r<2)$('.field').classList.add('little')
}
function washLabel(){return icon('potion')+(pet().sick?'รักษา':'สะอาด '+pet().clean+'%')}
function panel(content){
 dialogStyle('detail')
 modal.innerHTML=content+'<button onclick="modal.close()">กลับบ้าน</button>'
 if(!modal.open)modal.showModal()
}
function growthMenu(){
 const p=pet(),r=p.rank
 panel(icon('timer')+'<h2>เร่งการเติบโต</h2><p>'+forms[data.id][r]+' · '+clockText(p)+'</p>'+
 (r<4?'<small>เวลานับเฉพาะตัวที่เลือกขณะอยู่หน้าบ้าน หยุดเมื่อเปิดเมนู สู้ หรือออกจากเกม</small><div class=rates>'+[1,5,20,60].map(v=>'<button class="'+(p.speed===v?'active':'')+'" onclick="setRate('+v+')">×'+v+'</button>').join('')+'</div><button class=orange onclick="jump()">'+(r?'ข้ามไป'+phases[r+1]:'ฟักไข่ทันที')+'</button><small>ข้ามได้ครั้งละ 1 วัย ไม่เสียค่าสถานะ</small>':'<p>โตเต็มวัยแล้ว</p><button onclick="book()">ดูสมุดร่าง</button>'))
}
function setRate(v){pet().speed=v;modal.close();home()}
function jump(){modal.close();advance(ages[pet().rank+1]-pet().age)}
function warm(){
 const el=$('.pet')
 sound('happy');pop(el,'+15','#ffdc60')
 el.animate([{rotate:'0deg'},{rotate:'-6deg'},{rotate:'5deg'},{rotate:'0deg'}],340)
 advance(15)
}
function book(){
 const p=pet(),i=data.id
 panel('<h2>สมุดร่าง • '+cats[i][0]+'</h2><div class=album>'+forms[i].map((name,r)=>
 '<div><img class="'+(p.rank<r?'hiddenForm':'')+'" src="'+art(i,'',r)+'"><small>'+phases[r]+'</small><br>'+(p.rank<r?'???':name)+'</div>').join('')+'</div>'+
 (p.rank===5?'<p>✦ พบ '+forms[i][5]+' แล้ว</p>':'<p>กุญแจร่างลับ</p><small>ถึงวัยผู้พิทักษ์ • สุขภาพดี<br>ชนะ '+Math.min(2,p.w)+'/2 · ความสุข '+p.joy+'/80 · สะอาด '+p.clean+'/70<br>'+trials[i%4][0]+' '+Math.min(trial(p,i),3)+'/3</small>')+
 '<p><small>พลังจากร่าง • โจมตี +'+2*power(p)+' · HP +'+6*power(p)+'</small></p>'+
 '<button onclick="swapSlot()">'+(data.reserve?.[i]?'สลับไป '+forms[i][data.reserve[i].rank]:'เลี้ยงไข่ใบที่สอง')+'</button><small>เก็บตัวปัจจุบันไว้ สลับกลับได้ในสมุดร่าง</small>')
}
async function evolve(rank){
 const p=pet(),i=data.id
 p.rank=rank
 if(rank>=4)p.speed=1
 save();lock(true)
 const el=$('.pet')
 say(el,rank===1?'ไข่กำลังฟัก!':rank===5?'✦ ร่างลับ!':'กำลังเปลี่ยนร่าง!')
 music('evolution')
 sound('level')
 if(rank>1&&paintedActor.matches(el))await paintedActor.once(el,'evolve')
 else await el.querySelector('img').animate([{filter:'brightness(1)'},{filter:'brightness(6) drop-shadow(0 0 16px gold)',translate:'0 -18px'}],550).finished
 music('home',900)
 sound('happy')
 lock(false);home('✦ '+forms[i][rank]+'!')
 glints($('.pet'),'#fff6aa',28);pop($('.pet'),'✦','#fff495')
}
function advance(seconds){
 const p=pet()
 if(p.rank<4){
  p.age=Math.min(ages[p.rank+1],p.age+seconds)
  if(p.age>=ages[p.rank+1])return evolve(p.rank+1)
 }
 if(eligible(p,data.id))return evolve(5)
 $('#countdown').textContent=clockText(p)
 if(!p.rank)$('.incubate').innerHTML=meter('ความคืบหน้าการฟัก',Math.floor(p.age),'#f6ab46',60)
 save()
}
function wash(){
 const p=pet()
 const sick=p.sick
 p.clean=100;p.sick=false
 if(sick){p.energy=Math.max(p.energy,35);p.food=Math.max(p.food,30)}
 sound('happy');home(sick?'หายดีแล้ว!':'สะอาดจัง!')
 glints($('.pet'),'#bcffff');leafPose($('.pet'),'clean');pop($('.pet'),sick?'♥':'🫧','#67eaff')
}
function recordCare(p,k,meal){
 if(!k&&!p.meals.includes(meal))p.meals.push(meal)
 if(k===1)p.play++
 if(k===2)p.training++
 if(k===3)p.rests++
 p.clean=Math.max(0,p.clean-[8,10,15,0][k])
 if(!p.clean)p.sick=true
}
setInterval(()=>{
 if(watercolorDemo||document.hidden||document.querySelector('dialog[open]')||busy||fight)return
 const p=pet()
 if(p.rank&&++p.wear>=60){
  p.wear=0
  p.food=Math.max(0,p.food-3);p.joy=Math.max(0,p.joy-2);p.clean=Math.max(0,p.clean-3)
  if(!p.clean||!p.food)p.sick=true
  home(p.sick?'ไม่สบายแล้ว…':'แวะมาเล่นด้วยกันนะ')
 }
 advance(p.speed)
},1000)
