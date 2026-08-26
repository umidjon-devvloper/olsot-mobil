import { WholesaleProduct, WholesaleOffer, WholesaleSettings } from '../services/types';

/**
 * Mahsulotning barcha takliflari (offers bo'lmasa priceUSD dan bittasini yasaydi)
 */
export const getOffers = (product: WholesaleProduct): WholesaleOffer[] => {
  if (product.offers && product.offers.length > 0) return product.offers;
  if (product.priceUSD != null) {
    return [{ condition: '', variant: product.note || '', priceUSD: product.priceUSD }];
  }
  return [];
};

/**
 * Takliflarni narx bo'yicha arzonidan qimmatiga saralash
 */
export const sortedOffers = (product: WholesaleProduct): WholesaleOffer[] =>
  [...getOffers(product)].sort((a, b) => a.priceUSD - b.priceUSD);

/**
 * Eng arzon taklif
 */
export const cheapestOffer = (product: WholesaleProduct): WholesaleOffer | null => {
  const offers = sortedOffers(product);
  return offers.length > 0 ? offers[0] : null;
};

/**
 * Eng arzon narx (USD) yoki null
 */
export const minPriceUSD = (product: WholesaleProduct): number | null => {
  const o = cheapestOffer(product);
  return o ? o.priceUSD : null;
};

export interface CostBreakdown {
  device: number;
  customs: number;
  imei: number;
  cargo: number;
  extra: number; // customs + imei + cargo (yoki offerdagi extraUSD)
  totalUSD: number;
  totalUZS: number;
  combined: boolean; // true => extra bitta birlashgan qiymat (offerdan)
}

const DEFAULT_SETTINGS: WholesaleSettings = {
  customsPercent: 16.8,
  imeiUSD: 15,
  cargoUSD: 7,
  usdToUzs: 12600,
  minOrderQty: 4,
};

/**
 * Bitta qurilma uchun xarajat hisobi:
 *   bojxona = narx * customsPercent/100
 *   jami    = narx + bojxona + IMEI + kargo
 *   so'mda  = jami * usdToUzs
 */
export const computeCost = (
  priceUSD: number,
  settings?: WholesaleSettings | null,
  extraOverride?: number | null
): CostBreakdown => {
  const s = settings || DEFAULT_SETTINGS;
  const device = priceUSD || 0;
  const combined = extraOverride != null && extraOverride > 0;
  let customs = 0;
  let imei = 0;
  let cargo = 0;
  let extra: number;
  if (combined) {
    extra = extraOverride as number;
  } else {
    customs = (device * (s.customsPercent || 0)) / 100;
    imei = s.imeiUSD || 0;
    cargo = s.cargoUSD || 0;
    extra = customs + imei + cargo;
  }
  const totalUSD = device + extra;
  const totalUZS = totalUSD * (s.usdToUzs || 0);
  return { device, customs, imei, cargo, extra, totalUSD, totalUZS, combined };
};
