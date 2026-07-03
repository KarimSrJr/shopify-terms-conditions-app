import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { getSettings } from "../models/settings.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);

  const settings = await getSettings(admin);

  const themeResponse = await admin.graphql(`#graphql
    query MainTheme {
      themes(first: 1, roles: [MAIN]) {
        nodes {
          id
        }
      }
    }`);
  const themeData = await themeResponse.json();
  const themeGid: string | undefined =
    themeData.data?.themes?.nodes?.[0]?.id;
  const themeId = themeGid?.split("/").pop();

  return {
    settings,
    themeEditorUrl: themeId
      ? `https://${session.shop}/admin/themes/${themeId}/editor`
      : `https://${session.shop}/admin/themes`,
  };
};

export default function Index() {
  const { settings, themeEditorUrl } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Terms & Conditions">
      <s-section heading="How it works">
        <s-paragraph>
          This app adds a "Terms & Conditions" block you place on your
          product and cart pages using the theme editor. When enabled,
          customers must check the box before they can add to cart or
          checkout.
        </s-paragraph>
        <s-unordered-list>
          <s-list-item>
            Open the theme editor and add the "Terms &amp; Conditions" block
            (under Apps) to your product page, near the Buy Buttons.
          </s-list-item>
          <s-list-item>
            Add the same block to your cart page, near the Checkout button.
          </s-list-item>
          <s-list-item>
            Edit the wording and behavior any time from the{" "}
            <s-link href="/app/settings">Settings</s-link> page — changes
            apply everywhere the block is placed.
          </s-list-item>
        </s-unordered-list>
        <s-button href={themeEditorUrl} target="_blank" variant="primary">
          Open theme editor
        </s-button>
      </s-section>

      <s-section slot="aside" heading="Current settings">
        <s-paragraph>
          <s-text>Enforcement: </s-text>
          <s-text>
            {settings.required ? "Blocking" : "Informational only"}
          </s-text>
        </s-paragraph>
        <s-paragraph>
          <s-text>
            "{settings.agreementText} {settings.linkText}"
          </s-text>
        </s-paragraph>
        <s-button href="/app/settings" variant="tertiary">
          Edit settings
        </s-button>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
