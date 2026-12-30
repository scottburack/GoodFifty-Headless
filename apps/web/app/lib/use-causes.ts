import { useRouteLoaderData } from "react-router";

import type { Cause } from "~/lib/causes";
import type { loader as rootLoader } from "~/root";

// One shared empty list, so components get the same array on every render.
const NO_CAUSES: Cause[] = [];

/** The causes from the root loader. Empty when Sanity is off or down. */
export function useCauses(): Cause[] {
  const rootData = useRouteLoaderData<typeof rootLoader>("root");
  return rootData?.causes ?? NO_CAUSES;
}