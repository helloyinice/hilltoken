import {paper} from './studyPaper'
export function ridgeStudy([left=346,right=280,valley=106,width=34]=[]){
 const l=672-left,r=672-right,v=672-valley
 const vertices=[[116,672],[356,l],[538,v],[704,r],[908,672]]
 const points=vertices.map(p=>p.join(',')).join(' ')
 const slopes=vertices.slice(1).map(([x,y],i)=>{
  const [a,b]=vertices[i],dx=(x-a)*.16,dy=(y-b)*.16
  return 'M'+(a-dx)+' '+(b-dy)+'L'+(x+dx)+' '+(y+dy)
 }).join('')
 const arc=(x,radius,rise,run,sign)=>[x+sign*radius*run/Math.hypot(run,rise),672-radius*rise/Math.hypot(run,rise)].join(' ')
 const angle=(rise,run)=>(Math.atan2(rise,run)*180/Math.PI).toFixed(1)
 const tick=(x,y)=>`<use href="#tick" x="${x}" y="${y}"/>`
 const svg=paper('山形')+`
<g stroke-dasharray="10 6 2 6" opacity=".75">
${vertices.map(([x,y])=>`<path d="M${x} ${y-122}V778M79 ${y}H941"/>`).join('')}
<path d="M788 126V446M663 236H908"/>
</g>
<g opacity=".57" stroke-width="1.7">
<path d="${slopes}"/>
<polyline points="${points}" transform="translate(0 -12)" stroke-dasharray="7 5"/>
<circle cx="356" cy="${l}" r="64"/><circle cx="704" cy="${r}" r="60"/><circle cx="538" cy="${v}" r="48"/>
</g>
<path d="M66 ${l}V672M54 ${l}H327M54 672H966M955 ${r}V672M719 ${r}H968M116 737H908M116 788H908M116 762V804M908 762V804"/>
${vertices.map(([x])=>tick(x,737)).join('')}
${[[66,l],[66,672],[955,r],[955,672],[116,788],[908,788],[740,152],[836,152],[863,188],[863,284],[898,284],[898,r]].map(([x,y])=>tick(x,y)).join('')}
<path d="M740 140V303M836 140V303M725 152H853M722 188H878M722 284H913M863 175V297M898 284V${r}"/>
</g>
<text x="36" y="61" style="font-size:23px;letter-spacing:3px">HILLTOKEN / RIDGE STUDY</text>
<text x="988" y="61" text-anchor="end" class="red">山形构造研究　·　02</text>
<text x="51" y="527" transform="rotate(-90 51 527)">${left} u</text>
<text x="983" y="559" transform="rotate(-90 983 559)">${right} u</text>
<text x="776" y="141">96</text><text x="874" y="243">96</text><text x="910" y="${(284+r)/2+6}">${r-284}</text>
<rect x="740" y="188" width="96" height="96" fill="#ff4b18"/>
<path d="M740 188l96 96m0 -96l-96 96" stroke="#96301e" opacity=".5"/>
<g fill="none" stroke-linecap="butt">
<polyline points="${points}" stroke="url(#lead)" stroke-width="${width}"/>
<polyline points="${points}" stroke="#111" stroke-width="1.6"/>
<polyline points="${points}" stroke="#292621" stroke-width="${width+1}" opacity=".21" transform="translate(2 -2)"/>
<g stroke="#a64b2c" stroke-width="2">
<path d="M225 672A109 109 0 0 0 ${arc(116,109,left,240,1)}M804 672A104 104 0 0 1 ${arc(908,104,right,204,-1)}"/>
<path d="M204 206Q286 203 329 ${l-47}l-15 -9m15 9l-2 -17M624 192Q656 172 714 205l-13 -14m13 14l-19 1M588 ${v+46}L551 ${v+14}l7 16m-7 -16l17 2"/>
<path d="M447 ${Math.min(l,r)-12}V${Math.max(l,r)+12}M436 ${l}H460M437 ${r}H460"/>
</g>
</g>
<g fill="#f5f2ea" stroke="#9b4229" stroke-width="2">${vertices.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join('')}</g>
<text x="108" y="191" class="note" transform="rotate(-5 108 191)">左峰起势</text>
<text x="487" y="201" class="note" transform="rotate(-4 487 201)">一枚朱砂</text>
<text x="598" y="${v+43}" class="note">谷底转折</text>
<text x="466" y="${(l+r)/2+7}" class="red">Δ ${Math.abs(left-right)}</text>
<text x="231" y="643" class="red">α ${angle(left,240)}°</text>
<text x="727" y="643" class="red">β ${angle(right,204)}°</text>
${vertices.slice(1).map(([x],i)=>`<text x="${(x+vertices[i][0])/2}" y="725" text-anchor="middle">${x-vertices[i][0]}</text>`).join('')}
<text x="512" y="815" text-anchor="middle">792 u</text>
<g stroke="#403d36" fill="none" stroke-width="2">
<path d="M83 923l43 -66 49 66 42 -50 36 50M81 923H260"/>
<path d="M349 ${888-width/2}H524M349 ${888+width/2}H524M476 855V918"/>${tick(476,888-width/2)}${tick(476,888+width/2)}
</g>
<path d="M349 888H449" stroke="url(#lead)" stroke-width="${width}"/>
<text x="531" y="895">${width} u</text>
<text x="675" y="885" class="note">两峰错落，一笔成山</text>
<text x="677" y="918" class="fine">05 NODES　/　04 SEGMENTS</text>
<text x="36" y="986" class="fine">HILLTOKEN　 /　山外有词　　·　　${left===346&&right===280&&width===34&&valley===106?'定稿测绘':'设计试稿'}</text>
<text x="988" y="986" text-anchor="end" class="fine">1024 × 1024 u　 /　 02</text>
<rect width="1024" height="1024" filter="url(#grain)" opacity=".085"/>
</svg>`
 return svg
}
