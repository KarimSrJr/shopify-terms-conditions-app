import { useEffect, useState } from "react";
import { useFetcher } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import type { TermsSettings } from "../models/settings";

type SaveResponse = {
  settings?: TermsSettings;
  userErrors?: { message: string }[];
};

/**
 * Shared client-side controller for every settings page. Holds a local working
 * copy of the settings, submits the full object as a JSON payload, and surfaces
 * a toast on success/failure. Pages only need to render controls bound to
 * `form` and call `update()`.
 */
export function useSettingsForm(initial: TermsSettings) {
  const fetcher = useFetcher<SaveResponse>();
  const shopify = useAppBridge();
  const [form, setForm] = useState<TermsSettings>(initial);

  // Keep local state in sync if the loader data changes (e.g. navigation).
  useEffect(() => {
    setForm(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  const saving = fetcher.state !== "idle";

  useEffect(() => {
    if (!fetcher.data || fetcher.state !== "idle") return;
    if (fetcher.data.userErrors && fetcher.data.userErrors.length > 0) {
      shopify.toast.show(fetcher.data.userErrors[0].message, { isError: true });
    } else if (fetcher.data.settings) {
      shopify.toast.show("Saved");
    }
  }, [fetcher.data, fetcher.state, shopify]);

  function update(partial: Partial<TermsSettings>) {
    setForm((prev) => ({ ...prev, ...partial }));
  }

  function save(overrides?: Partial<TermsSettings>) {
    const payload = overrides ? { ...form, ...overrides } : form;
    fetcher.submit(
      { payload: JSON.stringify(payload) },
      { method: "POST" },
    );
  }

  return { form, setForm, update, save, saving, fetcher };
}
