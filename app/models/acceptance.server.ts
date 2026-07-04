import type { AdminApiContext } from "@shopify/shopify-app-react-router/server";
import db from "../db.server";

/** A single cart note-attribute pair carried through to the order. */
type NoteAttribute = { name: string; value: string };

export type ParsedAcceptance = {
  accepted: boolean;
  agreementText: string | null;
  termsUrl: string | null;
  page: string | null;
  productIds: string | null;
  acceptedAt: Date;
};

const ATTR_PREFIX = "_terms_";

/**
 * Pull the Termsly acceptance data out of an order's note attributes. Returns
 * null when the order carries no Termsly attributes (nothing to record).
 */
export function parseAcceptanceFromNoteAttributes(
  attributes: NoteAttribute[] | undefined | null,
): ParsedAcceptance | null {
  if (!attributes || attributes.length === 0) return null;

  const map = new Map<string, string>();
  for (const attr of attributes) {
    if (attr?.name?.startsWith(ATTR_PREFIX)) {
      map.set(attr.name, attr.value);
    }
  }
  if (map.size === 0) return null;

  const acceptedRaw = map.get("_terms_accepted");
  const at = map.get("_terms_accepted_at");

  return {
    accepted: acceptedRaw === "true" || acceptedRaw === "yes" || acceptedRaw === "1",
    agreementText: map.get("_terms_text") ?? null,
    termsUrl: map.get("_terms_url") ?? null,
    page: map.get("_terms_page") ?? null,
    productIds: map.get("_terms_products") ?? null,
    acceptedAt: at ? new Date(at) : new Date(),
  };
}

export type RecordAcceptanceInput = ParsedAcceptance & {
  shop: string;
  customerId?: string | null;
  cartToken?: string | null;
  orderId?: string | null;
  orderName?: string | null;
};

/** Persist a customer's acceptance to the AcceptanceLog table. */
export async function recordAcceptance(input: RecordAcceptanceInput) {
  return db.acceptanceLog.create({
    data: {
      shop: input.shop,
      customerId: input.customerId ?? null,
      cartToken: input.cartToken ?? null,
      orderId: input.orderId ?? null,
      orderName: input.orderName ?? null,
      accepted: input.accepted,
      agreementText: input.agreementText,
      termsUrl: input.termsUrl,
      page: input.page,
      productIds: input.productIds,
      acceptedAt: input.acceptedAt,
    },
  });
}

/**
 * Write the acceptance record onto the order as a metafield so it is visible on
 * the order in the Shopify admin and available to other systems.
 */
export async function writeOrderMetafield(
  admin: AdminApiContext,
  orderGid: string,
  acceptance: ParsedAcceptance,
) {
  await admin.graphql(
    `#graphql
      mutation SetOrderTermsMetafield($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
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
            ownerId: orderGid,
            namespace: "$app",
            key: "terms_acceptance",
            type: "json",
            value: JSON.stringify({
              accepted: acceptance.accepted,
              agreementText: acceptance.agreementText,
              termsUrl: acceptance.termsUrl,
              page: acceptance.page,
              productIds: acceptance.productIds,
              acceptedAt: acceptance.acceptedAt.toISOString(),
            }),
          },
        ],
      },
    },
  );
}

export async function listRecentAcceptances(shop: string, take = 100) {
  return db.acceptanceLog.findMany({
    where: { shop },
    orderBy: { acceptedAt: "desc" },
    take,
  });
}

export async function countAcceptances(shop: string) {
  return db.acceptanceLog.count({ where: { shop } });
}
