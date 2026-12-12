const music = (() => {
  const toggle=document.getElementById('music')
  const tracks={}
  for(const [key,volume] of Object.entries({home:.105,battle:.105,sleep:.085})){
    const audio=new Audio('music/'+key+'.wav')
    audio.loop=true
    audio.volume=0
    tracks[key]={audio,volume}
  }
  let scene='home', started=false, muted=false, frame
  try {muted=localStorage.ctmMusic==='off'} catch {}
  function update(){
    toggle.setAttribute('aria-pressed',String(!muted))
    toggle.title=muted?'เปิดเพลงประกอบ':'ปิดเพลงประกอบ'
    toggle.setAttribute('aria-label',toggle.title)
    cancelAnimationFrame(frame)
    const active=started&&!muted&&!document.hidden
    const now=performance.now()
    const fades=Object.entries(tracks).map(([key,{audio,volume}])=>{
      const target=active&&key===scene?volume:0
      if(target&&audio.paused)audio.play().catch(()=>{})
      return {audio,target,from:audio.volume}
    })
    function fade(){
      const progress=active?Math.min(1,(performance.now()-now)/400):1
      for(const {audio,target,from} of fades){
        audio.volume=from*(1-progress)+target*progress
        if(!target&&progress===1)audio.pause()
      }
      if(progress<1)frame=requestAnimationFrame(fade)
    }
    fade()
  }
  toggle.onclick=()=>{
    started=true
    muted=!muted
    try {localStorage.ctmMusic=muted?'off':'on'} catch {}
    update()
  }
  document.addEventListener('click',event=>{
    if(toggle.contains(event.target))return
    if(!started||tracks[scene].audio.paused){started=true;update()}
  },true)
  document.addEventListener('visibilitychange',update)
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);for(const {audio} of Object.values(tracks))audio.pause()})
  window.addEventListener('pageshow',update)
  update()
  return key=>{
    if(scene===key)return
    scene=key
    if(key!=='home')tracks[key].audio.currentTime=0
    update()
  }
})()
