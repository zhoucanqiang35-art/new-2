import type { APIRoute, GetStaticPaths } from 'astro';
import { categories } from '../../lib/site.mjs';
import catalog from '../../../public/catalog.json';

export const getStaticPaths = (() => [
  { params: { section:'all' }, props: { category: undefined } },
  ...categories.map(([slug,,category]) => ({ params: { section:slug }, props: { category } })),
]) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const products = catalog.products
    .filter(product => !props.category || product.category === props.category)
    .map(({id, name, category, price, weidianId, image, featuredPhoto}) =>
      ({id, name, category, price, weidianId, image, featuredPhoto}));
  return Response.json({ products });
};
