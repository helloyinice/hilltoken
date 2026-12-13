import {getCollection} from 'astro:content'
export const topics=[
 ['infra','AI Infra','从芯片到云服务，追踪一枚 Token 经过的基础设施。',['006','009','007','003']],
 ['capital','商业与资本','谁出钱、谁承担风险，谁能从用量增长中获利？',['008','009','007','006']],
 ['cities','城市与空间','从香港的街区、道路和电网读懂产业选址。',['004','003']],
 ['create','技术与创造','建站实验、工具笔记与新技术观察。',['001','005a','005','002']]
].map(([id,name,intro,ids])=>({id,name,intro,ids}))
export const notes=(await getCollection('notes')).map(({data,id})=>({...data,id,date:data.publishedTime.slice(0,10),tags:topics.filter(t=>t.ids.includes(data.order))})).sort((a,b)=>b.publishedTime.localeCompare(a.publishedTime))
if(new Set(notes.map(n=>n.order)).size!==notes.length)throw Error('文章编号重复')
