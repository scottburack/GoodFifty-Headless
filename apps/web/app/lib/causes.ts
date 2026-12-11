/**
 * Causes a shopper can direct their donation to.
 *
 * Stub data until Slice 5 moves this into Sanity `cause` documents. When it moves,
 * `dailyKarmaId` must move with it: it's the value that reaches the order.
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
  /** Placeholder copy until the owner writes it in Sanity. */
  mission: string;
  sortOrder: number;
};

export const CAUSES: readonly Cause[] = [
  {
    dailyKarmaId: 3200,
    name: "Team Rubicon",
    slug: "team-rubicon",
    mission:
      "Veteran-led humanitarian teams serving communities before, during and after disasters.",
    sortOrder: 1,
  },
  {
    dailyKarmaId: 3230,
    name: "One Tree Planted",
    slug: "one-tree-planted",
    mission: "Reforestation projects in regions around the world.",
    sortOrder: 2,
  },
  {
    dailyKarmaId: 6512,
    name: "Orangutan Outreach",
    slug: "orangutan-outreach",
    mission:
      "Protecting orangutans in Borneo and Sumatra, and caring for orphaned and displaced ones.",
    sortOrder: 3,
  },
  {
    dailyKarmaId: 6513,
    name: "Handicapped Children's Association",
    slug: "handicapped-childrens-association",
    mission: "Integration opportunities and tailored support for people with disabilities.",
    sortOrder: 4,
  },
  {
    dailyKarmaId: 6693,
    name: "Everyone For Veterans",
    slug: "everyone-for-veterans",
    mission: "Resources, support and dental care for veterans.",
    sortOrder: 5,
  },
];

export const DK_PROPS_KEY = "_dk_props";
export const DK_OPT_IN_KEY = "_dk_opt_in";

const KNOWN_IDS = new Set(CAUSES.map((cause) => cause.dailyKarmaId));

/**
 * Builds the `_dk_props` value from the selected cause IDs, e.g. [6512, 3230] -> "all:3230,6512".
 * Returns `null` when nothing is selected, which means "remove the attribute".
 */
export function toDkProps(ids: Iterable<number>): string | null {
  const selected: number[] = [];

  for (const id of ids) {
    const isCause = KNOWN_IDS.has(id);
    const alreadyAdded = selected.includes(id);
    if (isCause && !alreadyAdded) {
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
export function fromDkProps(value: string | null | undefined): number[] {
  if (!value || !value.startsWith("all:")) {
    return [];
  }

  const ids: number[] = [];
  const parts = value.slice("all:".length).split(",");

  for (const part of parts) {
    const id = Number(part);
    const isCause = KNOWN_IDS.has(id);
    const alreadyAdded = ids.includes(id);
    if (isCause && !alreadyAdded) {
      ids.push(id);
    }
  }

  return ids;
}

/** The selected cause IDs on a cart, read from its `_dk_props` attribute. */
export function selectedCauseIds(
  attributes: ReadonlyArray<{ key: string; value?: string | null }>,
): number[] {
  for (const attribute of attributes) {
    if (attribute.key === DK_PROPS_KEY) {
      return fromDkProps(attribute.value);
    }
  }

  return [];
}