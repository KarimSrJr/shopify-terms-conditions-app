import type { AdminApiContext } from "@shopify/shopify-app-react-router/server";

export type TermsSettings = {
  required: boolean;
  agreementText: string;
  linkText: string;
  linkUrl: string;
  errorMessage: string;
};

export const DEFAULT_SETTINGS: TermsSettings = {
  required: true,
  agreementText: "I agree to the",
  linkText: "Terms & Conditions",
  linkUrl: "/policies/terms-of-service",
  errorMessage: "Please agree to the terms to continue.",
};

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
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(
  admin: AdminApiContext,
  settings: TermsSettings,
): Promise<{ userErrors: { field?: string[] | null; message: string }[] }> {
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
  return { userErrors: data?.metafieldsSet?.userErrors ?? [] };
}
