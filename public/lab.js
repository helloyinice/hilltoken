(()=>{
 const stops=[...document.querySelectorAll('.stops button')]
 let step=0
 function move(i){
  step=i
  stops.forEach((s,j)=>s.setAttribute('aria-pressed',String(i===j)))
  document.querySelectorAll('#journey p').forEach((p,j)=>p.hidden=i!==j)
  document.querySelector('#step').textContent=i===4?'重新出发 ↻':'下一站 →'
  document.querySelector('.stops').style.setProperty('--step',i)
 }
 stops.forEach((b,i)=>b.onclick=()=>move(i))
 document.querySelector('#step').onclick=()=>move((step+1)%5)
 const fmt=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2})
 document.querySelectorAll('.experiment').forEach(form=>{
  const $=s=>form.querySelector(s)
  function render(){
   const [a,b,c,d,e]=[...form.querySelectorAll('input')].map(el=>{
    el.previousElementSibling.textContent=el.value+' '+el.dataset.unit
    return +el.value
   })
   let line,ref,mark=1,answer,legend
   if(form.id==='price'){
    const price=100-a
    line=x=>price*(1+19*x)
    ref=()=>100
    mark=(b-1)/19
    answer=fmt(price*b)+' · 收入指数'
    legend='横轴为用量 1–20 倍，虚线为原收入。持平需 '+fmt(100/price)+' 倍用量。'
   }else if(form.id==='capacity'){
    const margin=b-d*e
    line=x=>margin*8760*x/10000
    ref=()=>0
    mark=c/100
    const net=line(mark)
    answer=net>0?fmt(a/net)+' 年回本':'无法回本'
    legend='利用率从 0 到 100%，虚线为零。当前年净流入 '+fmt(net)+' 万元。'
   }else{
    line=x=>100*(1+a/100)**(b*x)
    ref=x=>100+a*b*x
    answer=fmt(line(1))+' · 期末余额'
    legend='横轴为 0–'+b+' 年，虚线为固定增长，期末 '+fmt(ref(1))+'。'
   }
   const lo=Math.min(0,line(1)),hi=Math.max(1,line(1),ref(1))
   const y=v=>160-(v-lo)/(hi-lo)*135
   const path=f=>Array.from({length:81},(_,i)=>(i?'L':'M')+(10+i*4.5)+' '+y(f(i/80))).join(' ')
   $('.scenario').setAttribute('d',path(line))
   $('.baseline').setAttribute('d',path(ref))
   $('circle').setAttribute('cx',10+360*mark)
   $('circle').setAttribute('cy',y(line(mark)))
   $('output').textContent=answer
   $('.legend').textContent=legend
  }
  form.oninput=render
  form.onreset=()=>requestAnimationFrame(render)
  render()
 })
})()
