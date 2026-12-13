from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin,urlparse,unquote
import xml.etree.ElementTree as ET
class Links(HTMLParser):
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:ids[p].add(a['id'])
  for k in ['href','src','poster','data-src']:
   if k in a:
    u=urlparse(urljoin('https://hilltoken.net/'+str(p.relative_to('dist')),a[k]))
    if u.hostname=='hilltoken.net':
     t=Path('dist'+unquote(u.path))
     if t.is_dir():t=t/'index.html'
     links.add((p,t,unquote(u.fragment)))
ids={};links=set()
for p in Path('dist').rglob('*.html'):
 ids[p]=set()
 Links().feed(p.read_text())
bad=[(str(p),str(t),f) for p,t,f in links if not t.exists() or (f and t in ids and f not in ids[t])]
for b in sorted(bad)[:15]:print(*b)
print(len(ids),'pages',len(links),'links',len(bad),'issues',len(ET.parse('dist/rss.xml').findall('.//item')),'RSS',len(ET.parse('dist/sitemap.xml').getroot()),'URLs')
