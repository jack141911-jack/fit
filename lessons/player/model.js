const T=THREE,$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],stage=$('#stage'),scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,1,1800),r=new T.WebGLRenderer({antialias:true,alpha:true}),V=(...p)=>new T.Vector3(...p),pi=Math.PI,{sin,cos,sqrt}=Math;
stage.prepend(r.domElement);r.setPixelRatio(Math.min(2,devicePixelRatio));r.outputColorSpace=T.SRGBColorSpace;
Studio.lights(scene)
const [skin,mark,assist,metal,mint,pad,shoe]=Studio.palette
const mat=(color,metalness=0,roughness=.54)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
const dark=mat(0x223844,.24),silver=mat(0xb2c7cd,.58,.32),rubber=mat(0x132831)
function add(g,m,p=[0,0,0],parent=scene){let a=new T.Mesh(g,m);a.position.set(...p);parent.add(a);return a}
function orb(p,d,m=skin,parent){let a=add(new T.SphereGeometry(1,32,24),m,p,parent);a.scale.set(...d);return a}
const up=V(0,1,0)
function align(a,p,q){let v=V(...q).sub(V(...p));a.position.set(...p);a.quaternion.setFromUnitVectors(up,v.normalize());return a}
function bar(p,q,w,m=metal,b=w,parent){let h=V(...p).distanceTo(V(...q)),a=add(new T.CylinderGeometry(b,w,h,32),m,undefined,parent);return align(a,p.map((x,i)=>(x+q[i])/2),q)}
function box(p,d,m){return add(Studio.rounded(...d),m,p)}
// Cross sections perpendicular to the local long axis.
function loft(rows,m=skin){
 let curves=[1,2,3,4].map(i=>new T.SplineCurve(rows.map(a=>new T.Vector2(a[0],a[i]||0))))
 const detail=window.exercise==="press"&&rows[0][0]===47
 let geo=new T.BufferGeometry(),pos=[],idx=[],n=detail?128:48,steps=detail?156:64
 for(let j=0;j<=steps;j++){
 let [a,b,c,d]=curves.map(l=>l.getPoint(j/steps))
 for(let i=0;i<n;i++){let t=i*2*pi/n,k=j*n+i,h=j*n+(i+1)%n;pos.push(c.y+a.y*sin(t),a.x,d.y+b.y*cos(t));if(j)idx.push(k-n,h-n,k,k,h-n,h)}
 }
 if(window.exercise==='press'){
  const uv=[]
  for(let j=0;j<=steps;j++)for(let i=0;i<n;i++)uv.push(i/(n-1),j/steps)
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return add(geo,m)
}
function texture(draw){let c=document.createElement('canvas');c.width=c.height=512;draw(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const shade=texture(c=>{let g=c.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#000d');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,512,512)})
function shadow(x,y,z,w,h){let s=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),[x,y,z]);s.rotation.x=-pi/2}
shadow(0,-.8,0,210,186)
bar([0,-2,0],[0,-1,0],103,dark)
add(new T.RingGeometry(97,97.35,128),metal,[0,-.95,0]).rotation.x=-pi/2
const machineStart=scene.children.length
// Weight stack, carriage, padded seat and paired overhead pivots
box([0,4,-11],[8,7,104],metal);box([0,4,33],[66,6,8],metal);box([0,4,-56],[66,6,9],metal)
box([0,39,-19],[8,72,8],metal);bar([0,6,10],[0,45,10],4,silver);bar([0,7,10],[0,32,10],5,dark);bar([0,31,10],[0,33,10],5.1,mint)
box([0,44,9],[33,7,38],pad);box([0,43,9],[34,1,38],metal)
box([0,83,-14],[25,64,8],pad);box([0,83,-18],[26,64,2],metal)
box([0,165,-27],[11,8,65],metal);box([0,165,0],[44,8,9],metal)
let stack=[]
for(let i=0;i<19;i++)stack.push(box([0,11+i*3.6,-46],[32,3.25,14],i===15?mint:dark))
for(let s of [-1,1]){
 for(let z of [-56,33])box([s*30,3,z],[10,8,12],rubber)
 bar([s*10,7,-46],[s*10,159,-46],1.3,silver)
 bar([s*21,5,-46],[s*21,161,-46],4,metal)
 bar([s*21,160,-46],[s*21,164,-46],4,mint)
 for(let y of [20,40,60,80,100,120,140])bar([s*21,y,-46],[s*21,y+.6,-46],4.1,dark)
 bar([s*20,157,0],[s*20,170,0],6,dark)
 bar([s*20,161,0],[s*20,162,0],6.2,mint)
}
box([0,164,-46],[48,9,14],dark)
bar([0,73,-46],[0,159,-46],.6,rubber)
const frameParts=scene.children.slice(machineStart)
// Fixed-seat variants only. Coordinates in cm, Y up, +Z in front.
const exercise=window.exercise||'', press=exercise==='press',row=exercise==='row',lat=exercise==='lat',oh=exercise==='oh'
const extend=exercise==='extend',curl=exercise==='curl',outward=exercise==='out',hipMode=outward||exercise==='in'
const legsMode=hipMode||extend||curl
const fixed=legsMode||press||row||lat||oh,pull=row||lat
const arms=[],movables=[]
// The upper back stays braced. Rotate seat, spine and head about the shoulder line.
function restPose(part){
 const z=part.position.z,y=part.position.y-110,tilt=-.175
 part.position.set(part.position.x,110+y*cos(tilt)-z*sin(tilt),z*cos(tilt)+y*sin(tilt))
 part.rotateOnWorldAxis(V(1,0,0),tilt)
 return part
}
function rod(a,b,radius,material){
 const mesh=bar([0,0,0],[0,1,0],radius,material)
 function update(q){
  const A=a(q),B=b(q)
  mesh.scale.y=A.distanceTo(B)
  align(mesh,A.clone().lerp(B,.5).toArray(),B.toArray())
 }
 movables.push(update)
 return mesh
}
// Aura G3-S10. Both curved handles rotate on the rear overhead axle.
const pressAngle=q=>.46+.436*q
const auraSteel=mat(0x54565a,.49,.37),auraCover=mat(0x34353a,.22,.46),auraFoam=mat(0x28282b,.03,.76),amber=mat(0xffb524)

const backPlane=-10.95,seatPlane=47.5
// Ease the posterior surface onto the pad, with a smooth transition to free tissue.
function supported(z){
 const d=z-backPlane
 return d<=0?backPlane:d>=1?z:backPlane+d*d*(2-d)
}
function gripAt(s,q){
 if(legsMode)return V(s*29,54,9)
 if(lat)return V(s*34,169-51*q,21)
 if(oh)return V(s*34,137+54*sin(.76*q-.074),54*cos(.76*q-.074)-42)
 if(row){
  // Rigid suspended levers. The top of the vertical handle is 9 cm above the palm.
  const a=.497-.572*q
  return V(s*28,166-76.2*cos(a),25.68+76.2*sin(a))
 }
 const theta=pressAngle(q)
 return V(s*38,181-90*cos(theta),-16+90*sin(theta))
}
const seatTilt=extend?-.29:curl?-.24:0
function recline(v){
 const pivot=V(0,55,0)
 return v.sub(pivot).applyAxisAngle(V(1,0,0),seatTilt).add(pivot)
}
function solveArm(s,q){
 const S=press?pressSocket(s,q):recline(V(s*20,110,0)),H=gripAt(s,q),axis=H.clone().sub(S),d=axis.length()
 axis.normalize()
 // A two-link chain with an elbow pole in the movement plane.
 const pole=legsMode?V(s*.5,0,-1):press?V(s*(.68+.25*q),-.72,-.21):row?V(s*.22,-1,-.55):lat?V(s, -1,-.45):V(s*.78,-1,.04)
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 const a=(d*d+32*32-35*35)/(2*d)
 const E=S.clone().addScaledVector(axis,a).addScaledVector(pole,sqrt(Math.max(0,32*32-a*a)))
 return {S,E,H}
}
if(fixed){
 frameParts.forEach(o=>o.visible=false)
 if(!press){
  box([0,3,6],[9,6,82],metal)
  for(const z of [-33,44])box([0,3,z],[66,6,7],dark)
  bar([0,6,7],[0,44,7],4,silver)
  box([0,44,9],[34,7,39],pad)
 }
 if(press){
  box([0,44,16],[35,7,43],auraFoam)
  box([0,39,14],[32,3,39],auraCover)
  for(const [bottom,top,width] of [[53,66,23],[65,89,31],[88,111,26],[112,137,23]]){
   restPose(box([0,(bottom+top)/2,backPlane-4.25],[width,top-bottom,8.5],auraFoam)).name=bottom===112?'HeadPad':'BackPad'
  }
  restPose(box([0,94,-21],[15,84,4],auraSteel))
  trace([[0,10,-36],[0,31,-24],[0,56,-13],[0,98,-21],[0,133,-27]],3.9,auraSteel)
  bar([0,8,18],[0,40,12],4,silver)
  bar([0,6,19],[0,29,14],5.4,auraSteel)
  bar([0,30,16],[0,30,26],1.4,amber)
  for(const i of [-1,1]){
   bar([i*13,39,28],[i*24,3,35],3.7,auraSteel)
   box([i*24,2,35],[11,4,12],auraFoam)
  }
 }else if(oh){
  for(const [y,h,w] of [[63,24,29],[91,33,32],[119,23,22]]){
   box([0,y,-15-(y-89)*.115],[w,h,9],pad).rotation.x=-.115
  }
  bar([0,5,-6],[0,130,-26],4,metal)
  bar([0,4,19],[0,41,12],4,silver)
  bar([0,21,16],[10,21,16],1.5,amber)
 }else if(legsMode){
  if(extend||curl){
   const padAt=(y,z,w,h,d,material)=>{
    const panel=box(recline(V(0,y,z)).toArray(),[w,h,d],material)
    panel.rotation.x=seatTilt
   }
   padAt(82,-16,31,63,9,pad)
   padAt(82,-22,23,61,3,dark)
   const root=recline(V(0,53,-25)),tip=recline(V(0,110,-25))
   bar(root.toArray(),tip.toArray(),3.6,metal)
   bar([0,4,-29],root.toArray(),4,metal)
   bar([0,36,7],root.toArray(),3.5,metal)
   for(const i of [-1,1])bar([i*12,4,-32],recline(V(i*9,83,-23)).toArray(),2.8,metal)
  }else{
   box([0,64,-16],[31,28,8],pad)
   box([0,96,-16],[30,34,8],pad)
   box([0,82,-21],[20,61,3],dark)
   box([0,63,-22],[7,115,6],metal)
  }
 }
 if(legsMode){
  bar([-29,43,0],[29,43,0],2,metal)
  if(curl)bar([-24,70,33],[24,70,33],2,silver)
  for(const i of [-1,1]){
   if(curl)bar([i*2,70,33],[i*22,70,33],6,pad)
  }
  for(const s of [-1,1]){
   bar([s*29,43,0],[s*29,54,0],2,metal)
   if(curl)bar([s*23,70,33],[s*26,45,44],2,metal)
   if(hipMode)bar([0,37,2],[s*9,37,2],3,metal)
  }
 }
 if(row){
  box([0,4,64],[8,7,55],metal)
  box([0,88,87],[7,166,8],metal)
  trace([[0,155,87],[0,172,81],[0,177,53],[0,173,25]],4,metal)
  box([0,173,25.68],[90,7,7],metal)
  box([0,94,20],[21,31,7],pad)
  bar([0,94,24],[0,94,37],3,silver)
  bar([0,94,36],[0,94,87],4,metal)
  bar([0,94,38],[6,94,38],1.7,mint)
  box([0,54,26],[6,99,6],metal)
 }
 if(lat){
  bar([-26,65,33],[26,65,33],2,silver)
  for(const i of [-1,1])bar([i*3,65,33],[i*24,65,33],6,pad)
  box([0,35,39],[5,60,5],metal)
  box([0,97,91],[7,192,7],metal)
  trace([[0,178,91],[0,192,80],[0,196,44],[0,192,21]],4,metal)
  bar([-4,189,21],[4,189,21],6,dark)
  rod(()=>V(0,189,21),q=>V(0,172-51*q,21),.7,silver)
  const cross=(i,q)=>gripAt(i,q).setX(i*25).setY(172-51*q)
  rod(q=>cross(-1,q),q=>cross(1,q),1.6,silver)
  for(const i of [-1,1])rod(q=>cross(i,q),q=>gripAt(i,q).add(V(i*12,-4,0)),1.7,rubber)
 }
 if(press){
  // Low rounded selector enclosure, open space above it and a swept rear mast.
  stack.forEach(o=>{o.visible=true;o.position.z=99})
  box([0,4,99],[48,7,28],auraCover)
  box([0,63,109],[39,117,4],auraCover)
  box([0,68,86],[37,103,3],auraSteel)
  box([0,111,83],[27,14,2],auraCover)
  bar([0,74,99],[0,133,99],.7,rubber)
  bar([-23,181,-16],[23,181,-16],4.4,auraCover)
  bar([-26,10,-42],[26,10,-42],4,auraSteel)
  for(const i of [-1,1]){
   const u=i*20
   bar([i*10,5,99],[i*10,132,99],1.1,silver)
   box([u,61,99],[4,114,21],auraSteel)
   trace([[u,4,104],[u,103,104],[u,134,101],[u,141,93],[u,133,85],[u,102,82],[u,7,82]],3.8,auraSteel)
   bar([u,4,99],[u,4,106],5,auraCover)
   box([i*23,13,21],[7,8,128],auraSteel)
   box([i*23,13,85],[9,10,10],auraCover)
   trace([[i*23,3,-43],[i*23,118,-43],[i*22,157,-39],[i*20,176,-27],[i*18,181,-16]],4.1,auraSteel)
   box([i*23,2,-43],[12,4,13],auraFoam)
   // Side tie below arm height.
   box([i*23,76,21],[6,9,128],auraSteel)
   for(const y of [13,76])for(const z of [-36,78]){
    box([i*26,y,z],[1,8,13],auraCover)
    for(const dz of [-4,4])bar([i*26,y,z+dz],[i*27,y,z+dz],1,silver)
   }
   for(const z of [-41,81])bar([i*21,76,z],[i*27,76,z],1.5,silver)
   bar([i*20,153,-37],[i*15,176,-15],3.1,auraCover)
   bar([i*17,152,-37],[i*25,152,-37],6,auraCover)
  }
  trace([[-21,132,92],[0,138,92],[21,132,92]],5,auraSteel)
  box([0,128,95],[38,11,19],auraCover)
  for(const i of [-1,1]){
   box([i*22,68,98],[2,101,15],auraCover)
   for(const y of [33,57,97])bar([i*22,y,95],[i*24,y,95],1.3,silver)
   bar([i*22,52,100],[i*25,52,100],2,amber)
  }
  bar([-22,44,64],[22,44,64],3,auraSteel)
  bar([-16,44,64],[16,44,64],12,auraFoam)
  bar([0,13,86],[0,44,64],3.6,auraSteel)
  for(const i of [-1,1])bar([i*15,44,64],[i*17,44,64],11,auraCover)
  bar([0,12,86],[0,12,16],4,auraSteel)
 }
 for(const s of [-1,1]){
  const grip=q=>gripAt(s,q)
  const along=lat?V(s,-1/3,0):press?V(s,0,0):row?V(0,1,0):V(0,0,1)
  const off=n=>q=>grip(q).addScaledVector(along,n)
  if(!press)rod(off(-9),off(10),1.8,rubber)
  if(!press)rod(off(9),off(11),2,mint)
  if(lat||legsMode)continue
  if(press){
   // A single transverse arch. The crown sits below the short central yoke.
   // Coordinates are in the axle frame. Rotation preserves left/right spacing.
   const lever=new T.Group()
   lever.name='AuraPressArm'+s;scene.add(lever)
   lever.position.set(0,181,-16)
   const local=(x,y,z)=>[s*x,y*cos(.46)-z*sin(.46),y*sin(.46)+z*cos(.46)]
   const point=(x,y,z)=>local(x,y-90*cos(.46),z+90*sin(.46))
   bar(local(7,0,0),local(7,-15,21),2.8,auraSteel,2.8,lever)
   bar([s*4,0,0],[s*10,0,0],4.7,auraCover,4.7,lever)
   const arch=trace([local(0,-15,21),local(15,-17,21.5),local(30,-23,23),
    local(43,-34,26),local(52,-49,30),local(57,-66,35),point(60,-5,0)],3.15,auraSteel,lever)
   arch.name='AuraArch'
   bar(point(60,-5,0),point(60,-6,0),3.2,auraCover,3.2,lever)
   // Both grip options are rigidly attached to the same arch.
   const grip=bar(point(59,0,0),point(31,0,0),1.8,auraFoam,1.8,lever)
   grip.name='AuraGrip'
   trace([point(31,0,0),point(29,-1,0),point(28,-3,0),point(28,-16,0)],1.8,auraFoam,lever)
   bar(point(28,-16,0),point(28,-18,0),1.9,silver,1.9,lever)
   bar([s*14,181,-16],[s*23,181,-16],5,auraCover)
   bar([s*23,181,-16],[s*24,181,-16],2,silver)
   movables.push(q=>lever.rotation.x=-pressAngle(q))
  }else if(row){
   const pivot=V(s*41,175,25.68)
   bar([s*36,175,25.68],[s*46,175,25.68],5,dark)
   bar([s*46,175,25.68],[s*47,175,25.68],2.5,mint)
   const tip=q=>off(9)(q).setX(s*41)
   rod(()=>pivot,tip,2.8,metal)
   rod(tip,off(9),1.9,silver)
   box([s*19,-.1,60],[17,2,29],rubber)
   bar([s*19,1,55],[s*19,4,44],2,metal)
  }else{
   if(oh){
    const pivot=V(s*36,137,-51)
    trace([[s*29,4,-41],[s*29,86,-51],[s*29,112,-53],[s*35,128,-51],[s*36,137,-51]],4,metal)
    bar([s*29,4,-41],[0,4,-28],4,metal)
    bar([s*29,92,-51],[0,92,-51],4,metal)
    bar([s*29,137,-51],[0,137,-51],4,dark)
    bar([s*28,137,-51],[s*39,137,-51],12,dark)
    bar([s*39,137,-51],[s*41,137,-51],4,silver)
    rod(()=>pivot,off(-9),3.2,metal)
    rod(off(-9),q=>off(-9)(q).setX(s*51),2.5,metal)
    rod(q=>off(-9)(q).setX(s*42),q=>off(-9)(q).setX(s*54),2,rubber)
    bar([s*29,86,-51],[s*46,73,-47],3,metal)
    continue
   }
   box([s*34,89,-26],[6,172,6],metal)
   box([s*17,4,-26],[35,6,6],dark)
   rod(q=>grip(q).setZ(-26),off(-9),2.6,silver)
  }
 }
}

if(oh){
 bar([0,3,-28],[0,90,-51],4,metal)
 bar([0,92,-51],[0,92,-18],4,metal)
 stack.forEach(o=>{o.visible=true;o.position.x=-82;o.position.z=43})
 for(const side of [-1,1]){
  const x=-82+side*20
  bar([x,4,43],[x,151,43],4,metal)
  bar([-82+side*11,5,43],[-82+side*11,150,43],1,silver)
  box([x,4,43],[11,7,29],rubber)
 }
 trace([[-102,150,43],[-100,163,43],[-82,169,43],[-64,163,43],[-62,150,43]],4,dark)
 box([-82,78,35],[39,149,4],dark)
 bar([-82,4,43],[0,4,5],4,metal)
 bar([-82,73,43],[-46,73,-47],4,metal)
 bar([-46,73,-47],[46,73,-47],4,metal)
 rod(q=>V(-82,78+38*q,43),()=>V(-82,159,43),.8,rubber)
}
// Visible selector tower, carriage, cable return and floor anchors.
if(extend||curl){
 // Aura G3-S71 and G3-S72 have a lateral selector, clear of the backrest.
 const x=extend?-58:-63,z=extend?26:14
 stack.forEach(o=>{o.visible=true;o.position.set(x,o.position.y,z)})
 bar([x,4,z],[0,4,6],4,metal)
 box([x,67,z-10],[42,128,4],dark)
 for(const side of [-1,1]){
  bar([x+side*21,4,z],[x+side*21,121,z],3.6,metal)
  bar([x+side*11,5,z],[x+side*11,132,z],1,silver)
  box([x+side*21,4,z],[11,7,29],rubber)
  bar([side*26,32,47],[side*26,56,47],3,metal)
  bar([side*26,32,47],[0,32,7],3,metal)
 }
 trace([[x-21,121,z],[x-18,134,z],[x-11,140,z],[x,142,z],[x+11,140,z],[x+18,134,z],[x+21,121,z]],4,dark)
 rod(q=>V(x,78+38*q,z),()=>V(x,133,z),.7,rubber)
 bar([x,56,z],[-26,56,47],4,metal)
 box([x,108,z+5],[34,39,6],auraCover)
 box([x,112,z+9],[25,14,2],dark)
 box([x,115,z+10],[16,1,1],silver)
 for(const side of [-1,1]){
  const dx=x+side*21
  trace([[dx,5,z+7],[dx,109,z+7],[dx,121,z+4],[dx,129,z]],2.3,auraCover)
  bar([side*16,41,26],[side*26,6,40],3,auraSteel)
  bar([side*29,54,0],[side*29,54,19],2,rubber)
 }
 if(extend){
  trace([[-37,69,z],[-33,63,43],[-31,56,47]],4,auraSteel)
  bar([-32,56,47],[-27,56,47],12,dark)
  bar([-34,56,47],[-32,56,47],3,amber)
 }else{
  trace([[-40,70,z],[-36,79,23],[-34,80,36],[-27,73,45],[-26,56,47]],3.6,auraSteel)
  bar([-29,55,47],[-26,55,47],10,dark)
 }
 if(curl){
  trace([[-26,56,47],[-26,74,45],[-26,75,33],[26,75,33],[26,56,47]],2.6,metal)
  for(const side of [-1,1])bar([side*23,75,33],[side*23,86,45],2,rubber)
 }else{
  bar([-26,56,47],[-27,49,30],4,metal)
  bar([-27,49,30],[-27,47,26],3,amber)
 }
}
if(fixed&&!press&&!oh&&!extend&&!curl){
 const z=pull?106:-49,top=lat?192:row?173:oh?170:140
 const direction=pull?1:-1
 trace([[-22,top-15,z],[-20,top,z],[0,top+5,z],[20,top,z],[22,top-15,z]],4,dark)
 for(const side of [-1,1]){
  if(oh)trace([[side*22,79,z],[side*32,103,-36],[side*34,122,-26]],3.7,metal)
  if(pull)bar([side*21,top-40,z],[0,top-2,row?78:80],2.8,metal)
  if(hipMode){
   bar([side*9,32,2],[side*25,38,-5],3,metal)
   bar([side*25,38,-5],[side*25,55,12],2.5,metal)
   bar([side*25,55,12],[side*25,55,26],2,rubber)
  }
 }
 if(!press){
  box([0,4,z],[52,7,25],dark)
  box([0,4,(z+6)/2],[8,6,Math.abs(z-6)],metal)
  box([0,top,z],[50,7,16],dark)
  stack.forEach(p=>{p.visible=true;p.position.z=z})
  for(const side of [-1,1]){
   bar([side*22,6,z],[side*22,top,z],3,metal)
   bar([side*10,6,z],[side*10,top,z],1,silver)
   box([side*22,top/2,z+direction*6],[4,top-8,5],dark)
   box([side*22,3,z],[11,6,28],rubber)
  }
  const end=lat?91:row?87:oh?-26:-22
  box([0,top,(end+z)/2],[7,6,Math.abs(end-z)+5],metal)
  if(legsMode)box([0,129,-22],[7,24,6],metal)
  if(oh){
   box([0,170,-26],[73,6,7],metal)
   for(const s of [-1,1]){
    bar([s*34,123,-26],[s*34,176,-26],1.5,silver)
    rod(q=>V(s*34,129+39*q,-26),q=>V(s*34,137+39*q,-26),4.6,dark)
   }
  }
  rod(q=>V(0,78+38*q,z),()=>V(0,top-6,z),.68,rubber)
  bar([0,top-6,z],[0,top-6,end],.7,rubber)
  if(legsMode){
   bar([0,top-6,end],[0,32,end],.7,rubber)
   bar([0,32,end],[0,32,hipMode?2:47],.8,rubber)
   bar([-26,32,hipMode?2:47],[26,32,hipMode?2:47],2.6,metal)
   for(const s of [-1,1]){
    const x=s*(hipMode?9:26),d=hipMode?2:47
    bar([x,32,d],[x,52,d],3,metal)
    bar([x-3,52,d],[x+3,52,d],5,dark)
    bar([x-4,52,d],[x+4,52,d],2,mint)
   }
  }
 }
 for(const s of [-1,1]){
  for(const end of [-33,44])box([s*30,3,end],[10,6,11],rubber)
  box([s*21,top-6,z],[6,4,10],silver)
 }
 bar([-3,top-6,z],[3,top-6,z],5,dark)
 bar([-4,top-6,z],[4,top-6,z],2,silver)
 bar([0,8,7],[0,30,7],5.5,dark)
 bar([0,30,7],[0,32,7],5.8,mint)
 for(const h of [34,37,40])bar([0,h,10],[0,h,11.5],.8,rubber)
}

// Separate the guide channels and the rear guard from the lifted stack.
if(!press&&!oh&&!extend&&!curl){
 const z=fixed?(pull?106:-49):rearMode?86:-46
 const height=fixed?(lat?192:row?173:oh?170:press?165:140):165
 const sign=Math.sign(z)
 for(const side of [-1,1]){
  box([side*19,height/2,z],[2,height-9,15],dark)
  bar([side*18,7,z-sign*8],[side*18,height-5,z-sign*8],.7,silver)
  box([side*21,4,z],[12,7,22],rubber)
  bar([side*20,6,z],[side*20,33,z-sign*1],3,metal)
  bar([side*20,6,z-sign*17],[side*20,34,z],2.5,metal)
  box([side*20,4,z-sign*9],[7,6,24],metal)
 }
 box([0,height/2,z+sign*9],[38,height-8,2],dark)
 for(let k=0;k<5;k++)box([0,height-14-3*k,z+sign*10],[24,1,1],rubber)
 stack.forEach(plate=>{
  const hole=bar([0,0,0],[0,0,1],.77,silver)
  plate.add(hole);hole.position.set(0,0,-sign*7)
 })
}
const selectorPin=bar([0,0,-10],[0,0,10],1.35,press?amber:mint)
stack[15].add(selectorPin)
selectorPin.position.set(0,0,0)
if(!fixed){
 const mirror=rearMode?86:-46
 box([0,4,mirror],[51,7,17],dark)
 box([0,4,mirror/2],[8,7,Math.abs(mirror)],metal)
 box([0,165,mirror/2],[8,6,Math.abs(mirror)],metal)
 for(const side of [-1,1]){
  box([side*22,81,mirror],[4,157,6],metal)
  bar([side*22,6,mirror],[side*22,40,mirror*.75],2.5,metal)
 }
 for(const side of [-1,1]){
  const z=mirror+(rearMode?10:-10)
  trace([[side*24,5,z],[side*24,139,z],[side*21,160,z],[side*9,165,z]],2.8,metal)
  box([side*23,76,mirror],[3,135,19],dark)
  bar([side*23,9,mirror],[side*23,9,0],2.6,metal)
 }
 box([0,166,mirror],[47,7,21],dark)
 // Mount the overhead fly pivots to the crossbar, leaving the backrest reversible.
 for(const s of [-1,1]){
  bar([s*20,155,0],[s*20,166,0],3.8,metal)
  box([s*20,154,0],[10,4,10],dark)
  box([s*20,168,0],[7,3,7],silver)
  bar([s*20,161,0],[s*20,164,0],16,dark)
  for(let n=-4;n<=4;n++){
   const x=s*(20+13*cos(n*.32)),z=13*sin(n*.32)
   bar([x,164,z],[x,164.4,z],1,rubber)
  }
  bar([s*33,164,0],[s*33,168,0],1.6,mint)
 }
 bar([0,9,10],[0,31,10],5,dark)
}

// Hip yaw carries the entire leg. Knee flexion carries shoe and roller together.
const legs=[]
function seatedLeg(s){
 const thigh=new T.Group(),shin=new T.Group()
 scene.add(thigh);thigh.position.set(s*9,56,2)
 thigh.add(shin);shin.position.z=45
 legs.push({thigh,shin})
 orb([0,-43,0],[4,5,6],shoe,shin)
 orb([0,-46,7],[5.4,4,13],shoe,shin)
 orb([0,-49,7],[5.6,1.3,13.5],pad,shin)
 if(hipMode){
  const side=outward?1:-1,x=s*side*10
  const cushion=box([x,0,37],[6,18,15],pad);thigh.add(cushion)
  bar([x,-12,37],[x,0,37],2,metal,2,thigh)
  bar([0,-19,0],[x,-11,37],2.4,metal,2.4,thigh)
  bar([x,-10,37],[x,-52,50],1.9,metal,1.9,thigh)
  const step=box([0,-52,51],[14,3,24],dark);thigh.add(step)
  bar([0,-52,50],[x,-52,50],1.6,mint,1.6,thigh)
 }else{
  const z=extend?10:-10
  bar([-s*9,-34,z],[s*16,-34,z],5.7,pad,5.7,shin)
  bar([s*16,-34,z],[s*16,0,0],2.2,metal,2.2,shin)
  bar([s*14,0,0],[s*19,0,0],4,mint,4,shin)
  if(s===1){
   bar([28,56,47],[32,56,47],14,dark)
   bar([32,56,47],[33,56,47],10,metal)
   bar([33,56,47],[35,56,47],4,mint)
   bar([30,32,47],[30,56,47],3,metal)
   bar([26,32,47],[30,32,47],3,metal)
  }
  bar([s*26,5,34],[s*26,56,47],2.5,metal)
 }
 movables.push(q=>{
  thigh.rotation.y=hipMode?s*(outward?.06+.69*q:.78-.57*q):0
  shin.rotation.x=hipMode?0:-(.05+1.37*(extend?q:1-q))
 })
}

// Press study: warm plaster anatomy against cool, low-reflectance hardware.
{
 scene.children.filter(l=>l.isLight).forEach(l=>{
  l.color.setHex(0xffffff)
  if(l.groundColor)l.groundColor.setHex(0x999999)
 })
 skin.color.setHex(0xdedede);
 const strand=texture(c=>{
  c.fillStyle='#bbbbbb';c.fillRect(0,0,512,512)
  for(let i=0;i<340;i++){
   const x=i*512/340
   c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+24*sin(x*.041),200,x-18*cos(x*.04),322,x,512)
   c.lineWidth=i%51===0?5:1.48
   c.strokeStyle=i%51===0?'#696969':i%2?'#f0f0f0':'#8f8f8f';c.stroke()
  }
 })
 skin.map=strand;skin.bumpMap=strand;skin.bumpScale=.026;
 $('#stage').style.background='radial-gradient(ellipse at center,#fff,#e5e9ea)'
 Object.assign($('.key').style,{color:'#283941',background:'rgba(255,255,255,.94)',borderRadius:'12px',padding:'4px 9px'});$('.key').style.textShadow='none'
 if(press)$('.key').innerHTML='<span>胸大肌</span>'
 skin.roughness=.69
 metal.color.setHex(0x3c444b);pad.color.setHex(0x161c20)
 assist.color.setHex(0xf59849)
 const rim=new T.DirectionalLight(0xfff1de,.78)
 rim.position.set(-60,90,-70);scene.add(rim)
}
const {anatomyMaterial,buildHead,character,gripHand}=Studio.anatomy(scene)
function dressTorso(body){
 const g=body.geometry,p=g.attributes.position,tex=[],colors=[],muscle=[]
 for(let i=0;i<p.count;i++){
  const a=i%128*2*pi/128,y=p.getY(i)
  const u=.5+.47*sin(a)*Math.min(1,.69+.31*Math.max(0,(y-82)/20))
  const band=Math.min(1,Math.max(0,(y-82)/11))*Math.min(1,Math.max(0,(115-y)/9))
  const v=Math.min(.994,Math.max(.036,(y-59+band*3.4)/60))
  tex.push(u,v)
  const d=Math.abs(u-.5),fade=T.MathUtils.smoothstep
  const edge=.59+.076*Math.exp(-d*19)+.153*(d/.46)**4
  const amount=cos(a)>0?fade(d,.004,.028)*(1-fade(d,.385,.455))*fade(v,edge-.02,edge+.02)*(1-fade(v,.89+.045*d,.93+.045*d)):0
  colors.push(1+.43*amount,1-.913*amount,1-.962*amount)
  const bulk=cos(a)>0?fade(d,0,.12)*(1-fade(d,.24,.49))*fade(v,edge-.05,edge+.102)*(1-fade(v,.75,.963)):0
  muscle.push(bulk)
  p.setZ(i,p.getZ(i)+bulk*4.8)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 g.computeVertexNormals();body.material=anatomyMaterial('body')
 body.material.vertexColors=true
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const delta=new T.Float32BufferAttribute(new Float32Array(p.count*3),3)
 muscle.forEach((m,i)=>{
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(z>=0){delta.setXYZ(i,-Math.sign(x)*.72*m,-.19*m,1.25*m);return}
  const blade=Math.exp(-(((Math.abs(x)-10.5)/5.8)**2+((y-104)/8.8)**2))
  p.setZ(i,supported(z-2.15*blade))
 })
 g.computeVertexNormals()
 g.morphTargetsRelative=true;g.morphAttributes.position=[delta];body.updateMorphTargets()
 movables.push(q=>body.morphTargetInfluences[0]=q)
 const clothStart=scene.children.length
 const cloth=mat(0x202127,0,.88)
 loft([[45.5,12,10],[49,17.8,13.4],[58,18.2,14.3],[64,17.1,13.4],[65,16.9,13.3]],cloth)
 loft([[63,17.4,13.8],[65,17.2,13.6],[66,16.95,13.3]],cloth)
 for(const s of [-1,1]){
  const leg=loft([[0,9.9,11],[5,10.7,11.1],[12,10.87,11.32],[17,10.79,11.16],[20,10.6,11.03],[21,9.37,9.55]],cloth)
  align(leg,[s*8,56.14,2],[s*17,52,47])
  const seam=loft([[18.8,10.84,11.26],[19.6,10.8,11.24],[20.1,10.73,11.1]],mat(0x38393d))
  align(seam,[s*8,56.14,2],[s*17,52,47])
 }
 for(const el of scene.children.slice(clothStart)){
  el.name="PressShorts"
  el.position.z+=9.5
  el.updateMatrix()
  const inverse=el.matrix.clone().invert(),toPad=new T.Matrix4().makeRotationX(.175)
  const fromPad=toPad.clone().invert(),origin=V(0,110,0)
  const attr=el.geometry.attributes.position
  for(let i=0;i<attr.count;i++){
   const v=V().fromBufferAttribute(attr,i).applyMatrix4(el.matrix)
   v.y=Math.max(seatPlane,v.y)
   v.sub(origin).applyMatrix4(toPad)
   v.z=supported(v.z)
   v.applyMatrix4(fromPad).add(origin)
   v.y=Math.max(seatPlane,v.y)
   v.applyMatrix4(inverse)
   attr.setXYZ(i,v.x,v.y,v.z)
  }
  el.geometry.computeVertexNormals()
 }
}

const bodyShell=press&&loft([[47,1,1],[50,15,10],[59,17,12],[68,15,10],[76,14,9.7],[84,15,10.8],[94,18.5,12],[103,20.6,12],[110,20,10],[114,14,8],[118,7,6],[121,6,5],[127,6,5]])
if(press){
 const start=scene.children.length
 buildHead()
 for(const part of scene.children.slice(start))restPose(part)
 dressTorso(bodyShell);restPose(bodyShell)
}
for(let s of [-1,1]){
 if(press){
 const neckStart=scene.children.length
 orb([s*9,113,-2],[10,3.7,6]).rotation.z=-s*.31
 if(press){
 // Sternocleidomastoid follows the neck into the clavicle.
 trace([[s*5.7,125,2],[s*4.8,119,4],[s*1.5,114,8.2]],.76,skin)
 }else for(let i=0;i<4;i++)orb([s*4.2,91.4-i*6.3,8.6-i*.49],[5.35,4.45,2.69]).rotation.z=-s*.08
 trace([[s*6.4,127,-1],[s*5.7,121,2],[s*2,114,8]],.60,skin)
 trace([[s*1,113,8.15],[s*8,114,7.4],[s*14,114,5.3],[s*20,114,4]],1.1,skin)
 if(!press)orb([s*10,80,4.4],[3.7,12,4.6]).rotation.z=-s*.17
 if(press){
  for(const part of scene.children.slice(neckStart))restPose(part)
  const legMat=anatomyMaterial('leg')
  const leg=loft([[0,8,8],[9,10.2,10.2],[22,10,10.35],[30,9.1,9.4],[37,7.3,7.85],[44,6.5,6.55],[47,6.25,6.42],[50,5.93,6.1],[54,5.84,5.95],[60,6.1,6.1],[66,5.82,5.16],[76,4.15,4.2],[85,3.2,3.5],[90,3.56,3.65]],legMat)
  const geo=leg.geometry,p=geo.attributes.position,uv=geo.attributes.uv
  // Wrap the quadriceps and tibial surface continuously around the flexed knee.
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),x=p.getX(i),z=p.getZ(i),u=i%48*2*pi/48
   const f=T.MathUtils.smoothstep(y,36,56),theta=.09+1.44*f
   const d=y-46,k=Math.max(-10,Math.min(10,d)),t=(k+10)/20
   const yy=52-.09*Math.min(d,-10)-10*t*t-.96*Math.max(0,d-10)
   const zz=57+Math.min(d,-10)+20*t-10*t*t+.04*Math.max(0,d-10)
   p.setXYZ(i,s*(8+9*Math.min(1,y/46)+2*Math.max(0,d)/44)+x,yy+z*cos(theta),zz+z*sin(theta))
   uv.setXY(i,.5+.475*sin(u),1-y/92)
  }
  // Start the exposed thigh under the hem. The cloth covers the hip joint.
  geo.setDrawRange(8*48*6,geo.index.count-8*48*6)
  geo.computeVertexNormals()
  orb([s*19,7,60],[4.5,5.6,6.5],shoe)
  orb([s*20,4.6,67],[5.7,4.3,14],shoe).rotation.y=s*.12
  orb([s*20,1.6,67],[5.9,1.6,14.2],pad).rotation.y=s*.12
  continue
 }
 }
 if(legsMode){seatedLeg(s);continue}
 orb([s*19,7,53],[4.3,5.6,6],shoe)
 orb([s*20,4.7,60],[5.6,4.2,13.6],shoe).rotation.y=s*.12
 orb([s*20,1.6,60],[5.8,1.6,14],pad).rotation.y=s*.12
}
if(press){
 // Sculpt the abdominal wall continuously, with a shallow midline and costal ridges.
 const geo=bodyShell.geometry,pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=Math.abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i)
  if(z<=0)continue
  const bell=(t,w)=>Math.exp(-(t*t)/(w*w))
  let relief=0
  for(let j=0;j<4;j++)relief+=bell(x-4,3.85)*bell(y-90.5+j*6.55,3.45)*1.4
  for(let j=0;j<4;j++)relief+=.78*bell(x-13+j*.85,3.35)*bell(y-95+j*3.6-(x-13)*.62,1.8)
  pos.setZ(i,z+relief-.32*bell(x,1.1)*bell(y-81,14))
 }
 geo.computeVertexNormals()
}
// Thoracic rig in the inclined backrest's coordinate frame. The arm IK
// starts at the glenoid sockets, not at independent animated shoulder points.
function bindPressSpine(body){
 const bone=(parent,name,x,y,z)=>{
  const b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);return b
 }
 const lower=bone(body,'ThoracicLower',0,81,-6)
 const upper=bone(lower,'ThoracicUpper',0,17,0)
 const ribs=bone(upper,'RibCage',0,-6,0)
 const blades=[-1,1].map(s=>bone(upper,s<0?'ScapulaL':'ScapulaR',s*10,6,-3))
 const sockets=blades.map((b,i)=>bone(b,i?'GlenoidR':'GlenoidL',(i?1:-1)*9.4,5.5,9))
 const bones=[lower,upper,ribs,...blades]
 body.updateWorldMatrix(true,true)
 const localInverse=body.matrixWorld.clone().invert()
 const bind=bones.map(b=>b.matrixWorld.clone().invert().multiply(body.matrixWorld))
 const transforms=bones.map(()=>new T.Matrix4())
 const geo=body.geometry,p=geo.attributes.position,rest=p.array.slice()
 const weights=[],smooth=T.MathUtils.smoothstep
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(y<=78||y>=120)continue
  const influence=smooth(y,78,87)*(1-smooth(y,113,120))
  const blade=smooth(Math.abs(x),3,13)*smooth(y,90,104)*(1-smooth(z,2,11))
  const rib=(1-blade)*smooth(z,-9,1)*(1-smooth(y,101,115))
  const spine=smooth(y,89,103)
  weights.push([i,x<0?3:4,influence,blade,rib,spine])
 }
 const v=V(),a=V(),b=V(),result=V()
 let lastQ=-1,lastAir=-1
 function pose(q,air){
  if(lastQ===q&&lastAir===air)return
  lastQ=q;lastAir=air
  const glide=q*q*(3-2*q)
  lower.rotation.x=.009*(.5-air)
  upper.rotation.x=.012*(q-.5)
  ribs.scale.set(1+.034*air,1+.009*air,1+.043*air)
  ribs.position.y=-6+.33*air
  for(let i=0;i<2;i++){
   const sign=i?1:-1,b=blades[i]
   b.position.set(sign*(10+.48*glide),6-.09*glide,-3+.08*glide)
   b.rotation.set(0,-sign*.035*glide,sign*.018*glide)
  }
  lower.updateMatrixWorld(true)
 }
 function deform(q){
  const phase=time<2000?time/2000:(5000-time)/3000
  pose(q,.5+.5*cos(pi*phase))
  for(let k=0;k<bones.length;k++)transforms[k].multiplyMatrices(localInverse,bones[k].matrixWorld).multiply(bind[k])
  // Blend in local space before adding the pectoral contraction morph.
  for(const [i,k,w,blade,rib,spine] of weights){
   v.fromArray(rest,3*i)
   result.copy(a.copy(v).applyMatrix4(transforms[0])).lerp(b.copy(v).applyMatrix4(transforms[1]),spine)
   result.multiplyScalar(1-blade-rib)
   if(blade)result.addScaledVector(a.copy(v).applyMatrix4(transforms[k]),blade)
   if(rib)result.addScaledVector(a.copy(v).applyMatrix4(transforms[2]),rib)
   result.lerp(v,1-w)
   // Tangential glide is free, but no penetration or lift at the braced patches.
   if(v.z<0)result.z=Math.max(backPlane,v.z+(result.z-v.z)*smooth(v.z,backPlane,backPlane+2))
   p.setXYZ(i,result.x,result.y,result.z)
  }
  p.needsUpdate=true;geo.computeVertexNormals()
 }
 movables.push(deform)
 return (s,q)=>{
  if(q!==lastQ)pose(q,1-q)
  return sockets[s>0?1:0].getWorldPosition(V())
 }
}
const pressSocket=press?bindPressSpine(bodyShell):null

let seed=47,rand=()=>((seed=seed*16807%2147483647)/2147483647)
const fiber=texture(c=>{
 let g=c.createLinearGradient(0,0,512,0)
 for(let [n,col] of [[0,'#853632'],[.08,'#cc4438'],[.38,'#f5604d'],[.78,'#d4402b'],[.96,'#ed8560'],[1,'#ffb899']])g.addColorStop(n,col)
 if(press){
 g=c.createLinearGradient(0,0,512,0)
 for(const [x,col] of [[0,'#9e3336'],[.045,'#db4645'],[.34,'#ee5350'],[.72,'#cf3036'],[.91,'#e67762'],[1,'#ffdfb9']])g.addColorStop(x,col)
 }
 c.fillStyle=g;c.fillRect(0,0,512,512)
 for(let j=0;j<570;j++){
 let y=rand()*570-40,k=rand()
 c.beginPath();c.moveTo(-1,y)
 c.bezierCurveTo(157,y+19+rand()*9,355,y-22+rand()*8,514,y+rand()*4)
 c.lineWidth=.45+rand()*1.85;c.strokeStyle=k<.53?'rgba(80,8,6,.39)':'rgba(255,217,169,.33)';c.stroke()
 }
})
const upperPec=mat(0xff5155,0,.46),pec=mat(0xf24449,0,.42),delt=mat(0xffa142,0,.44)
for(const m of [upperPec,pec]){if(press)m.color.setHex(m===pec?0xffc4b7:0xffb5a3);m.map=fiber;m.bumpMap=fiber;m.bumpScale=.034}
const steelGrip=mat(0x45505a,.27,.53)
const knurl=texture(c=>{
 c.fillStyle='#777';c.fillRect(0,0,512,512);c.strokeStyle='#ccc';c.lineWidth=2
 for(let j=-512;j<=1024;j+=16){c.beginPath();c.moveTo(j,0);c.lineTo(j-512,512);c.moveTo(j,0);c.lineTo(j+512,512);c.stroke()}
})
knurl.wrapT=T.RepeatWrapping;knurl.repeat.y=3
steelGrip.map=knurl;steelGrip.bumpMap=knurl;steelGrip.bumpScale=.055

const fixedJ={sh:recline(V(0,110,0)),hip:V(0,55,0),hd:recline(V(0,133,0)),forward:V(0,0,1).applyAxisAngle(V(1,0,0),seatTilt)}
function fixedTone(...names){
 const [main,assist]=row?[['midback'],['lats','biceps','reardelt']]:lat?[['lats'],['midback','biceps']]:oh?[['frontdelt','sidedelt'],['triceps']]:extend?[['quads'],[]]:curl?[['hams'],['calves']]:hipMode?[outward?['abductors','glutes']:['adductors'],[]]:rearMode?[['reardelt'],['midback']]:[['chest'],['frontdelt']]
 return names.some(n=>main.includes(n))?1:names.some(n=>assist.includes(n))?2:0
}
const avatar=press?null:character(fixedTone)
function updateFixed(q){
 for(const s of [-1,1]){
  const k=s===1?'':'2',leg=legsMode?legs[s===1?1:0]:null
  fixedJ['h'+k]=leg?leg.thigh.position:V(s*8,55,2)
  fixedJ['kn'+k]=leg?leg.shin.getWorldPosition(V()):V(s*17,51,47)
  fixedJ['an'+k]=leg?leg.shin.localToWorld(V(0,-43,0)):V(s*19,9,52)
 }
 avatar.update(fixedJ,q)
}

let anatomy=true,rig=[],points={},focus=[],scaps=[],thumbs=[],wrists=[]
const cue=new T.MeshBasicMaterial({color:0x76ffda,depthTest:false,transparent:true,opacity:.94})
function trace(path,radius,material,parent=scene){
 let curve=new T.CatmullRomCurve3(path.map(p=>V(...p)))
 return add(new T.TubeGeometry(curve,32,radius,12,false),material,undefined,parent)
}
function line(width=.32){
 let a=bar([0,0,0],[0,1,0],width,cue);a.renderOrder=9
 return (p,q,show)=>{a.visible=show;if(show){align(a,p.clone().lerp(q,.5).toArray(),q.toArray());a.scale.y=p.distanceTo(q)}}
}
const axes=[line(),line(),line(),line()]
const paths=[]
for(let s of [-1,1]){
 let path=trace(Array.from({length:30},(_,i)=>{let a=1.21-1.43*i/29;return [s*(20+64*sin(a)),103,64*cos(a)]}),.32,cue)
 path.renderOrder=8;paths.push(path)
}

function chest(){
 let g=new T.PlaneGeometry(1,1,48,40);g.getAttribute('position').setUsage(T.DynamicDrawUsage)
 g.clearGroups();g.addGroup(0,48*12*6,0);g.addGroup(48*12*6,48*28*6,1);let a=add(g,[upperPec,pec]);a.frustumCulled=false;return a
}
// One continuous skin through the deltoid, upper arm, elbow and forearm.
// Bind space +Y runs from glenoid to palm. The middle bone preserves elbow volume.
function bindPressArm(side,hand){
 const root=new T.Bone(),humerus=new T.Bone(),hinge=new T.Bone(),radius=new T.Bone(),wrist=new T.Bone()
 root.add(humerus);humerus.add(hinge,radius);radius.add(wrist)
 hinge.position.y=radius.position.y=32;wrist.position.y=35
 const skeleton=new T.Skeleton([root,humerus,hinge,radius,wrist])
 const geom=new T.BufferGeometry(),pos=[],uv=[],index=[],weights=[],joints=[],tints=[]
 const sections=[[-7.6,.1,.1],[-6,4.4,4.8],[-3,6.8,7.1],[1,7.7,7.9],[5,7.3,7.2],[10,6,6.25],[16,5.8,6.4],[21,5.55,5.8],[27,4.5,4.45],[30,4.24,3.94],[32,4.35,3.95],[35,4.45,4.28],[40,4.65,4.8],[44,4.32,4.47],[51,3.45,3.62],[58,2.73,2.45],[61,2.93,2.3],[64,2.6,2.25],[66,.6,.6]]
 const curves=[1,2].map(k=>new T.SplineCurve(sections.map(r=>new T.Vector2(r[0],r[k]))))
 const N=64,M=144,gauss=(x,w)=>Math.exp(-(x*x)/(w*w))
 for(let j=0;j<=M;j++){
  const [{x:y,y:width},{y:depth}]=curves.map(c=>c.getPoint(j/M))
  const mix=T.MathUtils.smoothstep(y,25,32),fore=T.MathUtils.smoothstep(y,32,39)
  for(let i=0;i<=N;i++){
   const a=2*pi*i/N,d=cos(a),b=sin(a)
   const flex=gauss(y-17,7)*Math.max(0,d)**3
   const triceps=gauss(y-15,9)*Math.max(0,-d)**2
   const ridge=gauss(y-41,8)*cos(3*a+.095*y)
   const groove=gauss(y-14,9)*gauss(d-.45,.16)
   const r=1.04+.19*flex+.105*triceps+.068*ridge-.073*groove+(.093+.046*cos(3*a))*gauss(y-4,6)
   pos.push(width*b*r,y,depth*d*r-.61*gauss(y-32,3))
   const tint=1.05-.24*groove-.1*Math.max(0,-ridge)
   tints.push(tint,tint,tint);uv.push(.5+.48*sin(a+.44*side),1-(y+7.6)/74)
   joints.push(1,2,3,0);weights.push(1-mix,mix-fore,fore,0)
   const k=j*(N+1)+i
   if(j&&i)index.push(k-N-2,k-N-1,k,k-N-2,k,k-1)
  }
 }
 for(const [key,data,n] of [['position',pos,3],['uv',uv,2],['color',tints,3],['skinWeight',weights,4]])geom.setAttribute(key,new T.Float32BufferAttribute(data,n))
 geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));geom.setIndex(index);geom.computeVertexNormals()
 const material=anatomyMaterial("arm");material.vertexColors=true
 const mesh=new T.SkinnedMesh(geom,material);mesh.name=side===1?"PressArmR":"PressArmL"
 mesh.add(root);mesh.bind(skeleton);mesh.frustumCulled=false;scene.add(mesh)
 wrist.add(hand)
 const orient=(axis,normal)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(normal,axis,normal.clone().cross(axis)))
 return q=>{
  const {S,E,H}=solveArm(side,q)
  const upper=E.clone().sub(S).normalize(),lower=H.clone().sub(E).normalize()
  const normal=upper.clone().cross(lower).normalize()
  const A=orient(upper,normal),B=orient(lower,normal)
  root.position.copy(S);humerus.quaternion.copy(A)
  radius.quaternion.copy(A).invert().multiply(B)
  hinge.quaternion.identity().slerp(radius.quaternion,.5)
  const z=lower,y=V(-side,0,0)
  y.addScaledVector(z,-y.dot(z)).normalize()
  wrist.quaternion.copy(B).invert().multiply(orient(y,y.clone().cross(z)))
 }
}

const overhead=[],levers=[]
for(let s of [-1,1]){
 const {hand,palm,thumb}=gripHand(s)
 if(press){
  palm.scale.set(1.065,1.17,1.05)
  rig.push(bindPressArm(s,hand))
  continue
 }
 let shoulder=[s*20,110,0]
 thumbs.push(thumb)
 let scap=trace([[s*5,106,-10.6],[s*11,110,-9],[s*17,109,-6.7],[s*13,102,-10],[s*8,93,-10.4],[s*5,106,-10.6]],.39,cue)
 scap.renderOrder=8;scaps.push(scap)
  let lever=new T.Group();scene.add(lever);levers.push(lever);lever.position.set(...shoulder)
 orb([0,45,64],[3.1,3.1,3.1],metal,lever)
 trace([[0,45,0],[0,45,22],[0,48,31],[0,48,55],[0,45,64]],3,metal,lever)
 trace([[0,45,64],[0,36,62],[0,19,69],[0,7,64]],2.4,metal,lever)
 bar([0,4,64],[-s*14,4,64],1.6,rubber,1.6,lever)
 bar([0,9,64],[0,-20,64],1.65,steelGrip,1.65,lever)
 for(let y of [-18.5,-17.9,8.1,8.7])bar([0,y,64],[0,y+.23,64],1.76,silver,1.76,lever)
 for(let y of [9,-20])bar([0,y,64],[0,y+1.7,64],2,mint,2,lever)
 lever.children.slice(0,3).forEach(el=>{el.material=metal.clone();el.material.transparent=true;overhead.push(el)})
 if(!fixed){
  bar([-4,45,64],[4,45,64],4.2,dark,4.2,lever)
  bar([-4.3,45,64],[4.3,45,64],2.1,silver,2.1,lever)
  bar([0,4,64],[-s*13,4,64],1.75,rubber,1.75,lever)
  bar([-s*13,4,64],[-s*15,4,64],2,silver,2,lever)
 }
 if(fixed){
  lever.visible=false
 }
 rig.push(q=>{
 if(legsMode)q=0
 let bend=bad&&part===6?.022:.235
 shoulder[1]=110+(bad&&part===3?6:0)
 let a=rearMode?.03+1.36*q:1.21-1.43*q,b=a+bend,c=a-bend,L=32/cos(bend)
 let e=[s*(20+L*sin(b)),104+(shoulder[1]-110)*.5,L*cos(b)],h=[s*(20+64*sin(a)),103,64*cos(a)]
 lever.rotation.y=s*a;hand.position.set(...h);hand.rotation.y=s*c
 thumb.rotation.x=bad&&part===4?-.77:0
 if(fixed){
  const pose=solveArm(s,q)
  if(seatTilt)shoulder=pose.S.toArray()
  e=pose.E.toArray();h=pose.H.toArray()
  hand.position.copy(pose.H)
  const y=press||lat?V(-s,0,0):row?V(0,1,0):V(0,0,-1)
  const z=pose.H.clone().sub(pose.E)
  z.addScaledVector(y,-y.dot(z)).normalize()
  hand.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))
  b=.2
 }
 let H=V(...h),E=V(...e),S=V(...shoulder),W=H.clone().lerp(E,.18)
 if(bad&&part===5){W.x+=s*3.9;hand.rotation.y-=s*.64}
 if(s===1){points={H,E,S,W,A:V(11,105,15),B:V(0,78,0),F:V(19,6,60)}}
 scap.visible=part===3;scap.position.y=shoulder[1]-110;scap.position.x=s*q*1.7;scap.rotation.z=s*q*.012

 const k=s===1?'':'2'
 fixedJ['s'+k]=S;fixedJ['el'+k]=E;fixedJ['ha'+k]=H
 })
}

let speed=1;$("#speed").onclick=()=>{speed=speed===1?.5:1;$("#speed").textContent=speed+"×"};
const orbit=Studio.orbit(stage)
const bases=frameParts.map(o=>o.position.z)
window.changeMode=()=>{time=0;angle=0;anatomy=!rearMode;$('#view').textContent=rearMode?'斜後方 ↻':'斜前方 ↻';avatar?.paint();frameParts.forEach((o,i)=>{let z=bases[i];o.position.z=rearMode?(z<=-33?40-z:z<0?-z+6:z):z})}
let part=7,bad=false,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,angle=0,time=0,last=performance.now()
$('#play').onclick=()=>{$('#play').textContent=(running=!running)?'Ⅱ 暫停':'▶ 播放'}
$('#view').onclick=()=>{orbit.reset();angle=(angle+1)%3;$('#view').textContent=(rearMode?['斜後方','背面','俯視']:['斜前方','正面','俯視'])[angle]+' ↻'}
new ResizeObserver(()=>{cam.aspect=stage.clientWidth/stage.clientHeight;cam.updateProjectionMatrix();r.setSize(stage.clientWidth,stage.clientHeight)}).observe(stage)
const labels=press?['全景','側面','正面','胸肌特寫']:hipMode?['斜前方','俯視','正面']:pull?['斜後方','側面','斜前方']:['斜前方','側面','正面']
const cues={extend:['吐氣伸膝','吸氣放下'],curl:['吐氣勾回','吸氣回伸'],out:['吐氣打開','吸氣回收'],in:['吐氣內夾','吸氣打開'],press:['吐氣推胸','吸氣收回'],lat:['吐氣下拉','吸氣回伸'],row:['吐氣後拉','吸氣回伸'],oh:['吐氣上推','吸氣放下']}
const seek=document.querySelector('#seek')
const period=5000
seek.oninput=()=>{
 running=false
 time=Math.min(.99999,Math.max(0,Number(seek.value)/1000))*period
 document.querySelector('#play').textContent='▶ 播放'
}
function tick(now){
 seek.value=Math.round(time/period*1000)
 if(running)time=(time+speed*Math.min(now-last,100))%5000
 last=now
 let q=.5-.5*cos(pi*(time<2000?time/2000:(5000-time)/3000))
 if(fixed){
  const t=press?(time<1950?time/1950:Math.min(1,(5000-time)/2840)):time<2000?time/2000:Math.max(0,(5000-time)/(pull?2350:3000))
  q=.5-.5*cos(pi*Math.min(1,t))
  movables.forEach(f=>f(q))
 }
 rig.forEach(f=>f(q));if(avatar)updateFixed(q);paths.forEach(o=>o.visible=false);axes.forEach(a=>a(points.S,points.E,false))
 stack.forEach((el,j)=>el.position.y=11+j*3.6+(j>=15?q*38:0))
 overhead.forEach(o=>o.material.opacity=angle===2?.07:1)
 let a=rearMode?[2.55,pi,3.08][angle]:[.54,0,.06][angle],p=[.21,.09,1.24][angle],target=V(0,angle===2?103:91,angle===2?26:13)
 if(fixed){
  a=(pull?[2.48,1.5,.58]:[.74,1.5,0])[angle]
  if(oh)a=[0.87,1.57,0][angle]
  p=oh?.043:.1;target.set(0,lat?99:oh?90:85,lat?18:row?35:15)
 }
 if(press){
  a=[.84,1.57,0,.12][angle];p=[.095,.065,.03,.035][angle]
  target.set(0,angle===3?105:92,angle===3?14:31)
 }
 if(legsMode){
  a=(hipMode?[.44,0,0]:curl?[.92,1.57,0]:[.84,1.57,0])[angle]
  p=(hipMode?[.48,1.36,.08]:curl?[.16,.09,.1]:[.17,.04,.1])[angle]
  target.set(hipMode||angle===1?0:-18,71,hipMode?14:31)
 }
 a+=orbit.yaw
 cam.position.copy(target).add(V(sin(a)*cos(p),sin(p),cos(a)*cos(p)).multiplyScalar((orbit.yaw&&angle!==3?Math.max(press?495:460,lat?510:0):(fixed?(legsMode?393:lat?484:oh?447:press?[486,467,482,193][angle]:row?464:408):angle===2?(rearMode?380:444):rearMode?397:437))/Math.min(1,cam.aspect)));cam.lookAt(target);r.render(scene,cam)
 $('#track').style.width=(time/50)+'%';$('#phase').textContent=rearMode?(time<2000?'← 吐氣展開 →':'→ 吸氣回前 ←'):time<2000?'→  吐氣夾胸  ←':'←  吸氣打開  →'
 if(fixed)$('#phase').textContent=pull&&time>=2000&&time<2650?'停一下':cues[exercise][time<2000?0:1]
 requestAnimationFrame(tick)
}
window.changeMode();
if(fixed){
 anatomy=press
 const setAngle=()=>{$('#view').textContent=labels[angle]+' ↻'}
 $('#view').onclick=()=>{orbit.reset();angle=(angle+1)%labels.length;setAngle()}
 setAngle()
}
if(!running)$('#play').textContent='▶ 播放';
tick(last);