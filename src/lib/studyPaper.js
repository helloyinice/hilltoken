export function paper(name,glyphs=''){
 const ticks=Array.from({length:33},(_,i)=>`<path d="M${i*32} 0v${i%4?6:13}"/>`).join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048" viewBox="0 0 1024 1024" role="img" aria-labelledby="title">
<title id="title">HillToken ${name}构造研究 · 根据定稿重绘</title>
<defs>
<pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0H32" fill="none" stroke="#87816f" opacity=".19"/></pattern>
<pattern id="lead" width="17" height="19" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
<rect width="17" height="19" fill="#393733"/>
<path stroke="#191918" stroke-width="2.3" d="M0 0V19M5 0L4 19M12 0V19M15 0L16 19"/>
<path stroke="#c7bb9e" opacity=".52" stroke-width=".95" d="M2 0L3 19M9 0L8 19M14 1L13 17"/>
<path stroke="#cac0af" opacity=".24" d="M0 4L17 12M0 11L17 19"/>
</pattern>
<filter id="grain"><feTurbulence baseFrequency=".65" numOctaves="3" stitchTiles="stitch"/></filter>
<g id="letters">${glyphs}</g>
<path id="tick" d="M-6 7L6 -7" stroke-width="2"/>
<g id="cross"><path d="M-10 0H10M0 -10V10"/><circle r="5"/></g>
<style>
text{font:18px Menlo,monospace;fill:#47443d}
.note{font:25px 'Kaiti SC',STKaiti,serif;fill:#80432c}
.fine{font:15px Menlo,monospace;letter-spacing:1px}
.red{fill:#a03c21}
</style>
</defs>
<rect width="1024" height="1024" fill="#f6f2e7"/>
<rect width="1024" height="1024" fill="url(#grid)"/>
<g fill="none" stroke="#544f46" stroke-width="1.3">
${ticks}
<path d="M36 89H988M36 948H988"/>
<use href="#cross" x="36" y="89"/><use href="#cross" x="988" y="89"/>
`
}
