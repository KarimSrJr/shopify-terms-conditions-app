import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { listRecentAcceptances } from "../models/acceptance.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  let logs: Awaited<ReturnType<typeof listRecentAcceptances>> = [];
  try {
    logs = await listRecentAcceptances(session.shop, 100);
  } catch {
    logs = [];
  }
  return {
    logs: logs.map((l) => ({
      id: l.id,
      orderName: l.orderName,
      accepted: l.accepted,
      agreementText: l.agreementText,
      termsUrl: l.termsUrl,
      page: l.page,
      customerId: l.customerId,
      productIds: l.productIds,
      acceptedAt: l.acceptedAt.toISOString(),
    })),
  };
};

export default function ActivityPage() {
  const { logs } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Activity log">
      <s-section heading="Recent acceptances">
        <s-stack direction="block" gap="base">
          <s-paragraph>
            Every time a customer accepts your agreement and completes an order,
            it is recorded here and saved to the order&apos;s metafield.
          </s-paragraph>

          {logs.length === 0 ? (
            <s-banner tone="info" heading="No acceptances recorded yet">
              <s-paragraph>
                Once customers start accepting your agreement at checkout, their
                acceptances will appear here.
              </s-paragraph>
            </s-banner>
          ) : (
            logs.map((log) => (
              <s-box
                key={log.id}
                padding="base"
                borderWidth="base"
                borderRadius="base"
              >
                <s-stack direction="block" gap="small-200">
                  <s-stack direction="inline" gap="base">
                    <s-badge tone={log.accepted ? "success" : "critical"}>
                      {log.accepted ? "Accepted" : "Declined"}
                    </s-badge>
                    <s-text>
                      {log.orderName ?? "Order"}
                      {log.page ? ` · ${log.page}` : ""}
                    </s-text>
                    <s-text color="subdued">
                      {new Date(log.acceptedAt).toLocaleString()}
                    </s-text>
                  </s-stack>
                  {log.agreementText ? (
                    <s-text color="subdued">
                      &ldquo;{log.agreementText}&rdquo;
                    </s-text>
                  ) : null}
                  <s-stack direction="inline" gap="base">
                    {log.customerId ? (
                      <s-text color="subdued">
                        Customer: {log.customerId}
                      </s-text>
                    ) : null}
                    {log.productIds ? (
                      <s-text color="subdued">
                        Products: {log.productIds}
                      </s-text>
                    ) : null}
                  </s-stack>
                </s-stack>
              </s-box>
            ))
          )}
        </s-stack>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
