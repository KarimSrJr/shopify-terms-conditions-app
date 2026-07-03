import { useEffect, useState } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useFetcher, useLoaderData } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import {
  DEFAULT_SETTINGS,
  getSettings,
  saveSettings,
  type TermsSettings,
} from "../models/settings.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const settings = await getSettings(admin);
  return { settings };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const settings: TermsSettings = {
    required: formData.get("required") === "true",
    agreementText:
      formData.get("agreementText")?.toString() ||
      DEFAULT_SETTINGS.agreementText,
    linkText:
      formData.get("linkText")?.toString() || DEFAULT_SETTINGS.linkText,
    linkUrl: formData.get("linkUrl")?.toString() || DEFAULT_SETTINGS.linkUrl,
    errorMessage:
      formData.get("errorMessage")?.toString() ||
      DEFAULT_SETTINGS.errorMessage,
  };

  const { userErrors } = await saveSettings(admin, settings);
  return { settings, userErrors };
};

export default function Settings() {
  const { settings } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();

  const [form, setForm] = useState<TermsSettings>(settings);

  const isSaving = fetcher.state === "submitting";

  useEffect(() => {
    if (!fetcher.data) return;
    if (fetcher.data.userErrors.length > 0) {
      shopify.toast.show(fetcher.data.userErrors[0].message, {
        isError: true,
      });
    } else {
      shopify.toast.show("Settings saved");
    }
  }, [fetcher.data, shopify]);

  const save = () => {
    fetcher.submit(
      {
        required: String(form.required),
        agreementText: form.agreementText,
        linkText: form.linkText,
        linkUrl: form.linkUrl,
        errorMessage: form.errorMessage,
      },
      { method: "POST" },
    );
  };

  return (
    <s-page heading="Terms & Conditions settings">
      <s-section heading="Agreement text">
        <s-stack direction="block" gap="base">
          <s-checkbox
            name="required"
            label="Require agreement before purchase"
            details="When on, Add to Cart / Checkout stay disabled until the customer checks the box."
            checked={form.required || undefined}
            onChange={(e) =>
              setForm((f) => ({ ...f, required: e.currentTarget.checked }))
            }
          />
          <s-text-field
            name="agreementText"
            label="Agreement text"
            value={form.agreementText}
            onChange={(e) =>
              setForm((f) => ({ ...f, agreementText: e.currentTarget.value }))
            }
          />
          <s-text-field
            name="linkText"
            label="Link text"
            value={form.linkText}
            onChange={(e) =>
              setForm((f) => ({ ...f, linkText: e.currentTarget.value }))
            }
          />
          <s-text-field
            name="linkUrl"
            label="Link URL"
            details="Defaults to your store's Terms of Service policy page."
            value={form.linkUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, linkUrl: e.currentTarget.value }))
            }
          />
          <s-text-field
            name="errorMessage"
            label="Error message"
            value={form.errorMessage}
            onChange={(e) =>
              setForm((f) => ({ ...f, errorMessage: e.currentTarget.value }))
            }
          />
          <s-button
            variant="primary"
            onClick={save}
            {...(isSaving ? { loading: true } : {})}
          >
            Save
          </s-button>
        </s-stack>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
