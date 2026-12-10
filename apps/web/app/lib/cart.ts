import type { CartDataFromHandlers, CartUserError } from "@shopify/hydrogen";
import { createCartComponents } from "@shopify/hydrogen/react";

import type { cartHandlers } from "~/lib/cart-handlers";

export type CartData = CartDataFromHandlers<typeof cartHandlers>;

export const { CartProvider, useCart, useCartForm } = createCartComponents<typeof cartHandlers>();

export const EXPIRED_CART_MESSAGE = "Your previous cart expired, so we started a new one.";

/**
 * When the cart cookie points at a cart Shopify no longer has (expired, completed
 * at checkout, or tampered), Shopify creates a fresh cart and still returns
 * `INVALID` on `cartId`. The cart has already recovered, so this isn't a failure.
 */
export function isExpiredCartError(error: CartUserError): boolean {
  return error.code === "INVALID" && error.field?.[0] === "cartId";
}
