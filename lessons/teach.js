/* 教學頁的版面。內容從同資料夾的 push、pull、arms、legs、core、cardio 來，app.js 用 TEACH.page() 拿整頁 */
{
const{EQ,EX,DIM}=window;
const parse=s=>Object.fromEntries((s||'').split('|').filter(Boolean).map(x=>{const[k,v]=x.split(':');return[k,v.split(';').map(p=>p.split(',').map(Number))]}));
const SET={S:[3,10,90],H:[3,8,120],I:[3,12,60],C:[3,12,60],P:[3,8,120]};
/* 照片：有官網照片就用官網的，沒有就用 APP 裡的 */
/* 沒有自己的照片，用官網那張（1200 見方）圈出來 */
const SQ=['pull-up-bar','dip-bars'];
/* data.js 的裁切是照「補成正方形」的照片量的；長方形照片要換算，不然上下或左右會被切掉 */
const sqCrop=(c,w,h)=>{const m=Math.max(w,h),f=(v,s)=>Math.max(0,Math.min(100,(v/100*m-(m-s)/2)/s*100));return[f(c[0],w),f(c[1],h),f(c[2],w),f(c[3],h)]};
const pic=(eq,b,m)=>{const br=EQ[eq].brands?.[b];if(br?.pic&&DIM[br.v]){const[w,h]=DIM[br.v];return{src:br.pic.src.replace('{w}',1200),w,h,crop:sqCrop(br.pic.crop,w,h),alt:br.b+' '+br.en}}const g=m.img||LIMG[eq];if(g)return{src:'images/'+g[0],w:g[1],h:g[2],crop:m.crop||[0,0,100,100],alt:EQ[eq].zh};const o=SQ.includes(eq)&&EQ[eq].pic;if(o)return{src:o.src.replace('{w}',1200),w:1200,h:1200,crop:o.crop,alt:o.n};return null};
const P=(p,[x,y])=>[x/100*p.w,y/100*p.h];
const label=(p,tags,ns)=>{const[cx0,cy0,cx1,cy1]=p.crop,x0=cx0/100*p.w,y0=cy0/100*p.h,W=(cx1-cx0)/100*p.w,H=(cy1-cy0)/100*p.h,u=Math.max(W,H*.72)/800,used=[],all=tags.flatMap(t=>t.map(q=>P(p,q)));
 const seg=(q,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dy)},segs=[];
 return tags.map((pts,i)=>{const c=pts.map(q=>P(p,q)),mx=c.reduce((a,b)=>a+b[0],0)/c.length,my=c.reduce((a,b)=>a+b[1],0)/c.length,oth=all.filter(b=>!c.some(q=>q[0]===b[0]&&q[1]===b[1]));let best,bs=-1e9;
  for(const r of [95,125,160,200])for(let a=0;a<360;a+=20){const x=mx+Math.cos(a*Math.PI/180)*r*u,y=my+Math.sin(a*Math.PI/180)*r*u;if(x<x0+42*u||x>x0+W-42*u||y<y0+42*u||y>y0+H-42*u)continue;const d=Math.min(...all.map(b=>Math.hypot(b[0]-x,b[1]-y)-10*u),...used.map(b=>Math.hypot(b[0]-x,b[1]-y)-45*u),1e4);
   /* 號碼球不壓別人的線，自己的線也不壓別人的球和圈 */
   const near=(v,m)=>Math.max(0,m*u-v),hit=segs.reduce((n,g)=>n+near(seg([x,y],g[0],g[1]),46),0)+c.reduce((n,q)=>n+used.reduce((k,b)=>k+near(seg(b,q,[x,y]),46),0)+.5*oth.reduce((k,b)=>k+near(seg(b,q,[x,y]),30),0),0);
   /* 兩條線不要交叉成 X */
   const sd=(a,b,p)=>Math.sign((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])),X=c.reduce((n,q)=>n+segs.filter(g=>sd(q,[x,y],g[0])!==sd(q,[x,y],g[1])&&sd(g[0],g[1],q)!==sd(g[0],g[1],[x,y])).length,0);
   const s=Math.min(d,75*u)-r*u*.12-hit*2-X*60*u;if(s>bs){bs=s;best=[x,y]}}
  const[tx,ty]=best||[mx,my];c.forEach(q=>segs.push([q,[tx,ty]]));used.push([tx,ty]);return`<g>${c.map(([x,y])=>`<path d="M${tx} ${ty}L${x} ${y}" stroke="#0d7a6f" stroke-width="${6*u}"/><circle cx="${x}" cy="${y}" r="${27*u}" fill="none" stroke="#e8552f" stroke-width="${7*u}"/>`).join('')}<circle cx="${tx}" cy="${ty}" r="${38*u}" fill="#0d7a6f"/><text x="${tx}" y="${ty+12*u}" style="font-size:${34*u}px">${ns[i]}</text></g>`}).join('')};
const photo=(p,tags,ns)=>{const[a,b,c,d]=p.crop;return`<svg viewBox="${a/100*p.w} ${b/100*p.h} ${(c-a)/100*p.w} ${(d-b)/100*p.h}" style="max-height:480px" role="img" aria-label="${p.alt}"><image href="${p.src}" width="${p.w}" height="${p.h}"/>${tags.length?label(p,tags,ns):''}</svg>`};
const zoom=(p,pts)=>{const c=pts.map(q=>P(p,q)),xs=c.map(v=>v[0]),ys=c.map(v=>v[1]),base=Math.max((p.crop[2]-p.crop[0])/100*p.w,(p.crop[3]-p.crop[1])/100*p.h*.72),s=Math.max(base*.3,Math.max(...xs)-Math.min(...xs)+base*.16,Math.max(...ys)-Math.min(...ys)+base*.16),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;return`<svg viewBox="${cx-s/2} ${cy-s/2} ${s} ${s}" role="img" aria-label="照片放大"><rect x="${cx-s}" y="${cy-s}" width="${2*s}" height="${2*s}" fill="#fff"/><image href="${p.src}" width="${p.w}" height="${p.h}"/>${c.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${s*.1}" fill="none" stroke="#e8552f" stroke-width="${s/42}"/>`).join('')}</svg>`};
const link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const names=a=>[...new Set(a)].map(x=>LS.MN[x]).join('、');
/* 要練的部位分組（滑輪機、啞鈴這種動作很多的才用） */
const GP=[['胸',['chest','upperchest']],['背',['lats','midback','lowback','traps']],['肩膀',['frontdelt','sidedelt','reardelt','rotator']],['手臂',['biceps','triceps','forearm']],['腿',['quads','hams','adductors','calves','shin']],['屁股',['glutes','abductors']],['肚子和腰',['abs','obliques']],['其他',['neck','heart','recovery']]];
const grp=x=>GP.findIndex(g=>g[1].includes(EX[x].p[0]));
const lesson=(eq,ex,b)=>{const f=LS.E[eq+'/'+ex]||LS.E[ex];return typeof f==='function'?f(b,eq):f};
/* o：pick 換掉最上面的選單（動作頁用）、mine 自己拍的照片、under 照片下面多放的東西 */
const supervised=new Set(['neck-4way','turkish-get-up','ground-base-high-pull','kb-clean','kb-swing','box-jump','assisted-nordic','reverse-hyper','good-morning']);
const page=(m,x,b,o={})=>{if(m==='pec-deck')return FLY(x,o);const e=EQ[m],y=EX[x],M={...(LS.M[m]||{}),...(LS.M[m]?.bs?.[b]||{})},Lx=lesson(m,x,b);
 const L={...Lx,...(Lx.on?.[m]||{})},br=e.brands?.[b],pc=pic(m,b,M),co=parse(M.br?.[b]??M.co);
 const yp=L.p||y.p,ys=L.s||y.s;let steps=(L.steps||(typeof M.s==='function'?M.s(b,x):M.s)||[]).filter(Boolean);const xs=L.set||[];steps=steps.concat(xs);
 const tagged=pc?steps.filter(s=>co[s[0]]):[],num=s=>steps.indexOf(s)+1;
 const many=e.ex.length>6,btn=(k)=>`<button data-x="${k}" aria-pressed="${k===x}">${LS.SN?.[k]||EX[k].zh}</button>`;
 const parts=e.ex.length<2?'':many?`<p class="gp">想練哪裡</p><div class="row">${GP.map((g,i)=>{const h=e.ex.filter(k=>grp(k)===i);return h.length?`<button data-x="${i===grp(x)?x:h[0]}" aria-pressed="${i===grp(x)}">${g[0]}</button>`:''}).join('')}</div><p class="gp gp2">動作</p><div class="row">${e.ex.filter(k=>grp(k)===grp(x)).map(btn).join('')}</div>`:`<p class="gp">這台可以練</p><div class="row">${e.ex.map(btn).join('')}</div>`;
 const restricted=x==='leg-press-calf-raise'||(m==='hack-squat-machine'&&x==='smith-calf-raise');
 if(restricted)return `<div class="pt">${o.pick??parts}<p class="warnln"><b>${m==='hack-squat-machine'?'哈克機':'腿推機'}提踵 · 需確認機型</b><br>尚未確認這款踏板與止擋適合提踵。請先使用專用提踵機，不要在負重時移腳或讓腳跟懸在踏板外。若要使用這台，先請教練核對原廠允許的動作及防滑、止擋和回鎖方式。</p></div>${o.mine||''}${o.under||''}${LS.stop('knee')}`;
 if(supervised.has(x))L.ask='請先由合格教練現場確認動作能力、起始阻力及安全退出方式，再嘗試這項動作。<br>'+L.ask;
 const refs=[];
 if(ys.includes('hipflexors'))refs.push(['https://pubmed.ncbi.nlm.nih.gov/39518756/','髖屈肌活動研究']);
 if(x.includes('leg-press'))refs.push(['https://pmc.ncbi.nlm.nih.gov/articles/PMC7369968/','腿推肌電研究綜述']);
 if(x.includes('calf'))refs.push(['https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835/','坐姿與站姿提踵研究']);
 if(x==='bird-dog')refs.push(['https://www.acefitness.org/resources/everyone/exercise-library/14/bird-dog/','ACE 鳥狗式']);
 if(x==='trx-y-fly')refs.push(['https://journals.sagepub.com/doi/10.1177/10538127251320329','Y 字上舉研究（非特定懸吊帶）']);
 if(L.rg==='heart')refs.push(['https://www.cdc.gov/physicalactivity/basics/measuring/index.html','CDC 談話測試']);
 L.src=[...(L.src||[]),...refs];
 if(ys.includes('hipflexors'))L.one+=' 髖屈肌帶動大腿靠近軀幹，腹肌協助控制骨盆與軀幹。大腿前側出力不一定是錯誤。';
 if(x==='bird-dog'){L.main='核心穩定（腹部與背部）';L.ok='骨盆保持水平、腰部不塌，無須追求下背痠感。'}
 if(x==='seated-calf-machine')L.one+=' 屈膝時比目魚肌仍會出力，腓腸肌也會參與。';
 if(['standing-calf-machine','smith-calf-raise','db-calf-raise'].includes(x))L.one+=' 站姿伸膝通常更有利於訓練腓腸肌，比目魚肌也會參與。';
 const brs=(e.brands||[]).filter(v=>v.pic);const brand=brs.length>1?`<p class="gp">你眼前是哪一台（看機器上的字）</p><div class="les">${e.brands.map((v,i)=>v.pic?`<button data-b="${i}" aria-pressed="${i===b}">${v.b}<small>${v.s||''}</small></button>`:'').join('')}</div>`:'';
 const D=y.type,set=L.much||SET[D]||SET.S,fe=L.fe||[];
 const alt=(e.kind==='cardio'||L.alt===0)?'':ys.filter(k=>LS.ALT[k]&&!LS.ALT[k][1].includes(m)&&!yp.includes(k)).slice(0,3).map(k=>LS.MN[k].replace(/（.*/,'')+'→'+(k==='reardelt'&&m==='cable-machine'?'滑輪後肩飛鳥':LS.ALT[k][0])).join('；');const kind=e.kind,up=L.up||(kind==='cable'||e.load==='pin'?'下次再往下加一格；有小加重片就先用小的。':kind==='plate'?'下次兩邊各加最小的一片。':/dumbbell|kettlebell/.test(m)||/^db-|^kb-/.test(x)?'下次換重一級的。':kind==='free'||m==='smith-machine'?'下次兩邊各加最小的一片。':'下次每組多做 1、2 下，再做難一點的版本。');
 const v=br?.v,vy=y.v?.v,own=v&&e.ex.length<4;
 return`<div class="pt">${o.pick??parts}<div class="body">${LS.man(yp,L.lo||ys)}<div><i><span class="dot" style="background:var(--hi)"></span>主要練</i><b>${L.main||names(yp)}</b></div>${ys.length?`<div><i><span class="dot" style="background:var(--lo)"></span>也會練到</i><b>${L.also||names(ys)}</b></div>`:''}</div>
 <p class="also">${e.ex.length>1?`<b style="color:var(--ink)">${L.zh||y.zh}：</b>`:''}${L.one}</p>${L.more||''?`<p class="also">${L.more}</p>`:''}${alt?`<p class="also">若想另外加強這些部位，可參考：${alt}。</p>`:''}${brand}</div>${o.mine||''}
 <div class="pic">${pc?photo(pc,tagged.map(s=>co[s[0]]),tagged.map(num)):y.d?`<img src="images/${y.d[0]}" alt="${y.zh}">`:''}</div>
 ${tagged.length?`<div class="leg">${steps.slice(0,num(tagged.at(-1))).map((s,i)=>`<span${co[s[0]]?'':' class="nt"'}><i class="n" style="font-style:normal${co[s[0]]?'':';background:none;color:var(--sel);box-shadow:inset 0 0 0 2px var(--sel)'}">${i+1}</i>${s[1]}</span>`).join('')}</div>`:''}
 <p class="mute" style="margin-top:6px">${L.d||M.d||''}</p>${o.under||''}<p class="warnln">${L.ask}${L.rg==='heart'?'':'<br>'+LS.HEART}</p>
 ${steps.length?`<h2>${L.sh||(e.kind==='free'||e.kind==='small'||e.kind==='body'?'先準備好':tagged.length===steps.length?`先調這${'零一兩三四五六七八'[steps.length]}個地方`:'先調好這些')}</h2>`:''}
 ${steps.map((s,i)=>{const z=pc&&co[s[0]];return`<div class="st${z?'':' np'}">${z?zoom(pc,z):''}<div><b><span class="n">${i+1}</span>${s[1]}</b><p>${s[2]}</p>${s[3]?`<p class="ok">${s[3]}</p>`:''}</div></div>${s[4]?(typeof s[4]==='function'?s[4]():s[4])+'<div style="height:14px"></div>':''}`}).join('')}
 <h2>${L.ph||`動作要點 · ${L.main||names(yp.slice(0,1))}`}</h2><p class="mute" style="font-size:15px;margin-bottom:4px">每組開始前照順序念：${L.order}。</p>
 ${L.ps.map(p=>`<div class="ps"><h3>${p.t}</h3>${p.v}<p>${p.s}。${p.d}</p>${p.c?`<p class="ok">檢查：${p.c}</p>`:''}<div class="bads">${p.bad.map(z=>`<div${z[0]?'':' class="nf"'}>${z[0]}<p><b>✗ ${z[1]}</b>${z[2]}</p></div>`).join('')}</div></div>`).join('')}
 <h2>${L.mv.h}</h2><div class="warnln" style="margin:0 0 12px"><b>${L.try||'先輕輕試一次，不會痛再做。'}</b><br>${L.rg==='heart'?'':'圖示角度與秒數是參考。以舒適、可控的範圍為準，自然伸直時避免猛撞或超伸。'}不要憋氣。${L.swing?'':'不要用甩的。'}${L.quiet??(e.load==='pin'||kind==='cable'?'鐵片輕輕放，不要「鏘」一聲。':kind==='plate'?'握臂輕輕放回去，不要用撞的。':'')}<p class="mute" style="color:inherit;margin-top:6px">不憋氣、先從輕的開始、會痛就停：${link('https://www.aafp.org/pubs/afp/issues/2003/0115/p371.html','美國家庭醫師學會')}。${L.swing?'':'不要甩、輕放：教學經驗。'}</p></div>
 <div class="duo">${[L.mv.a,L.mv.b].map(a=>`<div class="fg">${a[0]}<b>${a[1]}</b>${a[2]}</div>`).join('')}</div>${L.fin?`<p style="margin-top:12px"><b>做完怎麼收：</b>${L.fin}</p>`:''}
 <h2>做多少</h2>${L.muchH||`<div class="do"><div><b>${set[0]}</b>組</div><div><b>${set[1]}</b>${set[3]||'下'}</div><div><b>${set[2]}</b>秒休息</div></div>`}<p class="mute" style="margin-top:8px">${L.muchT||(D==='S'||D==='I'?`組數和休息是範例，可以先少做幾組。次數參考${link('https://pubmed.ncbi.nlm.nih.gov/19204579/','美國運動醫學會')}給新手的 8–12 下。`:'組數與休息可依疲勞和動作控制調整。')}${L.one1?'一邊做完換另一邊，兩邊下數一樣。':''}</p>
 ${L.noup?'':`<p style="margin-top:10px"><b>${L.upT||(/粗一點的帶子/.test(L.up||'')?'什麼時候變難一點：':'什麼時候加重量：')}</b>${L.upW||'能持續穩定完成目標，仍有餘力且無痛，再考慮小幅增加。'}${up}加了以後姿勢跑掉，就退回來。<span class="mute">（怎麼加是教學經驗）</span></p>`}
 <h2>哪些地方可能出力</h2><div class="fg yes" style="padding:12px 16px;text-align:left;font-size:17px">${L.ok.replace(/，就對了。/g,'。')}</div>
 ${fe.length?`<h2>感覺怪怪的？</h2><p class="mute" style="font-size:15px">出力感不是判斷動作正確的唯一依據。疼痛、麻木或失去控制立即停止，勿忍痛重試。以下僅是可能原因與無痛時的調整方向。${L.noload||'寫「減重量」，但你已經在最輕的，或沒有重量可以減：改做簡單一點的版本，或先停，請現場人員幫忙。'}</p><div class="fix">${fe.map(z=>`<p><b>${z[0]}</b>${z[1]}</p>`).join('')}</div>`:''}
 ${L.myth?.length?`<h2>${L.mythH||'這個不用做'}</h2><div class="fix">${L.myth.map(z=>`<p><b>${z[0]}</b>${z[1]}</p>`).join('')}</div>`:''}
 ${LS.stop(L.rg)}
 ${own?`<button class="btn sec" style="margin-top:20px" data-yt="${v}">▶ 看官方影片（要有網路）</button>`:vy?`<button class="btn sec" style="margin-top:20px" data-yt="${vy}">▶ 看教學影片（要有網路）</button>`:''}
 <p class="mute" style="margin-top:14px">依據：${[own&&link('https://www.youtube.com/watch?v='+v,br.b+' 這台的官方影片'),br?.u&&own&&link(br.u,br.b+' 官網'),!own&&vy&&link('https://www.youtube.com/watch?v='+vy,'教學影片（'+y.v.c+'）'),...(L.src||[]).map(s=>link(s[0],s[1]))].filter(Boolean).join('、')||'教學經驗'}${L.srcT?'。'+L.srcT:''}。${window.REV||''}</p>`}
window.TEACH={page,has:(m,x)=>m==='pec-deck'||!!lesson(m,x,0)};
}
