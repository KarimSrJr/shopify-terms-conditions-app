import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { getSettings, type Placement } from "../models/settings.server";
import { settingsAction } from "../lib/settings-action.server";
import { useSettingsForm } from "../lib/use-settings-form";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  return { settings: await getSettings(admin) };
};

export const action = settingsAction;

const PLACEMENTS: { value: Placement; label: string; details: string }[] = [
  {
    value: "above_checkout",
    label: "Above checkout button",
    details: "Insert directly before the cart checkout button.",
  },
  {
    value: "below_checkout",
    label: "Below checkout button",
    details: "Insert directly after the cart checkout button.",
  },
  {
    value: "above_add_to_cart",
    label: "Above add to cart button",
    details: "Insert before the product Add to cart button.",
  },
  {
    value: "below_add_to_cart",
    label: "Below add to cart button",
    details: "Insert after the product Add to cart button.",
  },
  {
    value: "cart_drawer",
    label: "Inside cart drawer",
    details: "Insert into the slide-out cart drawer.",
  },
  {
    value: "popup",
    label: "Floating popup",
    details: "Show as a popup when the customer clicks checkout.",
  },
  {
    value: "manual",
    label: "Manual app block placement",
    details:
      "Don't auto-inject. Place the block yourself using the theme editor.",
  },
];

export default function PlacementSettingsPage() {
  const { settings } = useLoaderData<typeof loader>();
  const { form, update, save, saving } = useSettingsForm(settings);

  return (
    <s-page heading="Placement settings">
      <s-button
        slot="primary-action"
        variant="primary"
        onClick={() => save()}
        {...(saving ? { loading: true } : {})}
      >
        Save
      </s-button>

      <s-section heading="Where should the agreement be inserted?">
        <s-stack direction="block" gap="base">
          <s-paragraph>
            This controls how the app embed auto-positions the agreement. For
            precise control, choose <s-text>Manual app block placement</s-text>{" "}
            and drop the block exactly where you want it in the theme editor.
          </s-paragraph>
          <s-choice-list
            label="Placement"
            name="placement"
            values={[form.placement]}
            onChange={(e) => {
              const next = e.currentTarget.values?.[0] as Placement | undefined;
              if (next) update({ placement: next });
            }}
          >
            {PLACEMENTS.map((p) => (
              <s-choice key={p.value} value={p.value}>
                {p.label} — {p.details}
              </s-choice>
            ))}
          </s-choice-list>
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="Tip">
        <s-paragraph>
          Auto-placement works with Dawn and most Online Store 2.0 themes. If
          your theme uses unusual markup, switch to manual placement and add the
          block through the theme editor — no code required.
        </s-paragraph>
        <s-button href="/app/help" variant="tertiary">
          View setup guide
        </s-button>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
