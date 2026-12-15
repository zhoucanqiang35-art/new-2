import { mainCatalogPriceResponse } from '../../../editorial/main-catalog-price.mjs';

export const onRequest = ({request}) => mainCatalogPriceResponse(request);
