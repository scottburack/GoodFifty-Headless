import { useId } from "react";

import { useCart, useCartForm } from "~/lib/cart";
import { CAUSES, DK_OPT_IN_KEY, DK_PROPS_KEY, selectedCauseIds, toDkProps } from "~/lib/causes";

/** The cart attributes this picker owns. Every other attribute is passed through unchanged. */
const CAUSE_ATTRIBUTE_KEYS = [DK_PROPS_KEY, DK_OPT_IN_KEY];

export function CausePicker() {
  const { formProps, register } = useCartForm();
  const attributes = useCart((state) => state.data.attributes);
  const pending = useCart((state) => state.pending.attributes);
  const attributeErrors = useCart((state) => state.errors.attributes);
  const headingId = useId();
  const statusId = useId();
  const errorId = useId();

  const selectedIds = selectedCauseIds(attributes);
  const otherAttributes = attributes.filter(
    (attribute) => !CAUSE_ATTRIBUTE_KEYS.includes(attribute.key),
  );
  const selectedNames = CAUSES.filter((cause) => selectedIds.includes(cause.dailyKarmaId)).map(
    (cause) => cause.name,
  );
  const error = attributeErrors.get(DK_PROPS_KEY)?.userErrors[0]?.message;

  return (
    <section aria-labelledby={headingId} className="grid gap-2">
      <h3 id={headingId} className="text-on-surface text-sm font-medium">
        Where your fifty goes
      </h3>
      <p className="text-on-surface-secondary text-xs">
        Choose the causes your order supports. Pick as many as you like.
      </p>

      <div className={`flex flex-wrap gap-2 ${pending ? "opacity-60" : ""}`}>
        {CAUSES.map((cause) => {
          const isSelected = selectedIds.includes(cause.dailyKarmaId);

          // What the selection becomes if this button is pressed.
          let nextIds: number[];
          if (isSelected) {
            nextIds = selectedIds.filter((id) => id !== cause.dailyKarmaId);
          } else {
            nextIds = [...selectedIds, cause.dailyKarmaId];
          }
          const nextDkProps = toDkProps(nextIds);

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