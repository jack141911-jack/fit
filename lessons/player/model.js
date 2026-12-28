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
const pressAngle=q=>-.155+.412*q
const backPlane=-10.95,seatPlane=47.5
// Ease the posterior surface onto the pad, with a smooth transition to free tissue.
function supported(z){
 const d=z-backPlane
 return d<=0?backPlane:d>=1?z:backPlane+d*d*(2-d)
}
function gripAt(s,q){
 if(legsMode)return V(s*29,54,9)
 if(lat)return V(s*34,169-51*q,21)
 if(oh)return V(s*34,133+39*q,12)
 if(row){
  // Rigid suspended levers. The top of the vertical handle is 9 cm above the palm.
  const a=.497-.572*q
  return V(s*28,166-76.2*cos(a),25.68+76.2*sin(a))
 }
 const theta=pressAngle(q)
 return V(s*38,165-65*cos(theta),47+65*sin(theta))
}
function solveArm(s,q){
 const S=press?pressSocket(s,q):V(s*20,110,0),H=gripAt(s,q),axis=H.clone().sub(S),d=axis.length()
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
 box([0,3,6],[9,6,82],metal)
 for(const z of [-33,44])box([0,3,z],[66,6,7],dark)
 bar([0,6,7],[0,44,7],4,silver)
 box([0,44,press?17:9],[34,7,press?45:39],pad)
 if(press){
  restPose(box([0,131,-13.45],[22,24,7.7],pad)).name="HeadPad"
  restPose(box([0,86,backPlane-4.25],[29,65,8.5],pad)).name="BackPad"
  restPose(box([0,94,-20.3],[17,91,2.25],dark))
  restPose(box([0,90,-23],[6,103,6],metal))
  bar([0,40,-10],[0,39,17],3.2,dark)
  bar([0,5,17],[0,40,17],4.3,dark)
 }else if(oh||legsMode){
  if(oh||press){
   box([0,press?130:126,press?-13.3:-16],[20,21,7],pad)
   box([0,119,-22],[6,24,4],metal)
  }
  box([0,81,-16],[29,62,8],pad)
  box([0,63,-22],[7,115,6],metal)
 }
 if(legsMode){
  bar([-29,43,0],[29,43,0],2,metal)
  if(curl)bar([-23,70,33],[23,70,33],6,pad)
  for(const s of [-1,1]){
   bar([s*29,43,0],[s*29,54,0],2,metal)
   if(curl)bar([s*23,70,33],[s*26,45,44],2,metal)
   if(hipMode)bar([0,37,2],[s*9,37,2],3,metal)
  }
 }
 if(row){
  box([0,4,64],[8,7,55],metal)
  box([0,88,87],[7,166,8],metal)
  box([0,173,56],[8,7,69],metal)
  box([0,173,25.68],[90,7,7],metal)
  box([0,94,20],[21,31,7],pad)
  box([0,54,26],[6,99,6],metal)
 }
 if(lat){
  bar([-25,65,33],[25,65,33],5,pad)
  box([0,35,39],[5,60,5],metal)
  box([0,97,91],[7,192,7],metal)
  box([0,192,56],[7,6,76],metal)
  bar([-4,189,21],[4,189,21],6,dark)
  rod(()=>V(0,189,21),q=>V(0,172-51*q,21),.7,silver)
  const cross=(i,q)=>gripAt(i,q).setX(i*25).setY(172-51*q)
  rod(q=>cross(-1,q),q=>cross(1,q),1.6,silver)
  for(const i of [-1,1])rod(q=>cross(i,q),q=>gripAt(i,q).add(V(i*12,-4,0)),1.7,rubber)
 }
 if(press){
  box([0,165,-27],[118,6,8],metal)
  box([0,165,-41],[7,6,32],metal)
  box([0,4,-46],[53,7,36],dark)
  box([0,164,-54],[51,8,15],dark)
  bar([0,8,-54],[0,160,-54],.6,rubber)
  stack.forEach(plate=>{plate.visible=true;plate.position.z=-54})
  for(const s of [-1,1]){
   bar([s*22,6,-54],[s*22,162,-54],3.1,metal)
   bar([s*10,7,-54],[s*10,160,-54],.94,silver)
   box([s*16,3,-30],[6,6,60],dark)
  }
 }
 for(const s of [-1,1]){
  const grip=q=>gripAt(s,q)
  const along=lat?V(s,-1/3,0):press?V(s,0,0):row?V(0,1,0):V(0,0,1)
  const off=n=>q=>grip(q).addScaledVector(along,n)
  rod(off(-9),off(10),1.8,rubber)
  rod(off(9),off(11),2,mint)
  if(lat||legsMode)continue
  if(press){
   // A single rigid bent lever swings about a machined pivot above each grip.
   box([s*56,165,10],[6,6,78],metal)
   bar([s*50,165,47],[s*62,165,47],5.3,dark)
   bar([s*62,165,47],[s*63,165,47],3.4,silver)
   const lever=new T.Group();lever.name="PressPivot"+s;scene.add(lever);lever.position.set(s*56,165,47)
   trace([[0,0,0],[s*5,-9,0],[s*6,-29,0],[s*6,-48,0],[s*4,-61,0],[0,-65,0],[-s*7,-65,0]],2.3,metal,lever)
   bar([-s*7,-65,0],[-s*11,-65,0],2.1,silver,2.1,lever)
   bar([-s*11,-65,0],[-s*12,-65,0],2.25,dark,2.25,lever)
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
   box([s*34,89,-26],[6,172,6],metal)
   box([s*17,4,-26],[35,6,6],dark)
   rod(q=>grip(q).setZ(-26),off(-9),2.6,silver)
  }
 }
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

const fixedJ={sh:V(0,110,0),hip:V(0,55,0),hd:V(0,133,0),forward:V(0,0,1)}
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
 bar([0,45,0],[0,45,64],3.3,metal,2.6,lever)
 bar([0,45,64],[0,7,64],2.6,metal,2,lever)
 bar([0,9,64],[0,-20,64],1.65,steelGrip,1.65,lever)
 for(let y of [-18.5,-17.9,8.1,8.7])bar([0,y,64],[0,y+.23,64],1.76,silver,1.76,lever)
 for(let y of [9,-20])bar([0,y,64],[0,y+1.7,64],2,mint,2,lever)
 lever.children.slice(0,3).forEach(el=>{el.material=metal.clone();el.material.transparent=true;overhead.push(el)})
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
const bases=frameParts.map(o=>o.position.z)
window.changeMode=()=>{time=0;angle=0;anatomy=!rearMode;$('#view').textContent=rearMode?'斜後方 ↻':'斜前方 ↻';avatar?.paint();frameParts.forEach((o,i)=>{let z=bases[i];o.position.z=rearMode?(z<=-33?40-z:z<0?-z+6:z):z})}
let part=7,bad=false,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,angle=0,time=0,last=performance.now()
$('#play').onclick=()=>{$('#play').textContent=(running=!running)?'Ⅱ 暫停':'▶ 播放'}
$('#view').onclick=()=>{angle=(angle+1)%3;$('#view').textContent=(rearMode?['斜後方','背面','俯視']:['斜前方','正面','俯視'])[angle]+' ↻'}
new ResizeObserver(()=>{cam.aspect=stage.clientWidth/stage.clientHeight;cam.updateProjectionMatrix();r.setSize(stage.clientWidth,stage.clientHeight)}).observe(stage)
const labels=press?['斜前方','側面','胸肌特寫','全景']:hipMode?['斜前方','俯視','正面']:pull?['斜後方','側面','斜前方']:['斜前方','側面','正面']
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
  p=.1;target.set(0,lat?99:oh?90:85,lat?18:15)
 }
 if(press){
  a=[.53,1.52,0,.75][angle];p=[.035,.065,.03,.095][angle]
  target.set(0,angle===3?85:angle===2?105:102,angle===1?24:14)
 }
 if(legsMode){
  a=(hipMode?[.44,0,0]:curl?[1.32,1.57,.5]:[1.03,1.57,.31])[angle]
  p=(hipMode?[.48,1.36,.08]:curl?[.02,.09,.3]:[.17,.04,.3])[angle]
  target.set(0,71,hipMode?14:31)
 }
 cam.position.copy(target).add(V(sin(a)*cos(p),sin(p),cos(a)*cos(p)).multiplyScalar((fixed?(legsMode?362:lat?464:oh?427:press?[205,263,193,403][angle]:408):angle===2?(rearMode?380:444):rearMode?397:437)/Math.min(1,cam.aspect)));cam.lookAt(target);r.render(scene,cam)
 $('#track').style.width=(time/50)+'%';$('#phase').textContent=rearMode?(time<2000?'← 吐氣展開 →':'→ 吸氣回前 ←'):time<2000?'→  吐氣夾胸  ←':'←  吸氣打開  →'
 if(fixed)$('#phase').textContent=pull&&time>=2000&&time<2650?'停一下':cues[exercise][time<2000?0:1]
 requestAnimationFrame(tick)
}
window.changeMode();
if(fixed){
 anatomy=press
 const setAngle=()=>{$('#view').textContent=labels[angle]+' ↻'}
 $('#view').onclick=()=>{angle=(angle+1)%labels.length;setAngle()}
 setAngle()
}
if(!running)$('#play').textContent='▶ 播放';
tick(last);