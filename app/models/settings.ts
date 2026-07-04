/**
 * Termsly 2.0 settings — client-safe types, defaults, and pure helpers.
 *
 * This module contains no server-only imports so it can be used from React
 * components and loaders/actions alike. Server-only persistence lives in
 * `settings.server.ts`.
 */

export type DisplayMode = "checkbox" | "inline" | "button" | "popup";

export type Placement =
  | "above_checkout"
  | "below_checkout"
  | "above_add_to_cart"
  | "below_add_to_cart"
  | "cart_drawer"
  | "popup"
  | "manual";

export type StylePreset =
  | "minimal"
  | "modern"
  | "boxed"
  | "soft"
  | "compact"
  | "full_width"
  | "popup_card";

export type Alignment = "left" | "center" | "right";

export type DisplayLocations = {
  productPage: boolean;
  cartPage: boolean;
  cartDrawer: boolean;
  checkoutButton: boolean;
  popup: boolean;
  allPages: boolean;
};

export type ContentSettings = {
  agreementText: string;
  linkText: string;
  linkUrl: string;
  privacyText: string;
  privacyUrl: string;
  refundText: string;
  refundUrl: string;
  extraMessage: string;
  errorMessage: string;
};

export type DesignSettings = {
  preset: StylePreset;
  fontSize: number;
  fontWeight: string;
  textColor: string;
  linkColor: string;
  checkboxColor: string;
  backgroundColor: string;
  borderColor: string;
  borderRadius: number;
  padding: number;
  margin: number;
  alignment: Alignment;
  fullWidth: boolean;
};

export type PopupSettings = {
  title: string;
  message: string;
  acceptText: string;
  declineText: string;
  showClose: boolean;
  requireScroll: boolean;
  showOncePerSession: boolean;
};

export type RuleType =
  | "specific_products"
  | "specific_collections"
  | "specific_countries"
  | "logged_in_only"
  | "guests_only"
  | "cart_value_above"
  | "cart_contains"
  | "hide_products"
  | "hide_collections";

export type AdvancedRule = {
  id: string;
  type: RuleType;
  /** Comma separated ids / handles / country codes, or a numeric threshold. */
  value: string;
  enabled: boolean;
};

export type Translation = {
  agreementText: string;
  linkText: string;
  errorMessage: string;
  popupTitle: string;
  popupMessage: string;
  acceptText: string;
};

export type TranslationSettings = {
  /** Auto-detect storefront locale and use the matching translation. */
  autoDetect: boolean;
  /** Keyed by locale code (en, fr, es, de, it, pt, ar, or a custom code). */
  languages: Record<string, Translation>;
};

export type TermsSettings = {
  /** Master on/off switch for the whole app. */
  enabled: boolean;
  /** Whether the customer must accept before add to cart / checkout. */
  required: boolean;
  /** How the agreement renders. */
  displayMode: DisplayMode;
  /** Where in the theme the agreement is injected. */
  placement: Placement;
  displayLocations: DisplayLocations;
  content: ContentSettings;
  design: DesignSettings;
  popup: PopupSettings;
  rules: AdvancedRule[];
  translations: TranslationSettings;
  /** Templates on which the block is hidden (e.g. "product.custom"). */
  hiddenTemplates: string[];
  /** Whether the merchant has finished the onboarding wizard. */
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
};

export const SUPPORTED_LOCALES = [
  "en",
  "fr",
  "es",
  "de",
  "it",
  "pt",
  "ar",
] as const;

export const LOCALE_LABELS: Record<string, string> = {
  en: "English",
  fr: "French",
  es: "Spanish",
  de: "German",
  it: "Italian",
  pt: "Portuguese",
  ar: "Arabic",
};

export const DEFAULT_TRANSLATIONS: Record<string, Translation> = {
  en: {
    agreementText: "I agree to the",
    linkText: "Terms and Conditions",
    errorMessage: "Please agree to the Terms and Conditions before continuing.",
    popupTitle: "Before you continue",
    popupMessage: "Please review and accept our Terms and Conditions to proceed.",
    acceptText: "I Agree",
  },
  fr: {
    agreementText: "J'accepte les",
    linkText: "Conditions générales",
    errorMessage: "Veuillez accepter les conditions générales avant de continuer.",
    popupTitle: "Avant de continuer",
    popupMessage: "Veuillez lire et accepter nos conditions générales pour continuer.",
    acceptText: "J'accepte",
  },
  es: {
    agreementText: "Acepto los",
    linkText: "Términos y Condiciones",
    errorMessage: "Acepta los Términos y Condiciones antes de continuar.",
    popupTitle: "Antes de continuar",
    popupMessage: "Lee y acepta nuestros Términos y Condiciones para continuar.",
    acceptText: "Acepto",
  },
  de: {
    agreementText: "Ich akzeptiere die",
    linkText: "Allgemeinen Geschäftsbedingungen",
    errorMessage: "Bitte akzeptieren Sie die AGB, bevor Sie fortfahren.",
    popupTitle: "Bevor Sie fortfahren",
    popupMessage: "Bitte lesen und akzeptieren Sie unsere AGB, um fortzufahren.",
    acceptText: "Ich stimme zu",
  },
  it: {
    agreementText: "Accetto i",
    linkText: "Termini e Condizioni",
    errorMessage: "Accetta i Termini e Condizioni prima di continuare.",
    popupTitle: "Prima di continuare",
    popupMessage: "Leggi e accetta i nostri Termini e Condizioni per procedere.",
    acceptText: "Accetto",
  },
  pt: {
    agreementText: "Concordo com os",
    linkText: "Termos e Condições",
    errorMessage: "Aceite os Termos e Condições antes de continuar.",
    popupTitle: "Antes de continuar",
    popupMessage: "Leia e aceite os nossos Termos e Condições para continuar.",
    acceptText: "Concordo",
  },
  ar: {
    agreementText: "أوافق على",
    linkText: "الشروط والأحكام",
    errorMessage: "يرجى الموافقة على الشروط والأحكام قبل المتابعة.",
    popupTitle: "قبل المتابعة",
    popupMessage: "يرجى مراجعة الشروط والأحكام والموافقة عليها للمتابعة.",
    acceptText: "أوافق",
  },
};

export const DEFAULT_SETTINGS: TermsSettings = {
  enabled: false,
  required: true,
  displayMode: "checkbox",
  placement: "above_checkout",
  displayLocations: {
    productPage: false,
    cartPage: true,
    cartDrawer: true,
    checkoutButton: true,
    popup: false,
    allPages: false,
  },
  content: {
    agreementText: "I agree to the",
    linkText: "Terms and Conditions",
    linkUrl: "/policies/terms-of-service",
    privacyText: "Privacy Policy",
    privacyUrl: "/policies/privacy-policy",
    refundText: "Refund Policy",
    refundUrl: "/policies/refund-policy",
    extraMessage: "",
    errorMessage: "Please agree to the Terms and Conditions before continuing.",
  },
  design: {
    preset: "modern",
    fontSize: 14,
    fontWeight: "400",
    textColor: "#1a1a1a",
    linkColor: "#2c6ecb",
    checkboxColor: "#2c6ecb",
    backgroundColor: "#ffffff",
    borderColor: "#e1e3e5",
    borderRadius: 8,
    padding: 12,
    margin: 12,
    alignment: "left",
    fullWidth: true,
  },
  popup: {
    title: "Before you continue",
    message: "Please review and accept our Terms and Conditions to proceed.",
    acceptText: "I Agree",
    declineText: "Cancel",
    showClose: true,
    requireScroll: false,
    showOncePerSession: true,
  },
  rules: [],
  translations: {
    autoDetect: true,
    languages: { ...DEFAULT_TRANSLATIONS },
  },
  hiddenTemplates: [],
  onboardingComplete: false,
  createdAt: "",
  updatedAt: "",
};

/** Deep-merge stored settings over defaults so new fields always exist. */
export function mergeSettings(raw: Partial<TermsSettings>): TermsSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...raw,
    displayLocations: {
      ...DEFAULT_SETTINGS.displayLocations,
      ...(raw.displayLocations ?? {}),
    },
    content: { ...DEFAULT_SETTINGS.content, ...(raw.content ?? {}) },
    design: { ...DEFAULT_SETTINGS.design, ...(raw.design ?? {}) },
    popup: { ...DEFAULT_SETTINGS.popup, ...(raw.popup ?? {}) },
    rules: Array.isArray(raw.rules) ? raw.rules : DEFAULT_SETTINGS.rules,
    translations: {
      autoDetect:
        raw.translations?.autoDetect ??
        DEFAULT_SETTINGS.translations.autoDetect,
      languages: {
        ...DEFAULT_TRANSLATIONS,
        ...(raw.translations?.languages ?? {}),
      },
    },
    hiddenTemplates: Array.isArray(raw.hiddenTemplates)
      ? raw.hiddenTemplates
      : DEFAULT_SETTINGS.hiddenTemplates,
  };
}

/** Human summary of where the agreement is currently enabled. */
export function activeLocations(settings: TermsSettings): string[] {
  const l = settings.displayLocations;
  const out: string[] = [];
  if (l.allPages) return ["All pages"];
  if (l.productPage) out.push("Product page");
  if (l.cartPage) out.push("Cart page");
  if (l.cartDrawer) out.push("Cart drawer");
  if (l.checkoutButton) out.push("Checkout button");
  if (l.popup) out.push("Popup before checkout");
  return out;
}
