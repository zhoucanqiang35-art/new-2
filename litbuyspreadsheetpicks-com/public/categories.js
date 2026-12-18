// Keep featured photos first within their category. The full catalogue keeps its source order.
const shoes='3594 4515 1095 4494 4195 4179 4034 3731 3727 3483 1653 1448 113'.split(' ')
const hoodies='8617 8661 7302 4894 1878 44'.split(' ')
export function selectedCategory(items,key){
 const top=key==='sneakers'?shoes:key==='hoodies-sweaters'?hoodies:[]
 const rows=items.filter(p=>key==='sneakers'?p.category==='shoes'&&!['6250','5922','5841'].includes(p.id)&&(shoes.includes(p.id)||/sneaker|running shoes|basketball shoes|trainers/i.test(p.name)):p.category===key)
 if(!top.length)return rows
 const rank=new Map(top.map((id,i)=>[id,i]))
 return rows.sort((a,b)=>(rank.get(a.id)??top.length)-(rank.get(b.id)??top.length))
}
