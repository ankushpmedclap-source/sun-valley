// Monthly price in USD by plan length in months, from https://ongoweightloss.com/pricing/
// (checked 24 Dec 2026). The 3 and 6 month plans are paid upfront.
export const PRICES = {
  Semaglutide: { 1: 139, 3: 129, 6: 119 },
  Tirzepatide: { 1: 159, 3: 149, 6: 139 },
} as const;

// Lowest advertised price: Semaglutide on the 6 month plan
export const FROM_PRICE = `$${PRICES.Semaglutide[6]}`;
export const FROM_PRICE_TOTAL = `$${PRICES.Semaglutide[6] * 6}`;
