// Return a separate list. Image-search rows refer to the original catalog order.
export function featuredOrder(items) {
  const groups = [[], [], []]
  const leads = ['8661','4511','8627','4512','8620','5922','8648','4502','6250','8945','8779','7980','8381','8397']
  for (const item of items) {
    const valid = item.image && item.image !== '/unverified.svg' && Number(item.price)>0
    const hoodie = valid && item.category==='hoodies-sweaters' && /\bhoodie|\bhooded sweatshirt/i.test(item.name)
    const sneaker = valid && item.category==='shoes' && /sneaker|running shoe|basketball shoe|trainer\b/i.test(item.name) && !/slipper|sandals?|clog|slides?|replica/i.test(item.name)
    groups[hoodie ? 0 : sneaker ? 1 : 2].push(item)
  }
  function rank(p) {
    const i=leads.indexOf(p.id)
    return i<0 ? leads.length : i
  }
  for(const group of groups)group.sort((a,b)=>rank(a)-rank(b))
  const position=[0,0,0], result=[]
  const mix=[0,1,0,1,2,1,0,1,0,2]
  while(result.length<items.length) {
    for (const i of mix) {
      if(position[i]<groups[i].length)result.push(groups[i][position[i]++])
    }
  }
  return result
}
