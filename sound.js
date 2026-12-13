// Original short cues synthesized locally. Audio starts with a user gesture.
const sound = (() => {
  const button = document.getElementById('sound')
  let ctx, master, noise, muted = false
  try { muted = localStorage.ctmMuted === '1' } catch {}
  function label(){
    button.textContent = muted ? '🔇' : '🔊'
    button.title = muted ? 'เปิดเอฟเฟกต์เสียง' : 'ปิดเอฟเฟกต์เสียง'
    button.setAttribute('aria-label', button.title)
    button.setAttribute('aria-pressed', String(!muted))
  }
  function enable(){
    if(muted) return
    try {
      if(!ctx){
        ctx = new AudioContext()
        master = ctx.createGain()
        master.gain.value = .73*music.effect()
        master.connect(ctx.destination)
        noise = ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
        const samples = noise.getChannelData(0)
        for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1
      }
      if(ctx.state==='suspended') ctx.resume().catch(()=>{})
    } catch { button.disabled=true; button.title='อุปกรณ์นี้ไม่รองรับเสียง' }
  }
  const voices = new Set()
  function tone(freq,end,length,volume=.24,type='triangle',delay=0){
    const time=ctx.currentTime+delay
    const gain=ctx.createGain()
    let source, pitch
    if(type==='noise'){
      source=ctx.createBufferSource()
      source.buffer=noise
      const filter=ctx.createBiquadFilter()
      filter.type='bandpass'
      filter.Q.value=.85
      source.connect(filter).connect(gain)
      pitch=filter.frequency
    }else{
      source=ctx.createOscillator()
      source.type=type
      pitch=source.frequency
      source.connect(gain)
    }
    pitch.setValueAtTime(freq,time)
    pitch.exponentialRampToValueAtTime(end,time+length)
    gain.gain.setValueAtTime(0,time)
    gain.gain.linearRampToValueAtTime(volume,time+.008)
    gain.gain.exponentialRampToValueAtTime(.0001,time+length)
    gain.connect(master)
    source.onended=()=>{voices.delete(source);gain.disconnect()}
    voices.add(source)
    source.start(time)
    source.stop(time+length+.01)
  }
  function notes(sequence,step=.095,len=.22,vol=.22){
    sequence.forEach((hz,i)=>tone(hz,hz,len,vol,'triangle',step*i))
  }
  function play(name,index=0){
    if(name==='purr'&&!muted)enable()
    if(muted||!master)return
    music.cue(name)
    switch(name){
      case 'click': tone(610,880,.075,.13);break
      case 'switch': tone(520,890,.14);tone(890,580,.2,.18,'triangle',.08);break
      case 'dish': notes([988,1318],.046,.2,.14);break
      case 'bite':
        tone(2400,640,.13,.5,'noise')
        tone(340+index*28,115,.12,.28,'triangle',.035)
        tone(1500,410,.09,.28,'noise',.085);break
      case 'bounce': tone(320+index*60,810,.14);tone(510,210,.15,.15,'sine',.24);break
      case 'punch': tone(155,46,.23,.6,'sine');tone(880,180,.12,.52,'noise');break
      case 'sleep': notes([523,392,330].slice(index,index+1),0,.52,.13);tone(370,180,.43,.08,'noise');break
      case 'purr':
        for(let i=0;i<14;i++){
          const pitch=96+index*14+7*Math.sin(i*.42)
          tone(pitch,pitch*.88,.082,.071,'triangle',i*.044)
          tone(pitch*2,pitch*1.8,.065,.026,'sine',i*.044)
        }
        break
      case 'happy': notes([659,988],.09);break
      case 'level': notes([523,659,784,1047,1318],.082,.35);break
      case 'battle': notes([196,294,392,587],.085);tone(150,45,.33,.4);break
      case 'slash': tone(650,5400,.19,.42,'noise');break
      case 'guard': notes([784,1175,1568],.055,.32,.15);break
      case 'block': tone(1320,1260,.32,.22,'sine');tone(2600,1100,.15,.32,'noise');break
      case 'hit': tone(200,43,.25,.55);tone(1800,190,.21,.55,'noise');break
      case 'special':
        if(index===0){tone(1800,90,.62,.7,'noise');tone(85,300,.55,.35)}
        if(index===1){notes([784,1175,1568,2349,1568],.102,.28,.16);tone(500,3200,.55,.25,'noise')}
        if(index===2){notes([440,659,880,988,1318,1760],.084,.36,.18);tone(220,880,.58,.19,'sine')}
        if(index===3)for(let j=0;j<4;j++){
          tone(3400,420,.22,.32,'noise',j*.13)
          tone(380+j*70,750+j*70,.14,.19,'triangle',j*.13)
        }
        break
      case 'win': notes([523,659,784,1047,784,1047],.12,.36);break
      case 'lose': notes([392,330,294,196],.16,.42);break
      case 'warn': notes([330,247],.08,.15,.14);break
    }
  }
  play.sync=on=>{
    muted=!on
    if(master)master.gain.setTargetAtTime(on ? .73*music.effect():0,ctx.currentTime,.015)
    label()
  }
  button.onclick=()=>{
    music.effects(muted)
    if(muted){for(const voice of voices)voice.stop()}
    else {enable();play('happy')}
    try { localStorage.ctmMuted=muted?'1':'0' } catch {}
    label()
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest('button')
    if(!target||target===button||target.id==='music'||target.disabled)return
    enable()
    play(target.closest('nav')?'switch':'click')
  },true)
  label()
  return play
})()
