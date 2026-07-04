import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import {
  getSettings,
  type ContentSettings,
  type DisplayMode,
} from "../models/settings.server";
import { settingsAction } from "../lib/settings-action.server";
import { useSettingsForm } from "../lib/use-settings-form";
import { AgreementPreview } from "../components/AgreementPreview";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  return { settings: await getSettings(admin) };
};

export const action = settingsAction;

export default function ContentSettingsPage() {
  const { settings } = useLoaderData<typeof loader>();
  const { form, update, save, saving } = useSettingsForm(settings);

  const setContent = (key: keyof ContentSettings, value: string) => {
    update({ content: { ...form.content, [key]: value } });
  };

  return (
    <s-page heading="Text & content">
      <s-button
        slot="primary-action"
        variant="primary"
        onClick={() => save()}
        {...(saving ? { loading: true } : {})}
      >
        Save
      </s-button>

      <s-section heading="Agreement">
        <s-stack direction="block" gap="base">
          <s-select
            label="Display as"
            value={form.displayMode}
            onChange={(e) =>
              update({ displayMode: e.currentTarget.value as DisplayMode })
            }
          >
            <s-option value="checkbox">Checkbox</s-option>
            <s-option value="inline">Inline text</s-option>
            <s-option value="button">Button confirmation</s-option>
            <s-option value="popup">Popup</s-option>
          </s-select>
          <s-text-field
            label="Main agreement text"
            value={form.content.agreementText}
            onChange={(e) => setContent("agreementText", e.currentTarget.value)}
          />
          <s-text-field
            label="Terms link text"
            value={form.content.linkText}
            onChange={(e) => setContent("linkText", e.currentTarget.value)}
          />
          <s-text-field
            label="Terms page URL"
            details="Defaults to your store's Terms of Service policy page."
            value={form.content.linkUrl}
            onChange={(e) => setContent("linkUrl", e.currentTarget.value)}
          />
          <s-text-field
            label="Custom extra message"
            details="Optional line shown under the agreement."
            value={form.content.extraMessage}
            onChange={(e) => setContent("extraMessage", e.currentTarget.value)}
          />
          <s-text-field
            label="Error message"
            details="Shown when a customer tries to continue without accepting."
            value={form.content.errorMessage}
            onChange={(e) => setContent("errorMessage", e.currentTarget.value)}
          />
        </s-stack>
      </s-section>

      <s-section heading="Additional policy links">
        <s-stack direction="block" gap="base">
          <s-text-field
            label="Privacy policy link text"
            value={form.content.privacyText}
            onChange={(e) => setContent("privacyText", e.currentTarget.value)}
          />
          <s-text-field
            label="Privacy policy URL"
            value={form.content.privacyUrl}
            onChange={(e) => setContent("privacyUrl", e.currentTarget.value)}
          />
          <s-text-field
            label="Refund policy link text"
            value={form.content.refundText}
            onChange={(e) => setContent("refundText", e.currentTarget.value)}
          />
          <s-text-field
            label="Refund policy URL"
            value={form.content.refundUrl}
            onChange={(e) => setContent("refundUrl", e.currentTarget.value)}
          />
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="Live preview">
        <AgreementPreview settings={form} mode="block" />
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
