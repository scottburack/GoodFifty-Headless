import { createCartServerHandlers, gql } from "@shopify/hydrogen";
import type { CustomerSession } from "@shopify/hydrogen/customer-account";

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

// Used when Customer Accounts are off (plain HTTP dev, mock.shop): carts have no customer.
export const cartHandlers = createCartServerHandlers({ fragment: CART_FRAGMENT });

// Same cart, plus the logged-in customer: new carts get the customer's buyer
// identity, and checkout URLs get `logged_in=true` so checkout is prefilled.
export function createCustomerCartHandlers(customerSession: CustomerSession) {
  return createCartServerHandlers({ fragment: CART_FRAGMENT, customerSession });
}