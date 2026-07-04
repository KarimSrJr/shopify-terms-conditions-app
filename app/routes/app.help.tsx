import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { getAppEmbedUrl, getThemeEditorUrl } from "../lib/theme.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  return {
    themeEditorUrl: await getThemeEditorUrl(admin, session.shop),
    appEmbedUrl: await getAppEmbedUrl(admin, session.shop),
  };
};

function HelpItem({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <s-box padding="base" borderWidth="base" borderRadius="base">
      <s-stack direction="block" gap="small-200">
        <s-heading>{heading}</s-heading>
        {children}
      </s-stack>
    </s-box>
  );
}

export default function HelpPage() {
  const { themeEditorUrl, appEmbedUrl } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Help & setup guide">
      <s-section heading="Getting started">
        <s-stack direction="block" gap="base">
          <HelpItem heading="1. How to enable the app">
            <s-paragraph>
              Open the <s-link href="/app">Dashboard</s-link> and press{" "}
              <s-text>Enable app</s-text>. Then choose where the agreement shows
              on the <s-link href="/app/display">Display settings</s-link> page.
            </s-paragraph>
          </HelpItem>

          <HelpItem heading="2. How to add the block in the theme editor">
            <s-paragraph>
              Open the theme editor, then either turn on the{" "}
              <s-text>Termsly</s-text> app embed (applies globally), or add the{" "}
              <s-text>Terms &amp; Conditions</s-text> app block to a specific
              section. No code editing is required.
            </s-paragraph>
            <s-button href={appEmbedUrl} target="_blank" variant="primary">
              Open theme editor
            </s-button>
          </HelpItem>

          <HelpItem heading="3. How to show the checkbox on product pages">
            <s-paragraph>
              Enable <s-text>Product page</s-text> on the Display settings page,
              or add the app block inside the product-information section, near
              the Buy buttons. Customers must check the box before Add to cart.
            </s-paragraph>
          </HelpItem>

          <HelpItem heading="4. How to show the checkbox on cart pages">
            <s-paragraph>
              Enable <s-text>Cart page</s-text> and{" "}
              <s-text>Cart drawer</s-text> on the Display settings page. The
              agreement appears near the checkout button, and checkout is blocked
              until the customer accepts.
            </s-paragraph>
          </HelpItem>

          <HelpItem heading="5. How to use popup mode">
            <s-paragraph>
              Turn on <s-text>Popup before checkout</s-text> on the Display page,
              then configure the wording and behavior on the{" "}
              <s-link href="/app/popup">Popup settings</s-link> page. When a
              customer clicks checkout, the popup appears first and checkout only
              continues after they accept.
            </s-paragraph>
          </HelpItem>

          <HelpItem heading="6. How to customize the design">
            <s-paragraph>
              Use the <s-link href="/app/design">Design settings</s-link> page to
              pick a style preset and adjust colors, fonts, spacing, and layout.
              The live preview shows exactly how it will look.
            </s-paragraph>
          </HelpItem>

          <HelpItem heading="7. How to test the app">
            <s-paragraph>
              Open your storefront, go to a product or cart page, and confirm the
              agreement appears. Try to check out without accepting — you should
              be blocked and see the error message. Then accept and complete a
              test order; it will appear in the{" "}
              <s-link href="/app/activity">Activity log</s-link>.
            </s-paragraph>
          </HelpItem>
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="Quick links">
        <s-stack direction="block" gap="base">
          <s-button href={themeEditorUrl} target="_blank" variant="secondary">
            Theme editor
          </s-button>
          <s-button href="/app/display" variant="tertiary">
            Display settings
          </s-button>
          <s-button href="/app/design" variant="tertiary">
            Design settings
          </s-button>
          <s-button href="/app/activity" variant="tertiary">
            Activity log
          </s-button>
        </s-stack>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
