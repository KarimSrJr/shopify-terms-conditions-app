import { useState } from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { LOCALE_LABELS, type Translation } from "../models/settings";
import { getSettings } from "../models/settings.server";
import { settingsAction } from "../lib/settings-action.server";
import { useSettingsForm } from "../lib/use-settings-form";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  return { settings: await getSettings(admin) };
};

export const action = settingsAction;

const EMPTY_TRANSLATION: Translation = {
  agreementText: "",
  linkText: "",
  errorMessage: "",
  popupTitle: "",
  popupMessage: "",
  acceptText: "",
};

export default function TranslationsPage() {
  const { settings } = useLoaderData<typeof loader>();
  const { form, update, save, saving } = useSettingsForm(settings);
  const [active, setActive] = useState("en");
  const [customCode, setCustomCode] = useState("");

  const languages = form.translations.languages;
  const codes = Object.keys(languages);
  const current = languages[active] ?? EMPTY_TRANSLATION;

  const setLanguage = (code: string, partial: Partial<Translation>) => {
    update({
      translations: {
        ...form.translations,
        languages: {
          ...languages,
          [code]: { ...(languages[code] ?? EMPTY_TRANSLATION), ...partial },
        },
      },
    });
  };

  const addCustom = () => {
    const code = customCode.trim().toLowerCase();
    if (!code || languages[code]) return;
    update({
      translations: {
        ...form.translations,
        languages: { ...languages, [code]: { ...EMPTY_TRANSLATION } },
      },
    });
    setActive(code);
    setCustomCode("");
  };

  const label = (code: string) =>
    LOCALE_LABELS[code] ?? code.toUpperCase();

  const field = (key: keyof Translation, labelText: string) => (
    <s-text-field
      label={labelText}
      value={current[key]}
      onChange={(e) => setLanguage(active, { [key]: e.currentTarget.value })}
    />
  );

  return (
    <s-page heading="Translation settings">
      <s-button
        slot="primary-action"
        variant="primary"
        onClick={() => save()}
        {...(saving ? { loading: true } : {})}
      >
        Save
      </s-button>

      <s-section heading="Automatic detection">
        <s-checkbox
          label="Auto-detect storefront language"
          details="When on, the agreement automatically shows the translation matching the customer's storefront language, falling back to English."
          checked={form.translations.autoDetect || undefined}
          onChange={(e) =>
            update({
              translations: {
                ...form.translations,
                autoDetect: e.currentTarget.checked,
              },
            })
          }
        />
      </s-section>

      <s-section heading="Edit translations">
        <s-stack direction="block" gap="base">
          <s-select
            label="Language"
            value={active}
            onChange={(e) => setActive(e.currentTarget.value)}
          >
            {codes.map((code) => (
              <s-option key={code} value={code}>
                {label(code)} ({code})
              </s-option>
            ))}
          </s-select>

          {field("agreementText", "Agreement text")}
          {field("linkText", "Terms link text")}
          {field("errorMessage", "Error message")}
          {field("popupTitle", "Popup title")}
          {field("popupMessage", "Popup message")}
          {field("acceptText", "Accept button text")}
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="Add a custom language">
        <s-stack direction="block" gap="base">
          <s-paragraph>
            Enter a locale code (e.g. <s-text>nl</s-text> for Dutch or{" "}
            <s-text>ja</s-text> for Japanese) to add another translation.
          </s-paragraph>
          <s-text-field
            label="Locale code"
            value={customCode}
            onChange={(e) => setCustomCode(e.currentTarget.value)}
          />
          <s-button variant="secondary" onClick={addCustom}>
            Add language
          </s-button>
        </s-stack>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
