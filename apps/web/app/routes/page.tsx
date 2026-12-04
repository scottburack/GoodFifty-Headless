import { gql } from "@shopify/hydrogen";

import { storefrontClientContext } from "~/lib/storefront";
import { formatPageTitle, getShopNameFromRootMatch } from "~/lib/storefront-shop";

import type { Route } from "./+types/page";

// 1. The query: ask only for the fields this page renders.
const PAGE_QUERY = gql(`
  query Page($handle: String!) {
    page(handle: $handle) {
      title
      body
      seo {
        title
        description
      }
    }
  }
`);

// 2. The loader: runs on the server, before any HTML is sent.
export async function loader({ context, params }: Route.LoaderArgs) {
  const storefrontClient = context.get(storefrontClientContext);
  const { data } = await storefrontClient.graphql(PAGE_QUERY, {
    variables: { handle: params.handle },
  });

  // Unknown handle → a real 404 status, not a blank 200 page.
  if (!data?.page) throw new Response("Not Found", { status: 404 });

  return { page: data.page };
}

// 3. Meta: SEO title/description from Shopify's SEO fields, with fallbacks.
export function meta({ loaderData, matches }: Route.MetaArgs) {
  const shopName = getShopNameFromRootMatch(matches[0]);
  const page = loaderData?.page;
  return [
    { title: formatPageTitle(page?.seo?.title ?? page?.title ?? "Page", shopName) },
    { name: "description", content: page?.seo?.description ?? "" },
  ];
}

// 4. Caching: pages rarely change, so let the edge cache them.
export function headers() {
  return {
    "Cache-Control": "public, max-age=60, s-maxage=3600, stale-while-revalidate=86400",
  };
}

// 5. The component: receives exactly what the loader returned, fully typed.
export default function PageRoute({ loaderData }: Route.ComponentProps) {
  const { page } = loaderData;

  return (
    <main id="main-content" tabIndex={-1} className="max-w-page px-margin mx-auto w-full flex-1 py-12">
      <h1 className="type-display text-on-surface mb-8">{page.title}</h1>
      <div
        className="type-body text-on-surface max-w-prose [&_a]:underline [&_h2]:mt-8 [&_h2]:text-xl [&_li]:mt-1 [&_p]:mt-4 [&_ul]:list-disc [&_ul]:pl-6"
        dangerouslySetInnerHTML={{ __html: page.body }}
      />
    </main>
  );
}