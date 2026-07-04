import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { getSettings, type DisplayLocations } from "../models/settings.server";
import { settingsAction } from "../lib/settings-action.server";
import { useSettingsForm } from "../lib/use-settings-form";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  return { settings: await getSettings(admin) };
};

export const action = settingsAction;

const LOCATION_FIELDS: {
  key: keyof DisplayLocations;
  label: string;
  details: string;
}[] = [
  {
    key: "productPage",
    label: "Product page",
    details: "Show the agreement on product pages, near Add to cart.",
  },
  {
    key: "cartPage",
    label: "Cart page",
    details: "Show the agreement on the cart page, near Checkout.",
  },
  {
    key: "cartDrawer",
    label: "Cart drawer",
    details: "Show the agreement inside the slide-out cart drawer.",
  },
  {
    key: "checkoutButton",
    label: "Checkout button area",
    details: "Attach the agreement to the checkout button wherever it appears.",
  },
  {
    key: "popup",
    label: "Popup before checkout",
    details: "Ask customers to accept in a popup when they click checkout.",
  },
  {
    key: "allPages",
    label: "All pages",
    details: "Override everything and show on every storefront page.",
  },
];

export default function DisplaySettings() {
  const { settings } = useLoaderData<typeof loader>();
  const { form, update, save, saving } = useSettingsForm(settings);

  const setLocation = (key: keyof DisplayLocations, value: boolean) => {
    update({
      displayLocations: { ...form.displayLocations, [key]: value },
    });
  };

  return (
    <s-page heading="Display settings">
      <s-button
        slot="primary-action"
        variant="primary"
        onClick={() => save()}
        {...(saving ? { loading: true } : {})}
      >
        Save
      </s-button>

      <s-section heading="Where should the agreement appear?">
        <s-stack direction="block" gap="base">
          {LOCATION_FIELDS.map((f) => (
            <s-checkbox
              key={f.key}
              label={f.label}
              details={f.details}
              checked={form.displayLocations[f.key] || undefined}
              onChange={(e) => setLocation(f.key, e.currentTarget.checked)}
            />
          ))}
        </s-stack>
      </s-section>

      <s-section heading="Targeting">
        <s-stack direction="block" gap="base">
          <s-paragraph>
            Fine-grained targeting (specific products, collections, countries and
            more) is managed on the{" "}
            <s-link href="/app/rules">Advanced rules</s-link> page.
          </s-paragraph>
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="Enforcement">
        <s-stack direction="block" gap="base">
          <s-checkbox
            label="Require agreement before purchase"
            details="When on, Add to cart / Checkout stay blocked until the customer accepts."
            checked={form.required || undefined}
            onChange={(e) => update({ required: e.currentTarget.checked })}
          />
          <s-checkbox
            label="App enabled"
            details="Master switch for the whole app."
            checked={form.enabled || undefined}
            onChange={(e) => update({ enabled: e.currentTarget.checked })}
          />
        </s-stack>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
