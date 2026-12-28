import agents from '../agents.json'
export function GET(){
 return new Response('export default '+JSON.stringify(agents),{headers:{'Content-Type':'text/javascript'}})
}
