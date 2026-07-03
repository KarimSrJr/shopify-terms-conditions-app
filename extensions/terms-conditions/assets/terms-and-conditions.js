(function () {
  if (window.__termsAndConditionsInit) return;
  window.__termsAndConditionsInit = true;

  function findAddToCartControls() {
    var form = document.querySelector('form[action*="/cart/add"]');
    if (!form) return null;
    return {
      submit: form.querySelector('button[type="submit"][name="add"], button[type="submit"]'),
      dynamicCheckout: form.querySelector('.shopify-payment-button, .additional-checkout-buttons, [data-shopify="payment-button"]')
    };
  }

  function findCartControls() {
    return {
      submit: document.querySelector('button[name="checkout"], input[name="checkout"], #checkout'),
      dynamicCheckout: document.querySelector('.additional-checkout-buttons, .cart__dynamic-checkout-buttons, [data-shopify="payment-button"]')
    };
  }

  function setBlocked(el, blocked) {
    if (!el) return;
    if (el.tagName === 'BUTTON' || el.tagName === 'INPUT') {
      el.disabled = blocked;
      el.setAttribute('aria-disabled', String(blocked));
    }
  }

  function initBlock(block) {
    if (block.__termsAndConditionsBound) return;
    block.__termsAndConditionsBound = true;

    var checkbox = block.querySelector('[data-terms-checkbox]');
    var errorEl = block.querySelector('[data-terms-error]');
    if (!checkbox || block.dataset.required !== 'true') return;

    var controls = block.dataset.context === 'cart' ? findCartControls() : findAddToCartControls();
    if (!controls) return;

    function sync() {
      var checked = checkbox.checked;
      setBlocked(controls.submit, !checked);
      if (controls.dynamicCheckout) {
        controls.dynamicCheckout.classList.toggle('terms-and-conditions-block--overlay', !checked);
      }
      if (checked && errorEl) errorEl.hidden = true;
    }

    checkbox.addEventListener('change', sync);
    sync();

    var form = controls.submit ? controls.submit.closest('form') : null;
    if (form) {
      form.addEventListener('submit', function (event) {
        if (!checkbox.checked) {
          event.preventDefault();
          if (errorEl) errorEl.hidden = false;
          checkbox.focus();
        }
      });
    }
  }

  function init() {
    document.querySelectorAll('[data-terms-block]').forEach(initBlock);
  }

  document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('shopify:section:load', init);
  if (document.readyState !== 'loading') init();
})();
