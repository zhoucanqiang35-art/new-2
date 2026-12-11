export function editorialPaths({ articles }) {
  return ['/seo-articles/', ...articles.map(({ slug }) => `/seo-articles/${slug}/`)];
}

export function editorialStaticPaths({ articles }) {
  return [
    { params: { slug: undefined }, props: {} },
    ...articles.map(article => ({ params: { slug: article.slug }, props: { article } })),
  ];
}

export function editorialMetadata({ brand }, article) {
  return article
    ? { title: article.title, description: article.description }
    : {
      title: `${brand} SEO Articles | Product Research, QC and Shipping`,
      description: `Independent ${brand} articles on product links, warehouse QC, packing, shipping and order support.`,
    };
}
