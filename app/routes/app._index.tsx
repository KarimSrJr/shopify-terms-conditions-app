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
import { activeLocations } from "../models/settings";
import { getSettings, saveSettings } from "../models/settings.server";
import { countAcceptances } from "../models/acceptance.server";
import { getAppEmbedUrl, getThemeEditorUrl } from "../lib/theme.server";
import { AgreementPreview } from "../components/AgreementPreview";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const settings = await getSettings(admin);
  const themeEditorUrl = await getThemeEditorUrl(admin, session.shop);
  const appEmbedUrl = await getAppEmbedUrl(admin, session.shop);
  let acceptances = 0;
  try {
    acceptances = await countAcceptances(session.shop);
  } catch {
    acceptances = 0;
  }

  return { settings, themeEditorUrl, appEmbedUrl, acceptances };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "toggle-enabled") {
    const enabled = formData.get("enabled") === "true";
    const { settings, userErrors } = await saveSettings(admin, { enabled });
    return { settings, userErrors };
  }
  if (intent === "complete-onboarding") {
    const { settings, userErrors } = await saveSettings(admin, {
      onboardingComplete: true,
    });
    return { settings, userErrors };
  }
  return { userErrors: [{ message: "Unknown action" }] };
};

export default function Dashboard() {
  const { settings, themeEditorUrl, appEmbedUrl, acceptances } =
    useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  const [dismissed, setDismissed] = useState(settings.onboardingComplete);

  const locations = activeLocations(settings);
  const isActive = settings.enabled && locations.length > 0;

  useEffect(() => {
    if (fetcher.data && "settings" in fetcher.data && fetcher.data.settings) {
      shopify.toast.show("Updated");
    }
  }, [fetcher.data, shopify]);

  const toggleEnabled = () => {
    fetcher.submit(
      { intent: "toggle-enabled", enabled: String(!settings.enabled) },
      { method: "POST" },
    );
  };

  const finishOnboarding = () => {
    setDismissed(true);
    fetcher.submit({ intent: "complete-onboarding" }, { method: "POST" });
  };

  return (
    <s-page heading="Termsly 2.0">
      <s-button
        slot="primary-action"
        variant="primary"
        onClick={toggleEnabled}
        {...(fetcher.state !== "idle" ? { loading: true } : {})}
      >
        {settings.enabled ? "Disable app" : "Enable app"}
      </s-button>

      {!dismissed ? (
        <s-section heading="Setup guide">
          <s-paragraph>
            Welcome to Termsly. Complete these steps to start showing your
            agreement to customers.
          </s-paragraph>
          <s-ordered-list>
            <s-list-item>
              <s-text>Step 1 — Enable the app using the button above.</s-text>
            </s-list-item>
            <s-list-item>
              <s-link href="/app/display">
                Step 2 — Choose where the agreement appears
              </s-link>
            </s-list-item>
            <s-list-item>
              <s-link href="/app/content">
                Step 3 — Add your Terms &amp; Conditions link
              </s-link>
            </s-list-item>
            <s-list-item>
              <s-link href="/app/content">Step 4 — Customize the text</s-link>
            </s-list-item>
            <s-list-item>
              <s-link href="/app/design">Step 5 — Customize the design</s-link>
            </s-list-item>
            <s-list-item>
              <s-text>
                Step 6 — Open the theme editor to add the app block or enable
                the app embed.
              </s-text>
            </s-list-item>
          </s-ordered-list>
          <s-stack direction="inline" gap="base">
            <s-button href={appEmbedUrl} target="_blank" variant="primary">
              Open theme editor
            </s-button>
            <s-button variant="tertiary" onClick={finishOnboarding}>
              Dismiss guide
            </s-button>
          </s-stack>
        </s-section>
      ) : null}

      <s-section heading="Status">
        <s-stack direction="block" gap="base">
          <s-stack direction="inline" gap="base">
            <s-badge tone={isActive ? "success" : "critical"}>
              {isActive ? "Active" : "Inactive"}
            </s-badge>
            <s-text>
              {isActive
                ? "Your agreement is live on the storefront."
                : settings.enabled
                  ? "App is on, but no display location is selected."
                  : "The app is currently disabled."}
            </s-text>
          </s-stack>
          <s-paragraph>
            <s-text color="subdued">Enabled locations: </s-text>
            <s-text>
              {locations.length > 0 ? locations.join(", ") : "None yet"}
            </s-text>
          </s-paragraph>
          <s-paragraph>
            <s-text color="subdued">Enforcement: </s-text>
            <s-text>
              {settings.required ? "Blocking checkout" : "Informational only"}
            </s-text>
          </s-paragraph>
          <s-paragraph>
            <s-text color="subdued">Recorded acceptances: </s-text>
            <s-text>{String(acceptances)}</s-text>
          </s-paragraph>
        </s-stack>
      </s-section>

      <s-section heading="Quick setup">
        <s-stack direction="block" gap="base">
          <QuickCard
            title="Add to product page"
            body="Show the agreement checkbox under the Add to cart button."
            href="/app/display"
            action="Configure"
          />
          <QuickCard
            title="Add to cart page"
            body="Require agreement before customers reach checkout."
            href="/app/display"
            action="Configure"
          />
          <QuickCard
            title="Enable popup before checkout"
            body="Ask customers to accept in a popup when they click checkout."
            href="/app/popup"
            action="Set up popup"
          />
          <QuickCard
            title="Customize design"
            body="Match colors, spacing, and layout to your theme."
            href="/app/design"
            action="Open design"
          />
          <QuickCard
            title="Open theme editor"
            body="Add the app block or turn on the app embed in your theme."
            href={themeEditorUrl}
            action="Open editor"
            external
          />
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="Live preview">
        <AgreementPreview settings={settings} />
        <s-button href="/app/design" variant="tertiary">
          Edit design
        </s-button>
      </s-section>
    </s-page>
  );
}

function QuickCard({
  title,
  body,
  href,
  action,
  external,
}: {
  title: string;
  body: string;
  href: string;
  action: string;
  external?: boolean;
}) {
  return (
    <s-box
      padding="base"
      borderWidth="base"
      borderRadius="base"
      background="subdued"
    >
      <s-stack direction="block" gap="small-200">
        <s-heading>{title}</s-heading>
        <s-paragraph>{body}</s-paragraph>
        <s-button
          href={href}
          variant="secondary"
          {...(external ? { target: "_blank" } : {})}
        >
          {action}
        </s-button>
      </s-stack>
    </s-box>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
