import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { saveSettings, type TermsSettings } from "../models/settings.server";

/**
 * Generic settings action shared by every dashboard page. Reads the full
 * settings object from the `payload` form field and persists it. Because
 * `saveSettings` merges over the stored value, pages can safely submit the
 * whole working copy.
 */
export async function settingsAction({ request }: ActionFunctionArgs) {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const raw = formData.get("payload");

  if (typeof raw !== "string") {
    return { userErrors: [{ message: "Missing settings payload" }] };
  }

  let parsed: Partial<TermsSettings>;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { userErrors: [{ message: "Invalid settings payload" }] };
  }

  const { settings, userErrors } = await saveSettings(admin, parsed);
  return { settings, userErrors };
}
