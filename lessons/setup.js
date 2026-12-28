// Front and side diagrams. Dimensions describe the illustration, not a machine setting.
window.SETUP=(()=>{
const ink='#35575a',pad='#203e43',steel='#84a2a1',green='#088876',warm='#ff965f',white='#fff'
const line=(d,w=6,c=ink)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,c=pad,r=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>'
const dot=(x,y,r,c=warm)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const up=line('M84 29V69M78 35L84 29L90 35M78 63L84 69L90 63',3,green)
const across=line('M30 20H71M36 14L30 20L36 26M65 14L71 20L65 26',3,green)
const foot=line('M58 23V54L28 64',13,steel)+line('M23 69L66 59',8,green)
const handle=line('M19 75V51L78 40',7,steel)+line('M36 48L72 41',12,pad)+line('M38 48L43 47M65 43L70 42',12,green)
const rack=line('M25 15V88M75 15V88M15 88H85',7)+repeat(6,i=>dot(25,23+i*11,1.8,white)+dot(75,23+i*11,1.8,white))
const wheel=(x,y,r)=>dot(x,y,r,ink)+dot(x,y,r*.76,steel)+dot(x,y,r*.51,pad)+dot(x,y,r*.2,white)
const dumb=line('M24 50H76',8,steel)+rect(9,36,12,28)+rect(20,27,12,46,ink)+rect(68,27,12,46,ink)+rect(79,36,12,28)+line('M39 50H61',8,green)
const bench=line('M14 79H86M28 77V57M73 77V57M20 56H82')+rect(11,42,78,12)
const legs=line('M35 74L20 30M65 74L80 30',13,steel)
const drawings={
 pin:line('M34 15V85M66 15V85',6,steel)+repeat(5,i=>rect(17,27+12*i,66,11,ink,2)+dot(50,32+12*i,2.7,pad))+line('M50 32L67 38',5,warm)+dot(67,38,6),
 plate:wheel(50,50,34)+repeat(3,i=>'<g transform="rotate('+120*i+' 50 50)">'+rect(44,27,12,6,pad,3)+'</g>'),
 load:line('M20 18V84M20 54L84 44',10)+[34,45].map(x=>'<ellipse cx="'+x+'" cy="51" rx="18" ry="32" fill="'+(x===34?pad:steel)+'"/>').join('')+line('M45 51L85 44',9,warm),
 seat:line('M24 14V85H67M44 61V85')+line('M31 17V48M30 58H64',13,pad)+line('M46 68L62 73',5,warm)+up,
 slide:line('M12 81H88M46 61V80',8)+line('M30 35V61H67',12,pad)+dot(48,77,5)+across,
 back:line('M18 84H84M40 84V69L22 33')+line('M31 70H74M30 64L20 30',11,pad)+dot(29,69,5)+line('M34 30Q53 40 56 54L49 50M56 54L61 47',3,green),
 bench,angle:line('M11 80H87M34 79L47 51M64 78V60')+line('M16 60H41M46 56L79 24',11,pad)+dot(45,60,5)+line('M77 60Q77 49 71 41',3,green),
 stop:wheel(47,52,30)+line('M47 52L75 21',7,green)+repeat(4,i=>dot(47-21*Math.cos(i*.48),52-21*Math.sin(i*.48),3,white))+dot(30,40,5),
 grip:handle,turn:handle+line('M30 32Q50 9 72 26L64 26M72 26L71 18',3,green),
 high:line('M50 18V39M12 50L28 39H72L88 50',6)+line('M12 50L28 39M72 39L88 50',10,green),
 pads:line('M22 18V83H66M51 57V83')+rect(31,53,37,12)+rect(28,33,35,13,green)+dot(27,40,4)+up,
 roller:line('M28 22V68H72',7)+dot(28,23,8,steel)+rect(16,53,49,22)+dot(64,64,12,ink)+dot(64,64,5)+up,
 chest:line('M20 84H78M28 82V40H50')+rect(43,26,20,36,pad,7)+line('M47 32V56',3,green)+dot(28,44,5)+up,
 pivot:line('M22 29L48 58L76 22',12,steel)+line('M14 45L41 74',10,pad)+dot(48,58,9,green)+dot(48,58,4,white)+line('M48 46V35M60 58H71',2,green),
 shoulder:line('M16 79V26H84V79')+rect(20,28,23,36,pad,9)+rect(57,28,23,36,pad,9)+line('M25 58H38M62 58H75',4,green),
 inside:legs+line('M39 30L46 53M61 30L54 53',9,green),
 outside:legs+line('M9 39L18 64M91 39L82 64',9,green),
 spread:legs+line('M25 17Q50 3 75 17M25 17L32 9M25 17L36 19M75 17L68 9M75 17L64 19',3,green),
 feet:foot+line('M12 81L84 65',10,pad),
 strap:foot+line('M13 80L78 65',7)+line('M38 54L44 70',8,warm),
 ankle:rect(41,14,20,61,steel,10)+rect(26,46,48,22,pad)+rect(31,49,12,16,green)+line('M26 51H19Q9 58 19 64H26',4,warm),
 belt:line('M14 37Q50 56 86 37',23,pad)+rect(35,34,30,24,steel)+rect(40,39,20,14,pad)+line('M54 46H74',5,warm),
 kneel:line('M35 19V60H76',15,steel)+rect(16,70,69,13,green),
 pulley:line('M29 12V88',10)+rect(18,32,31,36,steel)+wheel(50,50,16)+dot(30,50,5)+line('M66 49V84',3)+up,
 clip:line('M50 9V27',3)+line('M58 32Q54 18 44 28L38 43Q35 55 49 55L58 48',5,ink)+line('M58 32V48',4,warm)+line('M50 55L21 79H79Z',5,green),
 rope:line('M50 12V40',4)+line('M23 81L50 39L77 81',9)+dot(23,81,7,pad)+dot(77,81,7,pad)+dot(50,39,6,steel),
 rack:rack+line('M17 41H83',6,steel)+line('M25 43H35V37M75 43H65V37',4,warm),
 rail:rack+line('M26 62H74',9,green)+dot(25,62,4)+dot(75,62,4),
 bar:line('M8 50H92',5,steel)+line('M8 50H25M75 50H92',11)+line('M26 50H27M73 50H74',15,green),
 ez:line('M9 50H26L39 39L50 51L61 39L74 50H91',6)+line('M27 49L38 40M62 40L73 49',7,green),
 trap:line('M15 50L30 25H70L85 50L70 75H30Z')+line('M28 40V60M72 40V60',6,green),
 anchor:line('M16 76H67M35 74L79 21',8)+dot(36,72,10,steel)+dot(36,72,4),
 dumb,bell:line('M29 49V33Q29 19 50 19T71 33V49',10)+rect(21,41,58,42,pad,17)+dot(50,62,12,green),
 band:line('M29 73Q8 70 20 49L63 20Q86 12 84 35L41 70Z',9,green),
 trx:line('M49 11V23L24 74H42L24 74M50 23L76 74H58',5)+dot(49,18,6,warm)+line('M23 74H42M57 74H76',9,green),
 ball:dot(50,50,35,green)+line('M24 27Q50 47 76 27M17 42Q50 65 83 42M18 59Q50 81 82 59',2,white),
 bosu:line('M14 68Q50 -6 86 68Z',6,green)+line('M11 71H89',8),
 box:line('M15 39L37 22H84V63L63 80H15ZM15 39H63L84 22M63 39V80',4)+rect(22,47,33,24,green),
 mat:line('M13 71L40 31H86L59 71Z',6,green)+line('M13 77H59',3),
 start:rect(14,19,72,62,ink,9)+rect(23,27,54,21,steel)+dot(50,64,11,green)+line('M47 60L54 64L47 68Z',2,white),
 safety:rect(13,15,74,28)+dot(50,33,8,warm)+line('M50 37C52 52 19 52 28 67S67 67 67 81',3,warm)+rect(60,69,15,19,ink),
 dial:wheel(50,51,30)+line('M50 51L61 35',5,warm)+line('M10 19H22M78 19H90M84 13V25',3,green),
 bike:line('M14 82H78M20 81L49 61L32 28M49 61L72 35V25',6)+wheel(49,62,12)+line('M17 26H45',10,green)+line('M30 34L39 50',4,warm),
 rails:rect(18,17,64,66,steel)+rect(29,17,42,66,pad)+line('M23 33V63M77 33V63',7,warm),
 dual:line('M18 79V41L38 26M62 79V41L82 26')+line('M16 43L38 26M60 43L82 26',9,green),
 lock:rect(23,43,54,40,ink,7)+line('M34 42V33A16 16 0 0 1 66 33V42',7,steel)+dot(50,60,6)+line('M50 62V71',4,warm)
}
function kind(m,[k,n]){
 const own={'trap-bar':'trap',landmine:'anchor','ez-bar':'ez','battle-ropes':'rope','resistance-band':'band',trx:'trx','foam-roller':'roller','medicine-ball':'ball','stability-ball':'ball',bosu:'bosu','plyo-box':'box','dip-bars':'dual','pull-up-bar':'high','ab-wheel-roller':'roller'}
 if(/萬一|怎麼辦|第一下|先看路|轉過去|旁邊淨空|先空手|覺得快|拉不起來|先練落地|看前面/.test(n))return ''
 if(m==='foam-roller'&&k==='k')return 'foam'
 if(m==='battle-ropes')return 'waves'
 if(m==='sled')return 'sled'
 if(/鋪墊子|墊膝蓋/.test(n))return 'mat'
 if(/啞鈴/.test(n)||m==='dumbbell'&&k==='w')return 'dumb'
 if(/選壺鈴/.test(n)||m==='kettlebell'&&k==='w')return 'bell'
 if(/滑輪高度/.test(n))return 'pulley'
 if(n==='選重量')return 'pin'
 if(/掛.*槓片/.test(n))return /先不/.test(n)?'plate':'load'
 if(/槓片/.test(n))return 'plate'
 if(/安全桿|裝安全桿/.test(n)||/安全擋/.test(n)&&m==='smith-machine')return 'rail'
 if(/保護裝置|安全鎖|復位方式|解鎖|鎖好|打開安全擋|放開支撐桿/.test(n))return 'lock'
 if(/掛鉤|槓的高度|架子上拿|槓從哪|放好槓/.test(n))return 'rack'
 if(/椅背角度|調斜度/.test(n))return 'angle'
 if(/調椅子前後/.test(n))return 'slide'
 if(/椅子放平|擺椅子|坐平椅|椅子要穩|躺的位置|躺好/.test(n))return 'bench'
 if(/調靠背|靠背墊|調靠墊|靠好背墊|靠好上背/.test(n))return 'back'
 if(/椅子高低/.test(n)&&m.includes('bike'))return 'bike'
 if(/轉椅子|朝正前面|調起點/.test(n))return 'stop'
 if(/調椅子|坐著做|坐的位置|坐好|坐下/.test(n))return 'seat'
 if(/腰帶/.test(n))return 'belt'
 if(/腳踝帶/.test(n))return 'ankle'
 if(/綁好腳/.test(n))return 'strap'
 if(/大腿靠墊|大腿靠墊|調大腿墊|卡好大腿|壓好大腿|放好膝蓋/.test(n))return 'pads'
 if(/勾好腳|滾墊|腳墊|放好小腿|卡好腳踝|腳的滾墊/.test(n))return 'roller'
 if(/踏板|踩踏台|放好腳|踩住板子/.test(n))return 'feet'
 if(/調打開/.test(n))return 'spread'
 if(/貼好墊子/.test(n)&&['adductor','abductor'].includes(m))return m==='adductor'?'inside':'outside'
 if(/胸墊|胸口$/.test(n))return 'chest'
 if(/頂好肩/.test(n))return 'shoulder'
 if(/手肘|手臂|前臂/.test(n))return 'pivot'
 if(/跪|膝蓋的墊子/.test(n))return 'kneel'
 if(/調墊子高度|調高度|對好墊子/.test(n))return 'pads'
 if(/扣握把/.test(n))return 'clip'
 if(/拿繩子/.test(n))return 'rope'
 if(/上面的握把/.test(n)||m.includes('pulldown')&&k==='g')return 'high'
 if(/轉握把/.test(n))return 'turn'
 if(/雙槓/.test(n))return 'dual'
 if(/握把|抓直桿|先扶好/.test(n))return 'grip'
 if(/先站兩邊/.test(n))return 'rails'
 if(/安全夾/.test(n))return 'safety'
 if(/按開始/.test(n))return 'start'
 if(/煞車|調阻力/.test(n))return 'dial'
 if(/勾好帶子/.test(n))return "band"
 if(own[m])return own[m]
 if(/曲槓/.test(n))return 'ez'
 if(/空槓|短槓|拿槓|手搭橫桿/.test(n)||m==='barbell')return 'bar'
 if(/箱子/.test(n))return 'box'
 if(m==='mat')return 'mat'
 return ''
}
function part(m,s){
 const id=kind(m,s)
 if(!id)return ''
 return `<svg data-detail="${id}" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="16" fill="#e6f5f1"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${drawings[id]}</g></svg>`
}
// Side elevations, front views and accessory silhouettes. Hotspots name parts,
// not the location of a manufacturer's release lever.
Object.assign(drawings,{
 abwheel:line('M9 50H91',10)+wheel(50,50,24),
 waves:line('M13 30C35 8 33 73 54 41S74 55 90 29M13 60C35 38 33 99 54 71S74 85 90 59',6,green),
 sled:line('M13 79H89M22 76V19M42 76V19M68 76V46',7)+rect(52,55,33,9)+rect(52,65,33,8,steel),
 foam:rect(28,17,44,66,ink,10)+repeat(5,i=>line('M32 '+(28+i*10)+'H68',3,steel)),
 decline:line('M15 82H87M23 82V61M75 82V32',6)+line('M17 64L77 38',12,pad)+dot(78,27,8,green),
 parallel:line('M14 84H86M28 84V22H50M62 84V22H84')+line('M28 22H50M62 22H84',9,green)
})
const tools={'decline-ab-bench':'decline','ab-wheel-roller':'abwheel',barbell:'bar','ez-bar':'ez','trap-bar':'trap',landmine:'anchor',dumbbell:'dumb','adjustable-bench':'angle',plate:'plate',kettlebell:'bell','pull-up-bar':'high','dip-bars':'parallel',trx:'trx','resistance-band':'band','medicine-ball':'ball','battle-ropes':'waves','plyo-box':'box',sled:'sled','stability-ball':'ball',bosu:'bosu',mat:'mat','foam-roller':'foam'}
const shapes={}
function add(names,tubes,cushions,grips,pins){
 for(const name of names.split(' '))shapes[name]={tubes,cushions,grips,pins}
}
add('horizontal-bench-plate super-fly-plate','M42 140V31L93 45V69M66 140V108H142V140','M40 103H151','M80 70H110','load:47,34 bench:112,103 grip:96,70')
add('flat-bench-station incline-bench-station','M47 140V22M29 44H77M48 73H92M65 140V108H146V140','M40 104H152','M29 44H76','rack:46,44 bar:74,44 rail:83,73')
add('decline-press-machine wide-chest-plate chest-back-plate','M45 142V23L122 56V78M82 141V103','M52 52L69 102H101','M111 76H138','load:46,26 seat:82,116 grip:123,76')
add('pec-fly-machine pec-fly-handle lateral-raise-machine lateral-raise-facing lateral-raise-plate','M45 141V24H145V86M80 142V106','M63 54V103H102M122 60V86','M143 61V84','pin:23,95 load:47,28 seat:80,119 pads:122,71 roller:122,71 stop:94,24 grip:143,70')
add('front-pulldown-plate wide-pulldown-plate high-row-machine','M149 143V22H82M78 141V104M118 141V86','M57 104H102M100 83H118','M48 35L68 22H100L120 35','load:149,33 high:81,22 grip:81,22 pads:111,83 seat:78,119')
add('seated-row-cable','M32 141V107H117M139 141L115 85M81 63H159','M31 106H78','M70 50L82 63L70 78M119 93L141 127','pin:161,95 feet:129,109 clip:82,63')
add('dy-row-plate mid-row-rocking','M150 139L134 59M103 141V58M70 141V97','M52 97H88M103 49V80','M133 47V73M102 132H135','load:144,112 pin:23,95 grip:133,60 chest:103,67 seat:70,109 feet:120,132')
add('t-bar-machine iso-t-bar-plate','M30 141L100 64L144 141M37 139L151 48','M78 83L103 59','M26 112L47 137M116 59L132 80','load:148,50 feet:36,122 grip:124,68 chest:91,70')
add('assisted-machine captains-chair','M53 141V19H130M53 66H116M54 101H111','M78 99H111M62 66H91','M77 19H146M101 66H119M126 128H159','pin:23,95 high:112,19 dual:111,66 kneel:92,99 feet:143,128 pivot:78,66 grip:111,66')
add('roman-chair glute-ham-plate','M28 140L107 57L151 140M54 140L103 80','M84 77L108 53M34 99H56','M20 113L40 139','roller:48,99 feet:30,126 pads:96,65 load:132,103')
add('shrug-plate squat-high-pull-plate squat-lunge-plate belt-squat-plate hack-deadlift-shrug','M54 142L24 61H57M139 142L169 61H136','M62 136H131','M48 61H69M120 61H143','load:32,87 grip:66,61 feet:97,136')
add('biceps-machine biceps-back biceps-plate preacher-bench triceps-machine glute-kneeling glute-kickback','M118 139V65M76 140V106','M59 106H95M102 55L132 74','M141 39L150 60','load:123,116 pin:23,95 grip:146,49 pivot:117,64 chest:117,64 seat:76,117 kneel:77,106 ez:146,49')
add('seated-dip dip-plate gripper-plate','M71 142V102M139 142L124 74','M51 42V102H93M93 91H111','M83 72H138','load:138,113 pin:23,95 seat:71,117 grip:112,72 pads:104,91')
add('pullover-machine triceps-overhead ab-machine ab-oblique-plate neck-plate','M48 140V23H117L137 61M80 141V104','M64 54V103H108M120 122H146M109 47V68','M136 45V68','load:52,26 pin:23,95 seat:80,116 pivot:109,57 roller:135,122 grip:136,58 bar:136,58 back:64,69')
add('hack-squat-machine v-squat-plate pendulum-machine','M25 142L130 18M72 142L160 38M130 18L160 38','M84 89L121 45L94 27','M16 96L64 139','load:141,45 shoulder:102,33 feet:37,114')
add('lying-leg-curl-machine lying-leg-curl-plate kneeling-leg-curl-plate nordic-plate','M52 142V78H139V142M137 78L156 47','M45 72L86 62L126 78M140 45H166','M36 78L44 94','pin:23,95 load:142,91 roller:154,45 kneel:86,63 pivot:50,73 grip:39,88')
add('hip-thrust','M34 138V108H116M138 138L114 89','M30 105H79M26 57L39 85','M119 95L136 127M49 88Q67 98 86 82','load:68,105 feet:129,113 back:34,70 belt:70,91')
add('standing-calf','M137 141V28H83','M79 28H117','M112 130H155M91 50H114','load:138,69 shoulder:95,28 feet:136,130 grip:101,50')
add('seated-calf tibia-plate','M137 141V80H83M58 141V95','M79 80H117M39 95H72','M112 130H155','load:136,100 pads:95,80 feet:136,130')
add('torso-rotation torso-kneeling low-back-extension-machine','M130 135V58M86 140V103','M69 103H106M115 57H142M58 62V94','M113 45H142','pin:23,95 chest:126,57 grip:126,45 stop:86,122 kneel:88,103 back:58,78')
add('elliptical-machine','M54 143V22H77M51 113H152M119 113L91 19','M101 108H139','M91 19L97 39','start:54,31 feet:119,108 grip:94,29')
add('stepper-machine stair-machine','M54 143V22H77M54 61H116L147 127','M68 102H99M110 125H140','M78 61H115','start:54,31 feet:119,125 grip:93,61')
add('ski-machine','M54 143V22H122M122 22V67','','M109 67H138','grip:124,67 dial:68,111')

function profile(m,steps){
 const family={
 'chest-press':'press','chest-press-converging':'press','bench-plate':'press','incline-press-machine':'incline','super-incline-plate':'incline',
 'shoulder-press-machine':'over','shoulder-press-converging':'over','shoulder-press-plate':'over',
 'lat-pulldown-machine':'lat','lat-pulldown-fixed':'lat','row-machine':'row','row-diverging':'row','row-plate':'row','low-row-plate':'row',
 'leg-extension-machine':'extension','leg-extension-plate':'extension','seated-leg-curl-machine':'curl',
 'leg-press-seated':'horizontal','calf-extension':'horizontal','leg-press-machine':'sled','squat-press-plate':'sled',
 'cable-machine':'cable','power-rack':'rack','smith-machine':'smith','treadmill-machine':'run',
 'upright-bike-machine':'bike','spin-bike-machine':'bike','air-bike-machine':'bike','recumbent-bike-machine':'recumbent',
 'rower-machine':'rower','adductor':'inner','abductor':'outer'
 }[m]
 if(tools[m])return `<svg class="setup-map" viewBox="0 0 316 122" role="img" aria-label="${EQ[m].zh}"><rect width="316" height="122" rx="16" fill="#edf7f4"/><g transform="translate(20 1) scale(1.2)" stroke-linejoin="round" stroke-linecap="round" fill="none">${drawings[tools[m]]}</g><text x="151" y="58" font-size="13" font-weight="700" fill="#174e47">${EQ[m].zh.split('（')[0].slice(0,12)}</text><text x="151" y="80" font-size="11" fill="#52716b">器材示意</text></svg>`
 if(!family&&!shapes[m])return ''
 const icons={},place=(k,x,y)=>{icons[k]=[x,y]}
 let art=''
 const tube=d=>{art+=line(d,8,ink)+line(d,2,steel)}
 const cushion=d=>{art+=line(d,14,pad)+line(d,5,'#4c686c')}
 const hit=d=>{art+=line(d,9,green)}
 const shaft=(x,y)=>{art+=wheel(x,y,14)+dot(x,y,4);place('load',x,y)}
 const load=steps.some(s=>kind(m,s)==='load')
 function stack(x){
  tube('M'+x+' 141V29')
  art+=repeat(8,j=>rect(x-14,83+j*7,28,6,ink,1.5))+dot(x+5,93,3)
  place('pin',x+5,93)
 }
 function seat(x,y,back=true){
  tube('M'+x+' 143V'+y)
  if(back){cushion('M'+(x-16)+' '+(y-10)+'l-9 -45');place('back',x-21,y-33)}
  cushion('M'+(x-15)+' '+y+'h36')
  art+=dot(x,y+12,4);place('seat',x,y+12);place('slide',x,y+12)
 }
 art+='<ellipse cx="94" cy="149" rx="84" ry="8" fill="#d6e9e4"/>'
 tube('M18 143H170')
 if(shapes[m]){
  const {tubes,cushions,grips,pins}=shapes[m]
  tube(tubes)
  if(cushions)cushion(m==='incline-bench-station'?'M46 66L114 104H152':cushions)
  if(grips)hit(grips)
  if(m==='ski-machine')art+=wheel(68,111,24)
  if(m==='elliptical-machine')art+=wheel(51,113,22)
  for(const pin of pins.split(' ')){
   const [k,xy]=pin.split(':'),[x,y]=xy.split(',').map(Number)
   if(!steps.some(s=>kind(m,s)===k))continue
   if(k==='pin')stack(x)
   else if(k==='load')shaft(x,y)
   else {if(k==='start'||k==='stop')art+=dot(x,y,10,ink);place(k,x,y)}
  }
 }else if(['press','incline','over','row','lat','extension','curl','horizontal'].includes(family)){
  const lat=family==='lat',row=family==='row',extension=family==='extension'||family==='curl'
  if(!load)stack(lat||row?157:31)
  seat(lat||row?80:72,96,!lat&&!row)
  if(lat){
   tube('M157 33V15H80');art+=wheel(80,16,7)+line('M80 19V37',2)
   hit('M46 46L62 37H98L114 46');place('high',104,40);place('clip',80,37)
   tube('M114 141V80');cushion('M93 79H113');place('pads',103,79)
  }else if(row){
   tube('M104 140V61M151 135L134 64')
   cushion('M104 50V78');place('chest',104,61)
   hit('M132 54V75');place('grip',132,64)
   if(load)shaft(150,111)
  }else if(extension){
   tube('M101 96L127 122');art+=wheel(101,96,8);place('stop',101,96)
   cushion('M116 122H140');place('roller',128,122)
   hit('M48 88H65');place('grip',54,88)
   if(load)shaft(106,116)
   if(family==='curl'){cushion('M84 80H106');place('pads',95,80)}
  }else if(family==='horizontal'){
   tube('M34 121H153M149 140V81');cushion('M141 73L153 109');place('feet',147,90);hit('M68 109H87');place('grip',80,109)
  }else{
   const h=family==='over'?33:family==='incline'?47:63
   tube('M38 139L49 22L86 22L122 '+h)
   art+=wheel(49,22,8);place('stop',49,22)
   hit('M106 '+h+'H128');place('grip',116,h);place('turn',116,h)
   if(load)shaft(76,22)
  }
 }else if(['inner','outer'].includes(family)){
  stack(28);art+='<g transform="translate(38 10) scale(1.2)">'+drawings[family==='inner'?'inside':'outside']+'</g>'
  cushion('M63 108H133');tube('M98 117V142')
  place('inside',89,59);place('outside',54,70);place('spread',98,100)
  hit('M48 101V117M148 101V117');place('grip',148,110)
 }else if(family==='sled'){
  tube('M32 130L136 26M61 141L157 45')
  cushion('M15 76L34 119L61 126');place('back',23,98)
  cushion('M92 22L144 74');shaft(133,43);place('feet',106,36)
 }else if(family==='cable'){
  stack(38);tube('M38 33V14H108V142')
  art+=wheel(108,55,11)+line('M118 55V85L103 105H133L118 85',3)
  place('pulley',108,55);place('clip',118,87)
 }else if(family==='rack'||family==='smith'){
  tube('M38 142V14H148V142');art+=repeat(10,j=>dot(38,25+j*11,2,white)+dot(148,25+j*11,2,white))
  if(family==='smith')art+=line('M52 20V138M134 20V138',4,steel)
  hit('M38 106H148');place('rail',58,106)
  art+=line('M12 55H174',6)+line('M15 55H29M157 55H171',12,steel)
  place('bar',91,55);place('rack',38,55)
 }else if(family==='run'){
  tube('M145 135L139 43H94M140 49L153 27')
  cushion('M20 129H154');art+=rect(126,19,44,19)+dot(146,29,5,green)+line('M132 38Q102 71 109 88',3,warm)
  place('start',146,29);place('safety',109,88);place('rails',58,129)
 }else if(family==='rower'){
  tube('M18 112H153M35 112V142M146 108V142')
  cushion('M39 103H69');art+=wheel(142,83,26)+line('M139 59L82 70',3);hit('M79 64V76M95 89L108 111')
  place('grip',79,70);place('strap',101,99);place('dial',142,83)
 }else{
  const rec=family==='recumbent'
  tube(rec?'M25 119H145L133 55':'M38 139L80 102L49 42M80 102L129 44V137')
  cushion(rec?'M23 46L36 93H70':'M31 40H65')
  if(m==='air-bike-machine')art+=wheel(133,105,34)
  hit('M115 43H144');art+=rect(122,17,24,16)+dot(134,25,4,green)
  art+=wheel(rec?122:80,101,17)+line(rec?'M122 101L103 110':'M80 101L103 110',4)+line('M94 110H112',5,green)
  place('bike',55,52);place('slide',49,rec?104:40);place('grip',129,43);place('start',134,25);place('strap',103,110);place('feet',103,110)
 }
 const marks=[]
 steps.forEach((s,i)=>{
  const pt=icons[kind(m,s)]
  if(pt&&!marks.some(t=>Math.hypot(t.x-pt[0],t.y-pt[1])<17))marks.push({x:pt[0],y:pt[1],n:i+1,title:s[1]})
 })
 if(!marks.length)art+=`<text x="192" y="84" fill="#315752" font-size="12">機型示意</text>`
 const text=(x,y,t,c,sz=11)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${sz}" font-weight="650">${t}</text>`
 const badge=(x,y,n)=>dot(x,y,9,white)+dot(x,y,7.5,green)+text(x-3.2,y+3.7,n,white)
 const map=marks.map(({x,y,n,title},i)=>{const y2=82+(i-(marks.length-1)/2)*27;return `<g data-step="${n}">${badge(x,y,n)+badge(198,y2,n)+text(212,y2+4,title,ink,Math.min(11,98/title.length))}</g>`}).join('')
 return `<svg class="setup-map" viewBox="0 0 316 164" role="img" aria-label="${EQ[m].zh} 部位示意"><rect width="316" height="164" rx="15" fill="#edf7f4"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${art}${map}</g></svg>`
}
return {part,kind,profile}
})()
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const b=e.target.closest('.diagram-toggle')
 if(!b)return
 const active=b.getAttribute('aria-expanded')==='true'
 b.setAttribute('aria-expanded',!active)
 b.closest('.st')?.classList.toggle('detail-large',!active)
 b.setAttribute('aria-label',(active?'放大':'縮小')+b.dataset.title+'示意圖')
})
// Keep the numbered picture and the selected detail in sync.
if(typeof document!=='undefined')document.addEventListener('click',event=>{
 const marker=event.target.closest('.setup-map [data-step]')
 if(!marker)return
 const panel=marker.closest('.adjust')
 const target=panel.querySelector('[data-part-number="'+marker.dataset.step+'"]')
 if(!target)return
 const button=target.querySelector('.diagram-toggle')
 if(button?.getAttribute('aria-expanded')==='false')button.click()
 target.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 button?.focus({preventScroll:true})
})
