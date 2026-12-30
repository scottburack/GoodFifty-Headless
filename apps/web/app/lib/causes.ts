/**
 * Causes a shopper can direct their donation to.
 *
 * The list itself lives in Sanity (`cause` documents), loaded by the root loader.
 * `dailyKarmaId` is the value that reaches the order.
 *
 * DailyKarma's widget on the live theme saves the shopper's picks as the cart
 * attribute `_dk_props` = "all:<id>,<id>,…" (IDs ascending), and DailyKarma reads
 * it from the order. The headless cart must write exactly the same thing.
 */
export type Cause = {
  /** DailyKarma nonprofit ID. */
  dailyKarmaId: number;
  name: string;
  slug: string;
  mission: string;
  sortOrder: number;
};

export const DK_PROPS_KEY = "_dk_props";
export const DK_OPT_IN_KEY = "_dk_opt_in";

/** True when `id` belongs to one of the causes from Sanity. */
function isCause(id: number, causes: readonly Cause[]): boolean {
  return causes.some((cause) => cause.dailyKarmaId === id);
}

/**
 * Builds the `_dk_props` value from the selected cause IDs, e.g. [6512, 3230] -> "all:3230,6512".
 * Returns `null` when nothing is selected, which means "remove the attribute".
 */
export function toDkProps(ids: Iterable<number>, causes: readonly Cause[]): string | null {
  const selected: number[] = [];

  for (const id of ids) {
    const known = isCause(id, causes);
    const alreadyAdded = selected.includes(id);
    if (known && !alreadyAdded) {
      selected.push(id);
    }
  }

  if (selected.length === 0) {
    return null;
  }

  // Smallest ID first, the same order the live widget writes.
  selected.sort((a, b) => a - b);
  return "all:" + selected.join(",");
}

/**
 * Reads the selected cause IDs back out of a `_dk_props` value, e.g. "all:3230,6512" -> [3230, 6512].
 * Anything that isn't one of our causes is ignored.
 */
export function fromDkProps(value: string | null | undefined, causes: readonly Cause[]): number[] {
  if (!value || !value.startsWith("all:")) {
    return [];
  }

  const ids: number[] = [];
  const parts = value.slice("all:".length).split(",");

  for (const part of parts) {
    const id = Number(part);
    const known = isCause(id, causes);
    const alreadyAdded = ids.includes(id);
    if (known && !alreadyAdded) {
      ids.push(id);
    }
  }

  return ids;
}

/** The selected cause IDs on a cart, read from its `_dk_props` attribute. */
export function selectedCauseIds(
  attributes: ReadonlyArray<{ key: string; value?: string | null }>,
  causes: readonly Cause[],
): number[] {
  for (const attribute of attributes) {
    if (attribute.key === DK_PROPS_KEY) {
      return fromDkProps(attribute.value, causes);
    }
  }

  return [];
}