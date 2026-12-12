const $ = s => document.querySelector(s)
const canvas = $('canvas'), gl = canvas.getContext('webgl2',{antialias:true, alpha:false, powerPreference:'high-performance'})
if (!gl) {
  document.body.innerHTML = '<p>Paper Snow needs WebGL 2. Try a browser with hardware acceleration on.</p>'
  throw Error('WebGL 2 unavailable')
}
const params = new URLSearchParams(location.search)
const {sin,cos,abs,sqrt,hypot,min,max,atan2,exp,floor,PI} = Math, tau = PI*2
let seed = 49307
const rand = (a=1) => ((seed=seed*16807%2147483647)/2147483647)*a
const jitter = a => rand(a*2)-a
const mix = (a,b,t) => a+(b-a)*t
const clamp = (n,a=0,b=1) => max(a,min(b,n))
const smooth = t => (t=clamp(t), t*t*(3-2*t))
const sides = [-1,1]
const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const add = (a,b,s=1) => [a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s]
const unit = a => {let k=1/(hypot(...a)||1);return a.map(x=>x*k)}
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const rgb = (c,f=1) => [(c>>16)*f/255,(c>>8&255)*f/255,(c&255)*f/255]
const tint = (c,f) => min(255,(c>>16)*f)<<16 | min(255,(c>>8&255)*f)<<8 | min(255,(c&255)*f)|0

function matrix(x=0,y=0,z=0,yaw=0,s=1,pitch=0,roll=0) {
  let a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll)
  return [(a*e+b*d*f)*s,c*f*s,(a*d*f-b*e)*s,0,
    (b*d*e-a*f)*s,c*e*s,(b*f+a*d*e)*s,0,
    b*c*s,-d*s,a*c*s,0,x,y,z,1]
}
const I = matrix()
function point(m,x,y,z,w=1) {
  return [0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12]*w)
}
function joint(a,b) {
  if(a===I)return b
  let m=[]
  for(let i=0;i<16;i+=4)m.push(...point(a,b[i],b[i+1],b[i+2],b[i+3]),b[i+3])
  return m
}
let M=I
function at(x,y,z,yaw,fn,s=1,pitch=0,roll=0) {
  let old=M
  M=joint(M,matrix(x,y,z,yaw,s,pitch,roll))
  fn()
  M=old
}

// A cut face has one normal and one local paper projection, even when the sheet moves.
let solid=[], thin=[]
const stride=12
const SNOW=0xfffaf5, TIMBER=0x553b3b, RED=0xe44237, PINE=0x285a57, INK=0x263448, CREAM=0xffebc5
function face(c,vertices,k=0,f=1) {
  const verts=M===I?vertices:vertices.map(v=>point(M,...v))
  let [a,b,d]=verts,n=unit(cross(sub(b,a),sub(d,a)))
  const col=rgb(c,f),out=k>=8?thin:solid
  let u=abs(n[0])>.72?2:0,v=abs(n[1])>.65?2:1
  if(u===v)u=0
  function emit(i){
    let p=verts[i]
    out.push(p[0],p[1],p[2],n[0],n[1],n[2],col[0],col[1],col[2],
      k>=8||k===3||k===4 ? i===0||i===3?-1:1 : p[u],
      k>=8||k===3||k===4 ? i<2?-1:1 : p[v],k)
  }
  for(let i=2;i<verts.length;i++){emit(0);emit(i-1);emit(i)}
}
function shape(fn) {
  const i=solid.length/stride,j=thin.length/stride
  fn()
  return [i,solid.length/stride-i,j,thin.length/stride-j]
}
function panel(c,x,y,z,w,h,k=0) {
  face(c,[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],k)
}
function band(c,a,b,k=0,f=1) {
  for(let i=0;i<a.length;i++){
    let j=(i+1)%a.length
    face(c,[a[i],a[j],b[j],b[i]],k,f)
  }
}
function box(c,x,y,z,w,h,d,k=0) {
  const row=t=>[[x-w/2,t,z+d/2],[x+w/2,t,z+d/2],[x+w/2,t,z-d/2],[x-w/2,t,z-d/2]]
  let a=row(y-h/2),b=row(y+h/2)
  band(c,a,b,k)
  face(c,b,k)
  face(c,a,k,.84)
}
function ring(n,x,y,z,r,d=r,phase=.5) {
  return Array.from({length:n},(_,i)=>[x+sin((i+phase)*tau/n)*r,y,z+cos((i+phase)*tau/n)*d])
}
function tube(c,x,y,z,r,h,top=r,n=10,depth=1,k=0) {
  const a=ring(n,x,y-h/2,z,r,r*depth),b=ring(n,x,y+h/2,z,top,top*depth)
  band(c,a,b,k)
  face(c,b,k)
  face(c,a,k,.8)
}
function bead(c,x,y,z,rx,ry=rx,rz=rx,n=10,k=0,pleat=0) {
  let a,steps=Math.ceil(n*.48)
  for(let i=0;i<=steps;i++){
    const t=PI*(i/steps-.5),r=max(.025,cos(t))
    let b=ring(n,x,y+ry*sin(t),z,rx*r,rz*r)
    if(pleat)for(let j=0;j<n;j+=2){b[j][0]+=pleat*(x-b[j][0]);b[j][2]+=pleat*(z-b[j][2])}
    if(a)band(c,a,b,k)
    else face(c,b,k)
    a=b
  }
  face(c,a,k)
}
function rod(c,a,b,w,t=w,n=5) {
  const dir=sub(b,a),d=unit(dir),r=unit(cross(d,abs(d[2])<.92?[0,0,1]:[1,0,0])),v=cross(d,r)
  const row=(p,s)=>Array.from({length:n},(_,i)=>add(add(p,r,cos(i*tau/n)*s),v,sin(i*tau/n)*s))
  let bot=row(a,w),top=row(b,t)
  band(c,bot,top)
  face(c,top)
}
function shade(x,y,z,w,d,amt=.46) {
  face(0xffeeee,[[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]],8,amt)
}

function program(v,f) {
  const p=gl.createProgram()
  for(const [type,body] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
    const sh=gl.createShader(type)
    gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+body)
    gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(p,sh)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  return p
}
const basis=`layout(location=0) in vec3 p;
uniform mat4 m;
uniform mat3 S;`
const sunPass=program(basis+`void main(){gl_Position=vec4(S*(m*vec4(p,1.)).xyz,1.);}`,`void main(){}`)
const ink=program(basis+`
layout(location=1) in vec3 n;
layout(location=2) in vec3 a;
layout(location=3) in vec2 uv;
layout(location=4) in float material;
uniform vec3 eye;
uniform mat3 V;
uniform vec2 zoom;
out vec3 w,N,C;
out vec2 U;
flat out int k;
void main(){
  w=(m*vec4(p,1.)).xyz;
  vec3 q=V*(w-eye);
  k=int(material);
  N=mat3(m)*n; C=a; U=uv;
  if(k==7)N=mat3(m)*mix(n,normalize(p)*sign(dot(n,p)),.59);
  gl_Position=vec4(q.xy*zoom,q.z*1.0008-.092,q.z);
  if(k==5){
    gl_Position=vec4(p.xy,1.,1.);
    w=eye+transpose(V)*vec3(p.xy/zoom,1.);
  }
}`,`
precision highp sampler2DShadow;
in vec3 w,N,C;
in vec2 U;
flat in int k;
uniform vec3 eye,L;
uniform mat3 S;
uniform float dawn,layer;
uniform sampler2D paper,crystal;
uniform sampler2DShadow shadow;
out vec4 o;
float stock(vec2 p){return texture(paper,p).r-.5;}
float sunlit(vec3 n){
  vec3 q=S*(w+.022*n)*.5+.5;
  if(any(greaterThan(abs(q-.5),vec3(.5))))return 1.;
  q.z-=.00048;
  vec3 a=vec3(.00069,.00043,0.);
  return .25*(texture(shadow,q+a)+texture(shadow,q-a)+texture(shadow,q+vec3(a.x,-a.y,0))+texture(shadow,q+vec3(-a.x,a.y,0)));
}
void main(){
  float h=dot(U,U),warm=smoothstep(.02,.94,dawn),r=1.-h;
  if(k>=8){
    if(k==11){
      vec2 p=U*.5+.5;
      float a=texture(crystal,p).r;
      o=vec4(mix(vec3(.28,.42,.71),gl_FrontFacing?C:vec3(.64,.84,1.),a),max(a,texture(crystal,p+vec2(-.014,.02)).r*.8));
      return;
    }
    if(h>=1.)discard;
    if(k==8)o=vec4(.13,.21,.40,C.r*r*r*r);
    else if(k==12)o=vec4(C,.96*r);
    else o=vec4(1.,.68,.23,.43*r*r*r*(k==10?warm:1.));
    return;
  }
  vec3 v=w-eye, ray=normalize(v);
  float d=length(v), sun=distance(ray,L);
  vec3 apricot=mix(vec3(1.,.80,.79),vec3(1.,.657,.345),warm);
  float glow=exp(-sun*3.2);
  if(k==5){
    float y=ray.y;
    vec2 t=vec2(atan(ray.x,ray.z),y);
    vec3 sky=mix(vec3(1.,.84,.75),vec3(.96,.70,.78),smoothstep(.0,.14,y));
    sky=mix(sky,vec3(.46,.63,.84),smoothstep(.076,.32,y));
    sky=mix(sky,apricot,glow*.66);
    sky=mix(sky,vec3(1.,.621,.295),warm*exp(-abs(y-.132)*5.7)*.78);
    sky+=vec3(.13,.11,.064)*glow+vec3(.29,.22,.076)*exp(-sun*7.)*warm;
    float grain=stock(t*3.9);
    float edge=stock(t*1.9)*.009+grain*.004;
    sky+=vec3(.17,.115,.041)*warm*exp(-17.*sun);
    sky=mix(sky,vec3(1.,.966,.77),smoothstep(.13,.47,warm)*(1.-smoothstep(.063,.071,sun+edge)));
    o=vec4(sky+grain*.1,1.);
    return;
  }
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  float direct=dot(n,L),up=n.y,light=sunlit(n);
  float grain=stock(U*.67)*.27+stock(U*1.72)*.115+stock(U*.168)*.079;
  vec3 ambient=mix(vec3(.61,.50,.515),vec3(.598,.712,.932),up*.5+.5);
  ambient+=vec3(.111,.073,.04)*n.x+vec3(.046,.044,.052)*n.z;
  ambient+=vec3(.144,.055,-.022)*warm*(1.-.58*up);
  float key=light*(.34+.68*max(0.,direct))*(.87+warm*.13);
  vec3 lit=ambient+key*mix(vec3(.564,.35,.124),vec3(.83,.397,-.004),warm);
  vec3 col=C*lit+.026;
  if(k==1||k==7){
    col=C*(lit+.019*up);
    col=mix(col,vec3(.956,.962,1.),.075);
    col+=vec3(.037,-.009,-.123)*warm*light;
    if(k==7&&layer>0.&&length(w.xz)<.79){
      float seam=exp(-max(w.y,0.)*12.);
      if(layer>1.)seam+=exp(-abs(w.y-1.212)*14.);
      if(layer>2.)seam+=exp(-abs(w.y-2.147)*17.);
      col*=1.-vec3(.26,.243,.164)*seam;
    }
  }
  if(k==2){
    float streak=stock(w.xz*vec2(.019,.166));
    vec3 bounce=reflect(ray,n);
    float bank=length((w.xz-vec2(5.55,3.7))/vec2(3.22,2.22));
    vec3 pink=mix(apricot,vec3(.38,.63,.89),smoothstep(.15,.47,bounce.y+.32*streak));
    col=mix(C*lit*.79,pink,.143+.643*pow(1.+min(ray.y,0.),2.));
    col+=smoothstep(.68,1.12,bank+.34*streak)*vec3(.143,.174,.165);
    col+=vec3(.89,.565,.327)*pow(max(dot(bounce,L),0.),27.)*(.43+streak)*light;
    col+=smoothstep(.051,.22,streak)*.118;
  }
  if(k==3||k==4){
    vec3 glass=mix(vec3(1.,.93,.62),vec3(1.,.57,.16),clamp(h*.49,0.,1.));
    col=mix(vec3(.255,.355,.49)+U.y*.078,glass,k==3?1.:warm);
  }
  if(k==6)col=C;
  float rim=pow(clamp(1.-abs(dot(n,ray)),0.,1.),2.)*smoothstep(-.31,.47,direct);
  col+=vec3(.57,.307,.137)*rim*(.14+.86*warm)*light;
  col+=grain*(.55+.47*C);
  col+=vec3(.58,.217,.038)*pow(max(0.,1.-sun),4.)*(.146+warm)*min(1.,d*.097);
  if(k==1){
    col-=max(col-.943,vec3(0.))*.73;
    col*=1.-warm*(1.-smoothstep(2.,13.,d))*(.139-.072*light);
  }
  col=mix(col,vec3(1.,.747,.506),warm*glow*smoothstep(7.,19.,d)*.441);
  vec3 fog=mix(vec3(.827,.865,.946),apricot,glow*(.58+.42*warm));
  fog=mix(fog,vec3(1.,.728,.473),warm*min(1.,.3+glow));
  col=mix(col,fog,1.-exp(-pow(max(d-6.,0.)*.029,1.85)));
  o=vec4(min(col,vec3(.998,.989,.992)),1.);
}`)
const loc=(p,name)=>gl.getUniformLocation(p,name)
const u=name=>loc(ink,name)
const shadowSize=matchMedia('(pointer:coarse)').matches?1536:2048
function texture(slot) {
  gl.activeTexture(gl.TEXTURE0+slot)
  let t=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,t)
  return t
}
const tex=gl.TEXTURE_2D
const depth=texture(2), framebuffer=gl.createFramebuffer()
gl.texImage2D(tex,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
for(let f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(tex,f,gl.LINEAR)
gl.texParameteri(tex,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer)
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,depth,0)
gl.drawBuffers([gl.NONE])
gl.readBuffer(gl.NONE)
gl.bindFramebuffer(gl.FRAMEBUFFER,null)

function sheet(slot,size,paint) {
  let c=document.createElement('canvas')
  c.width=c.height=size
  paint(c.getContext('2d'),size)
  texture(slot)
  gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)
  gl.generateMipmap(tex)
}
sheet(0,512,(ctx,n)=>{
  let im=ctx.createImageData(n,n)
  for(let i=0;i<im.data.length;i+=4){
    im.data[i]=128+jitter(29)+jitter(16)
    im.data[i+3]=255
  }
  ctx.putImageData(im,0,0)
  for(let i=0;i<16500;i++){
    let x=rand(n),y=rand(n),dx=jitter(i%6?7:13),dy=jitter(5)
    ctx.strokeStyle=rand()<.5?'#ff0000a6':'#0000008b'
    ctx.lineWidth=.43+rand(.68)
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.quadraticCurveTo(x+dx*.6+jitter(1.9),y+dy*.5+jitter(1.9),x+dx,y+dy)
    ctx.stroke()
  }
})
sheet(1,128,c=>{
  c.translate(64,64)
  c.strokeStyle='#fff'
  c.lineWidth=8
  for(let i=0;i<6;i++){
    c.rotate(PI/3)
    c.beginPath()
    c.moveTo(0,0);c.lineTo(0,61)
    for(let h of [18,38]){c.moveTo(-13,h+11);c.lineTo(0,h);c.lineTo(13,h+11)}
    c.moveTo(0,23);c.lineTo(20,11.5);c.stroke()
  }
})

const sky=shape(()=>face(SNOW,[[-1,-1,0],[3,-1,0],[-1,3,0]],5))
const batch=[],buffers=[]
function upload(index) {
  let buf=buffers[index]
  if(!buf){
    buf=buffers[index]=[gl.createVertexArray(),gl.createBuffer()]
    gl.bindVertexArray(buf[0])
    gl.bindBuffer(gl.ARRAY_BUFFER,buf[1])
    let offset=0
    for(let [i,count] of [3,3,3,2,1].entries()){
      gl.vertexAttribPointer(i,count,gl.FLOAT,false,stride*4,offset)
      gl.enableVertexAttribArray(i)
      offset+=count*4
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,buf[1])
  let array=new Float32Array(solid.length+thin.length)
  array.set(solid);array.set(thin,solid.length)
  gl.bufferData(gl.ARRAY_BUFFER,array,index?gl.STREAM_DRAW:gl.STATIC_DRAW)
  buf[2]=solid.length/stride
  solid=[];thin=[]
}
function show(mesh,model=I,cast=true) {batch.push([mesh,model,cast])}
let eye=[0,0,0],view,right,above,zoomX,zoomY,aspect,day=0,time=0
function resize(){
  let ratio=clamp(devicePixelRatio,1,2)
  canvas.width=Math.round(innerWidth*ratio)
  canvas.height=Math.round(innerHeight*ratio)
  aspect=innerWidth/innerHeight
}
resize()
addEventListener('resize',resize)
function camera(position,target,fov=48) {
  eye=position
  view=unit(sub(target,eye))
  right=unit(cross(view,[0,1,0]))
  above=cross(right,view)
  zoomY=1/Math.tan(fov*PI/360)
  zoomX=zoomY/aspect
}
function render(effects) {
  let angle=.26,elev=.135+day*.08
  const L=[sin(angle)*cos(elev),sin(elev),-cos(angle)*cos(elev)]
  let R=[cos(angle),0,sin(angle)],T=cross(R,L)
  const S=[],V=[]
  for(let i=0;i<3;i++){
    S.push(R[i]/23,T[i]/13,-L[i]/46)
    V.push(right[i],above[i],view[i])
  }
  const fx=shape(effects)
  upload(1)
  function draw(pass){
    const shadow=pass===0,t=pass===2?2:0,p=shadow?sunPass:ink
    let m=loc(p,'m')
    gl.useProgram(p)
    gl.uniformMatrix3fv(loc(p,'S'),false,S)
    gl.bindVertexArray(buffers[0][0])
    for(const [mesh,model,cast] of batch){
      if(!mesh[t+1]||shadow&&!cast)continue
      gl.uniformMatrix4fv(m,false,model)
      gl.drawArrays(gl.TRIANGLES,mesh[t]+(t?buffers[0][2]:0),mesh[t+1])
    }
    if(fx[t+1]){
      gl.bindVertexArray(buffers[1][0])
      gl.uniformMatrix4fv(m,false,I)
      gl.drawArrays(gl.TRIANGLES,fx[t]+(t?buffers[1][2]:0),fx[t+1])
    }
  }
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer)
  gl.viewport(0,0,shadowSize,shadowSize)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  draw(0)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.useProgram(ink)
  gl.uniformMatrix3fv(u('V'),false,V)
  gl.uniform2f(u('zoom'),zoomX,zoomY)
  gl.uniform3fv(u('eye'),eye)
  gl.uniform3fv(u('L'),L)
  gl.uniform1f(u('dawn'),day)
  gl.uniform1f(u('layer'),day?3:stack)
  gl.uniform1i(u('paper'),0)
  gl.uniform1i(u('crystal'),1)
  gl.uniform1i(u('shadow'),2)
  draw(1)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  gl.depthMask(false)
  draw(2)
  gl.depthMask(true)
  gl.disable(gl.BLEND)
  batch.length=0
}
