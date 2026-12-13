// Enrich the built files only. Keep original interactive reports intact.
import fs from 'node:fs'
import {parse} from 'parse5'
import sharp from 'sharp'
import yaml from 'js-yaml'
const read=p=>fs.readFileSync(p,'utf8'),write=(p,v)=>fs.writeFileSync('dist/'+p,v)
const base='https://hilltoken.net'
const notes=fs.readdirSync('src/content/notes').filter(f=>f.endsWith('.md')).map(f=>({
 ...yaml.load(read('src/content/notes/'+f).split('---')[1]),id:f.slice(0,-3)
})).sort((a,b)=>b.publishedTime.localeCompare(a.publishedTime))
const guides={
 '009':['传统云靠客户迁移成本留住收入','新云的增长取决于 AI 工作负载','算力租赁要看设备利用率和折旧'],
 '008':['用量增长不等于收入同步增长','降价对需求的刺激正在减弱','路由和场景服务提供新的收入来源'],
 '007':['建设期支出早于运营收入','担保何时生效决定风险由谁承担','融资期限需要匹配项目回款'],
 '006':['从芯片到智能体，逐层看成本','用分部毛利检验业务质量','区分 Token 转售与应用服务'],
 '005a':['先区分单页异常和全站异常','对比裸域名和带参数网址','分别检查站点资源、浏览器缓存与图标库'],
 '005':['了解端到端架构的变化','观看官方演示','区分演示表现与实际使用边界'],
 '004':['建立三大片区的方位感','对照行政区与常用地名','放大地图查看规划街区与道路'],
 '003':['从沙岭的位置理解选址','区分电力可靠性与用电成本','单独评估绿电供应条件'],
 '001':['回到节目原文核对说法','辨别不同建站方案的来源','按六个步骤梳理个人网站搭建过程']
}
const labels={'009':'Cloud Economics','008':'Token Pricing','007':'Credit Networks','006':'AI Infrastructure','005a':'Safari Icons','005':'Mobility','004':'Hong Kong Atlas','003':'Power & Place','002':'Identity','001':'Personal Web'}
const related={'009':['007','008'],'008':['006','009'],'007':['009','003'],'006':['008','007'],'005a':['001','002'],'005':['006','001'],'004':['003','006'],'003':['004','007'],'001':['005a','002']}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function content(node){
 const tag=node.tagName
 if(['script','style','nav','header','footer','button','noscript','template'].includes(tag))return ''
 if(node.nodeName==='#text')return node.value.replace(/\s+/g,' ')
 const body=(node.childNodes||[]).map(content).join('')
 if(tag==='body')return body
 if(tag==='h1')return ''
 if(/^h[1-6]$/.test(tag))return '\n\n'+'#'.repeat(+tag[1])+' '+body.trim()+'\n\n'
 if(tag==='a'){
  const href=node.attrs.find(a=>a.name==='href')?.value
  if(href?.startsWith('https://'))return '['+body+']('+href+')'
 }
 if(tag==='li')return '\n- '+body.trim()+'\n'
 if(['div','section','p','tr','br','text'].includes(tag))return '\n'+body.trim()+'\n'
 return ['td','th'].includes(tag)?body+' · ':body
}
const index={},full=[]
fs.mkdirSync('dist/cards',{recursive:true})
for(const n of notes){
 const {order:k,id,title,external,publishedTime:date}=n
 const path=external.slice(1)+'index.html',url=base+external
 let html=read('dist/'+path)
 html=html.replace(/(Field Note|Notes) \/ 0[2]\d/g,'$1 / '+k)
 const doc=parse(html),body=doc.childNodes.find(x=>x.tagName==='html').childNodes.find(x=>x.tagName==='body')
 const text=content(body).replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim()
 index[id]=text
 const md='# '+title+'\n\n'+date.slice(0,10)+' · '+url+'\n\n'+text+'\n'
 write(external.slice(1)+'index.md',md)
 full.push(md)
 const dark=Number.parseInt(k)%2,ink=dark?'#f5f2ea':'#181916',bg=dark?'#191d1b':'#e6e1d5'
 const seed=parseInt(k)*3
 const lines=Array.from({length:36},(_,i)=>{
 const y=460+i*7
 return '<path d="M-20 '+y+' Q260 '+(225+seed*3+i*10)+' 550 '+(410+i*6)+' T1250 '+(200+i*13)+'" />'
 }).join('')
 const headline=Array.from(title).slice(0,25).join('')+(Array.from(title).length>25?'…':'')
 const art=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="${bg}"/><g fill="${ink}" font-family="sans-serif"><text x="64" y="85" font-size="35" letter-spacing="4">HILLTOKEN  /  ${k}</text><text x="60" y="214" font-size="74" font-family="serif">${esc(labels[k]||'Field Notes')}</text><text x="64" y="288" font-size="39">${esc(headline)}</text></g><rect x="1000"  y="72" width="86" height="86" fill="#ff4b18"/><g stroke="${ink}" stroke-width="2" fill="none">${lines}</g></svg>`
 await sharp(Buffer.from(art)).png().toFile('dist/cards/'+id+'.png')
 if(k==='002')continue
 const card=base+'/cards/'+id+'.png'
 const mins=Math.max(1,Math.ceil(text.replace(/\s/g,'').length/450))
 const refs=k==='009'?'<p>原始资料　<a href="https://investors.coreweave.com/news/news-details/2026/CoreWeave-Reports-Strong-Fourth-Quarter-and-Fiscal-Year-2025-Results/">CoreWeave 2025 年业绩</a> · <a href="https://www.gov.uk/cma-cases/cloud-services-market-investigation">英国 CMA 云服务市场调查</a></p>':''
 const tools=`<div class="ht-guide"><a href="/notes/">← 文章库</a>　 /　约 ${mins} 分钟<details open><summary>阅读提要</summary><ol>${(guides[k]||[n.description]).map(t=>'<li>'+esc(t)+'</li>').join('')}</ol></details></div>`
 const after=`<aside class="ht-end">${refs}<div><button data-copy="${url}">复制链接</button><button data-copy="HillToken. 《${esc(title)}》. ${date.slice(0,10)}. ${url}">复制引用</button><a download href="/cards/${id}.png">下载分享卡</a><a href="index.md">Markdown</a><button id="ht-print">打印 / PDF</button></div><strong>延伸阅读</strong><a href="/map/">知识星图 ↗</a><a href="/words/">山外词典 ↗</a>${(related[k]||[]).map(o=>notes.find(x=>x.order===o)).filter(Boolean).map(x=>'<a href="'+x.external+'">'+esc(x.title)+' ↗</a>').join('')}</aside>`
 const ld={'@context':'https://schema.org','@type':'Article',headline:title,datePublished:date,url,image:card,author:{'@type':'Person',name:'HillToken'}}
 html=html.replace(/<meta[^>]+(?:og:image|twitter:image)["'][^>]*>/gi,'').replace('</head>',`<meta property="og:image" content="${card}"><meta name="twitter:image" content="${card}"><link rel="stylesheet" href="/reader.css"><script defer src="/reader.js"></script>${/"@type"\s*:\s*"Article"/.test(html)?'':'<script type="application/ld+json">'+JSON.stringify(ld)+'</script>'}</head>`)
 .replace(/<\/h1>/i,'</h1>'+tools).replace(/(?=<footer\b|<\/body>)/i,after)
 write(path,html)
}
write('search.json',JSON.stringify(index))
write('llms-full.txt',full.join('\n---\n'))
write('llms.txt',read('public/llms.txt').replace(/## 文章与记录[\s\S]*?## 订阅/,'## 文章与记录\n'+notes.map(n=>'- '+n.order+' '+n.title+' '+base+n.external+'\n  摘要：'+n.description).join('\n')+'\n\n## 订阅')+'\n\n文章库 '+base+'/notes/\n专题 '+base+'/topics/\n山外词典 '+base+'/words/\n山外实验室 '+base+'/labs/\n星图 '+base+'/map/\n山间拾词 '+base+'/fragments/\n全文 '+base+'/llms-full.txt\n')
const pages=fs.readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('index.html'))
write('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+base+'/'+p.slice(0,-10)+'</loc></url>').join('')+'</urlset>')
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
