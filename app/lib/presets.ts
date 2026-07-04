import type { DesignSettings, StylePreset } from "../models/settings";

/**
 * Editable starting points for the storefront design. Selecting a preset seeds
 * these values; merchants can then tweak any individual property.
 */
export const STYLE_PRESETS: Record<
  StylePreset,
  { label: string; description: string; design: Partial<DesignSettings> }
> = {
  minimal: {
    label: "Minimal",
    description: "No border or background — blends into the theme.",
    design: {
      preset: "minimal",
      backgroundColor: "#ffffff",
      borderColor: "#ffffff",
      borderRadius: 0,
      padding: 0,
      fullWidth: true,
    },
  },
  modern: {
    label: "Modern",
    description: "Clean card with a subtle border and rounded corners.",
    design: {
      preset: "modern",
      backgroundColor: "#ffffff",
      borderColor: "#e1e3e5",
      borderRadius: 8,
      padding: 12,
      fullWidth: true,
    },
  },
  boxed: {
    label: "Boxed",
    description: "Strong border that clearly frames the agreement.",
    design: {
      preset: "boxed",
      backgroundColor: "#f6f6f7",
      borderColor: "#8c9196",
      borderRadius: 4,
      padding: 16,
      fullWidth: true,
    },
  },
  soft: {
    label: "Soft rounded",
    description: "Pill-soft corners with gentle spacing.",
    design: {
      preset: "soft",
      backgroundColor: "#ffffff",
      borderColor: "#e1e3e5",
      borderRadius: 16,
      padding: 16,
      fullWidth: true,
    },
  },
  compact: {
    label: "Compact",
    description: "Tight spacing for dense layouts.",
    design: {
      preset: "compact",
      backgroundColor: "#ffffff",
      borderColor: "#e1e3e5",
      borderRadius: 6,
      padding: 6,
      fontSize: 13,
      fullWidth: false,
    },
  },
  full_width: {
    label: "Full width",
    description: "Stretches to the full width of its container.",
    design: {
      preset: "full_width",
      backgroundColor: "#ffffff",
      borderColor: "#e1e3e5",
      borderRadius: 8,
      padding: 14,
      fullWidth: true,
    },
  },
  popup_card: {
    label: "Popup card",
    description: "Elevated card styling for popup mode.",
    design: {
      preset: "popup_card",
      backgroundColor: "#ffffff",
      borderColor: "#d2d5d8",
      borderRadius: 12,
      padding: 20,
      fullWidth: false,
    },
  },
};

export const PRESET_ORDER: StylePreset[] = [
  "minimal",
  "modern",
  "boxed",
  "soft",
  "compact",
  "full_width",
  "popup_card",
];
