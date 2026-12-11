import { ShopPayButton } from "@shopify/hydrogen/react";
import { useEffect, useId, useMemo, useRef, useState, type SubmitEvent } from "react";
import { Link } from "react-router";

import { EXPIRED_CART_MESSAGE, isExpiredCartError, useCart, useCartForm } from "~/lib/cart";
import { closeCartDrawer, configureOpenCartAction, CART_DRAWER_ID } from "~/lib/cart-drawer";
import { formatPrice, sumMoney } from "~/lib/money";

import { publishCartViewed } from "./AnalyticsTrackers";
import { CausePicker } from "./CausePicker";

export function CartErrorBanner() {
  const errors = useCart((state) => state.errors);
  const cartIsEmpty = useCart((state) => state.data.totalQuantity === 0);
  const [dismissedAt, setDismissedAt] = useState(0);
  const { problems, notices } = useMemo(() => {
    const lineErrors = [...errors.lines.values()].flatMap((group) => group.userErrors);
    const userErrors = [...errors.cart.userErrors, ...lineErrors];
    const expired = userErrors.some(isExpiredCartError);
    return {
      problems: [
        ...new Set([
          ...errors.network.map((error) => error.message),
          ...userErrors.filter((error) => !isExpiredCartError(error)).map((error) => error.message),
        ]),
      ],
      notices: [
        ...new Set([
           ...errors.cart.warnings
            .filter((warning) => !warning.code.startsWith("DISCOUNT_"))
            .map((warning) => warning.message),
          ...(expired && cartIsEmpty ? [EXPIRED_CART_MESSAGE] : []),
        ]),
      ],
    };
  }, [errors, cartIsEmpty]);

  if (problems.length + notices.length === 0 || errors.lastUpdatedAt <= dismissedAt) return null;

  return (
    <div className="border-border bg-surface-secondary mx-4 mb-2 rounded p-3 text-sm" role="alert">
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1">
          {problems.map((message) => (
            <p key={message} className="text-critical">
              {message}
            </p>
          ))}
          {notices.map((message) => (
            <p key={message} className="text-warning">
              {message}
            </p>
          ))}
        </div>
        <button
          type="button"
          className="button-ghost focus-visible:outline-accent rounded px-2 py-1 text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={() => setDismissedAt(errors.lastUpdatedAt)}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}

function hasPendingCost(pending: {
  cost?: boolean;
  discountCodes: Set<string>;
  lines: Set<string>;
}): boolean {
  return pending.cost ?? (pending.lines.size > 0 || pending.discountCodes.size > 0);
}

function useCartStatusMessage(): string {
  const pending = useCart((state) => state.pending);
  const revalidating = useCart((state) => "revalidating" in state && state.revalidating === true);
  const networkErrors = useCart((state) => state.errors.network);
  const isPending = hasPendingCost(pending) || revalidating;
  const [sawPending, setSawPending] = useState(false);

  useEffect(() => {
    if (isPending) setSawPending(true);
  }, [isPending]);

  if (isPending) return "Updating cart totals";
  if (sawPending && networkErrors.length === 0) return "Cart totals updated";
  return "";
}

type CartLineView = {
  id: string;
  quantity: number;
  cost: { totalAmount: { amount: string; currencyCode: string } };
  attributes?: Array<{ key: string; value: string | null }>;
  merchandise?: {
    title?: string | null;
    selectedOptions?: Array<{ name: string; value: string }> | null;
    image?: { url: string; altText?: string | null } | null;
    product?: { title?: string | null; handle?: string | null } | null;
  } | null;
};

export function CartLineItem({
  line,
  emptyCartFocusId,
}: {
  line: CartLineView;
  emptyCartFocusId: string;
}) {
  const { formProps, register } = useCartForm();
  const pendingLines = useCart((state) => state.pending.lines);
  const lineError = useCart((state) => state.errors.lines.get(line.id));
  const merchandise = line.merchandise;
  const product = merchandise?.product;
  const pending = pendingLines.has(line.id);
  const optionText = merchandise?.selectedOptions
    ?.map((option: { name: string; value: string }) => option.value)
    .join(" / ");
  const errorId = `cart-line-error-${line.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  const warningId = `${errorId}-warning`;
  const lineWarning = lineError?.warnings[0]?.message;
  const describedBy =
    [lineError?.userErrors.length ? errorId : "", lineWarning ? warningId : ""]
      .filter(Boolean)
      .join(" ") || undefined;

  // Removing a line unmounts the control that holds focus. Move focus to the same
  // control on a neighbouring line (or `emptyCartFocusId`) while the line still exists.
  const moveFocusBeforeRemoval = (event: SubmitEvent<HTMLFormElement>) => {
    const form = event.currentTarget;
    if (!form.contains(document.activeElement)) return;
    const intent = event.nativeEvent.submitter?.getAttribute("value");
    const quantity = new FormData(form).get("quantity");
    const removesLine =
      intent === "remove" ||
      (intent === "decrease" && line.quantity <= 1) ||
      (intent === "set" && Number(quantity) <= 0);
    if (!removesLine) return;

    const item = form.closest("li");
    const neighbour = item?.nextElementSibling ?? item?.previousElementSibling;
    const selector = intent === "set" ? 'input[name="quantity"]' : `button[value="${intent}"]`;
    const target =
      neighbour?.querySelector<HTMLElement>(selector) ?? document.getElementById(emptyCartFocusId);
    target?.focus();
  };

  return (
    <li
      className={`flex gap-3 py-4 transition-opacity ${pending ? "opacity-60" : ""}`}
      data-testid="cart-line"
      {...(pending ? { "aria-busy": "true" } : {})}
    >
      <div className="bg-surface-secondary size-20 shrink-0 overflow-hidden">
        {merchandise?.image ? (
          <img
            src={merchandise.image.url}
            alt={merchandise.image.altText ?? product?.title ?? merchandise.title ?? ""}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <p className="type-body-sm text-on-surface font-medium">
          {product?.handle ? (
            <Link to={`/products/${product.handle}`} className="text-on-surface no-underline">
              {product.title ?? merchandise?.title ?? "Product"}
            </Link>
          ) : (
            (product?.title ?? merchandise?.title ?? "Product")
          )}
        </p>
        {optionText ? <p className="text-on-surface-secondary mt-1 text-xs">{optionText}</p> : null}
        {line.attributes
          ?.filter((attr) => !attr.key.startsWith("_") && attr.value != null)
          .map((attr) => (
            <p key={attr.key} className="text-on-surface-secondary mt-1 text-xs italic">
              {attr.key}: {attr.value}
            </p>
          ))}
        <p className={`text-on-surface mt-2 text-sm ${pending ? "opacity-50" : ""}`}>
          {formatPrice(line.cost.totalAmount)}
        </p>
        <form
          {...formProps({ beforeSubmit: moveFocusBeforeRemoval })}
          className="mt-3 flex items-center gap-2"
        >
          <button {...register("set")} />
          <input type="hidden" {...register("lineId", { value: line.id })} />
          <div className="quantity-selector-outlined rounded-input inline-flex items-center">
            <button
              type="submit"
              {...register("decrease")}
              className="text-on-surface-secondary hover:text-on-surface inline-flex size-11 items-center justify-center disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-[color,transform] motion-safe:active:scale-[0.90]"
              aria-label={`Decrease quantity for ${product?.title ?? merchandise?.title ?? "item"}`}
            >
              <img src="/icons/icon-minus.svg" alt="" className="size-4" aria-hidden="true" />
            </button>
            <input
              {...register("quantity", { value: line.quantity, interactive: true })}
              className={`number-reset text-on-surface h-11 w-12 rounded-none border-0 bg-transparent p-0 text-center text-sm ${pending ? "opacity-50" : ""}`}
              aria-label="Quantity"
              aria-describedby={describedBy}
              aria-invalid={lineError?.userErrors.length ? true : undefined}
            />
            <button
              type="submit"
              {...register("increase")}
              className="text-on-surface-secondary hover:text-on-surface inline-flex size-11 items-center justify-center disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-[color,transform] motion-safe:active:scale-[0.90]"
              aria-label={`Increase quantity for ${product?.title ?? merchandise?.title ?? "item"}`}
            >
              <img src="/icons/icon-plus.svg" alt="" className="size-4" aria-hidden="true" />
            </button>
          </div>
          <button
            type="submit"
            {...register("remove")}
            className="text-on-surface-secondary hover:text-on-surface inline-flex size-11 items-center justify-center rounded motion-safe:transition-[color,transform] motion-safe:active:scale-[0.90]"
            aria-label={`Remove ${product?.title ?? merchandise?.title ?? "item"}`}
          >
            <img src="/icons/icon-trash.svg" alt="" className="size-5" aria-hidden="true" />
          </button>
        </form>
        {lineError?.userErrors.length ? (
          <p id={errorId} className="text-critical mt-2 text-sm" role="alert">
            {lineError.userErrors[0]?.message}
          </p>
        ) : null}
        <p id={warningId} role="status" className="text-warning mt-2 text-sm empty:hidden">
          {lineWarning}
        </p>
      </div>
    </li>
  );
}

function CartLines() {
  const loading = useCart((state) => state.loading);
  const lines = useCart((state) => state.data.lines.nodes);

  if (loading) {
    return <p className="text-on-surface-secondary type-body-sm">Loading cart…</p>;
  }

  if (lines.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <p className="text-on-surface font-medium">Your cart is empty.</p>
        <p className="text-on-surface-secondary mt-2 text-sm">
          Looks like you haven&apos;t added anything to your cart yet.
        </p>
      </div>
    );
  }

  return (
    <ul role="list" className="divide-border -mt-4 divide-y">
      {lines.map((line) => (
        <CartLineItem key={line.id} line={line} emptyCartFocusId="cart-drawer-title" />
      ))}
    </ul>
  );
}

function discountRejectedMessage(code: string, warningCode?: string): string {
  return warningCode === "DISCOUNT_NOT_FOUND"
    ? `${code} is not a valid discount code`
    : `${code} can't be used with your current cart`;
}

export function CartDiscountForm() {
  const { formProps, register } = useCartForm();
  const discountCodes = useCart((state) => state.data.discountCodes);
  const discountErrors = useCart((state) => state.errors.discountCodes);
  const pendingCodes = useCart((state) => state.pending.discountCodes);
  const applyFormRef = useRef<HTMLFormElement>(null);
  const removeButtonRef = useRef<HTMLButtonElement>(null);
  const removalAttempted = useRef(new Set<string>());
  const [rejected, setRejected] = useState<{ code: string; message: string } | null>(null);
  const inputId = useId();
  const messageId = useId();

  const applied = discountCodes.filter((discount) => discount.applicable);
  const notApplicable = discountCodes.find(
    (discount) => !discount.applicable && !removalAttempted.current.has(discount.code),
  );
  const notApplicableMessage = notApplicable
    ? discountRejectedMessage(
        notApplicable.code,
        discountErrors.get(notApplicable.code)?.warnings[0]?.code,
      )
    : null;

  // Shopify keeps a code that doesn't apply on the cart, and every later apply
  // re-sends it. Remove it once the apply settles, and keep its message on screen.
  useEffect(() => {
    if (!notApplicable || !notApplicableMessage || pendingCodes.size > 0) return;
    removalAttempted.current.add(notApplicable.code);
    setRejected({ code: notApplicable.code, message: notApplicableMessage });
    removeButtonRef.current?.form?.requestSubmit(removeButtonRef.current);
  }, [notApplicable, notApplicableMessage, pendingCodes.size]);

  return (
    <div className="grid gap-2">
      <form
        ref={applyFormRef}
        {...formProps({
          afterSubmit: () => {
            applyFormRef.current?.reset();
            removalAttempted.current.clear();
            setRejected(null);
          },
        })}
        className="flex items-end gap-2"
      >
        <label htmlFor={inputId} className="sr-only">
          Discount code
        </label>
        <input
          id={inputId}
          type="text"
          {...register("discountCode", { defaultValue: "" })}
          placeholder="Discount code"
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-describedby={rejected ? messageId : undefined}
          className="h-11 min-w-0 flex-1"
        />
        <button
          type="submit"
          {...register("discount-apply")}
          className="rounded-button button-outline focus-visible:outline-accent inline-flex h-11 cursor-pointer items-center px-4 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Apply
        </button>
      </form>
      <form {...formProps()} hidden>
        <input type="hidden" {...register("discountCode", { value: notApplicable?.code ?? "" })} />
        <button ref={removeButtonRef} type="submit" {...register("discount-remove")} tabIndex={-1} />
      </form>
      {applied.length > 0 ? (
        <ul role="list" aria-label="Discount codes" className="flex flex-wrap gap-2">
          {applied.map(({ code }) => (
            <li key={code}>
              <form
                {...formProps()}
                className={`border-border inline-flex items-center gap-1 rounded-full border ps-3 text-xs font-medium ${pendingCodes.has(code) ? "opacity-60" : ""}`}
              >
                <input type="hidden" {...register("discountCode", { value: code })} />
                <span className="text-on-surface">{code}</span>
                <button
                  type="submit"
                  {...register("discount-remove")}
                  aria-label={`Remove discount code ${code}`}
                  className="focus-visible:outline-accent inline-flex size-8 cursor-pointer items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2"
                >
                  <img src="/icons/icon-x.svg" alt="" className="size-3.5" aria-hidden="true" />
                </button>
              </form>
            </li>
          ))}
        </ul>
      ) : null}
      <p id={messageId} role="status" className="text-critical text-sm empty:hidden">
        {rejected ? rejected.message : null}
      </p>
    </div>
  );
}

type CartDiscountAllocation = {
  discountedAmount: { amount: string; currencyCode: string };
  code?: string;
  title?: string;
};

function discountLabel(allocation: CartDiscountAllocation): string {
  return allocation.code ?? allocation.title ?? "Discount";
}

/** Subtotal and one row per discount, shown only when a discount applies. */
export function CartDiscountSummary({ pending = false }: { pending?: boolean }) {
  const cart = useCart((state) => state.data);
  const rows = useMemo(() => {
    const currencyCode = cart.cost.totalAmount.currencyCode;
    const allocations: CartDiscountAllocation[] = cart.lines.nodes.flatMap(
      (line) => line.discountAllocations ?? [],
    );
    if (allocations.length === 0) return null;

    const byLabel = new Map<string, CartDiscountAllocation["discountedAmount"][]>();
    for (const allocation of allocations) {
      const label = discountLabel(allocation);
      byLabel.set(label, [...(byLabel.get(label) ?? []), allocation.discountedAmount]);
    }
    return {
      // Before any discount: line subtotals are pre line-level discounts.
      subtotal: sumMoney(
        cart.lines.nodes.map((line) => line.cost.subtotalAmount),
        currencyCode,
      ),
      discounts: [...byLabel].map(([label, amount]) => ({
        label,
        amount: sumMoney(amount, currencyCode),
      })),
    };
  }, [cart]);

  if (!rows) return null;

  return (
    <dl className={`grid gap-1 text-sm ${pending ? "opacity-60" : ""}`}>
      <div className="flex items-center justify-between">
        <dt className="text-on-surface-secondary">Subtotal</dt>
        <dd className="text-on-surface">{formatPrice(rows.subtotal)}</dd>
      </div>
      {rows.discounts.map(({ label, amount }) => (
        <div key={label} className="flex items-center justify-between">
          <dt className="text-on-surface-secondary">
            Discount <span className="text-on-surface font-medium">({label})</span>
          </dt>
          <dd className="text-success font-medium">
            <span aria-hidden="true">−</span>
            <span className="sr-only">minus </span>
            {formatPrice(amount)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * True while any cart change is still being saved. Checkout reads the cart from
 * Shopify, not from this page, so leaving now would lose the change.
 */
function useCartSaving(): boolean {
  return useCart(
    (state) =>
      state.pending.attributes ||
      state.pending.note ||
      state.pending.lines.size > 0 ||
      state.pending.discountCodes.size > 0,
  );
}

/** Shop Pay and Checkout, held back until every cart change has saved. */
export function CheckoutActions() {
  const checkoutUrl = useCart((state) => state.data.checkoutUrl);
  const lastErrorAt = useCart((state) => state.errors.lastUpdatedAt);
  const saving = useCartSaving();
  const [waitingSince, setWaitingSince] = useState<number | null>(null);

  // Checkout was clicked while a change was saving: go once it has saved.
  // If anything failed while we waited, stay so the shopper sees the error.
  useEffect(() => {
    if (waitingSince === null || saving) return;
    setWaitingSince(null);
    const failedWhileWaiting = lastErrorAt > waitingSince;
    if (!failedWhileWaiting && checkoutUrl) {
      window.location.assign(checkoutUrl);
    }
  }, [waitingSince, saving, lastErrorAt, checkoutUrl]);

  if (!checkoutUrl) return null;

  const waiting = waitingSince !== null;

  return (
    <div className="grid gap-3">
      <ShopPayButton width="100%" borderRadius="8px" disabled={saving} />
      <a
        href={checkoutUrl}
        onClick={(event) => {
          if (!saving) return;
          event.preventDefault();
          setWaitingSince(Date.now());
        }}
        aria-disabled={waiting || undefined}
        className="rounded-button button-primary focus-visible:outline-accent inline-flex h-11 w-full items-center justify-center gap-2 px-4 text-sm font-medium no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-[color,background-color,border-color,transform] motion-safe:active:scale-[0.97]"
      >
        {waiting ? "Saving your changes…" : "Checkout"}
      </a>
      <span role="status" className="sr-only">
        {waiting ? "Saving your cart before checkout" : ""}
      </span>
    </div>
  );
}

function CartFooter() {
  const cart = useCart((state) => state.data);
  const pending = useCart((state) => state.pending);
  const revalidating = useCart((state) => "revalidating" in state && state.revalidating === true);
  const hasLines = cart.lines.nodes.length > 0;
  const isPending = hasPendingCost(pending) || revalidating;

  if (!hasLines) return null;

  return (
      <div className="border-border max-h-[60%] min-h-0 overflow-y-auto overscroll-contain border-t p-4">      <div className="flex flex-col gap-3">
        <CausePicker />
        <CartDiscountSummary pending={isPending} />
        <div className="flex items-center justify-between" aria-busy={isPending}>
          <span className="text-on-surface text-sm font-medium">
            Estimated total
            {isPending ? <span aria-hidden="true"> (updating)</span> : null}
          </span>
          <span
            className={`text-on-surface text-base font-medium ${isPending ? "text-on-surface-secondary" : ""}`}
          >
            {formatPrice(cart.cost.totalAmount)}
          </span>
        </div>
        <p className="text-on-surface-secondary text-xs">
          Taxes and shipping calculated at checkout
        </p>
        <CartDiscountForm />
        <CheckoutActions />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const totalQuantity = useCart((state) => state.data.totalQuantity);
  const cart = useCart((state) => state.data);
  const statusMessage = useCartStatusMessage();

  useEffect(() => {
    configureOpenCartAction();
    const dialog = document.getElementById(CART_DRAWER_ID);
    if (!(dialog instanceof HTMLDialogElement)) return;
    const handleToggle = () => {
      if (dialog.open) publishCartViewed(cart);
    };
    dialog.addEventListener("toggle", handleToggle);
    return () => dialog.removeEventListener("toggle", handleToggle);
  }, [cart]);

  return (
    <>
      <span
        role="status"
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
        data-cart-status
      >
        {statusMessage}
      </span>
      <dialog
        id={CART_DRAWER_ID}
        className="drawer-right bg-surface text-on-surface"
        aria-labelledby="cart-drawer-title"
        data-testid="cart-drawer"
        closedby="any"
      >
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center py-2 ps-4">
            <div className="flex flex-1 items-center gap-2">
              <h2
                id="cart-drawer-title"
                tabIndex={-1}
                className="text-on-surface text-lg font-medium"
              >
                Cart
              </h2>
              <span className="cart-count-badge">{totalQuantity}</span>
            </div>
            <button
              type="button"
              commandfor={CART_DRAWER_ID}
              command="close"
              className="button-icon focus-visible:outline-accent inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-[color,background-color,border-color,transform] motion-safe:active:scale-[0.97]"
              aria-label="Close"
              onClick={() => closeCartDrawer()}
            >
              <img src="/icons/icon-x.svg" alt="" className="size-5" aria-hidden="true" />
            </button>
          </div>
          <CartErrorBanner />
          <div className="flex-1 overflow-y-auto p-4">
            <CartLines />
          </div>
          <CartFooter />
        </div>
      </dialog>
    </>
  );
}
