/* 蝴蝶機／反向飛鳥機的教學。圖的畫法和別台不同，所以自己一份 */
window.FLY=(()=>{
/* 姿勢示意圖：正面（手肘、聳肩）、側面（挺胸、肩膀）、手部特寫（握法、手腕） */
const SK='#e2ae8a',SK2='#d39a74',SH='#1da28e',SH2='#16917f',DK='#40595a',PAD='#33504b',OR='#e8552f',HR='#2a2320';
const svg=(w,h,s,al)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${al}"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`;
/* 正面：ang 上臂離身體幾度，up 聳肩 */
function front(ang,o={}){
 const up=o.up||0,sy=74-up,sx=33,L=47,r=ang*Math.PI/180;let a='';
 for(const k of [-1,1]){const S=[110+k*sx,sy],E=[S[0]+k*L*Math.sin(r),S[1]+L*Math.cos(r)],H=[E[0]-k*5,E[1]-5];
  a+=`<path d="${o.vert?`M${H[0]} ${H[1]-24}V${H[1]+24}`:`M${H[0]-15} ${H[1]}H${H[0]+15}`}" stroke="${DK}" stroke-width="9"/><path d="M${S}L${E}" stroke="${SK2}" stroke-width="19"/><path d="M${S}L${S[0]+(E[0]-S[0])*.5} ${S[1]+(E[1]-S[1])*.5}" stroke="${SH}" stroke-width="23"/><path d="M${E}L${H}" stroke="${SK}" stroke-width="19"/><rect x="${H[0]-11}" y="${H[1]-10}" width="22" height="20" rx="8" fill="${SK}"/><path d="M${H[0]-5.500} ${H[1]-7}v13M${H[0]} ${H[1]-7}v13M${H[0]+5.500} ${H[1]-7}v13" stroke="${SK2}" stroke-width="1.600"/>`}
 let ex='';
 if(o.arc){const S=[143,sy],q=t=>[S[0]+36*Math.sin(t),S[1]+36*Math.cos(t)];ex=`<path d="M${S}V${sy+50}" stroke="${OR}" stroke-width="2.500" stroke-dasharray="1 6"/><path d="M${q(0)}A36 36 0 0 0 ${q(r)}" stroke="${OR}" stroke-width="3.500"/>`}
 if(o.up)ex+=`<path d="M62 ${sy+4}V${sy-22}m-7 8l7-8 7 8M158 ${sy+4}V${sy-22}m-7 8l7-8 7 8" stroke="${OR}" stroke-width="4"/>`;
 if(o.down)ex+=`<path d="M58 ${sy-34}v24m-7-8l7 8 7-8M162 ${sy-34}v24m-7-8l7 8 7-8" stroke="#0d7a6f" stroke-width="4"/>`;
 let zn='';if(o.zone)for(const k of [-1,1]){const q=t=>`${110+k*33+k*70*Math.sin(t*Math.PI/180)} ${sy+70*Math.cos(t*Math.PI/180)}`;zn+=`<path d="M${110+k*33} ${sy}L${q(45)}A70 70 0 0 ${k>0?0:1} ${q(70)}Z" fill="#5cc9b1"/>`}
 return svg(220,178,`${zn}<rect x="76" y="34" width="68" height="150" rx="16" fill="${PAD}"/><path d="M110 58V${sy-4}" stroke="${SK2}" stroke-width="19"/><path d="M${110-sx} ${sy-9}Q110 ${sy-13-up*.2} ${110+sx} ${sy-9}Q${110+sx+4} ${sy+20} ${110+sx-7} ${sy+52}L${110+sx-9} 190H${110-sx+9}L${110-sx+7} ${sy+52}Q${110-sx-4} ${sy+20} ${110-sx} ${sy-9}Z" fill="${SH2}" stroke="${SH2}" stroke-width="8"/>
 <path d="M107 ${sy+3}H88Q80 ${sy+18} 88 ${sy+28}Q99 ${sy+33} 107 ${sy+26}ZM113 ${sy+3}H132Q140 ${sy+18} 132 ${sy+28}Q121 ${sy+33} 113 ${sy+26}Z" fill="${OR}" opacity="${o.no?.25:.95}"/>
 <circle cx="110" cy="38" r="21" fill="${SK}"/><path d="M89 36Q90 13 110 13T131 36Q122 28 110 28T89 36Z" fill="${HR}"/>${a}${ex}`,o.al||'正面示意圖')}
/* 側面：good 挺胸貼背；slump 駝背；reach 推到底時肩膀跑出去 */
function side(k,o={}){
 const g=k!=='slump',end=o.end,S=k==='slump'?[122,86]:k==='reach'?[112,80]:k==='deep'?[128,82]:[138,80],H=end?[k==='reach'?30:50,96]:k==='deep'?[128,104]:[90,104],hd=k==='slump'?[104,44]:[S[0]-2,37];
 const E=end?[(S[0]+H[0])/2+2,(S[1]+H[1])/2+7]:k==='deep'?[172,110]:[S[0]+6,H[1]+4];
 const torso=k==='slump'?`M118 70Q152 74 163 112Q168 150 152 190H112Q118 150 106 118Q98 90 118 70Z`:k==='reach'?`M104 62Q142 62 158 98Q164 140 158 190H116Q114 150 100 120Q88 90 104 62Z`:`M128 60Q160 60 161 84Q158 130 162 190H118Q120 150 108 120Q98 92 128 60Z`;
 const chest=k==='slump'?`M112 88Q104 100 111 116`:k==='reach'?`M99 88Q94 102 104 118`:`M111 86Q102 102 112 120`;
 return svg(220,178,`<path d="M177 190L174 40" stroke="${PAD}" stroke-width="28"/><path d="M${hd[0]+5} ${hd[1]+14}L${S[0]-(g?2:4)} ${S[1]-12}" stroke="${SK2}" stroke-width="19"/><path d="${torso}" fill="${SH2}"/><path d="${chest}" stroke="${OR}" stroke-width="12" opacity="${g&&k!=='reach'?1:.3}"/>
 <circle cx="${hd[0]}" cy="${hd[1]}" r="21" fill="${SK}"/><path d="M${hd[0]-12} ${hd[1]-17}A21.500 21.500 0 1 1 ${hd[0]+9} ${hd[1]+19}Q${hd[0]+5} ${hd[1]-6} ${hd[0]-12} ${hd[1]-17}Z" fill="${HR}"/>
 <path d="M${H[0]+4} ${H[1]-70}L${H[0]} ${H[1]+20}" stroke="${DK}" stroke-width="9"/><path d="M${S}L${E}L${H}" stroke="#fff" stroke-width="24"/><path d="M${S}L${E}L${H}" stroke="${SK}" stroke-width="18"/><path d="M${S}L${S[0]+(E[0]-S[0])*.5} ${S[1]+(E[1]-S[1])*.5}" stroke="${SH}" stroke-width="23"/><circle cx="${H[0]}" cy="${H[1]}" r="11" fill="${SK}"/>${o.line?`<path d="M100 58V150" stroke="${k==='deep'?'#c32f22':'#0d7a6f'}" stroke-width="3" stroke-dasharray="1 7"/>`:''}${o.x||''}`,o.al||'側面示意圖')}
/* 手部特寫：往左推。bent 手腕往後折；nothumb 拇指沒繞過去 */
function hand(k,o={}){
 const b=k==='bent',rot=b?34:0,th=k!=='nothumb';
 return svg(220,150,`<path d="M225 78H132" stroke="${SK}" stroke-width="42"/><g transform="rotate(${rot} 122 78)"><rect x="74" y="50" width="58" height="55" rx="20" fill="${SK}"/><circle cx="78" cy="76" r="17" fill="${DK}"/><circle cx="78" cy="76" r="7" fill="#7f9897"/><path d="M104 54Q74 40 57 56Q47 68 53 84" stroke="${SK}" stroke-width="17"/><path d="M100 62Q78 50 66 62" stroke="${SK2}" stroke-width="2"/>${th?`<path d="M108 98Q84 116 64 100" stroke="${SK2}" stroke-width="16"/>`:`<path d="M106 58Q88 34 66 32" stroke="${SK2}" stroke-width="15"/>`}</g>
 <path d="${b?'M206 78H126L92 40':'M206 78H92'}" stroke="${b?'#c32f22':'#0d7a6f'}" stroke-width="3.500" stroke-dasharray="1 8"/>`,o.al||'手部特寫')}

/* 背面：肩胛骨在哪、往哪放 */
function blade(){let a='';for(const k of [-1,1]){const x=v=>110+k*v;a+=`<path d="M${x(33)} 76L${x(66)} 102" stroke="${SK2}" stroke-width="19"/><path d="M${x(33)} 76L${x(51)} 90" stroke="${SH}" stroke-width="23"/><path d="M${x(13)} 82L${x(33)} 84L${x(20)} 114Z" fill="#c8f0e5" stroke="#c8f0e5" stroke-width="7"/><path d="M${x(29)} 90L${x(15)} 118M${x(16)} 106L${x(15)} 118L${x(25)} 112" stroke="${OR}" stroke-width="4"/>`}
 return svg(220,150,`<path d="M110 58V72" stroke="${SK2}" stroke-width="19"/><path d="M77 65Q110 60 143 65Q147 94 136 126L134 190H86L84 126Q73 94 77 65Z" fill="${SH2}" stroke="${SH2}" stroke-width="8"/>${a}<circle cx="110" cy="36" r="21" fill="${HR}"/><path d="M103 57H117" stroke="${SK2}" stroke-width="6"/><path d="M168 66L140 86" stroke="#0f2e2c" stroke-width="2"/><text x="162" y="60" font-size="12" font-weight="700" fill="#0f2e2c">肩胛骨</text><text x="4" y="142" font-size="11" fill="#0f2e2c">從背後看</text>`,'從背後看：兩片肩胛骨往中間、往下放')}

/* 從上面看：p 0=起點 1=推到底（往上是前方） */
function topv(p){let a='';for(const k of [-1,1]){const S=[110+k*31,132],E=p?[110+k*41,96]:[110+k*66,140],H=p?[110+k*43,56]:[110+k*62,98];
 a+=`<path d="M${H[0]-13} ${H[1]}H${H[0]+13}" stroke="${DK}" stroke-width="9"/><path d="M${S}L${E}" stroke="${SK2}" stroke-width="18"/><path d="M${S}L${S[0]+(E[0]-S[0])*.55} ${S[1]+(E[1]-S[1])*.55}" stroke="${SH}" stroke-width="22"/><path d="M${E}L${H}" stroke="${SK}" stroke-width="16"/><circle cx="${H[0]}" cy="${H[1]}" r="10" fill="${SK}"/>`;
 a+=p?`<path d="M${110+k*70} 62V98m-7-8l7 8 7-8" stroke="${OR}" stroke-width="4"/>`:`<path d="M${H[0]} 78V44m-7 8l7-8 7 8" stroke="${OR}" stroke-width="4"/>`}
 return svg(220,176,`<path d="M70 160H150" stroke="${PAD}" stroke-width="18"/>${a}<rect x="74" y="116" width="72" height="34" rx="17" fill="${SH2}"/><path d="M84 121Q110 110 136 121" stroke="${OR}" stroke-width="8"/><circle cx="110" cy="136" r="19" fill="${HR}"/><path d="M103 117Q110 110 117 117" stroke="${SK}" stroke-width="5"/>`,p?'從上面看，推到底':'從上面看，起點')}

/* 蝴蝶機／反向飛鳥機的示意圖。顏色、svg()、side()、hand() 來自 pose.js */
const FD=Math.PI/180;
/* 從正上方看，臉朝上。a 上臂角度：0=身體正側邊、90=正前方、負=跑到身體後面；b 手肘彎度；o.rear 練後肩（椅墊在前面） */
const armTop=(a,b,k)=>{const S=[130+k*30,122],E=[S[0]+k*42*Math.cos(a*FD),S[1]-42*Math.sin(a*FD)],H=[E[0]+k*40*Math.cos((a+b)*FD),E[1]-40*Math.sin((a+b)*FD)];return[S,E,H]};
function flyTop(a,o={}){
 const b=o.b??22,R=o.rear;let arms='',path='';
 for(const k of [-1,1]){const [S,E,H]=armTop(a,b,k),m=[S[0]+(E[0]-S[0])*.55,S[1]+(E[1]-S[1])*.55];
  arms+=`<path d="M${S}L${E}" stroke="${SK2}" stroke-width="17"/><path d="M${S}L${m}" stroke="${SH}" stroke-width="21"/><path d="M${E}L${H}" stroke="${SK}" stroke-width="15"/>${R?(()=>{const g=Math.atan2(H[1]-S[1],H[0]-S[0])+Math.PI/2,x=15*Math.cos(g),y=15*Math.sin(g);return `<path d="M${H[0]-x} ${H[1]-y}L${H[0]+x} ${H[1]+y}" stroke="${DK}" stroke-width="8"/><circle cx="${H[0]}" cy="${H[1]}" r="8" fill="${SK}"/>`})():`<circle cx="${H[0]}" cy="${H[1]}" r="10" fill="${SK}"/><circle cx="${H[0]}" cy="${H[1]}" r="5" fill="${DK}"/>`}`;
  if(R)arms+=`<circle cx="${S[0]+k*3}" cy="${S[1]+5}" r="8" fill="${OR}"/>`;
  if(o.palm){const g=Math.atan2(H[1]-E[1],H[0]-E[0])-k*Math.PI/2,c=Math.cos(g),n=Math.sin(g),P=[H[0]+c*o.palm,H[1]+n*o.palm],z=q=>`${P[0]-10*Math.cos(g+q)} ${P[1]-10*Math.sin(g+q)}`;arms+=`<path d="M${H[0]+c*15} ${H[1]+n*15}L${P}M${z(.6)}L${P}L${z(-.6)}" stroke="#0d7a6f" stroke-width="4.500"/>`}
  if(o.cmp){const [,e,h]=armTop(a,22,k);path+=`<path d="M${S}L${e}L${h}" stroke="#0d7a6f" stroke-width="6"/>`}
  if(o.path){const [f,t]=o.path,p=[...Array(13)].map((_,i)=>{const h=armTop(f+(t-f)*i/12,b,k)[2];return h.map(v=>v.toFixed(1))}),n=p[12],q=p[11],g=Math.atan2(n[1]-q[1],n[0]-q[0]),z=s=>`${(n[0]-10*Math.cos(g+s)).toFixed(1)} ${(n[1]-10*Math.sin(g+s)).toFixed(1)}`;path+=`<path d="M${p.join('L')}" stroke="${OR}" stroke-width="3.500" stroke-dasharray="1 7"/><path d="M${z(.6)}L${n}L${z(-.6)}" stroke="${OR}" stroke-width="4"/>`}}
 return svg(260,o.h||168,`<path d="${R?'M114 98H146':'M92 150H168'}" stroke="${PAD}" stroke-width="16"/>${o.lim?'<path d="M4 122H256" stroke="#c32f22" stroke-width="2.500" stroke-dasharray="7 7"/>':''}${path}${arms}<rect x="94" y="106" width="72" height="32" rx="16" fill="${SH2}"/>${R?'':`<path d="M103 110Q130 101 157 110" stroke="${OR}" stroke-width="8"/>`}<circle cx="130" cy="124" r="18" fill="${HR}"/><path d="M123 106Q130 99 137 106" stroke="${SK}" stroke-width="5"/>${o.x||''}`,o.al||'從正上方看手臂的位置')}
/* 正面（練胸）或背面（練後肩），兩手張開。d 手比肩膀低幾度，負=比肩膀高 */
function wide(d,o={}){
 const B=o.back,up=o.up||0,sy=76-up;let a='';
 for(const k of [-1,1]){const S=[130+k*33,sy],p=n=>[S[0]+k*n*Math.cos(d*FD),S[1]+n*Math.sin(d*FD)],E=p(38),H=p(76);
  a+=`<path d="M${H[0]+k*4} 4L${H[0]} ${H[1]+(B?0:22)}" stroke="${DK}" stroke-width="8"/>${B&&!o.bl?`<path d="M${H[0]} ${H[1]+18}V${H[1]+42}" stroke="${DK}" stroke-width="11"/>`:''}${o.bl?`<path d="M${H[0]} ${H[1]}V${H[1]+22}" stroke="${DK}" stroke-width="8"/>`:''}<path d="M${S}L${E}L${H}" stroke="${SK2}" stroke-width="18"/><path d="M${S}L${p(22)}" stroke="${SH}" stroke-width="23"/><circle cx="${H[0]}" cy="${H[1]}" r="10.500" fill="${SK}"/>${B&&!o.bl?`<circle cx="${H[0]}" cy="${H[1]}" r="4.500" fill="${DK}"/>`:''}`;
  if(B&&!o.bl)a+=`<circle cx="${S[0]+k*2}" cy="${sy}" r="9.500" fill="${OR}" opacity="${o.no?.3:1}"/>`;
  if(o.up)a+=`<path d="M${130+k*52} ${sy-14}v-22m-7 8l7-8 7 8" stroke="${OR}" stroke-width="4"/>`;
  if(o.down)a+=`<path d="M${130+k*50} 28v24m-7-8l7 8 7-8" stroke="#0d7a6f" stroke-width="4"/>`;
  if(o.bl)a+=`<path d="M${130+k*13} ${sy+4}L${130+k*31} ${sy+7}L${130+k*18} ${sy+38}Z" fill="#c8f0e5" stroke="#c8f0e5" stroke-width="6"/><path d="M${130+k*27} ${sy+11}L${130+k*15} ${sy+36}m${k*1} -12L${130+k*15} ${sy+36}l${k*10} -5" stroke="${OR}" stroke-width="4"/>`;
  if(o.pinch)a+=`<path d="M${130+k*10} ${sy+8}L${130+k*27} ${sy+10}L${130+k*13} ${sy+38}Z" fill="#c8f0e5" stroke="#c8f0e5" stroke-width="5"/><path d="M${130+k*34} ${sy+26}H${130+k*15}m${k*7}-6l${-k*7} 6 ${k*7} 6" stroke="${OR}" stroke-width="3.500"/>`}
 return svg(260,176,`${B?'':`<rect x="96" y="36" width="68" height="150" rx="16" fill="${PAD}"/>`}${o.line?`<path d="M6 ${sy}H254" stroke="#0d7a6f" stroke-width="2.500" stroke-dasharray="1 7"/>`:''}<path d="M130 58V${sy-4}" stroke="${SK2}" stroke-width="19"/><path d="M97 ${sy-9}Q130 ${sy-13} 163 ${sy-9}Q167 ${sy+20} 156 ${sy+52}L154 190H106L104 ${sy+52}Q93 ${sy+20} 97 ${sy-9}Z" fill="${SH2}" stroke="${SH2}" stroke-width="8"/>${B?'':`<path d="M127 ${sy+3}H108Q100 ${sy+18} 108 ${sy+28}Q119 ${sy+33} 127 ${sy+26}ZM133 ${sy+3}H152Q160 ${sy+18} 152 ${sy+28}Q141 ${sy+33} 133 ${sy+26}Z" fill="${OR}" opacity="${o.no||o.part?.25:.95}"/>${o.part==='up'?`<path d="M127 ${sy+3}H108Q104 ${sy+10} 104 ${sy+14}H127ZM133 ${sy+3}H152Q156 ${sy+10} 156 ${sy+14}H133Z" fill="${OR}"/>`:o.part==='low'?`<path d="M127 ${sy+16}H104Q105 ${sy+24} 108 ${sy+28}Q119 ${sy+33} 127 ${sy+26}ZM133 ${sy+16}H156Q155 ${sy+24} 152 ${sy+28}Q141 ${sy+33} 133 ${sy+26}Z" fill="${OR}"/>`:''}`}<circle cx="130" cy="38" r="21" fill="${B?HR:SK}"/>${B?'':`<path d="M109 36Q110 13 130 13T151 36Q142 28 130 28T109 36Z" fill="${HR}"/>`}${a}${o.x||''}`,o.al||(B?'從背後看手臂高度':'正面看手臂高度'))}
/* 面向椅墊坐（練後肩）的側面，臉朝左。k good／lean 往後倒／hunch 駝背 */
function rearSide(k){
 const L=k==='lean',U=k==='hunch',r=L?15*FD:0,rot=(x,y)=>[140+(x-140)*Math.cos(r)-(y-190)*Math.sin(r),190+(x-140)*Math.sin(r)+(y-190)*Math.cos(r)],S=U?[122,86]:rot(138,80),H=[34,84],E=[(S[0]+H[0])/2+3,(S[1]+H[1])/2+8];
 const hd=U?[102,46]:[136,37],to=U?'M118 70Q152 74 163 112Q168 150 152 190H112Q118 150 110 118Q100 90 118 70Z':'M128 60Q160 60 161 84Q158 130 162 190H118Q120 150 112 120Q104 92 128 60Z';
 return svg(220,178,`<path d="M99 100V168" stroke="${PAD}" stroke-width="24"/><path d="M99 180V190" stroke="${DK}" stroke-width="9"/><g transform="rotate(${L?15:0} 140 190)"><path d="M${hd[0]+5} ${hd[1]+14}L${U?118:136} ${U?74:68}" stroke="${SK2}" stroke-width="19"/><path d="${to}" fill="${SH2}"/><circle cx="${hd[0]}" cy="${hd[1]}" r="21" fill="${SK}"/><path d="M${hd[0]-12} ${hd[1]-17}A21.500 21.500 0 1 1 ${hd[0]+9} ${hd[1]+19}Q${hd[0]+5} ${hd[1]-6} ${hd[0]-12} ${hd[1]-17}Z" fill="${HR}"/></g>
 <path d="M38 14L34 88" stroke="${DK}" stroke-width="9"/><path d="M34 104V128" stroke="${DK}" stroke-width="12"/><path d="M${S}L${E}L${H}" stroke="#fff" stroke-width="23"/><path d="M${S}L${E}L${H}" stroke="${SK}" stroke-width="17"/><path d="M${S}L${S[0]+(E[0]-S[0])*.5} ${S[1]+(E[1]-S[1])*.5}" stroke="${SH}" stroke-width="22"/><circle cx="${S[0]+5}" cy="${S[1]}" r="9" fill="${OR}" opacity="${k==='good'?1:.3}"/><circle cx="${H[0]}" cy="${H[1]}" r="11" fill="${SK}"/><circle cx="${H[0]}" cy="${H[1]}" r="4.500" fill="${DK}"/>${L?`<path d="M106 40Q128 14 160 22m-10-7l10 7-7 9" stroke="${OR}" stroke-width="4"/>`:''}`,'面向椅墊坐的側面')}

/* 全身側面，看得到椅子、腿、腳。R=1 面向椅墊跨坐，0=背靠椅墊（夾到中間時） */
function fullSide(R){
 const leg=(c,dx,dy)=>`<path d="M${148+dx} ${172+dy}L${88+dx} ${178+dy}L${92+dx} ${238+dy}" stroke="${c}" stroke-width="24"/><path d="M${92+dx} ${243+dy}H${70+dx}" stroke="${HR}" stroke-width="14"/>`,P='#2d5c58',P2='#234a47';
 const S=[138,80],H=R?[34,84]:[50,98],E=[(S[0]+H[0])/2+2,(S[1]+H[1])/2+8];
 return svg(230,262,`<path d="M20 254H214" stroke="#9fc4ba" stroke-width="3"/>${R?leg(P2,-12,-5):''}
 <path d="M138 205V250M112 250H166" stroke="${DK}" stroke-width="10"/><path d="M${R?104:118} 194H172" stroke="${PAD}" stroke-width="17"/>
 ${R?`<path d="M99 100V166" stroke="${PAD}" stroke-width="24"/><path d="M99 178V194" stroke="${DK}" stroke-width="9"/>`:`<path d="M177 178L174 40" stroke="${PAD}" stroke-width="28"/>`}
 <path d="M${S[0]+3} 51L${S[0]-3} 68" stroke="${SK2}" stroke-width="19"/><path d="M128 60Q160 60 161 84Q158 130 163 182H122Q120 150 ${R?'112 120Q104 92':'108 120Q98 92'} 128 60Z" fill="${SH2}"/>${R?'':`<path d="M111 86Q102 102 112 120" stroke="${OR}" stroke-width="12"/>`}
 ${leg(P,0,0)}<circle cx="136" cy="37" r="21" fill="${SK}"/><path d="M124 20A21.500 21.500 0 1 1 145 56Q141 31 124 20Z" fill="${HR}"/>
 <path d="M${H[0]+4} 6L${H[0]} ${H[1]+(R?4:24)}" stroke="${DK}" stroke-width="9"/>${R?`<path d="M34 104V128" stroke="${DK}" stroke-width="12"/>`:''}<path d="M${S}L${E}L${H}" stroke="#fff" stroke-width="24"/><path d="M${S}L${E}L${H}" stroke="${SK}" stroke-width="17"/><path d="M${S}L${S[0]+(E[0]-S[0])*.5} ${S[1]+(E[1]-S[1])*.5}" stroke="${SH}" stroke-width="22"/><circle cx="${H[0]}" cy="${H[1]}" r="11" fill="${SK}"/>${R?`<circle cx="34" cy="84" r="4.500" fill="${DK}"/><circle cx="143" cy="80" r="9" fill="${OR}"/>`:''}`,R?'面向椅墊，兩腿跨在椅子兩邊，腳踩地，胸口貼住椅墊':'屁股坐到底，背貼椅墊，腳踩地')}
/* 從正上方看兩腿怎麼跨 */
function straddle(){let a='';for(const k of [-1,1])a+=`<path d="M${115+k*17} 176L${115+k*44} 112" stroke="#2d5c58" stroke-width="25"/><path d="M${115+k*46} 104V82" stroke="${HR}" stroke-width="16"/>`;
 return svg(230,262,`<path d="M115 140V206" stroke="#8fb9ae" stroke-width="40"/>${a}<path d="M100 151H130" stroke="#0f2e2c" stroke-width="18"/>${[-1,1].map(k=>`<path d="M${115+k*34} 178L${115+k*30} 122L${115+k*24} 70" stroke="${SK}" stroke-width="15"/><path d="M${115+k*34} 178L${115+k*32} 150" stroke="${SH}" stroke-width="20"/>`).join('')}<path d="M115 40V138" stroke="#0f2e2c" stroke-width="2"/><text x="115" y="32" font-size="20" font-weight="700" fill="#0f2e2c" text-anchor="middle">椅墊</text><path d="M115 222V240" stroke="#0f2e2c" stroke-width="2"/><text x="115" y="258" font-size="20" font-weight="700" fill="#0f2e2c" text-anchor="middle">椅子</text><rect x="76" y="162" width="78" height="38" rx="19" fill="${SH2}"/><circle cx="115" cy="182" r="21" fill="${HR}"/><path d="M107 162Q115 154 123 162" stroke="${SK}" stroke-width="5"/>`,'從正上方看，兩腿在椅子兩邊')}
/* 握法：整支握把都畫出來。v=抓直的（從側面看，大拇指在上）、h=抓橫的（從自己眼睛看，手背朝上） */
function gripPic(t){const T=(x,y,s,c='#0f2e2c',z=17,an='start')=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${c}" text-anchor="${an}">${s}</text>`,on='#2f4a4b',off='#a9bdb9';
 if(t==='v')return svg(230,200,`<path d="M92 4V58" stroke="${DK}" stroke-width="12"/><path d="M92 50H36" stroke="${off}" stroke-width="17"/><path d="M92 74V172" stroke="${on}" stroke-width="19"/><path d="M236 122H128" stroke="${SK}" stroke-width="42"/><rect x="70" y="92" width="70" height="62" rx="22" fill="${SK}"/><path d="M76 108H112M74 123H112M76 138H112" stroke="${SK2}" stroke-width="3"/><path d="M132 102Q112 80 80 88" stroke="${SK2}" stroke-width="16"/>${T(24,84,'橫的')}${T(28,190,'直的')}${T(112,74,'大拇指在上')}`,'右手抓直的那一段，大拇指在上面繞過去');
 return svg(230,200,`<path d="M184 4V62" stroke="${DK}" stroke-width="12"/><path d="M184 86V142" stroke="${off}" stroke-width="17"/><path d="M176 70H34" stroke="${on}" stroke-width="19"/><path d="M98 206V112" stroke="${SK}" stroke-width="42"/><rect x="64" y="54" width="70" height="66" rx="22" fill="${SK}"/><path d="M82 57V80M99 55V80M116 57V80" stroke="${SK2}" stroke-width="3"/><path d="M72 112Q46 106 50 84" stroke="${SK2}" stroke-width="15"/>${T(8,36,'橫的')}${T(8,140,'大拇指')}${T(8,162,'在這邊')}${T(182,166,'直的','#0f2e2c',17,'middle')}${T(126,192,'手背朝上')}`,'右手抓橫的那一段，手背朝上、手掌朝下，大拇指在左邊從下面繞過去')}

/* 這台能練的每個部位：最上面的選單＋「跟基本款差在哪」。蝴蝶機和胸推機共用 */
const silh=(hi,lo)=>`<svg viewBox="0 0 80 150"><g fill="#c3d8d1"><circle cx="40" cy="13" r="10"/><path d="M25 27H55Q66 28 67 42L72 82H64L58 50V80L56 146H44L40 92L36 146H24L22 80V50L16 82H8L13 42Q14 28 25 27Z"/></g><g fill="#ffbd7a">${lo||''}</g><g fill="#e8552f">${hi}</g></svg>`;
const BP={chest:'<path d="M26 34H39V51Q28 53 25 46Z M41 34H54L55 46Q52 53 41 51Z"/>',up:'<path d="M26 33H39V40H25.500Z M41 33H54L54.500 40H41Z"/>',low:'<path d="M25.200 44H39V52Q28 54 25 47Z M41 44H54.900L55 47Q52 54 41 52Z"/>',fd:'<path d="M15 33Q19 28 25 30L22 40H14Z M65 33Q61 28 55 30L58 40H66Z"/>',rd:'<path d="M13 35Q18 27 26 30L23 42H13Z M67 35Q62 27 54 30L57 42H67Z"/>',mb:'<path d="M31 38H49L46 58H34Z"/>',ub:'<path d="M26 40H54L49 58H31Z"/>',tri:'<path d="M13 45L20 44L19 58L11 58Z M67 45L60 44L61 58L69 58Z"/>'};
/* m: {id:{n,sub,g(0主要 1偏一點),hi,lo,main,also,base,fig:[[圖,標題,字]…],do,hand,feel,much,more,stop}} */
const partsHTML=(m,cur,extra)=>{const x=m[cur],btn=g=>Object.entries(m).filter(e=>e[1].g===g).map(([k,v])=>`<button data-m="${k}" aria-pressed="${k===cur}">${v.n}${v.sub?`<small>${v.sub}</small>`:''}</button>`).join('');
 return `<div class="pt"><p class="gp">這台可以練</p><div class="row">${btn(0)}</div><p class="gp">也練得到，想加強要換別台</p><div class="row">${btn(2)}</div><p class="gp">改一個地方，可以偏向這裡</p><div class="row">${btn(1)}</div>
 <div class="body">${silh(x.hi,x.lo)}<div><i><span class="dot" style="background:var(--hi)"></span>${x.g===1?'偏向':x.g===2?'想練的':'主要練'}</i><b>${x.main}</b></div><div><i><span class="dot" style="background:var(--lo)"></span>也會練到</i><b>${x.also}</b></div></div>
 ${x.g===2?`<div class="dif"><h2>${x.n}：照「${m[x.base].n}」做就練得到</h2><dl><dt>練得到嗎</dt><dd>${x.here}</dd><dt>怎麼做</dt><dd>${x.how}</dd><dt>有感覺</dt><dd>${x.feel}</dd><dt>椅子</dt><dd>${x.why}</dd><dt>想加強</dt><dd>${x.more}</dd></dl></div>`:x.do?`<div class="dif"><h2>練${x.n}：跟「${m[x.base].n}」只差這裡</h2><div class="duo">${x.fig.map((f,i)=>`<div class="fg${i?' yes':''}">${f[0]}<b>${f[1]}</b>${f[2]}</div>`).join('')}</div><dl><dt>怎麼調</dt><dd>${x.do}</dd><dt>手在哪</dt><dd>${x.hand}</dd><dt>有感覺</dt><dd>${x.feel}</dd><dt>差多少</dt><dd>${x.much}</dd><dt>想練更多</dt><dd>${x.more}</dd>${x.stop?`<dt style="color:var(--bad)">小心</dt><dd>${x.stop}</dd>`:''}</dl></div>`:`<p class="also">${extra[cur]}</p>`}</div>`};


const IMG='https://assets.jhtbrand.co/files/product/b3ca5cd68a8c83f426b3ff741dc55bcc85999a66/?width=1200';
const zoom=(cx,cy,s,t,h=s)=>`<svg viewBox="${cx-s/2} ${cy-h/2} ${s} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="官網照片放大"><rect width="1200" height="1200" fill="#fff"/><image href="${IMG}" width="1200" height="1200"/>${(t||[]).map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e8552f" stroke-width="${s/42}"/>`).join('')}</svg>`;
const tag=(n,pts,tx,ty)=>`<g>${pts.map(([x,y])=>`<path d="M${tx} ${ty}L${x} ${y}" stroke="#0d7a6f" stroke-width="6"/><circle cx="${x}" cy="${y}" r="27" fill="none" stroke="#e8552f" stroke-width="7"/>`).join('')}<circle cx="${tx}" cy="${ty}" r="38" fill="#0d7a6f"/><text x="${tx}" y="${ty+12}">${n}</text></g>`;
const V='3dJzVebHVos';
const fg=(ok,img,t,d)=>`<div class="fg ${ok?'yes':'no'}">${img}<b>${ok?'✓':'✗'} ${t}</b>${d}</div>`;
const good=(h,cap='這樣才對')=>`<div class="big yes"><i class="yy">✓ ${cap}</i>${h}</div>`;
const wt=`<div class="big wh">${zoom(705,775,330,[[711,762,24]],220)}</div>`,knob=`<div class="big wh">${zoom(520,150,420,[[400,190,26],[645,166,26]],190)}</div>`,lever=`<div class="big wh" style="margin-top:10px">${zoom(490,930,420,[[530,965,34]],150)}</div>`;
const sil=d=>`<svg viewBox="0 0 80 150"><g fill="#c3d8d1"><circle cx="40" cy="13" r="10"/><path d="M25 27H55Q66 28 67 42L72 82H64L58 50V80L56 146H44L40 92L36 146H24L22 80V50L16 82H8L13 42Q14 28 25 27Z"/></g>${d}</svg>`;
const leanFwd=(()=>{const r=-20*Math.PI/180,rot=(x,y)=>[140+(x-140)*Math.cos(r)-(y-190)*Math.sin(r),190+(x-140)*Math.sin(r)+(y-190)*Math.cos(r)],S=rot(138,80),H=[46,96],E=[(S[0]+H[0])/2+2,(S[1]+H[1])/2+7];return svg(220,178,`<path d="M177 190L174 40" stroke="${PAD}" stroke-width="28"/><g transform="rotate(-20 140 190)"><path d="M141 51L136 68" stroke="${SK2}" stroke-width="19"/><path d="M128 60Q160 60 161 84Q158 130 162 190H118Q120 150 108 120Q98 92 128 60Z" fill="${SH2}"/><circle cx="136" cy="37" r="21" fill="${SK}"/><path d="M124 20A21.500 21.500 0 1 1 145 56Q141 31 124 20Z" fill="${HR}"/></g><path d="M50 26L46 116" stroke="${DK}" stroke-width="9"/><path d="M${S}L${E}L${H}" stroke="#fff" stroke-width="24"/><path d="M${S}L${E}L${H}" stroke="${SK}" stroke-width="18"/><path d="M${S}L${S[0]+(E[0]-S[0])*.5} ${S[1]+(E[1]-S[1])*.5}" stroke="${SH}" stroke-width="23"/><circle cx="${H[0]}" cy="${H[1]}" r="11" fill="${SK}"/>`,'背離開椅墊往前傾')})();
const SAFE='先讓鐵片完全放好，站在旁邊調。一手扶住握臂，一手拉旋鈕，一次調一邊，手指離轉盤遠一點。';
const LES={
pec:{n:'練胸',sit:'背靠椅墊',main:'胸部',also:'肩膀前面',
 body:sil('<path d="M26 34H39V51Q28 53 25 46Z M41 34H54L55 46Q52 53 41 51Z" fill="#e8552f"/><path d="M15 33Q19 28 25 30L22 40H14Z M65 33Q61 28 55 30L58 40H66Z" fill="#ffbd7a"/>'),
 ask:'肩膀脫臼過、開過刀，或舉手會痛：先問醫師或物理治療師，問過再做。第一次用這台，請現場教練看一次。<br>有心臟病、血壓高沒控制好，或運動時胸口會悶、會頭暈：也先問醫師。',grip:[[337,590],[803,590]],
 steps:[
 {g:'先調機器',t:'選重量',v:wt,s:'把黃色插銷插到最上面第 1 格',d:'今天先學動作，不要急著加。手指和毛巾不要伸進鐵片中間。',c:'做 10 下，手肘的角度都沒有變，才是你拿得動的重量'},
 {t:'兩支握臂的起點',v:knob,s:'拉頭上的黃色旋鈕，兩邊調到同一格',d:SAFE+'坐下後，手在身體前面一點點就抓得到。',c:'兩邊同一格，推推看都不會滑。對照機身的 FLY 標記，刻度與方向依型號而異。每個數字差多少沒有說明，看手的位置就好；不確定就問現場人員',duo:[[1,flyTop(12),'前面一點點','眼角看得到手'],[0,flyTop(-24,{lim:1}),'太後面','要扭身體才抓得到'],[0,flyTop(88),'還在正前方','上一個人練後肩，要轉回兩旁']],vid:[67,82]},
 {t:'椅子高低',v:`<div class="tri">${fg(0,wide(-24,{up:6,no:1}),'椅子太低','手比肩膀高<br>→ 椅子調高')}${fg(1,wide(12,{line:1}),'剛好','手比肩膀低一點')}${fg(0,wide(42,{no:1}),'椅子太高','手掉到肚子旁<br>→ 椅子調低')}</div>`},
 {g:'擺好姿勢',t:'坐滿、背打直',v:good(fullSide(0),'夾到中間時'),s:'屁股坐到底，背打直貼著椅墊',d:'頭抬起來看正前方，雙腳踩平。身體不前傾，也不後仰。不用刻意用力挺胸，不要駝背就好。腳踩不到地，先請現場人員幫忙。',c:'整組做完，背都沒有離開椅墊',bad:[[side('slump',{end:1}),'駝背','肩膀會往前跑'],[leanFwd,'身體往前傾','背離開椅墊，身體會晃']]},
 {t:'上背靠穩，頸部放鬆',v:good(wide(8,{back:1,bl:1}),'從背後看'),s:'開始前放鬆頸肩，讓上背穩定靠墊',d:'開始做以後就不要聳了。圖沒畫椅墊，才看得到背。上背靠穩，肩胛可以跟著上臂平順地移動，不必鎖死。',c:'手臂靠攏時，背部仍有支撐',bad:[[wide(-10,{up:14,no:1}),'聳肩','肩膀靠近耳朵，脖子會痠'],[side('reach',{end:1}),'身體往前衝','背部失去支撐']]},
 {t:'手怎麼握',v:`${good(gripPic('v'),'抓下面直的（圖是右手）')}<div class="duo" style="margin-top:10px"><div class="fg">${flyTop(10,{palm:36})}<b>打開時</b>手掌朝前<br>（綠色箭頭）</div><div class="fg">${flyTop(68,{palm:27})}<b>快夾到中間時</b>兩個手掌面對面</div></div>`,s:'抓下面直的。上面橫的，練胸先不要抓',d:'一次抓一邊，四指包握，拇指從另一側繞回。握把貼穩掌心，手背與前臂大致對齊。抓橫的還是會練到胸，但有些人肩膀前面會夾（這點是教學經驗）。',c:'手背和前臂一直線，手腕沒有折痕',bad:[[hand('bent'),'手腕往後折','手腕會痛'],[hand('nothumb'),'拇指沒繞','手容易滑掉']]},
 {t:'手臂和手肘',v:good(`<div class="tv"><div>${wide(12,{line:1})}<b>從正面看</b>手和手肘比肩膀低一點</div><div>${flyTop(14)}<b>從正上方看</b>手肘彎一點點</div></div>`),s:'手臂張開、離身體遠，手肘彎一點點',d:'這台跟胸推不一樣，手臂本來就要張開。手肘比肩膀低一點，不要高過肩膀，也不要打直鎖死。打開時，手肘尖朝外後方、稍微往下。動作中維持相近的彎曲程度。',c:'脖子是鬆的；手腕與前臂大致對齊',bad:[[wide(-20,{no:1}),'手肘比肩膀高','可能增加肩前負擔，依舒適度調整'],[flyTop(50,{b:85,cmp:1}),'手肘越彎越多','變成往前推，像胸推。綠色線才是對的']]},
 {t:'手臂怎麼走',v:good(`<div class="tv"><div>${flyTop(4,{path:[4,84],lim:1})}<b>起點</b>紅線為起點參考<br>往中間抱</div><div>${flyTop(90,{lim:1})}<b>夾到中間</b>兩手快碰到<br>就停一下</div></div>`,'從正上方看'),s:'像抱一棵大樹，兩手畫大圓弧',d:'在胸口正前方會合，再走原路慢慢打開。打開時，手肘快到身體兩側就停。鐵片在背後，不要轉頭看；如果先聽到輕輕一聲，或手上突然變輕，也停在那裡。不用為了開更大，把起點往後調。官方影片開得比較大，新手先做小一點，保護肩膀。',c:'眼角看得到手只供參考，以肩部舒適、動作可控為準',bad:[[flyTop(-26,{lim:1}),'開太後面','肩膀前面被硬拉']],vid:[84,99]},
 {g:'開始做',t:'先試一次動作',live:1,s:'夾到中間，再慢慢打開',d:'夾的時候吐氣，打開的時候吸氣，不要憋氣。鐵片輕輕碰到就再做下一下，不要「鏘」一聲。',c:'整片胸、靠腋下那邊在出力。頭幾次沒感覺也正常'}],
 rng:[4,90],cue:['夾到中間','慢慢打開'],tip:['上背<br>靠穩','脖子<br>放鬆','手肘<br>維持微彎','不開到<br>身體後面'],
 feel:[['整片胸、靠近腋下','對了，就是練這裡。下一組照做'],['肩膀前面','有一點感覺正常。很痠的話，起點往前調一點，肩膀重新往後、往下放。刺痛就停'],['手臂或前臂','保持穩定包握，避免過度用力、手肘維持微彎，減一格。已經第 1 格就先停，請現場人員幫忙'],['脖子','可能有聳肩代償。放鬆頸部；握把比肩膀高，就把椅子調高'],['沒什麼感覺','很正常，頭幾次常這樣。先把姿勢做對，不要急著加重量']]},
rear:{n:'練後肩',sit:'面向椅墊',main:'肩膀後面',also:'中背',
 body:sil('<path d="M26 40H54L49 58H31Z" fill="#ffbd7a"/><path d="M13 35Q18 27 26 30L23 42H13Z M67 35Q62 27 54 30L57 42H67Z" fill="#e8552f"/>'),
 ask:'肩膀脫臼過、開過刀，或舉手會痛：先問醫師或物理治療師，問過再做。第一次用這台，請現場教練看一次。<br>有心臟病、血壓高沒控制好，或運動時胸口會悶、會頭暈：也先問醫師。',grip:[[390,527],[337,590]],
 steps:[
 {g:'先調機器',t:'選重量',v:wt,s:'要比練胸輕很多，先插第 1 格',d:'後肩是一小塊肌肉，太重就變成背和脖子在幫忙。手指和毛巾不要伸進鐵片中間。',c:'身體不用往後晃，就打得開'},
 {t:'兩支握臂的起點',v:knob,s:'把兩支握臂轉到靠鐵片那邊，兩邊同一格',d:SAFE,c:'兩邊同一格，推推看都不會滑。轉盤上 REAR DELT 1 到 4 是練後肩用的。每個數字差多少沒有說明，看手的位置就好；不確定就問現場人員',duo:[[1,flyTop(80,{rear:1}),'在正前方','手往前伸就抓到'],[0,flyTop(14,{rear:1}),'還在兩旁','忘了轉過去']],vid:[24,42]},
 {t:'椅子高低',v:`<div class="tri">${fg(0,wide(-24,{back:1,up:6,no:1}),'椅子太低','手高過肩膀<br>→ 椅子調高')}${fg(1,wide(7,{back:1,line:1}),'剛好','肩膀高，或低一點點')}${fg(0,wide(36,{back:1,no:1}),'椅子太高','變成往下拉<br>→ 椅子調低')}</div>`},
 {g:'擺好姿勢',t:'面向椅墊，胸口貼住',v:good(`<div class="tv"><div>${fullSide(1)}<b>從側面看</b>胸口貼住椅墊</div><div>${straddle()}<b>從正上方看</b>腿跨在椅子兩邊</div></div>`),s:'兩腿跨在椅子兩邊，胸口輕輕貼住椅墊',d:'背打直就好，不用用力挺胸。雙腳踩平，抬頭看前方，下巴不要頂到椅墊。腳踩不到地，先請現場人員幫忙。',c:'整組做完，胸口都沒有離開椅墊',bad:[[rearSide('lean'),'身體往後倒','用甩的，太重了。減一格；已經第 1 格就先停，問現場人員'],[rearSide('hunch'),'駝背、低頭','脖子會痠']],vid:[43,59]},
 {t:'肩膀放低',v:good(wide(3,{back:1,down:1}),'從背後看'),s:'肩膀放下來，離耳朵遠一點',d:'跟練胸不一樣：這一課不要一開始就夾背，不然會變成練背。',c:'脖子兩旁是軟的',bad:[[wide(-10,{back:1,up:14,no:1}),'聳肩','脖子會痠'],[wide(3,{back:1,pinch:1,no:1}),'一開始就夾背','容易把反向飛鳥變成刻意夾背']]},
 {t:'手怎麼握',v:`<div class="duo"><div class="fg yes">${gripPic('h')}<b>✓ 先抓橫的</b>手掌朝下<br>（圖是右手）</div><div class="fg">${gripPic('v')}<b>會夾再換直的</b>大拇指朝上<br>（圖是右手）</div></div>`,s:'先抓橫的，手掌朝下。肩膀前面會夾，就換直的',d:'還是會夾就停。大拇指繞過去，手鬆鬆的，手腕打直。說明牌寫的不一樣，就照說明牌。<a href="https://pubmed.ncbi.nlm.nih.gov/23302754/" target="_blank" rel="noopener">研究</a>量到抓直的，後肩出力多一點點，但差很小，兩種都練得到。',c:'手背和前臂一直線，前臂沒有很用力',bad:[[hand('bent'),'手腕往後折','手腕會痛'],[hand('nothumb'),'拇指沒繞','手容易滑掉']]},
 {t:'手臂和手肘',v:good(`<div class="tv"><div>${wide(7,{back:1,line:1})}<b>從背後看</b>手比肩膀低一點點</div><div>${flyTop(4,{rear:1})}<b>從正上方看</b>手肘彎一點點</div></div>`),s:'手臂抬平、離身體遠，手肘彎一點點',d:'手和手肘可以比肩膀低一點點，不要高過肩膀，也不要打直鎖死。手肘尖朝外，用手肘帶著往旁邊打開。動作中維持相近的彎曲程度。',c:'手腕與前臂大致對齊',bad:[[wide(38,{back:1,no:1}),'手肘掉下去','變成背在拉'],[flyTop(20,{rear:1,b:95,cmp:1}),'手肘越彎越多','變成往後拉，像划船。綠色線才是對的']]},
 {t:'手臂怎麼走',v:good(`<div class="tv"><div>${flyTop(80,{rear:1,path:[80,10],lim:1})}<b>起點</b>手在正前方<br>往兩旁打開</div><div>${flyTop(0,{rear:1,lim:1})}<b>打開到這裡</b>上手臂跟身體一直線<br>手還在前面一點點</div></div>`,'從正上方看'),s:'像把兩扇門往旁邊推開',d:'手是往外走，不是往後拉。停一下，再走原路慢慢回到正前方，鐵片快碰到就停。官方影片會拉到身體後面，新手的上手臂先停在一直線，保護肩膀。',c:'眼角看得到手只供參考，以肩部舒適、動作可控為準',bad:[[flyTop(-26,{rear:1,lim:1}),'開太後面','變成夾背、挺腰']],vid:[43,59]},
 {g:'開始做',t:'先試一次動作',live:1,s:'往兩旁打開，再慢慢回來',d:'打開的時候吐氣，回來的時候吸氣，不要憋氣，也不要用甩的。回來時手要撐住，不要讓握臂把你往前拉。',c:'肩膀後面那一小塊在出力。頭幾次沒感覺也正常'}],
 rng:[80,0],cue:['往兩旁打開','慢慢回來'],tip:['胸口<br>貼椅墊','肩膀<br>不聳','手肘<br>維持微彎','一直線<br>就停'],
 feel:[['肩膀後面','對了，就是練這裡。下一組照做'],['脖子兩旁','可能有聳肩代償。肩膀放低，減一格再做。已經第 1 格就先停，請現場人員幫忙'],['背中間','有一點正常。最痠的話，打開到一直線就停，不要用力夾背'],['手臂或前臂','手放鬆，手肘角度固定'],['沒什麼感覺','很正常，後肩很小塊，頭幾次常這樣。先把姿勢做對']]}};
const STOP=LS.stop('shoulder');
const SRC=`<p class="mute" style="margin-top:14px">依據：<a href="https://www.youtube.com/watch?v=${V}" target="_blank" rel="noopener">Matrix 這台的官方影片</a>（轉盤上的 FLY、REAR DELT 在 <a href="https://www.youtube.com/watch?v=${V}&t=80s" target="_blank" rel="noopener">1 分 20 秒</a>看得到）、<a href="https://www.jhta.com.au/wp-content/uploads/2021/03/G7-S22-Owners-Manual.pdf" target="_blank" rel="noopener">Matrix G7-S22 說明書</a>（同牌、不同型號，練胸握把對胸口中間）、Life Fitness 同類機器說明書（<a href="https://www.manualsdir.com/manuals/166239/life-fitness-pro-series.html?page=17" target="_blank" rel="noopener">練胸</a>、<a href="https://www.manualsdir.com/manuals/166239/life-fitness-pro-series.html?page=18" target="_blank" rel="noopener">練後肩</a>）、美國運動協會 ACE 的<a href="https://www.acefitness.org/resources/everyone/exercise-library/21/lying-chest-fly/" target="_blank" rel="noopener">夾胸教學</a>（肩膀和手腕怎麼擺，用的是啞鈴）、<a href="https://barbend.com/reverse-pec-deck/" target="_blank" rel="noopener">BarBend 反向飛鳥教學</a>、<a href="https://pubmed.ncbi.nlm.nih.gov/40266636/" target="_blank" rel="noopener">蝴蝶機研究</a>（上胸和中下胸都有變厚；只有 15 個年輕男生，不能當成保證）。這一頁由兩位 AI 健身教練看過，不是真人教練，也沒有到健身房實際試過。</p>`;

/* 人形圖：標正面或背面，前肩、側肩、後肩的位置分開 */
const BODY='<circle cx="40" cy="13" r="10"/><path d="M25 27H55Q66 28 67 42L72 82H64L58 50V80L56 146H44L40 92L36 146H24L22 80V50L16 82H8L13 42Q14 28 25 27Z"/>';
const BACK={rd:'<path d="M17 31Q21 27 27 29L25 41H15Z M63 31Q59 27 53 29L55 41H65Z"/>',mb:'<path d="M30 34H39V58H34Z M50 34H41V58H46Z"/>',sd:'<path d="M12.500 45Q12 31 20 28L17.500 45Z M67.500 45Q68 31 60 28L62.500 45Z"/>'};
const man=x=>{const b=x.l==='rear';return `<svg viewBox="0 0 80 172"><g fill="#c3d8d1">${BODY}</g>${b?'<path d="M40 27V80M29 36L34 52M51 36L46 52" stroke="#8fb0a7" stroke-width="1.500" fill="none"/>':'<path d="M36 13h1.500M42.500 13H44M36.500 18Q40 20 43.500 18" stroke="#6f938a" stroke-width="1.600" fill="none"/>'}<g fill="#ffbd7a">${x.lo}</g><g fill="#e8552f">${x.hi}</g><text x="40" y="167" text-anchor="middle" font-size="17" font-weight="700" fill="#0f2e2c">${b?'背面':'正面'}</text></svg>`};

/* 這台能練的部位。只留可以主要練的兩個；上胸、下胸、中背、前肩、側肩使用者說拿掉（2026-12-27） */
const XK={'pec-deck-fly':'chest','reverse-pec-deck':'rear'};
const FM={
 chest:{l:'pec',n:'整片胸',sub:'背靠椅墊',g:0,hi:BP.chest,lo:BP.fd,main:'整片胸',also:'肩膀前面'},
 rear:{l:'rear',n:'後肩',sub:'面向椅墊',g:0,hi:BACK.rd,lo:BACK.mb+BACK.sd,main:'肩膀後面',also:'中背、肩膀外側'}};
const ALSO={chest:'新手先學這個。上胸和下胸會一起練到。',rear:'反過來坐，練的部位就真的換了。從輕重量重新試起。肩膀深層的小肌肉（旋轉肌）也會順便練到，不用當成目標。'};
const MYTH=`<h2>這台不用特別練</h2><div class="fix"><p><b>內胸、外胸</b>沒有依據能分開練。不要為了練外胸，把手開得更大</p><p><b>手臂後側（三頭）</b>這台出力很少。換三頭伸展機</p><p><b>一次一隻手</b>沒有依據會練到別的部位，先用雙手</p></div>`;
const parts=pick=>{const x=FM[M],btn=f=>Object.entries(FM).filter(([,v])=>f(v)).map(([k,v])=>`<button data-x="${Object.keys(XK).find(i=>XK[i]===k)}" aria-pressed="${k===M}">${v.n}${v.sub?`<small>${v.sub}</small>`:''}</button>`).join('');
 return `<div class="pt">${pick??`<p class="gp">這台可以練</p><div class="row">${btn(()=>1)}</div>`}
 <div class="body">${man(x)}<div><i><span class="dot" style="background:var(--hi)"></span>主要練</i><b>${x.main}</b></div><div><i><span class="dot" style="background:var(--lo)"></span>也會練到</i><b>${x.also}</b></div></div>
 <p class="also">${ALSO[M]}</p></div>`};
let M='chest',L='pec';const l=()=>LES[L];
const photo=t=>`<svg viewBox="180 40 800 1100" role="img" aria-label="Matrix 蝴蝶機／反向飛鳥機"><image href="${IMG}" width="1200" height="1200"/>${t?tag(1,[[711,762]],930,700)+tag(2,[[400,190],[645,166]],520,280)+tag(3,[[530,965]],290,1000)+tag(4,l().grip,L==='pec'?450:470,L==='pec'?690:430):''}</svg>`;
const ask=()=>`<p class="warnln">${l().ask}</p>`;
const tail=()=>`<h2>做多少</h2><div class="do"><div><b>3</b>組</div><div><b>10</b>下</div><div><b>90</b>秒休息</div></div><p class="mute" style="margin-top:8px">這是建議的起點，次數照<a href="https://pubmed.ncbi.nlm.nih.gov/19204579/" target="_blank" rel="noopener">美國運動醫學會</a>給新手的 8–12 下。${L==='pec'?'夾':'打開'}的時候吐氣，回來吸氣，依控制能力放慢回程。做完鐵片碰到了，再一次放一隻手，起身小心頭上的橫架。</p><p style="margin-top:10px"><b>什麼時候加重量：</b>先增加次數，能連續幾次穩定完成目標、仍有餘力且無痛，再考慮微幅加重。小加重片依型號而異，先看標示。加一整格後做不滿 8 下，或姿勢跑掉，就退回來。<span class="mute">（怎麼加是教學經驗）</span></p><h2>哪些地方可能出力</h2><div class="fg yes" style="padding:12px 16px;text-align:left;font-size:17px">✓ ${L==='pec'?'胸大肌主要出力，前肩也可能有感覺。沒有痠感不代表做錯。':'後肩與肩胛周圍可能出力，先看動作是否穩定。'}</div><h2>感覺怪怪的？</h2><p class="mute" style="font-size:15px">這一段是教學經驗，不是研究。只要會痛，就停。</p><div class="fix">${l().feel.slice(1).map(f=>`<p><b>${f[0]}</b>${f[1]}</p>`).join('')}</div>${L==='pec'?MYTH:rearNote}${STOP}<button class="btn sec" style="margin-top:20px" data-yt="3dJzVebHVos">▶ 看官方影片（要有網路）</button>${SRC}${L==='pec'?'<p class="mute">動畫參考 <a href="https://www.strengthlog.com/machine-chest-fly/">器械夾胸</a>、<a href="https://www.acefitness.org/resources/everyone/exercise-library/21/lying-chest-fly/">閉握與手腕（仰臥飛鳥）</a>、<a href="https://www.kenhub.com/en/library/anatomy/major-pectoralis-muscle">胸大肌解剖</a>。肌肉上色為示意。</p>':''}`;
const st=(n,pic,t,d,ok,id)=>`<div class="st">${pic}<div><b><span class="n">${n}</span>${t}</b><p>${d}</p>${ok?`<p class="ok">${ok}</p>`:''}</div></div>`;
const shortFilm=`<details class="fly-film"><summary><span class="fly-thumbnail" aria-hidden="true"></span><span><b>3D 夾胸示範 · 24 秒</b><small>肩膀、握法、手腕和手肘的正誤對照</small></span><span class="fly-icon" aria-hidden="true"></span></summary>
<video playsinline controls preload="none" poster="videos/pec-deck-fly.jpg?v=2" aria-label="蝴蝶機夾胸，直握把式，無聲繁體中文字幕" src="videos/pec-deck-fly.mp4?v=2">請用支援 MP4 的瀏覽器觀看。</video>
<p class="mute">直握把式動作示意，紅叉為常見錯誤。器材設定以機身說明為準。<a href="videos/pec-deck-fly.mp4?v=2">單獨播放</a></p></details>`;
const rearNote='<h2>反向飛鳥的重點</h2><p>後肩與肩胛周圍肌群共同參與。依握把設計與舒適度選握法，別為了多拉一點而把胸口抬離靠墊。</p>';
function drawA(o){const P=L==='pec',q=l().steps;return`${parts(o.pick)}${o.mine||''}<div class="pic">${photo(1)}</div>
 <div class="leg">${['選重量','握臂起點','椅子高低',P?'抓直的握把':'握把，先抓橫的'].map((x,i)=>`<span><i class="n" style="font-style:normal">${i+1}</i>${x}</span>`).join('')}</div>
 <p class="mute" style="margin-top:6px">頭上有橫架，兩支長握臂垂下來，每支都有直的和橫的握把。這台可以反過來坐。</p>${o.under||''}${ask()}
 <h2>先調這四個地方</h2>
 ${st(1,zoom(705,775,250,[[711,762,24]]),'選重量',P?'黃色插銷插到最上面第 1 格學動作，不要急著加。手指和毛巾不要伸進鐵片中間。':'比練胸輕很多，黃色插銷先插最上面第 1 格。手指和毛巾不要伸進鐵片中間。')}
 ${st(2,zoom(520,165,330,[[400,190,26],[645,166,26]]),'調握臂起點',q[1].s+'。'+q[1].d,q[1].c)}<div class="${q[1].duo.length>2?'tri':'duo'}">${q[1].duo.map(d=>fg(...d)).join('')}</div>
 <div style="height:14px"></div>${st(3,zoom(490,930,250,[[530,965,34]]),'調椅子','扳椅子下面的黃色把手，椅子就能上下移。椅子調高，手會變低；椅子調低，手會變高。機身說明牌寫的不一樣，就照說明牌。',P?'坐好抓直的握把：手在胸口中間到肩膀之間，手肘比肩膀低一點，不要高過肩膀':'抓好以後，拳頭在肩膀高度，或低一點點。直的和橫的高度不同，換握法要重看一次')}${q[2].v}
 <div style="height:14px"></div>${st(4,zoom(362,P?570:555,P?200:210,P?[[337,590,38]]:[[392,527,34],[337,590,34]]),'抓握把',q[5].s+'。'+(P?'打開時手掌朝前。一次抓一邊。':''))}
 ${P?shortFilm:""}
 <h2>動作要點 · ${P?'胸':'後肩'}</h2><p class="mute" style="font-size:15px;margin-bottom:4px">每組開始前照順序念：${P?'坐滿、背打直、肩膀放低、手腕直、手肘微彎，再夾':'胸口貼墊、肩膀放低、手腕直、手肘微彎，再打開'}。</p>
 ${[3,4,5,6,7].map(i=>{const x=q[i];return `<div class="ps"><h3>${x.t}</h3>${x.v}<p>${x.s}。${x.d}</p><p class="ok">檢查：${x.c}</p><div class="bads">${x.bad.map(b=>`<div>${b[0]}<p><b>✗ ${b[1]}</b>${b[2]}</p></div>`).join('')}</div></div>`}).join('')}
 <h2>${P?'夾到中間，慢慢打開':'往兩旁打開，慢慢回來'}</h2><div class="warnln" style="margin:0 0 12px"><b>先用可控的輕阻力熟悉路徑，疼痛就停止。</b><br>不要憋氣。不要用甩的。鐵片輕輕放，不要「鏘」一聲。<p class="mute" style="color:inherit;margin-top:6px">不憋氣、先從輕的開始、會痛就停：<a href="https://www.aafp.org/pubs/afp/issues/2003/0115/p371.html" target="_blank" rel="noopener">美國家庭醫師學會</a>。不要甩、鐵片輕放：教學經驗。</p></div><div class="duo">${P?`<div class="fg">${flyTop(6,{path:[6,84]})}<b>夾到中間</b>邊夾邊吐氣<br>兩手快碰到就停一下</div><div class="fg">${flyTop(88,{path:[88,10]})}<b>慢慢打開</b>平穩控制速度<br>手肘快到身體兩側就停</div>`:`<div class="fg">${flyTop(80,{rear:1,path:[80,6]})}<b>往兩旁打開</b>邊打開邊吐氣<br>上手臂一直線就停</div><div class="fg">${flyTop(2,{rear:1,path:[2,76]})}<b>慢慢回來</b>平穩控制速度<br>鐵片快碰到就停</div>`}</div>
 ${tail()}`}
/* o：pick 換掉最上面的選單、mine 自己拍的照片、under 照片下面多放的東西 */
return(x,o={})=>{M=XK[x]||'chest';L=FM[M].l;return drawA(o)};
})();
