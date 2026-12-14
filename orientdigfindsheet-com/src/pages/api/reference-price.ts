import { mainCatalogPriceResponse } from '../../../../editorial/main-catalog-price.mjs';
export const prerender = false;
export const GET = ({request}: {request: Request}) => mainCatalogPriceResponse(request);
