const pond=(x,z)=>hypot((x-5.55)/3.22,(z-3.7)/2.22)
function ground(x,z) {
  let h=.042*sin(x*.76+z*.4)*sin(z*.69)+.018*sin(1.42*x+z*.53)
  h+=2.23*exp(-.042*(x-.7)**2-.071*(z+9.5)**2)
    +1.66*exp(-.065*(x+10)**2-.058*(z-8.8)**2)
    +.79*exp(-.082*(x-9.4)**2-.072*(z-8.9)**2)
    +.75*smooth((hypot(x,z)-10)/6)
  return h*smooth((pond(x,z)-1)*2.2)
}
function pondPoint(a,r,h) {
  const s=r*(1+.045*sin(3*a)+.026*sin(8*a+.81)+.017*sin(5*a+.2))
  return [5.55+3.22*sin(a)*s,h,3.7+2.22*cos(a)*s]
}
function bank(x,y,z,w,d,h,n=11,c=SNOW) {
  let edge=ring(n,x,y,z,w,d,rand())
  for(let p of edge){p[0]+=jitter(w*.135);p[2]+=jitter(d*.135)}
  let lo=edge.map(([a,b,q])=>[mix(x,a,1.38),b-.21,mix(z,q,1.57)])
  let top=edge.map(([a,b,q],i)=>[mix(x,a,.676),b+h*(.86+.14*cos(i*2)),mix(z,q,.638)])
  band(c,lo,edge,1,.962)
  band(c,edge,top,1)
  for(let i=0;i<n;i++)face(c,[[x-w*.168,y+h*1.28,z+d*.113],top[i],top[(i+1)%n]],1)
}
const hills=shape(()=>{
  for(let j=0;j<3;j++){
    let row=[],lip=[],base=[],n=174
    for(let i=0;i<n;i++){
      let a=i/n*tau,x=sin(a),z=-cos(a),r=18+j*10+sin(a*5+j)*1.7
      let h=(.124+j*.034+.042*sin(a*5+j*2)+.026*cos(a*8-j*3)+.012*sin(a*14+j)+jitter(.002))*r
      row.push([r*x,h,r*z])
      lip.push([(r-.055)*x,h-.11-jitter(.04),(r-.055)*z])
      base.push([(r-.33)*x,-2,(r-.33)*z])
    }
    band([0xb5c9e4,0x9eafcf,0xa996b9][j],base,lip,6)
    band(0xffe4df,lip,row,6)
  }
  for(let i=0;i<26;i++){
    let a=rand(tau),r=33+rand(6)
    at(r*sin(a),6+rand(8),-r*cos(a),-a,()=>{
      let l=rand(4)+2,dy=.2+rand(.57)
      const panel=[]
      for(let j=-8;j<=8;j++) {
        let y=dy*sqrt(1-(j/8)**2)*(.64+sin(j*.8+i)*.19+jitter(.076))
        panel.push([j*l/8,y,0])
      }
      for(let j=1;j<panel.length;j++){
        let p=panel[j-1],b=panel[j]
        face(0xffede2,[p,b,[b[0],-.14*b[1],0],[p[0],-.14*p[1],0]],6)
      }
    })
  }
})
const field=shape(()=>{
  let prev=[]
  for(let i=-39;i<=39;i++){
    let row=[]
    for(let j=-39;j<=39;j++){
      const x=i*.5+jitter(.083),z=j*.5+jitter(.083)
      let k=row.length
      row.push([x,ground(x,z),z])
      if(prev.length&&k)face(SNOW,[prev[k-1],row[k-1],row[k],prev[k]],1,.993+jitter(.006))
    }
    prev=row
  }
  let edge=[],shallow=[],rim=[],lip=[]
  for(let i=0;i<72;i++){
    const a=i*tau/72
    shallow.push(pondPoint(a,.88,.032))
    edge.push(pondPoint(a,1,.032))
    lip.push(pondPoint(a,.991,.077+rand(.027)))
    const p=pondPoint(a,1.094+sin(5*a)*.037,.103+.053*sin(3*a)+.04*sin(9*a))
    p[1]+=ground(p[0],p[2])
    rim.push(p)
  }
  for(let i=0;i<72;i++)face(0x7db8d2,[[5.55,.032,3.7],shallow[i],shallow[(i+1)%72]],2)
  band(0x99cddb,shallow,edge,2)
  band(0xd1dbe8,edge,lip,1)
  band(SNOW,lip,rim,1)
  band(0xf5f2f3,rim,rim.map((_,i)=>pondPoint(i*tau/72,1.32+sin(.44*i)*.09,-.087)),1)
  for(let i=0;i<28;i++){
    let x=5.55+jitter(2.45),z=3.7+jitter(1.35)
    if(pond(x,z)>.77)continue
    let w=.12+rand(.39),l=rand(.05)
    face(0xc5e2ed,[[x-w,.043,z],[x,.043,z+l],[x+w,.043,z-.025],[x+w*.3,.043,z-.023]],2)
  }
  for(let i=0;i<9;i++){
    let [x,y,z]=pondPoint(i*2.41,1.147,.134)
    bank(x,ground(x,z)+.073,z,.34+rand(.74),rand(.34)+.24,.082+rand(.126),10)
  }
  for(let j=0;j<2;j++){
    let edge
    for(let i=0;i<29;i++){
      const a=i*.126+.64
      let p=[5.56+sin(a)*1.311,.044,3.052+.832*cos(a)+j*.068]
      if(edge)face(0xadd3df,[edge,p,add(p,[0,0,.016]),add(edge,[0,0,.016])],2)
      edge=p
    }
  }
})
const things=[], walls=[],flues=[]
function place(mesh,x,z,yaw,s,r=0,depth=0,tall=4){
  const y=ground(x,z)
  const item={mesh,x,z,y,r:r*s,h:tall*s,m:matrix(x,y,z,yaw,s)}
  things.push(item)
  if(r)block(x,z,r*s,depth*s,yaw)
  return item
}
function block(x,z,w,d=0,a=0){
  walls.push({x,z,w,d,c:cos(a),s:sin(a)})
}
function sprig(x,y,z,s,fruit=false){
  at(x,y,z,rand(tau),()=>{
    for(let j=0;j<7;j++){
      let a=j*2.4,b=.09+rand(.24),h=.16+rand(.26)
      const [dx,dz]=[b*sin(a),b*cos(a)]
      let root=[0,0,0],bend=[dx*.52,h*.66,dz*.52],tip=[dx,h,dz]
      for(const k of sides)face(fruit?(k>0?0x396756:0x65836a):k>0?0xb87c4f:0xf3c586,[root,[bend[0]+k*.04*cos(a),bend[1],bend[2]-k*.04*sin(a)],tip,bend])
      if(fruit&&j<4)bead(RED,...tip,.054,.058,.052,5)
    }
  },s)
}
const brush=shape(()=>{
  for(let i=0;i<190;i++){
    let x=jitter(12.4),z=jitter(12.4)
    if(pond(x,z)<1.1||abs(x)<2.1&&z<8.2)continue
    const y=ground(x,z),s=.45+rand(.8)
    if(i%3===0)bank(x,y+.016,z,s*.474,s*.365,.093*s,8)
    if(i%2)sprig(x,y-.04,z,s,i%5===0)
  }
  for(let j=0;j<12;j++){
    let a=rand(tau)
    if(a>3.8&&a<5.75)continue
    const [x,,z]=pondPoint(a,1.08,0)
    sprig(x,.04,z,1.38)
    for(let k=0;k<4;k++){
      let dx=jitter(.25),dz=jitter(.12),h=.35+rand(.5),tip=[x+dx,h,z+dz]
      rod(0xbe8b56,[x,.02,z],tip,.018,.011,3)
      rod(0x97503b,tip,[tip[0]+dx*.17,h+.16,tip[2]+dz*.17],.036,.026,4)
    }
  }
  for(let i=0;i<770;i++){
    let x=jitter(10),z=jitter(11)
    if(pond(x,z)<1.13)continue
    let w=rand(.055)+.015,y=ground(x,z)+.018
    face(i%5?0xf7f3f7:0xbac9e7,[[x-w,y,z],[x,y+w*.35,z-w],[x+w,y,z],[x,y,z+w]],1)
  }
})
function fir(stock,n){
  return shape(()=>{
    shade(0,.033,0,1.45,1.36,.62)
    tube(0x634238,0,.66,0,.133,1.53,.081,7)
    bank(0,.038,0,.49,.44,.105)
    for(let row=0;row<5;row++){
      const r=(1.13-row*.184)*(1+(n-14)*.079),h=.49+row*.568,top=h+1.52-row*.12,twist=rand(.65)
      const peak=[jitter(.095)+(n-14)*row*.021,top,jitter(.087)]
      let tips=[],cuts=[]
      for(let i=0;i<n;i++){
        let a=i*tau/n+twist,b=r*(i%2?.51:1+.125*sin(i*3.7+row))+jitter(.048)
        let p=[sin(a)*b,h+(i%2?.24:.03)+jitter(.126),cos(a)*b]
        tips.push(p)
        let q=mix(.56,.82,rand())+row*.021
        let cut=add(peak,sub(p,peak),q)
        cuts.push([cut[0]*1.063,cut[1]+.014,cut[2]*1.063])
      }
      for(let i=0;i<n;i++){
        let j=(i+1)%n
        let edge=[peak,tips[i]],v=sub(tips[j],tips[i])
        if((i+row)%3===0)edge.push(add(tips[i],v,.4),add(add(tips[i],v,.43),sub(peak,tips[i]),.133),add(tips[i],v,.54))
        face(stock,[...edge,tips[j]],0,(i%2?.827:1.177)*(1+row*.021))
        const a=cuts[i],b=cuts[j]
        let m=add(a,sub(b,a),.42+rand(.16))
        m[1]-=rand(.106)
        const p=add(peak,[0,.065,0])
        face(SNOW,[p,a,m,b],1,i%2?.94:1)
        face(0xcad8eb,[a,m,add(m,[0,-.045,0]),add(a,[0,-.045,0])],1)
        face(0xcad8eb,[m,b,add(b,[0,-.045,0]),add(m,[0,-.045,0])],1)
      }
    }
    sprig(.26,.015,.32,.96,true)
  })
}
const firs=[fir(0x28605a,14),fir(0x397266,12),fir(0x225054,16),fir(0x417568,14)]
function tree(x,z,h=4){
  return place(firs[floor(rand(4))],x,z,rand(tau),h/3.88,.34)
}
for(const treePos of [
  [-3.67,-3.3,4.12],[-8.91,.33,5.44],[-4.45,-6.64,5.88],
  [3.48,-4.56,3.89],[9.61,-1.34,5.12],[10.3,4.3,5.4],
  [-6.45,4.45,4.4],[-4.41,7.7,5.35],[-5.62,8.95,3.45],[5.95,8.5,3.6],
  [-1.86,-10.66,3.11],[6.34,-8.77,4.4],[1.4,-11.81,2.58],
  [-9.71,8.95,4.2],[8.6,10.2,5.1],[-.19,12.52,4.39],[.71,13.3,4.89],
  [-11.86,-5.3,4.9],[-11.3,-7,3.8],[12.36,-8.51,6.2]
])tree(...treePos)

function bare() {
  function twig(root,a,h,level){
    let t=[root[0]+sin(a)*h,root[1]+cos(a)*h,root[2]+jitter(.31)]
    rod(0x724f4c,root,t,level**2*.005+.011,(level-1)**2*.005+.012)
    if(abs(a)>.6&&level>1)rod(SNOW,add(root,[0,.046,0]),add(t,[0,.031,0]),.034,.019)
    if(level>0)for(let s of sides)twig(t,a+s*(.26+rand(.54)),h*(.54+rand(.34)),level-1)
  }
  twig([0,-.14,0],.095,1.62,4)
  twig([0,.85,0],-.88,.84,3)
  twig([.08,1.18,.01],.9,.86,3)
  shade(0,.034,0,.9,.75)
}
let maple=shape(bare)
for(let [x,z,r] of [[-4.88,5.21,.93],[4.34,-8.63,.97],[7.01,.03,.92],[-8,-10.58,1.3],[-8.36,9.23,1.32],[6,10.3,1.27],[11.48,6,.93]]){
  place(maple,x,z,rand(.95),r,.21)
}
const grove=shape(()=>{
  for(let i=0;i<210;i++){
    let a=rand(tau),r=15.8+rand(12),x=r*sin(a),z=-r*cos(a)
    let h=1.46+rand(3.51)
    if(abs(a-.26)<.15&&z<0)h*=.43
    let c=[0x496474,0x52797c,0x374960,0x63848d][i%4]
    at(x,ground(x,z)-.44,z,-a,()=>{
      for(let s of sides)for(let j=0;j<4;j++){
        let b=j*.202,d=(1-j*.18)*s*.27
        const tip=[0,b+.45,j*.016],bot=[0,b+.062,.022+j*.016]
        face(c,[bot,[d,b-.012,bot[2]],tip],6,s<0?1:.86)
        face(0xc5d7e9,[add(tip,[0,0,.008]),[d*.87,b+.083,bot[2]+.012],[0,b+.16,bot[2]+.012]],1)
      }
    },h)
  }
})
const TRIM=0xffefd4, BRICK=0xb8553c, GOLD=0xffbc4e, BLUE=0x244458
function windowPane(x,y,z,w,h,lit,shutters=0){
  at(x,y,z,0,()=>{
    box(0x69483e,0,-.038,.023,w+.168,h+.214,.066)
    box(TRIM,0,0,.061,w+.122,h+.114,.052)
    panel(0x54393b,0,0,.094,w+.052,h+.05)
    panel(0xe7762b,0,0,.104,w,h,lit?3:4)
    box(0xffd2a0,0,0,.119,.032,h,.024)
    box(0xffdaae,0,h*.052,.117,w,.034,.031)
    box(TRIM,0,-h/2-.054,.109,w+.241,.068,.197)
    box(SNOW,0,-h/2-.013,.167,w+.257,.048,.169,1)
    for(let s of sides)box(TRIM,s*(w*.5+.044),0,.121,.052,h+.147,.083)
    if(shutters){
      for(let s of sides){
        at(s*(w*.5+.205),0,.065,s*-.238,()=>{
          box(shutters,0,0,0,.222,h+.131,.04)
          for(let t of sides)box(tint(shutters,1.232),0,t*h*.32,.024,.218,.051,.017)
          box(CREAM,s*.112,0,.017,.013,h+.125,.015)
        })
      }
      box(TRIM,0,h/2+.074,.084,w+.261,.06,.156)
      box(SNOW,0,h/2+.115,.103,w+.232,.039,.154,1)
    }
    panel(GOLD,0,0,.178,w*2.64,h*2.13,lit?9:10)
  })
}
function wreath(x,y,z,r) {
  for(let i=0;i<12;i++){
    const a=i*tau/12
    let p=[x+sin(a)*r,y+cos(a)*r,z]
    face(i%2?PINE:0x41855a,[add(p,[-r*.52,.026,0]),add(p,[.026,r*.59,.034]),add(p,[r*.49,-.04,.05]),add(p,[-.02,-r*.49,0])])
    if(i%3===0)bead(RED,...add(p,[0,0,.071]),r*.17,r*.17,.032,5)
  }
  for(let s of sides)face(RED,[[x,y-r,z+.09],[x+s*r*.58,y-r*.69,z+.099],[x+s*r*.56,y-r*1.43,z+.09]])
}
function eave(a,b,c,side=1){
  const n=Math.ceil(hypot(...sub(a,b))*3.3)
  let last
  for(let i=0;i<=n;i++){
    let t=i/n,p=add(a,sub(b,a),t)
    p[1]+=.018*sin(i*2.73)-.054*sin(t*PI)
    p[2]+=.034*sin(i*.79)
    let cut=(y,z)=>add(p,[0,y,z*side])
    let edge=[cut(-.22,-.083),cut(-.136,.051),cut(-.099,.093),cut(.047,.088),cut(.087,.061),cut(.162,.091)]
    if(last)for(let [k,stock] of [c,0xc58b62,TRIM,0x856654,CREAM].entries()){
      face(stock,[last[k],edge[k],edge[k+1],last[k+1]],0,k===0?.69:1)
    }
    if(i%5===3)face(0xffe5b4,[cut(-.093,.101),cut(.118,.1),add(cut(.048,.127),sub(b,a),.044)])
    last=edge
  }
}
function roof(w,d,e,h,c){
  const r=w+.28, back=-d-.27,front=d+.3, y=e-.26
  for(let s of sides){
    const a=[0,e+h,back],b=[0,e+h,front],f=[s*r,y,front],g=[s*r,y,back]
    let under=[a,b,f,g]
    face(c,under)
    const ridge=under.map(p=>add(p,[0,.16,0]))
    band(c,under,ridge)
    eave(b,f,c)
    eave(a,g,c,-1)
    let snow=under.map(p=>add(p,[0,.298,0]))
    let prev=[snow[0],snow[1]]
    for(const t of [.31,.694,1]){
      let end=[add(snow[0],sub(g,a),t),add(snow[1],sub(f,b),t)]
      const folded=end.map((p,i)=>add(p,[s*(t<1?.05:.024),t<1?.04:.014,i?.047:-.029]))
      face(SNOW,[...prev,folded[1],folded[0]],1)
      face(0xb3c6df,[folded[0],folded[1],end[1],end[0]],1)
      for(let k of [0,1])face(0xe9f2ff,[prev[k],folded[k],end[k]],1)
      prev=end
    }
    for(let j=1;j<=2;j++){
      let from=snow[j],v=sub(snow[j+1],from)
      let last=from,previous=add(last,[0,-.134,0])
      for(let i=1;i<=17;i++){
        let p=add(from,v,i/17),q=add(p,[s*rand(.02),-.102-rand(.132),j===1?.072:0])
        face(0xe8edfa,[last,p,q,previous],1)
        last=p;previous=q
      }
    }
    face(0xeaf1fa,[snow[3],snow[0],ridge[0],ridge[3]],1)
  }
}
function porch(door,wide,peak) {
  let w=wide?2.05:.93
  box(TIMBER,0,.06,.59,w*2,.52,1.31)
  box(SNOW,0,.335,.61,w*2+.065,.077,1.34,1)
  for(let k=0;k<2;k++){
    box(0x856057,0,.091+k*.069,1.76-k*.31,1.48-k*.13,.17+k*.12,.325)
    box(SNOW,0,.167+k*.132,1.76-k*.31,1.5-k*.13,.044,.334,1)
  }
  box(TRIM,0,1.33,.08,1.17,2.036,.15)
  box(door,0,1.33,.16,1,1.93,.076)
  for(let s of sides)box(tint(door,.78),s*.214,.848,.204,.303,.68,.035)
  bead(GOLD,.363,1.179,.247,.055,.06,.062,6)
  windowPane(0,1.909,.182,.624,.483,true)
  wreath(0,1.445,.297,.218)
  for(let s of sides){
    const x=s*(w-.126)
    box(TRIM,x,1.376,1.052,.128,2.14,.124)
    for(let y of [.52,2.256])box(TRIM,x,y,1.052,.207,.258,.196)
    const top=[x-s*.446,2.348,1.073],foot=[x,2.006,1.074]
    face(0xa27350,[[x,2.361,1.053],foot,top])
    face(CREAM,[foot,top,add(top,[0,.021,.069]),add(foot,[0,.019,.069])])
    if(wide){
      for(let i=0;i<6;i++)box(TRIM,s*(.814+i*.2),.687,1.052,.069,.705,.069)
      box(door,s*1.349,1.043,1.052,1.214,.086,.154)
      box(SNOW,s*1.349,1.12,1.052,1.2,.079,.16,1)
    }
  }
  if(peak){
    face(door,[[-1.12,2.304,1.365],[1.12,2.304,1.365],[0,3.286,1.365]])
    box(TRIM,0,2.314,1.293,2.19,.092,.167)
    at(0,0,.621,0,()=>roof(.905,.626,2.586,.667,door))
    for(let i=0;i<8;i++)at(0,2.643,1.403,0,()=>panel(CREAM,0,.088,0,.04,.187),1,0,i*PI/4)
  }else at(0,2.61,.68,0,()=>{
    box(door,0,0,0,w*2+.43,.142,1.61)
    eave([-w-.25,.003,.798],[w+.25,.003,.798],door)
    box(SNOW,0,.138,0,w*2+.5,.19,1.651,1)
    let last=[-w-.25,.061,.889]
    for(let j=1;j<=29;j++){
      const x=mix(-w-.25,w+.25,j/29),p=[x,.081+jitter(.079),.929+jitter(.026)]
      face(SNOW,[last,p,[x,.228,.831],[last[0],.231,.831]],1)
      face(0xacc4e7,[last,p,[x,.069,.766],[last[0],.069,.766]],1)
      if(j%4===2)face(0xe4edf8,[[x-.06,.066,.887],[x+.015,.049,.887],[x-.038,-.128-rand(.165),.877]],1)
      last=p
    }
  },1,.265)
}
function cottage(x,z,a,s,color,door,style){
  let wide=style%2===0,w=wide?2.37:2.08,d=1.83,e=wide?3.12:3.34,h=wide?1.74:2.08
  const cx=style%3?-1.28:1.21,cy=e+h-.094
  const house=shape(()=>{
    shade(0,.046,0,w*1.96,d*2.06,.68)
    shade(0,.061,d+1.33,2.88,1.61,.49)
    box(0x856052,0,-.169,0,w*2,1.048,d*2)
    box(color,0,e*.5+.11,0,w*2,e-.18,2*d)
    for(let sign of sides){
      at(0,0,sign*d,sign===1?0:PI,()=>{
        face(color,[[-w,e-.03,0],[w,e-.03,0],[0,e+h,.003]])
        for(let j=0;j<18;j++){
          const y=.309+j*.262,left=w*min(1,(h+e-y)/h),right=w*min(1,(h+e-y-.267)/h)
          if(right<=.12)break
          const t=jitter(.025),z=.029+rand(.012)
          const a=[-left,y+t,z],b=[left,y-t,z]
          let dark=y>2.39&&y<2.91&&sign>0?.74:.992
          face(color,[a,b,[right,y+.284,.007],[-right,y+.284,.007]],0,dark+jitter(.057))
          face(color,[a,b,[left,y-t-.022,.018],[-left,y+t-.023,.019]],0,.726)
        }
        for(let k of sides){
          box(TRIM,k*(w-.033),e/2,.042,.119,e,.103)
          const edge=k*(w+.024)
          face(CREAM,[[edge,0,.107],[edge-k*.056,.079,.1],[edge-k*.069,e-.06,.108],[edge,e,.107]])
          windowPane(k*w*.628,1.565,.027,.717,1.05,(sign===1&&k<0)||style===2,door)
        }
        windowPane(0,e+.382,.032,.617,.808,sign===1&&style%3!==2,door)
        if(sign===1)porch(door,wide,style===1)
      })
      at(sign*w,0,0,sign*PI/2,()=>{
        for(let k of sides)windowPane(k*.887,1.594,0,.694,1.032,k*sign===1,door)
        box(TRIM,0,e-.214,.056,2*d,.153,.19)
      })
      for(let i=0;i<5;i++){
        let q=-1.86+i*.93
        bank(sign*(w+.036),.073,q,.368+rand(.366),.891,.152+rand(.274),9)
      }
      bank(sign*1.694,.103,d+1.27,.93,.454,.227,10)
      sprig(sign*1.12,.157,d+1.64,1.48,true)
    }
    roof(w,d,e,h,door)
    box(BRICK,cx,cy-.538,-.356,.476,1.703,.584)
    for(let i=0;i<6;i++)box(0xd58262,cx,cy+.19-i*.172,-.356,.489,.021,.59)
    box(tint(BRICK,.72),cx,cy+.289,-.356,.59,.162,.68)
    box(SNOW,cx,cy+.421,-.356,.622,.108,.713,1)
    box(TIMBER,cx,cy+.48,-.356,.292,.037,.402)
  })
  const {m}=place(house,x,z,a,s,w,d,6)
  const p=point(m,0,0,d+.612)
  block(p[0],p[2],s*(wide?2.096:.994),.658*s,a)
  flues.push(point(m,cx,cy+.51,-.356))
}
cottage(-6.7,-2.36,.53,1.05,0xce5141,0x25515b,0)
cottage(6.82,-3.88,-.53,1.053,0x41908a,0x983a39,1)
cottage(-5.52,-11.05,.11,.852,0xecad57,BLUE,2)
cottage(10.97,1.36,-1.54,.86,0xeabe7d,0x547574,3)
cottage(-10.62,3.95,1.86,.823,0x7cacb8,BLUE,2)
cottage(-4.04,13.1,2.78,1.08,0xe3a95d,0x386260,1)
cottage(5.46,13.36,-2.9,1,0xb9453e,BLUE,2)
const clock=shape(()=>{
  box(TRIM,0,1.94,0,2.18,4.776,2.2)
  for(let s of sides){
    box(SNOW,0,4.32,0,2.56,.22,2.54,1)
    windowPane(0,2.47,s*1.119,.706,1.29,false)
  }
  box(0xb57550,0,5.14,0,1.498,1.684,1.497)
  for(let i=0;i<4;i++)at(0,5.134,0,i*PI/2,()=>{
    bead(CREAM,0,0,.771,.561,.561,.077,12)
    box(INK,0,.182,.86,.052,.374,.04)
    rod(INK,[0,0,.86],[-.155,-.251,.86],.049,.03)
  })
  box(SNOW,0,6,0,1.946,.176,1.94,1)
  tube(0x335b65,0,7.12,0,1.32,2.254,.058,4)
  tube(SNOW,0,7.55,0,.914,1.513,.06,4,1,1)
  bead(GOLD,0,8.312,0,.147)
})
place(clock,-2.96,-15.2,.194,.859,1,1,8.5)
function fence(x,z,X,Z) {
  const a=atan2(z-Z,X-x),d=hypot(X-x,Z-z)
  const count=Math.round(d/.254)
  for(let h of [.257,.647]) {
    let b=[x,ground(x,z)+h,z],e=[X,ground(X,Z)+h,Z]
    rod(0xd1b998,b,e,.066,.066,4)
    rod(SNOW,add(b,[0,.067,0]),add(e,[0,.067,0]),.062,.062,4)
  }
  for(let j=0;j<=count;j++){
    let t=j/count,px=mix(x,X,t),pz=mix(z,Z,t),h=.816+jitter(.038)
    at(px,ground(px,pz),pz,a,()=>{
      if(j===0||j===count) {
        box(TRIM,0,.503,0,.16,1.112,.178)
        bank(0,1.133,0,.187,.185,.063,7)
      }else{
        box(TRIM,0,h/2,.071,.155,h+.092,.075)
        face(TRIM,[[-.077,h+.035,.111],[.077,h+.035,.111],[0,h+.188,.111]])
        face(SNOW,[[-.093,h+.102,.12],[.083,h+.081,.12],[.014,h+.192,.124]],1)
      }
      if(j%3===1)bank(.0,.055,.035,.653,.347,.192+jitter(.085),9)
    })
  }
  block((x+X)/2,(z+Z)/2,d/2,.102,a)
}
const pickets=shape(()=>{
  fence(-8.04,2.258,-5.568,2.066)
  fence(-3.99,1.83,-2.711,.39)
  fence(3.96,-.69,5.979,.34)
  fence(7.46,.875,8.82,1.139)
  fence(-7.36,9.64,-2.05,9.894)
  fence(3.43,9.94,1.063,10.79)
  fence(-2.788,-7.57,-1.549,-9.249)
})
const lamp=shape(()=>{
  shade(0,.04,0,.69,.62)
  tube(BLUE,0,.182,0,.226,.46,.138)
  tube(INK,0,1.3,0,.081,2.26,.058)
  for(let y of [.49,1.994,2.142])tube(0xd69b4c,0,y,0,.101,.062)
  tube(BLUE,0,2.34,0,.131,.159,.333,4)
  tube(GOLD,0,2.74,0,.26,.641,.381,4,1,3)
  for(let s of sides)for(let t of sides){
    rod(INK,[s*.19,2.418,t*.19],[s*.27,3.083,t*.27],.035,.032)
  }
  tube(INK,0,3.09,0,.487,.103,.47,4)
  tube(SNOW,0,3.273,0,.5,.337,.074,4,1,1)
  bead(BLUE,0,3.485,0,.068)
  for(let i=0;i<3;i++)at(0,2.742,0,i*2.094,()=>panel(GOLD,0,0,.278,2.33,2.41,9))
  rod(INK,[-.41,2.1,0],[.41,2.1,0],.04)
  wreath(0,1.895,.086,.234)
  bank(0,.067,0,.388,.358,.132)
})
for(let [x,z] of [[2.64,.949],[-3.19,-5.33],[-6.15,6.39],[3.66,9.01],[8.36,-.05]])place(lamp,x,z,.33,1,.134,0,3.42)
const mail=shape(()=>{
  box(TIMBER,0,.594,0,.143,1.345,.156)
  box(0xa15f44,0,1.029,0,.326,.126,.814)
  rod(TIMBER,[0,.697,0],[0,1.036,.363],.059)
  box(RED,0,1.259,0,.481,.346,.764)
  function arch(c,z,r) {
    const pts=[]
    for(let j=0;j<=8;j++)pts.push([r*cos(j*PI/8),1.369+r*sin(j*PI/8),z])
    face(c,pts)
    return pts
  }
  band(RED,arch(RED,-.382,.24),arch(RED,.382,.24))
  band(SNOW,arch(SNOW,-.399,.294).slice(1,-1),arch(SNOW,.39,.294).slice(1,-1),1)
  box(0x982e2a,0,1.272,.397,.448,.3,.057)
  box(TRIM,0,1.272,.436,.276,.152,.043)
  for(let s of sides)rod(RED,[s*.126,1.342,.46],[0,1.247,.46],.011)
  box(TRIM,.26,1.622,.08,.041,.622,.061)
  box(RED,.26,1.89,-.039,.043,.164,.269)
  bank(0,.072,0,.466,.389,.115)
  sprig(.224,.058,.215,1.192,true)
})
place(mail,-3.616,2.54,.845,1,.225,0,1.96)
function smoke(){
  for(let [i,[x,y,z]] of flues.entries()){
    let last,edge
    const wind=sin(time*.63+i*7)
    for(let j=0;j<=38;j++){
      let t=j/38,a=t*11+wind*.58,b=.24*t
      let p=[x-t*1.49+sin(a)*b*1.8+wind*t*.273,y+t*2.109-b*1.97*cos(a),z+t*.19+b*cos(a)]
      let q=add(p,[.134*cos(a*.6),.045+.148*t,.11*sin(a*.6)],1-t**5)
      if(last)face(j%19<12?0xfff5ee:0xe7e8fa,[last,p,q,edge],6)
      last=p;edge=q
    }
  }
}
function town(focus,goal) {
  show(field,I,false)
  show(brush)
  show(pickets)
  show(grove,I,false)
  for(let {mesh,m,x,z,r,h,y} of things){
    function covers(o){
      let dx=eye[0]-o.x,dz=eye[2]-o.z,u=x-o.x,v=z-o.z
      const t=min(1,(u*dx+v*dz)/(dx*dx+dz*dz))
      if(t<=0)return false
      const radius=r*(r>1?1.78:mesh===maple?11.3:4.32)
      return hypot(u-t*dx,v-t*dz)<radius+.53&&y+h+.48>mix(floorY(o.x,o.z)+.61,eye[1],t)
    }
    if(focus&&(covers(focus)||goal!==origin&&covers(goal)))continue
    show(mesh,m)
  }
  show(hills,I,false)
  show(sky,I,false)
}
