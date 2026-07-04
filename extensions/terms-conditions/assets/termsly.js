/*
 * Termsly 2.0 storefront engine.
 *
 * Renders the Terms & Conditions agreement and enforces acceptance across the
 * product page, cart page, cart drawer, and a pre-checkout popup. Configuration
 * comes from two sources:
 *   1. window.__TERMSLY__ — the shop-level settings (from the app dashboard).
 *   2. Inline `.termsly-block` elements — app blocks a merchant placed manually
 *      in the theme editor, which may override the shop settings per-instance.
 *
 * Design goals: never break the checkout button, never throw, stay fast, and
 * work on Online Store 2.0 themes (Dawn and most modern themes).
 */
(function () {
  "use strict";

  if (window.__termslyBooted) return;
  window.__termslyBooted = true;

  var SESSION_KEY = "termsly_accepted";

  /* ---------------------------------------------------------------- helpers */

  function safe(fn) {
    try {
      return fn();
    } catch (e) {
      if (window.console && console.warn) console.warn("[Termsly]", e);
      return undefined;
    }
  }

  function el(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function getLocale() {
    return safe(function () {
      var l =
        (window.Shopify && window.Shopify.locale) ||
        document.documentElement.getAttribute("lang") ||
        "en";
      return String(l).slice(0, 2).toLowerCase();
    }) || "en";
  }

  /** Merge the active translation over the base content. */
  function resolveContent(settings) {
    var content = Object.assign({}, settings.content || {});
    var translations = settings.translations || {};
    if (translations.autoDetect && translations.languages) {
      var t = translations.languages[getLocale()];
      if (t) {
        if (t.agreementText) content.agreementText = t.agreementText;
        if (t.linkText) content.linkText = t.linkText;
        if (t.errorMessage) content.errorMessage = t.errorMessage;
      }
    }
    return content;
  }

  function resolvePopup(settings) {
    var popup = Object.assign({}, settings.popup || {});
    var translations = settings.translations || {};
    if (translations.autoDetect && translations.languages) {
      var t = translations.languages[getLocale()];
      if (t) {
        if (t.popupTitle) popup.title = t.popupTitle;
        if (t.popupMessage) popup.message = t.popupMessage;
        if (t.acceptText) popup.acceptText = t.acceptText;
      }
    }
    return popup;
  }

  /* --------------------------------------------------------------- sessions */

  function alreadyAccepted() {
    return safe(function () {
      return window.sessionStorage.getItem(SESSION_KEY) === "1";
    });
  }

  function rememberAccepted() {
    safe(function () {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    });
  }

  /** Persist acceptance onto the cart so it flows through to the order. */
  function recordAcceptance(content, context, productIds) {
    safe(function () {
      var attrs = {
        _terms_accepted: "true",
        _terms_accepted_at: new Date().toISOString(),
        _terms_text: (content.agreementText || "") + " " + (content.linkText || ""),
        _terms_url: content.linkUrl || "",
        _terms_page: context || "",
        _terms_products: (productIds || []).join(",")
      };
      fetch("/cart/update.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attributes: attrs })
      }).catch(function () {});
    });
  }

  /* ------------------------------------------------------------------ rules */

  /** Best-effort client-side evaluation of advanced targeting rules. */
  function rulesPass(settings, ctx) {
    var rules = settings.rules || [];
    var result = true;
    rules.forEach(function (rule) {
      if (!rule || !rule.enabled) return;
      var values = String(rule.value || "")
        .split(",")
        .map(function (s) {
          return s.trim().toLowerCase();
        })
        .filter(Boolean);
      var loggedIn = !!(
        window.__st &&
        (window.__st.cid || window.__st.customerId)
      );

      switch (rule.type) {
        case "logged_in_only":
          if (!loggedIn) result = false;
          break;
        case "guests_only":
          if (loggedIn) result = false;
          break;
        case "cart_value_above":
          if (ctx.cartTotal != null) {
            var threshold = parseFloat(rule.value) * 100;
            if (!(ctx.cartTotal >= threshold)) result = false;
          }
          break;
        case "specific_products":
          if (ctx.productHandle && values.length) {
            if (values.indexOf(String(ctx.productHandle).toLowerCase()) === -1)
              result = false;
          }
          break;
        case "hide_products":
          if (ctx.productHandle && values.length) {
            if (values.indexOf(String(ctx.productHandle).toLowerCase()) !== -1)
              result = false;
          }
          break;
        case "specific_countries":
          if (ctx.country && values.length) {
            if (values.indexOf(String(ctx.country).toLowerCase()) === -1)
              result = false;
          }
          break;
        default:
          break;
      }
    });
    return result;
  }

  /* --------------------------------------------------------------- controls */

  function findProductControls() {
    var form = document.querySelector('form[action*="/cart/add"]');
    if (!form) return null;
    return {
      form: form,
      submit: form.querySelector(
        'button[type="submit"][name="add"], [name="add"], button[type="submit"]'
      ),
      dynamic: form.querySelector(
        '.shopify-payment-button, [data-shopify="payment-button"]'
      )
    };
  }

  function findCartControls(root) {
    root = root || document;
    return {
      form: root.querySelector('form[action*="/cart"]') || root,
      submit: root.querySelector(
        'button[name="checkout"], input[name="checkout"], [id^="checkout"], .cart__checkout'
      ),
      dynamic: root.querySelector(
        '.additional-checkout-buttons, [data-shopify="payment-button"]'
      )
    };
  }

  function setBlocked(node, blocked) {
    if (!node) return;
    if (node.tagName === "BUTTON" || node.tagName === "INPUT") {
      node.disabled = blocked;
    }
    node.setAttribute("aria-disabled", String(blocked));
    node.classList.toggle("termsly--blocked", blocked);
  }

  /* ---------------------------------------------------------------- styling */

  function applyDesign(node, design) {
    if (!design) return;
    var s = node.style;
    s.setProperty("--termsly-font-size", (design.fontSize || 14) + "px");
    s.setProperty("--termsly-font-weight", design.fontWeight || "400");
    s.setProperty("--termsly-text-color", design.textColor || "#1a1a1a");
    s.setProperty("--termsly-link-color", design.linkColor || "#2c6ecb");
    s.setProperty("--termsly-checkbox-color", design.checkboxColor || "#2c6ecb");
    s.setProperty("--termsly-bg", design.backgroundColor || "#ffffff");
    s.setProperty("--termsly-border-color", design.borderColor || "#e1e3e5");
    s.setProperty("--termsly-radius", (design.borderRadius || 0) + "px");
    s.setProperty("--termsly-padding", (design.padding || 0) + "px");
    s.setProperty("--termsly-margin", (design.margin || 0) + "px");
    s.setProperty("--termsly-align", design.alignment || "left");
    node.setAttribute("data-preset", (design.preset || "modern"));
    if (design.fullWidth === false) node.classList.add("termsly--compact");
  }

  /* ------------------------------------------------------------ build block */

  function buildAgreement(settings, content) {
    var wrapper = el("div", "termsly-block termsly-block--" + (settings.displayMode || "checkbox"));
    applyDesign(wrapper, settings.design);

    var checkbox = null;
    var labelText = el("span", "termsly-block__text");
    labelText.appendChild(document.createTextNode((content.agreementText || "") + " "));

    if (content.linkUrl && content.linkText) {
      var link = el("a", "termsly-block__link");
      link.href = content.linkUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = content.linkText;
      labelText.appendChild(link);
    } else if (content.linkText) {
      labelText.appendChild(document.createTextNode(content.linkText));
    }

    if (settings.displayMode === "inline") {
      wrapper.appendChild(labelText);
    } else {
      var label = el("label", "termsly-block__label");
      checkbox = el("input", "termsly-block__checkbox");
      checkbox.type = "checkbox";
      label.appendChild(checkbox);
      label.appendChild(labelText);
      wrapper.appendChild(label);
    }

    if (content.extraMessage) {
      var extra = el("div", "termsly-block__extra");
      extra.textContent = content.extraMessage;
      wrapper.appendChild(extra);
    }

    var error = el("p", "termsly-block__error");
    error.setAttribute("role", "alert");
    error.hidden = true;
    error.textContent = content.errorMessage || "Please agree to continue.";
    wrapper.appendChild(error);

    return { wrapper: wrapper, checkbox: checkbox, error: error };
  }

  /* -------------------------------------------------------------- placement */

  function insertAt(built, controls, placement) {
    if (!controls || !controls.submit) return false;
    var target = controls.submit;
    switch (placement) {
      case "below_checkout":
      case "below_add_to_cart":
        target.insertAdjacentElement("afterend", built.wrapper);
        break;
      case "above_checkout":
      case "above_add_to_cart":
      default:
        target.insertAdjacentElement("beforebegin", built.wrapper);
        break;
    }
    return true;
  }

  /* ------------------------------------------------------------ enforcement */

  function enforce(built, controls, settings, content, ctx) {
    if (!settings.required) return;
    var checkbox = built.checkbox;
    if (!checkbox) return;

    function sync() {
      var ok = checkbox.checked;
      setBlocked(controls.submit, !ok);
      if (controls.dynamic) {
        controls.dynamic.classList.toggle("termsly--overlay", !ok);
      }
      if (ok) {
        built.error.hidden = true;
        recordAcceptance(content, ctx.context, ctx.productIds);
        rememberAccepted();
      }
    }

    checkbox.addEventListener("change", sync);
    sync();

    if (controls.form && controls.form.addEventListener) {
      controls.form.addEventListener("submit", function (event) {
        if (!checkbox.checked) {
          event.preventDefault();
          built.error.hidden = false;
          checkbox.focus();
        }
      });
    }
  }

  /* ----------------------------------------------------------------- popup */

  function buildPopup(settings, content, popup, onAccept) {
    var overlay = el("div", "termsly-popup-overlay");
    var card = el("div", "termsly-popup");
    applyDesign(card, settings.design);

    var title = el("h2", "termsly-popup__title");
    title.textContent = popup.title || "Before you continue";

    var message = el("p", "termsly-popup__message");
    message.textContent = popup.message || "";

    var built = buildAgreement(
      Object.assign({}, settings, { displayMode: "checkbox" }),
      content,
      {}
    );

    var actions = el("div", "termsly-popup__actions");
    var accept = el("button", "termsly-popup__accept");
    accept.type = "button";
    accept.textContent = popup.acceptText || "I Agree";
    var decline = el("button", "termsly-popup__decline");
    decline.type = "button";
    decline.textContent = popup.declineText || "Cancel";

    if (settings.required) accept.disabled = true;
    if (built.checkbox) {
      built.checkbox.addEventListener("change", function () {
        accept.disabled = settings.required && !built.checkbox.checked;
      });
    }

    accept.addEventListener("click", function () {
      if (settings.required && built.checkbox && !built.checkbox.checked) {
        built.error.hidden = false;
        return;
      }
      close();
      onAccept();
    });
    decline.addEventListener("click", close);

    if (popup.showClose) {
      var closeBtn = el("button", "termsly-popup__close");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", "Close");
      closeBtn.innerHTML = "&times;";
      closeBtn.addEventListener("click", close);
      card.appendChild(closeBtn);
    }

    actions.appendChild(accept);
    actions.appendChild(decline);
    card.appendChild(title);
    card.appendChild(message);
    card.appendChild(built.wrapper);
    card.appendChild(actions);
    overlay.appendChild(card);

    if (popup.requireScroll && built.checkbox) {
      built.checkbox.disabled = true;
      message.classList.add("termsly-popup__message--scroll");
      message.addEventListener("scroll", function () {
        if (message.scrollTop + message.clientHeight >= message.scrollHeight - 4) {
          built.checkbox.disabled = false;
        }
      });
    }

    function close() {
      overlay.remove();
    }

    document.body.appendChild(overlay);
    return { overlay: overlay, built: built };
  }

  function wirePopup(settings, content, popup, controls, ctx) {
    if (!controls || !controls.submit) return;
    controls.submit.addEventListener(
      "click",
      function (event) {
        if (popup.showOncePerSession && alreadyAccepted()) return;
        event.preventDefault();
        event.stopPropagation();
        buildPopup(settings, content, popup, function () {
          rememberAccepted();
          recordAcceptance(content, ctx.context, ctx.productIds);
          // Continue the original action.
          if (controls.form && controls.form.requestSubmit) {
            controls.form.requestSubmit(controls.submit);
          } else if (controls.submit.href) {
            window.location.href = controls.submit.href;
          } else if (controls.form) {
            controls.form.submit();
          }
        });
      },
      true
    );
  }

  /* ------------------------------------------------------------------ boot */

  function context() {
    var name = safe(function () {
      return (
        (window.Shopify && window.Shopify.template) ||
        (document.body && document.body.getAttribute("data-template")) ||
        ""
      );
    }) || "";
    var bodyClass = document.body ? document.body.className : "";
    var isProduct =
      name.indexOf("product") !== -1 ||
      bodyClass.indexOf("template-product") !== -1 ||
      !!document.querySelector('form[action*="/cart/add"]');
    var isCart =
      name.indexOf("cart") !== -1 ||
      bodyClass.indexOf("template-cart") !== -1;
    return {
      context: isProduct ? "product" : isCart ? "cart" : "other",
      isProduct: isProduct,
      isCart: isCart,
      productHandle: safe(function () {
        return window.__st && window.__st.p ? String(window.__st.p) : null;
      }),
      country: safe(function () {
        return window.Shopify && window.Shopify.country;
      }),
      cartTotal: null,
      productIds: safe(function () {
        var input = document.querySelector('form[action*="/cart/add"] [name="id"]');
        return input && input.value ? [input.value] : [];
      }) || []
    };
  }

  function renderInto(controls, settings, placement) {
    if (!controls || !controls.submit) return;
    var content = resolveContent(settings);
    var ctx = context();
    var built = buildAgreement(settings, content, {});
    if (!insertAt(built, controls, placement)) return;
    enforce(built, controls, settings, content, ctx);
  }

  function boot() {
    var settings = window.__TERMSLY__;
    if (!settings || settings.enabled === false) {
      // Still render any manually-placed app blocks that opt in below.
    }
    settings = settings || {};

    var ctx = context();
    if (settings.enabled && !rulesPass(settings, ctx)) return;

    var loc = settings.displayLocations || {};
    var manual = settings.placement === "manual";

    // Popup before checkout.
    if (settings.enabled && (loc.popup || settings.displayMode === "popup")) {
      var popup = resolvePopup(settings);
      var content = resolveContent(settings);
      var cartControls = findCartControls();
      wirePopup(settings, content, popup, cartControls, ctx);
      var productControls = ctx.isProduct ? findProductControls() : null;
      if (productControls) {
        wirePopup(settings, content, popup, productControls, ctx);
      }
    }

    // Auto-injected inline agreement (unless the merchant placed it manually).
    if (settings.enabled && !manual && settings.displayMode !== "popup") {
      if (ctx.isProduct && (loc.productPage || loc.allPages)) {
        renderInto(findProductControls(), settings, settings.placement);
      }
      if (ctx.isCart && (loc.cartPage || loc.checkoutButton || loc.allPages)) {
        renderInto(findCartControls(), settings, settings.placement);
      }
    }

    // Manually-placed app blocks (inline containers with their own config).
    renderManualBlocks(settings);
  }

  function renderManualBlocks(shopSettings) {
    var nodes = document.querySelectorAll(".termsly-mount[data-config]");
    Array.prototype.forEach.call(nodes, function (mount) {
      if (mount.__termslyDone) return;
      mount.__termslyDone = true;
      var local = safe(function () {
        return JSON.parse(mount.getAttribute("data-config"));
      }) || {};
      if (local.enabled === false) return;
      // Local block settings override the shop defaults for this instance.
      var settings = deepMerge(shopSettings || {}, local);
      var content = resolveContent(settings);
      var ctx = context();
      var built = buildAgreement(settings, content, {});
      mount.appendChild(built.wrapper);

      // Try to bind to the nearest purchase control for enforcement.
      var controls = ctx.isCart
        ? findCartControls()
        : findProductControls();
      if (controls && controls.submit && settings.required && built.checkbox) {
        enforceExisting(built, controls, settings, content, ctx);
      }
    });
  }

  function enforceExisting(built, controls, settings, content, ctx) {
    var checkbox = built.checkbox;
    function sync() {
      var ok = checkbox.checked;
      setBlocked(controls.submit, !ok);
      if (controls.dynamic)
        controls.dynamic.classList.toggle("termsly--overlay", !ok);
      if (ok) {
        built.error.hidden = true;
        recordAcceptance(content, ctx.context, ctx.productIds);
        rememberAccepted();
      }
    }
    checkbox.addEventListener("change", sync);
    sync();
    if (controls.form && controls.form.addEventListener) {
      controls.form.addEventListener("submit", function (e) {
        if (!checkbox.checked) {
          e.preventDefault();
          built.error.hidden = false;
          checkbox.focus();
        }
      });
    }
  }

  function deepMerge(base, over) {
    var out = Object.assign({}, base);
    Object.keys(over || {}).forEach(function (k) {
      var v = over[k];
      if (v && typeof v === "object" && !Array.isArray(v)) {
        out[k] = deepMerge(base[k] || {}, v);
      } else if (v !== undefined && v !== null && v !== "") {
        out[k] = v;
      }
    });
    return out;
  }

  function start() {
    safe(boot);
  }

  document.addEventListener("DOMContentLoaded", start);
  document.addEventListener("shopify:section:load", start);
  // Re-run when the cart drawer re-renders (common in OS2.0 themes).
  document.addEventListener("cart:refresh", start);
  document.addEventListener("cart:updated", start);
  if (document.readyState !== "loading") start();
})();
