const entries = import.meta.glob('../data/articles/*.md',{eager:true});

export const articles = Object.entries(entries).map(([path,entry])=>({
  ...entry,
  slug: path.split('/').at(-1).replace(/\.md$/,''),
})).sort((a,b)=>a.frontmatter.order-b.frontmatter.order);
