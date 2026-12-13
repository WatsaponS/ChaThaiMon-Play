// Local soundtrack. Populate only entries for licensed files in the build.
const music=(()=>{
 const files={opening:'',home:'',interaction:'',training:'',battle:'',evolution:'music/evolution.wav',sleep:'',victory:'music/victory.wav'}
 const titles={opening:'Little Paws, Big Dreams',home:'สวนยามเช้า',interaction:'อุ้งเท้าแสนรัก',training:'เวลาเล่น',battle:'ลานจันทรา',evolution:'ก้าวสู่ร่างใหม่',sleep:'ใต้แสงดาว',victory:'ชัยชนะ'}
 const fades={opening:2500,battle:1500,sleep:3000,home:2000,interaction:300,training:500,evolution:180,victory:400}
 const defaults={master:80,bgm:35,sfx:65,vocal:70,on:true,effects:true,sing:true}
 const prefs={...defaults}
 try{
  const old=JSON.parse(localStorage.ctmMix||'{}')
  for(const k in defaults){
   const v=old[k]
   if(typeof v===typeof defaults[k]&&(typeof v==='boolean'||v>=0&&v<=100))prefs[k]=v
  }
  prefs.on=localStorage.ctmMusic!=='off'
  prefs.effects=localStorage.ctmMuted!=='1'
 }catch{}
 const toggle=document.getElementById('music')
 const pool=new Map(),failed=new Set()
 let ctx,bus,scene='home',preview='',active,started=false,paused=false,hidden=document.hidden,charged=false
 let duck=1,release,temporary,frame,opening=false
 const current=()=>preview||(opening?'opening':scene)
 const available=k=>files[k]&&!failed.has(files[k])
 const fallback=k=>['sleep','battle'].includes(k)?k:'home'
 function file(k){
  if(available(k))return files[k]
  const base=fallback(k)
  const url=available(base)?files[base]:'music/'+base+'.wav'
  return failed.has(url)?'music/home.wav':url
 }
 function unlock(){
  if(!ctx&&location.protocol!=='file:'){
   try{ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.connect(ctx.destination)}catch{}
  }
  ctx?.resume().catch(()=>{})
  started=true
 }
 function gain(t,v){
  t.level=v
  if(t.node)t.node.gain.value=v
  else t.audio.volume=v
 }
 function get(src){
  if(pool.has(src))return pool.get(src)
  const audio=new Audio()
  const t={src,audio,level:0}
  if(ctx&&bus){
   t.node=ctx.createGain()
   t.input=ctx.createMediaElementSource(audio)
   t.input.connect(t.node).connect(bus)
  }
  gain(t,0)
  audio.onended=()=>{if(t===active&&!audio.loop)back()}
  audio.onerror=()=>{
   failed.add(src)
   if(active===t){
    if(current()==='opening')back()
    else mix(200)
   }
   render()
  }
  // Warm just the next loop after the intro has buffered.
  if(src===files.opening)audio.addEventListener('canplaythrough',()=>{
   const home=file('home')
   if(active===t&&!hidden&&!navigator.connection?.saveData&&!failed.has(home)&&home!==src)get(home)
  },{once:true})
  audio.src=src
  pool.set(src,t)
  return t
 }
 function silence(t){
  gain(t,0)
  t.audio.pause()
 }
 function mix(ms=130){
  cancelAnimationFrame(frame)
  const k=current(),src=file(k)
  const enabled=started&&!hidden&&!paused&&prefs.on&&!failed.has(src)
  const next=enabled?get(src):null
  if(next){
   const a=next.audio
   a.loop=!available(k)||!['opening','victory','evolution'].includes(k)
   if(!a.loop&&next!==active&&active)a.currentTime=0
   a.playbackRate=!available(k)&&k==='training'?1.12:k==='battle'&&charged?1.06:1
   if(a.paused)a.play().catch(e=>{if(e.name==='NotAllowedError'&&active===next){started=false;render()}})
  }
  // At most one outgoing source, including interruptions during a fade.
  const previous=active===next&&!hidden?[...pool.values()].find(t=>t!==next&&t.level>0):active
  active=next
  for(const t of pool.values()){
   if(t!==active&&t!==previous&&(!t.audio.paused||t.level))silence(t)
  }
  const levels=[...new Set([previous,next])].filter(Boolean).map(t=>[t,t.level])
  const target=prefs.master*prefs.bgm/10000*(bus?1:duck)*(k==='opening'?prefs.vocal/100:k==='sleep' ? .24 : k==='battle'&&charged ? .52 : .38)
  const start=performance.now()
  function fade(){
   const x=hidden||!ms?1:Math.min(1,(performance.now()-start)/ms)
   for(const [t,from] of levels){
    gain(t,from+(Number(t===next)*target-from)*x)
    if(x===1&&t!==next)silence(t)
   }
   if(x<1)frame=requestAnimationFrame(fade)
   else for(const [url,t] of pool){
    if(pool.size<=4)break
    if(t===active||url===file('home')||url===file(scene))continue
    t.audio.onerror=t.audio.onended=null
    t.input?.disconnect();t.node?.disconnect()
    t.audio.removeAttribute('src');t.audio.load();pool.delete(url)
   }
  }
  fade()
  render()
 }
 function back(){
  const was=current()
  preview='';opening=false;paused=false
  if(was===scene&&['victory','evolution'].includes(scene))scene='home'
  mix(was==='opening'?2500:600)
 }
 function change(k,ms){
  if(!Object.hasOwn(titles,k))return
  if(scene===k&&!opening){if(k==='interaction')clearTimeout(temporary);return}
  const old=current()
  clearTimeout(temporary)
  scene=k;opening=false
  if(k!=='battle')charged=false
  if(!preview)mix(ms??(old==='opening'?2500:old==='sleep'?3000:fades[k]))
  if(k==='victory')temporary=setTimeout(()=>change('home',900),4000)
 }
 change.charge=value=>{if(charged!==value){charged=value;mix(400)}}
 change.effect=()=>prefs.master*prefs.sfx/10000
 change.cue=name=>{
  if(name==='purr'&&scene==='home'&&!preview&&!opening){
   change('interaction')
   clearTimeout(temporary)
   temporary=setTimeout(()=>change('home',450),1600)
  }
  if(!prefs.effects||!change.effect()||!['purr','bite','level','special','win','lose'].includes(name))return
  function reduce(value,ms){
   duck=value
   if(bus)bus.gain.setTargetAtTime(value,ctx.currentTime,ms/3000)
   else mix(ms)
  }
  reduce(.36,70);clearTimeout(release)
  release=setTimeout(()=>{reduce(1,450)},name==='bite'?300:950)
 }
 change.effects=value=>{prefs.effects=value;save()}
 function save(){
  try{localStorage.ctmMix=JSON.stringify(prefs);localStorage.ctmMusic=prefs.on?'on':'off';localStorage.ctmMuted=prefs.effects?'0':'1'}catch{}
  if(typeof sound!=='undefined')sound.sync?.(prefs.effects)
  if(!prefs.sing&&current()==='opening')back()
  else mix()
 }
 const panel=document.createElement('dialog')
 panel.id='score';panel.setAttribute('aria-labelledby','albumTitle')
 const controls={master:'เสียงหลัก',bgm:'เพลงประกอบ',sfx:'เอฟเฟกต์',vocal:'เพลงร้องทั้งเพลง'}
 panel.innerHTML=`
 <div class="scoreHead"><button aria-label="ปิด" id="closeScore">×</button><small>ChaThaiMon Original Soundtrack</small>
 <h2 id="albumTitle">Little Paws, Big Dreams</h2><span id="nowPlaying" role="status"></span></div>
 <div class="mixer">
 <select aria-label="เพลงที่ต้องการฟัง" id="playlist"></select>
 <progress max="1" value="0" aria-label="ตำแหน่งเพลง"></progress><output id="clock"></output>
 <div class="transport"><button id="listen" class="orange">ลองฟัง</button><button id="pauseScore"></button><button id="returnScore">ตามฉาก</button></div>
 <small id="source"></small>
 ${Object.entries(controls).map(([k,label])=>'<label>'+label+'<input type="range" min="0" max="100" data-key="'+k+'"><output></output></label>').join('')}
 <div class="transport">${Object.entries({on:'เพลง',effects:'เอฟเฟกต์',sing:'เพลงร้อง'}).map(([k,label])=>'<label><input type="checkbox" data-key="'+k+'">'+label+'</label>').join('')}</div>
 <button id="resetScore">คืนค่าเริ่มต้น</button></div>`
 document.body.append(panel)
 const q=s=>panel.querySelector(s)
 const list=q('select')
 for(const k in titles)list.add(new Option(titles[k],k))
 list.value=available('opening')?'opening':'home'
 const skip=document.createElement('button')
 skip.textContent='ข้ามเพลงเปิด ›';skip.id='skipSong';skip.hidden=true
 toggle.closest('header').after(skip)
 skip.onclick=back
 const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
 function progress(){
  const a=active?.audio||pool.get(file(current()))?.audio
  const total=Number.isFinite(a?.duration)?a.duration:0
  q('progress').value=total?a.currentTime/total:0
  q('#clock').textContent=total?time(a.currentTime)+' / '+time(total):'–:–– / –:––'
 }
 function render(){
  toggle.title='เพลงและตั้งค่าเสียง'
  toggle.setAttribute('aria-label',toggle.title)
  toggle.setAttribute('aria-haspopup','dialog')
  toggle.setAttribute('aria-pressed',String(prefs.on))
  skip.hidden=!opening||!prefs.on
  panel.querySelectorAll('input').forEach(el=>{
   const v=prefs[el.dataset.key]
   if(el.type==='range'){
    el.value=v;el.nextElementSibling.textContent=v+'%'
    el.disabled=el.dataset.key==='vocal'&&!available('opening')
   }else el.checked=v
  })
  const k=list.value
  q('#listen').disabled=k==='opening'&&(!available(k)||!prefs.sing)
  q('#source').textContent=k==='opening'&&!available(k)?'ยังไม่มีไฟล์เพลงร้อง Little Paws, Big Dreams':available(k)?'ไฟล์เพลงประจำฉาก':'ใช้เพลงเดิม · '+titles[fallback(k)]+(!available('opening')?' • รอไฟล์เพลงร้อง':'')
  q('#nowPlaying').textContent=(paused||!prefs.on?'พักเพลง · ':preview?'ลองฟัง · ':'ฉาก · ')+titles[current()]
  q('#pauseScore').textContent=paused||!prefs.on?'เล่น':'พัก'
  progress()
 }
 let timer
 toggle.onclick=()=>{
  unlock();mix();panel.showModal()
  timer=setInterval(progress,400)
 }
 panel.onclose=()=>{clearInterval(timer);if(preview)back()}
 q('#closeScore').onclick=()=>panel.close()
 q('#pauseScore').onclick=()=>{paused=prefs.on&&!paused;prefs.on=true;save()}
 q('#returnScore').onclick=back
 q('#listen').onclick=()=>{
  preview=list.value;paused=false;prefs.on=true;save()
 }
 q('#resetScore').onclick=()=>{Object.assign(prefs,defaults);paused=false;save()}
 list.onchange=render
 panel.querySelectorAll('input').forEach(el=>el.oninput=()=>{
  prefs[el.dataset.key]=el.type==='range'?Number(el.value):el.checked
  if(el.dataset.key==='on')paused=false
  save()
 })
 document.addEventListener('click',e=>{
  if(panel.contains(e.target)||toggle.contains(e.target))return
  if(!started){
   unlock()
   opening=!!(prefs.sing&&prefs.on&&available('opening')&&scene==='home')
   mix(1400)
  }else if(ctx?.state==='suspended')unlock()
 },true)
 function visibility(off){
  hidden=off
  mix(250)
 }
 document.addEventListener('visibilitychange',()=>visibility(document.hidden))
 window.addEventListener('pagehide',()=>visibility(true))
 window.addEventListener('pageshow',()=>visibility(document.hidden))
 render()
 return change
})()
