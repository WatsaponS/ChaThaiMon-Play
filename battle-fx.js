/* Coordinates are in CSS pixels, measured before either fighter moves. */
const battleFX=(()=>{
 const pigments=['ff5919','109ad4','aa69ec','489d44','f6aa38','49bbef','8346d8','d53519','956445','ffaa08','f55168','257bda','db4776','cf8a39','54289f','29ad87']
 const tau=Math.PI*2, sin=Math.sin, cos=Math.cos
 const clamp=n=>Math.min(1,Math.max(0,n))
 const random=n=>Math.abs(sin(n*53.77+17)*3178)%1
 return async function(from,to,id,magic,block,pose,contact){
  const field=from.parentNode,dir=Math.sign(to.offsetLeft-from.offsetLeft)
  const w=field.clientWidth,h=field.clientHeight,u=Math.min(h,w*.54)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const x0=from.offsetLeft+dir*from.offsetWidth*.18
  const x1=to.offsetLeft-dir*to.offsetWidth*(block?.32:.16)
  const y=h*.91-Math.min(to.offsetHeight*.41,h*.33)
  const ink='#'+pigments[id],rim=block?'#56defa':magic?ink:'#ffad49'
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  const ratio=Math.min(2,devicePixelRatio)
  canvas.width=w*ratio;canvas.height=h*ratio
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3'
  canvas.setAttribute('aria-hidden','true');field.append(canvas);c.scale(ratio,ratio)
  let actor
  const move=magic?'special':'attack'
  if(!reduced&&paintedActor.matches(from)&&(await paintedActor.prepare(from,move)).every(Boolean)){
   actor=paintedActor(from,from.querySelector('img'))
  }
  const hit=magic?830:actor?555:452,end=hit+(magic?570:actor?485:440)
  const glyph=new Image();glyph.src='art/spell'+id+'.webp'
  function halo(x,y,r,color,alpha){
   if(r<=0)return
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'#fffcea');g.addColorStop(.35,color+'c0');g.addColorStop(1,color+'00')
   c.globalAlpha=clamp(alpha);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  function line(pts,size,color,alpha){
   c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
   c.globalAlpha=clamp(alpha);c.lineWidth=size;c.strokeStyle=color;c.lineCap='round';c.stroke()
  }
  function fleck(x,y,r,angle,color,a){
   c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=clamp(a)
   c.fillStyle=color;c.beginPath()
   c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.94,r,0);c.quadraticCurveTo(0,r*.57,-r,0);c.fill()
   c.restore()
  }
  function orbit(x,y,r,a,t,color){
   for(let j=0;j<3;j++){
    const path=[]
    for(let k=0;k<=32;k++){
     const b=t+j*tau/3+k*.056
     path.push([x+r*cos(b),y+r*sin(b)])
    }
    line(path,u*.015,color,a*.42);line(path,u*.004,'#fffbea',a)
   }
  }
  function signature(x,z,r,ms,f){
   if(r<1)return
   const angle=ms*.006
   c.save();c.translate(x,z);c.scale(dir,1)
   const pearl='#fffee0'
   if(id===3||id===15){
    for(let i=0;i<12;i++){
     const b=angle+i*2.4,d=r*(.5+random(i)*1.16)
     const X=cos(b)*d,Y=sin(b)*d*.77
     fleck(X,Y,r*.48,b+1.4,i%2?'#418649':'#a2cf3d',.96)
     line([[X,Y],[X+cos(b+1.4)*r*.4,Y+sin(b+1.4)*r*.4]],1.3,pearl,.9)
    }
   }else if(id===0||id===7||id===10){
    for(let i=0;i<9;i++){
     const v=(i-4)*.16
     const tail=-r*(1.1+random(i)*1.5)*(.4+f)
     const path=[]
     for(let j=0;j<=20;j++){
      const t=j/20
      path.push([tail*t,r*(v+.27*t*sin(t*6+i+angle*2)-.45*t*t)])
     }
     line(path,r*.47,ink,.44);line(path,r*.17,'#ffdf79',.79)
    }
   }else if(id===9){
    for(let k=-1;k<=1;k++){
     const points=[[0,0]]
     for(let j=1;j<=9;j++)points.push([-r*j*.4,r*(j*k*.126+random(j+k+Math.floor(ms/72))-.5)])
     line(points,r*.24,ink,.86);line(points,r*.082,pearl,1)
    }
   }else if(id===5||id===8||id===13){
    for(let i=0;i<8;i++){
     const b=i*tau/8+angle*.57
     c.rotate(b);c.beginPath();c.moveTo(r*.3,0);c.lineTo(r*.92,-r*.21)
     c.lineTo(r*(id===5?1.65:1.18),0);c.lineTo(r*.83,r*.19);c.closePath()
     c.fillStyle=ink;c.globalAlpha=.87;c.fill()
     line([[r*.3,0],[r*1.16,0]],r*.067,pearl,.95);c.rotate(-b)
    }
   }else if(id===1||id===11||id===12||id===6){
    for(let k=0;k<4;k++){
     c.save();c.translate(-k*r*.51,0);c.scale(.5,1)
     orbit(0,0,r*(.62+k*.24),1-k*.13,angle+k,ink);c.restore()
    }
   }else{
    orbit(0,0,r*1.28,.93,-angle,ink)
    for(let k=0;k<6;k++){
     c.rotate(tau/6);fleck(r,0,r*.66,0,pearl,.85)
    }
   }
   halo(0,0,r*1.14,ink,1)
   if(glyph.naturalWidth){
    c.globalAlpha=1-f*.83
    c.drawImage(glyph,-r*.83,-r*.83,r*1.66,r*1.66)
   }
   c.restore()
  }
  function cast(ms){
   const f=clamp((ms-380)/450),p=f*f*(2-f),a=clamp(ms/260)
   const wave=[.09,.19,.26,.17,.24,.08,.13,.04,-.085,.025,.29,.14,.08,.18,.22,.21][id]
   function point(q,j=0){
    const bend=sin(q*Math.PI)
    const swirl=sin(q*9-ms*.007+j*2.09)*.044
    return [x0+(x1-x0)*q,y+u*bend*(swirl*(j===0?0:1)-wave)]
   }
   const [x,z]=point(p)
   halo(x0,y,u*.25,ink,a*(1-f))
   orbit(x0,y,u*.139*a,a*(1-f),ms*.004,ink)
   for(let j=0;j<3;j++){
    const path=[]
    for(let k=0;k<=36;k++){
     const q=clamp(p-(36-k)*.018)
     const pt=point(q,j)
     if(id===9&&k!==36)pt[1]+=u*(random(k)-.5)*.077*sin(q*Math.PI)
     path.push(pt)
    }
    if(f>0){
     line(path,u*.053,ink,.17)
     line(path,u*.021,ink,.59)
     line(path,u*.006,'#fffce3',.91)
    }
   }
   for(let k=0;k<35;k++){
    const s=(random(k)+ms*.0015)%1,b=k*2.4+ms*.003
    const [tx,ty]=point(clamp(p-s*.63))
    const spread=(1-f)*.16*s+f*.09*s
    fleck(tx+cos(b)*u*spread,ty+sin(b)*u*spread,u*(.007+random(k+23)*.017),b,k%3?ink:'#fff8ac',a*(1-s))
   }
   halo(x,z,u*.19*a,ink,1)
   const r=u*(.097+.006*sin(ms*.018))*a
   signature(x,z,r,ms,f)
  }
  function slash(t){
   for(let j=-1;j<=1;j++){
    const points=[]
    for(let i=0;i<=25;i++){
     const f=clamp(t-(25-i)*.037-j*.06)
     points.push([x1+dir*u*(.31*f-.19+j*.042+.058*sin(f*Math.PI)),y+u*(.38*f-.2-j*.022)])
    }
    line(points,u*.037,rim,.38);line(points,u*.014,'#fffce1',.96)
   }
  }
  function impact(t){
   const a=(1-t)**2,r=magic?.33:.22
   halo(x1,y,u*r*(.6+t),rim,a)
   orbit(x1,y,u*r*(1-a),a,t*2,rim)
   if(reduced)return
   for(let k=0;k<(magic?46:21);k++){
    const b=block?Math.PI*(.6+random(k)*.8):k*2.4
    const d=u*r*(.38+random(k+7))*(1-a)
    const x=x1+dir*cos(b)*d,z=y+sin(b)*d+u*.17*t*t
    const size=u*(.012+.035*random(k+5))*(1-t)
    fleck(x,z,size,b+t*(id===3?5:.6),k%3?rim:'#fff8cc',1-t)
    fleck(x,z,size*.52,b+t*.6,'#fffbe5',a)
   }
  }
  let released=false,landed=false
  if(actor)actor.play(move)
  else pose(from,magic?'charge':'ready')
  const start=performance.now()
  try{
   await new Promise((done,reject)=>{
    function frame(now){
     try{
      const ms=now-start
      c.clearRect(0,0,w,h)
      if(!released&&ms>=(magic?360:actor?300:190)){
       released=true
       if(!actor)pose(from,magic?'roar':'swipe')
       sound(magic?'special':'slash',[0,1,2,3,2,1,2,0,0,1,0,1,2,3,2,3][id])
       if(!magic&&!reduced){
        const dx=(x1-x0)*.79
        from.animate([{translate:'0'},{translate:dx+'px '+(-u*.056)+'px',offset:.39},{translate:dx+'px 0',offset:.55},{translate:'0'}],{duration:570,easing:'ease-in-out'})
       }
      }
      if(!landed&&ms>=hit){
       landed=true;contact();sound(block?'block':'hit')
       if(!block)pose(to,'hit')
       const push=dir*(reduced?0:u*(block?.013:magic?.063:.039))
       to.animate([{translate:'0'},{translate:push+'px',filter:'brightness(1.32)',offset:.21},{translate:-push*.12+'px',offset:.76},{translate:'0'}],340)
      }
      if(magic&&ms<hit&&!reduced)cast(ms)
      if(!magic&&ms>hit-100&&ms<hit+148&&!reduced)slash((ms-hit+100)/132)
      if(landed)impact(clamp((ms-hit)/(end-hit)))
      if(ms<end)requestAnimationFrame(frame);else done()
     }catch(e){reject(e)}
    }
    requestAnimationFrame(frame)
   })
  }finally{canvas.remove();actor?.destroy()}
  pose(from,'idle');pose(to,'idle')
 }
})()
