// Shared parts are local to one player. Dimensions are illustrative, in cm.
function makeGear(machine){
 const m=machine,is=r=>r.test(m),hoist=lesson.brand==='HOIST',pair=[-1,1]
 const init=joints(0),end=joints(.5),parts=[],cube=Studio.rounded(),rod=new T.CylinderGeometry(1,1,1,20)
 const X=V(1,0,0),floor=ground.position.y+1,at=(v,a=0,b=0,c=0)=>sum(v,V(a,b,c)),bottom=p=>p.clone().setY(floor+2)
 const hip=init.hip,H=mid(init.ha,init.ha2),C=mid(init.an,init.an2)
 const loaded=lesson.load==='plate'||is(/plate|pendulum|leg-press-machine|hack-squat-machine/)
 const profile=lesson.machine+' · '+(lesson.brand||'通用')
 let n=0
 function part(g,c,w,h,d,color,ax=Y){
  if(!parts[n]){parts[n]=new T.Mesh(g,materials[color]);parts[n].name=profile;scene.add(parts[n])}
  const a=parts[n++];a.geometry=g;a.material=materials[color];a.position.copy(c)
  a.scale.set(w,h,d);a.quaternion.setFromUnitVectors(Y,ax.clone().normalize())
  return a
 }
 function box(c,w,h,d,col=3){return part(cube,c,w,h,d,col)}
 function beam(a,b,w=4,d=w,col=3){return part(cube,mid(a,b),w,Math.max(.1,a.distanceTo(b)),d,col,b.clone().sub(a))}
 function tube(a,b,r=2,col=3){return part(rod,mid(a,b),r,Math.max(.1,a.distanceTo(b)),r,col,b.clone().sub(a))}
 function roll(p,w=45,r=6,col=5){tube(at(p,-w/2),at(p,w/2),r,col)}
 function leg(p,w=36){beam(bottom(p),p,5);box(bottom(p),w,4,7,5)}
 function seat(p=hip,w=36,d=37){
  const a=at(p,0,-14,5);box(a,w,7,d,5)
  if(rocking||m==='leg-press-seated'){beam(bottom(hip),a,7);roll(bottom(hip),13,4,4)}
  else leg(at(a,0,-2),w+14)
  roll(at(a,0,-6,0),9,2,4)
 }
 function back(j,front=false,short=false){
  const a=mid(j.hip,j.sh,front?.44:0),b=mid(j.hip,j.sh,short?.92:1.13),o=j.forward.clone().multiplyScalar(front?16:-16)
  a.add(o);b.add(o);beam(a,b,front?22:30,8,5);leg(a)
 }
 function deck(p,w=60,d=55){box(at(p,0,-7),w,5,d,3);box(at(p,0,-4),w,1,d,5)}
 function stack(p,q){
  const a=bottom(p);box(a,31,5,21,5)
  for(const i of pair)tube(at(a,i*11),at(a,i*11,96),1.5)
  box(at(a,0,96),30,5,16)
  for(let k=0;k<12;k++)box(at(a,0,5+k*3.5+(k>=8?20*q:0)),26,3,13,k===8?4:5)
  tube(at(a,0,44+20*q),at(a,0,96),.65)
 }
 function plates(c,i,r=14){
  tube(c,at(c,i*19),2)
  for(let k=0;k<2;k++)tube(at(c,i*(3+5*k)),at(c,i*(7+5*k)),r,5)
  tube(at(c,i*12),at(c,i*14),4,4)
 }
 function pivot(a,b,i,weight=loaded){
  beam(a,b,4.8,4.8);roll(a,8,4,5);roll(a,9,2,4)
  if(weight)plates(mid(a,b,.64),i)
 }
 function base(p,z0,z1,w=55){
  const a=bottom(p);beam(at(a,0,0,z0),at(a,0,0,z1),6)
  for(const z of [z0,z1])box(at(a,0,0,z),w,5,7,5)
 }
 function grip(h){tube(at(h,0,-7),at(h,0,7),1.8,5);tube(at(h,0,6),at(h,0,8),1.9,4)}
 function bell(h){
  const b=at(h,0,-14);tube(at(b,-7),at(b,7),8,5)
  for(const i of pair)tube(at(b,6*i),at(h,i*5),1.5)
  roll(h,12,1.6,4)
 }
 function bench(a,b,w=28){beam(a,b,w,7,5);for(const r of [.13,.86])leg(mid(a,b,r),w+9)}
 function pulley(a,h){roll(a,6,5,5);roll(a,7,2,4);tube(a,h,1,4);grip(h)}
 function draw(j,t,q,weightBar){
 n=0
 const hands=mid(j.ha,j.ha2),feet=mid(j.an,j.an2),knees=mid(j.kn,j.kn2)
 const each=fn=>{for(const i of pair){const k=i===1?'':'2';fn(i,j['ha'+k],j['el'+k],j['an'+k],j['kn'+k],k)}}
 const upright=is(/^(chest-press|bench-plate|horizontal-bench|incline-press|super-incline|decline-press|wide-chest|chest-back|super-fly|pec-fly|shoulder-press|lateral-raise|row-|low-row|dy-row|mid-row|high-row|lat-pulldown-fixed|front-pulldown|wide-pulldown|pullover|biceps|triceps|seated-dip|dip-plate|low-back|ab-machine|ab-oblique|neck-plate)/)
 const rowing=is(/row/),down=match(/pulldown/),fly=is(/fly/),lateral=is(/lateral-raise/),arms=is(/biceps|triceps/),dips=is(/dip/),core=is(/low-back|ab-machine|ab-oblique|neck-plate/)
 if(upright){
  const front=rowing||down||m==='lateral-raise-facing'||m==='biceps-machine'||m==='biceps-plate'
  const z=front?76:-41
  base(hip,-40,front?78:38)
  if(m!=='horizontal-bench-plate')seat(j.hip)
  if(rowing&&m!=='mid-row-rocking')back(j,true,true)
  if(!front&&!core)back(j,false,false)
  if(m==='super-fly-plate'){
   beam(mid(j.sh,j.hd,.25).addScaledVector(j.forward,-15),at(j.hd,0,-11,-9),25,9,5)
   deck(at(feet,0,0,7),48,29)
   leg(at(feet,0,-7,7),43)
  }
  if(m==='lateral-raise-facing'){
   deck(at(feet,0,0,7),49,26);leg(at(feet,0,-7,7))
  }
  if(m==='chest-press'&&hoist){
   const a=at(feet,0,7,17);roll(a,42,2.5,4)
   for(const i of pair)beam(at(a,i*19),at(hip,i*23,-22,11),3)
  }
  if(rocking&&!down&&!rowing)each((i,h,e,a)=>{deck(at(a,0,0,6),17,26);beam(at(a,0,-7,6),at(j.hip,0,-18),3)})
  if(down)roll(at(knees,0,12,-12),48)
  if(m==='mid-row-rocking')each((i,h,e,a)=>deck(at(a,0,0,7),18,26))
  if(arms&&!is(/overhead|biceps-back/))beam(at(j.sh,0,-16,12),at(mid(j.el,j.el2),0,-9,3),49,8,5)
  if(!loaded)stack(at(hip,-43,0,z),q)
  if(core){
   const a=at(j.sh,0,2,m==='low-back-extension-machine'?-15:-12)
   const b=m==='neck-plate'?at(j.hd,0,0,-15):a
   roll(b,36,7);const p=at(hip,-26,0,-18);leg(p);pivot(p,at(b,-22),-1)
   if(m!=='low-back-extension-machine'&&m!=='neck-plate')each((i,h)=>{beam(at(b,i*17),h);grip(h)})
   roll(at(knees,0,12,-11),46,5)
  }else each((i,h,e)=>{
   const high=fly||down||m==='dy-row-plate'||m==='row-machine'||m==='pullover-machine'||m==='triceps-overhead'
   const low=hoist||is(/converging|diverging|low-row|dip|biceps-back/)
   const Y0=high?(down?141:111):low?floor-hip.y+7:lateral?59:arms?e.y-hip.y:rowing?58:26
   const a=at(hip,i*(lateral?30:42),Y0,z),b=at(a,0,0,fly?39:down?-52:lateral?-z:arms?e.z-a.z:0)
   leg(a,14);beam(a,b)
   const target=m==='pec-fly-machine'?mid(e,h):lateral?e:h
   const c=at(target,i*(fly?7:lateral?9:10))
   if(m==='lateral-raise-plate'){
    const rear=at(b,0,0,-30)
    tube(b,rear,3);pivot(b,c,i,false)
    const horn=at(rear,(c.x-b.x)*.6,(c.y-b.y)*.6)
    beam(rear,horn);plates(horn,i,12)
   }else pivot(b,c,i)
   if(m==='decline-press-machine'){
    const axis=h.clone().sub(e).normalize(),bar=V(i,0,0)
    bar.addScaledVector(axis,-bar.dot(axis)).normalize()
    const point=t=>h.clone().addScaledVector(bar,t)
    tube(c,point(8),1.8);tube(point(8),point(-7),1.65,5);tube(point(-7),point(-8),1.8,4)
    return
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
  if(lat||row){
   seat(hip,38,row?68:37);base(hip,-22,row?120:78)
   if(row)each((i,h,e,a)=>beam(at(a,0,-6,8),bottom(at(a,0,0,8))))
  }
  if(lat)roll(at(knees,0,12,-10))
  if(row)each((i,h,e,a)=>beam(at(a,0,-7,8),at(a,0,16,16),16,5,5))
  for(const i of dual?pair:[-1]){
   const foot=V(hip.x+(dual?i*91:across?-94:0),floor+2,hip.z+(across?4:behind?-88:row?120:lat?78:105))
   const top=foot.clone().setY(Math.max(y,hip.y+104)),p=foot.clone().setY(y)
   beam(foot,top,6);box(foot,50,5,25,5);stack(at(foot,dual?i*15:-15,0,12),q)
   if(lat){p.z=H.z;beam(top,p,6)}
   const h=dual?(i===1?j.ha:j.ha2):match(/hip-|kickback/)?j.an:match(/external|internal|lateral-raise/)?j.ha:hands
   pulley(p,h)
  }
  if(x==='close-grip-pulldown'||x==='seated-cable-row'){
   each((i,h)=>{tube(at(h,0,0,-8),at(h,0,0,8),2,5);tube(at(h,0,0,8),hands,1.5,4)})
  }else if(!dual&&!match(/hip-|kickback|external|internal|lateral-raise/)){
   tube(j.ha,j.ha2,1.6)
   if(lat||row)each((i,h)=>roll(h,13,1.9,5))
  }
 }else if(is(/^(leg-press|squat-press|calf-extension)/)){
  seat(j.hip);back(j)
  const seated=m==='leg-press-seated'||m==='calf-extension'
  base(hip,-48,115,70)
  const tilt=seated?.06:Math.PI/4,d=V(0,Math.sin(tilt),Math.cos(tilt)),u=V(0,Math.cos(tilt),-Math.sin(tilt))
  const c=mid(j.an,j.to,.44).addScaledVector(d,9).addScaledVector(u,match(/high-foot/)?-11:match(/low-foot/)?11:0).setX(hip.x)
  beam(c.clone().addScaledVector(u,-24),c.clone().addScaledVector(u,24),62,5,5)
  for(const i of pair){
   const p=at(c,i*36),a=at(hip,i*36,-10,24),b=a.clone().addScaledVector(d,105)
   if(m==='squat-press-plate'||(m==='leg-press-seated'&&!hoist)){
    const linkEnd=m==='squat-press-plate'?p:at(j.hip,i*25,-14)
    const linkBase=at(hip,i*35,floor-hip.y+3,m==='squat-press-plate'?52:27)
    for(const z of [-10,10]){
     const low=at(linkBase,0,0,z),high=at(linkEnd,0,0,z)
     beam(low,high,4);roll(low,8,4,4);roll(high,8,4,4)
    }
    beam(at(linkEnd,0,0,-12),at(linkEnd,0,0,12))
    beam(at(linkBase,0,0,-12),at(linkBase,0,0,12))
    if(seated)leg(p,15);else plates(p,i)
    continue
   }
   tube(a,b,2);leg(a,13);leg(b,13)
   const k=a.clone().addScaledVector(d,p.clone().sub(a).dot(d))
   beam(k,p);roll(p,13,4,4)
   if(!seated)plates(p,i)
  }
  if(seated)stack(at(hip,-51,0,-32),x==='leg-press-calf-raise'?q:1-q)
  each((i,h)=>{const p=at(j.hip,i*23,-14);beam(p,h,3);tube(at(h,0,0,-8),at(h,0,0,8),1.8,5)})
 }else if(is(/^(hack-|v-squat|pendulum|belt-squat|squat-high|squat-lunge|shrug-plate|standing-calf)/)){
  deck(at(C,0,0,2),74,match(/lunge/)?98:49)
  const rev=match(/reverse/),hand=match(/shrug|dead-lift|ground-base|squat-lunge/),belt=m==='belt-squat-plate'
  if(!hand&&!belt&&!is(/standing-calf/))back(j,rev)
  if(belt){roll(j.hip,36,6);tube(j.hip,at(C,0,-5),1,4)}
  each((i,h)=>{
   const c=hand?h:belt?at(j.hip,i*14):at(j.sh,i*16,9,0)
   const a=at(C,i*43,is(/pendulum|v-squat/)?116:hand?10:152,rev?54:-54)
   leg(a,18)
   if(!hand&&!belt)beam(at(c,0,0,-13),at(c,0,0,15),12,9,5)
   if(belt){leg(h,11);grip(h)}
   else {pivot(a,at(c,i*10),i,true);roll(c,22,2);grip(h)}
  })
 }else if(is(/^(leg-extension|seated-leg-curl|lying-leg-curl|kneeling-leg-curl|nordic|glute-ham|glute-kneeling|glute-kickback|seated-calf|tibia|adductor|abductor|torso-|hip-thrust)/)){
  const prone=is(/lying|kneeling-leg/),hipPair=is(/^(abductor|adductor)$/)
  base(hip,-55,62)
  if(!loaded)stack(at(hip,-47,0,-41),q)
  if(hipPair){
   seat(j.hip);back(j)
   each((i,h,e,a,k)=>{
    const c=at(k,i*(m==='abductor'?10:-10),0,-7)
    box(c,6,17,14,5);beam(at(hip,i*9,-19),at(c,0,-10));beam(at(c,0,-10),at(a,0,-8));deck(at(a,0,0,7),15,24)
   })
  }else if(is(/torso-/)){
   if(m==='torso-kneeling'){
    const pad=box(at(knees,0,-10),43,9,46,5);pad.rotation.y=q*.66
    leg(at(knees,0,-14));back(j,true,true)
   }else {seat();roll(at(feet,0,-4,8),52,3,4)}
   each((i,h,e)=>{const a=at(e,i*6);box(a,10,24,12,5);beam(a,at(j.hip,i*26));grip(h)})
  }else if(m==='hip-thrust'){
   for(const i of pair)roll(at(j.sh,i*12,-12),21,8);leg(at(j.sh,0,-14));deck(feet,64,38)
   const c=at(j.hip,0,13);roll(c,55,7);pivot(at(j.sh,-33),at(c,-30),-1,true)
  }else if(is(/nordic|glute-ham/)){
   const a=at(m==='nordic-plate'?knees:j.hip,0,-13)
   if(m==='nordic-plate'){
    for(const side of pair)box(at(a,side*11,3),19,8,27,5)
    const pad=mid(j.hip,j.sh,.73).addScaledVector(j.forward,18)
    roll(pad,42,8);pivot(at(a,26),at(pad,24),1,true)
   }else roll(a,46,13)
   leg(a)
   if(x==='reverse-hyper')bench(a,at(j.sh,0,-16))
   else{roll(at(feet,0,9),43,6);leg(at(feet,0,9))}
  }else if(is(/glute-/)){
   back(j,true,true)
   if(m==='glute-kneeling'){
    seat(j.kn2,19,30)
    each((i,h,e)=>{beam(at(e,0,-8),at(h,0,-8),12,6,5);grip(h);leg(at(e,0,-10),13)})
   }
   deck(j.an2,20,25);const c=at(j.an,0,0,-8);box(c,19,29,5,5)
   const a=at(j.hip,31,50,-35);leg(a);pivot(a,c,1)
  }else if(is(/seated-calf|tibia/)){
   seat();roll(at(knees,0,12,-6),46,7);deck(mid(j.to,j.to2),44,13)
   const c=m==='tibia-plate'?at(mid(j.to,j.to2),0,8):at(knees,0,12,-6)
   roll(c,49,5);pivot(at(hip,26,-22),at(c,25),1,true)
  }else{
   if(m==='kneeling-leg-curl-plate'){seat(j.kn2,18,29);back(j,true,true)}
   else if(prone){
    const ridge=at(j.hip,0,-13)
    beam(at(j.hip,0,-18,-33),ridge,31,7,5)
    beam(ridge,at(j.sh,0,-17,8),31,7,5)
    leg(at(j.hip,0,-17,-22));leg(at(j.sh,0,-16))
   }
   else{seat(j.hip);back(j)}
   if(hoist&&m==='leg-extension-machine'){
    const a=at(j.hip,0,-17,-6)
    beam(a,at(j.hip,0,-17,-32),6,5);roll(at(a,0,0,-13),10,2.2,4)
   }
   if(m==='seated-leg-curl-machine')roll(at(knees,0,13,-11))
   const v=j.an.clone().sub(j.kn).normalize(),offset=V(0,v.z,-v.y).multiplyScalar(match(/extension/)?10:-10)
   const c=mid(j.kn,j.an,.8).add(offset).setX(hip.x)
   roll(c,51,6)
   const a=at(j.kn,16);leg(a,16);pivot(a,at(c,25),1)
  }
 }else if(is(/^(assisted-machine|captains-chair|pull-up-bar|dip-bars)$/)){
  const high=match(/pull-up|chin-up|hanging/),assist=m==='assisted-machine'
  const z=init.sh.z-29
  for(const i of pair){
   const a=V(hip.x+i*40,high?H.y:init.el.y,z)
   leg(a,17);box(bottom(a),13,6,84,5)
   if(high)beam(a,at(a,0,0,H.z-z))
   else{
    const h=i===1?j.ha:j.ha2,e=i===1?j.el:j.el2
    if(match(/knee-raise/)){beam(a,at(e,0,-8));beam(at(e,0,-7),at(h,0,-7),13,6,5);grip(h)}
    else{beam(a,at(h,0,0,-15));tube(at(h,0,0,-16),at(h,0,0,14),2,5)}
   }
  }
  if(assist){
   if(high)for(const i of pair)tube(at(H,i*15,0,-10),at(H,i*15,0,10),2,5)
   stack(at(hip,-55,0,-26),high?1-q:q)
   const support=hoist?at(feet,0,-7,7):at(knees,0,-10)
   if(hoist)deck(at(feet,0,0,7),44,35)
   else box(support,40,8,31,5)
   for(const i of pair){
    const a=V(hip.x+i*30,support.y,z)
    beam(a,at(support,i*17),4);roll(a,10,3,4)
    tube(bottom(a),V(a.x,Math.max(init.kn.y,end.kn.y)+9,a.z),2)
    box(at(bottom(a),i*8,9,25),17,5,31,5)
   }
  }
  if(match(/knee-raise/))back(j)
 }else if(m==='roman-chair'){
  roll(at(hip,0,-13),51,12);leg(at(hip,0,-13));roll(at(feet,0,9),44,7)
  beam(at(feet,0,9),at(hip,0,-14),7);deck(feet,50,26)
 }else if(is(/t-bar/)){
  const c=at(hands,0,-8),a=at(C,0,0,-65);tube(a,c,3);tube(j.ha,j.ha2,2)
  roll(c,50,3);plates(c,1);deck(C,62,30)
  if(is(/iso/))back(j,true,true)
 }else if(m==='gripper-plate'){
  seat();each((i,h)=>{const a=at(h,0,0,7);roll(a,14,1.2);roll(at(a,0,0,5-4*q),14,1.2,4);leg(at(a,0,-2),12);plates(at(a,0,-25),i,8)})
 }else if(is(/^(smith-machine|power-rack|flat-bench-station|incline-bench-station)$/)){
  const smith=m==='smith-machine',station=is(/station/),bar=match(/hip-thrust/)?at(j.hip,0,14):hands
  const top=Math.max(init.hd.y+16,H.y+12,end.ha.y+12)
  const z=match(/hip-thrust/)?hip.z:H.z
  if(match(/hip-thrust|push-up/))weightBar(bar)
  if(match(/hip-thrust/))bench(at(j.sh,-27,-13),at(j.sh,27,-13))
  if(x==='smith-shoulder-press')seat()
  for(const i of pair){
   const a=V(hip.x+i*50,top,H.z-12)
   leg(a,12);box(bottom(a),11,5,95,5)
   for(let y=0;y<6;y++)box(at(a,0,-12*y,6),5,3,12,4)
   if(smith){
    const k=V(a.x,top,z);tube(k,bottom(k),1.6)
    box(V(a.x,bar.y,z),7,10,7,3)
   }else if(!station){
    const b=at(a,0,0,-77);leg(b,13);beam(a,b);beam(bottom(a),bottom(b))
   }
  }
  if(!station)roll(V(hip.x,top,H.z-12),105,3)
 }else if(is(/^(ez-bar|preacher-bench)$/)){
  if(m==='preacher-bench'||x==='preacher-curl'){
   seat();const a=at(mid(j.el,j.el2),0,-10)
   beam(at(j.sh,0,-15,14),a,51,7,5);leg(a)
  }
  for(const i of pair){
   const h=i===1?j.ha:j.ha2,b=at(hands,i*40)
   tube(hands,at(hands,i*12,4));tube(at(hands,i*12,4),h);tube(h,b);plates(b,i,10)
  }
 }else if(m==='trap-bar'){
  for(const i of pair){
   const c=at(hands,i*36)
   for(const z of [-1,1]){
    const a=at(hands,i*18,0,z*26);tube(c,a);tube(a,at(a,-i*18))
   }
   const h=i===1?j.ha:j.ha2;tube(at(h,0,0,-26),at(h,0,0,26),1.7,4);plates(c,i)
  }
 }else if(m==='landmine'){
  const a=bottom(at(hip,0,0,145));box(a,30,6,26,5);tube(a,hands,2.3)
  tube(mid(a,hands,.72),mid(a,hands,.8),16,5);tube(j.ha,j.ha2,1.6,4)
 }else if(m==='ab-wheel-roller'||x==='ab-wheel'){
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
  const c=x==='smith-calf-raise'?at(C,0,-6,12):hands
  const ax=x==='smith-calf-raise'?Y:Z;tube(c.clone().addScaledVector(ax,-2),c.clone().addScaledVector(ax,2),14,5)
  tube(c.clone().addScaledVector(ax,-3),c.clone().addScaledVector(ax,3),4,4)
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
  if(x==='step-up'){const a=at(init.an,0,-6,9),h=Math.max(8,a.y-floor);box(at(a,0,-h/2),62,h,42);box(a,63,2,43,4)}
 }else if(m==='trx'){
  const a=at(hip,0,131,match(/chest|triceps|pike|hamstring/)?-82:82)
  roll(a,48,4)
  each((i,h,e,ank)=>{const c=match(/pike|hamstring/)?ank:h;beam(at(a,i*7),c,2.3,1.5,4);roll(c,14,2,5)})
 }else if(m==='resistance-band'){
  if(!match(/pull-apart|lateral-walk/))each((i,h,e,a,k)=>{
   const origin=match(/curl|squat/)?a:x==='glute-bridge'?j.kn2:at(hip,x==='pallof-press'?-90:0,x==='band-pushdown'?105:40,x==='band-chest-press'?-94:90)
   tube(origin,x==='glute-bridge'?j.kn:h,x==='glute-bridge'?3:1.2,4)
  })
 }else if(m==='medicine-ball'){ball(hands,13,13,13,4)}
 else if(m==='battle-ropes'){
  each((i,h)=>{
   let a=h
   for(let l=1;l<=24;l++){
    const r=l/24,b=mid(h,at(bottom(hip),i*8,0,133),r)
    b.y=floor+2+(h.y-floor-2)*(1-r)**3+12*(1-Math.cos(6*Math.PI*r-t*2*Math.PI*i))*Math.sin(Math.PI*r)
    tube(a,b,1.6,4);a=b
   }
  })
 }else if(m==='sled'){
  const a=bottom(hands);box(a,65,8,58,5)
  each((i,h)=>{tube(bottom(h),at(h,0,18),2.5);grip(h)})
  tube(a,at(a,0,37),2);tube(at(a,0,5),at(a,0,18),17)
 }else if(m==='stability-ball'){
  const c=x==='ball-crunch'?at(hip,0,-40):at(feet,0,-37)
  ball(c,31,31,31,4)
 }else if(m==='bosu'){ball(at(C,0,-27),34,22,34,4);tube(at(C,0,-31),at(C,0,-27),34,5)}
 else if(m==='mat'||m==='foam-roller'){box(V(center.x,floor,center.z),63,2,Math.max(180,size.z+29),3)}
 else if(m==='decline-ab-bench'){
  bench(at(hip,0,-16,-74),at(hip,0,-12,26));roll(at(init.an,0,11),44,6);leg(init.an)
 }else if(m==='treadmill-machine'){
  box(at(bottom(hip),0,-3),66,9,151);box(at(bottom(hip),0,2),52,2,147,5)
  for(const i of pair){const a=at(hip,i*33,24,59);beam(a,bottom(a));beam(a,at(a,0,0,-48))}
  box(at(hip,0,30,59),65,16,10,5);box(at(hip,0,31,53),29,9,1,4)
 }else if(is(/^(elliptical|stepper|stair)-machine/)){
  const a=at(hip,0,33,81);leg(a,70);base(hip,-50,85);box(a,39,20,7,5)
  each((i,h,e,ank)=>{
   const b=at(ank,0,-7,8);box(b,18,4,39,5)
   if(m==='elliptical-machine'){beam(b,at(a,i*16,-67));tube(at(a,i*16,-67),at(h,0,15),2);grip(h)}
   else if(m==='stepper-machine')beam(b,at(a,i*12,-72))
   else {box(at(b,0,-10),26,18,34);beam(at(a,i*29),at(hip,i*29,15,-22))}
  })
 }else if(m==='rower-machine'){
  const a=at(C,0,-10,33),tail=at(end.hip,0,-16,-29)
  beam(a,tail,9,7);leg(a);leg(tail)
  box(at(j.hip,0,-12),30,7,24,5);roll(at(a,0,17),20,20,5);roll(at(a,0,17),22,6,4);tube(at(a,0,34),hands,1,4);tube(j.ha,j.ha2,2)
  each((i,h,e,ank)=>beam(at(ank,0,-8,6),at(ank,0,14,20),14,4,5))
 }else if(m==='ski-machine'){
  base(C,-12,87);const a=at(C,0,208,82);leg(a,63);roll(at(a,0,-169),20,24,5)
  each((i,h)=>{const b=at(a,i*25,0,-40);beam(a,b);pulley(b,h)})
 }else if(match(/bike/)){
  each((i,h,e,a)=>deck(at(a,0,0,6),13,18))
  if(x==='recumbent-bike')back(j)
 }else throw Error('Unmapped equipment '+m)
 return n
 }
 return {draw,parts,profile}
}
