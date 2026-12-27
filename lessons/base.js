/* 教學內容共用：肌肉名稱、人形圖、停止條件、調整步驟的固定說法 */
window.LS={M:{},E:{},F:{}};
{
const {side,front,grip,feet,top}=FIG;
LS.MN={chest:'整片胸',upperchest:'上胸',frontdelt:'肩膀前面',sidedelt:'肩膀外側',reardelt:'肩膀後面',triceps:'肱三頭肌（上臂後側）',biceps:'屈肘肌群（含肱二頭肌、肱肌）',forearm:'前臂',lats:'背的兩側',midback:'背的中間',traps:'斜方肌（上、中、下束）',lowback:'下背（腰的兩旁）',abs:'肚子',obliques:'腰的側邊',hipflexors:'髖屈肌（含髂腰肌、股直肌）',quads:'股四頭肌（大腿前側）',hams:'腿後肌群（大腿後側）',glutes:'臀大肌',adductors:'大腿內側',abductors:'髖外展肌（含臀中、小肌）',calves:'小腿後側（腓腸肌、比目魚肌）',shin:'小腿前面',neck:'脖子',rotator:'肩膀深層小肌肉',heart:'心臟和肺',recovery:'放鬆肌肉'};
const BODY='<circle cx="40" cy="13" r="10"/><path d="M25 27H55Q66 28 67 42L72 82H64L58 50V80L56 146H44L40 92L36 146H24L22 80V50L16 82H8L13 42Q14 28 25 27Z"/>';
const mm=(d,e)=>`<path d="${d}"/><path d="${e}"/>`;
const FR={chest:mm('M26 34H39V51Q28 53 25 46Z','M41 34H54L55 46Q52 53 41 51Z'),upperchest:mm('M26 32H39V40H25Z','M41 32H54L55 40H41Z'),frontdelt:mm('M15 33Q19 28 25 30L22 40H14Z','M65 33Q61 28 55 30L58 40H66Z'),sidedelt:mm('M12.500 46Q12 31 20 28L17.500 46Z','M67.500 46Q68 31 60 28L62.500 46Z'),biceps:mm('M14 43L20 42L18.500 59L11.500 59Z','M66 43L60 42L61.500 59L68.500 59Z'),forearm:mm('M11.200 62L18 62L15.500 80H9Z','M68.800 62L62 62L64.500 80H71Z'),abs:'<path d="M33 54H47V79H33Z"/>',obliques:mm('M23 53L31 55V79H23Z','M57 53L49 55V79H57Z'),hipflexors:mm('M25 78L34 84L31 93L26 86Z','M55 78L46 84L49 93L54 86Z'),quads:mm('M23.500 86L37 88L35.500 114H25Z','M56.500 86L43 88L44.500 114H55Z'),adductors:mm('M36 84L39.500 92L37.500 112L34 108Z','M44 84L40.500 92L42.500 112L46 108Z'),abductors:mm('M22 76L26 77L25.500 92L22.500 90Z','M58 76L54 77L54.500 92L57.500 90Z'),shin:mm('M25 121H35.500L35 138H25Z','M55 121H44.500L45 138H55Z'),neck:'<path d="M35 22H45V30H35Z"/>',rotator:mm('M18 31H25V39H18Z','M62 31H55V39H62Z'),heart:'<path d="M40 52C24 42 30 32 40 39C50 32 56 42 40 52Z"/>',recovery:mm('M23.500 86L37 88L35.500 114H25Z','M56.500 86L43 88L44.500 114H55Z')};
const BK={reardelt:mm('M17 31Q21 27 27 29L25 41H15Z','M63 31Q59 27 53 29L55 41H65Z'),triceps:mm('M14 43L20 42L18.500 59L11.500 59Z','M66 43L60 42L61.500 59L68.500 59Z'),traps:'<path d="M40 20L27 29L40 46L53 29Z"/>',midback:mm('M29 36H39V58H33Z','M51 36H41V58H47Z'),lats:mm('M24 43L32 50L36 66L26 62Z','M56 43L48 50L44 66L54 62Z'),lowback:'<path d="M32 62H48V78H32Z"/>',glutes:mm('M23 80Q31 77 39 82V93Q30 98 23.500 92Z','M57 80Q49 77 41 82V93Q50 98 56.500 92Z'),hams:mm('M24.500 97H37L35.500 117H25Z','M55.500 97H43L44.500 117H55Z'),calves:mm('M25 121H35.500L34.500 137H25.500Z','M55 121H44.500L45.500 137H54.500Z'),abductors:FR.abductors,sidedelt:FR.sidedelt,forearm:FR.forearm,rotator:mm('M18 32H27V42H20Z','M62 32H53V42H60Z'),adductors:FR.adductors,neck:FR.neck,obliques:FR.obliques};
const one=(v,p,s)=>{const m=v?BK:FR;return`<svg viewBox="0 0 80 172" role="img" aria-label="${v?'背面':'正面'}"><g fill="#c3d8d1">${BODY}</g>${v?'<path d="M40 27V80" stroke="#8fb0a7" stroke-width="1.500" fill="none"/>':'<path d="M36 13h1.500M42.500 13H44M36.500 18Q40 20 43.500 18" stroke="#6f938a" stroke-width="1.600" fill="none"/>'}<g fill="#ffbd7a">${s.map(x=>m[x]||'').join('')}</g><g fill="#e8552f">${p.map(x=>m[x]||'').join('')}</g><text x="40" y="167" text-anchor="middle" font-size="17" font-weight="700" fill="#0f2e2c">${v?'背面':'正面'}</text></svg>`};
/* 主要練的肌肉在哪一面就畫哪一面，兩面都有就畫兩個 */
LS.man=(p,s)=>{const bk=['reardelt','triceps','traps','midback','lats','lowback','glutes','hams','calves'],fr=['hipflexors','chest','upperchest','frontdelt','biceps','abs','quads','shin','heart','recovery','adductors','neck','obliques','rotator','sidedelt','forearm','abductors'],a=[...p,...s],f=a.some(x=>fr.includes(x)),b=a.some(x=>bk.includes(x)),pb=p.some(x=>bk.includes(x));const o=[f||!b?one(0,p,s):'',b?one(1,p,s):''];return`<div class="mn">${(pb?o.reverse():o).join('')}</div>`};
/* ───── 圖和文字的小零件 ───── */
LS.fg=(ok,img,t,d='')=>`<div class="fg ${ok===2?'':ok?'yes':'no'}">${img}<b>${ok===2?'':ok?'✓ ':'✗ '}${t}</b>${d}</div>`;
LS.good=(h,cap='這樣才對')=>`<div class="big yes"><i class="yy">✓ ${cap}</i>${h}</div>`;
LS.two=(a,b)=>`<div class="tv"><div>${a[0]}<b>${a[1]}</b>${a[2]||''}</div><div>${b[0]}<b>${b[1]}</b>${b[2]||''}</div></div>`;
LS.tri=(...x)=>`<div class="${x.length>2?'tri':'duo'}">${x.map(a=>LS.fg(...a)).join('')}</div>`;
/* ───── 誰要先問醫師 ───── */
const T1=k=>`第一次${k}，請現場教練看一次。`;
LS.ASK={shoulder:'肩膀脫臼過、開過刀，或舉手會痛：先問醫師或物理治療師，問過再做。',elbow:'手肘、手腕開過刀，或現在會痛：先問醫師或物理治療師，問過再做。',back:'腰開過刀、有椎間盤突出，或腿會麻：先問醫師或物理治療師，問過再做。',knee:'膝蓋或髖部開過刀、韌帶受傷過，或蹲下會痛：先問醫師或物理治療師，問過再做。',hip:'髖部或腰開過刀，或現在會痛：先問醫師或物理治療師，問過再做。',ankle:'腳踝或小腿受傷過，或現在會痛：先問醫師或物理治療師，問過再做。',neck:'脖子受傷過、手會麻，或常常頭暈：不要做這個，先問醫師。',heart:'有心臟病、高血壓，或運動時胸口會悶、會頭暈：先問醫師，問過再做。'};
LS.T1=T1;
LS.HEART='有心臟病、血壓高沒控制好，或運動時胸口會悶、會頭暈：也先問醫師。';
/* 想加強「也會練到」的地方，換哪個 */
LS.ALT={chest:['坐姿胸推機',['chest-press']],frontdelt:['坐姿肩推機',['shoulder-press-machine','shoulder-press-converging']],sidedelt:['側平舉機',['lateral-raise-machine','lateral-raise-facing','lateral-raise-plate']],reardelt:['蝴蝶機／反向飛鳥機（面向椅墊坐；沒有這台，就做俯身啞鈴飛鳥）',[]],triceps:['三頭伸展機',['triceps-machine','triceps-overhead']],biceps:['二頭彎舉機',['biceps-machine','biceps-back']],forearm:['手腕彎舉（啞鈴）',[]],lats:['滑輪下拉機',['lat-pulldown-machine','lat-pulldown-fixed']],midback:['坐姿划船機',['row-machine','row-diverging']],traps:['啞鈴聳肩',[]],lowback:['下背伸展機',['low-back-extension-machine']],abs:['腹部捲曲機',['ab-machine']],obliques:['轉體機',['torso-rotation','torso-kneeling']],quads:['腿伸展機',['leg-extension-machine']],hams:['腿彎舉機',['seated-leg-curl-machine','lying-leg-curl-machine']],glutes:['臀推機',['hip-thrust']],adductors:['大腿內收機',['adductor']],abductors:['大腿外展機',['abductor']],calves:['坐姿小腿機',['seated-calf']],shin:['勾腳尖機',['tibia-plate']],rotator:['滑輪肩外旋',[]],upperchest:['上斜胸推機',['incline-press-machine']]};
/* ───── 停止條件（來源都讀過）───── */
const A=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`,N='https://www.nhs.uk/';
const CALL='運動中昏倒、新出現胸痛或胸悶、嚴重呼吸困難或胸悶伴冒冷汗，請旁人立即叫救護車，不要自行開車。<br>臉歪、講話不清楚，或一邊的手或腳突然沒力（可能是中風）。有一個就打，不要等它自己好。';
const R={
 shoulder:{er:'肩膀變形，<b class="in" style="color:inherit!important">或</b>手臂動不了，有一個就去。手臂不要亂動，也不要自己把肩膀推回去。',dr:'肩膀像要滑出來；腫起來或瘀青；手麻、沒力一直沒退；疼痛影響活動或持續惡化。',st:'突然刺痛、手麻。手臂做到很累、使不上力，也先停。',src:`${A('https://my.clevelandclinic.org/health/diseases/17746-dislocated-shoulder','克里夫蘭醫學中心')}、英國 NHS（${A(N+'conditions/dislocated-shoulder/','脫臼')}、${A(N+'symptoms/shoulder-pain/','肩膀痛')}、${A(N+'conditions/stroke/symptoms/','中風')}）、${A('https://www.massgeneralbrigham.org/en/health-wellness/when-to-seek-treatment-for-workout-pain','麻省總醫院布萊根')}`},
 elbow:{er:'受傷時聽到「啪」一聲；手變形；手指發麻；皮膚變灰、變藍或冰冷。有一個就去。',dr:'越來越痛、越來越腫，或手肘、手腕很難動；休息後還是沒好。',st:'突然刺痛、手麻。手做到很累、握不住，也先停。',src:`英國 NHS（${A(N+'conditions/sprains-and-strains/','扭傷和拉傷')}、${A(N+'symptoms/chest-pain/','胸痛')}、${A(N+'conditions/stroke/symptoms/','中風')}）`},
 back:{er:'背痛合併雙腿疼痛、發麻或無力；下體或肛門附近沒感覺；大小便跟平常不一樣（控制不住或上不出來）。有一個就去。',dr:'突然很痛、越來越痛，或同時發燒、發冷；腰痛休息幾個禮拜還沒好。',st:'腰突然刺痛，或痛一路傳到腿。腰撐不住、背開始彎，也先停。',src:`英國 NHS（${A(N+'conditions/back-pain/','腰背痛')}、${A(N+'symptoms/chest-pain/','胸痛')}、${A(N+'conditions/stroke/symptoms/','中風')}）`},
 knee:{er:'受傷時聽到「啪」一聲；腿或膝蓋變形；腳發麻；皮膚變灰、變藍或冰冷。有一個就去。',dr:'膝蓋很痛、很腫；膝蓋動不了，或腳不能踩地；膝蓋會卡住、會突然軟掉。',st:'膝蓋、髖部或腰突然刺痛。腿做到發抖、撐不住，也先停。',src:`英國 NHS（${A(N+'conditions/sprains-and-strains/','扭傷和拉傷')}、${A(N+'symptoms/knee-pain/','膝蓋痛')}、${A(N+'symptoms/chest-pain/','胸痛')}、${A(N+'conditions/stroke/symptoms/','中風')}）`},
 hip:{er:'跌倒或受傷後髖部很痛；腳不能踩地、不能走；髖部或腿發麻、沒感覺。有一個就去。',dr:'髖部突然很痛、腫起來又發燙；痛到影響走路或睡覺；休息 2 個禮拜還沒好。',st:'髖部、大腿根部或腰突然刺痛。腿做到發抖、撐不住，也先停。',src:`英國 NHS（${A(N+'symptoms/hip-pain/','髖部痛')}、${A(N+'symptoms/chest-pain/','胸痛')}、${A(N+'conditions/stroke/symptoms/','中風')}）`},
 ankle:{er:'受傷時聽到「啪」一聲；腳踝變形；腳發麻；皮膚變灰、變藍或冰冷。有一個就去。',dr:'越來越痛、越來越腫；腳不能踩地，或走幾步就痛；休息後還是沒好。',st:'小腿或腳踝突然刺痛、抽筋一直沒退。',src:`英國 NHS（${A(N+'conditions/sprains-and-strains/','扭傷和拉傷')}、${A(N+'symptoms/chest-pain/','胸痛')}、${A(N+'conditions/stroke/symptoms/','中風')}）`},
 neck:{er:'受傷後手腳發麻、沒力，或走路不穩。',dr:'手發麻、手臂冰冷；頸痛加重、反覆或持續未改善。',st:'頭暈、手麻、脖子刺痛，有一個就停。',src:`英國 NHS（${A(N+'symptoms/neck-pain-and-stiff-neck/','脖子痛')}、${A(N+'symptoms/chest-pain/','胸痛')}、${A(N+'conditions/stroke/symptoms/','中風')}）；手腳發麻去急診、頭暈就停是保守的教學做法`},
 heart:{er:'跌倒後不能走或手腳變形。運動中昏倒，即使已醒也應立即請人打 119。',dr:'運動時反覆頭暈、心悸，即使休息後緩解，恢復訓練前也應先就醫評估。',st:'頭暈、想吐、眼前發黑，或膝蓋、腳踝刺痛。立即停止運動，扶穩並呼救，依機型緊急停機。安全離開器材後坐下或躺下。',src:`英國 NHS（${A(N+'symptoms/chest-pain/','胸痛')}、${A(N+'conditions/stroke/symptoms/','中風')}、${A(N+'conditions/sprains-and-strains/','扭傷和拉傷')}）；頭暈就停是保守的教學做法`}};
LS.stop=k=>{const r=R[k];return`<div class="stop"><b>這些情況馬上停</b><b style="margin-top:8px">立即停止，打 119</b>${CALL}<b style="margin-top:8px">馬上去急診</b>${r.er}<b style="margin-top:8px">停止訓練，盡快就醫</b>${r.dr}<br>運動後若有異常劇烈肌肉痛、明顯無力或茶色尿，可能是橫紋肌溶解，立即就醫。<b style="margin-top:8px">${k==='heart'||k==='neck'?'先停，今天不要再運動':'先停，今天別再練這個部位'}</b>${r.st}<p class="mute" style="margin-top:10px;color:inherit">依據：${r.src}、${A("https://www.nhs.uk/symptoms/fainting/","NHS（昏厥）")}、${A("https://www.mohw.gov.tw/cp-2704-88307-1.html","衛福部（中風）")}、${A('https://www.cdc.gov/niosh/rhabdo/signs-symptoms/','美國 CDC（橫紋肌溶解）')}</p></div>`};
/* ───── 調整步驟的固定說法 [代號, 標題, 說明, 對了會怎樣, 圖] ───── */
LS.W=(x='')=>['w','選重量',`配重完全放穩後，按機身標示選可控制的輕阻力，插銷完全插入。手指和毛巾不要伸進鐵片中間。${x}`,'試做時動作平順，能控制回程和停止'];
LS.P=(x='')=>['p','掛槓片',`先確認掛片桿及空機阻力，空機太重就換器材。加片依機身標示，雙側掛片需平衡，並依原廠要求固定。${x}`,'確認槓片放在負重桿上且固定妥當'];
LS.ask=(k,w='用這台')=>LS.ASK[k]+T1(w);
/* 姿勢區塊 */
LS.B=(t,v,s,d,c,...bad)=>({t,v,s,d,c,bad});
}
/* 各部位都會用到的姿勢區塊 */
{
const {side,front,grip,hand,feet,top}=FIG,{B,good,two}=LS;
const slump=b=>({T:b.T-7,c:11,H:b.T-30,pT:b.T}),off=b=>({T:b.T-20,pT:b.T});
/* 沒有重量可以減的動作：把整課裡的「減重量」換成做得到的說法 */
LS.sub=(o,rs)=>typeof o==='string'?rs.reduce((s,[a,b])=>s.split(a).join(b),o):Array.isArray(o)?o.map(x=>LS.sub(x,rs)):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,LS.sub(v,rs)])):o;
LS.nw=(L,t,n)=>({...LS.sub(L,[['減一點重量',t],['減重量',t],['太重了',t]]),noload:n||`覺得太難：${t}。`});
/* 輔助機：膝蓋跪的墊子（b=0）或腳踩的踏板（b=1），下面有一支會往上推的臂 */
LS.lift=(J,b)=>{const x=b?J.an[0]-4:J.kn[0]+16,y=b?J.an[1]+15:J.kn[1]+17;return[['line',[x+6,y+8],[x+50,y+44],FIG.C.ST,8],['line',[x-32,y],[x+32,y],FIG.C.PAD,b?10:15]]};
/* 同一台還能練的部位，data.js 還沒列進去的：只在教學頁補上 */
LS.ADD={'assisted-machine':['chest-dip'],'leg-press-seated':['high-foot-leg-press','leg-press-calf-raise'],'squat-press-plate':['high-foot-leg-press','leg-press-calf-raise']};Object.entries(LS.ADD).forEach(([k,a])=>a.forEach(x=>EQ[k].ex.includes(x)||EQ[k].ex.push(x)));
LS.slump=slump;LS.off=off;
/* 起點、終點兩張側面圖 */
LS.V=(g,a,b,cap='從側面看')=>good(two([side(g,0),...a],[side(g,1),...b]),cap);
LS.MV=(h,g,a,b)=>({h,a:[side(g,0),...a],b:[side(g,1),...b]});
LS.wrist={bent:[hand('bent'),'手腕往後折','手腕可能承受額外壓力'],thumb:[hand('nothumb'),'拇指沒繞','手容易滑掉']};
/* 肩膀往後往下（推的動作） */
LS.shStand=(m=['chest'])=>B('上背穩定，肩頸放鬆',good(front({back:1,ua:46,fa:46,fl:.3,bl:1}),'從背後看'),'讓肩膀自然放鬆，避免刻意聳肩或用力下壓','軀幹穩定，肩胛骨可隨手臂自然移動，不用一直夾緊。','脖子兩旁是軟的',[front({ua:50,fa:50,fl:.2,up:12,m,no:1}),'聳肩','脖子會痠，力量跑到肩膀'],[front({ua:20,fa:20,m,no:1}),'身體往前衝','軀幹失去穩定']);
LS.shSet=(x='',m=['chest'],g)=>B('上背穩定，肩頸放鬆',good(front({back:1,ua:46,fa:46,fl:.3,h:'h',bl:1}),'從背後看'),'讓肩膀自然放鬆，避免刻意聳肩或用力下壓','上背靠穩，肩胛骨可配合動作自然移動。圖沒畫椅墊，才看得到背。'+x,'頸部放鬆，上背維持支撐',[front({ua:50,fa:50,fl:.2,up:12,pad:1,m,no:1}),'聳肩','脖子會痠，力量跑到肩膀'],[g?side(g,1,b=>({T:b.T-12,pT:b.T,c:5,ul:1.12}),{no:1}):front({ua:20,fa:20,m,no:1}),'身體往前衝','軀幹失去穩定']);
LS.shDown=(m,x='',o={})=>B('肩胛自然移動',good(front({back:1,ua:o.ua??40,fa:o.fa??150,down:1,m,h:o.h}),'從背後看'),'頸部放鬆，手抬高時允許肩胛自然上旋',x,'脖子兩旁是軟的',[front({back:1,ua:o.ua??40,fa:o.fa??150,up:12,m,no:1,h:o.h}),'聳肩','頸部可能過度用力']);
}

/* APP 裡自己的照片：要調的位置（% 座標） */
Object.entries({'flat-bench-station':'h:28,20;72,33|k:25,60','incline-bench-station':'k:50,55|h:22,37;61,34','cable-machine':'h:26,22;86,18|w:36,81;74,78|g:55,62','smith-machine':'l:33,52|s:34,78;86,64|p:10,54','power-rack':'h:29.5,37;85.5,35|s:30,69;87,61|a:30,69;87,61|p:40,36','adjustable-bench':'k:35,67','seated-row-cable':'w:62,77|f:22,76|g:28,68','roman-chair':'h:54,49|k:32,24;56,22|r:50,68;84,59|f:52,86','preacher-bench':'k:45,72|g:10,57;30,55','glute-kickback':'w:48,72|c:31,39|h:31,45|g:9,17|f:60,49;65,56','decline-ab-bench':'k:38,8|n:58,15|h:25,36','captains-chair':'k:28,30;72,30|g:26,26;72,26','trap-bar':'g:68,25;35,68','ez-bar':'g:35,48;65,48','landmine':'g:25,45|v:90,75','dumbbell':'g:38,36;68,60','kettlebell':'g:45,25','trx':'g:58,50','sled':'g:46,41;85,39|p:47.5,58','plate':'g:22,38;22,82','ab-wheel-roller':'g:30,85;72,8','battle-ropes':'g:24,40;33,30','treadmill-machine':'c:10,10|g:40,57','elliptical-machine':'g:14,8;24,13|f:45,74','recumbent-bike-machine':'s:57,64|f:28,82|c:38,18','spin-bike-machine':'s:28,42|v:21,29|b:73,29|r:62,37|f:32,63','air-bike-machine':'s:73,66|g:32,37|f:72,75','rower-machine':'r:50,46|f:38,63|g:48,57','stair-machine':'c:18,14|g:10,28;38,14','ski-machine':'g:42,20'}).forEach(([k,co])=>{LS.M[k]={...(LS.M[k]||{}),co}});
LS.M['pull-up-bar']={d:'深蹲架最上面的橫桿就是單槓。',co:'x:36.4,16.4;53.1,13.7'};LS.M['dip-bars']={d:'兩根平行的握把就是雙槓。',co:'x:33,50;49.5,50'};
/* 頁尾：誰看過這些內容 */
window.REV='這一頁由兩位 AI 健身教練看過，不是真人教練，也沒有到健身房實際試過。';
