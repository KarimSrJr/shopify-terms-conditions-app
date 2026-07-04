import type { AdminApiContext } from "@shopify/shopify-app-react-router/server";

/**
 * Resolve a deep link to the theme editor for the merchant's main (published)
 * theme, falling back to the themes list if it can't be determined.
 */
export async function getThemeEditorUrl(
  admin: AdminApiContext,
  shop: string,
): Promise<string> {
  try {
    const response = await admin.graphql(`#graphql
      query MainTheme {
        themes(first: 1, roles: [MAIN]) {
          nodes {
            id
          }
        }
      }`);
    const themeData = await response.json();
    const themeGid: string | undefined = themeData.data?.themes?.nodes?.[0]?.id;
    const themeId = themeGid?.split("/").pop();
    return themeId
      ? `https://${shop}/admin/themes/${themeId}/editor`
      : `https://${shop}/admin/themes`;
  } catch {
    return `https://${shop}/admin/themes`;
  }
}

/** Deep link that opens the theme editor with the app embed panel focused. */
export async function getAppEmbedUrl(
  admin: AdminApiContext,
  shop: string,
): Promise<string> {
  const base = await getThemeEditorUrl(admin, shop);
  // `context=apps` opens the App embeds drawer in the theme editor.
  return `${base}?context=apps`;
}
