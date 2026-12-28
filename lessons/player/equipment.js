window.pecDiagram=rear=>{
const labels=[[88,144,17,143,'選重量'],[176,42,256,24,'握臂起點'],[179,193,256,203,'座椅高度'],rear?[214,105,256,109,'橫握把']:[226,117,256,109,'直握把']]
return `<svg class="machine-map" viewBox="0 0 332 236" role="img" aria-label="蝴蝶機四個調整位置示意"><rect width="332" height="236" rx="18" fill="#eff8f5"/><ellipse cx="153" cy="211" rx="92" ry="12" fill="#d6eae4"/>
<g stroke-linecap="round" stroke-linejoin="round" fill="none">
<path d="M85 203L158 214L207 206M104 194L181 205M99 201L99 57Q99 45 116 43L169 36M141 201V57Q141 43 159 40L197 34" stroke="#375659" stroke-width="9"/>
<path d="M141 196V58Q141 45 161 42L197 36" stroke="#789696" stroke-width="3"/>
<path d="M78 74L106 78L116 72V191L105 198L78 194Z" stroke="#365357" fill="#557377" stroke-width="3"/>
<path d="M83 89L100 92V186L83 184Z" fill="#213f43"/>
${Array.from({length:12},(_,i)=>'<path stroke="#89a4a1" d="M83 '+(101+i*7)+'l17 2"/>').join('')}
<path d="M163 207V123M178 211V175" stroke="#526f72" stroke-width="8"/>
<path d="M178 194V174" stroke="#a4b9b9" stroke-width="5"/>
<rect x="147" y="94" width="26" height="69" rx="8" fill="#203f42" stroke="#466669" stroke-width="3"/>
<path d="M151 173L177 166L202 170Q209 173 202 180L177 187L151 182Z" fill="#243e44" stroke="#547276" stroke-width="3"/>
<path d="M129 111V65L157 48L193 42L226 65V130" stroke="#426467" stroke-width="7"/>
<path d="M128 63L156 46L193 40L226 63" stroke="#8aa6a6" stroke-width="3"/>
<path d="M129 104h14M226 105h-16" stroke="${rear?'#11957f':'#152f34'}" stroke-width="7"/>
<path d="M129 111v14M226 112v16" stroke="${rear?'#152f34':'#11957f'}" stroke-width="8"/>
<path d="M158 44L193 38" stroke="#284747" stroke-width="11"/>
${labels.map(([x,y,a,b,t],i)=>`<path d="M${x} ${y} L${a<50?65:243} ${b} H${a}" stroke="#0d8273" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="4" fill="#ff986c" stroke="white" stroke-width="1.5"/><circle cx="${a}" cy="${b}" r="10" fill="#08766a"/><text x="${a}" y="${b+4}" text-anchor="middle" fill="white" font-size="12" font-weight="700">${i+1}</text><text x="${a+13}" y="${b+4}" fill="#174e47" stroke="#eff8f5" stroke-width="4" paint-order="stroke" font-size="13" font-weight="600">${t}</text>`).join('')}</g></svg><p style="text-align:center;font-size:13px;color:#54716b;margin:6px 0 14px">位置示意，請以現場機型的標示為準</p>`
};
