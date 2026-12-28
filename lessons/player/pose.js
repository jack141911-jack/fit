// Body-only spatial reference. Angles are measured from the downward vertical.
// The two-dimensional lesson remains authoritative for machine-specific setup.
const T=THREE,V=(...a)=>new T.Vector3(...a),rad=Math.PI/180,Y=V(0,1,0),Z=V(0,0,1)
const lesson=window.poses[window.poseKey],{x,from,to,anchor,p,s,labels}=lesson
const match=r=>r.test(x),fixedHold=match(/^(side-)?plank$/),cycle=match(/bike|halo|treadmill|elliptical|climber|stepper|farmers-carry|battle-rope/)

const dir=(angle,len,width=0)=>V(width,-Math.cos(angle*rad)*len,Math.sin(angle*rad)*len)
const sum=(a,b)=>a.clone().add(b),mid=(a,b,q=.5)=>a.clone().lerp(b,q)
const sit={th:89,sh:0},base={T:180,th:4,sh:-4,ua:3,fa:12,ft:90}
// Separate holds for the get-up avoid inventing a straight-line leg sweep.
const getUp=x==='turkish-get-up',jump=x==='box-jump'
const phases=['躺姿舉直','手肘支撐','手掌支撐','半跪','站立','退回半跪','坐回地面','手肘支撐']
const stageOf=t=>Math.min(7,Math.floor(t*8))
function keyPose(t){
 if(getUp){
  const index=[0,1,2,3,4,3,2,1][stageOf(t)]
  const a={...base,T:[270,247,216,174,180][index],ua:180,fa:180,ua2:[-87,-22,-22,8,3][index],fa2:[-87,82,-22,3,6][index]}
  if(index<3)Object.assign(a,{H:240-index*20,th:148,sh:22,th2:90,sh2:90,ft2:180})
  if(index===3)Object.assign(a,{th:89,sh:0,th2:0,sh2:-90,ft2:-90})
  return a
 }
 const smooth=v=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,v)))
 const load=smooth(t/.21)-smooth((t-.21)/.12)
 const land=smooth((t-.33)/.14)-smooth((t-.57)/.22)
 const arms=smooth((t-.21)/.12)-smooth((t-.57)/.22)
 return {...base,T:179-37*load-32*land,th:4+60*load+72*land,sh:-4-22*(load+land),ua:5-55*load+65*arms,fa:9-49*load+78*arms}
}
function angles(q){
 if(from){
  const r={...from}
  for(const [k,v] of Object.entries(to))if(typeof v==='number')r[k]=(from[k]??({H:from.T,ft2:from.ft,c:0,ul:1,fl:1}[k]??v))*(1-q)+q*v
  return r
 }
 const a={...base}
 if(match(/^(super-fly|pec-fly|machine-lateral|lateral-raise|gripper|[a-z]+-wrist|wrist|torso-rotation|[a-z]+ductor-machine)/))Object.assign(a,sit)
 if(match(/shrug|lateral-raise|rear-fly|pull-apart|upright-row|rotation|pallof|pec-fly|super-fly|hip-abduction|hip-adduction|side-bend|halo|wrist|gripper|ductor-machine/)){
  if(match(/wrist|gripper/))Object.assign(a,{ua:17,fa:90,T:161})
  if(match(/db-rear/))Object.assign(a,{T:113,H:121,th:24,sh:-8})
  if(match(/kneeling/))Object.assign(a,{th:0,sh:-90,ft:-90})
  return a
 }
 switch(x){
 case 'side-back-extension':return {...a,T:135,H:135,th:-45,sh:-45,ft:45,ua:26,fa:151}
 case 'leg-press-calf-raise':return {...a,T:211,th:105,sh:85,ft:175-31*q}
 case 'russian-twist':return {...a,T:213,th:123,sh:41,ua:54,fa:130}
 case 'oblique-knee-raise':return {...a,th:5+95*q,sh:-10,ua:0,fa:90}
 case 'band-lateral-walk':return {...a,T:165,th:27,sh:-15}
 case 'plank':return {...a,T:100,th:-80,sh:-80,ft:3,ua:0,fa:90}
 case 'side-plank':return {...a,T:101,th:-79,sh:-79,ft:11,ua:0,fa:90}
 case 'foam-rolling':return {...a,T:217,th:82,sh:82,ft:167,ua:-24+30*q,fa:-21+30*q}
 case 'treadmill':return {...a,th:-15+40*q,sh:-34+37*q,th2:25-40*q,sh2:3-37*q,ua:25-50*q,fa:47-45*q,ua2:-25+50*q,fa2:2+45*q}
 case 'elliptical':case 'stair-climber':return {...a,T:169,th:10+56*q,sh:-7-9*q,th2:66-56*q,sh2:-16+9*q,ua:63-45*q,fa:108,ua2:18+45*q,fa2:108}
 case 'upright-bike':case 'recumbent-bike':case 'spin-bike':case 'air-bike':
  return {...a,T:x==='spin-bike'?138:x==='recumbent-bike'?197:162,ua:x==='recumbent-bike'?0:43,fa:x==='recumbent-bike'?11:83}
 case 'rower':{
  const legs=Math.min(1,q*1.65),arms=Math.max(0,(q-.56)/.44)
  return {...a,T:161+33*Math.max(0,Math.min(1,(q-.33)*2)),th:145-58*legs,sh:4+63*legs,ft:130,ua:85-112*arms,fa:86}
 }
 default:throw Error('Missing pose '+x)
 }
}
const rack=match(/^(back-squat|front-squat|smith-squat|smith-split-squat|smith-reverse-lunge|barbell-lunge|good-morning|smith-calf-raise)$/)
const rocking=lesson.brand==='HOIST'&&/^(machine-chest-press|incline-machine-press|decline-machine-press|machine-shoulder-press|pec-fly-handle-x|fixed-lat-pulldown|rocking-mid-row|low-back-machine|biceps-curl-back|triceps-overhead-x|seated-dip-machine|leg-extension|seated-leg-curl|lying-leg-curl|adductor-machine|abductor-machine|ab-crunch-machine|lateral-raise-facing-x)$/.test(x)
// Analytic two-link solution. Preserve the preferred bending plane and the
// lengths of both bones when a hand or foot must stay on a support.
function hinge(root,bend,tip,a,b,pole){
 const axis=tip.clone().sub(root),d=Math.max(.001,axis.length())
 axis.divideScalar(d)
 const reach=Math.min(a+b,Math.max(Math.abs(a-b)+.0001,d))
 const normal=pole||bend.clone().sub(root)
 normal.addScaledVector(axis,-normal.dot(axis))
 if(normal.lengthSq()<1e-8)normal.crossVectors(axis,Math.abs(axis.x)<.9?V(1,0,0):Y)
 const l=(a*a-b*b+reach*reach)/(2*reach)
 bend.copy(root).addScaledVector(axis,l).addScaledVector(normal.normalize(),Math.sqrt(Math.max(0,a*a-l*l)))
 tip.copy(root).addScaledVector(axis,reach)
}
function contacts(j,q){
 const smith=window.poseKey.startsWith('smith-machine/')
 const fixedHands=match(/^(assisted-dip|triceps-dip|chest-dip|assisted-pull-up|pull-up|chin-up|hanging-leg-raise|inverted-row|push-up)$/)
 if(!smith&&!fixedHands)return
 const start=joints(0,true)
 if(smith&&x==='smith-hip-thrust'){
  const dz=start.hip.z-j.hip.z
  for(const k of ['hip','h','h2'])j[k].z+=dz
  for(const k of ['','2']){
   const side=k?-1:1
   j['ha'+k]=sum(j.hip,V(side*24,14,0))
   j['tip'+k]=sum(j['ha'+k],V(0,-4,4))
  }
 }else if(smith&&rack){
  const dz=start.ha.z-j.ha.z
  for(const k of ['hip','h','h2','sh','s','s2','hd','el','el2','ha','ha2','tip','tip2'])j[k].z+=dz
 }
 for(const k of ['','2']){
  const sign=k?-1:1
  if(smith&&(rack||x==='smith-hip-thrust')){
   const foot=j['an'+k],toe=j['to'+k],delta=toe.clone().sub(foot)
   hinge(j['h'+k],j['kn'+k],foot,46,44,V(sign*.06,0,1))
   toe.copy(foot).add(delta)
  }
  const h=j['ha'+k],e=j['el'+k],S=j['s'+k],hand=j['tip'+k].clone().sub(h)
  if(fixedHands)h.copy(start['ha'+k])
  else {
   h.z=start['ha'+k].z
   const vertical=Math.sqrt(Math.max(0,64**2-(h.x-S.x)**2-(h.z-S.z)**2))
   h.y=S.y+Math.max(-vertical,Math.min(vertical,h.y-S.y))
  }
  if(smith&&rack)continue
  let pole
  if(match(/dip|push-up|inverted-row/))pole=V(sign*.45,0,-1)
  if(match(/bench|incline-press/))pole=V(sign,0,.65)
  if(match(/hip-thrust/))pole=V(sign*.6,-1,-.5)
  hinge(S,e,h,33,31,pole)
  j['tip'+k].copy(h).add(hand)
 }
}
function joints(t,raw=false){
 const q=.5-.5*Math.cos(2*Math.PI*t),a=getUp||jump?keyPose(t):angles(q),j={hip:V(),sh:dir(a.T,60)}
 if(x==='super-fly')Object.assign(a,{T:222,H:214,th:104,sh:52,ft:115})
 if(lesson.brand==='HOIST'){
  if(x==='fixed-lat-pulldown'){a.T=173+7*q;a.H=a.T}
  if(x==='adductor-machine')a.T=194
  if(x==='abductor-machine')a.T=172
  if(x==='kneeling-glute-kick'){a.T-=7*q;a.H-=7*q}
 }
 j.sh=dir(a.T,60)
 if(x==='bird-dog'){a.T=107;j.sh=dir(a.T,60)}
 const twist=x==='kneeling-torso-rotation'?0:match(/torso-rotation|landmine-rotation|ab-plate-oblique/)?q*.86:x==='russian-twist'?(2*q-1)*.67:0
 const tilt=x==='side-bend'?-.43*q:x==='side-back-extension'?.42*q:0
 const front=dir(a.T-90,1),axis=dir(a.T,1),cross=V(1,0,0)
 const rot=v=>v.applyAxisAngle(axis,twist).applyAxisAngle(front,tilt)
 j.sh.applyAxisAngle(front,tilt)
 j.hd=sum(j.sh,rot(dir(a.H??a.T,24)))
 j.face=rot(dir((a.H??a.T)-90,1))
 j.forward=rot(front.clone())
 for(const sign of [1,-1]){
  const k=sign===1?'':'2',val=n=>a[n+k]??a[n],hand='ha'+k,el='el'+k,ank='an'+k,kn='kn'+k
  let spread=match(/wide-leg|sumo/)?10:match(/squat|deadlift|leg-press/)?5:1
  j['h'+k]=V(sign*9,0,0)
  let upper=dir(val('th'),Math.sqrt(46**2-spread**2),sign*spread),lower=dir(val('sh'),44)
  if(match(/ductor-machine/)){
   let r=x==='abductor-machine'?q:1-q
   upper=dir(90,46).applyAxisAngle(Y,sign*(.1+r*.68))
  }
  if(match(/cable-hip/)&&sign===1)upper=dir(0,46).applyAxisAngle(Z,x==='cable-hip-abduction'?q*.55:.54-.61*q),lower=upper.clone().multiplyScalar(44/46)
  if(x==='band-lateral-walk'){
   const r=sign===1?Math.min(1,q*2):Math.max(0,q*2-1)
   upper.applyAxisAngle(Z,(r-q)*.42+sign*.13);lower.applyAxisAngle(Z,(r-q)*.42)
  }
  if(x==='oblique-knee-raise')upper.applyAxisAngle(Y,q*.45)
  if(match(/bike/)){
   const r=2*Math.PI*t+sign*Math.PI/2,rec=x==='recumbent-bike'
   const y=(rec?-25:-62)+16*Math.sin(r),z=(rec?61:18)+16*Math.cos(r)
   const d=Math.hypot(y,z),angle=Math.atan2(z,-y)+Math.acos((d*d+180)/(92*d))
   upper=dir(angle/rad,46);lower=V(0,y,z).sub(upper)
  }
  j[kn]=sum(j['h'+k],upper);j[ank]=sum(j[kn],lower)
  j['to'+k]=sum(j[ank],dir(val('ft')??(anchor==='an'&&Math.abs(val('sh'))<60?90:val('sh')+90),17))
  let shoulder=sum(j.sh,rot(V(20*sign,match(/shrug/)?q*7:0,0)))
  j['s'+k]=shoulder
  const arm=(ang,len,scale,side)=>dir(ang,len*Math.min(scale,1),side*len*Math.sqrt(Math.max(0,1-scale*scale)))
  let u=arm(val('ua'),33,val('ul')??1,sign),f=arm(val('fa'),31,val('fl')??1,-sign)
  if(match(/lateral-raise|upright-row/)){
   const r=sign*(.09+q*1.38)
   u=dir(6,33).applyAxisAngle(Z,r)
   f=match(/machine|facing/)?dir(89,31):x==='upright-row'?V(-sign*28,-12,6):dir(16,31).applyAxisAngle(Z,r-.09*sign)
  }
  if(match(/super-fly|pec-fly|rear-fly|pull-apart/)){
   const r=(match(/rear-fly|pull-apart/)?q:1-q)*1.49-.26
   u=dir(a.T-90,33).applyAxisAngle(axis,sign*(r+.2))
   f=x==='pec-fly-pad'?dir(180,31):dir(a.T-90,31).applyAxisAngle(axis,sign*(r-.2))
  }
  if(match(/cable-(external|internal)/))f=dir(90,31).applyAxisAngle(Y,sign*(-.53+1.48*(x==='cable-external-rotation'?q:1-q)))
  if(match(/pallof|torso-rotation|russian-twist|landmine-rotation|halo|air-bike/)){
   const r=2*Math.PI*t
   let target=x==='kb-halo'?V(21*Math.sin(r)+sign*6,20-12*Math.cos(r),23*Math.cos(r)):x==='air-bike'?V(sign*18,-12,40+sign*(q-.5)*32):V(sign*4,-9,x==='pallof-press'?21+38*q:x==='landmine-rotation'?56:32)
   const diff=target.sub(V(sign*20,0,0)),d=diff.length(),n=diff.clone().normalize(),pole=V(sign*.6,-1,0)
   pole.addScaledVector(n,-pole.dot(n)).normalize()
   const l=(d*d+128)/(2*d)
   u=n.multiplyScalar(l).addScaledVector(pole,Math.sqrt(Math.max(0,1089-l*l)));f=diff.sub(u)
  }
  if(match(/^cable-fly-|^db-fly/)){
   // Project both links into the transverse plane, with slight elbow flexion.
   const az=sign*(1.31-1.57*q)
   const lift=x==='db-fly'?180:a.ua
   const span=angle=>V(Math.sin(angle),-Math.cos(lift*rad)*Math.cos(angle),Math.sin(lift*rad)*Math.cos(angle))
   u=span(az+sign*.13).multiplyScalar(33)
   f=span(az-sign*.13).multiplyScalar(31)
  }
  if(rack){
   const frontRack=x==='front-squat'
   const delta=dir(a.T-90,frontRack?12:-13,sign*(frontRack?3:17)).addScaledVector(axis,4)
   const n=delta.clone().normalize(),pole=frontRack?front.clone():axis.clone().negate()
   pole.addScaledVector(n,-pole.dot(n)).normalize()
   const l=(delta.lengthSq()+128)/(2*delta.length())
   u=n.multiplyScalar(l).addScaledVector(pole,Math.sqrt(1089-l*l));f=delta.sub(u)
  }
  if(x==='bird-dog'){
   const r=sign===1?q:0
   u=dir(87*r-7*(1-r),33);f=dir(88*r+7*(1-r),31)
  }
  if(match(/^(close-grip-pulldown|underhand-pulldown|lat-pulldown|wide-pulldown|wide-cable-row|seated-cable-row)$/)){
   const width={'close-grip-pulldown':8,'underhand-pulldown':20,'lat-pulldown':34,'wide-pulldown':39,'wide-cable-row':32,'seated-cable-row':9}[x]
   const z=sign*(width-20),dx=z*.5
   u=dir(val('ua'),Math.sqrt(33**2-dx**2),dx)
   f=dir(val('fa'),Math.sqrt(31**2-dx**2),dx)
  }
  if(match(/wrist/))f=dir(90,31)
  if(x==='side-plank'){u=V(0,-33,0);f=sign===1?V(-31,0,0):V(0,-31,0)}
  j[el]=sum(shoulder,rot(u));j[hand]=sum(j[el],rot(f))
  if(x==='decline-machine-press'){
   // Bring the grips together gradually, keeping the elbows below shoulder level.
   j[hand].copy(shoulder).add(V(sign*(13-11*q),-17-8*q,24+34*q))
   hinge(shoulder,j[el],j[hand],33,31,V(sign*.86,-.72,-.32))
   f.copy(j[hand]).sub(j[el])
  }
  j['tip'+k]=sum(j[hand],x==='bird-dog'?V(0,0,7):match(/wrist/)?dir(57+66*(x==='wrist-curl'?q:1-q),11):f.clone().setLength(7))
 }
 if(x==='side-plank'){
  for(const k of ['s','s2','h','h2','kn','kn2','an','an2','to','to2']){
   const v=j[k];v.applyAxisAngle(axis,-Math.PI/2)
  }
  j.face.applyAxisAngle(axis,-Math.PI/2);j.forward.applyAxisAngle(axis,-Math.PI/2)
  for(const k of ['','2']){
   j['el'+k]=sum(j['s'+k],V(0,k?33:-33,0));j['ha'+k]=sum(j['el'+k],k?V(0,31,0):V(-31,0,0));j['tip'+k]=j['ha'+k].clone()
  }
 }
 const lock=from?anchor:x==='leg-press-calf-raise'?'to':match(/turkish|box-jump/)?'an':x==='rower'?'an':x==='foam-rolling'?'ha':'hip'
 const origin=j[lock].clone()
 if(getUp){
  origin.y=Math.min(j.an.y,j.an2.y,j.kn2.y-2,j.hip.y-5)
  if(stageOf(t)===0){j.el2.y=j.hip.y;j.ha2.y=j.hip.y;j.tip2.y=j.hip.y}
 }
 if(jump){
  const r=Math.max(0,Math.min(1,(t-.33)/.14))
  origin.y-=r*32+4*37*r*(1-r)
  origin.z-=r*70
 }
 if(x==='band-lateral-walk')origin.x-=q*33
 for(const k in j)if(k!=='face'&&k!=='forward')j[k].sub(origin)
 if(x==='kneeling-torso-rotation'){
  for(const k of ['h','h2','kn','kn2','an','an2','to','to2'])j[k].applyAxisAngle(Y,q*.66)
 }
 if(lesson.brand==='HOIST'&&window.poseKey.startsWith('leg-press-seated/')){
  for(const k of ['sh','hd','s','s2','el','el2','ha','ha2','tip','tip2','face','forward']){
   if(k==='face'||k==='forward')j[k].applyAxisAngle(V(1,0,0),-.12*(x==='leg-press-calf-raise'?q:1-q))
   else j[k].sub(j.hip).applyAxisAngle(V(1,0,0),-.12*(x==='leg-press-calf-raise'?q:1-q)).add(j.hip)
  }
 }
 if(rocking){
  const r=({'lying-leg-curl':-.055,'machine-chest-press':.13,'adductor-machine':-.18,'abductor-machine':.18,'lateral-raise-facing-x':-.09,'fixed-lat-pulldown':0,'ab-crunch-machine':0}[x]??.083)*q
  const travel=x==='fixed-lat-pulldown'||r<0?4:-4
  const lift=match(/^(ab-crunch-machine|seated-leg-curl)$/)?-4:4
  for(const k in j){
   j[k].applyAxisAngle(V(1,0,0),-r)
   if(k!=='face'&&k!=='forward'){j[k].z+=q*travel;j[k].y+=q*lift}
  }
 }
 if(window.poseKey.startsWith('leg-press-seated/')&&x!=='leg-press-calf-raise'){
  const ref=dir(from.th,Math.sqrt(46**2-1)).add(dir(from.sh,44))
  const shift=ref.sub(mid(j.an,j.an2))
  for(const k in j)if(k!=='face'&&k!=='forward')j[k].add(shift)
 }
 if(!raw)contacts(j,q)
 return j
}
const $=k=>document.querySelector('#'+k),stage=$('stage'),scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,1,1800)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2));stage.prepend(renderer.domElement)
Studio.lights(scene)
const materials=Studio.palette
const tone=(...names)=>names.some(n=>p.includes(n))?1:names.some(n=>s?.includes(n))?2:0
 scene.children.filter(l=>l.isLight).forEach(l=>{
  l.color.setHex(0xffffff)
  if(l.groundColor)l.groundColor.setHex(0x999999)
 })

Studio.palette[0].color.setHex(0xdedede)
Studio.palette[3].color.setHex(0x3c444b)
Studio.palette[5].color.setHex(0x161c20)
Studio.palette[6].color.setHex(0x292b30)
const rim=new T.DirectionalLight(0xfff1de,.78)
rim.position.set(-60,90,-70);scene.add(rim)
const anatomyKit=Studio.anatomy(scene),avatar=anatomyKit.character(tone)
const declineGrip=x==='decline-machine-press'
const flatHands=match(/push-up|bird-dog|mountain-climber|plank|bear-crawl|burpee|cat-cow/)
const hands=x==='gripper'?[]:[1,-1].map(sign=>anatomyKit.gripHand(sign,flatHands).hand)
function poseHands(j){
 const wrists={...j}
 hands.forEach((hand,i)=>{
  const k=i?'2':'',sign=i?-1:1,h=j['ha'+k],e=j['el'+k]
  const z=h.clone().sub(e).normalize()
  let y=V(0,1,0)
  if(declineGrip||flatHands||match(/bench-press|barbell|smith-|pull-up|chin-up|pulldown|deadlift|overhead-press/))y.set(-sign,0,0)
  else if(match(/dumbbell|^db-|hammer-curl/))y.copy(j.forward)
  if(flatHands)z.copy(j['tip'+k]).sub(h).normalize()
  if(Math.abs(y.dot(z))>.97)y.set(-sign,0,0)
  if(Math.abs(y.dot(z))>.97)y.set(0,0,1)
  y.addScaledVector(z,-y.dot(z)).normalize()
  hand.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))
  hand.position.copy(h)
  if(flatHands)hand.position.addScaledVector(z,3)
  wrists['ha'+k]=h.clone().addScaledVector(z,flatHands?0:-4)
 })
 return wrists
}
const pipe=new T.CylinderGeometry(1,1,1,24),sphere=new T.SphereGeometry(1,24,16),pool=[]
let count=0
function ball(center,w,h,d,color=0,axis=Y){
 if(!pool[count]){pool[count]=new T.Mesh(sphere,materials[color]);scene.add(pool[count])}
 const m=pool[count++];m.geometry=sphere;m.position.copy(center);m.scale.set(w,h,d);m.material=materials[color]
 m.quaternion.setFromUnitVectors(Y,axis.clone().normalize())
 return m
}
function link(a,b,w,d=w,color=0,extra=2){
 return ball(mid(a,b),w,a.distanceTo(b)*.5+extra,d,color,b.clone().sub(a))
}
const bounds=new T.Box3()
for(let i=0;i<=36;i++){
 const j=joints(i/36)
 for(const k in j)if(!['face','forward'].includes(k))bounds.expandByPoint(j[k])
}
const center=bounds.getCenter(V()),size=bounds.getSize(V())
const ground=new T.Mesh(new T.CylinderGeometry(105,107,2,64),materials[5])
ground.position.copy(center);ground.position.y=bounds.min.y-8
if(x==='bird-dog')ground.position.y=-7
if(x==='push-up')ground.position.y=joints(0).to.y-6
if(window.poseKey.startsWith('assisted-machine/'))ground.position.y-=22
if(match(/lying-leg-curl|rower|ball-crunch|ball-hamstring|reverse-hyper|glute-ham|seated-cable-row|wide-cable-row|leg-press|super-squat-press|rotary-calf|bosu/))ground.position.y-=match(/ball-|lying-leg/)?46:26
scene.add(ground)
if(x!=='gripper')Studio.floor(scene,ground)
if(jump){
 const box=new T.Mesh(new T.BoxGeometry(74,32,56),materials[3])
 box.position.set(0,8,77);scene.add(box)
 const top=new T.Mesh(new T.BoxGeometry(74,1,56),materials[4])
 top.position.set(0,24,77);scene.add(top)
}
const machine=window.poseKey.split('/')[0],gear=makeGear(machine)
function paint(t){
 count=0
 const j=joints(t),q=.5-.5*Math.cos(2*Math.PI*t),f=j.forward
 const torso=j.sh.clone().sub(j.hip).normalize(),side=j.s.clone().sub(j.s2).normalize()
 const body=(y,lateral,depth)=>mid(j.hip,j.sh,y).addScaledVector(side,lateral).addScaledVector(f,depth)
 const bend=((from?.c||0)*(1-q)+(to?.c||0)*q)
 const frame=new T.Matrix4().makeBasis(side,torso,f)
 avatar.update(poseHands(j),q,bend)
 for(const sign of [1,-1]){
  const k=sign===1?'':'2',A=j['s'+k],B=j['el'+k],C=j['ha'+k],D=j['h'+k],E=j['kn'+k],F=j['an'+k]
  if(x==='gripper')link(C,j['tip'+k],3.9,3.6,0,2)
  if(x==='gripper')for(let i=0;i<4;i++){
   const a=sum(j['tip'+k],V(0,i*1.6-2,0))
   link(a,sum(a,V(-sign*4*Math.sin(q*2.6),0,6*Math.cos(q*2.6))),.93,.93,tone('forearm'),.7)
  }
  Studio.shape(link(F,j['to'+k],5.2,5.2,6,5),'shoe')
  const sole=F.clone().sub(E).normalize()
  link(F.clone().addScaledVector(sole,3.6),j['to'+k].clone().addScaledVector(sole,3.6),5.25,1.8,7,5).quaternion.setFromUnitVectors(Y,j['to'+k].clone().sub(F).normalize())
  if(['dumbbell','adjustable-bench'].includes(machine)&&!(x==='db-row'&&sign<0)&&match(/^db-|hammer-curl|farmers-carry|wrist-curl|arnold|incline-db|concentration|chest-supported|step-up|bulgarian/)&&!match(/db-hip-thrust|db-pullover|db-overhead/)){
   const d=match(/lateral|shrug|carry|hammer|lunge|rdl/)?V(0,0,1):V(1,0,0)
   for(const a of [-1,1])ball(C.clone().addScaledVector(d,8*a),6,3,6,3,d)
   link(C.clone().addScaledVector(d,-10),C.clone().addScaledVector(d,10),1.5,1.5,4)
  }
 }
 const X=V(1,0,0)
 function tube(a,b,w,color=3){
  const n=b.clone().sub(a)
  if(!pool[count]){pool[count]=new T.Mesh(pipe,materials[color]);scene.add(pool[count])}
  const m=pool[count++];m.position.copy(mid(a,b));m.material=materials[color]
  m.scale.set(w,n.length(),w);m.quaternion.setFromUnitVectors(Y,n.normalize())
 }
 function weightBar(c){
  tube(sum(c,V(-76,0,0)),sum(c,V(76,0,0)),1.6)
  for(const sign of [-1,1]){
   tube(sum(c,V(sign*55,0,0)),sum(c,V(sign*63,0,0)),15,5)
   tube(sum(c,V(sign*63,0,0)),sum(c,V(sign*64,0,0)),6,4)
  }
 }
 if(!['trap-bar','ez-bar','preacher-bench','plate'].includes(machine)&&(rack||match(/^(bench-press|close-grip-bench|incline-bench-press|decline-bench-press|barbell-row|barbell-shrug|barbell-curl|deadlift|sumo-deadlift|rdl|overhead-press|smith-bench|smith-incline-press|smith-shoulder-press|smith-row|upright-row|ez-curl|reverse-curl|skullcrusher)$/)))weightBar(mid(j.ha,j.ha2))
 if(match(/^(pull-up|assisted-pull-up|chin-up|hanging-leg-raise|inverted-row)$/)){
  const m=mid(j.ha,j.ha2)
  tube(sum(m,V(-57,0,0)),sum(m,V(57,0,0)),2,4)
 }
 if(match(/^(bench-press|close-grip-bench|incline-bench-press|decline-bench-press|smith-bench|smith-incline-press|db-bench-press|db-incline-press|db-fly|db-pullover|skullcrusher)$/)){
  const a=body(-.2,0,-15),b=body(1.55,0,-15)
  link(a,b,15,5,5).quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side,torso,f))
  for(const t of [.2,.82]){
   const foot=mid(a,b,t);tube(foot,foot.clone().setY(ground.position.y),3)
  }
 }
 if(match(/bike/)){
  const axle=mid(j.an,j.an2),seat=V(0,-12,0),rec=x==='recumbent-bike'
  const base=V(0,ground.position.y+3,0),wheel=V(0,base.y+19,rec?74:54)
  ball(seat,15,4,15,5)
  tube(seat,base,3);tube(base,wheel.clone().setY(base.y),3)
  tube(seat,axle,3);tube(axle,wheel,3)
  tube(sum(wheel,V(-4,0,0)),sum(wheel,V(4,0,0)),19,3)
  tube(sum(wheel,V(-5,0,0)),sum(wheel,V(5,0,0)),6,4)
  if(x==='air-bike'){
   for(const key of ['ha','ha2'])tube(wheel,j[key],1.8)
  }else{
   tube(rec?seat:wheel,mid(j.ha,j.ha2),2)
   tube(j.ha,j.ha2,2,4)
  }
 }
 if(x==='foam-rolling')ball(sum(mid(j.hip,j.kn,.24+.54*q),V(-6,-17,0)),9,27,9,4,V(1,0,0))
 if(match(/bike/))link(j.an,j.an2,1.8,1.8,4)
 if(getUp)ball(sum(j.ha,V(0,6,0)),7,7,7,4)
 if(x==='kb-halo')ball(mid(j.ha,j.ha2),8,8,8,4)
 if(x==='band-pull-apart')link(j.ha,j.ha2,1,1,4)
 if(x==='band-lateral-walk')link(j.kn,j.kn2,2,2,4)
 if(x==='gripper'){
  center.copy(j.ha)
  ground.visible=false
 }
 gear.draw(j,t,q,weightBar)
 return j
}
let angle=0,time=0,speed=1,last=performance.now(),running=!fixedHold&&!matchMedia('(prefers-reduced-motion: reduce)').matches
const rear=p.some(k=>['lats','midback','glutes','lowback','traps','reardelt','hams','triceps'].includes(k))
const positions=[rear?2.33:.84,Math.PI/2,0,Math.PI,.04]
const names=[rear?'斜後方':'斜前方','側面','正面','背面','俯視']
function refresh(){
 $('view').textContent=names[angle]+' ↻'
 $('play').textContent=running?'Ⅱ 暫停':'▶ 播放'
}
$('view').onclick=()=>{angle=(angle+1)%positions.length;refresh()}
$('speed').onclick=()=>{speed=speed===1?.5:1;$('speed').textContent=speed+'×'}
$('play').onclick=()=>{running=!running;refresh()}
if(fixedHold)$('speed').hidden=$('play').hidden=$('track').hidden=true
new ResizeObserver(()=>{cam.aspect=stage.clientWidth/stage.clientHeight;cam.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight)}).observe(stage)
// Keep a stable camera throughout a rep, including long rails and high pulleys.
const extents=bounds.clone().expandByScalar(9)
for(const t of [0,.25,.5,.75]){
 paint(t)
 for(const hand of hands)extents.expandByObject(hand)
 for(const m of [...pool,...gear.parts])extents.expandByObject(m)
}
if(x!=='gripper')extents.getCenter(center)
const half=extents.getSize(V()).multiplyScalar(.5)
function frameDistance(i,aspect){
 const a=positions[i],e=i===4?1.48:.13,sa=Math.abs(Math.sin(a)),ca=Math.abs(Math.cos(a))
 const width=half.x*ca+half.z*sa,depth=half.x*sa+half.z*ca
 const height=half.y*Math.cos(e)+depth*Math.sin(e)
 return Math.max(width/aspect,height)*3.95+.65*(depth*Math.cos(e)+half.y*Math.sin(e))
}
const seek=document.querySelector('#seek')
const period=1
if(fixedHold){seek.hidden=true;document.querySelector('.rail').style.visibility='hidden'}
seek.oninput=()=>{
 running=false
 time=Math.min(.99999,Math.max(0,Number(seek.value)/1000))*period
 document.querySelector('#play').textContent='▶ 播放'
}
function tick(now){
 seek.value=Math.round(time/period*1000)
 if(running)time=(time+Math.min(now-last,100)*speed/(getUp?17600:jump?4200:cycle?3000:5200))%1
 last=now
 paint(time)
 const a=positions[angle],e=angle===4?1.48:.13
 const radius=x==='gripper'?78:Math.max(200,(size.length()+32)*1.98/Math.min(1,cam.aspect),frameDistance(angle,cam.aspect))
 cam.position.copy(center).add(V(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(radius))
 cam.lookAt(center)
 $('phase').textContent=fixedHold?'維持姿勢':getUp?phases[stageOf(time)]:jump?(time<.21?'預備':time<.47?'起跳':time<.65?'輕落地':time<.82?'站穩':'走下後重來'):cycle?'循環示意':labels[time<.5?0:1]
 $('track').style.width=time*100+'%'
 renderer.render(scene,cam)
 requestAnimationFrame(tick)
}
refresh();tick(last)
