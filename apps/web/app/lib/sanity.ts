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

// One request for the content every page needs. GROQ can return an object of queries.
const ROOT_CONTENT_QUERY = defineQuery(`{
  "causes": *[_type == "cause" && defined(dailyKarmaId)] | order(sortOrder asc, name asc) {
    dailyKarmaId,
    name,
    "slug": slug.current,
    mission,
    sortOrder
  },
  "announcements": *[_id == "siteSettings" && announcementBar.enabled == true][0].announcementBar.messages
}`);

export type RootContent = {
  causes: Cause[];
  announcements: string[];
};

const NO_ROOT_CONTENT: RootContent = { causes: [], announcements: [] };

/**
 * Content from Sanity for every page, or empty content if Sanity is off, slow or down.
 * Empty content hides the cause picker and the announcement bar; the cart and checkout keep working.
 */
export async function loadRootContent(env: Env): Promise<RootContent> {
  const client = getSanityClient(env);
  if (!client) return NO_ROOT_CONTENT;

  try {
    const content = await client.fetch(
      ROOT_CONTENT_QUERY,
      {},
      { signal: AbortSignal.timeout(SANITY_TIMEOUT_MS) },
    );
    return {
      causes: content.causes,
      // `null` when there's no settings document yet or the bar is switched off.
      announcements: content.announcements ?? [],
    };
  } catch (error) {
    console.error("Sanity: couldn't load content", error);
    return NO_ROOT_CONTENT;
  }
}