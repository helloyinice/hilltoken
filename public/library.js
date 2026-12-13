(()=>{
 const $=s=>document.querySelector(s), list=$('.ht-list'), rows=[...list.children]
 let index={}, reverse=false
 function refresh(){
   const q=$('#search').value.trim().toLowerCase()
   for(const row of rows){
    const {tags,date,id}=row.dataset
    row.hidden=!tags.includes($('#filter').value)||!date.startsWith($('#year').value)||!(row.textContent+(index[id]||'')).toLowerCase().includes(q)
   }
   $('output').textContent=rows.filter(r=>!r.hidden).length+' 篇'
 }
 $('.ht-tools').oninput=refresh
 $('#sort').onclick=e=>{
   reverse=!reverse
   list.append(...(reverse?[...rows].reverse():rows))
   e.target.textContent=reverse?'最早在前 ↑':'最新在前 ↓'
 }
 $('#view').onclick=e=>e.target.textContent=list.classList.toggle('tiles')?'列表视图':'卡片视图'
 fetch('/search.json').then(r=>r.json()).then(data=>{index=data;refresh()}).catch(()=>$('#search').placeholder='搜索标题和摘要')
 if(location.hash==='#search')$('#search').focus()
})()
