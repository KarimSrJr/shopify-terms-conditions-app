import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import {
  parseAcceptanceFromNoteAttributes,
  recordAcceptance,
  writeOrderMetafield,
} from "../models/acceptance.server";

/**
 * orders/create webhook.
 *
 * When a customer accepts the Terms & Conditions on the storefront, the theme
 * extension writes `_terms_*` note attributes onto the cart. Those attributes
 * flow through to the order, so here we read them back, log the acceptance to
 * our database, and mirror it onto an order metafield for the merchant.
 */
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload, admin } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  const order = payload as {
    id?: number | string;
    admin_graphql_api_id?: string;
    name?: string;
    cart_token?: string;
    customer?: { id?: number | string };
    note_attributes?: { name: string; value: string }[];
  };

  const acceptance = parseAcceptanceFromNoteAttributes(order.note_attributes);
  if (!acceptance) {
    // Order was not created through a Termsly-protected flow; nothing to record.
    return new Response();
  }

  const orderGid =
    order.admin_graphql_api_id ??
    (order.id ? `gid://shopify/Order/${order.id}` : null);

  try {
    await recordAcceptance({
      shop,
      customerId: order.customer?.id ? String(order.customer.id) : null,
      cartToken: order.cart_token ?? null,
      orderId: orderGid,
      orderName: order.name ?? null,
      ...acceptance,
    });
  } catch (error) {
    console.error("Failed to record acceptance log", error);
  }

  if (admin && orderGid) {
    try {
      await writeOrderMetafield(admin, orderGid, acceptance);
    } catch (error) {
      console.error("Failed to write order metafield", error);
    }
  }

  return new Response();
};
