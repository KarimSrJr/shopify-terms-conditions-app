import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import {
  getSettings,
  type AdvancedRule,
  type RuleType,
} from "../models/settings.server";
import { settingsAction } from "../lib/settings-action.server";
import { useSettingsForm } from "../lib/use-settings-form";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  return { settings: await getSettings(admin) };
};

export const action = settingsAction;

const RULE_TYPES: { value: RuleType; label: string; placeholder: string }[] = [
  {
    value: "specific_products",
    label: "Show only for specific products",
    placeholder: "Product IDs or handles, comma separated",
  },
  {
    value: "specific_collections",
    label: "Show only for specific collections",
    placeholder: "Collection IDs or handles, comma separated",
  },
  {
    value: "specific_countries",
    label: "Show only for specific countries",
    placeholder: "Country codes e.g. US, CA, GB",
  },
  {
    value: "logged_in_only",
    label: "Show only for logged-in customers",
    placeholder: "No value needed",
  },
  {
    value: "guests_only",
    label: "Show only for guest customers",
    placeholder: "No value needed",
  },
  {
    value: "cart_value_above",
    label: "Show only when cart value is above",
    placeholder: "Amount e.g. 50",
  },
  {
    value: "cart_contains",
    label: "Show only when cart contains products",
    placeholder: "Product IDs or handles, comma separated",
  },
  {
    value: "hide_products",
    label: "Hide for specific products",
    placeholder: "Product IDs or handles, comma separated",
  },
  {
    value: "hide_collections",
    label: "Hide for specific collections",
    placeholder: "Collection IDs or handles, comma separated",
  },
];

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function RulesPage() {
  const { settings } = useLoaderData<typeof loader>();
  const { form, update, save, saving } = useSettingsForm(settings);

  const rules = form.rules;

  const setRules = (next: AdvancedRule[]) => update({ rules: next });

  const addRule = () => {
    setRules([
      ...rules,
      { id: newId(), type: "specific_products", value: "", enabled: true },
    ]);
  };

  const updateRule = (id: string, partial: Partial<AdvancedRule>) => {
    setRules(rules.map((r) => (r.id === id ? { ...r, ...partial } : r)));
  };

  const removeRule = (id: string) => {
    setRules(rules.filter((r) => r.id !== id));
  };

  return (
    <s-page heading="Advanced rules">
      <s-button
        slot="primary-action"
        variant="primary"
        onClick={() => save()}
        {...(saving ? { loading: true } : {})}
      >
        Save
      </s-button>

      <s-section heading="Conditional display rules">
        <s-stack direction="block" gap="base">
          <s-paragraph>
            Rules let you show or hide the agreement based on the cart, customer,
            or products. All enabled rules must pass for the agreement to show.
          </s-paragraph>

          {rules.length === 0 ? (
            <s-banner tone="info" heading="No rules yet">
              <s-paragraph>
                Without rules, the agreement shows everywhere it is enabled on
                the Display page. Add a rule to target specific situations.
              </s-paragraph>
            </s-banner>
          ) : null}

          {rules.map((rule) => {
            const meta = RULE_TYPES.find((t) => t.value === rule.type);
            const needsValue =
              rule.type !== "logged_in_only" && rule.type !== "guests_only";
            return (
              <s-box
                key={rule.id}
                padding="base"
                borderWidth="base"
                borderRadius="base"
                background="subdued"
              >
                <s-stack direction="block" gap="base">
                  <s-select
                    label="Rule"
                    value={rule.type}
                    onChange={(e) =>
                      updateRule(rule.id, {
                        type: e.currentTarget.value as RuleType,
                      })
                    }
                  >
                    {RULE_TYPES.map((t) => (
                      <s-option key={t.value} value={t.value}>
                        {t.label}
                      </s-option>
                    ))}
                  </s-select>
                  {needsValue ? (
                    <s-text-field
                      label="Value"
                      placeholder={meta?.placeholder}
                      value={rule.value}
                      onChange={(e) =>
                        updateRule(rule.id, { value: e.currentTarget.value })
                      }
                    />
                  ) : null}
                  <s-stack direction="inline" gap="base">
                    <s-checkbox
                      label="Enabled"
                      checked={rule.enabled || undefined}
                      onChange={(e) =>
                        updateRule(rule.id, { enabled: e.currentTarget.checked })
                      }
                    />
                    <s-button
                      variant="tertiary"
                      tone="critical"
                      onClick={() => removeRule(rule.id)}
                    >
                      Remove
                    </s-button>
                  </s-stack>
                </s-stack>
              </s-box>
            );
          })}

          <s-button variant="secondary" onClick={addRule}>
            Add rule
          </s-button>
        </s-stack>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
