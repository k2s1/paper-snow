const views={
  hero:[[0,2.447,11.18],[0,1.82,5.65],49],
  ground:[[-1,1.72,3.4],[-5,1.85,0],53],
  wide:[[5.48,6.61,9.36],[-.36,1.1,.42],58],
  away:[[0,3,-5],[.7,1.24,6],52],
  motion:[[3,1.56,8.46],[.44,.96,5.65],41],
  sunrise:[[-.36,1.866,6.71],[.04,1.816,0],46]
}
let shooting,pace=1,was=performance.now()
let stack=0,finished=false,ending=0,pop=0,rolling,flight,fetchTo
let yaw=0,pitch=.113,yawGoal=0,pitchGoal=.113,followX=kid.x,followZ=kid.z,followY=0
let moved=false,opening=1,noticeUntil=0,lastRoll=0,picked=-1,avoid=0,flank=1
const keys={},pad=$('#pad'),nub=$('#pad div'),ui=$('main'),act=$('#act'),soundButton=$('#sound')
let stickX=0,stickY=0,stickId,drag
const origin={x:0,z:0}
const labels=['carrot','sticks','hat']
const clues=['Beside the mailbox','By the pond','At the foot of the hill']
const distance=(a,b=origin)=>hypot(a.x-b.x,a.z-b.z)
const delta=(a,b)=>atan2(sin(b-a),cos(b-a))
const follow=(a,b,s)=>a+delta(a,b)*s
const damp=(speed,dt)=>1-exp(-speed*dt)
const near=()=>distance(kid)<2.52
const remaining=()=>finds.findIndex(o=>!o.found)
const ice=o=>pond(o.x,o.z)<1
const primary=()=>stack<3||remaining()<0?origin:finds[remaining()]
const leaveIntro=()=>{moved=true;shooting=null}
const projectiles=[],bits=[],marks=[],path=[]
const footprint=shape(()=>{
  for(let i of sides){
    const z=i*.062
    face(0x92a7cd,ring(7,0,.003,z,.081,i>0?.104:.064),6)
    let edge=ring(7,0,0,z,.081,i>0?.105:.065)
    band(0xd8e9f3,edge,edge.map(([x,y,z])=>[x+.013,.009,z+.017]),1)
  }
})
const rollPrint=shape(()=>shade(0,0,0,.76,1.06,.153))
const pawPrint=shape(()=>{
  face(0x9db3d7,ring(7,0,0,0,.062,.058),6)
  for(let i=-1;i<2;i++)face(0x9db3d7,ring(5,.046*i,0,.085-abs(i)*.016,.021),6)
})
const fleck=shape(()=>face(SNOW,[[-1,-.4,0],[.6,-.83,0],[1,.37,0],[-.32,.94,0]],1))
const snowflake=shape(()=>panel(0xfffefe,0,0,0,2,2,11))
const bookmark=shape(()=>{
  for(let s of sides){
    face(CREAM,[[0,-.24,0],[.238*s,.13,0],[0,.068,0]],6)
    face(s>0?0xd32b25:0xff6341,[[0,-.169,.089],[.177*s,.091,.009],[0,.035,.078]],6)
  }
})
const glint=shape(()=>{
  for(let s of sides)face(0xffde75,[[0,.134,0],[s*.033,.025,0],[s*.094,0,0],[s*.027,-.024,0],[0,-.125,0]],6)
})
function imprint(mesh,x,z,a,s){
  if(pond(x,z)<1.032)return
  const h=ground(x,z),c=.12*cos(a),u=.12*sin(a)
  marks.push([mesh,matrix(x,h+.016,z,a,s,(h-ground(x+u,z+c))/.12,(ground(x+c,z-u)-h)/.12)])
  if(marks.length>150)marks.shift()
}
function announce(msg,d=2.32){
  $('#notice').textContent=msg
  noticeUntil=time+d
}
function burst(x,y,z,n=22,size=1,cut=false){
  for(let i=0;i<n;i++){
    let t=rand(tau),r=rand(2.44)*size,flake=cut&&i%3===0
    bits.push({x,y,z,u:cos(t)*r,v:flake?3.78+rand(1.913):(.78+rand(2.54))*size,w:sin(t)*r,t,flake,
      life:flake?1.62:.542+rand(.73),s:flake?.147+rand(.112):(.035+rand(.068))*size})
  }
}
function hud(){
  if(ui.hidden||ending)return
  let name='Build a snowman',hint=stack+' of 3 snowballs',label='Roll snow',goal=null
  if(finished){
    name='Pine Hollow';hint='The town is awake';label='Throw snow'
  }else if(flight){
    name='Up it goes!';label='Stacking…'
  }else if(rolling){
    const f=rolling.growth
    if(f===1)goal=origin
    name=ice(rolling)?'Back to the snow':f<1?'Walk to roll it bigger':stack?'Push it to the base':'Push it into the ring'
    hint=f<1?`${floor(f*100)}% rolled · ${stack} of 3`:'It will stack on its own'
    label=f<1?'Turn around':stack?'Face the base':'Face the ring'
  }else if(stack===3){
    let i=remaining()
    goal=primary()
    if(goal===origin){
      name=near()?'Dress your snowman':'Back to the snowman'
      hint='Carrot, sticks and hat'
      label=near()?'Add pieces':'Face snowman'
    }else{
      name='Find the '+labels[i];hint=clues[i]+' · '+finds.filter(f=>f.found).length+'/3';label='Face '+labels[i]
    }
  }else if(stack&&near())hint='Roll away, then back · '+stack+'/3'
  else if(!moved&&pad.offsetWidth)hint='0 of 3 · Swipe to look'
  const put=(id,t)=>{const el=$(id);if(el.textContent!==t)el.textContent=t}
  put('#goal',name);put('#hint',hint);put('#act b',label)
  let arrow=$('#arrow')
  arrow.style.display=goal?'block':'none'
  if(goal)arrow.style.transform=`rotate(${atan2(goal.x-kid.x,kid.z-goal.z)-yaw}rad)`
  if(time>noticeUntil)put('#notice','')
}

// Obstacles use their own paper-local axes; remove only the inward component of a step.
function separate(o,r,x,z,minDist){
  let dx=o.x-x,dz=o.z-z,d=hypot(dx,dz)
  if(d<r+minDist){
    o.x=x+(d?dx/d:1)*(minDist+r)
    o.z=z+(d?dz/d:0)*(minDist+r)
  }
}
function constrain(o,r,site=true) {
  let l=distance(o)
  if(l>11.42){o.x*=11.42/l;o.z*=11.42/l}
  for(let b of walls){
    let x=o.x-b.x,z=o.z-b.z
    if(abs(x)+abs(z)>(b.w+b.d+r)*1.5)continue
    if(!b.d){separate(o,r,b.x,b.z,b.w);continue}
    let u=x*b.c-z*b.s,v=x*b.s+z*b.c
    let dx=b.w+r-abs(u),dz=b.d+r-abs(v)
    if(dx>0&&dz>0){
      if(dx<dz)u=(u<0?-1:1)*(b.w+r)
      else v=(v<0?-1:1)*(b.d+r)
      o.x=b.x+u*b.c+v*b.s
      o.z=b.z-u*b.s+v*b.c
    }
  }
  if(site&&(stack||flight))separate(o,r,0,0,.687)
}
function action(){
  if(ending||flight)return
  leaveIntro()
  sound()
  if(finished)return toss()
  if(!rolling&&stack<3){
    if(ice(kid)){announce('Find snow on the bank');return}
    announce('',0)
    rolling={r:.166,growth:0,spin:0,x:kid.x,z:kid.z}
    lastRoll=0
    crunch()
    bell(12)
    return
  }
  if(stack===3&&near()&&remaining()<0){
    burst(0,1.81,0,46)
    chime(4)
    finish()
    return
  }
  let goal=primary()
  yawGoal=rolling&&rolling.growth<1?yaw+PI:atan2(goal.x-kid.x,kid.z-goal.z)
  pitchGoal=.17
}
function toss(x=innerWidth*.5,y=innerHeight*.486){
  if(ending||kid.toss>.32)return
  sound()
  leaveIntro()
  let ray=unit(add(add(view,right,(2*x/innerWidth-1)/zoomX),above,(1-2*y/innerHeight)/zoomY))
  const span=clamp((floorY(kid.x,kid.z)-eye[1])/min(-.012,ray[1]),1,16)
  let dx=eye[0]+ray[0]*span-kid.x,dz=eye[2]+ray[2]*span-kid.z
  if(hypot(dx,dz)<.31){dx=sin(yaw)*3;dz=-cos(yaw)*3}
  let a=atan2(dx,dz),length=clamp(hypot(dx,dz),2.16,7.76)
  kid.toss=1
  if(!rolling)kid.a=a
  let o={x:kid.x+sin(a)*length,z:kid.z+cos(a)*length}
  const start=point(base(kid),-.39,1.165,.24)
  const duration=.479+length*.069
  projectiles.push({start,o,duration,progress:0})
  fetchTo=o
  o.until=time+duration+1.346
  if(audio)noise(1210,.154,0,.303)
}
function throws(dt) {
  for(let i=projectiles.length-1;i>=0;i--){
    const {start,o,duration}=projectiles[i]
    let t=clamp(projectiles[i].progress+=dt/duration)
    let x=mix(start[0],o.x,t),z=mix(start[2],o.z,t)
    let y=mix(start[1],floorY(o.x,o.z)+.06,t)+4*t*(1-t)*duration*1.46
    let p={x,z}
    constrain(p,.07,false)
    if(t>=1||y<floorY(x,z)||distance(p,{x,z})>.021&&y<2.46||stack&&hypot(x,z)<.684&&y<levels[stack-1]+radii[stack-1]){
      o.x=x;o.z=z
      burst(x,y,z,32,1.196,true)
      crunch(false,1.54)
      projectiles.splice(i,1)
    }else show(snowball,matrix(x,y,z,t*5,.131,t*12))
  }
  for(let i=bits.length-1;i>=0;i--){
    let p=bits[i]
    p.x+=p.u*dt;p.z+=p.w*dt;p.y+=p.v*dt;p.v-=7.29*dt;p.life-=dt
    if(p.life<0||p.y<floorY(p.x,p.z)){bits.splice(i,1);continue}
    let spin=time*5+p.t,s=p.s*min(1,p.life*3)
    show(p.flake?snowflake:fleck,matrix(p.x,p.y,p.z,spin-yaw,s,p.flake?sin(spin)*.46:p.t+time*7,spin*.638),false)
  }
}
function walking(o,length,dt,stepLength){
  let foot=floor(o.distance/stepLength)
  o.distance+=length
  o.walk=mix(o.walk,clamp(length/(dt||1)*1.64),damp(21,dt))
  if(foot===floor(o.distance/stepLength))return
  let s=foot%2===0?1:-1
  const person=o===kid
  let [x,,z]=point(base(o),s*(person?.145:.116),0,.108)
  imprint(person?footprint:pawPrint,x,z,o.a+jitter(.111),.949+jitter(.073))
  if(person){
    if(!ice(o)){
      o.snow=min(1,o.snow+.126)
      burst(x,floorY(x,z)+.096,z,4,.302)
    }
    crunch(ice(o))
    path.push({x:o.x,z:o.z})
    if(path.length>28)path.shift()
  }
}
function walk(dt){
  let u=stickX+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
  let v=stickY+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)
  let d=hypot(u,v),length=min(1,d)*(rolling?2.876:3.734)*dt*smooth((time-picked)/.69)
  let old={x:kid.x,z:kid.z}
  if(d>.065){
    leaveIntro()
    let a=atan2(u,v)+yaw
    kid.a=follow(kid.a,PI-a,damp(rolling?11:19,dt))
    kid.x+=sin(a)*length
    kid.z-=cos(a)*length
    constrain(kid,.288)
  }
  const ball=rolling
  if(ball){
    let u=sin(kid.a),v=cos(kid.a),reach=.47+ball.r
    ball.x=kid.x+u*reach;ball.z=kid.z+v*reach
    constrain(ball,ball.r*.824,false)
    if(distance(kid,ball)<reach*.78){
      kid.x=ball.x-u*reach*.82;kid.z=ball.z-v*reach*.82
      constrain(kid,.288)
    }
  }
  const traveled=min(distance(old,kid),length)
  walking(kid,traveled,dt,.455)
  kid.push=mix(kid.push,ball?1:0,damp(6,dt))
  kid.toss=max(0,kid.toss-dt*2.04)
  if(ball){
    if(!ice(ball))ball.growth=clamp(ball.growth+traveled/[3.54,2.897,2.318][stack])
    ball.r=mix(.166,radii[stack],ball.growth)
    ball.spin+=traveled/ball.r
    if((lastRoll+=traveled)>.242){
      imprint(rollPrint,ball.x,ball.z,kid.a,ball.r)
      lastRoll=0
    }
    if(ball.growth===1&&(distance(ball)<1.296||distance(kid)<1.526)){
      flight=ball
      flight.progress=0;flight.y=floorY(ball.x,ball.z)+ball.r
      rolling=null
      bell(7+stack*2)
    }else show(snowball,matrix(ball.x,floorY(ball.x,ball.z)+ball.r*.965,ball.z,kid.a,ball.r,ball.spin))
  }
  if(flight){
    let b=flight,t=clamp(b.progress+=dt*1.66),r=smooth(t)
    let y=mix(b.y,levels[stack],r)+sin(PI*t)*(.387+stack*.133)
    show(snowball,matrix(b.x*(1-r),y,b.z*(1-r),b.spin+r,b.r))
    if(t===1){
      flight=null
      burst(0,levels[stack],0)
      pop=1
      chime([0,2,5][stack])
      stack++
      if(stack<3)announce(stack===1?'One down, two to go!':'One last snowball')
      else if(remaining()<0)announce('Time to add the finishing touches')
      else announce('Now for a face and a hat')
    }
  }
  for(let [i,o] of finds.entries()){
    if(!o.found&&distance(o,kid)<1.134){
      o.found=true
      picked=time
      burst(o.x,ground(o.x,o.z)+.39,o.z,12,.694)
      chime(i)
      announce('Found the '+labels[i]+'!')
    }
  }
}
function puppy(dt) {
  if(!moved)return
  if(fetchTo&&time>fetchTo.until)fetchTo=null
  const side=cos(yaw)*(pup.x-kid.x)+sin(yaw)*(pup.z-kid.z)
  if(abs(side)>.57)flank=Math.sign(side)
  const x=1.173*flank,z=.253+kid.walk*.351
  let dest=fetchTo||{x:kid.x+cos(yaw)*x-sin(yaw)*z,z:kid.z+sin(yaw)*x+cos(yaw)*z}
  if(!fetchTo&&distance(pup,kid)>3.16&&path.length){
    const i=path.findIndex(p=>distance(p,pup)<1.416)
    if(i>=0)path.splice(0,i+1)
    if(path.length)dest=path[0]
  }
  const dx=dest.x-pup.x,dz=dest.z-pup.z
  let d=hypot(dx,dz),m=d>.331||pup.walk>.21&&d>.132
  let p={x:pup.x,z:pup.z}
  if(m){
    let step=min(5,(fetchTo?6.35:5.339)/d)*dt
    pup.x+=dx*step;pup.z+=dz*step
  }
  separate(pup,.512,kid.x,kid.z,.372)
  if(rolling)separate(pup,.359,rolling.x,rolling.z,rolling.r)
  constrain(pup,.192)
  walking(pup,distance(p,pup),dt,.361)
  pup.a=follow(pup.a,m?atan2(dx,dz):atan2(kid.x-pup.x,kid.z-pup.z),damp(9,dt))
  pup.leap=fetchTo&&d<.956?.228*max(0,sin((fetchTo.until-time)*5.6)):0
}
function finish() {
  finished=true;ending=.001
  kid.toss=pup.leap=0
  for(let o of [pup,kid])o.start={a:atan2(o.x,o.z),r:distance(o)}
  ui.classList.add('ending')
  $('#notice').textContent=''
  fetchTo=null
  resetInput()
  ;[0,7,12,16,19,24,26,28].forEach((n,i)=>bell(n,.65+i*.235,.077,2.43))
}
function morning(dt) {
  ending+=dt
  day=smooth((ending-.71)/4.18)
  let t=smooth(ending/2.33)
  for(let o of [kid,pup]){
    let p=o===pup,old={x:o.x,z:o.z}
    let a=follow(o.start.a,p?.867:-1.26,t),r=mix(o.start.r,p?1.44:1.405,t)
    o.x=r*sin(a);o.z=r*cos(a)
    walking(o,distance(old,o),dt,p?.361:.455)
    o.a=follow(o.a,t<.94?atan2(o.x-old.x,o.z-old.z):p?-.578:.572,damp(6,dt))
  }
  if(ending>=7.62)$('section').hidden=false
}
function frameCamera(dt,preview) {
  let narrow=clamp((1.26-aspect)*1.23)
  if(preview||ending){
    let [dest,target,fov]=views.sunrise
    dest=add(dest,[-.784,.012,1.589],narrow)
    // The player can finish from any side. Cut in on the hat, then stay in the clear between the porches.
    let t=preview?1:smooth(ending/3.44),back=preview?1:smooth(ending/1.95)
    let card=preview?0:smooth((ending-5.63)/2.32)*(1-narrow*.69)
    camera([mix(1.08,dest[0],t),mix(2.68,dest[1],t),mix(4.76+3.11*narrow,dest[2]+1.016*card,back)],
      [target[0]*t,mix(1.958,target[1]-.438*card,back),0],mix(44+23*narrow,fov+21*narrow,t))
    return
  }
  if(views[shooting]&&shooting!=='hero'){camera(...views[shooting]);return}
  opening=mix(opening,moved?0:1,damp(3.4,dt))
  yaw=follow(yaw,yawGoal,damp(11,dt))
  pitch=mix(pitch,pitchGoal,damp(11,dt))
  followX=mix(followX,kid.x,damp(12,dt))
  followZ=mix(followZ,kid.z,damp(12,dt))
  followY=mix(followY,floorY(kid.x,kid.z),damp(9,dt))
  let radius=5.56+.587*narrow,forward=.59*(1-opening)
  let side=.348*(1-opening)*(1-kid.push*narrow)+.268*narrow*opening
  let a=yaw-.281*narrow*opening
  let u=sin(a),v=cos(a)
  let behind=u*kid.x-v*kid.z,lateral=-v*kid.x-u*kid.z
  let deflect=stack&&!rolling?smooth(behind*2)*smooth(1.52-abs(lateral))*smooth(5.61-behind):0
  let goal=primary()
  let seek=goal===origin?0:smooth(2*(cos(yaw-atan2(goal.x-kid.x,kid.z-goal.z))-.45))
  avoid=mix(avoid,(lateral>.236&&deflect>.51*seek?-1:1)*max(deflect,.723*seek),damp(8,dt))
  const tilt=pitch+.131*(1-opening)+.208*kid.push+.156*abs(avoid)
  let x=followX+v*side,z=followZ+u*side,h=followY+mix(1.414,1.812,opening)-.246*kid.push
  let back=radius*cos(tilt)*(1-.18*kid.push-.14*abs(avoid)),swing=kid.push*3.034+avoid*3.42
  let ex=x-u*back+v*swing,ez=z+v*back+u*swing
  if(hypot(ex,ez)>14.8){
    const r=hypot(x,z),t=(14.8-r)/(hypot(ex,ez)-r)
    ex=mix(x,ex,t);ez=mix(z,ez,t)
  }
  camera([ex,max(h+radius*sin(tilt),ground(ex,ez)+1.69),ez],[x+u*forward,h,z-v*forward],49+narrow*17)
}
const flakes=Array.from({length:398},()=>[rand(24),rand(10),rand(24),rand(tau),rand()])
function flurry(){
  for(let [a,b,c,t,r] of flakes) {
    let y=(b+100000-time*(.32+r*.658))%10-1
    let x=(a+time*.212+sin(t+time*.734)*.441+120-eye[0])%24-12+eye[0]
    let z=(c+cos(t+time*.45)*.426+120-eye[2])%24-12+eye[2]
    let p=[x,y,z],s=(r>.82?.068:.024)*(.58+r*.59)
    if(hypot(x-eye[0],z-eye[2])<1.92||(x-eye[0])*view[0]+(z-eye[2])*view[2]<.2)continue
    let k=.78*time+t
    let u=add(right,above,sin(k)*.66),v=add(above,right,-sin(k)*.66)
    let l=add(p,u,-s),q=add(p,u,s)
    let d=s*(.178+.78*abs(sin(k+t)))
    face(0xfffefd,[add(l,v,-d),add(q,v,-d),add(q,v,d),add(l,v,d)],r>.82?11:12)
  }
}
function man(count,items,progress){
  if(!count)return
  const baseY=ground(0,0),m=matrix(0,baseY,0,-.166)
  show(packedSnow,m,false)
  for(let i=0;i<count;i++){
    let pop=i===count-1?.052*sin(progress*PI):0
    show(snowball,joint(m,matrix(0,levels[i],0,i*.76,radii[i]+pop)))
  }
  if(count===3){
    show(faceOfSnow,joint(m,matrix(0,levels[2],0)))
    show(buttons,m)
    if(items||finished){
      const t=items||!ending?3:ending
      show(carrot,joint(m,matrix(0,2.433,.354,-.236,smooth(t*3.25))))
      if(t>.232)show(arms,joint(m,matrix(0,1.722,0,0,smooth((t-.232)*2.77))))
      if(t>.548)show(hat,joint(m,matrix(.036,2.743+.77*(1-smooth((t-.548)*2.46)),0,.38,smooth((t-.548)*3.4),.032,-.133)))
    }
  }
}
function contact(o,w,d){
  shade(o.x,floorY(o.x,o.z)+.029,o.z,w,d,.568)
}
function setCamera(name){
  if(!Object.hasOwn(views,name))return
  shooting=name
}
function joystick(e){
  let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  let l=max(hypot(x,y),r.width*.33)
  stickX=x/l;stickY=-y/l
  nub.style.transform=`translate(${stickX*31}px,${-stickY*31}px)`
}
function resetInput(){
  for(let k in keys)keys[k]=0
  stickId=drag=undefined;stickX=stickY=0
  nub.style.transform=''
}
function toggleSound(){
  muted=!muted
  soundButton.setAttribute('aria-pressed',muted)
  soundButton.setAttribute('aria-label',muted?'Unmute sound':'Mute sound')
  sound()
  volume()
}
function touch(e){
  if(ending||e.button!==0)return
  sound()
  e.currentTarget.setPointerCapture(e.pointerId)
  if(e.currentTarget===pad||e.pointerType==='touch'&&e.clientX<innerWidth*.43&&e.clientY>innerHeight*.62&&stickId==null){
    stickId=e.pointerId
    joystick(e)
  }else if(!drag)drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yawGoal,p:pitchGoal}
}
pad.onpointerdown=canvas.onpointerdown=touch
addEventListener('pointermove',e=>{
  if(e.pointerId===stickId)joystick(e)
  if(e.pointerId!==drag?.id)return
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.looking&&hypot(dx,dy)<6)return
  drag.looking=true
  leaveIntro()
  yawGoal=drag.a-dx*min(.0096,5.86/innerWidth)
  pitchGoal=clamp(drag.p+dy*.003,-.151,.532)
})
function release(e){
  if(e.type==='pointerup'&&bus&&audio.state==='suspended')audio.resume()
  if(stickId===e.pointerId){
    stickX=stickY=0;stickId=undefined;nub.style.transform=''
  }
  if(drag?.id===e.pointerId){
    if(e.type==='pointerup'&&!drag.looking)toss(e.clientX,e.clientY)
    drag=null
  }
}
for(let k of ['pointerup','pointercancel','lostpointercapture'])addEventListener(k,release)
canvas.oncontextmenu=e=>e.preventDefault()
// Browsers can suppress the synthetic click for a second finger on the joystick.
function button(el,fn){
  let touched=false
  el.onpointerdown=e=>{
    touched=e.pointerType==='touch'
    if(touched){e.preventDefault();fn()}
  }
  el.onclick=e=>{if(!touched||!e.detail)fn()}
}
button($('#toss'),()=>toss())
button(act,action)
button(soundButton,toggleSound)
$('#stay').onclick=()=>{
  ending=0
  yaw=yawGoal=0;pitch=pitchGoal=.113
  followX=kid.x;followZ=kid.z
  $('section').hidden=true;ui.classList.remove('ending')
}
$('#again').onclick=()=>location.assign(location.pathname+location.search)
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  if(e.code==='KeyH')ui.hidden=!ui.hidden
  if(e.code==='KeyM')toggleSound()
  if(ending)return
  sound()
  keys[e.code]=1
  if(e.code==='KeyE'||e.code==='Space')action()
  if(e.code==='KeyF')toss()
})
addEventListener('keyup',e=>keys[e.code]=0)
addEventListener('blur',resetInput)
document.addEventListener('visibilitychange',()=>{resetInput();volume();was=performance.now()})
ui.hidden=params.get('hud')==='0'
setCamera(params.get('cam'))
window.__worldTaste={
  cameras:Object.keys(views),setCamera,setTimeScale:s=>pace=s,
  ready:new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
}
upload(0)
function frame(now) {
  const dt=clamp((now-was)*.001,0,.05)*pace
  was=now
  time+=dt
  let end=shooting==='sunrise'
  let old
  if(end){
    old=[{...kid},{...pup},day];day=1
    kid.x=-1.34;kid.z=.429;kid.a=.572
    pup.x=1.098;pup.z=.931;pup.a=-.578
  }else if(ending)morning(dt)
  else{
    walk(dt)
    puppy(dt)
  }
  frameCamera(dt,end)
  town(ending||shooting?null:kid,primary())
  pop=max(0,pop-dt*2.56)
  man(end?3:stack,end,pop)
  if(!end)for(let item of finds){
    let {x,z,h,icon,a,s,found}=item
    if(found)continue
    const active=primary()===item,face=atan2(eye[0]-x,eye[2]-z),b=ground(x,z)
    const y=b+h+(active?.355:0)+.058*sin(time*2+x)
    show(mound,matrix(x,b,z))
    show(icon,matrix(x,y,z,a+(active?face:0),s*(active?1.24:1),icon===sprouted?.332:0))
    if(active&&!ui.hidden)show(bookmark,matrix(x,y+.823,z,face),false)
    for(let i of sides)show(glint,matrix(x+.392*i,y+.25+i*.14,z,face,.514+.4*sin(4*time+x+i)),false)
  }
  if(!end&&rolling&&!stack)show(snowSite,I,false)
  if(!end){
    for(const [mesh,model] of marks)show(mesh,model,false)
    throws(dt)
  }
  const body=child()
  dog()
  if(ending||end)birds(end?time%6+3:ending-.96)
  render(()=>{
    smoke()
    if(rolling)contact(rolling,rolling.r*1.52,rolling.r*1.45)
    contact(kid,.58,.416)
    contact(pup,.59,.599)
    if(end||stack)shade(0,.026,0,1.28,1.145,.621)
    scarf(body)
    flurry()
  })
  if(end){Object.assign(kid,old[0]);Object.assign(pup,old[1]);day=old[2]}
  hud()
  music()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
