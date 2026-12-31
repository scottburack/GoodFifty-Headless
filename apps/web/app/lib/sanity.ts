import { createClient, type SanityClient } from "@sanity/client";
import { defineQuery } from "groq";

import type { Cause } from "~/lib/causes";
import type { Env } from "~/lib/env";

// Pin the query language version, like the Storefront API version.
const SANITY_API_VERSION = "2025-02-19";
// Content must never hold up a page: give up and render without it.
const SANITY_TIMEOUT_MS = 1500;

// Reused across requests, like the customer session in customer-account.ts.
let cached: { key: string; client: SanityClient } | undefined;

/** `null` when Sanity isn't configured, so the storefront still renders. */
function getSanityClient(env: Env): SanityClient | null {
  const { SANITY_PROJECT_ID: projectId, SANITY_DATASET: dataset } = env;
  if (!projectId || !dataset) return null;

  const key = `${projectId}:${dataset}`;
  if (cached?.key !== key) {
    const client = createClient({
      projectId,
      dataset,
      apiVersion: SANITY_API_VERSION,
      // Sanity's CDN serves published content fast; drafts never come from it.
      useCdn: true,
      perspective: "published",
    });
    cached = { key, client };
  }
  return cached.client;
}

const CAUSES_QUERY = defineQuery(`*[_type == "cause" && defined(dailyKarmaId)] | order(sortOrder asc, name asc) {
  dailyKarmaId,
  name,
  "slug": slug.current,
  mission,
  sortOrder
}`);

/**
 * Causes from Sanity, or an empty list if Sanity is off, slow or down.
 * An empty list hides the cause picker; the cart and checkout keep working.
 */
export async function loadCauses(env: Env): Promise<Cause[]> {
  const client = getSanityClient(env);
  if (!client) return [];

  try {
    return await client.fetch(
      CAUSES_QUERY,
      {},
      { signal: AbortSignal.timeout(SANITY_TIMEOUT_MS) },
    );
  } catch (error) {
    console.error("Sanity: couldn't load causes", error);
    return [];
  }
}