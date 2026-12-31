// Geometry and materials shared by the two Three.js players. Build once per scene.
const Studio=(()=>{
 const T=THREE
 const rgb=[0xc6d6dc,0xff5155,0xffa142,0x849eab,0x59e5bf,0x294350,0x425967,0xe4efef]
 function texture(fn,n=128){
  const pixels=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){
   const v=fn(i%n/n,Math.floor(i/n)/n)
   pixels.set([v,v,v,255],i*4)
  }
  const tex=new T.DataTexture(pixels,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
  return tex
 }
 const fiber=texture((u,v)=>232+13*Math.sin(2*Math.PI*(32*u+.34*Math.sin(v*6.28)))+8*Math.cos(2*Math.PI*(17*u+v)))
 const grain=texture((u,v)=>232+14*Math.sin(u*201.062)*Math.sin(v*201.062))
 const palette=rgb.map((color,i)=>{
  const m=new T.MeshStandardMaterial({color,metalness:i===3?.42:i===4?.18:.04,roughness:[.47,.53,.53,.33,.32,.71,.68,.55][i]})
  if(i===1||i===2){m.map=fiber;m.bumpMap=fiber;m.bumpScale=.045}
  if(i===5){m.bumpMap=grain;m.bumpScale=.065}
  return m
 })
 // Brushed guide rods, powder-coated steel and rubber mouldings.
 for(const [color,metalness,roughness] of [[0xc9d9dc,.65,.26],[0x456372,.42,.4],[0x142b34,.08,.72]]){
  palette.push(new T.MeshStandardMaterial({color,metalness,roughness}))
 }
 function lights(scene){
  scene.add(new T.HemisphereLight(0xeaf7ff,0x748991,1.07))
  for(const [x,y,z,c,k] of [[-95,160,90,0xfff3df,1.62],[86,90,-114,0x90eada,2.25],[90,18,118,0xd4ecff,.56]]){
   const l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l)
  }
 }
 // Cross sections follow the long axis from the proximal to distal joint.
 function section(rows){
  const n=28,points=[],index=[],uv=[]
  const profile=new T.CatmullRomCurve3(rows.map(([y,w,d=w])=>new T.Vector3(w,y,d)),false,'catmullrom',.35)
  for(let j=0;j<=32;j++){
   const {x,y,z}=profile.getPoint(j/32)
   for(let i=0;i<=n;i++){
    const a=2*Math.PI*i/n,k=j*(n+1)+i
    points.push(x*Math.sin(a),y,z*Math.cos(a));uv.push(i/n,j/32)
    if(i<n&&j)index.push(k-n-1,k-n,k,k,k-n,k+1)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  const normals=g.attributes.normal
  for(let j=0;j<=32;j++){
   const k=j*(n+1),v=new T.Vector3().fromBufferAttribute(normals,k).add(new T.Vector3().fromBufferAttribute(normals,k+n)).normalize()
   for(const i of [k,k+n])normals.setXYZ(i,v.x,v.y,v.z)
  }
  return g
 }
 const profiles={
  trunk:[[-1,0],[-.91,.69,.78],[-.69,.78,.9],[-.43,.69,.77],[-.13,.76,.89],[.25,.92,.99],[.6,1,.91],[.77,.92,.77],[.93,.44,.62],[1,0]],
  skull:[[-1,0],[-.93,.51,.67],[-.65,.78,.89],[-.25,.94,1],[.26,1,.99],[.65,.87,.83],[.9,.54,.56],[1,0]],
  upper:[[-1,0],[-.87,.8],[-.55,1],[-.04,.97,.99],[.35,.84],[.77,.61],[.93,.46],[1,0]],
  lower:[[-1,0],[-.84,.79],[-.53,1],[-.2,.94],[.4,.66],[.78,.58],[.94,.48],[1,0]],
  thigh:[[-1,0],[-.86,.86],[-.53,1],[-.17,.99],[.25,.88],[.68,.68],[.93,.49],[1,0]],
  shin:[[-1,0],[-.82,.82],[-.53,1],[-.25,.99],[.23,.72],[.69,.48],[.9,.54],[1,0]],
  shoe:[[-1,0],[-.9,.8],[-.57,.92],[.04,.83],[.52,1],[.84,.9],[1,0]]
 }
 const shapes={}
 function shape(m,name){m.geometry=shapes[name]??=section(profiles[name]);return m}
 function rounded(w=1,h=1,d=1){
  const g=new T.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position,n=g.attributes.normal
  const half=new T.Vector3(w,h,d).multiplyScalar(.5),r=Math.min(w,h,d)*.145
  const upper=half.clone().addScalar(-r),lower=upper.clone().negate()
  for(let i=0;i<p.count;i++){
   const v=new T.Vector3().fromBufferAttribute(p,i),q=v.clone().clamp(lower,upper)
   v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,r);p.setXYZ(i,q.x,q.y,q.z)
  }
  return g
 }
 function floor(scene,ground){
  const disk=new T.Mesh(new T.RingGeometry(101.7,102.25,112),new T.MeshBasicMaterial({color:0x537b80,transparent:true,opacity:.58,depthWrite:false}))
  disk.rotation.x=-Math.PI/2;disk.position.copy(ground.position);disk.position.y+=1.04;scene.add(disk)
  const tex=texture((u,v)=>Math.round(255*Math.pow(Math.max(0,1-4*((u-.5)**2+(v-.5)**2)),2)),64)
  const shadow=new T.Mesh(new T.PlaneGeometry(196,169),new T.MeshBasicMaterial({color:0x061720,alphaMap:tex,transparent:true,opacity:.85,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2;shadow.position.copy(disk.position);shadow.position.y+=.02;scene.add(shadow)
 }
 function orbit(stage){
  let offset=0,drag=null
  const api={get yaw(){return offset},reset(){offset=0;drag=null}}
  if(!stage.addEventListener)return api
  stage.style.touchAction='pan-y pinch-zoom'
  stage.style.cursor='grab'
  stage.setAttribute('aria-label','左右拖曳旋轉器械，按方向鍵也能旋轉')
  stage.tabIndex=0
  stage.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return
   drag={id:e.pointerId,x:e.clientX,angle:offset}
   stage.setPointerCapture(e.pointerId);stage.style.cursor='grabbing'
  })
  stage.addEventListener('pointermove',e=>{
   if(drag?.id===e.pointerId)offset=drag.angle+(drag.x-e.clientX)*2*Math.PI/Math.max(260,stage.clientWidth)
  })
  stage.addEventListener('lostpointercapture',()=>{drag=null;stage.style.cursor='grab'})
  stage.addEventListener('keydown',e=>{
   if(e.key==='Home')api.reset()
   else if(e.key==='ArrowLeft'||e.key==='ArrowRight')offset+=(e.key==='ArrowLeft'?-1:1)*Math.PI/12
   else return
   e.preventDefault()
  })
  return api
 }
 return {palette,lights,shape,rounded,floor,orbit}
})()

Studio.anatomy=scene=>{
 const T=THREE,V=(...p)=>new T.Vector3(...p),pi=Math.PI,{sin,cos}=Math,skin=Studio.palette[0]
const mat=(color,metalness=0,roughness=.54)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
function add(g,m,p=[0,0,0],parent=scene){let a=new T.Mesh(g,m);a.position.set(...p);parent.add(a);return a}
function orb(p,d,m=skin,parent){let a=add(new T.SphereGeometry(1,32,24),m,p,parent);a.scale.set(...d);return a}
function trace(path,radius,material,parent=scene){
 let curve=new T.CatmullRomCurve3(path.map(p=>V(...p)))
 return add(new T.TubeGeometry(curve,32,radius,12,false),material,undefined,parent)
}
// Circumferential head sections from mandibular tip to crown.
// Anatomical coordinates in cm; portrait UVs terminate at the temples.
const materialsByName=new Map()
function anatomyMaterial(name){
 if(materialsByName.has(name))return materialsByName.get(name)
 const m=mat(0xd9d9d9,0,.81)
 if(typeof Image==='undefined'||!window.pressTextures)return m
 materialsByName.set(name,m)
 const img=new Image(),map=new T.Texture(img)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 img.onload=()=>{map.needsUpdate=true;m.map=map;m.color.setHex(0xffffff);if(name!=='face'){m.emissiveMap=map;m.emissive.setHex(0x626262)};m.needsUpdate=true}
 img.src=window.pressTextures[name]
 return m
}
function buildHead(){
 const profile=[[0,.04,7.1,7],[.025,2.7,8.7,4.9],[.09,5.25,9.2,1.1],[.17,6.88,9.17,-3.5],[.3,7.46,9.46,-7.2],[.46,8.19,9.94,-9.4],[.58,8.38,10.15,-10.26],[.69,8.57,10,-10.4],[.78,8.42,9.42,-9.93],[.88,7.11,7.48,-8.35],[.965,4.07,4.1,-4.97],[.99,2.15,1.95,-2.86],[1,.04,-.5,-.6]]
 const verts=[],uv=[],idx=[],n=144,h=120,hair=[]
 const bell=(a,d)=>Math.exp(-((a/d)**2)),smooth=T.MathUtils.smoothstep
 const profiles=[1,2,3].map(k=>new T.SplineCurve(profile.map(row=>new T.Vector2(row[0],row[k]))))
 for(let j=0;j<=h;j++){
  const [{x:t,y:w},{y:front},{y:back}]=profiles.map(line=>line.getPoint(j/h))
  for(let i=0;i<=n;i++){
   const a=2*pi*(i/n-.5),c=cos(a),x=w*sin(a),ax=Math.abs(x)
   let z=(front+back)/2+(front-back)/2*c
   if(c>0){
    z+=c*(1.35*bell(x,1.39)*bell(t-.409,.049)+1.05*bell(x,1.13)*bell(t-.483,.098)
     +.54*bell(ax-1.14,.57)*bell(t-.389,.023)-.43*bell(ax-3.43,1.92)*bell(t-.553,.044)
     +.31*bell(ax-3.58,2.24)*bell(t-.615,.042)+.71*bell(ax-4.1,2.15)*bell(t-.46,.071)
     +.38*bell(x,2.74)*bell(t-.256,.043)+.48*bell(x,2.7)*bell(t-.086,.06))
   }
   // Counter the seat recline slightly at the neck, pivoting near the ears.
   const pitch=.098,dy=25.7*t-11.2
   verts.push(x,132+dy*cos(pitch)-z*sin(pitch),1+z*cos(pitch)+dy*sin(pitch))
   uv.push(.5+x/26.3,Math.max(.032,Math.min(.968,t)))
   // Crossfade the portrait before the temple. Keep the buzz cut continuous
   // across the sides and crown without stretching a column of face pixels.
   const blend=smooth(c,.13,.60)*smooth(t,.01,.119)*(1-smooth(t,.765,.824))
   const cut=.835-.128*smooth(-c,-.83,-.19)-.245*smooth(-c,-.12,.83)
   const fade=smooth(t,cut-.048,cut+.048)
   const grain=.5+.5*sin(197*a+sin(133*t))*cos(356*t)
   const shade=(.49+.046*grain)*(1-fade)+(.021+.024*grain)*fade
   hair.push(blend,shade)
   const l=j*(n+1)+i
   if(j&&i)idx.push(l-n-2,l-n-1,l,l-n-2,l,l-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 g.setAttribute('temple',new T.Float32BufferAttribute(hair,2))
 const face=anatomyMaterial('face')
 face.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 temple; varying vec2 skinBlend;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skinBlend=temple;')
  shader.fragmentShader='varying vec2 skinBlend;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    diffuseColor.rgb=mix(vec3(skinBlend.y),diffuseColor.rgb,skinBlend.x);
    totalEmissiveRadiance+=diffuseColor.rgb*0.20;`)
 }
 add(g,face)
 const ear=mat(0xc4c4c4),inner=mat(0x949494)
 for(const s of [-1,1]){
  orb([s*8.15,132.1,1.2],[1.24,2.68,1.56],ear)
  orb([s*9.14,132.34,1.46],[.32,1.94,1.04],inner)
  trace([[s*8.96,130.4,1.8],[s*9.48,132.5,.65],[s*9.32,134,1],[s*8.97,134.1,2.3]],.27,ear)
 }
}
const nail=mat(0xdde4e5,.04,.39)
function finger(path,radius,parent){
 const curve=new T.CatmullRomCurve3(path.map(v=>V(...v)))
 const tube=new T.TubeGeometry(curve,72,radius,20,false),p=tube.attributes.position
 for(let j=0;j<=72;j++){
 let t=j/72,center=curve.getPointAt(t)
 let thick=1.02-.21*t+.055*Math.cos(t*pi*5)-.048*Math.exp(-((t-.45)**2)/.0007)-.04*Math.exp(-((t-.76)**2)/.0005)
 for(let i=0;i<=20;i++){
 let k=j*21+i,v=V().fromBufferAttribute(p,k).sub(center).multiplyScalar(thick).add(center)
 p.setXYZ(k,v.x,v.y,v.z)
 }}
 tube.computeVertexNormals();add(tube,skin,undefined,parent).name='finger'
 orb(path.at(-1),[radius*.77,radius*.79,radius*.78],skin,parent)
}
function gripHand(s,open=false){
 let hand=new T.Group();scene.add(hand)
 let palm=new T.Group();hand.add(palm)
 orb([s*2.6,0,-1.45],[1.6,4.65,3.3],skin,palm).rotation.y=s*.46
 orb([s*1.15,.3,-3.55],[2.45,3.9,2.8],skin,palm)
 for(let j=0;j<4;j++){
 let y=3.05-2*j,r=[1,1.04,.98,.87][j],end=-2.24+.17*j
 let path=[[3.1,y,-.95],[3.23,y,.74],[2.5,y,2.06],[.8,y,2.75],[-1,y,2.53],[end,y,1.46],[end-.21,y,.49+j*.2]].map(([x,Y,z])=>[s*x,Y,z])
 if(open){
  const length=[7.2,8,7.4,5.8][j]
  path=[0,.3,.68,1].map(t=>[s*(.6-.5*t*t),y*(1+.16*t),-.8+length*t])
 }
 finger(path,r,palm)
 orb(path[1],[1.12,r,1.08],skin,palm)
 }
 let thumb=new T.Group();palm.add(thumb);thumb.position.set(s*.7,2,-3.4)
 let tp=[[0,0,0],[-2,1.3,.65],[-3.3,1.95,2.1],[-3.9,1.6,4.15],[-3.55,.52,5.5]].map(([x,y,z])=>[s*x,y,z])
 if(open)tp=[[0,0,0],[-s,2,1],[-s,3.6,2],[-s,4.5,3.8]]
 finger(tp,1.24,thumb)
 let nt=orb([-s*3.8,1.04,5.92],[.67,.89,.21],nail,thumb)
 nt.visible=!open
 nt.rotation.x=-.68;nt.rotation.y=-s*.33
 return {hand,palm,thumb}
}
function character(tone){
 const start=scene.children.length
 buildHead()
 const head=new T.Group()
 for(const mesh of scene.children.slice(start)){mesh.position.y-=133;head.add(mesh)}
 scene.add(head)
 const neck=orb([0,0,0],[1,1,1],mat(0xc6c6c6))
 const hips=orb([0,0,0],[17.8,12,12.6],mat(0x202226))
 const Y=V(0,1,0),smooth=T.MathUtils.smoothstep
 const dye=[[1,1,1],[1.46,.067,.032],[1.32,.43,.22],[.053,.056,.064]]
 // Each surface retains its UVs through flexion. Repaint only on a mode change.
 const panels=[]
 function grid(name,n,h,sample,reverse=false){
  const points=[],uv=[],idx=[],labels=[],g=new T.BufferGeometry()
  for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
   const [x,y,z,u,v,label]=sample(i/n,j/h)
   points.push(x,y,z);uv.push(u,v);labels.push(label)
   const a=j*(n+1)+i,b=a+n+1
   if(i<n&&j<h)idx.push(...(reverse?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1]))
  }
  const colors=new T.Float32BufferAttribute(new Float32Array(points.length),3)
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',colors)
  g.setIndex(idx);g.computeVertexNormals()
  const m=anatomyMaterial(name);m.vertexColors=true
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;')
  }
  const mesh=add(g,m);mesh.frustumCulled=false
  panels.push(()=>{labels.forEach((names,i)=>colors.setXYZ(i,...dye[names==='cloth'?3:tone(...names)]));colors.needsUpdate=true})
  return mesh
 }
 function profile(rows,t){
  let i=1;while(i<rows.length-1&&t>rows[i][0])i++
  const [a,b]=rows[i-1],[c,d]=rows[i]
  return b+(d-b)*(t-a)/(c-a)
 }
 const trunk=[1,-1].map(sign=>grid(sign===1?'body':'back',44,42,(i,j)=>{
  const a=pi*(i-.5),s=sin(a),c=cos(a),y=j*1.16
  const w=profile([[0,16],[.23,14.6],[.4,14],[.71,18.7],[.89,20.6],[.99,19],[1.07,13],[1.16,5]],y)
  const depth=profile([[0,11],[.35,10],[.76,12.2],[.96,11],[1.16,4]],y)
  const u=.5+.47*s*Math.min(1,.69+.31*Math.max(0,(y-.49)*2.75)),v=Math.max(.036,Math.min(.994,y*.96-.056+.057*smooth(y,.49,.7)))
  const d=Math.abs(u-.5),edge=.59+.076*Math.exp(-d*19)+.153*(d/.46)**4
  const pec=smooth(d,0,.12)*(1-smooth(d,.24,.49))*smooth(v,edge-.05,edge+.102)*(1-smooth(v,.75,.963))
  const width=Math.abs(s)
  const back=width<.035?[]:y>.89+.15*width&&width<.72?['traps']:
   y>.53+.52*width&&width<.56&&y<.94?['midback']:
   y>.28+.36*width&&y<.78+.18*width&&width>.13&&width<.98?['lats']:
   y<.53&&width<.31+.22*y?['lowback']:[]
  const label=sign>0?(v>edge&&v<.92&&d>.01&&d<.43?['chest','upperchest']:v<.61&&v>.13?(d<.18?['abs']:['obliques']):[]):back
  return [w*s,y,sign*(depth*c+(sign>0?4.8*pec:1.6*c*Math.abs(s)*smooth(y,.4,.8))),sign>0?u:.5+.485*s,sign>0?v:Math.min(.995,y*.89),label]
 },sign<0))
 function limb(leg,sign){
  const rows=leg?[[-.15,.5],[0,9],[.24,10.4],[.48,10],[.76,8],[.96,6.3],[1.1,5.7],[1.33,6.3],[1.62,4.7],[1.91,3.2],[2,3.6]]:[[-.22,.4],[-.17,4.7],[-.09,6.7],[.05,7.55],[.23,7.1],[.35,6.1],[.51,6.4],[.8,5.3],[1,4.1],[1.23,5],[1.43,4.6],[1.85,2.9],[2,2.7]]
  const rings=[],n=24,h=36
  const mesh=grid(leg?'leg':'arm',n,h,(i,j)=>{
   const t=rows[0][0]+j*(2-rows[0][0]),a=2*pi*i,r=profile(rows,t),s=sin(a),c=cos(a)
   if(!i)rings.push(t)
   const label=leg?(t<.22?'cloth':t<.9?(Math.abs(s)>.76?[s*sign>0?'abductors':'adductors']:[c>0?'quads':'hams']):t>1.1&&t<1.78?[c>0?'shin':'calves']:[]):t<.27?[c>.36?'frontdelt':c<-.36?'reardelt':'sidedelt','rotator']:t<.89?[c>0?'biceps':'triceps']:t>1.09&&t<1.86?['forearm']:[]
   return [s*r,t,c*r,.5+.47*s,1-j,label]
  },true)
  const g=mesh.geometry,p=g.attributes.position,rest=p.array.slice()
  p.setUsage(T.DynamicDrawUsage)
  return (A,B,C,side,forward)=>{
   const a=B.clone().sub(A).normalize(),b=C.clone().sub(B).normalize()
   const x=side.clone().addScaledVector(a,-side.dot(a))
   if(x.lengthSq()<.035)x.crossVectors(a,forward)
   x.normalize()
   const rot=new T.Quaternion().setFromUnitVectors(a,b),q=new T.Quaternion()
   const right=V(),front=V(),center=V(),z=a.clone().cross(x)
   rings.forEach((t,j)=>{
    const k=smooth(t,.76,1.24)
    q.identity().slerp(rot,k);right.copy(x).applyQuaternion(q);front.copy(z).applyQuaternion(q)
    if(t<1)center.lerpVectors(A,B,t);else center.lerpVectors(B,C,t-1)
    for(let i=j*(n+1);i<(j+1)*(n+1);i++){
     const l=rest[3*i],d=rest[3*i+2]
     p.setXYZ(i,center.x+l*right.x+d*front.x,center.y+l*right.y+d*front.y,center.z+l*right.z+d*front.z)
    }
   })
   p.needsUpdate=true;g.computeVertexNormals()
  }
 }
 const limbs=[1,-1].map(sign=>[limb(false,sign),limb(true,sign)])
 function paint(){
  panels.forEach(fn=>fn())
  hips.material.color.setHex([0x202226,0xb93022,0xbe6848][tone('glutes')])
  neck.material.color.setHex([0xc6c6c6,0xbd3026,0xc87952][tone('neck')])
 }
 paint()
 function update(j,q,bend=0){
  const up=j.sh.clone().sub(j.hip),len=up.length();up.normalize()
  const side=up.clone().cross(j.forward).normalize(),front=side.clone().cross(up)
  const frame=new T.Matrix4().makeBasis(side,up,front)
  hips.position.copy(j.hip);hips.quaternion.setFromRotationMatrix(frame)
  for(const m of trunk){
   m.position.copy(j.hip).addScaledVector(front,-bend*.09);m.quaternion.copy(hips.quaternion)
   m.scale.set(1-.012*q,len,1+.017*q)
  }
  const axis=j.hd.clone().sub(j.sh),height=axis.length();axis.normalize()
  neck.position.lerpVectors(j.sh,j.hd,.43);neck.scale.set(6,height*.62,6);neck.quaternion.setFromUnitVectors(Y,axis)
  const right=axis.clone().cross(j.face||front).normalize()
  head.position.copy(j.hd);head.quaternion.setFromRotationMatrix(frame.makeBasis(right,axis,right.clone().cross(axis)))
  limbs.forEach(([arm,leg],i)=>{
   const k=i?'2':''
   arm(j['s'+k],j['el'+k],j['ha'+k],side,front)
   leg(j['h'+k],j['kn'+k],j['an'+k],side,front)
  })
 }
 return {update,paint,head}
}
return {anatomyMaterial,buildHead,character,gripHand}
}
