import {ridgeStudy} from '../../lib/ridgeStudy'
export function GET(){
 return new Response(ridgeStudy(),{headers:{'Content-Type':'image/svg+xml'}})
}
