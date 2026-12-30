import { useId } from "react";

import { useCart, useCartForm } from "~/lib/cart";
import { DK_OPT_IN_KEY, DK_PROPS_KEY, selectedCauseIds, toDkProps } from "~/lib/causes";
import { useCauses } from "~/lib/use-causes";

/** The cart attributes this picker owns. Every other attribute is passed through unchanged. */
const CAUSE_ATTRIBUTE_KEYS = [DK_PROPS_KEY, DK_OPT_IN_KEY];

type HeadingTag = "h2" | "h3";

export function CausePicker({ headingAs: Heading = "h3" }: { headingAs?: HeadingTag }) {
  const causes = useCauses();
  const { formProps, register } = useCartForm();
  const attributes = useCart((state) => state.data.attributes);
  const pending = useCart((state) => state.pending.attributes);
  const attributeErrors = useCart((state) => state.errors.attributes);
  const headingId = useId();
  const statusId = useId();
  const errorId = useId();
  // No causes (Sanity off or down): hide the picker. Checkout still works.
  if (causes.length === 0) return null;

  const selectedIds = selectedCauseIds(attributes, causes);

  const otherAttributes = attributes.filter(
    (attribute) => !CAUSE_ATTRIBUTE_KEYS.includes(attribute.key),
  );
  const selectedNames = causes.filter((cause) => selectedIds.includes(cause.dailyKarmaId)).map(
    (cause) => cause.name,
  );
  const error = attributeErrors.get(DK_PROPS_KEY)?.userErrors[0]?.message;

  return (
    <section aria-labelledby={headingId} className="grid gap-2">
      <Heading id={headingId} className="text-on-surface text-sm font-medium">
        Where your fifty goes
      </Heading>
      <p className="text-on-surface-secondary text-xs">
        Choose the causes your order supports. Pick as many as you like.
      </p>

      <div className={`flex flex-wrap gap-2 ${pending ? "opacity-60" : ""}`}>
        {causes.map((cause) => {
          const isSelected = selectedIds.includes(cause.dailyKarmaId);

          // What the selection becomes if this button is pressed.
          let nextIds: number[];
          if (isSelected) {
            nextIds = selectedIds.filter((id) => id !== cause.dailyKarmaId);
          } else {
            nextIds = [...selectedIds, cause.dailyKarmaId];
          }
          const nextDkProps = toDkProps(nextIds, causes);

          return (
            <form key={cause.dailyKarmaId} {...formProps()} className="contents">
              {otherAttributes.map((attribute) => (
                <input
                  key={attribute.key}
                  type="hidden"
                  {...register("attributeValue", {
                    key: attribute.key,
                    value: attribute.value ?? "",
                  })}
                />
              ))}
              {nextDkProps !== null ? (
                <>
                  <input
                    type="hidden"
                    {...register("attributeValue", { key: DK_PROPS_KEY, value: nextDkProps })}
                  />
                  <input
                    type="hidden"
                    {...register("attributeValue", { key: DK_OPT_IN_KEY, value: "" })}
                  />
                </>
              ) : null}
              <button
                type="submit"
                {...register("attributes-update")}
                className="option-pill cursor-pointer"
                aria-pressed={isSelected}
                aria-describedby={error ? errorId : undefined}
              >
                {cause.name}
              </button>
            </form>
          );
        })}
      </div>

      <p id={statusId} role="status" className="text-on-surface-secondary text-xs">
        {selectedNames.length > 0
          ? `Supporting: ${selectedNames.join(", ")}`
          : "No cause chosen yet."}
      </p>
      {error ? (
        <p id={errorId} role="alert" className="text-critical text-sm">
          {error}
        </p>
      ) : null}
    </section>
  );
}

/**
 * Product page strip. Shopify can only store the choice on a cart that exists,
 * so before the first add-to-cart this shows the causes as a preview, and the
 * picker waits in the cart drawer. Once a cart exists, it's the full picker.
 */
export function CauseStrip() {
  const causes = useCauses();
  const hasCart = useCart((state) => state.data.id !== null);
  const headingId = useId();
  if (causes.length === 0) return null;

  if (hasCart) {
    return <CausePicker headingAs="h2" />;
  }

  return (
    <section aria-labelledby={headingId} className="grid gap-2">
      <h2 id={headingId} className="text-on-surface text-sm font-medium">
        Where your fifty goes
      </h2>
      <p className="text-on-surface-secondary text-xs">
        5% of every order and 50% of profits go to a cause you choose.
      </p>
      <ul role="list" className="flex flex-wrap gap-2">
        {causes.map((cause) => (
          <li
            key={cause.dailyKarmaId}
            className="border-border text-on-surface-secondary rounded-full border px-3 py-1.5 text-xs"
          >
            {cause.name}
          </li>
        ))}
      </ul>
    </section>
  );
}