let audio,bus,hiss,nextNote,beat=0,muted=false
// Opening an output device can block for several frames. Start sources only on a gesture.
try{if(window.AudioContext)audio=new AudioContext()}catch{}
const volume=()=>{if(bus)bus.gain.setTargetAtTime(muted||document.hidden?0:.52,audio.currentTime,.045)}
function sound(){
  if(!bus){
    if(!window.AudioContext)return
    audio??=new AudioContext()
    bus=audio.createGain()
    bus.connect(audio.destination)
    volume()
    const n=audio.sampleRate*3
    hiss=audio.createBuffer(1,n,audio.sampleRate)
    let data=hiss.getChannelData(0)
    for(let j=0;j<n;j++)data[j]=Math.random()*2-1
    const air=noise(322,.142)
    const gust=audio.createOscillator(),depth=audio.createGain()
    gust.frequency.value=.067
    depth.gain.value=157
    gust.connect(depth).connect(air.frequency)
    gust.start()
    nextNote=audio.currentTime+.22
  }
  if(audio.state!=='running')audio.resume()
}
function noise(f,v,start=0,length=0) {
  let t=audio.currentTime+start,g=audio.createGain(),filter=audio.createBiquadFilter(),src=audio.createBufferSource()
  src.buffer=hiss
  src.connect(filter).connect(g).connect(bus)
  filter.type='bandpass'
  filter.frequency.value=f
  filter.Q.value=.82
  if(length){
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(v,t+.013)
    g.gain.exponentialRampToValueAtTime(.0001,t+length)
  }else{
    g.gain.value=v
    src.loop=true
  }
  src.start(t,Math.random()*2)
  if(length)src.stop(t+length+.01)
  return filter
}
function crunch(ice=false,force=1){
  if(!bus||muted)return
  noise(ice?810:265,force*.378,0,.196)
  for(let j=0;j<5;j++)noise((ice?3700:996)+rand(1860),force*(.044+rand(.073)),j*.021,.042+rand(.06))
}
function bell(pitch,delay=0,level=.086,length=1.7){
  if(!bus||muted)return
  const t=audio.currentTime+delay
  for(let m of [1,2.007,3.986]){
    let o=audio.createOscillator(),g=audio.createGain()
    o.frequency.value=261.626*2**(pitch/12)*m
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(level/(m*m),t+.009)
    g.gain.exponentialRampToValueAtTime(.00003,t+length/sqrt(m))
    o.connect(g).connect(bus)
    o.start(t);o.stop(t+length+.02)
  }
}
function chime(f=0){
  ;[7,12,16,19].forEach((n,i)=>bell(n+f,i*.103,.093-i*.013,1.42))
}
function music(){
  if(!bus||audio.state!=='running')return
  let t=audio.currentTime
  if(nextNote<t-.15)nextNote=t
  if(nextNote>t+.14)return
  let step=beat++%48,b=floor(step/6),at=max(0,nextNote-t),bass=[0,-5,-3,-8,-7,-3,-5,0][b]
  const notes=[16,19,24,19,14,9,12,7, 12,16,21,16,19,14,12,7, 16,19,24,28,26,21,19,16]
  if(step%2===0&&(stack||step%6===0))bell(notes[step/2],at,.046,2.19)
  if(stack>0&&step%6===0)bell(bass,at,.071,2.48)
  if(stack>1&&step%6===3)bell(bass+7,at,.05)
  if(stack===3&&step%2)bell(bass+[12,19,24][floor(step%6/2)],at,.029,1.54)
  if(finished&&step%3===0)bell(bass+24,at+.069,.021,1.85)
  nextNote+=.372
}
