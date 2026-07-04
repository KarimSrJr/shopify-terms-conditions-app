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

  function buildBlock(config) {
    var wrapper = document.createElement('div');
    wrapper.className = 'terms-and-conditions-block';

    var label = document.createElement('label');
    label.className = 'terms-and-conditions-block__label';

    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'terms-and-conditions-block__checkbox';
    if (config.required) checkbox.required = true;

    var span = document.createElement('span');
    span.appendChild(document.createTextNode(config.agreementText + ' '));
    if (config.linkUrl) {
      var link = document.createElement('a');
      link.href = config.linkUrl;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = config.linkText;
      span.appendChild(link);
    } else {
      span.appendChild(document.createTextNode(config.linkText));
    }

    label.appendChild(checkbox);
    label.appendChild(span);

    var error = document.createElement('p');
    error.className = 'terms-and-conditions-block__error';
    error.hidden = true;
    error.textContent = config.errorMessage;

    wrapper.appendChild(label);
    wrapper.appendChild(error);

    return { wrapper: wrapper, checkbox: checkbox, error: error };
  }

  function init() {
    var configEl = document.getElementById('terms-and-conditions-config');
    if (!configEl || configEl.__termsAndConditionsBound) return;
    configEl.__termsAndConditionsBound = true;

    var config = {
      context: configEl.dataset.context,
      required: configEl.dataset.required === 'true',
      agreementText: configEl.dataset.agreementText,
      linkText: configEl.dataset.linkText,
      linkUrl: configEl.dataset.linkUrl,
      errorMessage: configEl.dataset.errorMessage
    };

    var controls = config.context === 'cart' ? findCartControls() : findAddToCartControls();
    if (!controls || !controls.submit) return;

    var built = buildBlock(config);
    controls.submit.insertAdjacentElement('beforebegin', built.wrapper);

    if (!config.required) return;

    function sync() {
      var checked = built.checkbox.checked;
      setBlocked(controls.submit, !checked);
      if (controls.dynamicCheckout) {
        controls.dynamicCheckout.classList.toggle('terms-and-conditions-block--overlay', !checked);
      }
      if (checked) built.error.hidden = true;
    }

    built.checkbox.addEventListener('change', sync);
    sync();

    var form = controls.submit.closest('form');
    if (form) {
      form.addEventListener('submit', function (event) {
        if (!built.checkbox.checked) {
          event.preventDefault();
          built.error.hidden = false;
          built.checkbox.focus();
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('shopify:section:load', init);
  if (document.readyState !== 'loading') init();
})();
