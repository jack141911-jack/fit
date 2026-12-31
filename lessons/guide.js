/* Shared controls. Only move between joint poses defined by the same exercise. */
window.GUIDE=(()=>{
 let mode='quick'
 const tabs=()=>'<div class="mode" role="group" aria-label="教學深度">'+['快速上手','完整教學'].map((t,i)=>'<button type="button" data-mode="'+(i?'full':'quick')+'" aria-pressed="'+(mode===(i?'full':'quick'))+'">'+t+'</button>').join('')+'</div>'
 const row=(t,d)=>d?'<div class="cueRow"><strong>'+t+'</strong><div>'+d+'</div></div>':''
 const cue=t=>'<p class="cueBox">'+t+'</p>'
 function fly(pec){
  const action=pec?'夾胸':'反向飛鳥'
  return tabs()+'<iframe class="demo3d" title="'+action+' 3D 動作示範" src="lessons/player/index.html#'+(pec?'chest':'rear')+'"></iframe>'+
    cue(pec?'背貼穩、肩放鬆，手肘微彎像抱球':'胸貼墊、肩放鬆，雙臂向兩側展開')+
    '<div class="quick">'+row('準備',pec?'背靠椅墊，雙腳踩穩，直握把約在胸口高度。':'面向椅墊，胸口輕貼。兩側握臂調到前方，重新選輕重量。')+
    row(pec?'向內夾':'向外開',pec?'吐氣，雙手畫弧靠近，肩膀保持放鬆。':'吐氣，手肘微彎向兩側打開，胸口保持貼墊。')+
    row('慢慢回','吸氣，控制握把回到起點。最後一下讓配重片輕放到底再鬆手。')+'</div>'
 }
 function frames(mv){
  return '<div class="duo poses">'+[mv.a,mv.b].map(a=>'<div class="fg">'+a[0]+'<b>'+a[1]+'</b>'+a[2]+'</div>').join('')+'</div>'
 }
 function canMove(mv){
  if(mv.draw)return true
  const g=mv.g
  return !!(g?.a&&g.b&&Object.keys(g.b).some(k=>typeof g.a[k]==='number'&&Math.abs(g.a[k]-g.b[k])>1))
 }
 const models={
  'leg-extension-machine/leg-extension':'extend','seated-leg-curl-machine/seated-leg-curl':'curl','chest-press/machine-chest-press':'press',
  'lat-pulldown-machine/lat-pulldown':'lat',
  'row-machine/machine-row':'row',
  'shoulder-press-machine/machine-shoulder-press':'oh'
 }
 function modelHint(m,x,b){
  const brand=EQ[m]?.brands?.[b]?.b
  if(m==='assisted-machine')return brand==='HOIST'?'站姿輔助 · 雙腳踩升降踏板':'跪姿輔助 · 雙膝放在升降墊'
  if(m==='lateral-raise-plate')return '上臂靠墊，雙手放鬆，這款沒有握把'
  if(m==='dy-row-plate')return '胸口貼墊，手心朝上往後拉'
  if(m==='super-fly-plate')return '背和頭貼靠墊，雙腳踩踏台'
  if(x==='close-grip-pulldown')return '窄握把 · 兩手掌心相對'
  if(x==='underhand-pulldown')return '反握長槓 · 掌心朝自己'
  if(brand==='HOIST')return ({
   adductor:'夾腿時座椅會往前傾',abductor:'雙腿打開時座椅會往後傾',
   'lateral-raise-facing':'面向機器坐，抬手時身體會隨座椅往前傾',
   'lat-pulldown-fixed':'起始微微前傾，下拉時回到接近直立',
   'torso-kneeling':'上身朝前，讓膝墊帶動下半身轉動',
   'seated-leg-curl-machine':'勾腿時座椅會後傾，臀部跟著下降'
  })[m]
 }
 function pose(m,x,b){
  const key=m+'/'+x+'/'+(b??0)
  const note=modelHint(m,x,b)||(x==='box-jump'?'落地站穩後請走下箱子。動畫省略走下的過程。':x==='turkish-get-up'?'分解定格示意，省略轉換細節。請先跟教練空手練習。':'器材結構示意 · 實際設定請看器械調整')
  return '<iframe class="demo3d" title="'+EX[x].zh+' 3D 姿勢參考" src="lessons/player/pose.html#'+key+'"></iframe><p class="mute model-caption">'+note+'</p>'
 }
 function show(L,m,x,b){
  const id=EQ[m].brands?.[b]?.b==='Matrix'&&models[m+'/'+x]
  const player=id?'<iframe class="demo3d" title="'+EX[x].zh+' 3D 示範" src="lessons/player/index.html#'+id+'"></iframe><p class="mute model-caption">固定座椅示意 · 可切換視角及速度</p>':pose(m,x,b)
  const animation=canMove(L.mv)?'<div class="motion"><div class="frame"></div><div class="motionBar"><button type="button" data-play>播放</button><span>動作路徑示意</span><button type="button" data-rate>1×</button></div></div>':''
  const side=animation?'<details class="side-demo"><summary>看 2D 動作示範</summary>'+animation+'</details>':animation
  return tabs()+player+cue(L.order)+side+frames(L.mv)
 }
 function mount(root,b){
  function set(next){
   mode=next
   root.dataset.mode=mode
   root.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===mode))
   if(mode==='quick')root.querySelectorAll('.full video').forEach(v=>v.pause())
  }
  set(mode)
  for(const player of root.querySelectorAll('iframe.demo3d')){
   if(player.previousElementSibling?.classList.contains('gearViewTools'))continue
   const btn=document.createElement('button')
   btn.type='button'
   btn.className='zoomGear'
   const controls=document.createElement('div')
   controls.className='gearViewTools'
   controls.textContent='左右拖曳可旋轉'
   controls.append(btn)
   player.before(controls)
   const escape=e=>{if(e.key==='Escape')expand(false)}
   function expand(open){
    player.classList.toggle('expandedGear',open)
    btn.classList.toggle('closeGear',open)
    btn.textContent=open?'×  關閉':'⛶  放大看整台器械'
    btn.setAttribute('aria-expanded',String(open))
    if(open)document.addEventListener('keydown',escape)
    else document.removeEventListener('keydown',escape)
   }
   expand(false)
   btn.onclick=()=>expand(!player.classList.contains('expandedGear'))
  }
  root.querySelectorAll('button[data-mode]').forEach(el=>el.onclick=()=>set(el.dataset.mode))
  const panel=root.querySelector('.motion')
  if(!panel)return
  const {draw,g}=TEACH.model(root.dataset.eq,root.dataset.ex,b).mv
  const frame=panel.querySelector('.frame'),play=panel.querySelector('[data-play]'),rate=panel.querySelector('[data-rate]')
  // Fix framing for every pose, including overhead and lateral movements.
  const render=(t,phase)=>draw?draw(t,phase):FIG.side(g,t,null,{tr:0})
  const boxes=Array.from({length:13},(_,i)=>render(.5-.5*Math.cos(i*Math.PI/6),i/12).match(/viewBox="([^"]+)"/)[1].split(' ').map(Number))
  const x=Math.min(...boxes.map(v=>v[0])),y=Math.min(...boxes.map(v=>v[1]))
  const view=[x,y,Math.max(...boxes.map(v=>v[0]+v[2]))-x,Math.max(...boxes.map(v=>v[1]+v[3]))-y].join(' ')
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,speed=1,time=0,last=0,visible=true
  const label=()=>play.textContent=playing?'Ⅱ 暫停':'▶ 播放'
  label()
  play.onclick=()=>{playing=!playing;label()}
  rate.onclick=()=>{speed=speed===1?.5:1;rate.textContent=speed+'×'}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting})
  observer.observe(panel)
  function tick(now){
   if(!panel.isConnected){observer.disconnect();return}
   if(!last||(visible&&playing&&now-last>=40)){
    if(last)time+=Math.min(80,now-last)*speed
    last=now
    const t=.5-.5*Math.cos(time*Math.PI/2400)
    frame.innerHTML=render(t,(time%4800)/4800).replace(/viewBox="[^"]+"/,'viewBox="'+view+'"')
   }
   requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 }
 return {mount,show,pose,fly,row,canMove,tabs}
})()

