(()=>{
 const $=s=>document.querySelector(s)
 const bar=document.createElement('div')
 bar.id='ht-progress'
 document.body.append(bar)
 function progress(){
  bar.style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%'
 }
 addEventListener('scroll',progress,{passive:true})
 progress()
 const toc=document.createElement('details')
 toc.id='ht-toc'
 toc.innerHTML='<summary>章节目录</summary>'
 document.querySelectorAll('h2').forEach((h,i)=>{
  h.id ||= 'ht-section-'+i
  const a=document.createElement('a')
  a.href='#'+h.id
  a.textContent=h.innerText.trim()
  a.onclick=()=>toc.open=false
  toc.append(a)
 })
 if(toc.children.length>1)document.body.append(toc)
 document.querySelectorAll('.ht-end [data-copy]').forEach(b=>b.onclick=async()=>{
  const label=b.textContent
  try{await navigator.clipboard.writeText(b.dataset.copy); b.textContent='已复制';setTimeout(()=>b.textContent=label,1500)}
  catch{prompt(label,b.dataset.copy)}
 })
 $('#ht-print').onclick=()=>print()
 const modal=document.createElement('dialog')
 modal.id='ht-zoom'
 modal.innerHTML='<button>关闭 ×</button><div></div>'
 modal.querySelector('button').onclick=()=>modal.close()
 document.body.append(modal)
 document.querySelectorAll('svg,img').forEach(el=>{
  if(el.closest('a,button,dialog,nav,header, .leaflet-container')||(!el.matches('svg.chart,figure svg') && (el.clientWidth<200||el.clientHeight<65)))return
  const zoom=()=>{
   const copy=el.cloneNode(true)
   modal.lastChild.replaceChildren(copy)
   modal.showModal()
  }
  el.style.cursor='zoom-in'
  el.addEventListener('click',zoom)
  el.tabIndex=0
  el.addEventListener('keydown',e=>{if(e.key==='Enter')zoom()})
 })
})()
