const SCARLET=0xff3024, OCHRE=0xffb329, MITTEN=0xe72c27, FUR=0xf7973c, SKIN=0xffbc8d
const floorY=(x,z)=>pond(x,z)<1.015?.039:ground(x,z)
const kid={x:0,z:5.65,a:PI-.34,distance:0,walk:0,push:0,toss:0,snow:0}
const pup={x:1.134,z:5.24,a:-.86,distance:0,walk:0,leap:0}
const coat=shape(()=>{
  tube(OCHRE,0,.621,0,.337,.55,.248,12,.817)
  tube(0xe18327,0,.363,0,.344,.054,.335,12,.821)
  tube(0xe09426,0,.859,0,.267,.147,.225,12,.858)
  bead(0xda6d27,0,.799,-.16,.26,.178,.15,10)
  bead(OCHRE,0,.828,-.185,.249,.162,.155,10)
  for(let s of sides){
    at(s*.174,.563,.196,s*.54,()=>{
      box(0xed8c22,0,0,0,.144,.146,.035)
      box(0xffcc5a,0,.066,.019,.154,.047,.032)
    },1,-.163)
  }
  for(let i=0;i<3;i++){
    let y=.511+i*.137,z=.257-i*.017
    box(TIMBER,0,y,z,.138,.031,.024)
    box(CREAM,.012,y,z+.015,.088,.025,.021)
  }
  tube(0xbf1e29,0,.896,0,.311,.137,.308,14,.928)
  at(0,.985,0,0,()=>tube(SCARLET,0,0,0,.337,.123,.312,14,.94),1,0,-.096)
  bead(RED,.234,.92,-.185,.124,.124,.134,8)
})
const cap=shape(()=>{
  bead(0x66342b,0,0,-.042,.345,.318,.319,14)
  bead(SKIN,0,-.005,.038,.316,.315,.295,16)
  for(let s of sides){
    bead(SKIN,s*.301,-.04,.024,.066,.095,.059,8)
    bead(0xff8068,s*.201,-.106,.238,.069,.044,.024,10)
    bead(0x422734,s*.115,-.039,.314,.028,.045,.021,9)
    bead(0xffefd4,s*.117-.005,-.025,.334,.009,.009,.006,6)
    face(0x563025,[[s*.324,.177,.107],[s*.196,.148,.268],[s*.285,-.057,.19]])
    rod(0x8a4239,[0,-.141,.309],[s*.044,-.121,.307],.009,.007)
  }
  for(let j=-3;j<=3;j++){
    const x=j*.07
    face(0x61342a,[[x-.092,.174,.318-abs(x)*.23],[x+.065,.2,.3-abs(x)*.18],[x-.041,.058+abs(x)*.13,.34-abs(x)*.28]])
  }
  tube(0x1a455c,0,.173,0,.373,.115,.37,16,.99)
  tube(0x297085,0,.305,-.012,.367,.183,.264,16)
  tube(0x255d74,0,.426,-.016,.269,.095,.108,16)
  tube(CREAM,0,.247,-.013,.357,.037,.336,16)
  for(let j=0;j<16;j++){
    let a=j*tau/16
    at(sin(a)*.308,.319,cos(a)*.308-.01,a,()=>{
      face(CREAM,[[0,.046,0],[.055,0,0],[0,-.044,0],[-.055,0,0]])
    },1,-.53)
  }
  bead(CREAM,0,.527,-.06,.138,.123,.134,18,0,.23)
})
const sleeve=shape(()=>{
  tube(OCHRE,0,-.146,.012,.114,.337,.122,9)
  tube(0xf28327,0,-.289,.016,.119,.056,.119,9)
  tube(CREAM,0,-.338,.025,.106,.048,.106,9)
  bead(MITTEN,0,-.412,.025,.111,.129,.118,9)
  bead(SCARLET,0,-.383,.122,.056,.082,.063,7)
})
const boot=shape(()=>{
  tube(0x21334f,0,.314,-.011,.099,.229,.093,8)
  tube(0x513a41,0,.124,0,.124,.198,.141,8)
  tube(0xbe6437,0,.22,0,.14,.052,.129,9)
  bead(0x644548,0,.111,.058,.129,.104,.163,9)
  tube(INK,0,.045,.048,.134,.071,.138,8,1.438)
})
const powder=shape(()=>{
  for(let j=0;j<12;j++){
    let a=j*tau/12
    bead(0xf5faff,sin(a)*.129,.044+rand(.049),.044+cos(a)*.163,.052,rand(.037)+.031,.043,5,1)
  }
})
function step(t,len,move){
  t-=floor(t)
  return [(t<.5?.25-t:smooth(t*2-1)*.5-.25)*len*move,t<.5?0:-sin(t*tau)*move]
}
function base(o){
  return matrix(o.x,floorY(o.x,o.z),o.z,o.a)
}
function child(){
  const {x,z,walk,distance,push,toss,snow}=kid,m=base(kid),t=distance/.91
  const hand=sin(PI*toss),y=.014+abs(sin(t*tau))*.062*walk+.009*sin(time*2.4)
  let body=joint(m,matrix(0,y,0,0,1,push*.181+walk*.04,-cos(t*tau)*walk*.052))
  show(coat,body)
  show(cap,joint(body,matrix(0,1.201,.021,.184*sin(time*1.093)*(1-walk),1,-.072-.102*push+.052*sin(time*1.72),.049*cos(time*1.32))))
  for(let s of sides){
    let [dz,lift]=step(t+(s<0?.5:0),.91,walk)
    let foot=point(m,s*.14,0,dz)
    let j=joint(m,matrix(s*.145,.155*lift+floorY(foot[0],foot[2])-m[13],dz,s*.074,1,.165*lift))
    show(boot,j)
    if(snow>.03)show(powder,joint(j,matrix(0,0,0,0,min(1,snow*1.35+.47))))
    let swing=mix(dz*2,-1.1+push*.09,push)
    if(s===-1)swing+=toss>.6?hand*1.63:-hand*1.63
    show(sleeve,joint(body,matrix(s*.275,.794,.01,0,1,swing,s*(.119+.13*push))))
  }
  return body
}
function scarf(body) {
  let {walk,snow}=kid
  const prev=M
  M=body
  for(let tail=0;tail<2;tail++){
    let low,high
    for(let j=0;j<=10;j++){
      let t=j/10,flap=sin(time*3.81-t*5+tail)
      let p=[.242+t*(tail?.126:.451)+t*.09*sin(time*2.6-t*2),.943-t*(tail?.43:.24)+t*(walk*.258+.072*flap),-.208-t*(.391+walk*.357)-.039*sin(5*t)]
      let b=add(p,[-.032,.142+.017*flap,-.045*flap])
      if(low){
        face(j===8?CREAM:j%3===0?RED:SCARLET,[low,high,b,p])
        if(j>2&&sin(j*27+tail*23)<snow*2-1.38)bead(SNOW,...b,.023,.017,.03,5,1)
      }
      low=p;high=b
    }
    for(let j=0;j<5;j++){
      let a=add(low,sub(high,low),j*.2)
      let b=add(a,[.045,-.041,-.082])
      face(RED,[a,b,add(b,[0,.024,0]),add(a,[0,.027,0])])
    }
  }
  M=prev
}
const pupBody=shape(()=>{
  const back=[0,.595,.129],rump=[0,.532,-.416],chest=[0,.338,.425],bib=[0,.095,.249],belly=[0,.138,-.285]
  for(let s of sides){
    const front=[s*.21,.478,.175],hip=[s*.196,.426,-.356],knee=[s*.168,.119,-.231]
    const elbow=[s*.168,.121,.171],shoulder=[s*.25,.31,.061],side=[s*.233,.273,-.22]
    face(FUR,[back,rump,hip,front])
    face(0xffbc59,[back,front,shoulder])
    face(0xf78d32,[front,hip,shoulder])
    face(0xe97c35,[shoulder,hip,side])
    face(0xf89a42,[hip,knee,side])
    face(0xd57833,[hip,rump,belly,knee])
    face(0xffbd60,[shoulder,side,knee,elbow])
    face(CREAM,[elbow,shoulder,chest,bib])
    face(SNOW,[front,chest,shoulder])
    face(0xc18a55,[[0,.339,.443],[s*.17,.304,.25],[0,.093,.288]])
    face(CREAM,[[0,.412,.455],[s*.157,.297,.328],[0,.136,.338]],0,s>0?1.06:.97)
    face(0xf2d7a4,[knee,elbow,bib,belly])
    face(FUR,[back,chest,front])
    face(CREAM,[front,[s*.216,.453,.158],[s*.115,.552,.168]])
    face(0xffb244,[hip,add(side,[.006*s,0,0]),[s*.25,.317,-.348]])
  }
  tube(0x1c8780,0,.487,.183,.246,.094,.249,12)
  bead(GOLD,0,.43,.432,.054,.061,.027,7)
})
const pupHead=shape(()=>{
  const crown=[0,.249,.107],chin=[0,-.234,.1],neck=[0,-.066,-.232],ridge=[0,.14,-.204],nose=[0,-.056,.331]
  for(let s of sides){
    const p=[s*.305,.446,-.061],outer=[s*.321,.082,.032],inner=[s*.071,.188,.123],back=[s*.188,.124,-.152],cheek=[s*.269,-.109,.159]
    const brow=[s*.153,.112,.223],ear=[s*.241,-.095,-.126]
    face(0xe8762b,[p,outer,inner])
    face(FUR,[p,back,outer])
    face(0xffcb77,[inner,p,back])
    const rim=add(outer,[-s*.031,.013,.024])
    face(0xffce80,[p,rim,outer])
    face(0xb7532a,[outer,inner,add(inner,[s*.039,-.04,.052]),rim])
    face(0xb95240,[[s*.283,.364,-.005],[s*.292,.14,.067],[s*.132,.201,.113]])
    face(0xf59941,[crown,inner,back,ridge])
    face(0xe78b3a,[ridge,back,ear,neck])
    face(0xfb9643,[ear,back,outer,cheek])
    face(0xd87934,[neck,ear,cheek,chin])
    face(0xffbc5a,[inner,outer,brow])
    face(0xe9822e,[brow,outer,cheek])
    face(FUR,[crown,brow,inner])
    face(0xffb34b,[crown,brow,nose])
    face(0xff9d36,[brow,cheek,nose])
    face(CREAM,[nose,cheek,chin])
    face(CREAM,[crown,[s*.056,.006,.29],nose])
    face(SNOW,[nose,[s*.125,-.103,.292],[0,-.172,.24]])
    bead(INK,s*.137,.015,.249,.033,.043,.022,8)
    bead(SNOW,s*.138,.028,.27,.009,.01,.009,5)
  }
  bead(0x322837,0,-.044,.331,.061,.046,.044,7)
  bead(0xff776f,0,-.171,.257,.046,.061,.018,7)
})
const paw=shape(()=>{
  tube(FUR,0,.174,0,.066,.251,.084,5)
  face(0xcc6729,[[-.064,.212,.05],[.073,.182,.048],[.044,.069,.054]])
  face(0xffbd61,[[-.065,.208,.051],[-.061,.103,.052],[.042,.072,.065]])
  tube(0xcb854f,0,.029,.035,.083,.045,.08,6,1.33)
  tube(CREAM,0,.079,.035,.088,.074,.064,6,1.33)
})
const tail=shape(()=>{
  rod(FUR,[0,0,0],[0,.152,-.216],.056,.102)
  rod(CREAM,[0,.152,-.216],[0,.341,-.241],.105,.018)
})
function dog() {
  let {distance,walk,leap}=pup,m=base(pup),t=distance/.722
  let bounce=abs(sin(t*tau))*walk*.055+.008*sin(time*3.73)+leap
  let trunk=joint(m,matrix(0,bounce,0,0,1,-leap*.46,0))
  show(pupBody,trunk)
  let wag=sin(time*(6+walk*2))
  show(tail,joint(trunk,matrix(0,.361,-.392,wag*.827,1,.194*sin(time*6))))
  show(pupHead,joint(trunk,matrix(0,.607,.22,(1-walk)*.29*sin(time*1.7),1,-.14+walk*.216+.048*wag,.136*cos(time*1.641)*(1-walk))))
  for(let i of sides)for(let s of sides){
    let [dz,lift]=step(t+(s===i?.5:0),.722,walk)
    show(paw,joint(m,matrix(s*.126,lift*.09+leap,i*.215+dz-.038)))
  }
}
function root(){
  rod(0xff7317,[0,0,0],[0,.029,.358],.086,.012,9)
  for(let i=1;i<3;i++)rod(0xe5541d,[0,.005,i*.096],[0,.006,i*.096+.016],.078-i*.014,.078-i*.016,8)
}
const carrot=shape(root)
const sprouted=shape(()=>{
  root()
  for(let i=-1;i<2;i++){
    const tip=[.117*i,.105+.067*cos(i*2),-.147],mid=[.061*i,.067,-.073]
    for(let s of sides)face(s<0?0x285e38:0x60ac4f,[[0,.012,0],add(mid,[s*.04,0,-.021]),tip,mid])
  }
})
const hat=shape(()=>{
  tube(0x172639,0,.037,0,.446,.071,.444,18)
  tube(0x283652,0,.266,0,.296,.45,.352,14)
  tube(RED,0,.142,0,.319,.126,.333,14)
  tube(SNOW,0,.497,0,.354,.042,.349,14,1,1)
  at(.201,.112,.249,.227,()=>sprig(0,0,0,.537,true))
})
function branch(s){
  rod(0x6c4234,[s*.407,0,0],[s*.798,.118,0],.059,.045)
  rod(0x704637,[s*.759,.111,0],[s*1.057,.407,.046],.051,.023)
  rod(0x553437,[s*.89,.266,.019],[s*.859,.492,.051],.04,.017)
  rod(TIMBER,[s*.909,.263,.021],[s*1.17,.264,.043],.034,.018)
}
const arms=shape(()=>sides.forEach(branch))
const sticks=shape(()=>{
  for(let s of sides)at(s*.302,-.19,0,0,()=>branch(-s),.76,0,-s*.516)
})
const snowball=shape(()=>{
  const sections=14
  let seams=[]
  for(let j=0;j<2*sections;j++){
    let line=[]
    const pleat=j%2,theta=j*PI/sections
    const cut=theta+.103*sin(3*theta)+.033*cos(7*theta)
    for(let i=0;i<=10;i++){
      let a=PI*(i/10-.5)+(i&&i<10?jitter(.09):0),b=cut+.126*sin(a*1.8+.238*sin(2*cut))+jitter(.014)
      let r=cos(a)*((pleat?1.016:.958+.022*sin(j*1.39))+jitter(.015))
      line.push([r*sin(b),sin(a),r*cos(b)])
    }
    seams.push(line)
  }
  for(let j=0;j<seams.length;j++){
    const a=seams[j],b=seams[(j+1)%seams.length]
    let tone=j%2?.966:1.024
    for(let i=1;i<a.length;i++){
      let p=a[i-1],q=b[i-1],r=b[i],s=a[i]
      if(i===1)face(SNOW,[p,r,s],7,tone)
      else if(i===10)face(SNOW,[p,q,r],7,tone)
      else face(SNOW,[p,q,r,s],7,tone)
      if(j%7===1&&i>1&&i<10){
        let lip=(from,to)=>add(from,sub(to,from),.21).map(t=>t*1.017)
        let l=lip(p,q),u=lip(s,r)
        face(0xacc0dd,[l,u,u.map(t=>t*.981),l.map(t=>t*.981)],7)
        face(0xfff9e8,[p,l,u,s],7)
      }
    }
  }
})
const radii=[.741,.535,.398], levels=[.558,1.662,2.451]
const packedSnow=shape(()=>{
  const inner=[],ridge=[],edge=[]
  for(let j=0;j<26;j++){
    const a=tau*j/26,r=.576+.033*sin(7*a)
    const p=(r,y)=>[sin(a)*r,y,cos(a)*r]
    inner.push(p(.441,.052))
    ridge.push(p(r,.071+.037*cos(9*a)))
    edge.push(p(r+.126+.036*sin(j*3.52),-.041))
  }
  band(0xbfcde2,inner,ridge,1)
  band(SNOW,ridge,edge,1)
  shade(0,.047,0,.947,.886,.91)
})
const faceOfSnow=shape(()=>{
  for(let s of sides)bead(INK,s*.146,.059,.363,.044,.052,.038,7)
  for(let i=-2;i<=2;i++){
    let a=i*.38
    bead(0x4a3631,sin(a)*.243,-.171+.119*(1-cos(a*1.38)),.352,.024,.025,.027,7)
  }
})
const buttons=shape(()=>{
  for(let i=0;i<3;i++)bead(0x423443,0,1.823-i*.233,.52-i*(i===2?.036:0),.055,.058,.041,7)
  tube(0x236665,0,2.07,0,.392,.174,.356,16)
  tube(0x349388,0,2.092,0,.399,.071,.376,16)
  at(-.207,1.892,.405,-.222,()=>{
    box(0x30827b,0,0,0,.167,.514,.033)
    for(let s of sides)box(CREAM,0,-.188+s*.028,.023,.165,.03,.012)
  },1,-.405,-.27)
})
const snowSite=shape(()=>{
  for(let i=0;i<18;i++){
    let a=i*tau/18
    at(.928*sin(a),.023,.928*cos(a),a,()=>face(0x849ac0,[[-.099,0,-.036],[.119,0,-.036],[.108,0,.039],[-.096,0,.026]],6))
  }
})
const finds=[
  {x:-2.621,z:2.948,icon:sprouted,a:-.86,s:1.63,h:.411},
  {x:3.02,z:1.81,icon:sticks,a:-.19,s:1.142,h:.508},
  {x:-1.166,z:-4.114,icon:hat,a:.1,s:1,h:.26}
]
const mound=shape(()=>{
  bank(0,.075,0,.524,.452,.132,10)
  shade(0,.218,0,.539,.451,.35)
})
const wing=shape(()=>{
  face(0xae4847,[[0,0,0],[.37,.078,.178],[.219,.073,-.147]])
  face(0xeb5143,[[.219,.073,-.147],[.37,.078,.178],[.64,.121,-.118]])
})
const robin=shape(()=>{
  bead(0xed4934,0,0,0,.10,.113,.214,8)
  rod(GOLD,[0,.05,.128],[0,.022,.294],.043,.001)
  face(0xb32d2f,[[0,0,0],[.096,.076,-.346],[-.109,.079,-.375]])
})
function birds(t) {
  if(t<=0)return
  for(let i=0;i<9;i++){
    let h=t-i*.29
    if(h<0||h>12)continue
    let dir=i%2?-1:1,x=dir*(h*1.951-8.8)+sin(i*13)
    let flight=matrix(x,3.29+sqrt(h)*1.533+sin(h*2+i)*.418,-4.89-i*.896+sin(h+i),dir*1.25,.676+cos(i*5)*.244,-.246,.237*sin(h*2+i))
    show(robin,flight)
    for(let j of sides)show(wing,joint(flight,matrix(0,0,0,j>0?0:PI,1,0,j*(.164+sin(h*12+i*9)*.881))))
  }
}
