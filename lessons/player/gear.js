// Shared parts are local to one player. Dimensions are illustrative, in cm.
function makeGear(machine){
 const m=machine,is=r=>r.test(m),hoist=lesson.brand==='HOIST',pair=[-1,1]
 const init=joints(0),end=joints(.5),parts=[],cube=Studio.rounded(),rod=new T.CylinderGeometry(1,1,1,20)
 let disc,plateHub
 if(m==='plate'){
  const outline=new T.Shape()
  outline.absarc(0,0,14,0,2*Math.PI,false)
  function bore(shape,r){const h=new T.Path();h.absarc(0,0,r,0,2*Math.PI,true);shape.holes.push(h)}
  bore(outline,3.5)
  for(let i=0;i<3;i++){
   const h=new T.Path(),a=i*2*Math.PI/3
   h.absellipse(9*Math.cos(a),9*Math.sin(a),2.3,4.8,0,2*Math.PI,true,a)
   outline.holes.push(h)
  }
  const rim=new T.Shape()
  rim.absarc(0,0,3.5,0,2*Math.PI,false)
  bore(rim,2.5)
  const cast=(shape,depth)=>new T.ExtrudeGeometry(shape,{depth,bevelThickness:.16,bevelSize:.14,bevelSegments:2,curveSegments:16}).translate(0,0,-depth/2).rotateX(-Math.PI/2)
  disc=cast(outline,3.8)
  plateHub=cast(rim,4)
 }
 const timber=m==='plyo-box'?new T.BoxGeometry(1,1,1):null
 const shell=m==='bosu'?new T.SphereGeometry(1,48,24,0,Math.PI*2,0,Math.PI/2):
  /^(medicine-ball|stability-ball)$/.test(m)?new T.SphereGeometry(1,48,32):null
 const hex=new T.CylinderGeometry(1,1,1,6)
 const X=V(1,0,0),floor=ground.position.y+1,at=(v,a=0,b=0,c=0)=>sum(v,V(a,b,c)),bottom=p=>p.clone().setY(floor+2)
 const hip=init.hip,H=mid(init.ha,init.ha2),C=mid(init.an,init.an2)
 const loaded=lesson.load==='plate'||is(/plate|pendulum|leg-press-machine|hack-squat-machine/)
 const chestPlate=is(/^(bench-plate|horizontal-bench-plate|incline-press-machine|super-incline-plate|decline-press-machine|wide-chest-plate|chest-back-plate|super-fly-plate)$/)
 const finish=materials.length
 for(const color of [0xbca78b,0x35363a,0xb8bec1,0x337fcc,0xe7ad30,0x933939])
  materials.push(new T.MeshStandardMaterial({color,metalness:color===0xb8bec1?.65:.06,roughness:.55}))
 const upholstery=hoist?finish:5
 const panPitch=hoist&&is(/^(leg-extension|seated-leg|adductor|abductor|biceps|triceps|seated-dip|shoulder|leg-press|calf-extension)/)?.097:
  is(/^(leg-press-machine|squat-press)/)?.22:is(/^(row-plate|high-row|low-row|dy-row|shoulder-press-plate)/)?.06:0
 const rsMat=rs2301?materials.length:0
 if(rs2301)for(const color of [0x27272a,0xc7b69c,0x444347,0xfab515,0x979798])
  materials.push(new T.MeshStandardMaterial({color,metalness:color===0xc7b69c?.01:.3,roughness:.51}))
 const profile=lesson.machine+' · '+(lesson.brand||'通用')
 let n=0
 function part(g,c,w,h,d,color,ax=Y){
  if(!parts[n]){parts[n]=new T.Mesh(g,materials[color]);parts[n].name=profile;scene.add(parts[n])}
  const a=parts[n++];a.visible=true;a.geometry=g;a.material=materials[color];a.position.copy(c)
  a.scale.set(w,h,d);a.quaternion.setFromUnitVectors(Y,ax.clone().normalize())
  return a
 }
 function box(c,w,h,d,col=3){return part(cube,c,w,h,d,col)}
 function beam(a,b,w=4,d=w,col=3){return part(cube,mid(a,b),w,Math.max(.1,a.distanceTo(b)),d,col,b.clone().sub(a))}
 function tube(a,b,r=2,col=3){return part(rod,mid(a,b),r,Math.max(.1,a.distanceTo(b)),r,col,b.clone().sub(a))}
 function roll(p,w=45,r=6,col=5){tube(at(p,-w/2),at(p,w/2),r,col)}
 function leg(p,w=36){beam(bottom(p),p,5);box(bottom(p),w,4,7,5)}
 function cap(c,i,r=3){
  roll(c,1.3,r,10);roll(at(c,i*.9),1,r*.69,8);roll(at(c,i*1.5),.55,r*.34,9)
 }
 function clevis(c,i){
  box(c,3,13,9,9);cap(at(c,i*1.7),i)
 }
 function sleeve(a,b,r=3){
  tube(a,b,r,9)
  for(const t of [.04,.9])tube(mid(a,b,t),mid(a,b,t+.06),r*1.06,8)
 }
 function shoe(c,w=12,d=14){
  box(c,w,5,d,10);box(at(c,0,2),w-2,2,d-2,9)
 }
 function rail(a,b){
  beam(a,b,7,6,9);shoe(a);shoe(b)
 }
 function seat(p=hip,w=36,d=37,angle=panPitch){
  const a=at(p,0,-14,5)
  const layer=(offset,width,height,depth,color)=>{
   const center=at(a,0,offset*Math.cos(angle),-offset*Math.sin(angle))
   const mesh=box(center,width,height,depth,color)
   if(angle){mesh.rotation.x=-angle;mesh.userData.pan=offset===0}
  }
  layer(0,w,7,d,upholstery)
  if(rocking||m==='leg-press-seated'){beam(bottom(hip),a,7);roll(bottom(hip),13,4,4)}
  else leg(at(a,0,-2),w+14)
  layer(-4,w*.88,2,d*.91,3)
  const shaft=at(a,0,-6)
  tube(shaft,bottom(shaft),3.7,8)
  sleeve(mid(shaft,bottom(shaft),.48),bottom(shaft),5)
  for(let n=1;n<=4;n++)roll(mid(shaft,bottom(shaft),n*.095),7.7,.72,10)
  layer(-2.8,w+.3,.8,d+.3,10)
  roll(shaft,14,2,3);roll(at(shaft,8),3,2.5,4)
  for(const side of pair)box(at(bottom(shaft),side*(w*.5+3)),9,5,10,5)
 }
 function back(j,front=false,short=false){
  const a=mid(j.hip,j.sh,front?.44:0),b=mid(j.hip,j.sh,short?.92:1.13),o=j.forward.clone().multiplyScalar(front?16:-16)
  a.add(o);b.add(o)
  if(chestPlate||m==='pec-fly-handle'||m==='pec-fly-machine'){
   beam(a,mid(a,b,.45),27,8,upholstery)
   beam(mid(a,b,.47),b,31,8,upholstery)
   if(m.startsWith('pec-fly')){
    const head=mid(a,b,1.34)
    beam(b,head,7,4);beam(mid(a,b,1.06),head,21,9,upholstery)
   }
  }else if(front){
   beam(a,b,22,8,upholstery)
   beam(mid(a,b,.13).addScaledVector(o,.3),mid(a,b,.88).addScaledVector(o,.3),18,3,9)
  }else if(hoist){
   beam(a,mid(a,b,.72),29,9,finish)
   beam(mid(a,b,.75),b,21,9,finish)
  }else beam(a,b,30,8,5)
  const spine=o.clone().normalize().multiplyScalar(5)
  const root=a.clone().add(spine),tip=b.clone().add(spine)
  beam(root,tip,front?16:23,2);beam(root,tip,6,6)
  if(!is(/hack-|v-squat|pendulum|mid-row-rocking/) && !rocking)leg(root)
  else if(rocking||m==='mid-row-rocking')beam(root,at(j.hip,0,-17),6)
  roll(root,13,3,3);roll(at(root,7),2,2,4)
  if(is(/hack-|v-squat|pendulum/))return
  beam(bottom(root),bottom(hip),6,6)
  if(!front&&!short&&!rocking)beam(mid(root,tip,.52),at(bottom(root),0,0,-18),4,4)
 }
 function deck(p,w=60,d=55){
  box(at(p,0,-7),w,5,d,3);box(at(p,0,-4),w,1,d,5)
  for(let k=-2;k<=2;k++)box(at(p,0,-3.35,d*k*.16),w*.91,.45,1,3)
 }
 function bow(a,b,c,r=3,col=3){
  let u=a
  for(let n=1;n<=7;n++){
   const t=n/7,v=mid(mid(a,b,t),mid(b,c,t),t)
   tube(u,v,r,col);u=v
  }
 }
 function stack(p,q){
  const a=bottom(p);box(a,31,5,21,5)
  for(const i of pair)tube(at(a,i*11),at(a,i*11,96),1.5)
  box(at(a,0,96),30,5,16)
  for(let k=0;k<12;k++)box(at(a,0,5+k*3.5+(k>=8?20*q:0)),26,3,13,k===8?4:5)
  const top=at(a,0,104)
  const capHeight=hoist?34:24
  if(hoist&&!is(/pec-|assisted|incline-press/)){
   for(const i of pair){
    box(at(a,i*13,69,9),10,135,6,10)
    tube(at(a,i*18,1,9),at(a,i*18,136,9),2,9)
   }
   box(at(a,0,136,1),39,5,25,10)
   box(at(a,0,90,12),36,9,4,9)
   box(at(a,0,90,14),17,1,1,finish+2)
  }
  box(at(top,0,capHeight/2-2,-3),32,capHeight,13,9)
  box(at(top,0,capHeight/2,4),23,13,1,5)
  box(at(top,0,capHeight/2+2,5),14,1.4,1,4)
  for(const side of pair){
   const lip=at(top,side*16,0,7)
   bow(lip,at(lip,0,capHeight+2),at(top,0,capHeight,7),2.1,hoist?9:3)
   tube(lip,at(a,side*16,0,7),2.15,hoist?9:3)
  }
  for(const i of pair){
   beam(at(a,i*15),at(top,i*15),3.5,6)
   box(at(a,i*15,52,-6),3,99,4,5)
  }
  box(top,34,6,19,5);roll(at(top,0,-4),6,5,3)
  box(at(a,0,52,-10),30,100,2,9)
  for(const i of pair){
   const edge=at(a,i*16,0,1)
   box(at(edge,0,52),2,100,19,9)
   tube(at(edge,0,3,9),at(edge,0,101,9),1,8)
   shoe(edge,10,23)
  }
  for(let k=0;k<6;k++)box(at(a,0,74+3*k,-11),21,1,1,10)
  box(at(a,0,94,9),29,12,2,9)
  box(at(a,0,94,10),17,1,1,4)
  for(let k=0;k<12;k++){
   const face=at(a,0,5+k*3.5+(k>=8?20*q:0),6.6)
   tube(face,at(face,0,0,.55),.77,8)
   box(at(face,8),4,.75,.65,8)
  }
  box(at(a,0,50+20*q),28,4,15,3)
  tube(at(a,0,52+20*q),top,.72,5)
  tube(at(a,0,33+20*q,6),at(a,0,33+20*q,12),1.45,4)
  if(m!=='cable-machine')beam(a,bottom(hip),6,5)
  return top
 }
 function plates(c,i,r=14){
  tube(c,at(c,i*19),2,8)
  for(let k=0;k<2;k++)tube(at(c,i*(3+5*k)),at(c,i*(7+5*k)),r,5)
  tube(at(c,i*12),at(c,i*14),4,4)
  roll(at(c,i*12.15),.7,r*.83,3);roll(at(c,i*12.65),.7,r*.75,5)
  for(let k=0;k<3;k++){
   const angle=k*2*Math.PI/3,handle=at(c,i*12.8,r*.55*Math.sin(angle),r*.55*Math.cos(angle))
   roll(handle,.6,r*.16,10)
  }
  roll(at(c,i*15),2.5,3.1,3);roll(at(c,i*19),1.1,2.3,5)
 }
 function pivot(a,b,i,weight=loaded){
  const axis=b.clone().sub(a).normalize()
  const socket=a.clone().addScaledVector(axis,Math.min(16,a.distanceTo(b)*.35))
  beam(a,socket,7,7,5);beam(socket,b,5.2,5.2);bearing(a,i)
  roll(b,6,3.7,5);roll(at(b,i*3.4),1.4,2,4)
  if(weight){
   const horn=mid(a,b,.64)
   horn.y=Math.max(floor+18,horn.y)
   const outer=at(horn,i*6)
   beam(mid(a,b,.64),outer,5,5);plates(outer,i)
  }
 }
 function base(p,z0,z1,w=55){
  const a=bottom(p);beam(at(a,0,0,z0),at(a,0,0,z1),6)
  for(const z of [z0,z1])box(at(a,0,0,z),w,5,7,5)
 }
 function grip(h){
  tube(at(h,0,-7),at(h,0,7),1.8,5)
  for(const i of pair){
   tube(at(h,0,i*6),at(h,0,i*7),2,3)
   tube(at(h,0,i*7),at(h,0,i*8),1.85,4)
  }
 }
 const bellBody=new T.SphereGeometry(1,28,18)
 function bell(h){
  const b=at(h,0,-18)
  part(bellBody,b,11,10.6,10.3,5)
  tube(at(b,0,-10),at(b,0,-8),6,5)
  for(const i of pair)bow(at(b,7*i,5),at(h,i*15,1),at(h,i*6),2,5)
  roll(h,13,2,5)
  tube(at(b,0,0,9),at(b,0,0,10.4),4.8,10)
 }
 function bench(a,b,w=28){beam(a,b,w,7,5);for(const r of [.13,.86])leg(mid(a,b,r),w+9)}
 function pulley(a,h){
  roll(a,5,5,10);roll(a,7,2,8)
  for(const i of pair)cap(at(a,i*3.5),i,2.5)
  tube(a,h,.72,10)
  sleeve(mid(a,h,.86),mid(a,h,.94),1.9)
  grip(h)
 }
 // Tie both uprights, seat column and rear brace into one floor frame.
 function chassis(z,w,front){
  const foot=(x,d)=>V(hip.x+x,floor+3,hip.z+d)
  const end=front?-23:35
  for(const i of pair){
   const a=foot(i*w,z),b=foot(i*w,end)
   beam(a,b,7,6)
   for(const p of [a,b])box(at(p,0,-1),10,5,13,5)
   beam(a,foot(i*14,z),6,6)
   beam(b,foot(i*14,end),6,6)
  }
  for(const d of [z,end])beam(foot(-15,d),foot(15,d),7,6)
  beam(foot(0,z),foot(0,end),7,7)
 }
 function bearing(p,i){
  roll(p,9,5.4,5);roll(at(p,i*4.7),1.6,3.9,3);roll(at(p,i*5.7),1,1.85,4)
 }
 // The fixed gantry and the moving yoke share the same bearing centre.
 function angledGrip(i,q){
  const axis=pressGripAxis(i,q)
  const {grip}=pressLink(i,q,pressSpec||independentPress)
  const point=t=>grip.clone().addScaledVector(axis,t)
  const rubber=tube(point(-11),point(11),2.05,5)
  rubber.userData.pressSide=i
  for(const s of pair){
   tube(point(s*10),point(s*11.3),2.18,finish+2)
   tube(point(s*11.3),point(s*12),2.07,9)
  }
  return point(-12)
 }
 function pressFrame(j,q){
  const flat=x==='horizontal-bench-press', rear=pressSpec[3],width=pressSpec[2]
  const point=(i,y,z=rear)=>V(width*i,y,z)
  const cross=(y,z)=>beam(point(-1,y,z),point(1,y,z),6,7)
  const shoulder=m==='shoulder-press-plate',wide=m==='wide-chest-plate'
  const incline=is(/incline/), steep=m==='super-incline-plate'
  const level=floor+3, front=flat?-24:wide?19:38
  cross(level,rear)
  if(flat){
   rail(V(-31,level,10),V(31,level,10))
   beam(V(0,level,10),V(0,level,-30),8)
  }else if(wide){
   for(const i of pair)rail(point(i,level,front),V(i*8,level,front+36))
   beam(V(-12,level,front+36),V(12,level,front+36),8)
   for(const i of pair){
    const fork=V(i*8,level,front+36),tip=V(i*61,level,front+59)
    rail(fork,tip);shoe(tip)
   }
  }else if(!incline)cross(level,front)
  beam(V(0,level,rear),V(0,level,front),8)
  if(flat){
   box(V(0,-15,-55),31,8,86,5)
   box(V(0,-15,3),28,8,26,5)
   beam(V(0,level,-87),V(0,-23,-48),7)
   box(V(0,-20,-41),27,2,110)
   beam(V(0,-23,-94),V(0,-23,13),8)
   for(const z of [-87,9]){
    const base=V(0,level,z),top=V(0,-23,z)
    beam(base,top,9);beam(at(base,0,0,-14),top,5);roll(top,15,2,4)
   }
  }else{
   seat(j.hip);back(j)
   const head=at(j.hd,...j.forward.clone().multiplyScalar(-15).toArray())
   beam(at(j.sh,...j.forward.clone().multiplyScalar(-21).toArray()),at(head,...j.forward.clone().multiplyScalar(-5).toArray()),6)
   beam(at(head,0,-10),at(head,0,9),25,10,5)
  }
  const combo=m==='chest-back-plate'
  const height=combo?129:pressLink(1,q).pivot.y
  if(incline||combo||wide){
   cross(3,rear)
   if(!wide)cross(54,rear)
   beam(V(0,3,rear),V(0,-17,2),7)
  }
  if(combo){
   const pad=V(0,11,30)
   roll(pad,51,6)
   for(const i of pair)beam(at(pad,i*24),at(hip,i*15,-17,8),4)
  }
  cross(height-9,rear)
  if(!flat)beam(V(0,height-9,rear),mid(j.hip,j.sh,.77).addScaledVector(j.forward,-21),5)
  for(const i of pair){
   const base=point(i,level),top=point(i,height),toe=point(i,level,front)
   const heel=at(base,0,0,flat?0:combo?-22:steep?-8:-14)
   if(flat){
    const foot=at(base,i*14,0,-12)
    rail(foot,at(base,0,0,48));shoe(foot)
    beam(at(base,0,0,39),at(top,0,0,10),6)
    beam(top,at(top,0,0,10),7)
    bearing(at(top,0,0,10),i)
   }
   if(chestPlate&&!flat){
    const outrigger=at(heel,i*(combo?13:8),0,-16)
    rail(heel,outrigger);shoe(outrigger)
    beam(outrigger,mid(heel,top,.23),5)
   }
   beam(heel,toe,8,7)
   if(flat){
    const shoulderPost=at(base,0,0,53),saddle=at(shoulderPost,0,37)
    beam(shoulderPost,saddle,7);beam(saddle,top,7);beam(base,top,8)
    beam(at(base,0,0,28),saddle,6);plates(saddle,i,18)
   }else if(incline||combo){
    const knee=mid(heel,top,.61).add(V(0,0,steep?22:14))
    beam(heel,knee,8,8);beam(knee,top,8,8)
    beam(at(heel,0,0,-20),at(top,0,-19,-9),6)
    rail(heel,at(heel,0,0,-20));beam(at(top,0,-19,-9),top,6)
    for(const t of (steep?[.24,.64]:combo?[.16,.44,.70]:[.19,.53,.8]))
     plates(mid(at(heel,0,0,-20),at(top,0,-19,-9),t),i,t<.4?18:14)
    if(steep){
     const bracket=at(top,0,4,31)
     beam(top,bracket,7);beam(knee,bracket,6);bearing(bracket,i)
    }
   }else beam(heel,top,8,9)
   if(!flat){
    shoe(heel)
    if(!wide&&!incline&&!combo)beam(at(toe,0,0,-12),mid(heel,top,.48),5,6)
    if(wide)beam(at(heel,0,0,36),mid(heel,top,.36),6)
    if(!wide&&!incline&&!combo&&height-level>97)plates(mid(heel,top,.44),i,13)
   }
   for(const foot of [base,toe])box(at(foot,0,-1),12,6,15,5)
   beam(at(base,0,0,flat?45:32),mid(base,top,.4),6)
   if(!incline&&!combo&&!flat){
    const rack=mid(heel,top,24/(height-level))
    plates(rack,i,17)
    if(wide||!shoulder)plates(mid(heel,top,.71),i,12)
   }
   if(combo){
    const high=at(top,0,-14,39)
    beam(top,high,7);beam(high,mid(top,base,.36),6)
    beam(at(base,0,0,51),mid(base,top,.42),7)
   }
   const specs=combo?[pressModels['chest-back-press'],pressModels['chest-back-pulldown']]:[pressSpec]
   for(const spec of specs){
   const pull=spec===pressModels['chest-back-pulldown']
   const {pivot:p,grip:h,move}=pressLink(i,spec===pressSpec?q:0,spec)
   if(!pull&&p.distanceTo(top)>1){
    beam(top,p,7);beam(mid(top,base,.29),mid(top,p,.7),6)
   }

   bearing(p,i)
   if(pull){
    const outer=move(V(i*38,142,22)),tail=move(V(i*53,63,-105))
    beam(top,p,7)
    beam(tail,p,7);beam(p,outer,6);plates(tail,i,15)
    tube(outer,at(h,i*8),2);roll(h,21,2,5);roll(at(h,-i*10),1,2,4)
    continue
   }
   const [gx,gy,gz]=spec[0]
   const lift=flat?11:wide?48:steep?12:incline?27:combo?32:shoulder?9:38
   const offset=flat?-19:steep?-5:incline?-18:shoulder?-6:wide?26:26
   const corner=move(V(i*(gx+16),gy+lift,gz+offset))
   const end=move(V(i*(gx+16),gy,gz))
   beam(p,corner,6,8);beam(p,mid(p,corner,.21),8,10,5)
   if(steep||flat){
    const bend=move(V(i*(gx+17),gy+lift,gz+4))
    bow(corner,bend,end,3.3)
    beam(mid(p,corner,.58),end,5)
   }else{
    beam(corner,end,5,6);beam(mid(p,corner,.72),end,4)
   }
   if(!shoulder){
    const stop=mid(p,corner,.30)
    roll(stop,10,4,9);cap(at(stop,i*5),i)
    if(!pressGripAxis(i,q))roll(mid(end,h,.31),3,2.6,8)
   }
   const horn=move(V(i*(gx+20),gy+lift,gz+offset))
   tube(corner,horn,3,8);plates(horn,i,shoulder?16:flat?19:18)
   if(wide||combo||m==='bench-plate'){
    const brace=move(V(i*(gx+12),gy+12,gz-38))
    beam(corner,brace,6);beam(brace,end,5)
   }
   roll(corner,7,4);roll(at(corner,-4*i),2,2,4)
   if(pressGripAxis(i,q)){
    const base=angledGrip(i,q)
    if(m==='bench-plate'||m==='incline-press-machine'){
     const bend=move(V(i*(gx+16),gy-5,gz))
     bow(end,bend,base,1.95,finish+2)
    }else tube(end,base,2.15,finish+2)
   }else{
    tube(end,h,1.65);roll(h,19,1.9,5)
    for(const side of pair)roll(at(h,side*9),1,2,4)
   }
   }
  }
 }
 function pullFrame(j,q){
  const over=x==='machine-pullover',down=match(/pulldown/),low=pullLayout[5]!=null
  const right=pullLink(1,q).pivot,w=right.x
  const rear=over?-77:-27,front=over?39:Math.max(right.z+17,92)
  const base=(i,z)=>V(i*w,floor+3,z)
  for(const z of [rear,front])beam(base(-1,z),base(1,z),7,7)
  beam(base(0,rear),base(0,front),7,7)
  seat(j.hip)
  if(!down)back(j,!over,!over)
  if(down||over){
   const stop=at(mid(j.kn,j.kn2),0,12,-10)
   roll(stop,48,2,8)
   for(const i of pair)roll(at(stop,i*12),21,6,upholstery)
   for(const i of pair){
    const tip=at(stop,i*23)
    if(down&&loaded){
     const post=bottom(tip),head=at(tip,0,28)
     beam(post,head,5);beam(post,base(i,rear),5)
     bow(head,at(head,-i*3,8),at(head,-i*23,8),2.6)
     beam(at(tip,0,-18),at(j.hip,i*14,-8),4)
    }else beam(tip,at(j.hip,i*17,-16,12),4)
    cap(tip,i)
   }
  }
  const fixedLat=m==='lat-pulldown-fixed',rs=fixedLat&&hoist
  const tower=loaded?null:stack(fixedLat?V(0,0,rs?rear-13:front+13):V(-w-22,0,front-12),q)
  if(fixedLat){
   beam(bottom(tower),base(0,rs?rear:front),8,7)
   if(!rs){
    const crown=at(tower,0,66,-12)
    for(const i of pair){
     const edge=at(tower,i*17)
     bow(edge,at(edge,0,69),crown,3.6,9)
     beam(edge,V(i*w,right.y,right.z),5,6)
    }
   }else{
    const carriage=at(j.hip,0,-17)
    for(const i of pair){
     const rocker=at(carriage,i*16)
     beam(base(i,rear),rocker,6,7,9);beam(rocker,base(i,38),5,6,9)
     bearing(rocker,i)
    }
   }
  }
  if(!low&&!over)beam(at(right,-2*w,-5),at(right,0,-5),7,6)
  for(const i of pair){
   const {pivot,load,grip:h}=pullLink(i,q)
   rail(base(i,rear),base(i,front))
   const foot=base(i,pivot.z)
   const heel=at(foot,0,0,over?0:down?24:low?0:15)
   if(rs){
    const knee=at(heel,0,28,6)
    beam(foot,knee,7,7,9);beam(knee,pivot,7,7,9)
   }else if(over){
    const toe=base(i,front),peak=at(pivot,0,19,-6)
    beam(toe,peak,7,7);beam(peak,pivot,7)
    beam(base(i,rear),peak,6,7);beam(peak,at(peak,-i*w),5)
   }else if(loaded&&(down||x==='high-row'||x==='dy-row')){
    const shoulder=at(pivot,0,down?4:12,24)
    beam(heel,shoulder,7,7);beam(shoulder,pivot,7,6)
    beam(shoulder,at(shoulder,-i*w),6)
    if(x==='dy-row')beam(base(i,rear),shoulder,6,6)
    if(down||x==='high-row')plates(mid(heel,shoulder,.68),i,12)
   }else beam(heel,pivot,8,8)
   beam(foot,heel,7);shoe(heel)
   if(!fixedLat&&(down||!low&&!over)){
    const upper=mid(heel,pivot,.75)
    beam(at(foot,0,0,-37),upper,5,6)
    if(loaded&&pivot.y-floor>100)plates(mid(heel,pivot,.43),i,13)
   }
   beam(at(foot,0,0,over?-35:low?25:-32),mid(rs?at(heel,0,28,6):heel,pivot,.66),6,6,9)
   bearing(pivot,i)
   const end=h.clone().setX(pivot.x)
   if(down||low||x==='dy-row'||x==='high-row'){
    const axis=end.clone().sub(pivot),bend=mid(pivot,end,.58)
    bend.addScaledVector(V(0,-axis.z,axis.y).normalize(),down?13:low?11:9)
    if(down)bend.x+=i*(x==='wide-pulldown'?10:4)
    if(fixedLat&&!rs){
     bow(pivot,at(bend,i*10,25),end,3.4,9)
     beam(pivot,at(pivot,0,0,-19),5)
     beam(at(pivot,0,0,-19),mid(heel,pivot,.65),4)
    }else if(rs){
     const knuckle=mid(pivot,end,.22)
     knuckle.x+=i*5
     beam(pivot,knuckle,8,7,9);beam(knuckle,end,6,7,9)
     tube(end,at(end,i*12,-8,-5),2,10)
    }else if(down||x==='dy-row'||x==='high-row'){
     const point=(t,r)=>mid(pivot,end,t).addScaledVector(V(0,-axis.z,axis.y).normalize(),r)
     const root=point(.19,x==='dy-row'?19:12),nose=point(.92,x==='high-row'?15:9)
     nose.x+=i*(x==='wide-pulldown'?14:3)
     beam(pivot,root,7);beam(root,nose,6,7,9);beam(nose,end,4,4)
     beam(mid(root,nose,.32),pivot,4,4)
     if(x==='high-row'||x==='dy-row')tube(mid(root,nose,.7),h,1.65,9)
     if(x==='wide-pulldown')tube(nose,at(h,-i*8),1.8,10)
    }
    else{
     beam(pivot,bend,7,7);beam(bend,end,6,7)
     beam(mid(pivot,bend,.78),mid(bend,end,.25),4,4,9)
    }
    if(low){
     const extra=at(end,0,0,-12)
     beam(end,extra,4);tube(extra,at(extra,-i*18),2,10)
    }
   }else beam(pivot,end,6,7)
   const cross=down||over||x==='dy-row'||x==='high-row'
   if(cross){
    tube(end,h,2,8);roll(h,18,1.9,10)
    cap(at(h,-i*9),-i,2)
   }else{
    const tip=at(h,0,-9)
    beam(end,tip,4);sleeve(tip,at(h,0,9),1.9)
   }
   cap(at(end,i*3),i)
   if(over){
    const elbow=i===1?j.el:j.el2
    const mount=mid(pivot,end,.51)
    beam(mount,at(elbow,i*6),4)
    roll(at(elbow,i*6),13,6)
   }
   if(loaded){
    beam(pivot,load,7,7,9)
    beam(mid(pivot,load,.58),mid(pivot,end,.27),4,4)
    plates(load,i,17)
    if(!low&&!over)plates(at(foot,0,24),i,15)
   }else{
    const guide=at(pivot,0,-8)
    const corner=V(tower.x,guide.y,tower.z)
    roll(guide,6,7,9)
    if(!rs){
     roll(corner,6,5,9)
     tube(tower,corner,.8,10);tube(corner,guide,.8,10)
    }
    if(rs){
     const route=at(base(i,rear),0,6)
     const lower=at(foot,0,6)
     roll(route,6,5,9);roll(lower,6,5,9)
     tube(route,lower,.8,10);tube(lower,guide,.8,10)
     tube(route,bottom(tower),.8,10);tube(bottom(tower),tower,.8,10)
    }else beam(corner,at(right,-2*w,-5),5,5,9)
   }
   if(!over&&!down){
    const ankle=i===1?j.an:j.an2
    const toe=at(ankle,0,-5,10),heel=bottom(toe)
    beam(base(i,toe.z),heel,6);beam(heel,toe,5)
    beam(at(toe,0,-4,-7),at(toe,0,17,9),19,5,10)
    for(const k of [0,1,2])roll(at(toe,0,k*5,k*4-6),17,.7,8)
   }
  }
 }
 function decline(j,q){
  const w=hoist?48:46,z=hoist?-36:-43
  chassis(z,w,false)
  const seatPost=at(j.hip,0,-15,4),pivotSeat=at(bottom(hip),0,7,-8)
  beam(pivotSeat,seatPost,8,8);roll(pivotSeat,13,4,5)
  box(seatPost,34,6,32,upholstery);box(at(seatPost,0,-4),30,3,29)
  roll(at(seatPost,0,-8),14,2,4)
  const spine=t=>mid(j.hip,j.sh,t).addScaledVector(j.forward,-16)
  const pad=(a,b,w)=>beam(spine(a),spine(b),w,8,upholstery)
  pad(-.03,.58,29);pad(.60,1.08,32);pad(1.10,1.43,20)
  const support=t=>spine(t).addScaledVector(j.forward,-6)
  beam(support(-.08),support(1.36),8,6)
  beam(support(-.04),at(seatPost,0,-4),7,6)
  beam(pivotSeat,support(.32),6,6)
  if(!hoist)beam(at(bottom(hip),0,2,z),support(.69),6,5)
  else roll(support(.32),12,4,3)
  for(const i of pair){
   const {pivot,move,grip:h}=pressLink(i,q,independentPress)
   const rear=V(i*w,floor+3,z),end=move(V(i*47,hoist?41:40,hoist?9:5))
   const crown=at(rear,0,hoist?105:floor*-1+109)
   const post=at(rear,0,0,hoist?-29:-13)
   rail(post,rear);beam(post,crown,8)
   beam(at(rear,0,0,34),mid(post,crown,.56),6)
   beam(crown,at(crown,-i*w),6)
   bearing(pivot,i)
   if(hoist){
    const arm=move(V(i*44,35,-27)),horn=move(V(i*47,8,-22))
    beam(rear,pivot,8);beam(at(rear,0,0,63),pivot,7)
    beam(pivot,arm,8);beam(arm,horn,6);plates(horn,i,17)
    
    const elbow=move(V(i*45,18,9))
    const socket=angledGrip(i,q)
    beam(arm,elbow,6);beam(pivot,elbow,6)
    const stem=move(V(i*45,30,9))
    tube(elbow,stem,2.55,finish+2)
    bow(stem,move(V(i*45,34,9)),socket,2.35,finish+2)
    const step=at(j[i===1?'an':'an2'],0,0,7)
    deck(step,18,27);beam(at(step,0,-7),pivotSeat,5)
    plates(mid(post,crown,.20),i,16);plates(mid(post,crown,.75),i,13)
   }else{
    const elbow=move(V(i*48,83,12)),horn=move(V(i*51,86,65))
    beam(crown,pivot,7);beam(mid(post,crown,.76),mid(crown,pivot,.42),5)
    beam(pivot,elbow,8);beam(elbow,end,6);beam(pivot,horn,7)
    beam(horn,elbow,6);plates(horn,i,18)
    beam(mid(post,crown,.39),mid(crown,pivot,.87),5)
    beam(at(rear,0,0,69),mid(post,crown,.28),6)
    rail(rear,at(rear,0,0,89));shoe(at(rear,0,0,89))
    for(const t of [.15,.39,.68])plates(mid(post,crown,t),i,t<.2?18:13)
   }
   if(!hoist)tube(end,angledGrip(i,q),2.15,finish+2)
  }
 }
 // RS-2301: the seat carriage and the press levers have separate pivots.
 function rocIt(j,q){
  const black=rsMat,tan=black+1,steel=black+2,gold=black+3,chrome=black+4
  const tower=V(-17,floor+3,104)
  box(tower,58,7,30,black)
  box(at(tower,0,71,12),53,140,5,black)
  box(at(tower,0,140),56,5,27,steel)
  box(at(tower,0,114,-7),46,49,8,black)
  box(at(tower,0,124,-12),26,11,1,steel)
  box(at(tower,0,111,-12),20,2,1,gold)
  for(let k=0;k<12;k++){
   const block=at(tower,0,6+k*3.5+(k>=8?27*q:0))
   box(block,26,3,13,steel)
   box(at(block,8,0,-7),6,1.8,1,chrome)
   if(k===8)tube(at(block,0,0,-6),at(block,0,0,-11),1.6,gold)
  }
  const seat=at(j.hip,0,-14,6)
  box(seat,36,8,38,tan);box(at(seat,0,-5),32,3,34,black)
  const spine=(t,d=-16)=>mid(j.hip,j.sh,t).addScaledVector(j.forward,d)
  beam(spine(.03),spine(1.10),30,9,tan)
  beam(spine(1.16),spine(1.51),20,10,tan)
  beam(spine(-.24,-23),spine(1.41,-23),8,6,steel)
  beam(spine(-.21,-22),at(seat,0,-5),7,7,black)
  const cross=at(seat,0,-12)
  roll(cross,43,4,steel)
  tube(seat,cross,4,chrome);roll(at(seat,0,-8,9),19,1.8,gold)
  for(const i of pair){
   const foot=at(tower,i*23),rear=V(i*23,floor+3,-41)
   const railEnd=V(i*23,floor+3,84)
   beam(foot,railEnd,8,8,black);beam(railEnd,rear,8,8,black);shoe(rear);shoe(foot)
   const face=at(foot,i*6)
   box(at(face,0,69),2,135,22,steel)
   for(const y of [9,38,114,131])roll(at(face,i,y,-6),2,1.1,chrome)
   tube(at(foot,0,3,10),at(foot,0,139,10),3,steel)
   tube(at(tower,i*9,3),at(tower,i*9,104),1,chrome)
   box(at(foot,0,70),11,139,26,black)
   tube(at(foot,0,2,-11),at(foot,0,139,-11),3,steel)
   const rocker=at(cross,i*20),axle=at(rear,0,7,15)
   bow(axle,at(rocker,0,-10,-20),rocker,5,steel)
   beam(rocker,at(rear,0,5,56),6,7,black)
   roll(axle,10,4,steel);roll(rocker,11,4,black)
   cap(at(rocker,i*5),i,2.4)
   const {pivot,move,grip}=pressLink(i,q,independentPress)
   const base=V(i*23,floor+3,pivot.z)
   beam(base,pivot,8,8,black);beam(at(base,0,0,32),pivot,6,7,steel)
   const upper=move(V(i*47,54,25))
   // RS-2301 bows out laterally. Keep the control point on the side-view chord.
   const curve=mid(pivot,upper).setX(i*80)
   bow(pivot,curve,upper,3.5,steel)
   tube(upper,grip,2.2,chrome);roll(grip,17,1.9,black);roll(upper,5,3.5,gold)
   const alt=move(V(i*48,37,14))
   bow(upper,move(V(i*51,50,13)),alt,1.8,black);tube(alt,move(V(i*48,35,13)),2,chrome)
   const crank=move(V(i*34,-26,61))
   beam(pivot,crank,6,7,steel);beam(crank,rocker,5,5,black)
   for(const p of [pivot,crank]){roll(p,9,5,black);roll(at(p,i*5),2,2,chrome)}
   const step=at(j[i===1?'an':'an2'],0,-7,6)
   beam(step,rocker,4,5,steel);box(step,18,4,29,black)
   const stop=at(foot,0,70,-19)
   beam(foot,stop,5,5,steel)
   tube(at(tower,i*8,40+27*q),at(tower,i*8,115),.7,black)
  }
  roll(at(tower,0,70,-19),49,6,steel)
  for(const i of pair){
   const edge=at(tower,i*25,0,13)
   tube(edge,at(edge,0,130),1.7,steel)
   bow(at(edge,0,130),at(edge,0,142),at(tower,i*15,142,12),1.7,steel)
  }
  for(const dy of [22,35,48])box(at(tower,0,dy,15),35,1,1,steel)
  roll(V(0,floor+3,-41),48,4,steel)
 }
 function draw(j,t,q,weightBar){
 n=0
 const hands=mid(j.ha,j.ha2),feet=mid(j.an,j.an2),knees=mid(j.kn,j.kn2)
 // After release the ball travels independently of the hands.
 const ballCenter=hands.clone()
 if(m==='medicine-ball'){
  if(x==='wall-ball'){
   const flight=Math.max(0,1-((t-.5)/.105)**2)
   ballCenter.y+=62*flight
   ballCenter.z+=34*Math.max(0,1-Math.abs(t-.5)/.105)
  }else if(x==='medicine-ball-slam'){
   const u=Math.max(0,1-Math.abs(t-.5)/.095)
   ballCenter.y+=(floor+13-hands.y)*u*u
   ballCenter.z+=8*u
  }
 }
 const each=fn=>{for(const i of pair){const k=i===1?'':'2';fn(i,j['ha'+k],j['el'+k],j['an'+k],j['kn'+k],k)}}
 function tread(lo,hi,width,depth){
  const axis=init.to.clone().sub(init.an).normalize(),normal=V(0,axis.z,-axis.y)
  const p=z=>at(C).addScaledVector(axis,z).addScaledVector(normal,-4-depth/2)
  const a=p(lo),b=p(hi)
  beam(a,b,width,depth,9).userData.tread=true
  for(let z=lo+3;z<hi;z+=5)roll(p(z).addScaledVector(normal,depth/2),width-4,.6,5)
  return match(/reverse/)?[b,a]:[a,b]
 }
 const upright=is(/^(chest-press|bench-plate|horizontal-bench|incline-press|super-incline|decline-press|wide-chest|chest-back|super-fly|pec-fly|shoulder-press|lateral-raise|row-|low-row|dy-row|mid-row|high-row|lat-pulldown-fixed|front-pulldown|wide-pulldown|pullover|biceps|triceps|seated-dip|dip-plate|low-back)/)
 const rowing=is(/row/),down=match(/pulldown/),fly=is(/fly/),lateral=is(/lateral-raise/),arms=is(/biceps|triceps/),dips=is(/dip/),core=is(/low-back/)
 // Photo-specific frames. Hand locations come from the animated skeleton.
 function aura33(){
  seat(hip,32,32)
  const tower=stack(V(0,0,91),q),top=at(tower,0,64)
  beam(tower,top,26,16,9)
  const pad=at(knees,0,13,-9)
  beam(at(tower,0,pad.y-tower.y),pad,6)
  for(const i of pair){
   roll(at(pad,i*13),25,7,5)
   const head=at(top,i*17),root=V(i*32,48,84)
   bow(at(tower,i*17),at(head,0,18),at(top,0,7),3.4)
   beam(root,at(tower,i*14),6)
   const h=i===1?j.ha:j.ha2,tip=at(h,i*11)
   beam(root,tip,5,7,9);bearing(root,i)
   tube(tip,at(h,-i*10),2,5)
   const bridge=at(head,0,-19,-27)
   bow(at(head,0,-30),at(head,0,16,-26),bridge,3.2)
   beam(bridge,at(bridge,-i*17),4)
   const link=mid(root,tip,.29)
   tube(bridge,link,1.2,5)
   tube(at(head,0,-19),at(top,0,-19),2)
  }
 }
 function versaRow(){
  seat(hip,32,35);back(j,true,true)
  const tower=stack(V(0,0,89),q),top=at(tower,0,51)
  beam(tower,top,27,15,9)
  const pad=mid(hip,j.sh,.66).addScaledVector(j.forward,21)
  beam(pad,at(pad,0,0,45),5)
  for(const i of pair){
   const head=at(top,i*18),pivot=V(i*35,36,83),foot=V(i*33,floor+3,29)
   bow(at(tower,i*18),at(head,0,15),at(top,0,9),4)
   beam(foot,bottom(tower),6);shoe(foot)
   bow(foot,at(pivot,0,17,-27),pivot,3.6)
   beam(pivot,at(tower,i*13),6);bearing(pivot,i)
   beam(at(pad,0,0,45),pivot,5)
   const h=i===1?j.ha:j.ha2,outer=at(h,i*10)
   beam(pivot,outer,5,6,9);tube(outer,h,2)
   sleeve(at(h,0,-11),at(h,0,11),2)
  }
 }
 function hammerBase(w,rear,front){
  seat(hip)
  for(const z of [rear,front])beam(V(-w,floor+3,z),V(w,floor+3,z),6)
  beam(V(0,floor+3,rear),V(0,floor+3,front),7)
  for(const i of pair){
   const a=V(i*w,floor+3,rear),b=V(i*w,floor+3,front)
   rail(a,b);shoe(a);shoe(b)
  }
 }
 function wideHammer(){
  hammerBase(52,-32,114)
  const pad=at(knees,0,13,-10)
  for(const i of pair){
   const p=V(i*52,61,77),foot=V(i*52,floor+3,106),k=at(p,0,-32,22)
   beam(foot,k,7);beam(k,p,7);beam(p,at(p,-i*52),6)
   beam(V(i*52,floor+3,42),k,6)
   plates(k,i,15);plates(at(foot,0,21),i,14)
   const post=at(pad,i*25)
   beam(bottom(post),V(i*52,floor+3,post.z),5);beam(bottom(post),at(post,0,30),5);beam(at(post,0,30),p,5)
   roll(at(pad,i*12),24,7,5)
   const h=i===1?j.ha:j.ha2,end=at(h,i*17),bend=mid(p,end,.44)
   bend.x-=i*8;bend.z-=7
   beam(p,bend,7,7,9);beam(bend,end,6,7,9)
   tube(end,at(h,-i*9),2,5);bearing(p,i)
   const load=mid(p,bend,-.75)
   beam(p,load,7);plates(load,i,16)
  }
 }
 function dyHammer(){
  hammerBase(49,-41,96);back(j,true,true)
  for(const i of pair){
   const top=V(i*49,121,86),ankle=V(i*49,floor+3,92),k=at(top,0,-78,-18)
   beam(ankle,k,7);beam(k,top,7);beam(k,V(i*49,floor+3,-41),6)
   beam(top,at(top,-i*49),6);plates(k,i,14);plates(mid(ankle,k,.38),i,16)
   const p=at(top,0,-6,-27),h=i===1?j.ha:j.ha2
   beam(top,p,7);bearing(p,i)
   const outer=at(h,i*13),load=mid(p,outer,1.45)
   const dy=outer.y-p.y,dz=outer.z-p.z
   load.y=p.y+.48*dy-.64*dz
   load.z=p.z+.48*dz+.64*dy
   beam(p,outer,6,7,9);beam(p,load,7,7,9)
   beam(mid(p,load,.7),mid(p,outer,.48),4)
   plates(load,i,17);tube(outer,at(h,-i*9),2,5)
  }
 }
 function highHammer(){
  hammerBase(47,-30,108);back(j,true,true)
  for(const i of pair){
   const p=V(i*47,131,83),a=V(i*47,floor+3,108),k=mid(a,p,.55)
   k.z-=16
   beam(a,k,7);beam(k,p,7);beam(p,at(p,-i*47),6)
   for(const t of [.25,.52,.76])plates(t<.52?mid(a,k,t*2):mid(k,p,(t-.52)*2),i,13)
   const h=i===1?j.ha:j.ha2,end=at(h,i*15,22)
   beam(p,end,7,7,9);bearing(p,i)
   tube(end,at(end,0,-22),2);tube(at(end,0,-22),at(h,-i*9),2,5)
   tube(at(h,-i*9),at(end,-i*15),1.7)
   const load=mid(p,end,-.32)
   load.y+=.48*(end.z-p.z);load.z-=.48*(end.y-p.y)
   beam(p,load,6);plates(load,i,15)
   const post=at(knees,i*24,13,-6)
   beam(bottom(post),V(0,floor+3,post.z),5);beam(bottom(post),at(post,0,28),5);beam(at(post,0,28),at(post,-i*24,0),5)
   roll(at(post,-i*12),24,6,5)
  }
 }
 function hammerPullover(){
  seat(hip,40,42,.16);back(j)
  const head=mid(hip,j.sh,1.28).addScaledVector(j.forward,-16)
  box(head,26,14,10,5)
  for(const i of pair){
   const a=V(i*58,floor+3,77),b=V(i*58,floor+3,-76),top=V(i*58,83,-54)
   shoe(a);shoe(b);beam(a,top,7);beam(b,top,7)
   beam(at(a,0,18,-16),at(b,0,18),6);beam(b,at(b,-i*58),7)
   beam(at(b,0,18),at(hip,0,-20),6);beam(top,at(top,-i*58),6)
   plates(mid(b,top,.68),i,14)
   const p=at(top,-i*16,-15,35),h=i===1?j.ha:j.ha2,e=i===1?j.el:j.el2
   beam(top,p,6);bearing(p,i)
   const mount=at(e,i*7),tip=at(h,i*10)
   beam(p,mount,6,7,9);roll(mount,16,6,5)
   tube(mount,tip,2);tube(tip,at(h,-i*10),2,5)
   const load=mid(p,mount,-.55)
   load.y-=.8*(mount.z-p.z);load.z+=.8*(mount.y-p.y)
   beam(p,load,6);plates(load,i,16)
  }
  beam(V(0,floor+3,-76),bottom(hip),7)
 }
 function aura60(){
  const high=x==='assisted-pull-up',tower=stack(V(0,0,-69),high?1-q:q)
  const y=high?H.y:init.el.y+86,top=V(0,y,-69),pad=at(knees,0,-10)
  beam(tower,top,32,18,9);box(pad,46,9,37,5)
  const base=V(0,floor+3,36)
  for(const i of pair){
   const toe=at(base,i*44),heel=V(i*44,floor+3,-69)
   rail(toe,heel);beam(toe,base,6);beam(heel,bottom(tower),6)
   const step=at(toe,0,29)
   beam(toe,step,6);box(step,18,5,20,5);shoe(toe)
   const edge=at(top,i*19)
   beam(at(bottom(tower),i*19),edge,6)
   bow(edge,at(edge,0,16),at(top,0,15),3.4)
   const guide=V(i*23,pad.y,-52)
   beam(guide,at(pad,i*19),6);beam(guide,at(guide,-i*23,0,-17),6)
   tube(bottom(guide),V(guide.x,y,guide.z),1.6)
   const h=high?V(i*30,y-82,4):i===1?j.ha:j.ha2
   beam(V(i*19,h.y,-69),at(h,0,0,-14),5)
   tube(at(h,0,0,-14),at(h,0,0,15),2.3,5)
   const horn=V(i*41,y,high?H.z:4)
   bow(at(edge,0,-66),at(horn,0,-45),horn,4)
   tube(at(horn,-i*41),at(horn,i*17),2,5)
   tube(horn,at(horn,0,0,16),2,5)
  }
 }

 // RS-2201: side stack, central wishbone and paired hooked grips.
 function rs2201(){
  const base=V(0,floor+3,34),mast=V(-72,floor+3,25)
  beam(base,mast,9);beam(base,at(base,0,0,-61),9)
  box(at(mast,0,55,10),32,109,9,finish+1)
  for(const i of pair){
   box(at(mast,i*15,54,-4),4,108,20,finish+1)
   tube(at(mast,i*10,0,-5),at(mast,i*10,107,-5),1.4)
  }
  box(at(mast,0,59,3),23,94,3,5)
  box(at(mast,0,108),35,5,31,finish+2)
  for(let k=0;k<13;k++)box(at(mast,0,5+k*3.4+(k>=9?22*q:0),-5),26,3,13,9)
  const hub=V(0,86,56),neck=V(0,7,78),heel=at(base,0,0,33)
  beam(heel,neck,10,9,9);beam(neck,hub,9,10,9);beam(heel,base,8)
  roll(hub,32,5,5)
  const fork=mid(hub,hands,.23)
  beam(hub,fork,8,8,9)
  const pan=at(j.hip,0,-14,4)
  box(pan,36,8,37,finish).rotation.x=-.19
  const stop=at(knees,0,13,-10)
  beam(at(pan,0,-6),at(stop,0,-32),6);beam(at(stop,0,-32),stop,5)
  for(const i of pair){
   const h=i===1?j.ha:j.ha2,tip=at(h,-i*10)
   const side=at(fork,i*24);beam(fork,side,5);beam(side,tip,5,6,9);roll(h,22,2,5)
   const hook=at(tip,0,-12,-4)
   tube(tip,hook,2,9);tube(hook,at(hook,i*13,-5,-6),2,5)
   roll(at(stop,i*12),23,7,finish)
   const a=at(base,i*16,0,-49),b=at(pan,i*14,-6)
   beam(a,b,7);beam(a,at(base,i*16),7);beam(at(base,i*16),b,6)
   beam(at(base,i*16),base,7);bearing(b,i)
   beam(at(neck,i*5),at(base,i*16),6)
  }
 }
 // RS-2203: compact forward lever and tilting seat on twin rockers.
 function rs2203(){
  const mast=V(-69,floor+3,38),foot=V(0,floor+3,45)
  beam(mast,foot,9);beam(foot,at(foot,0,0,-67),8)
  box(at(mast,0,52,10),34,105,9,finish+1)
  for(const i of pair){
   box(at(mast,i*15,52,-6),4,105,22,finish+1)
   tube(at(mast,i*9,0,-6),at(mast,i*9,103,-6),1.4)
  }
  box(at(mast,0,104),37,5,33,9)
  box(at(mast,0,52,3),24,91,4,5)
  for(let k=0;k<14;k++)box(at(mast,0,7+3.45*k+(k>=9?19*q:0),-6),26,3,13,9)
  const pan=at(j.hip,0,-14,1)
  box(pan,37,8,38,finish).rotation.x=-.31+.09*q
  const axle=V(0,-24,55)
  roll(axle,69,5,9)
  for(const i of pair){
   const h=i===1?j.ha:j.ha2,p=at(axle,i*33),outer=at(h,i*13)
   const knee=mid(p,outer,.42);knee.z+=13
   beam(p,knee,8,8,9);beam(knee,outer,7,7,9);bearing(p,i)
   tube(outer,h,2);sleeve(at(h,0,-11),at(h,0,11),2.2)
   const a=at(foot,i*24,0,-68),b=at(pan,i*15,-6),c=at(foot,i*24)
   beam(a,c,7);beam(c,p,7);beam(c,foot,7)
   beam(a,b,7);beam(b,mid(a,c,.62),6);bearing(b,i)
   beam(p,at(c,0,0,40),6);shoe(at(c,0,0,40))
   const pedal=at(i===1?j.an:j.an2,0,-5,6)
   beam(p,pedal,5);beam(at(pedal,0,-3,-7),at(pedal,0,13,11),18,4,5)
  }
 }
 // RS-2700: fixed access steps on the inclined posts, separate moving foot support.
 function rs2700(){
  const high=x==='assisted-pull-up',cx=H.x,y=high?H.y: H.y+102
  const rear=V(cx,floor+4,-76),crown=V(cx,y-6,-76)
  const height=crown.y-rear.y
  box(at(mid(rear,crown),0,0,-6),42,height,12,finish+1)
  for(const i of pair)box(at(mid(rear,crown),i*17,0,6),7,height,14,9)
  for(let k=0;k<15;k++)box(at(rear,0,6+k*3.5+(k>=10?23*(high?1-q:q):0),7),26,3,13,9)
  box(at(mid(rear,crown),0,0,1),27,height-17,4,5)
  beam(at(crown,-21),at(crown,21),9)
  const pad=V(cx,feet.y-7,23)
  box(pad,49,7,38,5)
  for(let k=-2;k<=2;k++)box(at(pad,0,4,k*6),44,1,1,9)
  for(const i of pair){
   const a=at(rear,i*41),toe=V(cx+i*41,floor+4,64),top=V(toe.x,y,-12)
   beam(a,rear,8);beam(a,toe,8);shoe(toe)
   beam(toe,top,8,8,9).userData.raked=i
   bow(top,at(top,0,2,-58),at(crown,i*17),4,9)
   const horn=V(top.x,y,0)
   beam(top,horn,6);tube(horn,at(horn,-i*41),2,5)
   tube(horn,at(horn,i*15,-7,12),2.3,5);roll(horn,6,3,finish+5)
   for(const rise of [29,58]){
    const post=mid(toe,top,rise/(top.y-toe.y)),step=at(post,0,0,12)
    beam(post,step,5);box(step,24,4,23,9)
    for(const dz of [-6,0,6])box(at(step,0,2,dz),22,1,1,5)
   }
   const h=high?V(cx+i*25,y-102,18):i===1?init.ha:init.ha2
   const link=mid(toe,top,(h.y-toe.y)/(top.y-toe.y))
   beam(link,at(h,0,0,-15),5);tube(at(h,0,0,-15),at(h,0,0,17),2.4,5)
   roll(at(h,0,0,17),5,2.7,finish+4)
   const guide=V(cx+i*19,pad.y,-59)
   beam(guide,at(pad,i*19),6,7,9)
   tube(at(a,-i*22,0,17),at(crown,i*19,0,17),1.6)
   box(guide,7,15,8,9)
  }
 }

 // RS-2501. The seat rocker and footrest follow the same carriage.
 function rs2501(){
  const mast=V(-79,floor+3,23),root=V(0,floor+3,-26)
  stack(mast,q);beam(mast,root,8)
  const pan=at(j.hip,0,-14,3),rest=at(feet,0,-6,9)
  box(pan,37,8,38,finish).rotation.x=-.14-.08*q
  back(j);deck(at(rest,0,6),47,32)
  const hub=V(0,31,-77)
  beam(root,hub,8,8,9);roll(hub,40,6,9)
  for(const i of pair){
   const a=at(root,i*17),b=at(pan,i*13,-6)
   beam(root,a,6);beam(a,b,7);beam(b,at(rest,i*15),6)
   beam(a,at(a,0,0,75),6);beam(at(a,0,0,38),b,6);bearing(b,i)
   const h=i===1?j.ha:j.ha2,k=at(h,0,0,-13)
   beam(at(hub,i*18),k,6,7,9)
   beam(mid(hub,k,.32),at(hub,i*18),5)
   tube(k,at(h,0,0,12),2.2,5)
   tube(k,at(k,0,19),2.3,9);tube(at(k,0,17),at(k,0,21),2.6,finish+4)
  }
 }
 function aura23(){
  const tower=stack(V(-80,0,44),q),post=V(0,71,-58)
  seat(hip,35,34,.09);back(j)
  beam(bottom(post),post,8);beam(bottom(post),bottom(hip),7)
  beam(at(tower,0,-50),at(post,0,-44),7)
  roll(post,94,4,9)
  for(const i of pair){
   const {pivot,move}=pressLink(i,q,independentPress)
   const end=move(V(52*i,74,9)),joint=move(V(57*i,72,-42))
   beam(at(post,45*i),pivot,6);bearing(pivot,i)
   beam(pivot,joint,7);beam(joint,end,5,6)
   beam(mid(pivot,joint,.42),mid(joint,end,.45),4)
   const h=i===1?j.ha:j.ha2
   tube(end,at(h,-i*10),2.1,5);tube(h,move(V(i*37,65,22)),2,5)
   beam(at(bottom(post),i*29),at(post,i*29),6)
   beam(bottom(post),at(bottom(post),i*29),6)
  }
 }
 function hammerShoulder(){
  seat(hip,38,36,.13);back(j)
  const rear=V(0,floor+4,-87)
  beam(rear,bottom(hip),8)
  for(const i of pair){
   const a=at(rear,i*55),b=at(a,0,0,125),k=V(i*55,36,-49),top=V(i*55,126,-67)
   beam(a,rear,7);rail(a,b);shoe(b);beam(a,k,8);beam(k,top,7)
   beam(top,at(top,-i*55),6);beam(a,top,6)
   for(const t of [.13,.39,.7])plates(mid(a,top,t),i,15)
   const {pivot,move,grip}=pressLink(i,q)
   beam(top,pivot,7);bearing(pivot,i)
   const elbow=move(V(i*48,64,-24)),tail=move(V(i*51,38,-95))
   beam(pivot,elbow,7,7,9);beam(elbow,at(grip,i*9),5,6,9)
   tube(at(grip,i*9),at(grip,-i*11),2.2,5)
   beam(pivot,tail,6);plates(tail,i,14)
  }
 }
 function aura21(){
  const tower=stack(V(-87,0,36),q),post=V(0,60,-39)
  seat(hip,35,34);back(j)
  box(V(0,77,-17),24,20,9,5)
  beam(bottom(post),post,7);beam(bottom(post),bottom(hip),7)
  beam(at(tower,0,-22),at(post,0,-20),7)
  roll(post,56,4,9)
  for(const i of pair){
   const p=at(post,i*20),e=i===1?j.el:j.el2,h=i===1?j.ha:j.ha2
   tube(p,at(p,0,0,8),16,9);bearing(p,i)
   const pad=at(e,i*8),arm=at(pad,0,0,-34)
   beam(at(p,0,0,8),arm,6);beam(arm,pad,5)
   tube(at(pad,0,0,-6),at(pad,0,0,13),7,5)
   tube(pad,at(h,i*8,-7),2.4);tube(at(h,i*8,-7),at(h,0,-7),2)
   sleeve(at(h,0,-8),at(h,0,11),2)
  }
 }
 function rs1502(){
  const tower=stack(V(-80,0,52),q),base=V(0,floor+3,75)
  beam(bottom(tower),base,8);beam(base,bottom(hip),8)
  seat(j.hip,32,31,.08)
  const chest=mid(j.hip,j.sh,.7).addScaledVector(j.forward,16)
  box(chest,23,31,9,finish)
  const post=at(j.sh,0,0,66)
  beam(base,post,8,8,9);beam(chest,at(post,0,-18),6)
  roll(post,53,5,9)
  for(const i of pair){
   const e=i===1?j.el:j.el2,h=i===1?j.ha:j.ha2
   const pin=at(post,i*20),pad=at(e,i*9*Math.cos(q*1.38),-9*Math.sin(q*1.38)),arm=at(pad,0,0,51)
   beam(pin,arm,7,7,9);roll(pin,9,5,finish+4)
   beam(arm,pad,5);tube(at(pad,0,0,-9),at(pad,0,0,16),7,finish)
   tube(at(pad,0,0,-10),at(pad,0,0,-8),5,8)
   tube(arm,at(h,0,11),2.2,9);sleeve(at(h,0,-9),at(h,0,11),2)
   const pedal=at(i===1?j.an:j.an2,0,-6,7)
   beam(base,pedal,6);box(pedal,19,5,27,9)
  }
 }
 function hammerLateral(){
  seat(hip,38,35,.13);back(j)
  const root=V(0,floor+3,-69)
  beam(root,bottom(hip),8)
  for(const i of pair){
   const a=at(root,i*39),post=V(i*22,60,-36),b=at(a,0,0,101)
   rail(a,b);beam(root,a,7);beam(a,post,7)
   beam(post,at(post,-i*22),6);plates(mid(a,post,.23),i,14)
   const e=i===1?j.el:j.el2,pad=at(e,i*9*Math.cos(q*1.38),-9*Math.sin(q*1.38)),k=at(pad,0,0,-39)
   beam(post,k,7,7,9);beam(k,pad,6,6,9)
   box(pad,9,22,24,5).rotation.z=-i*q*1.38
   const horn=at(k,0,0,-37)
   beam(k,horn,6);tube(at(horn,0,0,-3),at(horn,0,0,3),16,5)
   tube(horn,at(horn,0,0,-16),2.7,8);bearing(post,i)
  }
 }

 if(m==='shoulder-press-machine'&&hoist)rs2501()
 else if(m==='shoulder-press-converging')aura23()
 else if(m==='shoulder-press-plate')hammerShoulder()
 else if(m==='lateral-raise-machine')aura21()
 else if(m==='lateral-raise-facing')rs1502()
 else if(m==='lateral-raise-plate')hammerLateral()
 else if(m==='biceps-machine'){
  seat(hip,29,27)
  const tower=stack(V(0,0,93),q),stand=V(0,37,23)
  bow(at(tower,0,20),at(tower,0,31,-20),V(0,44,40),5)
  roll(at(tower,0,-24,-13),12,11,9)
  beam(bottom(stand),stand,7);beam(stand,at(tower,0,-10),8)
  beam(V(0,49,12),V(0,34,39),58,9,5)
  each((i,h,e)=>{
   const axle=at(e,13*i),lug=at(h,13*i)
   beam(at(tower,14*i,-2),axle,7,9);bearing(axle,i)
   beam(axle,lug,5,6,9);roll(at(h,i*3),23,2,5)
   beam(lug,at(lug,0,0,10),4);tube(at(lug,0,0,10),at(tower,i*13,-39),1,9)
  })
 }
 else if(m==='biceps-back'){
  const tower=stack(V(-67,0,48),q)
  seat(j.hip,34,35,.12+.12*q);back(j)
  each((i,h,e,an)=>{
   const foot=at(an,0,-6,7),heel=V(i*23,floor+4,-33),p=at(e,i*11),elbow=at(p,0,-13,-18)
   rail(heel,bottom(foot));beam(bottom(foot),foot,6);box(foot,21,4,28,9).rotation.x=.32
   beam(heel,elbow,7);beam(elbow,p,7);bearing(p,i)
   beam(p,at(h,11*i),5,5,9);roll(at(h,3*i),21,2,5)
   beam(heel,at(j.hip,i*13,-15),6);beam(heel,bottom(hip),6)
   tube(elbow,at(j.sh,i*12,1,-20),2,8)
  })
 }
 else if(m==='biceps-plate'){
  seat(hip,31,28);base(hip,-16,79,83)
  beam(V(0,49,13),V(0,33,42),63,9,5)
  each((i,h,e)=>{
   const axle=at(e,16*i),foot=V(i*36,floor+3,3),toe=at(foot,0,0,76)
   rail(foot,toe);beam(foot,axle,7);beam(toe,axle,6);bearing(axle,i)
   beam(axle,V(i*26,42,21),5)
   const load=at(axle,0,-51*Math.cos(.34+.77*q),51*Math.sin(.34+.77*q))
   beam(axle,load,7,6,9);plates(load,i,16)
   beam(axle,at(h,16*i),5,5,9);roll(at(h,5*i),24,2,5)
  })
 }
 else if(m==='triceps-machine'){
  seat(hip,30,28);const tower=stack(V(0,0,95),q)
  beam(V(0,48,10),V(0,32,37),60,10,5)
  bow(at(tower,0,19),at(tower,0,28,-24),V(0,46,32),4)
  const post=V(0,37,23)
  beam(bottom(post),post,7);beam(post,at(tower,0,-19),8)
  each((i,h,e)=>{
   const pivot=V(i*34,43,31),end=at(h,i*14)
   beam(at(tower,i*12,6),pivot,8);bearing(pivot,i)
   beam(pivot,end,6,6,9);roll(at(h,4*i),23,2,5)
   roll(pivot,7,9,9)
  })
 }
 else if(m==='triceps-overhead'){
  stack(V(-72,0,49),q);seat(j.hip,33,36,.12+.13*q);back(j,false,true)
  each((i,h,e,an)=>{
   const rear=V(i*25,floor+3,-52),shoePad=at(an,0,-7,6),knee=V(i*28,7,-44)
   const axle=V(i*38,39,-65),tip=at(h,-10*i,-2,-3)
   rail(rear,bottom(shoePad));beam(rear,knee,8);beam(knee,axle,7)
   beam(knee,at(j.hip,12*i,-13),7);beam(rear,bottom(hip),6)
   bearing(axle,i);beam(axle,tip,6,6,9)
   tube(tip,h,2.2,5);tube(h,at(h,16*i,2,4),2.2,5);roll(at(h,16*i,2,4),3,2.5,9)
   beam(bottom(shoePad),shoePad,7);box(shoePad,23,5,27,9).rotation.x=.38
  })
 }
 else if(m==='seated-dip'&&!hoist){
  seat();back(j);const tower=stack(V(-77,0,22),q)
  beam(at(tower,0,-7),V(0,47,-26),7)
  each((i,h)=>{
   const p=V(i*38,51,-48),brace=V(i*38,18,-49),gr=at(h,0,0,-9)
   beam(bottom(brace),p,7);beam(bottom(brace),bottom(hip),7)
   beam(p,V(0,49,-24),7);bearing(p,i)
   beam(p,at(gr,i*20),6);beam(at(gr,i*20),gr,5)
   sleeve(gr,at(h,0,0,12),2.4)
  })
 }
 else if(m==='seated-dip'&&hoist){
  stack(V(-67,0,49),q);seat(j.hip,34,32,.11+.1*q);back(j,false,true)
  each((i,h,e,an)=>{
   const foot=at(an,0,-7,8),rear=V(i*24,floor+4,-55),p=V(i*36,42,-72)
   rail(rear,bottom(foot));beam(rear,p,7);bearing(p,i)
   beam(at(rear,0,21,-5),at(j.hip,i*12,-14),7);beam(rear,bottom(hip),6)
   beam(at(j.hip,i*12,-18),foot,6,6,8);box(foot,22,4,29,9).rotation.x=.29
   const bend=at(h,i*18,5,-22)
   beam(p,bend,6,6,9);tube(bend,at(h,0,0,-8),3,9)
   sleeve(at(h,0,0,-8),at(h,0,0,10),2.2);roll(at(h,0,0,10),4,2.4,finish+4)
  })
 }
 else if(m==='lat-pulldown-fixed'&&hoist)rs2201()
 else if(m==='mid-row-rocking'&&hoist)rs2203()
 else if(m==='assisted-machine'&&hoist)rs2700()
 else if(m==='lat-pulldown-fixed'&&!hoist)aura33()
 else if(m==='wide-pulldown-plate')wideHammer()
 else if(m==='row-diverging')versaRow()
 else if(m==='dy-row-plate')dyHammer()
 else if(m==='high-row-machine')highHammer()
 else if(m==='pullover-machine')hammerPullover()
 else if(m==='assisted-machine'&&!hoist)aura60()
 else if(rs2301)rocIt(j,q)
 else if(m==='chest-press-converging'){
  seat(hip);back(j)
  const mast=V(0,0,97)
  stack(mast,q)
  beam(bottom(mast),bottom(hip),8)
  beam(bottom(hip),V(0,floor+3,-52),8)
  beam(at(j.sh,0,-8,-13),at(j.hd,0,3,-12),22,8,5)
  for(const i of pair){
   const {pivot,move,grip}=pressLink(i,q,independentPress)
   const rear=V(i*35,floor+3,-52),foot=bottom(pivot)
   beam(rear,foot,7);beam(foot,bottom(mast),7)
   beam(rear,V(0,floor+3,-52),7)
   beam(foot,pivot,8);bearing(pivot,i)
   const cap=V(i*35,63,-34)
   bow(rear,V(i*35,65,-57),cap,3.6)
   beam(cap,at(j.sh,0,0,-14),6)
   beam(at(rear,0,34),at(foot,0,31),5)
   const toe=at(bottom(mast),i*14)
   bow(toe,at(toe,0,165),at(toe,0,124,-21),3.4)
   beam(at(toe,0,124,-21),at(toe,0,97),5)
   rail(foot,at(foot,0,0,12));shoe(at(foot,0,0,12))
   const joint=move(V(i*50,52,10))
   // S13 bows toward the selector tower, away from the seat.
   const heel=move(V(i*47,-26,26))
   beam(pivot,heel,6,6)
   bow(heel,move(V(i*51,7,33)),joint,3.2)
   const tip=move(V(i*36,52,10))
   tube(joint,tip,1.8,3)
   bow(joint,move(V(i*53,63,10)),move(V(i*45,64,10)),2.1)
   tube(move(V(i*45,64,10)),move(V(i*36,64,10)),1.8,3)
   tube(joint,grip,1.9,5)
  }
 }
 else if(m==='decline-press-machine')decline(j,q)
 else if(m==='neck-plate'){
  const steel=finish+1,root=bottom(hip),pan=at(hip,0,-14)
  box(pan,39,8,39,5);box(at(pan,0,-5),35,3,35,steel)
  tube(root,pan,4,8);tube(root,at(root,0,21),6,steel)
  roll(at(root,0,17),14,2,finish+4)
  const pivot=init.sh,theta=q*10*rad
  const move=(x,y,z)=>at(pivot,x).add(V(0,y,z).applyAxisAngle(X,theta))
  const shaft=move(0,29,13)
  roll(shaft,112,1.7,10)
  for(const i of pair){
   const rear=at(root,i*61,0,-68),front=at(root,i*61,0,72)
   const crown=at(hip,i*52,98,-19),peak=at(hip,i*52,96,28)
   const bend=at(hip,i*52,81,-49),lip=at(hip,i*52,89,38)
   const pin=at(pivot,i*52),lever=move(i*52,-20,-25)
   for(const p of [rear,front])shoe(p,13,13)
   for(const [a,b] of [[rear,bend],[bend,crown],[crown,peak],[peak,lip],[lip,front],[crown,pin],[peak,pin]])
    beam(a,b,6,6,steel)
   const lower=mid(rear,bend,.09),far=mid(front,lip,.09)
   beam(lower,far,6,7,steel);beam(lower,at(root,0,11,-68),6,7,steel)
   beam(at(root,0,11,-68),root,7,7,steel)
   for(const y of [14,45]){
    const a=mid(rear,bend,(y-rear.y)/(bend.y-rear.y)),b=mid(front,lip,(y-front.y)/(lip.y-front.y))
    beam(a,b,5,6,steel)
    if(y===14){
     plates(at(a,i*3),i,12);roll(at(b,i*6),18,2.5,8)
     for(const z of [-28,28]){
      const h=at(hip,i*28,25,z)
      beam(at(hip,i*57,14,z),at(h,0,-11),4,5,steel)
      tube(at(h,0,-11),at(h,0,10),1.9,5);roll(at(h,0,-10),5,2,8)
     }
    }
   }
   const top=move(i*52,29,13)
   beam(top,pin,6,6,10);beam(pin,lever,7,7,10);bearing(pin,i)
   roll(lever,13,3,8);plates(at(lever,i*6),i,16)
   const pad=move(i*4.6,29,13)
   box(pad,8.8,16,7,5).rotation.x=theta
  }
 }
 else if(x==='dip-plate-x'){
  chassis(-46,44,false);seat();back(j)
  roll(at(knees,0,11,-8),46,6)
  each((i,h)=>{
   const {pivot:p,load}=pullLink(i,q)
   beam(bottom(p),p,7);bearing(p,i)
   beam(at(bottom(p),0,0,30),mid(bottom(p),p,.8),6)
   rail(bottom(p),at(bottom(p),0,0,-52))
   beam(p,load,7);plates(load,i,16)
   const foot=bottom(p),store=at(foot,0,23,-27)
   beam(foot,store,6);beam(store,p,6);plates(store,i,12);beam(foot,at(foot,-p.x),7);beam(foot,bottom(hip),6)
   beam(p,at(bottom(p),0,0,-36),6)
   sleeve(p,at(p,i*6),4)
   const outer=h.clone().setX(p.x)
   beam(p,outer,6);beam(outer,at(h,0,0,-8),4);sleeve(at(h,0,0,-9),at(h,0,0,17),2.35)
   beam(at(knees,i*22,11,-8),at(hip,i*16,-17,8),4)
  })
 }
 else if(pullLayout)pullFrame(j,q)
 else if(pressSpec)pressFrame(j,q)
 else if(fly){
  const lying=m==='super-fly-plate',elbow=m==='pec-fly-machine'
  const r=lying?51:36,z=lying?-68:-37
  chassis(z,r,false);seat(j.hip,36,37,flyPan*rad+(hoist?.083*q:0));back(j)
  const towerBase=at(hip,-102,0,elbow?-19:z)
  const tower=lying?null:stack(towerBase,q)
  if(elbow){
   const base=bottom(towerBase)
   for(const side of pair){
    const edge=at(base,side*17,0,11)
    box(at(edge,0,53),3,105,4,finish+2)
    bow(at(edge,0,104),at(edge,0,139),at(base,0,134,10),2.5,finish+1)
   }
   box(at(base,0,54,11),30,102,2,finish+2)
   beam(at(base,0,46),at(hip,0,-2,-23),7)
  }
  if(hoist){
   const rear=at(hip,0,-18,-36)
   roll(rear,52,5,9)
   beam(bottom(rear),rear,7);beam(rear,at(j.hip,0,-16),8)
   for(const side of pair)beam(at(rear,side*21),at(j.sh,side*14,-21,-22),5)
  }
  if(lying){
   const toe=at(bottom(hip),0,0,68)
   beam(bottom(hip),toe,7);roll(toe,54,3,9)
   beam(toe,at(toe,0,32),7);beam(at(toe,0,32),at(hip,0,-15),7)
   const head=at(j.hd,0,-13,-9)
   beam(at(j.sh,0,-14,-11),head,25,9,5)
   const step=at(feet,0,-6,8)
   box(step,60,6,31,5);leg(step,60);beam(bottom(step),bottom(hip),8)
   for(const side of pair){
    const pad=t=>mid(j.hip,j.sh,t).addScaledVector(j.forward,-11).add(V(side*8,0,0))
    for(const [lo,hi] of [[.1,.53],[.57,1.02],[1.06,1.45]])beam(pad(lo),pad(hi),15,6,5)
   }
  }
  each((i,h,e,ank)=>{
   const post=at(hip,i*r,0,z),mount=at(post,0,lying?9:elbow?33:24,lying?22:11)
   const axis=lying?j.forward.clone():Y.clone()
   const pin=elbow?at(hip,i*13,-5,-8):at(j.sh,i*20).addScaledVector(axis,lying?-30:-27)
   const pad=elbow?mid(e,h):h
   const root=pad.clone().addScaledVector(axis,axis.dot(pin.clone().sub(pad)))
   const knuckle=mid(pin,root,.53).addScaledVector(axis,-11)
   if(elbow){
    mount.copy(at(hip,i*16,-8,-25))
    beam(mount,pin,6);beam(mount,bottom(post),5)
   }else{
    beam(bottom(post),mount,7);beam(mount,pin,6);beam(at(bottom(post),0,0,34),mount,5)
   }
   tube(pin.clone().addScaledVector(axis,-5),pin.clone().addScaledVector(axis,5),6,9)
   if(lying){
    const wrist=mid(root,h,.57)
    beam(pin,knuckle,6);beam(knuckle,root,6);beam(mid(pin,root,.28),root,4)
    tube(root,wrist,2.4)
   }else{
    const disc=at(pin,0,-5)
    tube(at(disc,0,-2),disc,elbow?13:10,9)
    for(let k=-3;k<=3;k++)tube(at(disc,9*Math.sin(k*.4),0,9*Math.cos(k*.4)),at(disc,9*Math.sin(k*.4),1,9*Math.cos(k*.4)),.76,8)
    if(!elbow)bow(pin,knuckle,root,3)
    else{
     const low=mid(pin,root,.37)
     beam(pin,low,5);bow(low,at(root,0,20),at(pad,i*6,-7),2.8)
    }
   }
   if(!elbow)roll(root,7,3,4)
   if(elbow){
    const outer=at(pad,i*6)
    beam(at(outer,0,-8),outer,4)
    beam(at(e,i*6),at(h,i*6),12,13,5)
    const upper=at(h,i*6,9)
    tube(outer,upper,2);tube(upper,at(upper,-i*11,2),1.7,5)
    tube(at(h,i*6),at(h,0,0,5),2);roll(h,13,1.85,5)
   }else{
    const base=mid(root,h,.84)
    if(hoist){
     bow(root,at(root,i*8,26),base,2.8)
     const loop=at(h,i*9,0,-4)
     for(const dy of [-8,8])tube(loop,at(h,0,dy),1.45,8)
     tube(base,loop,2.2);tube(at(h,0,-8),at(h,0,8),1.95,5)
    }else{beam(root,base,4);tube(base,h,2)}
    if(!hoist)tube(at(h,0,-8),at(h,0,8),1.95,5)
   }
   if(lying){
    const tail=at(pin,i*54,-18+31*Math.sin(q*1.12),-5-31*Math.cos(q*1.12))
    const hub=at(pin,i*54,-18,-5)
    const stand=bottom(hub)
    rail(bottom(post),stand);beam(stand,hub,7);beam(stand,mid(pin,hub),5)
    beam(pin,hub,6);bearing(hub,i);beam(hub,tail,6);tube(knuckle,hub,.85,10);roll(tail,10,3,8);plates(at(tail,i*5),i,19)
    plates(at(post,0,floor-post.y+20),i,14);beam(bottom(post),at(post,0,floor-post.y+20),5)
   }else{
    const guide=at(mount,0,-10)
    roll(guide,6,4);tube(guide,pin,.8,10);tube(guide,at(tower,0,elbow?-81:-12),.75,10)
    if(hoist){deck(at(ank,0,0,5),17,24);beam(at(ank,0,-7),at(j.hip,i*12,-19),5)}
   }
  })
 }
 else if(hoist&&m==='incline-press-machine'){
  chassis(-86,36,false);seat(j.hip);back(j)
  const neck=mid(j.hip,j.sh,1.38).addScaledVector(j.forward,-16)
  beam(mid(j.hip,j.sh,1.07).addScaledVector(j.forward,-16),neck,23,9,upholstery)
  const axle=pressLink(1,0,independentPress).pivot.setX(0)
  roll(axle,94,4,9)
  each((i,h,e,ank)=>{
   const p=at(axle,i*43),base=bottom(p),pedal=at(ank,0,0,9)
   rail(base,at(base,0,0,61));beam(base,p,8)
   beam(at(base,0,0,48),mid(base,p,.64),7)
   for(const t of [.18,.49])plates(mid(base,p,t),i,17)
   deck(pedal,19,28)
   const rocker=at(j.hip,i*14,-19)
   beam(rocker,at(pedal,0,-7),6);beam(at(base,0,0,47),rocker,7);bearing(rocker,i)
   const {move}=pressLink(i,q,independentPress)
   const tip=angledGrip(i,q),arm=move(V(i*37,88,-43))
   beam(p,arm,8)
   const shoulder=move(V(i*48,74,-10))
   bow(arm,move(V(i*41,90,-23)),shoulder,3.5,9)
   bow(shoulder,move(V(i*55,62,1)),tip,3.1,9)
   const inner=move(V(i*30,46.69,4)),bend=move(V(i*28,42,2))
   bow(inner,move(V(i*28,47,4)),bend,1.95,finish+2)
   const lower=move(V(i*29,30,-5))
   tube(bend,lower,1.95,5);tube(lower,move(V(i*29,28,-6)),2,finish+2)
   beam(at(base,0,0,47),at(base,0,0,126),7);shoe(at(base,0,0,126))
   bearing(p,i)
   const load=move(V(i*47,89,-55))
   beam(arm,load,5);plates(load,i,16)
  })
 }
 else if(m==='ab-machine'&&!hoist){
  const ink=finish+1,root=bottom(hip),tower=stack(at(hip,-70,0,29),q)
  const pivot=at(hip,0,15,-24),lumbar=at(hip,0,9,-17)
  box(at(hip,0,-14),34,8,33,5);box(lumbar,32,28,10,5)
  beam(root,lumbar,10,9,ink);beam(at(hip,0,-18),at(root,0,0,21),8,8,ink)
  beam(root,at(root,0,0,21),8,8,ink);rail(at(root,-26,0,21),at(root,26,0,21))
  const sidePost=at(pivot,-42)
  beam(at(tower,0,pivot.y-tower.y),sidePost,10,10,ink);beam(sidePost,pivot,10,10,ink)
  const crown=at(tower,0,39,8)
  for(const i of pair)bow(at(tower,i*17,-5,8),at(crown,i*21),crown,3.9,ink)
  each((i,h,e)=>{
   const hinge=at(pivot,i*28),pad=at(e,i*3,-7),stem=at(pad,0,-6)
   beam(pivot,hinge,8,9,ink);bearing(hinge,i)
   bow(hinge,at(hinge,0,25,6),stem,3.7,ink)
   box(pad,17,8,24,5).rotation.x=.26+.38*q
   bow(stem,at(stem,0,2,24),at(h,0,-8),2.4,ink);grip(h)
   beam(stem,at(stem,-i*23),6,7,ink)
  })
  const chest=mid(j.hip,j.sh,.66).addScaledVector(j.forward,16)
  beam(at(chest,0,-11,5),at(chest,0,11,-5),33,8,5)
  beam(chest,at(mid(j.el,j.el2),0,-13),7,7,ink)
 }
 else if(m==='ab-machine'&&hoist){
  const ink=finish+1,root=bottom(hip),tower=stack(at(hip,-65,0,0),q)
  box(at(bottom(tower),0,69,-11),43,139,13,ink)
  const seatBase=at(j.hip,0,-16),axis=at(hip,0,37,-28)
  box(seatBase,38,9,33,finish)
  const spine=at(j.hip,0,4,-17),neck=at(j.sh,0,1,-17)
  beam(spine,neck,29,10,finish);beam(neck,at(j.hd,0,9,-16),21,10,finish)
  beam(spine,seatBase,8,7,ink);beam(neck,axis,8,8,ink)
  roll(axis,88,4,ink)
  const foot=at(feet,0,4,-9)
  beam(seatBase,foot,7,7,ink);roll(foot,45,7,5)
  each((i,h)=>{
   const footBase=at(root,i*40,0,31),rear=at(root,i*40,0,-46),pin=at(axis,i*40)
   rail(footBase,rear);bow(footBase,at(pin,0,-23,19),pin,4.6,ink)
   beam(rear,pin,8,9,ink);bearing(pin,i)
   const rocker=at(seatBase,i*19,-6)
   beam(rear,rocker,7,7,ink);beam(rocker,at(pin,0,-15),7,7,ink)
   tube(at(rear,0,17),at(pin,0,-12),3.8,8)
   const hook=at(neck,i*20)
   beam(neck,hook,6,6,ink);bow(hook,at(hook,0,4,21),at(h,0,-8),2.4,ink);grip(h)
  })
  rail(at(root,-40,0,-46),at(root,40,0,-46))
 }
 else if(m==='ab-oblique-plate'){
  const ink=finish+1,root=bottom(hip),pin=at(hip,0,37,-31),steel=finish+2
  const side=at(j.sh,0,0,-17),shin=at(feet,0,5,-10)
  box(at(hip,0,-14),38,8,35,5);box(at(hip,0,7,-16),33,22,8,5)
  beam(at(hip,0,20,-20),side,27,9,5);beam(at(hip,0,4,-22),side,7,7,ink)
  beam(at(hip,0,-14),pin,8,9,ink);beam(at(hip,0,-20),shin,7,8,ink)
  roll(shin,47,9,5);roll(pin,89,4,8)
  for(const i of pair){
   const rear=at(root,i*41,0,-59),front=at(root,i*41,0,64),pivot=at(pin,i*41)
   rail(rear,front);beam(at(front,0,0,-52),pivot,8,9,steel)
   bow(rear,at(rear,0,61),pivot,4,steel);bearing(pivot,i)
   const horn=at(pivot,0,-52+18*q,-9)
   beam(pivot,horn,8,8,ink);plates(horn,i,18)
   const yoke=at(side,i*41)
   bow(pivot,at(yoke,0,6,22),yoke,4,ink);beam(yoke,side,7,7,ink)
   const h=i===1?j.ha:j.ha2
   tube(at(side,i*16),h,2.6,ink);grip(h)
   beam(at(hip,i*17,-17),at(root,i*41,31),7,8,ink)
  }
  beam(at(root,-41,31),at(root,41,31),8,8,steel)
 }
 else if(m==='torso-rotation'){
  const ink=finish+1,root=bottom(hip),axis=at(hip,0,-24)
  const tower=stack(at(hip,-71,0,22),q),crown=at(tower,0,43,8)
  for(const i of pair)bow(at(tower,i*17,-5,8),at(crown,i*21),crown,4,ink)
  box(at(hip,0,-14,4),38,8,33,5)
  tube(axis,at(axis,0,7),18,ink);beam(root,axis,9,9,ink)
  const turn=(x,y,z)=>V(x,y,z).applyAxisAngle(Y,.86*q)
  const spine=turn(0,0,-25),top=turn(0,51,-25)
  bow(axis,at(spine,0,-19),spine,4.6,ink);beam(spine,top,9,9,ink)
  box(turn(0,39,-17),29,31,9,5).rotation.y=.86*q
  each((i,h,e)=>{
   const front=at(root,i*26,0,23),rear=at(root,i*26,0,-27)
   bow(front,at(front,0,34),axis,4,ink);bow(rear,at(rear,0,34),axis,4,ink)
   shoe(front);shoe(rear)
   const knee=at(hip,i*20,-1,34)
   box(knee,8,23,22,5);beam(at(knee,0,-11),axis,7,7,ink)
   const pad=turn(i*26,26,14),link=turn(i*28,25,-24)
   beam(at(spine,0,25),link,6,7,ink);beam(link,pad,6,7,ink)
   box(pad,17,9,32,5).rotation.y=.86*q
   tube(pad,h,2.5,ink);grip(h)
  })
 }
 else if(m==='torso-kneeling'){
  const ink=finish+1,root=bottom(hip),tower=stack(at(hip,-48,0,64),q)
  const post=at(root,0,0,68),head=at(hip,0,68,60),hub=at(root,0,17,-11)
  box(at(bottom(tower),0,70,11),41,144,12,ink)
  rail(post,at(root,0,0,-48));beam(post,bottom(tower),10,9,ink)
  bow(post,at(post,0,89,-16),head,6,ink);beam(head,at(tower,0,32),9,10,ink)
  const bridge=at(hip,0,60,19)
  beam(head,bridge,9,10,ink);roll(bridge,48,5,ink)
  tube(at(hub,0,-16),hub,13,ink)
  const turn=(x,y,z)=>V(x,y,z).applyAxisAngle(Y,.66*q)
  each((i,h)=>{
   const pad=at(bridge,i*12,-9,-3)
   box(pad,21,21,10,finish);tube(at(bridge,i*22),h,2.5,ink);grip(h)
   const knee=turn(i*11,-56,-12),wing=turn(i*23,-43,-8)
   box(knee,21,9,45,finish).rotation.y=q*.66
   box(wing,9,27,34,finish).rotation.y=q*.66
   beam(hub,at(knee,0,-5),7,7,ink);beam(at(knee,0,-6),wing,6,7,ink)
   bearing(wing,i);beam(root,at(root,i*25,0,-24),7,7,ink)
  })
 }
 else if(m==='decline-ab-bench'){
  // Fixed frame and pads use the same geometry in both exercises.
  const ink=finish+1,head=at(hip,0,-29,-82),bend=at(hip,0,-12,5)
  const crest=at(hip,0,10,38),lip=at(hip,0,-13,48)
  const front=bottom(at(hip,0,0,70)),rear=bottom(at(hip,0,0,-66))
  for(const p of [front,rear]){
   roll(p,65,4.5,ink)
   for(const i of pair){
    const end=at(p,i*31)
    box(end,8,9,12,ink);cap(at(end,i*4),i)
    roll(at(end,0,0,p===front?5:-5),6,4,5)
   }
  }
  beam(front,rear,9,8,ink)
  const post=at(rear,0,0,21),socket=at(post,0,22)
  tube(post,socket,5,ink);roll(socket,30,4,ink)
  beam(at(head,0,-6,12),at(bend,0,-6),9,6,ink)
  beam(head,bend,43,9,5)
  beam(bend,crest,47,10,5);roll(crest,47,5,5)
  beam(crest,lip,47,10,5);roll(lip,47,5,5)
  const hinge=at(front,0,1,-3),mount=at(lip,0,-4,-7)
  beam(hinge,mount,8,9,ink);beam(mount,at(crest,0,-6,-4),8,7,ink)
  beam(at(crest,0,-6,-4),at(bend,0,-6),8,6,ink)
  roll(hinge,14,5,ink);cap(at(hinge,7),1)
  const lock=mid(hinge,mount,.83)
  roll(lock,54,1.6,8);roll(at(lock,28),3,3,finish+4)
  const ankle=at(hip,0,-6,78),bar=at(ankle,0,6)
  beam(mount,bar,6,6,ink);box(bar,57,4,13,ink)
  for(const i of pair){
   const pad=at(ankle,i*15)
   roll(pad,26,7.5,5);box(at(pad,0,2),26,9,15,5)
   roll(at(pad,i*11,8),2,1,10)
  }
 }
 else if(m==='captains-chair'||m==='dip-bars'){
  const dip=/dip/.test(x),ink=finish+1
  const ref=dip?H:mid(init.el,init.el2),center=at(ref,0,dip?12:-8,dip?-40:0)
  const back=at(center,0,2,-20)
  box(back,32,49,9,5).rotation.x=-.09
  each((i,h)=>{
   const rear=at(bottom(back),i*32,0,-18),front=at(rear,0,0,103)
   const midPost=at(back,i*32,0,-6),high=at(midPost,0,105,-7),top=at(high,0,17,35)
   beam(rear,midPost,7,8,ink);beam(midPost,high,7,8,ink);shoe(rear);shoe(front)
   bow(high,at(high,0,18,1),top,3.6,ink)
   beam(top,at(top,-i*32),6,7,ink)
   tube(top,at(top,i*27,-7,4),2.4,5);tube(top,at(top,0,-3,18),2.2,5)
   const pad=at(center,i*20,0,9),handle=at(center,i*20,8,31)
   beam(midPost,back,6,7,ink);beam(midPost,at(pad,0,-6),7,8,ink)
   box(pad,15,8,33,5);beam(front,at(pad,0,-6),7,7,ink)
   beam(at(rear,0,24),at(front,0,48,-20),6,7,ink)
   tube(at(pad,0,-6),handle,2,ink);grip(handle)
   const low=dip?h:at(handle,0,-19,11)
   tube(at(pad,0,-7),low,2.5,ink);tube(at(low,0,0,-12),at(low,0,0,14),2.3,5)
  })
  beam(at(bottom(back),-32,24,-18),at(bottom(back),32,24,-18),7,7,ink)
 }
 else if(m==='ab-wheel-roller'){
  const angle=(hands.z-H.z)/11.5
  roll(hands,54,1.8,8)
  for(const side of pair){
   const wheel=at(hands,side*2.6)
   roll(wheel,5,11,5);roll(at(wheel,side*2.6),1,9,finish+4)
   roll(at(hands,side*17),21,2.8,5)
   for(let k=0;k<32;k++){
    const a=angle+k*Math.PI/16
    roll(at(wheel,0,10.95*Math.cos(a),10.95*Math.sin(a)),4.7,.55,10)
    if(k%4===0){
     const c=at(wheel,side*3.1)
     beam(c,at(c,0,8*Math.cos(a),8*Math.sin(a)),1,1,finish+4)
    }
   }
   cap(at(hands,side*26),side)
  }
 }
 else if(upright){
  const front=rowing||down||m==='lateral-raise-facing'||m==='biceps-machine'||m==='biceps-plate'
  const z=front?76:-41
  chassis(z,lateral?30:42,front)
  seat(j.hip)
  if(rowing&&m!=='mid-row-rocking')back(j,true,true)
  if(m==='row-diverging')for(const i of pair){
   const top=at(hip,i*42,58,z)
   bow(at(bottom(top),0,0,-36),at(top,0,15,-24),top,3.4,9)
   beam(top,at(top,0,0,-31),5)
   roll(at(top,0,0,-31),9,4,9)
  }
  if(!front&&!core)back(j,false,false)
  if(m==='lateral-raise-facing'){
   deck(at(feet,0,0,7),49,26);leg(at(feet,0,-7,7))
  }
  if(m==='chest-press'&&hoist){
   const a=at(feet,0,7,17);roll(a,42,2.5,4)
   for(const i of pair)beam(at(a,i*19),at(hip,i*23,-22,11),3)
  }
  if(rocking&&!down&&!rowing)each((i,h,e,a)=>{deck(at(a,0,0,6),17,26);beam(at(a,0,-7,6),at(j.hip,0,-18),3)})
  if(down){
   roll(at(knees,0,12,-12),48)
   for(const i of pair)beam(at(knees,i*23,12,-12),at(j.hip,i*15,-18),4,4)
  }
  if(m==='mid-row-rocking'){
   for(const i of pair){
    const rocker=at(j.hip,i*14,-13)
    beam(rocker,at(bottom(hip),i*22,0,-19),7,7,9)
    bow(rocker,at(rocker,0,-24,42),at(bottom(hip),i*22,0,67),4,9)
    bearing(rocker,i)
   }
   each((i,h,e,a)=>{deck(at(a,0,0,7),18,26);beam(at(a,0,-7,7),at(j.hip,i*13,-16),5,4)})
  }
  if(arms&&!is(/overhead|biceps-back/)){
   const high=at(j.sh,0,-16,12),low=at(mid(j.el,j.el2),0,-9,3)
   beam(high,low,49,8,5)
   const saddle=mid(high,low),mount=at(j.hip,0,-18,18)
   beam(mount,saddle,6,6);roll(saddle,37,3,3);roll(mount,13,3,4)
  }
  const forwardTower=is(/^(chest-press|chest-press-converging)$/)
  const tower=loaded?null:stack(is(/^(row-diverging|mid-row-rocking)$/)?at(hip,0,0,z+24):forwardTower?at(hip,0,0,hoist?104:92):at(hip,-(lateral?52:61),0,z),q)
  if(forwardTower){
   for(const i of pair){
    const toe=at(bottom(tower),i*16)
    rail(toe,at(bottom(hip),i*27,0,-32))
    if(!hoist){
     const post=at(hip,i*32,0,-44)
     bow(bottom(post),at(post,0,109),at(post,0,97,39),4)
     beam(at(tower,0,-73),at(post,0,tower.y-73),5)
     beam(at(post,0,63),at(hip,i*42,63,-41),6)
    }
   }
  }
  if(tower){
   const a=at(tower,0,-4),b=at(a,18)
   tube(a,b,.8,5);roll(b,4,4,3);beam(at(tower,0,1),at(tower,18,1),5,5)
   beam(b,bottom(b),4,4)
  }
  if(core){
   const rear=at(hip,0,-16,-18),pad=at(j.sh,0,0,-19)
   beam(bottom(rear),rear,6,6);beam(rear,pad,6,6)
   beam(at(j.hip,0,5,-15),at(j.sh,0,-8,-15),24,7,5)
   for(const i of pair){
    const stop=at(knees,i*24,0,-11)
    beam(at(rear,i*12),stop,4,4);beam(stop,at(stop,0,12),4,4)
    beam(at(bottom(hip),i*20),at(feet,i*17,-5,5),4,4)
   }
   deck(at(feet,0,0,5),44,22)
   const a=at(j.sh,0,2,m==='low-back-extension-machine'?-15:-12)
   if(m==='low-back-extension-machine'){
    roll(a,54,8);roll(at(a,-30),8,3,8)
    for(const i of pair){
     const mount=at(hip,i*24,0,12)
     bow(bottom(at(mount,0,0,38)),at(mount,0,18,21),mount,3.5)
     tube(mount,at(mount,0,8,16),2,10);bearing(mount,i)
    }
   }else roll(a,36,7)
   const p=at(hip,-26,0,-18);leg(p);pivot(p,at(a,-22),-1)
   if(m!=='low-back-extension-machine')each((i,h,e)=>{
    const cap=at(e,i*5,0,-5)
    beam(at(a,i*17),cap,5);beam(cap,h,3);grip(h)
    beam(at(e,i*4,-6),at(mid(e,h),i*4,-6),13,8,5)
    if(loaded&&i===1){const post=at(hip,33,0,-18);leg(post);pivot(post,at(a,27),i,true)}
   })
   else for(const i of pair){
    const step=at(feet,i*14,0,12)
    beam(at(step,0,-6,-6),at(step,0,16,8),22,5,10)
    beam(at(bottom(hip),i*22),step,6)
   }
   roll(at(knees,0,12,-11),46,5)
  }else each((i,h,e)=>{
   const high=down||m==='dy-row-plate'||m==='row-machine'||m==='pullover-machine'||m==='triceps-overhead'
   const low=hoist||is(/low-row|dip|biceps-back/)
   const Y0=m==='chest-press-converging'?63:high?(down?141:111):low?floor-hip.y+7:lateral?59:arms?e.y-hip.y:rowing?58:match(/converging|shoulder-press/)?83:26
   const a=at(hip,i*(lateral?30:42),Y0,z),b=at(a,0,0,fly?39:down?-52:lateral?-z:arms?e.z-a.z:0)
   leg(a,14)
   const heel=bottom(a),toe=at(heel,0,0,front?-31:31)
   rail(heel,toe)
   if(a.y-heel.y>23){
    sleeve(heel,mid(heel,a,.22),4.3)
    clevis(at(a,i*3),i)
   }
   if(rowing||down){
    const step=at(heel,-i*19,5,-14)
    beam(heel,step,5,5)
    if(rowing){
     const tip=at(step,0,24,10)
     beam(step,tip,18,4,10)
     for(const t of [.2,.4,.6,.8])roll(at(mid(step,tip,t),0,0,-2),16,.6,9)
    }
   }
   if(a.distanceTo(b)>.01)beam(a,b)
   if(!hoist&&is(/converging|diverging|row-machine|shoulder-press/)){
    bow(mid(a,heel,.55),at(a,0,18),at(a,0,0,front?-21:21),3.7)
    beam(a,at(a,0,0,front?-21:21),5)
   }
   if(hoist&&is(/incline-press|shoulder-press|chest-press|mid-row|seated-dip/)){
    const joint=at(j.hip,i*19,-17)
    beam(heel,joint,6);beam(at(heel,0,0,front?-32:32),joint,5);bearing(joint,i)
    if(loaded)plates(at(heel,0,21),i,14)
   }
   const foot=bottom(a)
   if(a.y-foot.y>25)beam(at(foot,0,0,front?-22:22),mid(foot,a,.46),5,5)
   if(i===1&&a.y>floor+35){
    const tie=at(a,0,-9)
    beam(tie,at(tie,-2*(a.x-hip.x)),6,5)
    for(const side of pair){
     const post=at(tie,(side-1)*(a.x-hip.x))
     beam(post,at(post,0,-15),7,7,5)
     roll(at(post,side*4,-7),2,2,4)
     if(loaded&&a.y>floor+63)plates(at(bottom(post),0,20),side,14)
    }
   }
   bearing(b,i)
   if(tower){
    const guide=at(a,0,0,-6)
    beam(a,guide,4,5,9);roll(guide,5,4,5)
    const junction=at(tower,18,guide.y-tower.y,-6)
    roll(junction,7,4,9);beam(junction,at(junction,0,0,6),4)
    roll(at(tower,18,-4,-6),6,4,10)
    const rearGuide=at(tower,18,-4,-6)
    tube(rearGuide,at(rearGuide,0,guide.y-rearGuide.y),.65,5)
    if(forwardTower){
     const turn=at(bottom(tower),i*19,6)
     const lower=at(bottom(guide),0,6)
     tube(rearGuide,turn,.65,5);tube(turn,lower,.65,5);tube(lower,guide,.65,5)
     roll(turn,4,3,9);roll(lower,4,3,9)
    }else tube(at(rearGuide,0,guide.y-rearGuide.y),guide,.65,5)
    tube(guide,b,.72,5)
   }
   const target=lateral?e:h
   const c=at(target,i*(fly?7:lateral?9:10))
   if(m==='chest-press'&&hoist){
    const foot=at(b,0,0,60),knee=at(c,0,-20,-6)
    rail(b,foot);beam(foot,knee,7,7,9);beam(knee,c,5,6)
    bearing(foot,i);beam(mid(foot,knee,.27),at(j.hip,i*19,-17),5)
    const crown=mid(j.hip,j.sh,1.42).addScaledVector(j.forward,-16)
    if(i===1)beam(mid(j.hip,j.sh,1.12).addScaledVector(j.forward,-16),crown,23,8,5)
   }else if(m==='lateral-raise-plate'){
    const rear=at(b,0,0,-30)
    tube(b,rear,3);pivot(b,c,i,false)
    beam(bottom(rear),rear,6);bearing(rear,i)
    beam(at(bottom(rear),0,0,24),mid(bottom(rear),rear,.55),5)
    const horn=at(rear,(c.x-b.x)*.6,(c.y-b.y)*.6)
    beam(rear,horn);plates(horn,i,12)
   }else if(m==='biceps-plate'){
    const horn=at(b,i*6,-(c.z-b.z)*.91,(c.y-b.y)*.91)
    pivot(b,c,i,false);beam(b,horn,6);plates(horn,i,13)
   }else if(down||arms||dips||lateral) pivot(b,c,i)
   else {
    // Paired fixed-length links chosen from the full excursion, not the current frame.
    const k=i===1?'ha':'ha2'
    const reach=Math.max(b.distanceTo(at(init[k],i*10)),b.distanceTo(at(end[k],i*10)))+5
    const elbow=mid(b,c),tip=c.clone(),pole=V(i*.53,low?.62:1,rowing?.34:-.21)
    hinge(b,elbow,tip,reach*.52,reach*.48,pole)
    pivot(b,elbow,i,loaded);beam(elbow,c,5,5);bearing(elbow,i)
    roll(c,8,3,3)
   }
   tube(c,target,1.8)
   if(m==='dy-row-plate'||m==='high-row-machine')roll(h,17,2,5)
   else if(m==='shoulder-press-machine'&&hoist)tube(at(h,0,0,-9),at(h,0,0,9),2,5)
   else if(m!=='lateral-raise-plate')grip(h)
   if(m==='pec-fly-machine')beam(at(e,i*5),at(h,i*5),9,10,5)
   if(lateral)tube(at(c,0,0,-9),at(c,0,0,9),6,5)
  })
 }else if(is(/^(lat-pulldown-machine|seated-row-cable|cable-machine)$/)){
  const lat=match(/pulldown/)&&x!=='straight-arm-pulldown',row=match(/cable-row/)
  const behind=match(/fly-(mid|high|low)|chest-press|overhead|pull-through/),dual=match(/fly-(mid|high|low)|rear-fly/)
  const across=match(/external|internal|woodchop|pallof|hip-ab|hip-ad|lateral-raise/)
  const low=match(/low|curl|pull-through|kickback|hip-|lateral-raise|front-raise|shrug/)
  const tall=match(/high|pulldown|pushdown|crunch|woodchop|face-pull/)
  const y=lat?hip.y+146:low?floor+9:tall?bounds.max.y+10:row?hip.y+25:hip.y+49
  const towers=[]
  if(lat||row){
   seat(hip,38,row?68:37);base(hip,-22,row?120:78)
   if(row)each((i,h,e,a)=>beam(at(a,0,-6,8),bottom(at(a,0,0,8))))
  }
  if(lat){
   roll(at(knees,0,12,-10),48)
   beam(at(knees,0,12,-10),at(hip,0,-18,28),5,5)
   beam(at(hip,0,-18,28),at(hip,0,-18),6,6)
  }
  if(row)each((i,h,e,a)=>beam(at(a,0,-7,8),at(a,0,16,16),16,5,5))
  for(const i of dual?pair:[-1]){
   const foot=V(hip.x+(dual?i*(match(/fly-(mid|low|high)/)?73:91):across?-94:0),floor+2,hip.z+(across?4:behind?-88:row?120:lat?78:105))
   const top=foot.clone().setY(Math.max(y,hip.y+(m==='seated-row-cable'?145:104))),p=foot.clone().setY(y)
   beam(foot,top,6);box(foot,50,5,25,5);const carriage=stack(at(foot,dual?i*15:-15,0,12),q)
   towers.push(top)
   for(const side of pair){
    const railFoot=at(foot,side*5,0,-3)
    tube(railFoot,at(top,side*5,0,-3),1.15,8)
    box(at(p,side*5,0,-3),3,14,5,9)
    clevis(at(p,side*6),side)
   }
   box(top,15,6,11,9)
   if(m==='seated-row-cable'){
    const nose=at(top,0,0,H.z-top.z)
    for(const side of pair){
     const post=at(foot,side*25),tip=at(top,side*25,-19)
     beam(post,tip,5);beam(tip,nose,5);beam(post,at(bottom(hip),side*19),5)
     beam(mid(post,tip,.73),mid(post,tip,.73).setX(foot.x),4)
    }
    beam(top,nose,5,5);beam(at(top,0,-30),mid(top,nose,.56),4)
    roll(nose,6,5,5)
    const bar=at(nose,0,-19)
    tube(nose,bar,.7,5);roll(bar,76,1.8,8)
    for(const side of pair)tube(at(bar,side*38),at(bar,side*58,-8),2,5)
    beam(foot,bottom(hip),6)
   }
   const crown=carriage.clone().setY(top.y)
   beam(carriage,crown,5,5);beam(crown,top,6,5);roll(crown,6,5,5)
   tube(at(carriage,0,0,-4),at(crown,0,0,-4),.68,5)
   tube(at(crown,0,0,-4),at(top,0,0,-4),.68,5)
   for(const s of pair){
    const anchor=at(foot,18*s,0,-22)
    beam(foot,anchor,6,5);box(anchor,10,5,10,5)
    beam(anchor,at(foot,0,28),3.5,3.5)
   }
   box(p,10,13,9,3);roll(p,14,2,4)
   tube(top,p,.76,5)
   if(lat){
    p.z=H.z;beam(top,p,6)
    beam(at(top,0,-27),mid(top,p,.6),4,5,9)
    tube(at(top,0,3),at(p,0,3),.8,10)
   }
   if(m==='cable-machine'){
    const side=dual?i:-1
    const heel=at(foot,side*23,0,17)
    const returnPost=at(top,side*23,0,17)
    rail(heel,at(heel,0,0,behind?53:-53))
    beam(heel,returnPost,6,7,9);beam(returnPost,top,6,6)
    beam(at(heel,0,0,behind?32:-32),at(heel,0,44),5,5)
    for(let k=0;k<10;k++)roll(mid(foot,top,.12+k*.08),6.5,.8,10)
   }
   if(m==='cable-machine'&&!dual){
    const alt=at(foot,across?0:142,0,across?144:0),summit=at(alt,0,top.y-foot.y)
    const far=at(alt,across?-15:15,0,0)
    const end=stack(far,0)
    beam(alt,summit,6);beam(top,summit,7)
    beam(summit,at(end,0,summit.y-end.y),6);beam(end,at(end,0,summit.y-end.y),5)
    beam(alt,at(alt,across?47:0,0,across?0:behind?47:-47),7)
    for(const side of pair)tube(at(alt,side*5),at(summit,side*5),1.35,8)
    const stop=at(summit,0,-24),handle=at(stop,0,-29)
    box(stop,15,12,10,9);tube(stop,handle,.85,5);roll(handle,18,2,10)
    const start=mid(top,summit,.19),finish=mid(top,summit,.81)
    beam(start,at(start,0,-11));beam(finish,at(finish,0,-11))
    tube(at(start,0,-11),at(finish,0,-11),1.9,10)
   }
   const h=dual?(i===1?j.ha:j.ha2):match(/hip-|kickback/)?j.an:match(/external|internal|lateral-raise/)?j.ha:hands
   pulley(p,h)
   if(dual&&behind){
    const clip=mid(p,h,.91)
    for(const side of pair)tube(clip,at(h,side*7),.95,5)
    roll(h,15,1.65,10)
    const rear=at(foot,0,0,-24)
    beam(rear,foot,6);beam(rear,at(top,0,0,-24),5)
    for(let k=0;k<5;k++){
     const rack=at(rear,-i*8,35+k*17)
     roll(rack,19,1.5,8);roll(at(rack,-i*8),3,2,5)
    }
   }
  }
  if(dual){
   const crown=at(mid(...towers),0,3)
   if(m==='cable-machine'){
    const lower=at(bottom(crown),0,0,behind?-24:24)
    for(const y of [47,113]){
     const shelf=at(lower,0,y)
     box(shelf,146,5,27,finish+1)
     for(const i of pair)beam(at(shelf,i*72),at(bottom(towers[i===1?1:0]),0,y),5,5,9)
     for(const x of [-29,0,29]){
      if(y===47)bell(at(shelf,x,31))
      else part(bellBody,at(shelf,x,14),11,11,11,5)
     }
    }
   }
   for(const end of towers){
    bow(end,at(mid(end,crown),0,6),crown,4,9)
    beam(end,at(mid(end,crown),0,-6),5)
   }
   beam(towers[0],towers[1],7,6)
   const bar=at(mid(...towers),0,-12)
   roll(bar,88,1.8,10)
   for(const i of pair)beam(at(bar,i*42),at(bar,i*42,12),4)
  }
  if(x==='close-grip-pulldown'||x==='seated-cable-row'){
   each((i,h)=>{tube(at(h,0,0,-8),at(h,0,0,8),2,5);tube(at(h,0,0,8),hands,1.5,4)})
  }else if(!dual&&!match(/hip-|kickback|external|internal|lateral-raise/)){
   tube(j.ha,j.ha2,1.6)
   if(lat||row)each((i,h)=>roll(h,13,1.9,5))
  }
 }else if(m==='squat-press-plate'){
  // Super Squat Press: split tread, four-bar carriers, low side loading arms.
  seat(j.hip,39,34);back(j)
  const steel=finish+2,face=mid(j.an,j.to,.44).setX(hip.x).add(V(0,6.4,6.4))
  each((i,h)=>{
   const tail=at(bottom(hip),i*27,0,-52),nose=at(bottom(hip),i*47,0,99)
   const saddle=at(bottom(hip),i*27,0,12)
   beam(tail,saddle,7,7,steel);beam(saddle,nose,7,7,steel)
   for(const p of [tail,nose]){beam(p,p.clone().setX(hip.x),6,7,steel);shoe(p)}
   beam(tail,at(hip,i*12,19,-47),6,6,steel)
   beam(saddle,at(hip,i*15,-16),6,6,steel)
   const base=at(nose,0,37,-14),fork=at(face,i*33),pad=at(face,i*17)
   beam(nose,base,7,7,steel);beam(base,mid(nose,saddle,.56),6,7,steel)
   beam(at(pad,0,-21,21),at(pad,0,21,-21),30,6,5)
   for(let k=-5;k<=5;k++)roll(at(pad,0,k*3.6-2.1,-k*3.6-2.1),28,.55,9)
   beam(pad,fork,6);beam(fork,at(fork,0,-14,14),6)
   for(const dz of [-8,8]){
    const pin=at(base,0,0,dz),head=at(fork,0,-14,14+dz)
    beam(pin,head,6,7,9);bearing(pin,i);bearing(head,i)
   }
   beam(at(base,0,0,-10),at(base,0,0,10),7,7,steel)
   beam(at(fork,0,-14,6),at(fork,0,-14,22),6)
   const horn=at(mid(fork,base,.67),i*4,-15,-25)
   beam(base,horn,7);beam(horn,mid(base,fork,.5),5);plates(horn,i,17)
   beam(at(j.hip,i*17,-14),h,3);grip(h)
  })
 }else if(m==='standing-calf'){
  const dark=finish+1,step=mid(init.to,init.to2),root=bottom(step)
  const top=at(root,0,199,92),cross=at(j.sh,0,18,22)
  beam(at(root,0,0,92),top,10,12,dark);roll(top,46,7,dark)
  beam(at(cross,-26),at(cross,26),7,8,dark)
  each((i,h,e,a,k,key)=>{
   const post=at(root,i*27,0,92),tail=at(post,0,0,-102),rack=at(post,0,64)
   rail(tail,post);beam(post,rack,8,9,dark);beam(post,at(post,-27*i),8)
   beam(rack,at(tail,0,0,31),8,9,dark);plates(rack,i,19);plates(at(post,0,23),i,18)
   const pivot=at(top,i*19),pad=at(j.sh,i*18,9),link=at(cross,i*19)
   bow(pivot,at(link,0,20,40),link,4,dark)
   beam(link,at(pad,0,8),7,7,dark);box(pad,16,10,32,finish)
   const upper=at(link,0,0,23);tube(upper,h,2,8);grip(h)
   const load=at(link,i*10,-129,23)
   beam(link,upper,6,6,dark);beam(upper,load,6,7,dark);plates(load,i,17)
   beam(rack,at(post,0,109,-21),8,9,dark)
   beam(at(post,0,109,-21),at(tail,0,0,42),7,8,dark)
   box(at(post,-i*13,109,-21),29,11,24,finish+2)
   beam(at(post,0,0,-28),load,6,7,dark)
   const tread=at(j['to'+key],0,-7)
   box(tread,19,6,17,5).rotation.x=.18-.36*q
   roll(tread,23,3,8);beam(at(tread,i*10),at(tail,0,0,19),6)
  })
  beam(at(root,-27,0,2),at(root,27,0,2),7)
 }else if(m==='seated-calf'){
  const toe=mid(init.to,init.to2),root=bottom(hip),pad=at(knees,0,12,-6)
  const ink=finish+1,pin=at(root,0,hoist?32:28,-17)
  deck(toe,45,15)
  if(hoist){
   const nose=at(root,0,0,110),joint=at(pad,0,-27),load=at(joint,0,2+q*10,54)
   for(const i of pair){
    const rear=at(root,i*21,0,-26),front=at(nose,i*22)
    bow(rear,at(root,i*21,44,36),front,4.5,ink)
    beam(rear,pin,7,8,ink);shoe(rear);shoe(front)
    beam(at(toe,i*17,-8),at(root,i*21,20,62),6,6,ink)
   }
   roll(pin,46,5,ink);bow(pin,at(joint,0,10,-34),joint,5,ink)
   bow(joint,at(joint,0,7,32),load,5,ink)
   const seatPad=at(j.hip,0,-14)
   box(seatPad,37,8,32,finish);beam(pin,seatPad,9,8,ink);bow(pin,at(root,0,2,9),at(toe,0,-10),4,ink)
   beam(joint,pad,8,8,8);roll(at(pad,0,-8),26,3,finish+4)
   const axis=V(0,.86,.51)
   tube(load,at(load,0,31,18),2.7,5)
   for(const d of [4,10])tube(load.clone().addScaledVector(axis,d),load.clone().addScaledVector(axis,d+5),19,5)
   const stop=at(root,0,18,81)
   beam(stop,at(root,0,20,62),7);beam(stop,at(stop,0,57,-21),4,6,finish+2)
   roll(at(stop,0,57,-21),16,2,finish+4)
  }else{
   const front=at(root,0,0,81),load=at(pad,0,-26+q*7,55)
   beam(front,at(root,0,0,-25),9,9,ink)
   for(const z of [-22,80])rail(at(root,-34,0,z),at(root,34,0,z))
   beam(bottom(pin),pin,8,8,ink);roll(pin,36,4,ink)
   box(at(hip,0,-14),36,8,30,5);beam(at(hip,-30,-19,-22),at(hip,30,-19,-22),7);beam(at(hip,0,-19,-22),at(hip,0,-19,10),8)
   for(const i of pair){
    const back=at(root,i*30,0,-22)
    beam(back,at(hip,i*30,-15,-22),7,7,ink);beam(at(back,0,26),at(root,i*30,26,27),6,7,ink)
    beam(at(root,i*30,26,27),at(root,0,0,27),6,6,ink)
   }
   for(const i of pair){
    const tip=at(load,i*25)
    beam(at(pin,i*16),tip,7,8,ink);plates(tip,i,16)
    beam(at(toe,i*17,-8),at(front,i*19),7,7,ink)
    beam(at(front,i*26),at(front,i*26,29),6,6,ink);beam(at(front,i*26,29),at(front,i*26,29,12),6,6,ink)
   }
   roll(load,52,5,ink);beam(load,at(pad,0,7,45),9,9,ink)
   beam(at(pad,0,7,45),at(pad,0,7),9,8,ink)
  }
  roll(at(pad,0,6),40,3,ink)
  each((i,h)=>{
   const p=at(pad,i*11)
   box(p,19,10,25,upholstery).rotation.x=hoist?.06-.22*q:0
   beam(at(p,0,5),h,4,4,ink)
   if(hoist)grip(h)
   else tube(at(h,0,0,-11),at(h,0,0,11),3,5)
  })
 }else if(m==='calf-extension'){
  const ink=finish+1,root=bottom(hip),front=at(root,0,0,110)
  stack(at(hip,-54,0,40),q);box(at(root,-54,71,30),43,142,14,ink)
  const seatPad=at(j.hip,0,-14,4),spine=at(j.hip,0,0,-17)
  box(seatPad,36,8,34,finish).rotation.x=-.1
  beam(spine,at(j.sh,0,5,-16),32,10,finish)
  beam(spine,seatPad,7,7,ink);roll(at(seatPad,0,-6),42,5,ink)
  rail(at(root,-34,0,-37),at(root,34,0,-37))
  rail(at(front,-28),at(front,28))
  each((i,h,e,a,k,key)=>{
   const b=at(root,i*20,0,-37),p=at(front,i*20),pivot=at(init.an,20*i-init.an.x)
   rail(b,p);beam(b,at(seatPad,i*15,-6),8,8,ink)
   beam(at(b,0,0,47),at(seatPad,i*15,-6),7,7,ink)
   tube(at(seatPad,i*16),h,2,ink);tube(at(h,0,0,-9),at(h,0,0,10),2,5)
   beam(p,pivot,8,9,ink);roll(pivot,8,14,ink);bearing(pivot,i)
   const toe=j['to'+key],v=toe.clone().sub(a).normalize()
   const face=at(toe,0,-7*v.z,7*v.y)
   beam(face.clone().addScaledVector(v,-8),face.clone().addScaledVector(v,8),18,6,5)
   beam(pivot,at(face,i*9),6,7,ink);roll(face,21,3,ink)
   sleeve(at(seatPad,i*20,-6),pivot,4)
  })
 }else if(m==='tibia-plate'){
  const ink=finish+1,axis=mid(init.an,init.an2),heel=at(axis,0,-7)
  const pad=at(mid(j.to,j.to2),0,8,-2)
  box(heel,43,6,15,5);roll(pad,44,5,5)
  const stool=at(hip,0,-14)
  if(!window.calfBare){
   box(stool,37,7,30,5)
   for(const z of [-11,11])leg(at(stool,0,-4,z),42)
   beam(at(bottom(stool),0,0,-11),at(bottom(stool),0,0,11),5)
  }
  for(const i of pair){
   const a=at(axis,i*25),b=at(pad,i*25),base=at(bottom(a),0,0,-20)
   beam(base,at(base,0,0,43),6,5,ink)
   beam(base,at(base,-i*25),5,3,ink);beam(base,a,7,7,ink)
   beam(at(base,0,0,41),a,7,7,ink);bearing(a,i)
   beam(a,b,5,6,ink);beam(at(heel,i*18),a,5,5,ink)
   roll(at(pad,i*23),8,3,8);plates(b,i,15)
  }
 }else if(is(/^(leg-press)/)){
  seat(j.hip);back(j)
  const seated=m==='leg-press-seated'
  base(hip,-48,115,70)
  const tilt=seated?.06:Math.PI/4,d=V(0,Math.sin(tilt),Math.cos(tilt)),u=V(0,Math.cos(tilt),-Math.sin(tilt))
  const c=mid(j.an,j.to,.44).addScaledVector(d,9).addScaledVector(u,match(/high-foot/)?-11:match(/low-foot/)?11:0).setX(hip.x)
  beam(c.clone().addScaledVector(u,-24),c.clone().addScaledVector(u,24),62,5,5)
  for(let r=-4;r<=4;r++)roll(c.clone().addScaledVector(u,r*5).addScaledVector(d,-2.5),59,.55,9)
  for(const i of pair){
   const p=at(c,i*36),a=at(hip,i*36,-10,24),b=a.clone().addScaledVector(d,105)
   if(m==='leg-press-seated'&&!hoist){
    const linkEnd=at(j.hip,i*25,-14)
    const linkBase=at(hip,i*35,floor-hip.y+3,27)
    for(const z of [-10,10]){
     const low=at(linkBase,0,0,z),high=at(linkEnd,0,0,z)
     beam(low,high,4);roll(low,8,4,4);roll(high,8,4,4)
    }
    beam(at(linkEnd,0,0,-12),at(linkEnd,0,0,12))
    beam(at(linkBase,0,0,-12),at(linkBase,0,0,12))
    if(seated){
     const toe=at(bottom(p),0,0,18)
     bow(toe,at(toe,0,29),p,4);beam(toe,bottom(p),7);bearing(p,i)
     beam(linkEnd,at(j.hip,i*15,-16),5)
    }
    continue
   }
   tube(a,b,2,8);leg(a,13);leg(b,13)
   const under=at(a,0,-8),upper=at(b,0,-8)
   beam(under,upper,6,6,9)
   for(const stop of [a,b]){
    clevis(at(stop,i*3),i);shoe(bottom(stop))
   }
   if(!seated){
    beam(b,at(b,-i*36),6,6)
    const rack=at(bottom(b),0,21)
    plates(at(rack,0,34),i,14);beam(at(rack,0,34),b,6)
    plates(rack,i,16)
    beam(rack,at(bottom(b),0,0,16),5)
   }
   const k=a.clone().addScaledVector(d,p.clone().sub(a).dot(d))
   sleeve(at(k,0,0,0).addScaledVector(d,-10),k.clone().addScaledVector(d,10),3.9)
   beam(k,p);roll(p,13,4,4);clevis(at(p,i*4),i)
   if(!seated)plates(p,i)
  }
  for(const side of pair){
   const lower=at(hip,side*36,-10,24),upper=lower.clone().addScaledVector(d,105)
   const edge=at(c,side*29),axle=at(c,side*36)
   beam(edge,axle,5,5)
   beam(bottom(at(hip,side*35,0,-48)),bottom(at(hip,side*35,0,115)),6,6)
   if(!seated||hoist){
    const slider=lower.clone().addScaledVector(d,axle.clone().sub(lower).dot(d))
    tube(slider.clone().addScaledVector(d,-6),slider.clone().addScaledVector(d,6),3.6,5)
    for(const t of [.04,.96]){const stop=mid(lower,upper,t);tube(stop,stop.clone().addScaledVector(d,3),4,4)}
    beam(bottom(lower),mid(lower,upper,.3),5,5)
    beam(bottom(upper),mid(lower,upper,.72),5,5)
   }
   for(let k=-3;k<=3;k++)roll(at(c,side*15).addScaledVector(u,k*6).addScaledVector(d,-2.6),24,.56,3)
  }
  if(seated){
   const foot=at(bottom(hip),-60,0,hoist?67:55)
   if(hoist&&m==='leg-press-seated'){
    for(const i of pair){
     const post=at(c,i*36),root=at(bottom(post),0,0,19)
     bow(root,at(post,0,2,20),post,4,9);beam(root,bottom(post),6)
     roll(post,9,9,9)
    }
   }
   beam(foot,at(bottom(hip),-35,0,55),7)
   beam(at(foot,0,0,-22),at(foot,0,0,22),7)
   for(const z of [-22,22])shoe(at(foot,0,0,z))
   const top=stack(foot,x==='leg-press-calf-raise'?q:1-q)
   const low=at(bottom(top),0,6)
   roll(low,6,4,3);beam(low,at(bottom(hip),-35,6,55),4,4,9)
  }
  each((i,h)=>{const p=at(j.hip,i*23,-14);beam(p,h,3);tube(at(h,0,0,-8),at(h,0,0,8),1.8,5)})
 }else if(m==='hack-deadlift-shrug'){
  const squat=x==='hoist-hack-squat',black=finish+1
  const [heel,lip]=tread(-22,49,84,7)
  const axle=at(bottom(C),0,85,-118),bridge=at(axle,0,42,-11)
  roll(axle,103,5,black)
  box(bridge,57,11,29,black);box(at(bridge,0,0,15),48,7,1,finish+2)
  if(squat){
   const low=at(j.hip,0,2,-16),neck=at(j.sh,0,6,-16),head=at(neck,0,22,-3)
   beam(low,neck,32,13,finish);beam(at(neck,0,2),head,24,12,finish)
   beam(at(low,0,-12,-7),at(head,0,0,-6),7,7,black)
   beam(at(j.hip,0,-14,-14),at(j.hip,0,-8,16),32,9,finish)
   roll(at(j.hip,0,-17,-10),72,4,black)
  }
  each((i,h)=>{
   const foot=at(bottom(C),i*42,0,-151),mast=at(bridge,i*23),pivot=at(axle,i*40)
   const post=at(bottom(C),i*25,0,31),front=at(lip,i*25),base=at(heel,i*25)
   shoe(post);shoe(foot);beam(post,at(post,0,30),8,9,black)
   beam(at(post,0,30),front,7,8,black);beam(front,base,7,8,black)
   beam(at(post,0,14),at(post,-i*25,0),6,6,black)
   const bend=at(bottom(C),i*32,8,-49)
   bow(base,at(base,0,-19,-14),bend,4,black)
   beam(bend,foot,8,9,black);beam(bend,at(bend,-i*32),7,8,black)
   beam(foot,mast,9,10,black);beam(mast,pivot,9,9,black)
   beam(pivot,bend,8,10,black);bearing(pivot,i)
   plates(mid(foot,mast,.18),i,20);plates(pivot,i,19)
   const pin=squat?at(j.hip,i*35,-17,-10):at(h,i*14,-10,-12)
   const load=at(pin,i*8,-4,8),latch=at(pin,0,41,-15)
   beam(pin,pivot,10,10,black);beam(pin,load,8,8,black);plates(load,i,21)
   beam(pin,latch,8,9,black);beam(latch,mid(pivot,pin,.64),7,8,black)
   bearing(latch,i);tube(latch,h,2.4,black);grip(h)
   if(squat){
    beam(latch,at(j.hip,i*13,30,-24),6,7,black)
    beam(pin,at(j.hip,0,-17,-10),6,6,black)
   }
  })
 }else if(m==='belt-squat-plate'){
  const steel=finish+2,slot=at(C,0,-12)
  roll(j.hip,35,5);tube(j.hip,slot,1.2,9)
  each((i,h)=>{
   const deckSide=at(C,i*23,-7,5),front=at(bottom(C),i*38,0,46)
   const rear=at(front,0,0,-125),post=at(front,0,0,-70),top=at(post,0,h.y-post.y)
   box(deckSide,41,7,88,9)
   for(let k=-6;k<=6;k++)roll(at(deckSide,0,3.5,k*6),38,.55,5)
   beam(front,rear,7,7,steel);beam(front,at(front,0,29),7,7,steel)
   beam(front,at(front,-i*38),6);beam(rear,at(rear,-i*38),6)
   beam(post,top,7,7,steel);beam(rear,at(post,0,70),6,7,steel)
   for(const y of [22,67]){
    const peg=at(rear,0,y)
    beam(peg,at(post,0,y),6,6,steel);plates(peg,i,16)
   }
   const lever=at(slot,i*33)
   beam(at(post,0,47),lever,7,7,9);beam(lever,slot,5)
   const gripRoot=at(h,-i*5,0,-55)
   beam(top,gripRoot,6,6,steel);beam(at(top,0,-27),gripRoot,5,5,steel)
   beam(top,at(top,-i*38),5,6,steel)
   tube(gripRoot,at(h,i*2,0,22),2.3,5);shoe(front);shoe(rear)
   const pivotPoint=at(post,0,39),load=at(pivotPoint,0,14+20*(1-q),-23)
   beam(pivotPoint,load,7);plates(load,i,15);bearing(pivotPoint,i)
  })
 }else if(m==='squat-high-pull-plate'){
  const steel=finish+2
  each((i,h)=>{
   const rear=at(bottom(C),i*52,0,-114),peak=at(rear,0,87,28),foot=at(rear,0,0,72)
   const pin=at(peak,-i*33,-48,13),hub=at(h,i*27,-13,2)
   beam(rear,peak,8,8,steel);beam(peak,foot,8,8,steel)
   beam(rear,at(foot,0,0,70),7,8,steel);shoe(rear);shoe(at(foot,0,0,70))
   beam(at(pin,i*33),at(pin,-i*19),8,9,steel);beam(pin,bottom(pin),6,6,steel)
   beam(bottom(pin),at(bottom(pin),i*33),6,6,steel)
   plates(peak,i,16);bearing(pin,i)
   const elbow=mid(pin,hub,.38).add(V(i*12,5,0)),top=at(h,i*10,12,-15)
   beam(at(foot,0,0,55),at(peak,0,-49,0),6,6,steel);beam(pin,elbow,9,8,9);beam(elbow,hub,8,8,9);plates(hub,i,18)
   beam(hub,top,5);beam(elbow,top,5)
   tube(top,at(h,0,0,-14));tube(at(h,0,0,-14),at(h,0,0,34),2.2,5)
   tube(at(h,0,0,11),hub,2)
  })
 }else if(m==='squat-lunge-plate'){
  const steel=finish+2,red=finish+5
  each((i,h)=>{
   const rear=at(bottom(C),i*49,0,-131),peak=at(rear,0,85,13),toe=at(rear,0,0,93)
   beam(rear,peak,8,8,steel);beam(peak,toe,8,8,steel);beam(rear,toe,7,8,steel)
   beam(rear,at(rear,-i*49),7,7,steel);beam(peak,at(peak,-i*49),4,4,red)
   const horn=at(h,i*31,-13,-20),fork=at(h,i*31,17,-29)
   const head=at(fork,0,29,-5)
   beam(peak,fork,8,9,red);beam(mid(peak,fork,.21),at(mid(peak,fork,.21),-i*51),4,4,red);beam(head,horn,9,9,red);bearing(peak,i)
   plates(horn,i,19);tube(at(horn,i*9),at(horn,i*38),2.6,9)
   tube(head,at(head,i*21),2.3,5)
   const start=at(h,0,15,-26),end=at(h,0,-19.5,33.8)
   beam(fork,start,5,5,red);tube(start,end,2.4,5)
   tube(fork,at(fork,0,-31,52),2.2,5)
   beam(mid(peak,fork,.48),at(toe,0,7,-13),4,5,steel)
   tube(peak,at(peak,i*20),2,5);shoe(toe);shoe(rear)
  })
 }else if(m==='hack-squat-machine'){
  const sign=match(/reverse/)?-1:1,steel=finish+2
  const [heel,toe]=match(/reverse/)?tread(-44,19,85,7):tread(-19,44,85,7)
  back(j,sign<0)
  each((i,h)=>{
   const foot=at(bottom(C),i*39,0,-216*sign),nose=at(bottom(C),i*39,0,49*sign)
   const lower=at(bottom(C),i*39,13,-24*sign),upper=at(C,i*39,128,-181*sign)
   beam(foot,nose,7,8,steel);shoe(foot);shoe(nose)
   beam(foot,upper,8,8,steel);beam(upper,at(upper,-i*39),7)
   beam(foot,at(foot,-i*39),7);beam(lower,bottom(lower),8)
   beam(lower,upper,8,8,steel)
   const inner=at(lower,-i*15)
   tube(inner,at(upper,-i*15),2.4,8)
   beam(at(lower,0,0,4),at(lower,-i*39,0,4),7);beam(lower,inner,7);beam(upper,at(upper,-i*15),7)
   beam(mid(foot,bottom(lower),.72),mid(lower,upper,.3),7,7,steel)
   const axis=upper.clone().sub(lower).normalize(),start=at(lower,-i*7)
   tube(start,at(upper,-i*7),2.8,8)
   const pad=at(j.sh,i*16,9),sled=start.clone().addScaledVector(axis,pad.clone().sub(start).dot(axis))
   tube(at(sled).addScaledVector(axis,-14),at(sled).addScaledVector(axis,14),5,9)
   beam(sled,pad,7);beam(sled,at(j.hip,i*13,0,-20*sign),6)
   beam(pad,at(pad,-i*16,0,-19*sign),6);box(pad,13,10,29,5)
   tube(pad,h);roll(h,16,2)
   beam(sled,at(sled,i*10),6);plates(at(sled,i*10),i,18)
   tube(pad,at(pad,i*21,6,13*sign),2,9)
   for(const y of [31,83])plates(mid(foot,upper,y/(upper.y-foot.y)),i,16)
   const lip=at(toe,i*36),base=at(heel,i*36)
   bow(nose,at(nose,0,38,-13*sign),lip,4,steel)
   beam(lip,at(lip,-i*36),7,8,steel);beam(base,bottom(base),7,7,steel);beam(lip,lower,6,6,steel);beam(base,lower,6);beam(mid(lip,base),at(nose,0,9),6,7,steel)
   beam(nose,at(nose,0,0,-30*sign),9,6,steel)
  })
 }else if(m==='v-squat-plate'){
  const sign=match(/reverse/)?-1:1,steel=finish+1
  const [heel,toe]=match(/reverse/)?tread(-43,26,94,6):tread(-26,43,94,6)
  const spine=at(j.sh,0,6,-18*sign),waist=at(j.hip,0,-5,-17*sign)
  const pivot=at(bottom(C),0,92,-159*sign),drive=at(waist,0,-28,-11*sign)
  roll(pivot,92,5,steel);roll(drive,84,5,9)
  beam(waist,mid(waist,spine,.52),36,13,5)
  beam(mid(waist,spine,.55),spine,27,12,5)
  beam(drive,at(spine,0,0,-8*sign),12,10,9)
  each((i,h)=>{
   const rear=at(bottom(C),i*42,0,-187*sign),axle=at(pivot,i*42)
   const front=at(bottom(C),i*42,0,33*sign),lip=at(toe,i*42),low=at(heel,i*42)
   const rim=at(lip,0,17,7*sign),base=at(front,0,0,-88*sign)
   shoe(front);shoe(rear);beam(front,base,8,8,steel)
   bow(front,at(front,0,8,15*sign),rim,4,steel)
   beam(rim,at(rim,-i*42),7,7,steel);beam(lip,at(lip,-i*42),6,6,steel)
   beam(lip,low,7,8,steel);beam(low,base,7,7,steel);beam(front,mid(low,lip),6,7,steel)
   bow(base,at(rear,0,-4,8*sign),mid(rear,axle,.48),4,steel)
   beam(rear,axle,8,8,steel);beam(axle,at(rear,0,0,59*sign),7,7,steel)
   beam(rear,at(rear,-i*42),7,7,steel);bearing(axle,i)
   for(const y of [22,65])plates(mid(rear,axle,y/92),i,17)
   const pin=at(drive,i*41),elbow=at(mid(pin,axle,.37),0,8)
   beam(pin,elbow,10,9,9);beam(elbow,axle,10,9,9);plates(pin,i,18)
   beam(mid(pin,axle,.63),at(waist,i*16),6,6,9);beam(pin,at(waist,i*15),7,8,9);tube(at(pin,0,0,17*sign),pin,3,9)
   const neck=at(spine,i*17,0),pad=at(j.sh,i*17,8,14*sign)
   beam(neck,spine,8,9,9);beam(neck,pad,15,13,5)
   const tip=at(pad,0,14,10*sign)
   beam(pad,tip,14,10,5);tube(tip,h,2.3,9);tube(neck,h,2,9);roll(h,16,2)
  })
 }else if(m==='pendulum-machine'){
  const [heel,toe]=tread(-20,36,77,9),steel=finish+2
  back(j)
  each((i,h)=>{
   const rear=at(bottom(C),i*48,0,-140),front=at(rear,0,0,197)
   const peak=at(rear,0,192,48),knee=at(front,0,88,-5),pin=at(rear,0,126,3)
   beam(rear,front,7,8,steel);shoe(front);shoe(rear)
   for(const end of [rear,front,peak])beam(end,at(end,-i*48),7,7,steel)
   const latch=at(knee,0,34,-18)
   beam(latch,at(latch,-i*10,0,40),7,7,steel);beam(knee,latch,7,8,steel);beam(latch,at(latch,-48*i),9,13,9)
   beam(front,knee,7,7,steel);beam(knee,peak,8,9,steel);beam(peak,pin,9,9,steel);beam(pin,rear,8,9,steel)
   beam(pin,at(rear,0,0,56),7,7,steel);plates(at(rear,0,25),i,18)
   const shelf=at(toe,i*36),base=at(heel,i*36)
   beam(shelf,mid(front,knee,(shelf.y-front.y)/88),7,7,steel)
   beam(base,bottom(base),7,7,steel);beam(bottom(base),at(bottom(base),i*12),6)
   beam(base,shelf,7);beam(base,mid(rear,front,.39),6)
   const pad=at(j.sh,i*16,9),link=at(pad,i*23,0,-23)
   beam(pin,link,9,10,9);bearing(pin,i);plates(mid(pin,link,.52),i,18)
   beam(link,pad,7);beam(link,at(j.hip,i*12,0,-20),7)
   box(pad,14,10,31,5);tube(pad,h,2.3);roll(h,16,2)
  })
 }else if(m==='shrug-plate'){
  deck(at(C,0,0,2),74,49)
  {
   const chair=at(bottom(C),0,57,-47)
   seat(chair,32,30)
   for(const i of pair){
    const upright=at(chair,i*42,-21,-35)
    beam(bottom(upright),upright,6);plates(upright,i,16)
    beam(upright,at(chair,0,-13,-17),6)
    beam(bottom(upright),at(bottom(chair),i*42,0,65),6)
   }
   const top=at(chair,0,67,-17)
   beam(at(chair,0,-12,-17),top,29,8,5)
   beam(bottom(top),at(top,0,0,-5),6);beam(bottom(top),bottom(chair),7)
  }
  each((i,h)=>{
   const c=h,a=at(C,i*43,10,-107),foot=bottom(a),rail=at(bottom(C),i*43,0,23)
   leg(a,18);beam(foot,rail,7);beam(rail,at(rail,-i*43),6)
   beam(mid(foot,rail,.57),mid(foot,a,.38),5);shoe(foot);shoe(rail)
   beam(at(bottom(C),i*43,0,10),at(C,i*33,-7,10),5)
     const tip=at(c,i*13),joint=mid(a,tip)
     const key=i===1?'ha':'ha2'
     const length=Math.max(a.distanceTo(at(init[key],i*13)),a.distanceTo(at(end[key],i*13)))+.8
     hinge(a,joint,tip.clone(),length*.5,length*.5,V(i,.25,0))
     beam(a,joint,7);beam(joint,tip,6);bearing(a,i);bearing(joint,i)
     plates(joint,i,16)
     tube(tip,h,2,8)
     beam(foot,at(foot,-i*43),6)
   roll(c,22,2);grip(h);beam(c,at(c,i*10),4)
  })
 }else if(m==='kneeling-leg-curl-plate'){
  // The unused arm rests at the start stop. Only the supporting knee has a deployed pad.
  const pad=at(init.kn2,0,-10,-8)
  box(pad,17,8,27,5);box(at(pad,0,-5),16,3,26,9)
  const bridge=at(hip,0,-43,24),mast=at(hip,0,-18,65)
  roll(bridge,74,3,3);beam(bottom(mast),mast,8,8)
  beam(bridge,mast,6);beam(at(pad,0,-6),at(bridge,-10),5)
  const tray=at(init.el,-20,-11,8)
  beam(mast,tray,7);beam(tray,at(tray,0,0,15),6)
  roll(tray,52,3,3)
  for(const i of pair){
   const k=i===1?'':'2',el=init['el'+k],h=init['ha'+k]
   const post=at(mast,i*36),front=bottom(post),rear=at(front,0,0,-110)
   beam(front,rear,6);shoe(front);shoe(rear);beam(front,bottom(mast),6)
   beam(front,post,6);beam(post,mast,6)
   const axis=at(init.kn,i*36-init.kn.x)
   beam(at(rear,0,0,58),axis,6);beam(axis,post,6);beam(axis,at(bridge,i*36),5)
   beam(at(front,0,0,-42),mid(front,post,.59),5)
   plates(at(post,0,-44),i,15)
   const hanger=at(post,0,14,-35)
   beam(post,hanger,6);beam(hanger,at(hanger,-i*36),6)
   plates(hanger,i,14)
   const thigh=at(hip,i*10,-24,14)
   beam(at(bridge,i*10),at(thigh,0,0,5),5)
   beam(at(thigh,0,-12,1),at(thigh,0,12,-1),18,8,5)
   const rest=at(el,0,-7,-6),tip=at(h,0,-9,-4)
   beam(rest,tip,17,7,5);beam(at(tray,i*20),tip,5)
   tube(tip,at(h,0,7,3),1.9,10);roll(at(h,0,7,3),3,2,4)
   const leg=i===1?j:init
   const v=leg.an.clone().sub(leg.kn).normalize()
   const roller=mid(leg.kn,leg.an,.8).add(V(0,-v.z,v.y).multiplyScalar(10)).setX(hip.x+i*11)
   const joint=at(axis,-i*9),endPin=roller.clone().setX(joint.x)
   roll(axis,21,3,8);bearing(axis,i);beam(joint,endPin,6,6,9)
   tube(endPin,at(roller,-i*8),2,8);roll(roller,17,6,5);roll(at(roller,i*9),1,6,9)
   const hub=mid(joint,endPin,.72)
   tube(hub,at(hub,i*17),2.6,8);plates(at(hub,i*17),i,14)
  }
 }else if(m==='leg-extension-machine'&&hoist){
  stack(at(hip,-54,0,42),q);back(j)
  const pitch=Math.atan2(knees.y-j.hip.y,knees.z-j.hip.z)
  seat(at(j.hip,0,3,6),39,47,pitch)
  const v=feet.clone().sub(knees).normalize(),pad=mid(knees,feet,.81).add(V(0,-v.z,v.y).multiplyScalar(10))
  roll(pad,52,8,finish)
  each((i,h)=>{
   const tail=at(bottom(hip),i*24,0,-32),front=at(tail,0,0,84)
   const pin=at(knees,i*28),mount=at(j.hip,i*18,-15)
   rail(tail,front);beam(front,at(front,-i*24),7);beam(tail,at(tail,-i*24),6)
   beam(tail,mount,8,8,9);beam(mount,pin,7,8,9);beam(front,mid(mount,pin,.65),7)
   bearing(mount,i);bearing(pin,i);beam(pin,at(pad,i*26),7,8,9)
   roll(at(pad,i*26),3,7,9);tube(mount,h);grip(h)
  })
 }else if(m==='lying-leg-curl-machine'){
  const first=n,tower=stack(at(hip,-47,0,hoist?8:25),q)
  // Side-loaded stack faces across the bench. Keep the last base tie in world coordinates.
  for(let k=first;k<n-1;k++){
   const mesh=parts[k]
   mesh.position.sub(tower).applyAxisAngle(Y,Math.PI/2).add(tower)
   mesh.rotateOnWorldAxis(Y,Math.PI/2)
  }
  const v=feet.clone().sub(knees).normalize()
  const pad=mid(knees,feet,hoist?.83:.87).add(V(0,-v.z,v.y).multiplyScalar(10))
  const apex=at(j.hip,0,-11),chest=at(j.sh,0,-12),endPad=at(knees,0,-10,5)
  beam(apex,chest,40,9,upholstery);beam(apex,endPad,39,9,upholstery)
  roll(pad,55,2.7,8);parts[n-1].userData.ankleAxle=true
  for(const i of pair)roll(at(pad,i*12),23,7,upholstery)
  beam(bottom(tower),bottom(hip),7)
  each((i,h)=>{
   const root=at(bottom(hip),i*21,0,56),tail=at(root,0,0,-103)
   const pin=at(knees,i*26),front=at(chest,i*16,-5),mount=at(apex,i*16,-6)
   rail(root,tail);beam(root,at(root,-i*21),7);beam(tail,at(tail,-i*21),7)
   beam(front,mount,7);beam(mount,at(endPad,i*16,-4),7)
   if(hoist){
    bow(front,at(h,0,19),h,2.5,9);tube(h,at(h,0,-13,-4),2,5)
   }else{
    bow(front,at(h,0,-7,-18),at(h,0,-5),2.7,9);tube(at(h,0,-5),at(h,0,12,4),2,5)
   }
   if(hoist){
    const arch=at(mount,0,0,18)
    bow(root,at(arch,0,-4,30),arch,4.8,9)
    bow(arch,at(arch,0,6,-32),at(root,0,0,-68),4.8,9)
    beam(arch,mount,8,9,9);bearing(mount,i)
    beam(mount,pin,7,8,9);beam(pin,at(pad,i*26),6,7,9)
    const balance=at(pin,0,-37,-28)
    bow(mount,at(mount,0,-36,-18),balance,3.7,9);roll(balance,10,8,9);bearing(pin,i)
   }else{
    bow(at(root,0,0,-18),at(root,0,23,-23),front,3.7,9)
    beam(tail,pin,7);beam(pin,mount,6);beam(mid(tail,pin,.55),at(root,0,0,-40),6)
    if(i===-1){
     beam(pin,at(pad,-27),7,9,9);roll(pin,6,12,9);bearing(pin,i)
     beam(pin,at(bottom(tower),0,49),7)
    }
   }
  })
 }else if(m==='adductor'||m==='abductor'){
  const out=m==='abductor',black=finish+1
  const start=n,tower=stack(at(hip,0,0,hoist?111:103),q)
  // Face the selector and guide rods toward the seated user.
  for(let idx=start;idx<n-1;idx++){
   const part=parts[idx]
   part.position.sub(tower).applyAxisAngle(Y,Math.PI).add(tower)
   part.rotateOnWorldAxis(Y,Math.PI)
  }
  const hub=at(j.hip,0,-21,3),rear=at(bottom(hip),0,0,-36)
  const angle=hoist?(out?.18:-.18)*q:0
  const pan=box(at(j.hip,0,-13,4),36,8,36,upholstery)
  pan.rotation.x=-angle
  const low=at(j.hip,0,-6,-15),high=at(j.sh,0,8,-15)
  beam(low,high,hoist?28:32,10,upholstery);roll(high,hoist?26:30,5,upholstery)
  beam(at(low,0,0,-7),at(high,0,0,-7),12,6,black)
  beam(low,hub,7,8,black);roll(hub,43,4,black)
  if(hoist){
   box(at(bottom(tower),0,68,11),42,134,12,black);box(at(tower,0,26),43,14,30,black)
   box(at(tower,0,14,-12),31,21,2,9)
   box(at(tower,0,11,-14),19,2,1,finish+3)
   bow(at(bottom(tower),22,0),at(tower,28,-32,-14),at(bottom(tower),22,0,-30),3,black)
   beam(bottom(tower),bottom(hip),9,9,black)
   const adjust=at(hub,0,5,29)
   beam(hub,adjust,4);tube(adjust,at(adjust,0,14,6),1.6,finish+4)
  }else{
   const rim=at(tower,0,37);box(at(tower,0,15),36,16,19,black)
   for(const side of pair)bow(at(tower,side*19,-6),at(rim,side*23),rim,3.5,black)
   tube(bottom(hip),hub,5,8);tube(bottom(hip),at(bottom(hip),0,20),8,black)
   roll(at(hub,0,-6),36,5,black)
  }
  each((i,h,e,a,k,key)=>{
   const post=at(rear,i*28),base=at(post,0,0,41)
   shoe(post);beam(post,at(post,-i*28),7,7,black)
   if(hoist){
    const pin=at(base,0,24,-10)
    beam(post,pin,8,8,black);beam(pin,at(hub,i*18),7,8,black);bearing(pin,i)
    bow(post,at(post,0,62,8),at(h,0,0,-9),3.6,black)
    beam(pin,at(bottom(tower),i*13),6,7,black)
   }else{
    const crown=at(post,0,47,22)
    bow(post,at(post,0,47),crown,4,black)
    bow(crown,at(base,0,47),base,4,black)
    beam(crown,low,6,7,black);beam(base,at(bottom(tower),i*13),6,7,black)
    beam(base,post,7,6,black)
   }
   tube(at(hub,i*18),at(h,0,0,-9),2.5,black)
   tube(at(h,0,0,-9),at(h,0,0,11),2,5)
   const axis=j['to'+key].clone().sub(a).normalize()
   const lateral=V(axis.z,0,-axis.x).normalize().multiplyScalar(i*(out?1:-1))
   const c=mid(j['h'+key],k,.84).addScaledVector(lateral,10)
   const cushion=box(c,7,hoist?24:21,hoist?15:20,upholstery)
   cushion.rotation.y=Math.atan2(axis.x,axis.z)
   cushion.userData.contact=out?'outer':'inner'
   const stem=at(c,0,-22),pin=at(hub,i*9)
   tube(pin,at(pin,0,-7),6,black);beam(pin,stem,6,7,black)
   tube(stem,c,3,black);roll(at(stem,0,4),8,3,black)
   const foot=at(a,0,-6).addScaledVector(axis,8),end=foot.clone().addScaledVector(lateral,9)
   if(hoist){
    bow(stem,at(stem,0,-18),end,3.3,black)
    const plate=box(foot,16,4,27,5)
    plate.rotation.order='YXZ';plate.rotation.y=cushion.rotation.y;plate.rotation.x=angle
   }else{
    beam(stem,end,4,5,black)
    tube(end,foot.clone().addScaledVector(lateral,-10),2.6,8)
    tube(foot.clone().addScaledVector(lateral,7),foot.clone().addScaledVector(lateral,-7),3,5)
   }
  })
 }else if(m==='hip-thrust'){
  const steel=finish+2,bar=at(j.hip,0,13)
  roll(bar,82,3,8);roll(bar,39,9,5)
  const seatTop=at(init.hip,0,-13,0)
  box(seatTop,42,8,30,5);beam(bottom(seatTop),seatTop,9,9,steel)
  beam(at(bottom(seatTop),-41),at(bottom(seatTop),41),7,7,steel)
  const benchTop=at(init.sh,0,-12,2)
  for(const i of pair)roll(at(benchTop,i*13),25,8,5);beam(at(benchTop,-42,-6),at(benchTop,42,-6),8,8,steel)
  const axis=init.to.clone().sub(init.an).normalize(),normal=V(0,axis.z,-axis.y)
  const tread=z=>at(C).addScaledVector(axis,z).addScaledVector(normal,-7)
  beam(tread(-16),tread(34),89,6,9).userData.check='ramp'
  for(let z=-14;z<=32;z+=4)roll(tread(z).addScaledVector(normal,3),86,.54,5)
  each((i,h)=>{
   const rack=at(bottom(init.sh),i*42,0,-28),stand=at(rack,0,0,32)
   const pivot=at(stand,0,60),load=at(bar,i*43),post=at(rack,0,85)
   const base=at(bottom(C),i*40,0,34)
   rail(rack,base);beam(stand,at(stand,-i*42),8,7,steel);beam(base,at(base,-i*40),7,7,steel)
   beam(base,at(tread(24),i*39),8,8,steel)
   beam(at(base,0,0,-53),at(tread(-12),i*39),7,7,steel)
   beam(at(tread(-16),i*39,-4),at(tread(34),i*39,-4),7,6,steel)
   beam(stand,pivot,8,8,steel);beam(rack,post,7,8,steel)
   beam(post,pivot,7,7,steel);beam(pivot,at(benchTop,i*40,-6),7)
   for(const y of [23,68])plates(at(rack,0,y),i,17)
   beam(pivot,load,9,9,9);bearing(pivot,i);plates(load,i,20)
   beam(load,at(h,0,-9),6,6,9);beam(at(h,0,-9),at(h,0,0),5,5,9);tube(at(h,0,-9),at(h,0,13),2,5)
  })
 }else if(m==='glute-kneeling'){
  const ink=finish+1,root=bottom(hip),rest=leftKick?j.kn:j.kn2
  const tower=stack(at(hip,-14,0,124),q)
  box(at(bottom(tower),0,83,10),44,166,14,ink)
  const pivot=at(hip,35,59,5),crown=at(pivot,-3,13,61)
  const front=at(root,38,0,105)
  bow(front,at(front,0,174,-3),crown,5.8,ink)
  bow(crown,at(pivot,0,14),pivot,5.2,ink)
  beam(tower,crown,9,10,ink);roll(pivot,23,7,ink);bearing(at(pivot,12),1)
  // The crank and drop link rotate as a rigid assembly about the roof axle.
  const crank=(y,z)=>at(pivot).add(V(0,y,z).applyAxisAngle(X,(q-1)*.40))
  const bend=crank(-49,0),tip=crank(-49,-70),joint=crank(-49,-54),hanger=crank(-67,-65),foot=hanger.clone().setX(0)
  beam(pivot,bend,10,9,ink).userData.check='drop'
  beam(bend,tip,10,9,ink).userData.check='boom'
  beam(joint,hanger,6,7,ink);tube(hanger,foot,2.7,8);roll(foot,48,2.5,8);roll(bend,12,4,ink)
  roll(mid(pivot,bend,.36),13,3,finish+4)
  const knee=at(rest,0,-10,-6),seatBase=at(root,0,0,-9)
  box(knee,25,10,38,finish).rotation.x=.09*q
  const pin=at(root,0,20,47)
  roll(pin,56,8,ink);beam(pin,bottom(pin),9,9,ink)
  beam(front,at(root,26,0,84),8,9,ink);shoe(front);beam(bottom(tower),front,8,8,ink)
  each((i,h,e)=>{
   roll(at(foot,i*12),22,6,5);parts[n-1].userData.check="roller"
   const rear=at(seatBase,i*26),post=at(rear,0,0,93)
   rail(rear,post);beam(rear,seatBase,7,7,ink);beam(post,at(post,-i*26),7,8,ink)
   const mount=at(pin,i*20),low=at(rear,0,8,4)
   beam(mount,low,7,8,ink);beam(low,at(knee,i*7,-4),7,7,ink)
   bearing(mount,i);bearing(low,i)
   const pad=at(e,0,-8),end=at(h,0,-13,-6)
   beam(pad,end,17,9,finish);beam(at(pad,0,-5),at(end,0,-5),15,4,ink)
   bow(mount,at(pad,0,-20,8),pad,4,ink)
   tube(end,at(h,0,10,5),2.2,5)
  })
 }else if(m==='glute-kickback'){
  const ink=finish+1,k=leftKick?'2':'',stance=leftKick?j.an:j.an2
  const start=n,tower=stack(at(hip,-46,0,14),q)
  for(let idx=start;idx<n-1;idx++){
   const piece=parts[idx]
   piece.position.sub(tower).applyAxisAngle(Y,Math.PI/2).add(tower)
   piece.rotateOnWorldAxis(Y,Math.PI/2)
  }
  const base=bottom(tower),deckTop=at(stance,-stance.x,-8,9)
  box(deckTop,59,8,59,ink)
  for(let z=-25;z<=25;z+=5)roll(at(deckTop,0,4,z),55,.45,5)
  beam(at(deckTop,0,0,-28),at(deckTop,0,-5,-35),59,5,ink)
  box(at(base,0,79),36,158,62,ink)
  box(at(base,18,77),5,144,54,9)
  box(at(base,21,138),3,12,42,5)
  box(at(base,23,138),1,5,16,finish+3)
  for(const i of pair){
   const edge=at(base,17,0,i*28)
   tube(edge,at(edge,0,122),3,ink)
   beam(at(deckTop,-26,-3,i*21),at(base,0,0,i*21),8,8,ink)
  }
  // One curved standard carries the split arm rests.
  const root=at(deckTop,0,-1,24),upright=at(root,0,33,35),head=at(hip,0,6,68)
  bow(root,at(root,0,0,35),upright,5.6,ink)
  beam(upright,head,11,11,ink).userData.check='standard'
  roll(head,50,4,ink)
  const chest=mid(j.hip,j.sh,.76).addScaledVector(j.forward,14)
  const slide=at(chest,0,-10,9)
  beam(at(head,0,-32),slide,6,7,ink);tube(slide,chest,3,8)
  beam(at(chest,0,-9,-7),at(chest,0,10,8),29,9,5)
  each((i,h,e)=>{
   const pad=at(e,0,-7),end=at(h,0,-12,-8)
   beam(at(head,i*21),pad,7,7,ink);beam(pad,end,16,9,5)
   tube(end,at(h,0,10,6),2,5)
  })
  const hub=at(base,10,76,8),knuckle=at(hub,0,0,-55)
  roll(hub,12,7,ink);beam(hub,knuckle,9,9,ink)
  bow(knuckle,at(knuckle,0,0,-10),at(knuckle,0,14,-10),4.5,ink)
  const axle=at(hip,-23,73,-50),ankle=j['an'+k]
  beam(at(knuckle,0,14,-10),at(axle,-13),10,10,ink);tube(at(axle,-13),axle,5,ink)
  const axis=j['to'+k].clone().sub(ankle).normalize()
  const contact=mid(ankle,j['to'+k]).addScaledVector(V(0,-axis.z,axis.y),7)
  const elbow=at(contact,-23-contact.x),corner=mid(axle,elbow,.88)
  bearing(axle,1)
  beam(axle,corner,9,10,ink).userData.check='swing'
  bow(corner,elbow,at(elbow,11),4.6,ink)
  tube(at(elbow,10),at(contact,10),3.5,ink)
  const step=beam(at(contact).addScaledVector(axis,-14),at(contact).addScaledVector(axis,14),19,6,5)
  step.userData.contact='sole'
 }else if(is(/^(leg-extension|seated-leg-curl|lying-leg-curl|kneeling-leg-curl|nordic|glute-ham|glute-kneeling|glute-kickback|seated-calf|tibia|adductor|abductor|hip-thrust)/)){
  const prone=is(/lying|kneeling-leg/)
  base(hip,-55,62)
  for(const i of pair)beam(bottom(at(hip,i*25,0,-55)),bottom(at(hip,i*25,0,62)),5,6)
  if(!loaded){
   const lateral=is(/^(lying-leg-curl|seated-leg-curl|leg-extension)/)
   const tower=stack(at(hip,lateral?-57:-47,0,lateral?(prone?(hoist?-24:5):m==='seated-leg-curl-machine'?23:34):-41),q),guide=at(bottom(tower),0,7)
   if(lateral){
    beam(guide,at(bottom(hip),-25,0,guide.z-hip.z),7)
    beam(at(guide,0,42),at(j.kn,-j.kn.x-26),6)
   }else{
   roll(guide,7,4,5);tube(tower,guide,.8,5)
   tube(guide,at(bottom(hip),0,7),.8,5)
   roll(at(bottom(hip),0,7),8,5,5)
   tube(at(bottom(hip),0,7),at(j.hip,0,-16),.8,5)
   }
  }
  for(const i of pair){
   const rear=at(bottom(hip),i*25,0,-55),front=at(rear,0,0,117)
   shoe(rear);shoe(front)
   beam(at(rear,0,0,55),bottom(hip),6)
  }
  if(is(/nordic|glute-ham/)){
   const a=at(m==='nordic-plate'?knees:j.hip,0,-13)
   if(m==='nordic-plate'){
    for(const side of pair)box(at(a,side*11,3),19,8,27,5)
    const pad=mid(j.hip,j.sh,.73).addScaledVector(j.forward,18)
    roll(pad,42,8)
    for(const i of pair){
     const root=at(bottom(a),i*35,0,-61),mast=at(knees,i*35,60,-26),pin=at(knees,i*35)
     const toe=at(root,0,0,104),kneeRest=at(a,i*23)
     beam(root,toe,7,7,finish+2);beam(toe,kneeRest,6,7,finish+2);shoe(toe)
     beam(kneeRest,at(a,-i*23),6);beam(kneeRest,at(root,0,0,24),5)
     plates(at(root,0,21,8),i,15)
     const strut=at(knees,i*35,28,-9)
     beam(pin,strut,6,7,finish+2);beam(strut,mast,6,7,finish+2)
     beam(root,mast,7,7,finish+2);beam(root,bottom(a),6)
     beam(mast,at(mast,-i*35),6);beam(root,pin,6);bearing(pin,i)
     const tip=at(pad,i*28),arm=at(tip,0,15)
     const bend=mid(pin,arm,.78).addScaledVector(j.forward,9)
     beam(pin,bend,7,7,9);beam(bend,arm,6,6,9);beam(arm,tip,5);roll(at(pad,i*24),11,3,8)
     tube(arm,at(arm,0,5,12),2,5)
     const horn=at(pin,i*6,32-Math.sin(q*1.05)*28,-28*Math.cos(q*1.05))
     beam(pin,horn,6);plates(horn,i,14)
     beam(mid(pin,arm,.37),horn,4)
     shoe(root);shoe(at(root,0,0,75))
    }
    roll(a,54,3,3);beam(bottom(a),bottom(feet),7,7)
    const restraint=at(feet,0,9)
    roll(restraint,49,7,5)
    for(const i of pair){
     const mount=at(restraint,i*26)
     beam(mount,bottom(mount),5);beam(bottom(mount),bottom(feet),6)
     beam(at(a,i*21),at(mount,0,-12),5)
     beam(at(a,i*21),at(bottom(a),i*21,0,29),6)
     beam(at(bottom(a),i*21,0,29),bottom(a),5)
    }
    beam(at(a,26),at(bottom(a),20),5,5)
   }else {
    for(const i of pair){
     const block=at(a,i*13)
     beam(at(block,0,6,-16),at(block,0,8,13),24,11,5)
     roll(at(block,0,3,13),24,9,5)
    }
    roll(a,54,4,9)
    for(const side of pair){
     const front=at(bottom(a),side*41),rear=at(bottom(feet),side*41)
     beam(front,rear,7);shoe(front);shoe(rear)
     const shoulder=at(a,side*41,6)
     const corner=at(shoulder,0,-29,13),toe=at(front,0,0,13)
     beam(front,toe,7,7,finish+2);beam(toe,corner,8,8,finish+2)
     beam(corner,shoulder,8,8,finish+2)
     beam(shoulder,at(shoulder,-side*19,-6),6)
     beam(shoulder,at(shoulder,0,0,-25),7,7,finish+2)
     beam(at(shoulder,0,0,-25),at(front,0,0,-46),7,7,finish+2)
     beam(rear,at(front,0,0,-46),6);plates(at(rear,0,20),side,13)
     beam(rear,at(rear,0,20),6)
     beam(front,bottom(a),6);beam(rear,bottom(feet),6)
     if(x!=='reverse-hyper'){
      const lock=at(feet,side*12,9)
      roll(at(lock,0,-20),22,6,5)
      beam(at(lock,side*10,-20),at(lock,side*10),5)
      beam(shoulder,at(shoulder,0,-12,32),6)
      tube(at(shoulder,0,-12,32),at(shoulder,0,-12,54),2,5)
     }
     beam(at(shoulder,0,0,-25),at(a,side*17,0,-14),6)
     plates(at(front,0,21),side,16);beam(rear,at(feet,side*20,9),6)
    }
    const rear=at(bottom(C),0,3)
    beam(rear,bottom(a),7,6)
    for(const side of pair){
     const hinge=at(a,side*25)
     bearing(hinge,side)
     beam(hinge,at(bottom(a),side*18),5,5)
     const lever=at(hinge,0,-18,14)
     beam(hinge,lever,5,5)
     if(x==='reverse-hyper'){
      const end=at(feet,side*24,3)
      beam(hinge,end,5,5);roll(end,28,5,5);plates(end,side,11)
     }
    }
   }
   leg(a)
   if(x==='reverse-hyper')bench(a,at(j.sh,0,-16))
   else{roll(at(feet,0,9),43,6);leg(at(feet,0,9))}
  }else{
   if(prone){
    const ridge=at(j.hip,0,-13)
    beam(at(j.hip,0,-18,-33),ridge,prone&&hoist?39:35,8,upholstery)
    beam(ridge,at(j.sh,0,-17,8),hoist?39:34,8,upholstery)
    const endPad=at(j.hip,0,-18,-33)
    for(const side of pair){
     const bracket=at(endPad,side*15,-4),axle=at(j.kn,side*(loaded?34:26)-j.kn.x)
     beam(at(ridge,side*14,-4),bracket,5,5)
     beam(bracket,at(axle,0,-9),5,6)
     beam(at(axle,0,-9),axle,5)
     if(hoist){
      const front=at(j.sh,side*16,-21)
      beam(front,bracket,5);beam(front,at(bottom(front),0,0,-18),6)
      beam(at(bottom(front),0,0,-18),bottom(axle),6)
     }else if(!loaded){
      const front=at(j.sh,side*18,-22)
      beam(bracket,front,6,7);beam(front,at(bottom(front),0,0,-19),6)
      beam(at(bottom(front),0,0,-19),bottom(bracket),7)
      beam(bracket,at(bottom(bracket),0,0,16),5)
      beam(bottom(bracket),bottom(axle),6)
     }
    }
    leg(at(j.hip,0,-17,-22));leg(at(j.sh,0,-16))
   }
   else{seat(j.hip);back(j)}
   if(m==='seated-leg-curl-machine'){
    const stop=at(knees,0,13,-11)
    roll(stop,46,2,8)
    for(const i of pair)roll(at(stop,i*11.5),21,6,upholstery)
    for(const side of pair){
     const end=at(stop,side*23)
     beam(end,at(j.hip,side*18,-17,11),4,4)
     bearing(end,side)
     if(hoist){
      const hinge=at(bottom(hip),side*24,0,-31)
      const axle=at(j.hip,side*20,-16,8)
      beam(hinge,axle,7,8,9);bearing(axle,side)
      beam(hinge,at(j.hip,side*19,-12,-19),6)
      beam(end,at(end,0,-6,16),4);tube(at(end,0,-6,16),at(end,0,6,16),2,5)
     }
    }
   }
   if(is(/^(leg-extension-plate|lying-leg-curl-plate)$/)){
    for(const side of pair){
     const k=side===1?'':'2',knee=j['kn'+k],ankle=j['an'+k],h=j['ha'+k]
     const v=ankle.clone().sub(knee).normalize()
     const roller=mid(knee,ankle,.8).add(V(0,v.z,-v.y).multiplyScalar(prone?-10:10))
     const axis=knee.clone().setX(hip.x+side*34),pin=roller.clone().setX(axis.x)
     const foot=bottom(axis),base=at(bottom(hip),side*34,0,prone?42:-32)
     beam(base,foot,7);beam(base,at(base,-side*34),6);shoe(base);shoe(foot)
     beam(foot,axis,6);beam(mid(foot,base,.34),axis,5)
     bearing(axis,side);beam(axis,pin,6,6,9);roll(roller,17,6)
     tube(roller,pin,2,8);roll(at(roller,side*9),1,6.5,3)
     const arm=pin.clone().sub(axis)
     const horn=prone?at(axis,0,arm.z*.72,-arm.y*.72):at(axis,0,arm.z*.91,-arm.y*.91)
     if(prone){
      beam(axis,horn,6);beam(horn,pin,5)
      const apex=at(axis,0,34,12)
      beam(axis,apex,6);beam(apex,mid(base,foot,.56),5)
     }else{
      const stand=at(foot,0,0,28)
      beam(axis,horn,7,8,9);beam(mid(axis,horn,.52),mid(axis,pin,.45),5)
      beam(axis,stand,7,7,finish+2);beam(stand,foot,6,7,finish+2);shoe(stand)
      const support=at(base,0,67)
      beam(at(base,0,39),support,6,7,finish+2)
      beam(support,at(j.hip,side*12,22,-24),6,6,finish+2)
      tube(support,at(support,side*25),2,8)
      beam(base,at(base,0,39),6);plates(at(base,0,21),side,15)
      beam(at(base,0,39),at(j.hip,side*15,-17),5)
     }
     plates(at(horn,side*4),side,14);roll(horn,10,3,8)
     const mount=prone?at(j.sh,side*15,-17):at(j.hip,side*16,-17)
     beam(mount,at(h,-side*7),4);roll(h,16,1.9,10)
     beam(at(base,-side*34),bottom(mount),5)
    }
   }else{
   const v=j.an.clone().sub(j.kn).normalize(),offset=V(0,v.z,-v.y).multiplyScalar(match(/extension/)?10:-10)
   const c=mid(j.kn,j.an,.8).add(offset).setX(hip.x)
   roll(c,51,6)
   const a=at(j.kn,26-j.kn.x);leg(a,16);pivot(a,at(c,25),1)
   if(hoist){
    const post=at(j.kn,-26-j.kn.x)
    beam(bottom(post),post,6);beam(post,at(c,-25),5)
    if(prone)beam(bottom(post),bottom(at(j.sh,-17)),7)
    else beam(post,at(j.hip,-17,-17),6)
   }
   const cam=at(a,5)
   roll(cam,4,11,9);roll(at(cam,2),1,9,10);cap(at(cam,3),1,4)
   beam(bottom(a),at(bottom(a),0,0,-22),7)
   beam(at(bottom(a),0,0,-22),mid(bottom(a),a,.74),5,6)
   if(prone){
    const foot=at(bottom(a),0,0,-40)
    beam(foot,bottom(a),6,6);beam(foot,mid(bottom(a),a,.65),5,5)
   }
   beam(bottom(a),bottom(hip),6,5)
   roll(at(c,-25),3,6.4,3);roll(at(c,25),3,6.4,3)
   for(const i of pair){
    const gripPoint=i===1?j.ha:j.ha2
    if(is(/lying-leg-curl/)){
     const mount=at(j.sh,i*15,-17)
     beam(mount,at(gripPoint,-i*7),4)
     roll(gripPoint,16,1.9,10)
    }else{beam(at(j.hip,i*16,-17),gripPoint,2.5,2.5);grip(gripPoint)}
   }
  }
   }
 }else if(m==='pull-up-bar'){
  for(const i of pair){
   const tip=at(H,i*53),mast=at(tip,0,6,-29),rear=at(mast,0,0,-45)
   rail(at(bottom(mast),0,0,47),bottom(rear))
   beam(bottom(mast),mast,8,8,finish+1);beam(bottom(rear),rear,7,7,finish+1)
   beam(rear,at(tip,0,6,7),8,8,finish+1);beam(tip,at(tip,0,6),6)
   beam(mast,at(mast,-i*53),7,7,finish+1)
   for(let y=23;y<H.y-floor-21;y+=43)plates(at(bottom(rear),i*4,y),i,17)
   for(let y=19;y<H.y-floor-8;y+=8)roll(at(bottom(mast),i*4,y),1,1,10)
   beam(at(bottom(mast),0,62),at(bottom(mast),0,62,42),6,7,9)
  }
 }else if(is(/^(assisted-machine|captains-chair|dip-bars)$/)){
  const high=match(/pull-up|chin-up|hanging/),assist=m==='assisted-machine'
  const parallel=m==='dip-bars'&&x==='chest-dip'
  const z=init.sh.z-(parallel?42:29)
  for(const i of pair){
   const a=V(hip.x+i*40,high?H.y:init.el.y,z)
   if(parallel){
    const hand=i===1?init.ha:init.ha2
    const rear=at(hand,0,0,-40),front=at(hand,0,0,43)
    for(const post of [rear,front]){
     tube(bottom(post),post,2.6,finish+2)
     tube(bottom(post),at(bottom(post),0,8),4,9)
     rail(bottom(post),bottom(a))
    }
    tube(rear,front,2.25,finish+2);tube(at(hand,0,0,-12),at(hand,0,0,12),2.35,5)
    continue
   }
   if(assist&&hoist){
    // RS-2700: one continuous raked front rail carries steps and dip handles.
    const top=V(a.x,high?H.y:init.el.y+85,z-9)
    const toe=at(bottom(top),0,0,60)
    const strut=beam(toe,top,7,8,9)
    strut.userData.raked=i
    rail(at(bottom(top),0,0,7),toe);shoe(toe)
    for(const t of [.13,.27]){
     const step=mid(toe,top,t)
     box(step,23,4,22,9)
     for(const dz of [-6,0,6])box(at(step,0,2,dz),21,.6,1,5)
    }
    const mount=mid(toe,top,high?.61:(init.ha.y-toe.y)/(top.y-toe.y))
    if(high){
     const handle=at(mount,-i*10,0,26)
     beam(mount,at(handle,0,0,-17),5)
     tube(at(handle,0,0,-17),handle,2.3,10);roll(handle,5,2.6,finish+4)
    }
    if(!high){
     const hand=i===1?init.ha:init.ha2
     const root=at(hand,0,0,-15)
     beam(mount,root,5,5,9);roll(mount,10,3,finish+4)
     tube(root,at(hand,0,0,15),2,5)
     tube(at(hand,0,0,15),at(hand,0,0,17),2.2,finish+4)
    }
    const yoke=at(top,0,0,high?H.z-top.z:36)
    beam(top,yoke,6,6,9);roll(at(yoke,-i*20),41,2,9)
    const horn=at(yoke,i*13,5,8)
    tube(yoke,horn,2.2,5);tube(horn,at(horn,i*6,2,3),2.3,finish+5)
    continue
   }
   const corner=at(a,0,-11)
   clevis(at(corner,i*3),i)
   if(high){
    if(assist){
     const horn=at(a,0,0,H.z-z)
     bow(at(a,0,-55),at(horn,0,-31),horn,3.4,9)
     tube(horn,at(horn,i*15,-5,6),2.2,10)
    }else beam(at(a,0,-27),at(a,0,0,(H.z-z)*.8),4,4,9)
    beam(a,at(a,-i*40),6,6)
    const perch=at(bottom(a),0,24,14)
    beam(at(perch,0,0,-14),perch,5)
    box(perch,19,4,20,10)
   }
   if(assist||m==='captains-chair'){
    if(!high&&m==='captains-chair'){
     beam(a,at(a,-i*40),6)
     const elbow=at(a,-i*6,10,13)
     beam(a,elbow,5);box(elbow,12,6,27,5)
     box(at(a,-i*40,11,-2),28,30,7,5)
    }
    if(high){
     const mount=at(a,0,-85)
     beam(mount,at(mount,-i*10,0,27),5)
     tube(at(mount,-i*10,0,27),at(mount,-i*10,0,55),2.3,5)
    }else{
     const summit=at(a,0,Math.max(85,init.hd.y-a.y+40))
     if(assist){
      const neck=at(summit,0,-20)
      beam(a,neck,6)
      bow(neck,at(summit,0,1),at(summit,0,0,11),3.2)
     }else beam(a,summit,6)
     beam(summit,at(summit,0,0,26),5)
     if(assist){
      const outer=at(summit,i*11,0,29)
      tube(at(summit,0,0,26),outer,2,9)
      tube(outer,at(outer,i*9,hoist?6:-6,9),2.3,hoist?finish+5:5)
     }
     roll(at(summit,-i*20,0,26),40,2,9)
     tube(at(summit,0,0,26),at(summit,i*17,-6,26),2,5)
    }
   }
   leg(a,17);box(bottom(a),13,6,84,5)
   if(high)beam(a,at(a,0,0,H.z-z))
   else{
    const h=i===1?j.ha:j.ha2,e=i===1?j.el:j.el2
    if(match(/knee-raise/)){beam(a,at(e,0,-8));beam(at(e,0,-7),at(h,0,-7),13,6,5);grip(h)}
    else{beam(a,at(h,0,0,-15));tube(at(h,0,0,-16),at(h,0,0,14),2,5)}
   }
  }
  beam(V(hip.x-40,floor+2,z),V(hip.x+40,floor+2,z),6,7)
  for(const side of pair){
   const p=V(hip.x+side*40,floor+2,z)
   beam(at(p,0,0,-33),at(p,0,44),4,4)
   for(const d of [-39,39])box(at(p,0,0,d),13,6,9,5)
  }
  if(assist){
   if(high)for(const i of pair)tube(at(H,i*15,0,-10),at(H,i*15,0,10),2,5)
   const tower=stack(at(hip,0,0,-68),high?1-q:q)
   const crown=at(tower,0,0,0).setY(high?H.y:init.el.y+85)
   for(const i of pair){
    const base=at(bottom(tower),i*18)
    const top=at(crown,i*18)
    rail(base,V(hip.x+i*40,floor+2,z))
    beam(base,top,6,7,9)
    const front=V(hip.x+i*40,crown.y,z-(hoist?9:0))
    bow(top,at(front,0,9,-9),front,3.8,9)
    if(!hoist){
     const step=at(bottom(front),0,28,25)
     box(step,21,5,23,9);beam(at(step,0,0,-25),step,5)
    }
   }
   beam(at(crown,-18),at(crown,18),6);beam(tower,crown,6)
   if(!high||assist){
    box(mid(tower,crown),32,Math.max(3,Math.abs(tower.y-crown.y)),17,9)
    for(const i of pair){
     const top=at(crown,i*18)
     if(!hoist)bow(top,at(top,0,13),at(crown,0,13),3)
     else{
      const edge=at(top,0,-12,11)
      beam(edge,at(edge,0,-40),4,4,5)
      box(at(edge,0,-15),5,1,4,finish+4)
     }
    }
   }
   const cap=at(hip,-40,0,z-hip.z).setY(tower.y)
   beam(tower,cap,6,6);if(!hoist)beam(cap,bottom(cap),5,5);roll(cap,7,5,5)
   tube(tower,cap,.7,5);tube(cap,at(hoist?feet:knees,-30,-8),.7,5)
   const support=hoist?at(feet,0,-7,7):at(knees,0,-10)
   if(hoist)deck(at(feet,0,0,7),44,35)
   else box(support,40,8,31,5)
   for(const i of pair){
    const a=V(hip.x+i*30,support.y,hoist?-57:z)
    beam(a,at(support,i*17),4);roll(a,10,3,4)
    tube(bottom(a),V(a.x,Math.max(init.kn.y,end.kn.y)+9,a.z),2)
    if(!hoist)box(at(bottom(a),i*8,9,25),17,5,31,5)
   }
  }
  if(match(/knee-raise/))back(j)
 }else if(m==='roman-chair'){
  const a=bottom(hip),b=bottom(feet)
  beam(a,b,7,6);roll(a,52,3,3);roll(b,55,3,3)
  for(const side of pair){
   const handle=at(hip,side*27,-7,12)
   beam(at(hip,side*21,-14),handle,3,3)
   tube(handle,at(handle,0,0,14),2,5)
  }
  sleeve(mid(at(feet,0,9),at(hip,0,-14),.35),at(hip,0,-14),5)
  for(const i of pair)shoe(at(b,i*24))
  for(const i of pair){
   const pad=at(hip,i*13,-11),ankle=at(feet,i*15,10)
   beam(at(pad,0,-11,-11),at(pad,0,11,11),22,11,5)
   roll(ankle,26,8,5)
   bow(at(b,i*21),at(ankle,0,8,11),at(hip,i*15,-22),3.3,9)
   beam(at(b,i*21),at(a,i*21),5)
  }
  beam(at(hip,-22,-22),at(hip,22,-22),6);leg(at(hip,0,-22));roll(at(feet,0,9),55,2,8)
  beam(at(feet,0,9),at(hip,0,-14),7);deck(feet,50,26)
 }else if(is(/t-bar/)){
  const iso=is(/iso/),rear=at(C,0,2,-58)
  for(const i of pair){
   const step=at(C,i*25)
   deck(step,22,iso?36:48)
   const nose=at(bottom(step),i*10,0,iso?66:54)
   beam(at(bottom(rear),i*33),nose,6);shoe(nose)
   beam(nose,at(step,0,-7,16),5)
   if(iso)beam(nose,at(nose,-i*35),6)
  }
  beam(at(rear,-36),at(rear,36),7)
  for(const i of pair){
   const {pivot,grip:h,end,load}=tBarLink(i,q)
   const foot=at(bottom(C),i*33,0,22)
   rail(at(bottom(rear),i*33),foot)
   beam(at(foot,0,0,-22),at(C,i*30,-7),6)
   beam(at(bottom(rear),i*33),pivot,6)
   beam(at(foot,0,0,-12),at(foot,0,14,-5),5)
   roll(at(foot,0,14,-5),16,3,5)
   if(iso||i===1){
    beam(pivot,end,6,6,9);beam(end,load,6)
    sleeve(pivot,mid(pivot,end,.22),4);bearing(pivot,i)
   }
   if(iso){
    plates(load,i,15)
    beam(at(foot,0,0,-28),at(foot,0,30,-28),6)
    roll(at(foot,0,30,-28),12,3)
   }else if(i===1){
    const axis=load.clone().sub(end).normalize()
    const along=t=>load.clone().addScaledVector(axis,t)
    tube(along(-5),along(28),2.6,8)
    for(const t of [0,5])tube(along(t),along(t+4.6),19,10)
    tube(along(10),along(12),4,4)
   }
   const outer=at(h,i*(iso?14:22))
   beam(end,outer,4);tube(outer,at(outer,0,iso?0:12,iso?16:3),2,10)
   roll(h,17,2,10);cap(at(h,i*9),i,2.2)
  }
  if(iso){
   back(j,true,true)
   const prop=mid(j.hip,j.sh,.44).addScaledVector(j.forward,21)
   beam(bottom(prop),bottom(C),7)
   beam(prop,at(bottom(C),0,0,14),5,6)
  }
 }else if(m==='gripper-plate'){
  seat(hip,27,37);base(hip,-18,99,59)
  const fixed=at(H,0,0,5),moving=at(fixed,0,-8+5*q,-3+2*q)
  roll(fixed,55,1.5,8);roll(moving,55,1.35,4)
  const axis=at(fixed,0,-30,24)
  roll(axis,64,3,3)
  for(const side of pair){
   const post=at(axis,side*30),foot=bottom(post),mount=at(fixed,side*30)
   beam(foot,post,6);beam(foot,at(bottom(hip),side*22,0,5),6);shoe(foot)
   beam(post,mount,4);beam(mount,at(fixed,side*26),4)
   roll(at(fixed,side*20),13,1.9,10)
   const joint=at(moving,side*26)
   beam(post,joint,4);bearing(post,side)
   const load=at(post,side*5,-13+6*q,26)   
   beam(post,load,5);beam(joint,load,4);plates(load,side,15)
   beam(mount,at(mount,0,12,8),4);beam(foot,at(bottom(hip),side*22),6)
  }
 }else if(is(/^(smith-machine|power-rack|flat-bench-station|incline-bench-station)$/)){
  const smith=m==='smith-machine',station=is(/station/),bar=match(/hip-thrust/)?at(j.hip,0,14):hands
  const benchMode=match(/bench/)
  const top=Math.max(init.hd.y+16,H.y+12,end.ha.y+12,benchMode&&!station?floor+208:-Infinity)
  const z=match(/hip-thrust/)?hip.z:H.z
  if(match(/hip-thrust|push-up/))weightBar(bar)
  if(match(/hip-thrust/))bench(at(j.sh,-27,-13),at(j.sh,27,-13))
  if(x==='smith-shoulder-press')seat()
  for(const i of pair){
   const a=V(hip.x+i*50,top,H.z-12)
   if(!station){
    for(let y=floor+18;y<top-6;y+=9)roll(V(a.x+i*2.65,y,a.z),1,1.12,10)
    const safety=at(bottom(a),0,(top-floor)*.32)
    beam(safety,at(safety,0,0,smith?18:-77),5,5,9)
    clevis(at(safety,3*i),i)
   }else{
    const lower=at(bottom(a),0,0,-37)
    beam(lower,mid(bottom(a),a,.52),5)
    for(const h of [.64,.84]){const catchAt=mid(bottom(a),a,h);beam(catchAt,at(catchAt,0,0,11),4,4,9);box(at(catchAt,0,2,10),4,6,3,9)}
   }
   leg(a,12);box(bottom(a),11,5,95,5)
   const heel=at(bottom(a),0,0,-41)
   rail(heel,at(bottom(a),0,0,41))
   const storage=at(heel,0,22)
   beam(heel,storage,6);beam(storage,at(bottom(a),0,24),6)
   if(smith){
    const tail=at(heel,0,0,-22)
    rail(tail,heel);beam(tail,a,7,7,finish+2)
    for(const dy of [43,87])tube(at(tail,0,dy,dy*63/(top-floor)),at(tail,i*23,dy,dy*63/(top-floor)),2.4,8)
    if(!benchMode)beam(tail,at(tail,-i*50),6,6,finish+2)
    if(benchMode){
     const rear=at(a,0,0,-48)
     beam(bottom(rear),rear,7);beam(rear,a,7);rail(bottom(rear),bottom(a))
     for(const dy of [56,96]){
      const pin=at(bottom(rear),0,dy)
      tube(pin,at(pin,i*21),2.4,8);roll(at(pin,i*20),2,3,5)
     }
     const lock=V(a.x,bar.y,z)
     tube(lock,at(lock,0,4,-12),1.7,8)
     roll(at(lock,0,4,-12),8,2,4)
    }
   }
   if(station){
    const outside=at(bottom(a),i*8,0,33)
    beam(outside,mid(bottom(a),a,m==='flat-bench-station'?.23:.41),6)
    shoe(outside)
   }
   for(let y=0;y<6;y++){
    const catchPoint=at(a,0,-12*y,6)
    if(smith||y===2||station&&y===4){
     box(catchPoint,5,3,12,9);box(at(catchPoint,0,2,5),5,5,2,4)
    }
   }
   if(smith){
    beam(a,at(a,-i*21,9),6,6,finish+2);beam(at(a,-i*21,9),at(a,-i*50,9),6,6,finish+2)
    const k=V(a.x,top,z);tube(k,bottom(k),1.6)
    box(V(a.x,bar.y,z),7,10,7,3)
   }else if(!station){
    const b=at(a,0,0,-77);leg(b,13);beam(a,b,8,7,9);beam(bottom(a),bottom(b))
    if(m==='power-rack'){
     for(let dy=22;dy<top-floor-8;dy+=42)plates(at(bottom(b),i*4,dy),i,17)
     beam(a,at(a,0,0,25),8,7,9);beam(b,at(b,-i*50),7,7,9)
     beam(safetyPoint(a),at(safetyPoint(a),0,0,42),6,8,9)
     function safetyPoint(post){return at(bottom(post),0,(top-floor)*.32)}
    }
   }
  }
  if(!station&&!smith)roll(V(hip.x,top,H.z-12),105,3)
  if(m==='power-rack'&&benchMode){
   const rear=V(hip.x,top,H.z-89)
   roll(at(rear,0,-14),104,2,9)
   for(const i of pair){
    beam(at(rear,i*50),at(rear,i*50,-14),5)
    for(let y=floor+20;y<top-8;y+=9)roll(V(hip.x+i*53,y,rear.z),1,1,10)
   }
  }
  if(m==='power-rack')box(V(hip.x,floor+1,H.z-48),125,3,117,9)
  if(m==='incline-bench-station'){
   const base=at(bottom(hip),0,0,-30)
   beam(base,at(hip,0,-21),7);rail(at(base,-32),at(base,32))
   for(const i of pair)roll(at(base,32*i,2),5,4,9)
  }
  const crossbar=V(hip.x,floor+3,H.z-43)
  box(crossbar,106,6,7)
  for(const side of pair){
   const post=V(hip.x+side*50,top,H.z-12)
   for(const y of [10,22,34,46,58])roll(at(post,0,-y),8,1.45,5)
   beam(at(bottom(post),0,0,-31),at(bottom(post),0,49),5,5)
   if(smith){
    const guide=V(post.x,top,z)
    beam(at(post,0,0,-23),at(guide,0,0,4),7,6)
    roll(guide,7,4,5);tube(guide,at(guide,0,bar.y-top),1,3)
    box(at(guide,0,bar.y-top-6),9,2,10,4)
   }else if(!station){
    const pad=at(bottom(post),0,Math.max(24,Math.min(95,H.y-floor-10)))
    beam(pad,at(pad,0,0,-77),5,5,5)
    beam(at(post,0,0,-77),at(post,-side*50,0,-77),6,6)
   }
  }
 }else if(is(/^(ez-bar|preacher-bench)$/)){
  if(m==='preacher-bench'){
   const upper=at(init.sh,0,-10,3),lower=at(mid(init.el,init.el2),0,-9,3)
   beam(upper,lower,61,8,5)
   for(const i of pair){
    const top=at(upper,i*30,-4),rack=at(H,i*32,-12),toe=bottom(rack),rear=at(toe,0,0,-49)
    rail(toe,rear);shoe(toe);shoe(rear)
    beam(rear,at(top,0,-28),6);beam(at(top,0,-28),top,6)
    beam(toe,at(rack,0,-17,8),7);beam(at(rack,0,-17,8),top,7)
    beam(at(rack,0,-17,8),rack,5)
    tube(at(rack,0,7,-7),rack,2);tube(rack,at(rack,0,6,8),2)
    beam(at(toe,0,0,-12),at(toe,-i*32,0,-12),5)
   }
  }else if(x==='preacher-curl'){
   base(hip,-19,56,46)
   for(const side of pair){
    const a=at(hip,side*31,9,62)
    leg(a,12);beam(bottom(a),bottom(hip),4,5);roll(a,9,2,5)
    beam(at(a,0,5,-5),a,3);beam(a,at(a,0,8,5),3)
    sleeve(at(a,0,-18),at(a,0,-9),4)
   }
   seat();const a=at(mid(j.el,j.el2),0,-10)
   beam(at(j.sh,0,-15,14),a,51,7,5);leg(a)
  }
  for(const i of pair){
   const h=i===1?j.ha:j.ha2,b=at(hands,i*40)
   roll(h,12,2.15,10);tube(hands,at(hands,i*12,4));tube(at(hands,i*12,4),h);tube(h,b);plates(b,i,10)
  }
 }else if(m==='trap-bar'){
  for(const i of pair){
   const c=at(hands,i*36,0)
   for(const z of [-1,1]){
    const a=at(hands,i*18,0,z*26);tube(c,a);tube(a,at(a,-i*18))
   }
   const h=i===1?j.ha:j.ha2
   tube(at(h,0,0,-26),at(h,0,0,26),1.7,8);tube(at(h,0,10,-9),at(h,0,10,9),2,10)
   for(const d of pair){
    tube(at(h,0,0,d*26),at(hands,i*18,0,d*26),2)
    tube(at(h,0,0,d*12),at(h,0,10,d*9),1.6)
   }
   plates(c,i)
  }
 }else if(m==='landmine'){
  const a=bottom(at(hip,0,0,145));box(a,30,6,26,5);tube(a,hands,2.3)
  for(const i of pair){
   const mount=at(a,i*6,4)
   clevis(mount,i);beam(mount,at(a,i*11,0,8),4)
   for(const z of [-9,9]){
    const bolt=at(a,i*11,3,z)
    tube(bolt,at(bolt,0,1.3),1.5,8)
   }
  }
  sleeve(a,mid(a,hands,.24),4)
  sleeve(mid(a,hands,.8),mid(a,hands,.88),3)
  tube(mid(a,hands,.72),mid(a,hands,.8),16,5);tube(j.ha,j.ha2,1.6,4)
 }else if(x==='ab-wheel'){
  roll(hands,52,2);tube(at(hands,-4),at(hands,4),11,5);roll(hands,10,5,4)
  if(m==='barbell')for(const i of pair)plates(at(hands,i*27),i,12)
 }else if(m==='barbell'){
  if(match(/hip-thrust/)){weightBar(at(j.hip,0,13));bench(at(j.sh,-28,-14),at(j.sh,28,-14))}
 }else if(m==='kettlebell'){
  if(!getUp&&x!=='kb-halo'){
   if(x==='farmers-carry'){bell(j.ha);bell(j.ha2)}
   else bell(match(/kb-clean|kb-press|db-row/)?j.ha:hands)
  }
 }else if(m==='plate'){
  const c=x==='smith-calf-raise'?at(mid(init.to,init.to2),0,-7,0):hands
  const ax=x==='smith-calf-raise'?Y:x==='russian-twist'?j.s.clone().sub(j.s2).normalize().cross(Y):Z
  part(disc,c,1,1,1,5,ax)
  part(plateHub,c,1,1,1,finish+2,ax)
 }else if(is(/^(dumbbell|adjustable-bench|plyo-box)$/)){
  if(match(/goblet|russian|db-pullover|db-overhead|hip-thrust|side-bend/)){
   const c=match(/hip-thrust/)?at(j.hip,0,13):x==='side-bend'?j.ha:hands
   roll(c,24,1.8);for(const i of pair)tube(at(c,i*7),at(c,i*12),8,5)
  }
  if(match(/db-shoulder|incline-db|concentration|wrist-curl|arnold/)){seat();if(!match(/wrist|concentration/))back(j)}
  if(x==='chest-supported-row')back(j,true)
  if(x==='db-row')bench(at(init.kn2,0,-7,-30),at(init.ha2,0,-6,14),24)
  if(match(/hip-thrust|bench-dip|bulgarian/)){
   const b=match(/hip-thrust/)?at(init.sh,0,-14):x==='bench-dip'?at(H,0,-6):at(init.an2,0,-7)
   box(b,77,8,27,5);for(const i of pair)leg(at(b,i*30),14)
  }
  if(jump){
   const wood=finish
   part(timber,V(0,8,77),74,32,56,wood)
   part(timber,V(0,24,77),74,1,56,wood)
   for(const i of pair){
    box(V(i*37,13,77),1,4,15,5)
    for(let k=-7;k<=7;k++)box(V(k*4,24.6,77+i*26),.42,.25,k%3?2:4,5)
   }
  }
  if(x==='step-up'){const a=at(init.an,0,-6,9),h=Math.max(8,a.y-floor);box(at(a,0,-h/2),62,h,42,m==='plyo-box'?finish:3);box(a,63,2,43,m==='plyo-box'?finish:4)}
 }else if(m==='trx'){
  const a=at(hip,0,131,match(/chest|triceps|pike|hamstring/)?-82:82)
  roll(a,48,4)
  for(const side of pair){
   const pin=at(a,side*42)
   leg(pin);beam(pin,at(a,side*20),6,6);box(bottom(pin),13,5,55,5)
   beam(at(bottom(pin),0,0,19),at(bottom(pin),0,36),5,5)
   roll(at(a,side*7),4,5,4)
  }
  each((i,h,e,ank)=>{const c=match(/pike|hamstring/)?ank:h;beam(at(a,i*7),mid(at(a,i*7),c,.86),2.3,1.5,finish+4);roll(c,14,2,5)})
 }else if(m==='resistance-band'){
  if(!match(/pull-apart|lateral-walk/))each((i,h,e,a,k)=>{
   const origin=match(/curl|squat/)?a:x==='glute-bridge'?j.kn2:at(hip,x==='pallof-press'?-90:0,x==='band-pushdown'?105:40,x==='band-chest-press'?-94:90)
   if(i===1&&!match(/curl|squat|glute-bridge/)){
    leg(origin,34);roll(origin,10,4,5);box(bottom(origin),21,6,49,5)
   }
   if(x==='band-chest-press'){
    const anchor=at(origin,i*31),clip=at(h,0,0,-11)
    beam(origin,anchor,4);tube(anchor,clip,1.12,finish+5)
    for(const end of [anchor,clip]){
     roll(end,4,2.6,8);roll(end,4.5,1.45,5)
    }
    for(const side of pair)tube(clip,at(h,side*6),1,9)
   }else tube(origin,x==='glute-bridge'?j.kn:h,x==='glute-bridge'?3:1.2,4)
  })
 }else if(m==='medicine-ball'){part(shell,ballCenter,13,13,13,5)}
 else if(m==='battle-ropes'){
  each((i,h)=>{
   let a=h
   for(let l=1;l<=24;l++){
    const r=l/24,b=mid(h,at(bottom(hip),i*8,0,133),r)
    b.y=floor+2+(h.y-floor-2)*(1-r)**3+12*(1-Math.cos(6*Math.PI*r-t*2*Math.PI*i))*Math.sin(Math.PI*r)
    tube(a,b,2.1,5);a=b
   }
  })
 }else if(m==='sled'){
  const a=bottom(hands);box(a,65,6,58,5)
  for(const z of [-1,1]){
   const hub=at(a,0,0,z*26)
   tube(hub,at(hub,0,48),2.4,finish+2)
   for(let n=0;n<3;n++)tube(at(hub,0,3+n*4),at(hub,0,6.8+n*4),17,5)
  }
  for(const i of pair){
   const skid=at(a,i*28)
   beam(at(skid,0,0,-39),at(skid,0,0,39),8,5,9)
   for(const z of [-1,1])beam(at(skid,0,0,z*39),at(skid,0,6,z*48),8,4,9)
  }
  each((i,h)=>{tube(bottom(h),at(h,0,18),2.5);grip(h)})

 }else if(m==='stability-ball'){
  const c=x==='ball-crunch'?at(hip,0,-40):at(feet,0,-37)
  part(shell,c,31,31,31,4)
 }else if(m==='bosu'){part(shell,at(C,0,-27),34,22,34,4);tube(at(C,0,-31),at(C,0,-27),34,5)}
 else if(m==='mat'||m==='foam-roller'){
  const length=Math.max(180,size.z+29)
  if(m==='mat')box(V(center.x,floor,center.z),63,2,length,finish+3)
  if(m==='mat')for(const i of pair)box(V(center.x+i*30,floor+1,center.z),.65,.15,length-3,9)
 }

else if(m==='treadmill-machine'){
  box(at(bottom(hip),0,-3),66,9,151);box(at(bottom(hip),0,2),52,2,147,5)
  for(const z of [-68,68]){roll(at(bottom(hip),0,-5,z),64,4,3);roll(at(bottom(hip),0,-5,z),68,2,4)}
  box(at(bottom(hip),0,4,63),60,9,24,3)
  for(const i of pair){
   box(at(bottom(hip),i*30,2),6,3,148,3)
   box(at(bottom(hip),i*29,-6),8,3,135,5)
   const a=at(hip,i*33,24,59)
   beam(a,at(bottom(a),0,0,10),6,8);beam(a,at(a,0,0,-48))
   sleeve(at(a,0,0,-19),at(a,0,0,-49),2.9)
   beam(at(a,0,-18),at(a,0,0,-17),4,4,9)
   for(const z of [-65,65])shoe(at(bottom(hip),i*29,-5,z))}
  box(at(hip,0,30,59),74,18,11,5)
  beam(at(hip,0,30,59),at(hip,0,50,66),10,7)
  for(const i of pair)beam(at(hip,i*33,24,59),at(hip,i*33,10,68),7,6,9)
  box(at(hip,0,54,65),44,29,6,9);box(at(hip,0,55,62),38,23,1,5)
  for(let r=0;r<5;r++)box(at(hip,-12+r*6,50+r,61),4,3+r*2,1,4)
  for(const side of pair){
   tube(at(hip,side*29,38,58),at(hip,side*29,40,58),5,10)
   bow(at(hip,side*33,24,59),at(hip,side*35,25,46),at(hip,side*26,21,47),2.5)
  }
  roll(at(hip,0,21,47),65,2,5)
  for(const side of pair)box(at(hip,side*24,29,53),10,5,1,3)
  box(at(hip,0,22,51),5,3,2,1)
 }else if(m==='stair-machine'){
  // Treads descend two pitches per stride. Both feet use the same phase in joints().
  const screen=at(hip,0,56,82)
  box(screen,42,28,8,9);box(at(screen,0,2,-4),34,19,2,5);box(at(screen,0,2,-5),27,12,1,4)
  for(const i of pair){
   const tail=at(bottom(hip),i*33,0,-58),front=at(tail,0,0,145)
   beam(tail,front,9);shoe(tail);shoe(front)
   const high=at(hip,i*33,-35,86)
   beam(tail,high,9,17,9);beam(at(tail,0,0,30),high,6,31,3);beam(front,high,9);beam(high,at(screen,i*14,-10),6)
   beam(mid(tail,high,.5),mid(tail,front,.5),7)
   const grip=at(hip,i*32,21,48),low=at(grip,0,-22,-80)
   tube(low,at(grip,0,0,-12),2.6,9);tube(at(grip,0,0,-12),at(grip,0,0,23),2.7,10)
   tube(at(grip,0,0,23),high,3);tube(low,mid(tail,high,.18),3)
   beam(front,at(front,-i*33),7)
  }
  for(let n=0;n<5;n++){
   const u=(n+6.4-2*t)%5-1.4
   const tread=at(hip,0,-90+17*u,-4+28*u)
   box(tread,57,4,28,5);box(at(tread,0,-9,-12),57,15,4,9)
   box(at(tread,0,2,-11),56,1,2,4)
   for(let r=-2;r<=2;r++)box(at(tread,0,2,4*r),54,.6,1,10)
  }
 }else if(is(/^(elliptical|stepper)-machine/)){
  const a=at(hip,0,33,81);leg(a,70);base(hip,-50,85);box(a,39,20,7,5)
  box(at(a,0,1,-4),28,12,2,5);box(at(a,0,2,-5),19,7,1,4)
  for(const i of pair){
   const heel=at(bottom(hip),i*24,0,-50),front=at(heel,0,0,135)
   shoe(heel);shoe(front);beam(front,at(a,0,-38),5,6,9)
  }
  const rotor=at(bottom(hip),0,24,m==='elliptical-machine'?57:42)
  if(m==='elliptical-machine'){
   roll(rotor,29,23,9);box(at(rotor,0,-4,14),29,36,40,9)
   for(const side of pair){
    roll(at(rotor,side*15),2,18,3);roll(at(rotor,side*16),1,15,9);roll(at(rotor,side*17),1,6,4)
    tube(at(rotor,side*13,-17),at(rotor,side*13,-17,-102),2,8)
   }
  }else{
   box(at(rotor,0,8),29,60,40,9)
   for(const side of pair)for(let k=0;k<6;k++)box(at(rotor,side*15,k*3),1,1,21,5)
  }
  each((i,h,e,ank)=>{
   const rail=at(bottom(hip),i*24)
   beam(at(rail,0,0,rotor.z-rail.z),at(rotor,i*14),6,6,9)
   beam(at(rail,0,0,-50),at(rail,0,0,85),6,6)
   const crank=at(rotor,i*18,14*Math.sin(t*2*Math.PI)*i,14*Math.cos(t*2*Math.PI)*i)
   beam(at(rotor,i*18),crank,4,4)
   const b=at(ank,0,-7,8)
   beam(crank,at(b,0,-4,-10),4,5);if(m==='elliptical-machine')beam(at(b,0,-4,-10),at(rail,0,7,-41),4,5,9);roll(crank,6,3,4)
   box(at(b,0,2),16,2,36,3)
   if(m!=='elliptical-machine'){
    const post=at(a,i*28,0,-20)
    beam(post,at(a,i*15),4,4);beam(post,at(post,0,-33,-76),4,4,5)
    beam(at(post,0,-33,-76),bottom(at(post,0,0,-96)),5,5)
   }
   box(b,18,4,39,5)
   if(m==='elliptical-machine'){
    const axle=at(a,i*16,-67)
    beam(at(a,0,-67),axle,6);bearing(axle,i)
    beam(b,at(a,i*16,-67));tube(at(a,i*16,-67),at(h,0,15),2);grip(h)}
   else beam(b,at(a,i*12,-72))
  })
 }else if(m==='rower-machine'){
  const a=at(C,0,-7,33),tail=at(end.hip,0,-20,-29)
  const matrixRow=lesson.brand==='Matrix'
  if(matrixRow){
   const brace=at(a,0,-5,-47)
   beam(a,brace,12,11,5);beam(brace,tail,10,9,5)
   beam(a,tail,8,5,finish+2)
   const foot=bottom(at(tail,0,0,-14))
   beam(at(tail,0,0,12),foot,7,6,5);roll(foot,44,3,5)
   for(const i of pair){
    const toe=bottom(at(a,i*15,0,25)),peak=at(a,i*15,43,14)
    beam(toe,peak,5,6,5);bow(peak,at(peak,0,12,-22),at(brace,i*10),3,5)
    beam(toe,at(a,i*10),6,6,5);shoe(toe)
   }
  }else{beam(a,tail,9,7);leg(a);leg(tail)}
  for(const i of pair){
   beam(at(a,i*4,3),at(tail,i*4,3),1.5,1.5)
   for(const z of [-7,7])roll(at(j.hip,i*6,-15,z),4,3,5)
   const c=at(a,i*11,17)
   roll(c,2,18,3);roll(at(c,i),2,14,5);roll(at(c,i*2),2,5,4)
  }
  for(const i of pair){
   const rest=at(C,i*12,-7,8)
   beam(a,rest,6);beam(rest,at(rest,0,21,14),15,5,9)
   roll(at(rest,0,11,5),16,2,10)
   bow(at(rest,-7,10,5),at(rest,0,16,-8),at(rest,7,10,5),1.7,10)
   if(lesson.brand==='Concept2')for(let k=0;k<12;k++){
    const theta=k*Math.PI/6,c=at(a,i*11,17)
    tube(at(c,i*2),at(c,i*2,15*Math.sin(theta),15*Math.cos(theta)),.52,3)
   }
   if(!matrixRow)shoe(at(bottom(tail),i*16))
  }
  const screen=at(a,0,matrixRow?68:60,matrixRow?-22:-12)
  beam(at(a,0,24),at(a,0,42,-2),5);roll(at(a,0,42,-2),8,3,4)
  for(const i of pair){
   const rim=at(a,i*14,17)
   if(matrixRow){roll(rim,4,18,5);beam(rim,at(a,i*14,5,-30),9,17,5);continue}
   for(let k=0;k<12;k++){
    const theta=k*Math.PI/6
    beam(at(rim,0,6*Math.sin(theta),6*Math.cos(theta)),at(rim,0,16*Math.sin(theta),16*Math.cos(theta)),1,1,9)
   }
   roll(at(bottom(a),i*15),5,4,9)
  }
  beam(at(a,0,32),screen,4,4);box(screen,18,13,4,3);box(at(screen,0,0,-2),14,9,1,4)
  box(at(j.hip,0,-12),30,7,24,5);roll(at(a,0,17),20,20,5);roll(at(a,0,17),22,6,4);tube(at(a,0,34),hands,1,4);tube(j.ha,j.ha2,2)
  each((i,h,e,ank)=>beam(at(ank,0,-8,6),at(ank,0,14,20),14,4,5))
 }else if(m==='ski-machine'){
  for(const i of pair){
   const low=at(bottom(C),i*28,0,78)
   rail(low,at(low,0,0,-88));beam(low,at(C,0,137,82),5,6,9)
  }
  base(C,-12,87);const a=at(C,0,208,82);leg(a,63);roll(at(a,0,-169),20,24,5)
  box(at(bottom(C),0,1,35),66,3,100,5)
  box(at(a,0,-76,-7),21,15,6,3);box(at(a,0,-76,-10),16,11,1,4)
  for(const side of pair){const r=at(a,side*12,-169);roll(r,3,18,3);roll(at(r,side*2),2,13,5)}
  each((i,h)=>{const b=at(a,i*25,0,-40);const elbow=at(a,i*25,0,-10)
   beam(a,elbow,5);beam(elbow,b,5);beam(at(a,0,-32),elbow,4)
   tube(at(a,0,-169),elbow,.7,5);tube(elbow,b,.7,5);roll(b,6,5,3);pulley(b,h)})
 }else if(match(/bike/)){
  const rec=x==='recumbent-bike',fan=x==='air-bike',spin=x==='spin-bike'
  const seat=V(0,-12,0),axle=mid(j.an,j.an2),stand=V(0,floor+2,0),wheel=V(0,floor+(fan?36:spin?26:22),rec?91:fan?82:spin?68:60)
  const nose=at(stand,0,0,rec?106:fan?100:78),rear=at(stand,0,0,-26)
  beam(rear,nose,8,7);beam(rear,seat,6,6);beam(nose,wheel,7,6)
  for(const a of [rear,nose]){
   roll(a,53,3,3)
   for(const i of pair)roll(at(a,i*25),7,3.6,5)
  }
  roll(axle,15,10,5);roll(axle,19,5,3)
  each((i,h,e,a)=>{
   const hub=at(wheel,i*4)
   beam(at(seat,i*4,-4),at(axle,i*4),5,5,9)
   beam(at(axle,i*4),hub,5,6,9)
   tube(at(axle,i*4),at(axle,i*10),2,8)
   const k=at(axle,i*10)
   beam(k,a,3,3);roll(a,13,1.5,3);deck(at(a,0,0,6),13,18)
   const rim=at(wheel,i*5)
   if(fan){
    for(let k=0;k<28;k++){
     const point=n=>at(rim,0,33*Math.cos(n*Math.PI/14),33*Math.sin(n*Math.PI/14))
     tube(point(k),point(k+1),1.4,10)
     tube(rim,point(k),.46,3)
     if(k%4===0)roll(point(k),11,.7,10)
    }
   }else if(spin){
    roll(rim,3,24,8);roll(at(rim,i*2),1,22,9);roll(at(rim,i*3),2,18,3)
    beam(at(stand,i*6,0,71),at(wheel,i*6,34,7),4)
    tube(at(seat,0,-9,11),at(wheel,0,28,-7),3,9)
   }else{
    roll(rim,7,20,9);roll(at(rim,i*4),2,14,3)
    beam(at(rim,i*2),at(axle,i*2),11,21,9)
   }
   roll(at(rim,i*5),2,5,4)
   if(fan)for(let k=0;k<10;k++){
    const theta=2*Math.PI*(t+k/10),hub=at(rim,i*3)
    beam(hub,at(hub,0,30*Math.cos(theta),30*Math.sin(theta)),2,4,5)
   }
   if(spin)tube(at(axle,i*5,5),at(rim,0,5),1,5)
  })
  const mast=at(wheel,0,rec?72:fan?67:spin?69:112,-7)
  beam(wheel,mast,5,6)
  if(!spin){box(mast,fan?19:31,fan?12:21,6,9);box(at(mast,0,1,-3),fan?14:25,fan?8:14,1,4)}
  if(rec){
   beam(at(seat,0,-15,-24),at(axle,0,-12),10,8,9)
   box(at(seat,0,-13),32,13,26,3)
  }
  if(spin){roll(mast,39,2,5);roll(mid(seat,at(wheel,0,28,-7)),12,3,finish+4)}
  if(!rec&&!fan)beam(mast,hands,3,3)
  roll(wheel,10,fan?7:17,9)
  tube(rear,seat,3,8)
  if(rec)beam(at(seat,0,-8),rear,8,6)
  box(seat,rec?37:21,6,rec?37:28,5)
  roll(at(seat,0,-5),16,2.8,9)
  beam(at(seat,0,-5),rear,5,5)
  if(!rec)beam(at(seat,0,-16),at(mast,0,-15),5,6)
  each((i,h,e,a)=>{
   if(fan){
    const pivot=at(wheel,i*18,18)
    beam(at(wheel,i*6),pivot,4)
    beam(at(axle,i*10),pivot,3)
    beam(pivot,h,3);bearing(pivot,i)
   }else beam(rec?at(seat,i*14):hands,h,3)
   grip(h)
   if(spin||!rec&&!fan){
    const tip=at(h,0,12,8)
    bow(h,at(h,0,13),tip,2,10);tube(tip,at(tip,-i*9,0,6),2,10)
   }
   const pedal=at(a,0,0,7)
   bow(at(pedal,-7,-4),at(pedal,0,15),at(pedal,7,-4),1.6,10)
  })
  if(x==='recumbent-bike')back(j)
 }else throw Error('Unmapped equipment '+m)
 // Contact details for loose implements and stations.
 if(is(/^(dumbbell|adjustable-bench)$/)){
  if(match(/goblet|russian|db-pullover|db-overhead|hip-thrust|side-bend/)){
   const c=match(/hip-thrust/)?at(j.hip,0,13):x==='side-bend'?j.ha:hands
   for(const i of pair){roll(at(c,i*12),1,6,3);roll(at(c,i*13),1,3,4)}
  }else if(x!=='bench-dip')each((i,h)=>{
   if(x==='db-row'&&i<0)return
   const axis=match(/lateral|shrug|carry|hammer|lunge|rdl/)?Z:X
   const center=wristCurl?sum(h,curlOffset(q)):h
   const d=n=>center.clone().addScaledVector(axis,n)
   tube(d(-10),d(10),1.45,3)
   for(const s of pair){
    if(match(/db-bench-press|db-incline-press|db-fly/)){
     tube(d(s*5.3),d(s*10),9.2,5)
     tube(d(s*6),d(s*6.7),9.45,8)
     tube(d(s*9.1),d(s*9.7),9.45,8)
    }else part(hex,d(s*7.8),7.7,4.8,7.7,10,axis)
    tube(d(s*4.6),d(s*5.4),2.35,8)
    tube(d(s*9.7),d(s*10.2),6.5,5);tube(d(s*10.2),d(s*10.8),5.8,3);tube(d(s*10.8),d(s*11),3,4)
   }
  })
 }
 if(match(/^(bench-press|close-grip-bench|incline-bench-press|decline-bench-press|smith-bench|smith-incline-press|db-bench-press|db-incline-press|db-fly|db-pullover|skullcrusher)$/)){
  const pad=t=>mid(init.hip,init.sh,t).addScaledVector(init.forward,-20)
  const surface=t=>mid(init.hip,init.sh,t).addScaledVector(init.forward,-15)
  const incline=match(/incline/),adjustable=incline||m==='adjustable-bench'
  const cloth=m==='incline-bench-station'?finish:5
  if(adjustable){
   const hinge=surface(.04),nose=at(hinge,0,2,32)
   beam(hinge,nose,30,8,cloth)
   beam(at(nose,0,-5),pad(.12),6,5)
   beam(surface(.09),surface(1.55),29,8,cloth)
   roll(pad(.04),29,2.5,8)
  }else beam(surface(-.42),surface(1.55),29,8,cloth)
  for(const t of [-.09,1.22]){
   const foot=bottom(pad(t))
   beam(foot,pad(t),6,6);roll(foot,42,3)
   for(const i of pair)roll(at(foot,20*i),5,3.6,5)
  }
  if(adjustable){
   const rear=bottom(pad(1.22))
   for(const i of pair){
    const wheel=at(rear,i*19,1)
    roll(wheel,4,5,5);roll(at(wheel,i*2),1,2,8)
    const point=at(rear,i*5)
    beam(point,at(pad(.75),i*5),4,4)
   }
  }
  beam(pad(-.2),pad(1.53),7,5)
  const a=bottom(pad(-.09)),b=bottom(pad(1.22))
  if(adjustable){
  for(const i of pair){
   const axis=at(pad(.2),i*5)
   clevis(axis,i)
   const support=at(pad(.69),i*4)
   beam(at(mid(a,b,.36),i*2),support,3.6,4,9)
   cap(at(support,i*2),i)
   for(const t of [.25,.45,.65,.85])box(at(mid(a,b,t),i*3,3),2.5,3,2,9)
  }
  roll(pad(.2),15,3,4);beam(a,pad(.72),5,4)
  if(m==='adjustable-bench'){
   roll(at(pad(.2),9),6,2.4,finish+4)
   for(let k=0;k<7;k++)box(at(mid(a,b,.25+.09*k),0,5),10,5,3,finish+1)
  }
  }
  beam(a,b,6,5)
 }
 if(m==='landmine'){const a=bottom(at(hip,0,0,145));bearing(a,1);roll(a,27,3,5)}
 if(m==='kettlebell'&&(getUp||x==='kb-halo'))bell(getUp?j.ha:hands)

 if(m==='battle-ropes'){
  const eye=at(bottom(hip),0,0,133)
  box(eye,28,4,15);roll(at(eye,0,2),22,3,5)
  each((i,h)=>roll(h,8,2.2,5))
 }
 if(m==='sled')for(const i of pair){
  const side=at(bottom(hands),i*29)
  beam(at(side,0,0,-33),at(side,0,0,36),6,5,5)
  beam(at(side,0,0,36),at(side,0,7,43),6,5,5)
  beam(side,bottom(i===1?j.ha:j.ha2),5,5)
 }
 if(m==='foam-roller'){
  const a=at(mid(j.hip,j.kn,.24+.54*q),-6,-17)
  for(const i of pair){roll(at(a,i*25),4,9.2,5);roll(at(a,i*27),1,6,finish+5)}
 }
 if(m==='mat'){
  const l=Math.max(180,size.z+29)
  for(const side of pair){box(V(center.x+side*30,floor+1,center.z),1,.35,l-3,5);box(V(center.x,floor+1,center.z+side*(l/2-5)),55,.4,.7,4)}
 }
 if(m==='bosu'){tube(at(C,0,-31),at(C,0,-34),35,3);tube(at(C,0,-34),at(C,0,-35),33,5)}
 if(is(/^(medicine-ball|stability-ball)$/)){
  const c=m==='medicine-ball'?ballCenter:x==='ball-crunch'?at(hip,0,-40):at(feet,0,-37)
  const radius=m==='medicine-ball'?13:31
  if(m==='medicine-ball'){
   for(const i of pair)roll(at(c,i*12.7),.6,3.15,9)
   for(const v of [Y,X])tube(c.clone().addScaledVector(v,-.29),c.clone().addScaledVector(v,.29),13.08,10)
  }else{
   for(const k of [-.81,-.68,-.38,-.25,-.12,.12,.25,.38,.68,.81]){
    const line=at(c,0,k*radius)
    tube(line,at(line,0,.32),radius*Math.sqrt(1-k*k)+.16,9)
   }
  }
  for(const k of [-.52,0,.52]){
   const a=at(c,0,k*radius)
   tube(at(a,0,-.42),at(a,0,.42),radius*Math.sqrt(1-k*k)+.15,m==='medicine-ball'?4:9)
  }
 }
 if(m==='plyo-box'&&!jump){
  const top=jump?V(0,25,77):at(init.an,0,-5,9)
  for(const i of pair){box(at(top,i*27),2,1,39,5);box(at(top,i*31,-9),2,4,13,5)}
 }
 if(m==='resistance-band'&&match(/pull-apart|lateral-walk/)){
  const a=x==='band-pull-apart'?j.ha:j.an,b=x==='band-pull-apart'?j.ha2:j.an2
  if(x==='band-pull-apart'){
   const u=mid(a,b,.16),v=mid(a,b,.84)
   for(const side of pair){tube(at(a,0,0,side*6),u,1,5);tube(at(b,0,0,side*6),v,1,5)}
   tube(u,v,1.25,4)
  }else
  for(const side of pair)beam(at(a,0,0,3*side),at(b,0,0,3*side),1.1,3,4)
  for(const c of [a,b]){
   if(x==='band-pull-apart')sleeve(at(c,0,0,-5),at(c,0,0,5),1.8)
   else box(c,3,5,8,9)
  }
 }
 if(m==='trx')each((i,h,e,ank)=>{
  const anchor=at(hip,i*7,131,match(/chest|triceps|pike|hamstring/)?-82:82)
  const dest=match(/pike|hamstring/)?ank:h
  for(const side of pair)beam(mid(anchor,dest,.86),at(dest,side*7),1.7,1,10)
  box(mid(anchor,dest,.72),4,5,3,9)
  beam(mid(anchor,dest,.45),mid(anchor,dest,.7),2.5,1.6,5)
  if(!match(/pike|hamstring/))for(const side of pair)tube(at(dest,side*6),at(dest,0,-11),1.2,5)
 })
 if(m==='foam-roller'){
  const a=at(mid(j.hip,j.kn,.24+.54*q),-6,-17)
  roll(a,50,9,10);for(const side of pair){roll(at(a,side*25),1,8,4);roll(at(a,side*25.6),1,6.3,10)}
  for(let k=-5;k<=5;k++)for(let r=0;r<8;r++)box(at(a,4*k,8.9*Math.cos(r*Math.PI/4),8.9*Math.sin(r*Math.PI/4)),2.9,1.8,1.8,9)
 }
 if(m==='mat')for(const z of [-1,1])for(let k=0;k<4;k++)
  box(V(center.x,floor+1,center.z+z*(Math.max(180,size.z+29)/2-9-k*2)),54,.24,.55,9)
 if(m==='plyo-box'&&!jump)for(const i of pair){
  const a=jump?V(0,25,77):at(init.an,0,-5,9)
  box(at(a,i*31,-9),1,2.4,11,10)
 }
 if(m==='bosu')for(const k of [1,2,3]){
  const y=5*k
  tube(at(C,0,-27+y),at(C,0,-26.6+y),34*Math.sqrt(1-y*y/484)+.35,9)
 }
 if(m==='battle-ropes')each((i,h)=>sleeve(h,mid(h,at(bottom(hip),i*8,0,133),.045),2))
 if(m==='resistance-band'&&!match(/lateral-walk|pull-apart|glute-bridge/))each((i,h)=>roll(h,12,1.8,10))
 for(let index=n;index<parts.length;index++)parts[index].visible=false
 return n
 }
 return {draw,parts,profile}
}

