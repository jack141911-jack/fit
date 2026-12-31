// Body-only spatial reference. Angles are measured from the downward vertical.
// The two-dimensional lesson remains authoritative for machine-specific setup.
const T=THREE,V=(...a)=>new T.Vector3(...a),rad=Math.PI/180,Y=V(0,1,0),Z=V(0,0,1)
const lesson=window.poses[window.poseKey],{x,from,to,anchor,p,s,labels}=lesson
const match=r=>r.test(x),fixedHold=match(/^(side-)?plank$/),cycle=match(/bike|halo|treadmill|elliptical|climber|stepper|farmers-carry|sled-push|battle-rope/)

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
  if(x==='lateral-raise-plate-x')a.T=193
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
// Start and end grips, upright spacing, rear rail, fixed pivot coordinate and elbow pole.
// Sagittal lever geometry in hip coordinates. Both grips and load horns
// rotate about the same stationary shaft, with no telescoping members.
const tBar=match(/^(iso-)?t-bar-row$/)
function tBarLink(i,q){
 const iso=x==='iso-t-bar-row',pivot=V(-10+i*(iso?33:0),2,-58)
 const move=v=>v.sub(pivot).applyAxisAngle(V(1,0,0),-(iso?.235:.31)*q).add(pivot)
 const y=iso?77:56,z=iso?81:23
 return {pivot,grip:move(V(-10+i*(iso?25:19),y,z)),
  end:move(V(pivot.x,y-8,z)),load:move(V(pivot.x,y-3,z+17))}
}
const pullLayout={
 'dip-plate-x':[29,27,17,0,3,null,-62],
 'row-plate-row':[29,51,63,45,24,-14,null],
 'low-row-plate-row':[26,32,57,40,23,null,60],
 'dy-row':[28,85,57,39,24,null,99],
 'high-row':[32,108,43,50,25,null,100],
 'front-lat-pulldown':[29,118,23,63,30,null,92],
 'wide-pulldown':[40,115,18,69,28,null,84],
 'machine-pullover':[26,111,-18,18,19,null,-18],
 'fixed-lat-pulldown':[35,117,20,66,29,null,85]
}[x]
function pullLink(i,q){
 if(x==='fixed-lat-pulldown'&&lesson.brand==='HOIST'){
  const pivot=V(i*35,86,56)
  const grip=V(0,31,-36).applyAxisAngle(V(1,0,0),-.98*q).add(pivot)
  return {pivot,grip,load:pivot.clone()}
 }
 const [w,y,z,ey,ez,py,pz]=pullLayout
 const over=x==='machine-pullover'
 const cy=py??((y+ey)/2+((z+ez)/2-pz)*(ez-z)/(ey-y))
 const cz=pz??((z+ez)/2+((y+ey)/2-py)*(ey-y)/(ez-z))
 const pivot=V(i*Math.max(44,w+12),cy,cz)
 const a=Math.atan2(z-cz,y-cy),b=Math.atan2(ez-cz,ey-cy)
 const turn=q*Math.atan2(Math.sin(b-a),Math.cos(b-a))
 const move=v=>v.sub(pivot).applyAxisAngle(V(1,0,0),turn).add(pivot)
 const grip=move(V(i*w,y,z))
 const load=move(sum(pivot,x==='low-row-plate-row'?V(0,-9,-37):over?V(0,-43,-19):x==='dip-plate-x'?V(0,-9,-43):V(0,py==null?-15:12,py==null?42:48)))
 return {pivot,grip,load}
}
const pressModels={
 'horizontal-bench-press':[[40,24,-47],[23,61,-58],48,-117,{z:-117},[-.55,.55]],
 'super-incline-press':[[39,55,12],[23,106,24],46,-67,{z:-67},[-.93,-.3]],
 'incline-machine-press':[[40,51,18],[22,96,40],47,-61,{z:-78},[-.85,-.4]],
 'chest-back-press':[[40,46,13],[22,65,50],49,-56,{y:117},[-.8,-.4]],
 'chest-back-pulldown':[[33,114,16],[36,66,34],49,-56,{z:-56},[-1,-.6]],
 'bench-plate-press':[[40,46,13],[22,65,50],46,-43,{y:119},[-.8,-.4]],
 'wide-chest-press':[[44,43,5],[24,58,42],51,-62,{y:110},[-.7,-.5]],
 'shoulder-press-plate-x':[[40,61,2],[24,114,-9],48,-74,{z:-74},[-1,-.15]]
}
const pressSpec=lesson.brand==='Hammer Strength'&&pressModels[x]
function pressLink(i,q,spec=pressSpec){
 const [start,finish,width,,fixed]=spec
 const [a,b]=[start,finish].map(([x,y,z])=>V(i*x,y,z))
 const d=b.clone().sub(a),c=mid(a,b),pivot=V(i*width,fixed.y??c.y,fixed.z??c.z)
 const key=fixed.y?'z':'y'
 pivot[key]+=c.sub(pivot).dot(d)/d[key]
 const axis=v=>v.clone().sub(pivot).normalize()
 const rotation=new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(axis(a),axis(b)),q)
 const move=v=>v.clone().sub(pivot).applyQuaternion(rotation).add(pivot)
 return {pivot,move,grip:move(a)}
}
const rs2301=lesson.brand==='HOIST'&&x==='machine-chest-press'
const independentPress=x==='converging-shoulder-press'?[[42,73,9],[22,120,-6],45,-58,{z:-58}]:x==='converging-chest-press'?[[40,52,10],[23,61,45],42,35,{y:-37}]:rs2301?[[39,52,24],[24,56,49],40,36,{y:-36}]:x==='decline-machine-press'
 ? (lesson.brand==='HOIST'?[[33,41,9],[22,41,37],44,-36,{y:-4}]:[[33,40,5],[22,32,39],46,-43,{y:112}])
 : x==='incline-machine-press'&&lesson.brand==='HOIST'?[[42,45,4],[20,91,13],43,-79,{z:-79}]:null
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
// One rigid shaft. Keep a constant hand spacing and solve both elbows.
const barPress=match(/^(bench-press|close-grip-bench|incline-bench-press|decline-bench-press|overhead-press|smith-bench|smith-incline-press|smith-shoulder-press|upright-row)$/)
const wristCurl=match(/^(reverse-)?wrist-curl$/)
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
const flyPan=x==='pec-fly-pad'?6:x==='pec-fly-handle-x'?8:0
const singleKick=x==='glute-kickback-machine'||x==='kneeling-glute-kick'
let leftKick=false
let neckMode=0
const neckLabels=['前屈','後伸','左側屈','右側屈']
function joints(t,raw=false){
 const q=.5-.5*Math.cos(2*Math.PI*t),a=getUp||jump?keyPose(t):angles(q),j={hip:V(),sh:dir(a.T,60)}
 if(window.poseKey.startsWith('preacher-bench/'))Object.assign(a,{T:163,H:173,th:10,sh:-7,ft:90})
 if(x==='glute-kickback-machine')Object.assign(a,{T:143,H:157,ua:13,fa:95})
 if(x==='battle-rope')Object.assign(a,{ua2:36+26*q,fa2:66+46*q})
if(x==='ab-wheel')a.T=109-8*q
 if(x==='rotary-calf')Object.assign(a,{th:79,sh:72,T:194})
 if(x==='neck-4way')Object.assign(a,{H:180,sh:-13,ua:-4,fa:78})
 const pitch={'hack-squat':28,'reverse-hack-squat':-28,'hoist-hack-squat':18,'v-squat':16,'reverse-v-squat':-16,'pendulum-squat':31}[x]
 if(pitch)a.ft=90+pitch
 if(x==='leg-extension'&&lesson.brand==='HOIST')a.th=102
 if(x==='lying-leg-curl'){
  const drop=lesson.brand==='HOIST'?13:21
  a.th=270+drop
  const rest=lesson.brand==='HOIST'?19:32
  a.sh=270+rest-(82+rest)*q
  a.ft=a.sh+42
 }
 if(x==='hack-squat')Object.assign(a,{T:220,H:207,ft:124})
 if(x==='hoist-hack-squat')Object.assign(a,{T:187,H:184,th:43+64*q,sh:21-24*q})
 if(match(/ductor-machine/) && lesson.brand==='Matrix')a.T=198
 if(x==='super-fly')Object.assign(a,{T:222,H:214,th:104,sh:52,ft:115})
 if(lesson.brand==='HOIST'){
  if(x==='fixed-lat-pulldown'){a.T=173+7*q;a.H=a.T}
  if(x==='adductor-machine')a.T=194
  if(x==='abductor-machine')a.T=178
  if(x==='kneeling-glute-kick'){a.T-=7*q;a.H-=7*q}
 }
 // Recline from vertical, estimated from each machine's side profile.
 const recline=window.poseKey==='seated-dip/seated-dip-machine/0'?13:x==='pec-fly-pad'?10:x==='pec-fly-handle-x'?16:x==='converging-chest-press'?16:
  pressSpec&&x==='incline-machine-press'?8:
  pressSpec&&match(/^(bench-plate-press|chest-back-press|chest-back-pulldown)$/)?10:0
 if(recline){a.T=180+recline;a.H=180+recline*.75}
 if(x==='pec-fly-pad'||x==='pec-fly-handle-x')a.th=90+flyPan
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
  if(x==='horizontal-bench-press'){upper=dir(87,Math.sqrt(46**2-81),sign*9);lower=dir(4,44)}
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
  if(pressSpec){
   j[hand].copy(pressLink(sign,q).grip)
   hinge(shoulder,j[el],j[hand],33,31,V(sign*.85,...pressSpec[5]))
   f.copy(j[hand]).sub(j[el])
  }
  j['tip'+k]=sum(j[hand],x==='bird-dog'?V(0,0,7):match(/wrist/)?dir(57+66*q,11):f.clone().setLength(7))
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
 if(x==='rower'){
  const dy=13-j.hip.y
  for(const key of Object.keys(j))if(!/^(face|forward|an2?|to2?)$/.test(key))j[key].y+=dy
  for(const k of ['','2'])hinge(j['h'+k],j['kn'+k],j['an'+k],46,44,V(0,1,0))
 }
 if(x==='sled-push'){
  for(const k of ['','2']){
   const phase=(t+(k?.5:0))%1
   const u=phase<.5?phase*2:2-2*phase
   const lift=phase<.5?0:Math.sin(2*Math.PI*(phase-.5))**2
   const ankle=j['an'+k]
   ankle.z=8-52*u
   ankle.y=-80+6*u+23*lift
   j['to'+k].copy(ankle).add(V(0,-8-6*u,Math.sqrt(289-(8+6*u)**2)))
   hinge(j['h'+k],j['kn'+k],ankle,46,44,V(0,0,1))
  }
 }
 if(x==='stair-climber'){
  for(const k of ['','2']){
   const side=k?-1:1,phase=(t+(k?.5:0))%1,r=Math.max(0,phase*2-1)
   const step=1-2*phase+2*r*r*(3-2*r)
   const ankle=j['an'+k].set(side*11,-82+17*step+14*Math.sin(Math.PI*r)**2,-12+28*step)
   hinge(j['h'+k],j['kn'+k],ankle,46,44,V(0,0,1))
   j['to'+k].copy(ankle).add(V(0,0,17))
   const hand=j['ha'+k].set(side*32,21,48)
   hinge(j['s'+k],j['el'+k],hand,33,31,V(side*.25,-1,-1))
   j['tip'+k].copy(hand).add(V(0,0,7))
  }
 }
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
 if(x==='rotary-calf'){
  const shift=V(0,4*q,-7*q)
  for(const k in j)if(k!=='forward'&&k!=='face')j[k].add(shift)
  for(const k of ['','2']){
   const foot=j['an'+k]
   j['to'+k].copy(foot).add(dir(173-42*q,17))
  }
 }
 if(x==='seated-calf-machine'&&lesson.brand==='HOIST'){
  for(const k in j)if(k!=='forward'&&k!=='face')j[k].add(V(0,3*q,-2*q))
 }
 if(match(/^(seated-calf-machine|lying-leg-curl|lying-leg-curl-plate-x)$/)){
  for(const i of [-1,1]){
   const k=i===1?'':'2',h=j['ha'+k],el=j['el'+k]
   if(x==='seated-calf-machine'){
    const toe=j['to'+k].set(i*10,-44,62)
    const foot=j['an'+k].copy(toe).sub(dir(100-42*q,17))
    hinge(j['h'+k],j['kn'+k],foot,46,44,V(0,1,1))
    h.copy(j['kn'+k]).setX(i*18).add(V(0,22,-4))
   }else h.copy(j.sh).add(V(i*24,-24,30))
   hinge(j['s'+k],el,h,33,31,V(.48*i,-1,-.8))
   j['tip'+k].copy(h).add(h.clone().sub(el).setLength(7))
  }
 }
 if(x==='hack-squat'){
  const targetY=68-37*q,targetZ=-56+37*q*157/163
  const shift=targetZ-j.hip.z,dy=targetY-j.hip.y
  for(const key in j)if(!/^(an|to|kn|face|forward)/.test(key))j[key].add(V(0,dy,shift))
  for(const k of ['','2'])hinge(j['h'+k],j['kn'+k],j['an'+k],46,44,V(0,0,1))
 }
 if(x==='belt-squat')for(const i of [-1,1]){
  const k=i===1?'':'2',hand=j['ha'+k],elbow=j['el'+k]
  hand.copy(j.an).setX(j.hip.x+i*23).setY(j.an.y+111).setZ(j.an.z+40)
  hinge(j['s'+k],elbow,hand,33,31,V(i,-1,-.4))
  j['tip'+k].copy(hand).add(hand.clone().sub(elbow).setLength(7))
 }
 if(independentPress){
  for(const side of [-1,1]){
   const k=side===1?'':'2',h=j['ha'+k],el=j['el'+k]
   h.copy(pressLink(side,q,independentPress).grip)
   hinge(j['s'+k],el,h,33,31,V(side*.86,-.72,-.32))
   j['tip'+k].copy(h).add(h.clone().sub(el).setLength(7))
  }
 }
 if(pullLayout||tBar){
  for(const i of [-1,1]){
   const k=i===1?'':'2',h=j['ha'+k],el=j['el'+k]
   h.copy((tBar?tBarLink:pullLink)(i,q).grip)
   const down=match(/pulldown|high-row|dy-row/)
   const pole=x==='machine-pullover'?V(i*.85,-.8,-.55):V(i*(x==='wide-pulldown'?.96:.42),-1,down?-.75:-1.25)
   hinge(j['s'+k],el,h,33,31,pole)
   j['tip'+k].copy(h).add(h.clone().sub(el).setLength(7))
  }
 }
 if(lesson.brand==='HOIST'&&match(/^(assisted-pull-up|assisted-dip)$/)){
  for(const k of ['','2']){
   const a=j['an'+k],delta=V(mid(j.ha,j.ha2).x+(k?-10:10),j.hip.y-68,15).sub(a)
   a.add(delta);j['to'+k].add(delta)
   hinge(j['h'+k],j['kn'+k],a,46,44,V(0,0,1))
  }
 }
 if(match(/^(adductor-machine|abductor-machine)$/)){
  const out=x==='abductor-machine',swing=lesson.brand==='HOIST'?(out?.18:-.18)*q:0
  for(const i of [-1,1]){
   const k=i===1?'':'2',a=j['an'+k],knee=j['kn'+k]
   const yaw=i*((out?.075:.23)+.64*(out?q:1-q))
   const rotate=v=>v.applyAxisAngle(Y,yaw).applyAxisAngle(V(1,0,0),-swing)
   knee.copy(j['h'+k]).add(rotate(V(0,0,46)))
   a.copy(knee).add(rotate(V(0,-41,Math.sqrt(255))))
   j['to'+k].copy(a).add(rotate(V(0,0,17)))
   const hand=j['ha'+k].copy(j.hip).add(V(i*27,-3,-2).applyAxisAngle(V(1,0,0),-swing))
   hinge(j['s'+k],j['el'+k],hand,33,31,V(i*.65,0,-1))
   j['tip'+k].copy(hand).add(V(0,0,7))
  }
 }
 if(x==='hip-thrust-machine'){
  for(const i of [-1,1]){
   const k=i===1?'':'2',a=j['an'+k].set(i*13,-42,104)
   j['to'+k].copy(a).add(dir(106,17))
   hinge(j['h'+k],j['kn'+k],a,46,44,V(i*.08,1,0))
   const h=j['ha'+k].copy(j.hip).add(V(i*32,20,-8))
   hinge(j['s'+k],j['el'+k],h,33,31,V(i*.6,1,-.4))
   j['tip'+k].copy(h).add(V(0,6,2))
  }
 }
 if(singleKick){
  const kneel=x==='kneeling-glute-kick'
  if(kneel){
   const shift=V(0,3*q,-4*q)
   for(const key in j)if(key!=='forward'&&key!=='face')j[key].add(shift)
  }
  for(const i of [-1,1]){
   const k=i===1?'':'2',h=j['ha'+k].set(i*21,kneel?3:24,kneel?104:84)
   hinge(j['s'+k],j['el'+k],h,33,31,V(i*.1,-1,0))
   j['tip'+k].copy(h).add(V(0,6,2))
  }
  const ankle=j.an
  if(kneel){
   const foot=V(10,59,5).add(V(0,-67,-65).applyAxisAngle(V(1,0,0),(q-1)*.40))
   const pitch=(25-30*q)*rad
   ankle.copy(foot).add(V(0,Math.sin(pitch),Math.cos(pitch)).multiplyScalar(10)).addScaledVector(dir(25-30*q,17),-.45)
   j.to.copy(ankle).add(dir(25-30*q,17))
  }else{
   const axis=dir(14+20*q,1)
   ankle.set(10,73-94*Math.cos(.45*q),-50-94*Math.sin(.45*q))
   ankle.addScaledVector(axis,-8.5).addScaledVector(V(0,-axis.z,axis.y),-7)
   j.to.copy(ankle).addScaledVector(axis,17)
  }
  hinge(j.h,j.kn,ankle,46,44,V(0,0,1))
  if(leftKick)for(const name of ['kn','an','to']){
   const right=j[name],left=j[name+'2'],copy=right.clone()
   right.copy(left);right.x*=-1;left.copy(copy);left.x*=-1
  }
 }
 if(x==='ab-wheel'||x==='ab-crunch-machine'||x==='ab-plate-crunch'||x==='ab-plate-oblique'||match(/torso-rotation/)){
  for(const i of [-1,1]){
   const k=i===1?'':'2',h=j['ha'+k],shoulder=j['s'+k]
   let pole=V(.3*i,-1,.5)
   if(x==='ab-wheel'){
    h.y=3.5
    h.z=shoulder.z+Math.sqrt(Math.max(0,63.9**2-(shoulder.y-h.y)**2-(shoulder.x-h.x)**2))
    pole=V(i*.3,-1,-1)
   }else if(match(/torso-rotation/)){
    h.set(i*19,45,32).applyAxisAngle(Y,x==='kneeling-torso-rotation'?0:q*.86)
    pole=V(i*.55,-1,0).applyAxisAngle(Y,x==='kneeling-torso-rotation'?0:q*.86)
   }else{
    const aura=x==='ab-crunch-machine'&&lesson.brand==='Matrix'
    h.copy(shoulder).add(dir((aura?122:155)-q*33,aura?44:38))
    pole=V(i*.35,-1,1)
   }
   hinge(shoulder,j['el'+k],h,33,31,pole)
   j['tip'+k].copy(h).add(h.clone().sub(j['el'+k]).setLength(7))
  }
 }
 if(x==='neck-4way'){
  for(const i of [-1,1]){
   const k=i===1?'':'2',h=j['ha'+k].set(i*28,25,28)
   hinge(j['s'+k],j['el'+k],h,33,31,V(i*.4,-1,-1))
   j['tip'+k].copy(h).add(V(0,0,6))
  }
  const yaw=[0,Math.PI,Math.PI/2,-Math.PI/2][neckMode]
  for(const key in j)j[key].applyAxisAngle(Y,yaw)
  const tilt=q*10*rad,axis=V(1,0,0)
  j.hd.sub(j.sh).applyAxisAngle(axis,tilt).add(j.sh)
  j.face.applyAxisAngle(axis,tilt)
 }
 if(barPress||x==='barbell-hip-thrust'){
  const upright=x==='upright-row',hip=x==='barbell-hip-thrust'
  const half=hip?24:upright?18:x==='close-grip-bench'?19:match(/shoulder|overhead/)?26:32
  const center=hip?sum(j.hip,V(0,13,0)):mid(j.ha,j.ha2)
  if(match(/^(bench-press|close-grip-bench|smith-bench)$/)){
   center.z=j.sh.z+(window.poseKey.startsWith('smith-machine/')?10:3+10*q)
   center.y=j.sh.y+62-47*q
  }
  if(upright){center.y=j.sh.y-63+51*q;center.z=j.sh.z+15}
  for(const k of ['','2']){
   const sign=k?-1:1,h=j['ha'+k].copy(center)
   h.x+=sign*half
   const pole=upright?V(sign,1,-.1):hip?V(sign*.6,-1,0):match(/shoulder|overhead/)?V(sign,-1,.45):V(sign*.85,-.4,.7)
   const shoulder=j['s'+k],reach=Math.sqrt(63.95**2-(h.x-shoulder.x)**2)
   const yz=Math.hypot(h.y-shoulder.y,h.z-shoulder.z)
   if(yz>reach){h.y=shoulder.y+(h.y-shoulder.y)*reach/yz;h.z=shoulder.z+(h.z-shoulder.z)*reach/yz}
   hinge(shoulder,j['el'+k],h,33,31,pole)
   j['tip'+k].copy(h).add(h.clone().sub(j['el'+k]).setLength(7))
  }
 }
 if(window.poseKey.startsWith('medicine-ball/')||window.poseKey.startsWith('plate/')){
  const disk=window.poseKey.startsWith('plate/'),calf=x==='smith-calf-raise'
  const center=mid(j.ha,j.ha2),side=j.s.clone().sub(j.s2).normalize()
  if(calf)center.copy(j.sh).add(V(0,-62,8))
  if(x==='russian-twist')center.addScaledVector(j.forward,12)
  for(const k of ['','2']){
   const sign=k?-1:1,h=j['ha'+k].copy(center).addScaledVector(side,sign*(calf?21:disk?13:13.5))
   hinge(j['s'+k],j['el'+k],h,33,31,V(sign*.6,-1,-.25))
   j['tip'+k].copy(h).add(h.clone().sub(j['el'+k]).setLength(7))
  }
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
const declineGrip=!!pressSpec||!!independentPress
const flatHands=match(/push-up|bird-dog|mountain-climber|plank|bear-crawl|burpee|cat-cow/)
const hands=x==='gripper'?[]:[1,-1].map(sign=>anatomyKit.gripHand(sign,flatHands).hand)
// The bar and palm use the same axis in the moving lever's local frame.
function pressGripAxis(side,q){
 const slope=({'bench-plate-press':18,'super-incline-press':31,'wide-chest-press':26,
  'decline-machine-press':lesson.brand==='HOIST'?34:24,
  'incline-machine-press':lesson.brand==='HOIST'?8:21})[x]
 if(!slope||!(pressSpec||independentPress))return null
 const spec=pressSpec||independentPress
 const {move,grip}=pressLink(side,q,spec)
 const [w,y,z]=spec[0]
 return move(V(side*(w-Math.cos(slope*rad)),y+Math.sin(slope*rad),z)).sub(grip).normalize()
}
function curlOffset(q){return dir(57+66*q,6)}
function poseHands(j,q){
 const wrists={...j}
 hands.forEach((hand,i)=>{
  const k=i?'2':'',sign=i?-1:1,h=j['ha'+k],e=j['el'+k]
  const z=h.clone().sub(e).normalize()
  let y=V(0,1,0)
  if(match(/^(db-bench-press|db-incline-press|db-fly|pec-fly-pad|trx-chest-press|band-chest-press|cable-fly-(mid|high|low))$/)||tBar||match(/^(seated-calf-machine|lying-leg-curl|lying-leg-curl-plate-x|dy-row|high-row|machine-pullover)$/)||declineGrip||flatHands||match(/bench-press|barbell|smith-|pull-up|chin-up|pulldown|deadlift|overhead-press/))y.set(-sign,0,0)
  else if(match(/ductor-machine/)||x==='machine-shoulder-press')y.set(0,0,1)
  else if(match(/dumbbell|^db-|hammer-curl/))y.copy(j.forward)
  else if(match(/^(assisted-dip|chest-dip)$/))y.set(0,0,1)
  if(flatHands)z.copy(j['tip'+k]).sub(h).normalize()
  if(Math.abs(y.dot(z))>.97)y.set(-sign,0,0)
  if(Math.abs(y.dot(z))>.97)y.set(0,0,1)
  const db=/^(dumbbell|adjustable-bench)$/.test(machine)&&!match(/goblet|russian|db-pullover|db-overhead|hip-thrust|side-bend|bench-dip/)&&!(x==='db-row'&&i===1)
  if(wristCurl)z.copy(curlOffset(q)).normalize()
  const barAxis=barPress||wristCurl||x==='barbell-hip-thrust'?V(-sign,0,0):db?(match(/lateral|shrug|carry|hammer|lunge|rdl/)?Z:V(-sign,0,0)):pressGripAxis(sign,q)
  if(barAxis){
   y.copy(barAxis)
   z.addScaledVector(y,-y.dot(z)).normalize()
  }else y.addScaledVector(z,-y.dot(z)).normalize()
  hand.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))
  if(x==='reverse-wrist-curl')hand.rotateZ(Math.PI)
  hand.position.copy(h)
  if(wristCurl){hand.position.add(curlOffset(q));return}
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
if(match(/ductor-machine/))ground.position.y=-65
if(x==='kneeling-glute-kick')ground.position.y=-104
if(x==='hip-thrust-machine')ground.position.y=-69
if(x==='glute-kickback-machine')ground.position.y=-104
if(x==='bird-dog')ground.position.y=-7
if(window.poseKey.startsWith('decline-ab-bench/'))ground.position.y-=24
if(x==='push-up')ground.position.y=joints(0).to.y-6
if(window.poseKey.startsWith('assisted-machine/'))ground.position.y-=lesson.brand==='HOIST'?63:22
if(match(/lying-leg-curl|rower|ball-crunch|ball-hamstring|reverse-hyper|glute-ham|seated-cable-row|wide-cable-row|leg-press|super-squat-press|rotary-calf|bosu/))ground.position.y-=match(/ball-|lying-leg/)?46:26
if(x==='lying-leg-curl')ground.position.y=lesson.brand==='HOIST'?-78:-68
if(x==='stair-climber')ground.position.y=-137
const deckRise=({'hack-squat-machine':43,'hack-deadlift-shrug':28,'v-squat-plate':32,'pendulum-machine':57}[window.poseKey.split('/')[0]]||0)
if(deckRise)ground.position.y=joints(0).an.y-8-deckRise
if(x==='belt-squat')ground.position.y-=24
if(match(/^(ground-base-|squat-lunge-)/))ground.position.y=joints(0).an.y-7
if(match(/^(glute-ham-raise|assisted-nordic|tibia-raise|seated-calf-machine|hip-thrust-machine)$/))ground.position.y-=x==='glute-ham-raise'?62:x==='assisted-nordic'?37:20
if(x==='standing-calf-machine')ground.position.y=-28
if(x==='rotary-calf')ground.position.y=-63
if(x==='neck-4way')ground.position.y=joints(0).an.y-6
if(x==='ab-wheel')ground.position.y=-8
if(x==='sled-push')ground.position.y=-94
if(x==='ab-crunch-machine')ground.position.y=lesson.brand==='HOIST'?-61:joints(0).an.y-6
if(x==='kneeling-torso-rotation')ground.position.y=-85
if(x==='torso-rotation-machine')ground.position.y=joints(0).an.y-6
if(window.poseKey.startsWith('ab-oblique-plate/'))ground.position.y=-65
if(window.poseKey.startsWith('decline-ab-bench/'))ground.position.y=-57
if(window.poseKey.startsWith('captains-chair/'))ground.position.y=joints(0).el.y-141
scene.add(ground)
Studio.floor(scene,ground)
const machine=window.poseKey.split('/')[0],gear=makeGear(machine)
function paint(t){
 count=0
 const j=joints(t),q=.5-.5*Math.cos(2*Math.PI*t),f=j.forward
 const torso=j.sh.clone().sub(j.hip).normalize(),side=j.s.clone().sub(j.s2).normalize()
 const body=(y,lateral,depth)=>mid(j.hip,j.sh,y).addScaledVector(side,lateral).addScaledVector(f,depth)
 const bend=((from?.c||0)*(1-q)+(to?.c||0)*q)
 const frame=new T.Matrix4().makeBasis(side,torso,f)
 avatar.update(poseHands(j,q),q,bend)
 for(const sign of [1,-1]){
  const k=sign===1?'':'2',A=j['s'+k],B=j['el'+k],C=j['ha'+k],D=j['h'+k],E=j['kn'+k],F=j['an'+k]
  if(x==='gripper'){
   const palm=sum(C,V(0,2,4))
   link(C,palm,4.5,2.4,0,1.5)
   for(let i=0;i<4;i++){
    const dx=sign*(i-1.5)*1.88
    const root=sum(palm,V(dx,0,2)),knuckle=sum(C,V(dx,-6+5*q,5+2*q))
    const end=sum(C,V(dx,-10+5*q,2+2*q))
    link(root,knuckle,.94,.94,0,.6);link(knuckle,end,.9,.9,0,.55)
    link(end,sum(end,V(0,2,-2)),.8,.8,0,.6)
   }
   link(C,sum(C,V(-sign*4,-2,5)),1.5,1.4,0,.7)
  }
  Studio.shape(link(F,j['to'+k],5.2,5.2,6,5),'shoe')
  const sole=F.clone().sub(E).normalize()
  link(F.clone().addScaledVector(sole,3.6),j['to'+k].clone().addScaledVector(sole,3.6),5.25,1.8,7,5).quaternion.setFromUnitVectors(Y,j['to'+k].clone().sub(F).normalize())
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
   for(const k of [13,33,44])tube(sum(c,V(sign*k,0,0)),sum(c,V(sign*(k+1),0,0)),1.68,9)
   tube(sum(c,V(sign*75,0,0)),sum(c,V(sign*77,0,0)),2.6,8)
   tube(sum(c,V(sign*50,0,0)),sum(c,V(sign*76,0,0)),2.45,3)
   tube(sum(c,V(sign*53,0,0)),sum(c,V(sign*55,0,0)),4,4)
   tube(sum(c,V(sign*64,0,0)),sum(c,V(sign*65,0,0)),12,3)
   tube(sum(c,V(sign*65,0,0)),sum(c,V(sign*66,0,0)),9,5)
   tube(sum(c,V(sign*55,0,0)),sum(c,V(sign*63,0,0)),15,5)
   tube(sum(c,V(sign*63,0,0)),sum(c,V(sign*64,0,0)),6,4)
  }
 }
 if(!['trap-bar','ez-bar','preacher-bench','plate'].includes(machine)&&(rack||match(/^(bench-press|close-grip-bench|incline-bench-press|decline-bench-press|barbell-row|barbell-shrug|barbell-curl|deadlift|sumo-deadlift|rdl|overhead-press|smith-bench|smith-incline-press|smith-shoulder-press|smith-row|upright-row|ez-curl|reverse-curl|skullcrusher)$/)))weightBar(mid(j.ha,j.ha2))
 if(match(/^(pull-up|assisted-pull-up|chin-up|hanging-leg-raise|inverted-row)$/)){
  const m=mid(j.ha,j.ha2)
  tube(sum(m,V(-57,0,0)),sum(m,V(57,0,0)),2,4)
 }
 if(x==='foam-rolling')ball(sum(mid(j.hip,j.kn,.24+.54*q),V(-6,-17,0)),9,27,9,4,V(1,0,0))



 if(x==='band-pull-apart'&&machine!=='resistance-band')link(j.ha,j.ha2,1,1,4)
 if(x==='band-lateral-walk')link(j.kn,j.kn2,2,2,4)

 gear.draw(j,t,q,weightBar)
 return j
}
let angle=0,time=0,speed=1,last=performance.now(),running=!fixedHold&&!matchMedia('(prefers-reduced-motion: reduce)').matches
const rear=p.some(k=>['lats','midback','glutes','lowback','traps','reardelt','hams','triceps'].includes(k))
const orbit=Studio.orbit(stage)
const hoistInclineView=lesson.brand==='HOIST'?.96:.46
const chestView={'bench-press':.93,'smith-bench':.94,'incline-bench-press':.97,'db-bench-press':.9,'db-incline-press':.92,'chest-dip':.67,'cable-fly-mid':.48,'band-chest-press':.86,'trx-chest-press':1.02,'push-up':1.14,'assisted-dip':.48,'decline-machine-press':1.04,'horizontal-bench-press':1.12,'bench-plate-press':.48,'chest-back-press':1.02,'chest-back-pulldown':1.02,'incline-machine-press':hoistInclineView,'super-incline-press':.85,'wide-chest-press':.76,'super-fly':.72,'pec-fly-pad':.53,'pec-fly-handle-x':.64,'machine-chest-press':-1.03,'converging-chest-press':-.85}
const backView={
 "leg-press-machine/leg-press/0":0.94,
 "leg-press-seated/seated-leg-press/0":1.04,
 "leg-press-seated/seated-leg-press/1":0.91,
 "squat-press-plate/super-squat-press/0":1.02,
 "hack-squat-machine/hack-squat/0":1.13,
 "hack-deadlift-shrug/hoist-hack-squat/0":1.03,
 "v-squat-plate/v-squat/0":0.79,
 "pendulum-machine/pendulum-squat/0":1.03,
 "belt-squat-plate/belt-squat/0":0.69,
 "squat-high-pull-plate/ground-base-squat/0":0.94,
 "squat-lunge-plate/squat-lunge-squat/0":-0.78,
 "leg-extension-machine/leg-extension/0":0.83,
 "leg-extension-machine/leg-extension/1":0.94,
 "leg-extension-plate/leg-extension-plate-x/0":1.08,
 "seated-leg-curl-machine/seated-leg-curl/0":0.81,
 "seated-leg-curl-machine/seated-leg-curl/1":0.98,
 "lying-leg-curl-machine/lying-leg-curl/0":2.08,
 "lying-leg-curl-machine/lying-leg-curl/1":2.28,
 "lying-leg-curl-plate/lying-leg-curl-plate-x/0":2.1,
 "kneeling-leg-curl-plate/kneeling-leg-curl/0":0.91,
 "nordic-plate/assisted-nordic/0":0.98,
 "glute-ham-plate/glute-ham-raise/0":1.04,

 "biceps-machine/machine-curl/0":2.1,
 "biceps-back/biceps-curl-back/0":1.05,
 "biceps-plate/biceps-plate-x/0":1.1,
 "preacher-bench/preacher-curl/0":1.05,
 "triceps-machine/machine-triceps-extension/0":2.2,
 "triceps-overhead/triceps-overhead-x/0":.67,
 "seated-dip/seated-dip-machine/0":0.89,
 "seated-dip/seated-dip-machine/1":1.12,
 "dip-plate/dip-plate-x/0":1.01,
 "gripper-plate/gripper/0":2.26,

 "shoulder-press-machine/machine-shoulder-press/1":.85,
 "shoulder-press-converging/converging-shoulder-press/0":.69,
 "shoulder-press-plate/shoulder-press-plate-x/0":.73,
 "lateral-raise-machine/machine-lateral-raise/0":.61,
 "lateral-raise-facing/lateral-raise-facing-x/0":2.43,
 "lateral-raise-plate/lateral-raise-plate-x/0":.86,
 "lat-pulldown-fixed/fixed-lat-pulldown/0": -2.18,
 "lat-pulldown-fixed/fixed-lat-pulldown/1": 2.03,
 "front-pulldown-plate/front-lat-pulldown/0": 2.47,
 "wide-pulldown-plate/wide-pulldown/0": -2.18,
 "seated-row-cable/seated-cable-row/0": -2.35,
 "row-diverging/diverging-row/0": -2.18,
 "dy-row-plate/dy-row/0": -2.18,
 "mid-row-rocking/rocking-mid-row/0": 1.07,
 "t-bar-machine/t-bar-row/0": 0.83,
 "iso-t-bar-plate/iso-t-bar-row/0": 0.87,
 "high-row-machine/high-row/0": -2.18,
 "pullover-machine/machine-pullover/0": 0.62,
 "assisted-machine/assisted-pull-up/0": 0.75,
 "assisted-machine/assisted-pull-up/1": 0.72,
 "roman-chair/back-extension/0": 2.48,
 "low-back-extension-machine/low-back-machine/0": -0.84,
 "shrug-plate/machine-shrug/0": 0.63
}
const profileCamera=new T.OrthographicCamera(-1,1,1,-1,1,1800)
const gluteViews={'rower-machine/rower/1':1.12,'rower-machine/rower/0':1.18,'sled/sled-push/0':.89,'plyo-box/box-jump/0':.9,'elliptical-machine/elliptical/0':1.04,'stair-machine/stair-climber/0':-2.18,'stepper-machine/stepper/0':.92,'treadmill-machine/treadmill/0':-2.27,'spin-bike-machine/spin-bike/0':1.16,'cable-machine/cable-fly-mid/0':.24,'smith-machine/smith-squat/0':.61,'power-rack/back-squat/0':.72,'barbell/deadlift/0':-.53,'ez-bar/ez-curl/0':.3,'trap-bar/trap-bar-deadlift/0':.69,'landmine/landmine-press/0':1.1,'dumbbell/db-bench-press/0':.89,'adjustable-bench/db-bench-press/0':.91,'plate/russian-twist/0':.39,'kettlebell/kb-deadlift/0':.39,'pull-up-bar/pull-up/0':.71,'dip-bars/chest-dip/0':.84,'trx/trx-row/0':.69,'resistance-band/band-pull-apart/0':.34,'ab-machine/ab-crunch-machine/0':.62,'ab-machine/ab-crunch-machine/1':.8,'ab-oblique-plate/ab-plate-crunch/0':.65,'torso-rotation/torso-rotation-machine/0':.77,'torso-kneeling/kneeling-torso-rotation/0':-2.19,'decline-ab-bench/decline-sit-up/0':.79,'captains-chair/captains-chair-knee-raise/0':.83,'ab-wheel-roller/ab-wheel/0':.84,'standing-calf/standing-calf-machine/0':-.95,'seated-calf/seated-calf-machine/0':-2.51,'seated-calf/seated-calf-machine/1':-1.8,'calf-extension/rotary-calf/0':.97,'tibia-plate/tibia-raise/0':-.5,'adductor/adductor-machine/0':-2.34,'adductor/adductor-machine/1':-2.16,'abductor/abductor-machine/0':2.34,'abductor/abductor-machine/1':-2.2,'hip-thrust/hip-thrust-machine/0':.98,'glute-kneeling/kneeling-glute-kick/0':2.27,'glute-kickback/glute-kickback-machine/0':2.39}
const positions=[gluteViews[window.poseKey]??backView[window.poseKey]??chestView[x]??(window.poseKey.startsWith('glute-kickback/')?1.24:lesson.load==='pin'&&lesson.brand==='HOIST'?.42:x==='neck-4way'?.58:pressSpec ? .59 : rear ? 2.33 : .84),Math.PI/2,0,Math.PI,.04]
const names=[gluteViews[window.poseKey]?'斜視':rear?'斜後方':'斜前方','側面','正面','背面','俯視']
if(x==='gripper'){positions.push(.82);names.push('握把特寫')}
function refresh(){
 $('view').textContent=names[angle]+' ↻'
 $('play').textContent=running?'Ⅱ 暫停':'▶ 播放'
}
if(x==='neck-4way'){
 const chooser=$('neckMode')
 chooser.hidden=false;chooser.value=String(neckMode)
 chooser.onchange=()=>{neckMode=Number(chooser.value);time=0;paint(time);refresh()}
}
if(singleKick){
 const swap=$('kickSide')
 swap.hidden=false
 swap.onclick=()=>{leftKick=!leftKick;swap.textContent=leftKick?'換右腿':'換左腿';paint(time)}
}
$('view').onclick=()=>{orbit.reset();angle=(angle+1)%positions.length;refresh()}
$('speed').onclick=()=>{speed=speed===1?.5:1;$('speed').textContent=speed+'×'}
$('play').onclick=()=>{running=!running;refresh()}
if(fixedHold)$('speed').hidden=$('play').hidden=$('track').hidden=true
new ResizeObserver(()=>{cam.aspect=stage.clientWidth/stage.clientHeight;cam.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight)}).observe(stage)
// Keep a stable camera throughout a rep, including long rails and high pulleys.
const extents=bounds.clone().expandByScalar(9)
for(const t of [0,.125,.25,.375,.5,.625,.75,.875]){
 paint(t)
 for(const hand of hands)extents.expandByObject(hand)
 for(const m of [...pool,...gear.parts])extents.expandByObject(m)
}
extents.getCenter(center)
const half=extents.getSize(V()).multiplyScalar(.5)
function frameDistance(i,aspect){
 const a=positions[i]+orbit.yaw,e=i===4?1.48:x==='horizontal-bench-press'?.37:.13,sa=Math.abs(Math.sin(a)),ca=Math.abs(Math.cos(a))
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
 const a=positions[angle]+orbit.yaw,e=angle===0&&gluteViews[window.poseKey]?.24:angle===0&&match(/^(ground-base-|squat-lunge-)/)?.46:angle===1&&match(/^(ground-base-|squat-lunge-)/)?0:angle===4?1.48:x==='horizontal-bench-press'?.37:.13
 const focus=angle===5?joints(time).ha:center
 const radius=angle===5?78:Math.max(200,(size.length()+32)*1.98/Math.min(1,cam.aspect),frameDistance(angle,cam.aspect))
 cam.position.copy(focus).add(V(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(radius))
 cam.lookAt(focus)
 $('phase').textContent=x==='rower'?(time<.25?'蹬腿':time<.5?'拉向肋骨下緣':time<.7?'伸直手臂':'屈膝滑回'):x==='medicine-ball-slam'?(time<.5?'向下砸球':'回到舉球姿勢'):fixedHold?'維持姿勢':getUp?phases[stageOf(time)]:jump?(time<.21?'預備':time<.47?'起跳':time<.65?'輕落地':time<.82?'站穩':'走下後重來'):cycle?'循環示意':(x==='neck-4way'?neckLabels[neckMode]+' · ':'')+labels[time<.5?0:1]
 $('track').style.width=time*100+'%'
 if(angle===1&&match(/^(ground-base-|squat-lunge-)/)&&!orbit.yaw){
  const half=radius*Math.tan(cam.fov*Math.PI/360)
  Object.assign(profileCamera,{left:-half*cam.aspect,right:half*cam.aspect,top:half,bottom:-half})
  profileCamera.position.copy(cam.position);profileCamera.quaternion.copy(cam.quaternion)
  profileCamera.updateProjectionMatrix()
  renderer.render(scene,profileCamera)
 }else renderer.render(scene,cam)
 requestAnimationFrame(tick)
}
refresh();tick(last)
