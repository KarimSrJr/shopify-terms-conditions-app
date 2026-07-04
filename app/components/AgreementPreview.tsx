import type { TermsSettings } from "../models/settings";

/**
 * Storefront-accurate live preview of the agreement. Rendered with plain inline
 * styles (not Polaris) so it mirrors what the theme extension outputs. Used on
 * the dashboard, design, and content pages.
 */
export function AgreementPreview({
  settings,
  mode,
}: {
  settings: TermsSettings;
  mode?: "block" | "popup";
}) {
  const d = settings.design;
  const c = settings.content;
  const effectiveMode = mode ?? (settings.displayMode === "popup" ? "popup" : "block");

  const box: React.CSSProperties = {
    boxSizing: "border-box",
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontSize: `${d.fontSize}px`,
    fontWeight: d.fontWeight as React.CSSProperties["fontWeight"],
    color: d.textColor,
    background: d.backgroundColor,
    border:
      d.preset === "minimal" ? "none" : `1px solid ${d.borderColor}`,
    borderRadius: `${d.borderRadius}px`,
    padding: `${d.padding}px`,
    margin: `${d.margin}px 0`,
    textAlign: d.alignment,
    width: d.fullWidth ? "100%" : "fit-content",
    maxWidth: "100%",
  };

  const link: React.CSSProperties = {
    color: d.linkColor,
    textDecoration: "underline",
    cursor: "pointer",
  };

  const AgreementText = (
    <span>
      {c.agreementText}{" "}
      <span style={link}>{c.linkText}</span>
      {c.privacyUrl && c.privacyText ? (
        <>
          {" · "}
          <span style={link}>{c.privacyText}</span>
        </>
      ) : null}
    </span>
  );

  if (effectiveMode === "popup") {
    return (
      <div
        style={{
          background: "rgba(0,0,0,0.45)",
          borderRadius: 12,
          padding: 24,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div style={{ ...box, width: 340, textAlign: "left", margin: 0 }}>
          <div
            style={{
              fontSize: `${d.fontSize + 4}px`,
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            {settings.popup.title}
          </div>
          <p style={{ margin: "0 0 12px", opacity: 0.85 }}>
            {settings.popup.message}
          </p>
          <label
            style={{ display: "flex", gap: 8, alignItems: "flex-start" }}
          >
            <input type="checkbox" style={{ accentColor: d.checkboxColor }} />
            {AgreementText}
          </label>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button
              type="button"
              style={{
                background: d.checkboxColor,
                color: "#fff",
                border: "none",
                borderRadius: 6,
                padding: "8px 14px",
                cursor: "pointer",
              }}
            >
              {settings.popup.acceptText}
            </button>
            <button
              type="button"
              style={{
                background: "transparent",
                color: d.textColor,
                border: `1px solid ${d.borderColor}`,
                borderRadius: 6,
                padding: "8px 14px",
                cursor: "pointer",
              }}
            >
              {settings.popup.declineText}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={box}>
      {settings.displayMode === "inline" ? (
        <div>{AgreementText}</div>
      ) : (
        <label
          style={{
            display: "flex",
            gap: 8,
            alignItems: "flex-start",
            justifyContent:
              d.alignment === "center"
                ? "center"
                : d.alignment === "right"
                  ? "flex-end"
                  : "flex-start",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            style={{ accentColor: d.checkboxColor, marginTop: 3 }}
          />
          {AgreementText}
        </label>
      )}
      {c.extraMessage ? (
        <div style={{ marginTop: 6, opacity: 0.7, fontSize: "0.9em" }}>
          {c.extraMessage}
        </div>
      ) : null}
    </div>
  );
}
