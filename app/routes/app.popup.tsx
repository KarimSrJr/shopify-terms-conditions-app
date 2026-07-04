import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { getSettings, type PopupSettings } from "../models/settings.server";
import { settingsAction } from "../lib/settings-action.server";
import { useSettingsForm } from "../lib/use-settings-form";
import { AgreementPreview } from "../components/AgreementPreview";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  return { settings: await getSettings(admin) };
};

export const action = settingsAction;

export default function PopupSettingsPage() {
  const { settings } = useLoaderData<typeof loader>();
  const { form, update, save, saving } = useSettingsForm(settings);

  const setPopup = (partial: Partial<PopupSettings>) => {
    update({ popup: { ...form.popup, ...partial } });
  };

  const popupEnabled = form.displayLocations.popup || form.displayMode === "popup";

  return (
    <s-page heading="Popup settings">
      <s-button
        slot="primary-action"
        variant="primary"
        onClick={() => save()}
        {...(saving ? { loading: true } : {})}
      >
        Save
      </s-button>

      {!popupEnabled ? (
        <s-banner tone="info" heading="Popup mode is off">
          <s-paragraph>
            Enable &quot;Popup before checkout&quot; on the{" "}
            <s-link href="/app/display">Display settings</s-link> page (or set
            the display mode to Popup) to use these options. When on, customers
            must accept in a popup before checkout continues.
          </s-paragraph>
        </s-banner>
      ) : null}

      <s-section heading="Popup content">
        <s-stack direction="block" gap="base">
          <s-text-field
            label="Popup title"
            value={form.popup.title}
            onChange={(e) => setPopup({ title: e.currentTarget.value })}
          />
          <s-text-field
            label="Popup message"
            value={form.popup.message}
            onChange={(e) => setPopup({ message: e.currentTarget.value })}
          />
          <s-text-field
            label="Accept button text"
            value={form.popup.acceptText}
            onChange={(e) => setPopup({ acceptText: e.currentTarget.value })}
          />
          <s-text-field
            label="Decline button text"
            value={form.popup.declineText}
            onChange={(e) => setPopup({ declineText: e.currentTarget.value })}
          />
          <s-paragraph>
            <s-text color="subdued">
              The terms link and agreement text come from the{" "}
            </s-text>
            <s-link href="/app/content">Text &amp; content</s-link>
            <s-text color="subdued"> page.</s-text>
          </s-paragraph>
        </s-stack>
      </s-section>

      <s-section heading="Popup behavior">
        <s-stack direction="block" gap="base">
          <s-checkbox
            label="Show close button"
            checked={form.popup.showClose || undefined}
            onChange={(e) => setPopup({ showClose: e.currentTarget.checked })}
          />
          <s-checkbox
            label="Require scrolling before accepting"
            details="Customers must scroll through the terms before the Accept button enables."
            checked={form.popup.requireScroll || undefined}
            onChange={(e) => setPopup({ requireScroll: e.currentTarget.checked })}
          />
          <s-checkbox
            label="Show once per session"
            details="If off, the popup shows on every checkout attempt."
            checked={form.popup.showOncePerSession || undefined}
            onChange={(e) =>
              setPopup({ showOncePerSession: e.currentTarget.checked })
            }
          />
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="Popup preview">
        <AgreementPreview settings={form} mode="popup" />
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
