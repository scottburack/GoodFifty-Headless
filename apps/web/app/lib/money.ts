import { formatMoney, type MoneyV2 } from "@shopify/hydrogen";

export const DEFAULT_MONEY_LOCALE = "en-US";

export function formatPrice(money: MoneyV2, locale = DEFAULT_MONEY_LOCALE): string {
  return formatMoney(money, { locale }).toString();
}

export function compareMoney(a: MoneyV2 | null | undefined, b: MoneyV2 | null | undefined): number {
  if (!a || !b) return 0;
  return Number.parseFloat(a.amount) - Number.parseFloat(b.amount);
}

export function salePercent(
  price: MoneyV2,
  compareAtPrice: MoneyV2 | null | undefined,
): number | null {
  if (!compareAtPrice) return null;
  const current = Number.parseFloat(price.amount);
  const compare = Number.parseFloat(compareAtPrice.amount);
  if (!Number.isFinite(current) || !Number.isFinite(compare) || compare <= current) return null;
  return Math.round(((compare - current) / compare) * 100);
}

/** Adds money amounts in minor units (cents) so the sum has no floating-point drift. */
export function sumMoney(amounts: MoneyV2[], currencyCode: MoneyV2["currencyCode"]): MoneyV2 {
  const cents = amounts.reduce(
    (total, money) => total + Math.round(Number.parseFloat(money.amount) * 100),
    0,
  );
  return { amount: (cents / 100).toFixed(2), currencyCode };
}