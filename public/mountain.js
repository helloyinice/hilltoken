(()=>{
 const $=s=>document.querySelector(s),body=document.body
 const footer=$('footer[data-paths]')
 if(!footer)return
 const paths=JSON.parse(footer.dataset.paths)
 const pick=items=>items[Math.floor(Math.random()*items.length)]
 document.querySelectorAll('[data-wander]').forEach(a=>{
   a.onclick=e=>{
    e.preventDefault()
    const choices=paths.filter(path=>path!==location.pathname+location.hash)
    const path=pick(choices)
    if(path===location.pathname)scrollTo(0,0)
    else location.assign(path)
   }
 })
 const thoughts=JSON.parse(footer.dataset.thoughts)
 $('#thought').textContent=pick(thoughts)+'　↗'
 const age=$('#age')
 const now=new Date(),day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())
 age.textContent='首篇至今 '+Math.max(1,1+(day-Date.parse(age.dataset.start))/86400000)+' 天'
 if(now.getMonth()===10&&now.getDate()===17)age.textContent='今天是山外有词的生日 ✦'
 try{body.classList.toggle('ink-night',localStorage.getItem('ht-night')==='yes')}catch{}
 const toggleTheme=()=>{
  const night=body.classList.toggle('ink-night')
  try{localStorage.setItem('ht-night',night?'yes':'no')}catch{}
 }
 $('#theme-foot').onclick=toggleTheme
 if(!body.classList.contains('home'))return
 function clock(){
  $('#local-time').textContent=new Date().toTimeString().slice(0,5)+'　·　当地时间'
 }
 clock()
 setInterval(clock,15000)
 $('#sun-switch').onclick=toggleTheme
 const focus=$('#focus-hill')
 function view(on){
  if(body.classList.contains('flat'))return
  if(on)window.scrollTo({top:0,behavior:'instant'})
  body.classList.toggle('only-hills',on)
  focus.setAttribute('aria-pressed',on)
  focus.setAttribute('aria-label',on?'退出纯享山景':'纯享山景')
  if(on)focus.focus({preventScroll:true})
  else focus.blur()
 }
 focus.onclick=()=>view(!body.classList.contains('only-hills'))
 let taps=0,timer
 $('.mast-brand').addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||body.classList.contains('flat'))return
  e.preventDefault()
  window.scrollTo({top:0,behavior:'instant'})
  clearTimeout(timer)
  timer=setTimeout(()=>taps=0,1800)
  if(++taps===5){taps=0;view(true)}
 })
 document.addEventListener('keydown',e=>{
  const active=body.classList.contains('only-hills')
  if(e.key==='Escape'&&active)view(false)
  if(e.code==='Space'&&!e.repeat&&!body.classList.contains('menu-open')&&
    (active||scrollY<20)&&(!e.target.closest('button,input,textarea,select,a')||e.target===focus)){
     e.preventDefault();view(!active)
  }
 })
})()
