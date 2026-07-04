import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import {
  getSettings,
  type Alignment,
  type DesignSettings,
} from "../models/settings.server";
import { settingsAction } from "../lib/settings-action.server";
import { useSettingsForm } from "../lib/use-settings-form";
import { AgreementPreview } from "../components/AgreementPreview";
import { PRESET_ORDER, STYLE_PRESETS } from "../lib/presets";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  return { settings: await getSettings(admin) };
};

export const action = settingsAction;

export default function DesignSettingsPage() {
  const { settings } = useLoaderData<typeof loader>();
  const { form, update, save, saving } = useSettingsForm(settings);

  const setDesign = (partial: Partial<DesignSettings>) => {
    update({ design: { ...form.design, ...partial } });
  };

  const applyPreset = (preset: keyof typeof STYLE_PRESETS) => {
    setDesign(STYLE_PRESETS[preset].design);
  };

  const num = (v: string, fallback: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };

  return (
    <s-page heading="Design settings">
      <s-button
        slot="primary-action"
        variant="primary"
        onClick={() => save()}
        {...(saving ? { loading: true } : {})}
      >
        Save
      </s-button>

      <s-section heading="Style presets">
        <s-stack direction="block" gap="base">
          <s-paragraph>
            Pick a starting style, then customize any property below. Current
            preset: <s-badge>{STYLE_PRESETS[form.design.preset].label}</s-badge>
          </s-paragraph>
          <div
            style={{ display: "flex", flexWrap: "wrap", gap: 8 }}
          >
            {PRESET_ORDER.map((p) => (
              <s-button
                key={p}
                variant={form.design.preset === p ? "primary" : "secondary"}
                onClick={() => applyPreset(p)}
              >
                {STYLE_PRESETS[p].label}
              </s-button>
            ))}
          </div>
        </s-stack>
      </s-section>

      <s-section heading="Typography">
        <s-stack direction="block" gap="base">
          <s-number-field
            label="Font size (px)"
            min={8}
            max={40}
            value={String(form.design.fontSize)}
            onChange={(e) =>
              setDesign({ fontSize: num(e.currentTarget.value, 14) })
            }
          />
          <s-select
            label="Font weight"
            value={form.design.fontWeight}
            onChange={(e) => setDesign({ fontWeight: e.currentTarget.value })}
          >
            <s-option value="300">Light</s-option>
            <s-option value="400">Regular</s-option>
            <s-option value="500">Medium</s-option>
            <s-option value="600">Semibold</s-option>
            <s-option value="700">Bold</s-option>
          </s-select>
          <s-select
            label="Alignment"
            value={form.design.alignment}
            onChange={(e) =>
              setDesign({ alignment: e.currentTarget.value as Alignment })
            }
          >
            <s-option value="left">Left</s-option>
            <s-option value="center">Center</s-option>
            <s-option value="right">Right</s-option>
          </s-select>
        </s-stack>
      </s-section>

      <s-section heading="Colors">
        <s-stack direction="block" gap="base">
          <ColorField
            label="Text color"
            value={form.design.textColor}
            onChange={(v) => setDesign({ textColor: v })}
          />
          <ColorField
            label="Link color"
            value={form.design.linkColor}
            onChange={(v) => setDesign({ linkColor: v })}
          />
          <ColorField
            label="Checkbox color"
            value={form.design.checkboxColor}
            onChange={(v) => setDesign({ checkboxColor: v })}
          />
          <ColorField
            label="Background color"
            value={form.design.backgroundColor}
            onChange={(v) => setDesign({ backgroundColor: v })}
          />
          <ColorField
            label="Border color"
            value={form.design.borderColor}
            onChange={(v) => setDesign({ borderColor: v })}
          />
        </s-stack>
      </s-section>

      <s-section heading="Spacing & layout">
        <s-stack direction="block" gap="base">
          <s-number-field
            label="Border radius (px)"
            min={0}
            max={40}
            value={String(form.design.borderRadius)}
            onChange={(e) =>
              setDesign({ borderRadius: num(e.currentTarget.value, 8) })
            }
          />
          <s-number-field
            label="Padding (px)"
            min={0}
            max={60}
            value={String(form.design.padding)}
            onChange={(e) =>
              setDesign({ padding: num(e.currentTarget.value, 12) })
            }
          />
          <s-number-field
            label="Margin (px)"
            min={0}
            max={60}
            value={String(form.design.margin)}
            onChange={(e) =>
              setDesign({ margin: num(e.currentTarget.value, 12) })
            }
          />
          <s-checkbox
            label="Full width"
            details="Stretch the agreement to fill its container. Turn off for a compact inline block."
            checked={form.design.fullWidth || undefined}
            onChange={(e) => setDesign({ fullWidth: e.currentTarget.checked })}
          />
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="Live preview">
        <AgreementPreview settings={form} />
      </s-section>
    </s-page>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <s-color-field
      label={label}
      value={value}
      onChange={(e) => onChange(e.currentTarget.value)}
    />
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
