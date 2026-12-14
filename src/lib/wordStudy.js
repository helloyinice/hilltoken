import {paper} from './studyPaper'
export function wordStudy(paths,[gap=250,shift=0,size=72]=[]){
 const dy=gap-250,dx=676-size/2,top=212-size/2
 const glyphs=paths.replace('112.0000 470.0000',(112+shift)+' 470').replace('112.0000 720.0000','112 '+(720+dy))
 const angle=(Math.atan2(237,170)*180/Math.PI).toFixed(1)
 const guides=(values,vertical)=>values.map((v,i)=>`<path d="M${vertical?v+' 240':85+' '+v}l${vertical?(i%3-1)+' 516':'854 '+(i%3-1)}"/>`).join('')
 const svg=paper('字标',glyphs)+`<g opacity=".48">${guides([112,129+shift,189+shift,299+shift,328+shift,414+shift,502+shift,562+shift,dx,dx+size,912],true)}${guides([268,290,336,470,528+dy,540+dy,581+dy,720+dy,725+dy],false)}</g>
<path stroke-dasharray="12 5 2 5" d="M512 100V775M80 512H948M348 500V762M243 ${653+dy}H450"/>
<path d="M70 470H954M70 ${720+dy}H954M70 453V${741+dy}M112 741V794M912 741V794M94 776H934"/>
<use href="#tick" x="70" y="470"/><use href="#tick" x="70" y="${720+dy}"/><use href="#tick" x="112" y="776"/><use href="#tick" x="912" y="776"/>
<g transform="translate(${dx} ${top})">
<path d="M0 -38V${size+10}M${size} -38V${size+10}M-10 -24h${size+20}M-12 0h${size+45}M-12 ${size}h${size+45}M${size+22} -10v${size+20}"/>
<path d="M-5 -19l10 -10M${size-5} -19l10 -10M${size+17} 5l10 -10M${size+17} ${size+5}l10 -10"/>
</g>
<g transform="translate(${shift} 0)">
<path d="M129 215V290M189 215V290M110 230H210"/>
<use href="#tick" x="129" y="230"/><use href="#tick" x="189" y="230"/>
<path d="M124 287l178 2 -1 184 -174 -1zM410 275l154 2 2 197 -154 1z"/>
<circle cx="358" cy="298" r="31"/><path d="M314 298h88M358 253v90"/></g>
</g>
<text x="36" y="61" style="font-size:23px;letter-spacing:3px">HILLTOKEN / FORM STUDY</text>
<text x="988" y="61" text-anchor="end" class="red">字标构造研究　·　01</text>
<text x="${136+shift}" y="213">60.4</text>
<text x="664" y="${top-33}">${size}</text><text x="${dx+size+32}" y="220">${size}</text>
<text x="55" y="630" transform="rotate(-90 55 630)">${gap} u</text>
<text x="424" y="802">800 u · 构图宽</text>
<text x="958" y="467">01</text><text x="958" y="${717+dy}">02</text>
<use href="#letters" fill="url(#lead)" stroke="#232220" stroke-width="6"/>
<use href="#letters" fill="none" stroke="#312a23" stroke-width="2.6" opacity=".58" transform="translate(-2.6 2.3)"/>
<rect x="${dx}" y="${top}" width="${size}" height="${size}" fill="#ff4b18"/>
<path d="M${dx} ${top}l${size} ${size}m0 -${size}l-${size} ${size}" stroke="#952b12" opacity=".48"/>
<g stroke="#984b31" fill="none" stroke-width="1.7">
<path d="M192 166Q282 150 ${337+shift} 259l-10 -7m10 7l-1 -14M788 166L${dx+size+8} 196M86 389h24v24"/>
<g transform="translate(0 ${dy})"><circle cx="348.4" cy="653" r="76.2"/><circle cx="348.4" cy="653" r="22.1"/>
<path d="M348.4 653l-106 188H116M348.4 653h32M348.4 653v-29"/>
<path d="M562.4 646.6l85 -118.5M562.4 646.6H752M647.4 646.6A85 85 0 0 0 612 577.6" stroke="#a35030"/>
<path d="M630 580L770 ${401-dy}H922M578 595L692 ${847-dy}H824"/></g>
</g>
<text class="note" x="97" y="157" transform="rotate(-4 97 157)">圆点与方点</text>
<text class="note" x="789" y="164" transform="rotate(-3 789 164)">朱砂点睛</text>
<text class="fine" x="789" y="197">#FF4B18</text>
<text class="note" x="737" y="382" transform="rotate(-3 737 382)">斜笔与水平线</text>
<text class="red" x="778" y="435" style="font-size:26px">α ≈ ${angle}°</text>
<text class="note" x="85" y="882" transform="rotate(-2 85 882)">字腔 · 横向宽度</text>
<text x="86" y="915">o　152.3 / 43.7 u</text>
<text x="410" y="858" class="fine">DETAIL K</text>
<g fill="none" stroke="#51493d" stroke-width="1.8">
<path d="M464 920H640M480 920l66 -92M535 920A55 55 0 0 0 512 875"/>
</g>
<text x="550" y="898" class="red">${angle}°</text>
<text class="note" x="710" y="880" transform="rotate(-2 710 880)">转折处收紧</text>
<text x="709" y="914" class="fine">k　Δx 43.2　Δy 60.2</text>
<text x="36" y="986" class="fine">HILLTOKEN　 /　山外有词　　·　　${gap===250&&shift===0&&size===72?'定稿测绘':'设计试稿'}</text>
<text x="988" y="986" text-anchor="end" class="fine">1024 × 1024 u　 /　 01</text>
<rect width="1024" height="1024" filter="url(#grain)" opacity=".085"/>
</svg>`
 return svg
}
