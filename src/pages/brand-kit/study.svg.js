import {wordStudy} from '../../lib/wordStudy'
import {readFileSync} from 'node:fs'
import {logo} from '../../data/brand.js'

export function GET(){
 const master=readFileSync('public'+logo,'utf8')
 const glyphs=master.match(/<g transform=.*?<\/g>/g).join('').replaceAll('fill="#141414"','')
 const svg=wordStudy(glyphs)
 return new Response(svg,{headers:{'Content-Type':'image/svg+xml'}})
}
