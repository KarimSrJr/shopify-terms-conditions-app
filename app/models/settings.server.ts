import type { AdminApiContext } from "@shopify/shopify-app-react-router/server";
import {
  DEFAULT_SETTINGS,
  mergeSettings,
  type TermsSettings,
} from "./settings";

// Re-export the client-safe types, defaults, and helpers so existing server
// imports from this module keep working.
export * from "./settings";

const METAFIELD_NAMESPACE = "$app";
const METAFIELD_KEY = "settings";

export async function getSettings(
  admin: AdminApiContext,
): Promise<TermsSettings> {
  const response = await admin.graphql(
    `#graphql
      query GetTermsSettings {
        shop {
          metafield(namespace: "${METAFIELD_NAMESPACE}", key: "${METAFIELD_KEY}") {
            value
          }
        }
      }`,
  );
  const { data } = await response.json();
  const raw = data?.shop?.metafield?.value;
  if (!raw) return DEFAULT_SETTINGS;

  try {
    return mergeSettings(JSON.parse(raw));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(
  admin: AdminApiContext,
  incoming: Partial<TermsSettings>,
): Promise<{
  settings: TermsSettings;
  userErrors: { field?: string[] | null; message: string }[];
}> {
  const existing = await getSettings(admin);
  const now = new Date().toISOString();
  const settings = mergeSettings({
    ...existing,
    ...incoming,
    createdAt: existing.createdAt || now,
    updatedAt: now,
  });

  const shopResponse = await admin.graphql(`#graphql
    query GetShopId {
      shop {
        id
      }
    }`);
  const shopData = await shopResponse.json();
  const shopId = shopData.data?.shop?.id;

  const response = await admin.graphql(
    `#graphql
      mutation SetTermsSettings($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            id
          }
          userErrors {
            field
            message
          }
        }
      }`,
    {
      variables: {
        metafields: [
          {
            ownerId: shopId,
            namespace: METAFIELD_NAMESPACE,
            key: METAFIELD_KEY,
            type: "json",
            value: JSON.stringify(settings),
          },
        ],
      },
    },
  );
  const { data } = await response.json();
  return { settings, userErrors: data?.metafieldsSet?.userErrors ?? [] };
}
