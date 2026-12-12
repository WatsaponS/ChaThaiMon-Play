// compare.html keeps 768ddd9 as a read-only baseline for this one form.
function inspectMaine(key,ready){
 const pair=document.getElementById('pair'),label=document.getElementById('label')
 pair.classList.add('inspection')
 const clip=maine.clips[key],old=paintedActor.previous(key)
 const total=clip.frames.length
 let active=true,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
 let elapsed=0,last=0,raf,current=-1
 const cards=['ต้นฉบับ · Master','ก่อนแก้ · 768ddd9','ภาพใหม่ · ตรวจเอกลักษณ์']
 pair.innerHTML=cards.map((text,n)=>'<article><h2>'+text+'</h2><div class="proofStage"><div class="proofBody"><img alt="" class="proofImage"><div class="guide"></div></div></div></article>').join('')
 const [master,prior,frame]=pair.querySelectorAll('.proofImage')
 master.src='Azure/maine/frames/0.png'
 const ghost=document.createElement('img')
 ghost.alt='';ghost.className='ghost';frame.after(ghost)
 const previous=document.createElement('div')
 previous.className='oldSheet'
 prior.replaceWith(previous)
 const panel=document.createElement('div')
 panel.id='scrubber'
 panel.innerHTML='<div class="proofButtons"><button id=backFrame aria-label="เฟรมก่อนหน้า">◀</button><button id=togglePlay></button><button id=stepFrame aria-label="เฟรมถัดไป">▶</button><output id=frameNo></output><select aria-label="ความเร็ว" id=rate><option value="1">1×</option><option value=".5">0.5×</option><option value=".25">0.25×</option><option value=".1">0.1×</option></select><select id="zoom" aria-label="ขยายภาพ"><option value="1">100%</option><option value="1.5">150%</option><option value="2">200%</option></select></div><input aria-label="เลือกเฟรม" id=seek type=range min=0 step=1 value=0 max="'+(total-1)+'"><div class=proofButtons><label><input type=checkbox id=lines> เส้นแนวเท้าและจุดอ้างอิง</label><label>ภาพซ้อน <select id=onion><option value=none>ปิด</option><option value=prev>เฟรมก่อน</option><option value=ref>ต้นฉบับ</option><option value=rest>ท่ายืนใหม่</option></select></label></div><div id=film></div><small role=status id=warnings></small>'
 pair.after(panel)
 const q=id=>panel.querySelector('#'+id)
 const film=q('film')
 const warning=q('warnings')
 const issues=new Set()
 const warn=text=>{issues.add(text);warning.textContent=Array.from(issues).join(' · ')}
 q('zoom').onchange=e=>pair.style.setProperty('--zoom',e.target.value)
 master.onerror=()=>warn('โหลดต้นฉบับไม่ได้')
 if(key==='run'||key==='walk')warn('กำลังตรวจจังหวะก้าวและการวางเท้า')
 if(key==='evolve')warn('แสดงช่วงก่อนเปลี่ยนร่าง')
 if(key==='attack')warn('ตรวจจุดกระทบที่เฟรม 10')

 const status=()=>{q('togglePlay').textContent=playing?'หยุด':'เล่น'}
 const baseline=key==='sleep'?[12,13,15,15]:key==='eat'?[12,13,14,13]:key==='guard'?[19]:key==='hit'?[21]:old.frames
 function draw(n,force=false){
  if(n===current&&!force||n<0)return
  current=n
  const src=clip.frames[n]
  frame.src=maine.src(src)
  frame.dataset.clip=key;frame.dataset.frame=n
  const which=q('onion').value
  ghost.hidden=which==='none';ghost.toggleAttribute('data-master',which==='ref')
  if(!ghost.hidden)ghost.src=which==='ref'?master.src:maine.src(which==='rest'?'anchor':clip.frames[(n+total-1)%total])
  const f=baseline[Math.floor(n/total*baseline.length)]
  previous.style.backgroundImage='url("paint/roster/'+(f<12?'':'base-')+'3-3.webp")'
  previous.style.backgroundPosition=(f%4*100/3)+'% '+Math.floor((f%12)/4)*50+'%'
  const [scale,dx]=celRegistration['3-3'][f]
  previous.style.transform='translateX('+(dx/512*100)+'%) scale('+scale+')'
  q('seek').value=n
  q('frameNo').value=(n+1)+' / '+total
  for(const [j,b] of Array.from(film.children).entries())b.setAttribute('aria-pressed',String(j===n))
 }
 function seek(n){
  playing=false;status()
  const t=(n+total)%total
  elapsed=(t+.00001)*1000/clip.fps;draw(t)
 }
 clip.frames.forEach((id,n)=>{
  const b=document.createElement('button')
  b.innerHTML='<img src="'+maine.src(id)+'" alt="">'+(n+1)
  b.onclick=()=>seek(n)
  film.append(b)
 })
 q('seek').oninput=e=>seek(Number(e.target.value))
 q('backFrame').onclick=()=>seek(current-1)
 q('stepFrame').onclick=()=>seek(current+1)
 q('togglePlay').onclick=()=>{playing=!playing;status()}
 q('lines').onchange=e=>pair.classList.toggle('guided',e.target.checked)
 q('onion').onchange=()=>draw(current,true)
 const keys=e=>{
  if(['INPUT','SELECT'].includes(e.target.tagName))return
  if(e.key===','||e.key==='.'){e.preventDefault();seek(current+(e.key==='.'?1:-1))}
 }
 document.addEventListener('keydown',keys)
 function tick(now){
  if(!active)return
  if(playing&&!document.hidden&&last)elapsed+=Math.min(100,now-last)*Number(q('rate').value)
  last=now
  draw(Math.floor(elapsed*clip.fps/1000)%total)
  raf=requestAnimationFrame(tick)
 }
 status();draw(0)
 maine.prepare(key).then(list=>{
  if(!active)return
  if(list.some(im=>!im||im.naturalWidth!==512||im.naturalHeight!==512))warn('ภาพไม่ครบหรือขนาดไม่ใช่ 512 × 512')
  if(list.every(Boolean)){
   label.textContent=total+' เฟรม · '+clip.fps+' FPS · กด , หรือ . เพื่อเลื่อนทีละเฟรม'
   raf=requestAnimationFrame(tick)
  }else label.textContent='โหลดภาพไม่ครบ'
  ready()
 })
 return ()=>{active=false;cancelAnimationFrame(raf);panel.remove();pair.style.removeProperty('--zoom');document.removeEventListener('keydown',keys);pair.classList.remove('inspection','guided')}
}
