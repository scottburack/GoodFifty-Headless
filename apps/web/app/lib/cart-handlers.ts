import { createCartServerHandlers, gql } from "@shopify/hydrogen";

// Extra cart fields on every cart load and change. Hydrogen merges this with its
// own cart fragment, and requires the name `CartFragment` on `Cart`.
// `lineLevelOnly: false` also returns each line's share of order-level discounts
// (the replacement for the deprecated `Cart.discountAllocations`).
const CART_FRAGMENT = gql(`
  fragment CartFragment on Cart {
    lines(first: 250) {
      nodes {
        discountAllocations(lineLevelOnly: false) {
          discountedAmount {
            amount
            currencyCode
          }
          ... on CartCodeDiscountAllocation {
            code
          }
          ... on CartAutomaticDiscountAllocation {
            title
          }
          ... on CartCustomDiscountAllocation {
            title
          }
        }
      }
    }
  }
`);

export const cartHandlers = createCartServerHandlers({ fragment: CART_FRAGMENT });