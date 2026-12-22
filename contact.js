(() => {
  const dialog = document.getElementById('contact');
  if (!dialog.showModal || !window.fetch || !window.AbortController) return;

  const form = dialog.querySelector('form');
  const fields = form.querySelector('fieldset');
  const label = form.querySelector('.send span');
  const error = form.querySelector('.send-error');
  const sent = dialog.querySelector('.sent');
  const waiting = form.querySelector('.waiting');
  const status = document.querySelector('.contact-status');
  let statusTimer;

  function announce(text, duration) {
    clearTimeout(statusTimer);
    status.textContent = text;
    if (duration) statusTimer = setTimeout(() => { status.textContent = ''; }, duration);
  }

  // Keep the email links usable if the dialog or script is unavailable.
  for (const link of document.querySelectorAll('[data-contact]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', event => {
      event.preventDefault();
      announce('');
      dialog.showModal();
    });
  }
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (fields.disabled) announce('Sending your message…');
    form.hidden = false;
    sent.hidden = true;
  });

  form.addEventListener('input', event => event.target.setCustomValidity(''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (fields.disabled || form.hidden || form.elements._honey.value) return;

    const data = new FormData(form);
    for (const field of fields.querySelectorAll('[required]')) {
      const value = field.value.trim();
      if (!value) {
        field.setCustomValidity('Please fill out this field.');
        field.reportValidity();
        return;
      }
      data.set(field.name, value);
    }

    error.hidden = true;
    fields.disabled = true;
    label.textContent = 'Sending…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 135000);
    const progress = setTimeout(() => { waiting.hidden = false; }, 5000);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(data)),
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        keepalive: true,
        signal: controller.signal
      });
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (![true, 'true'].includes(result.success)) throw new Error();

      form.reset();
      if (dialog.open) {
        form.hidden = true;
        sent.hidden = false;
        sent.focus();
      } else {
        announce('Your message has been sent.', 8000);
      }
    } catch {
      error.hidden = false;
      if (dialog.open) error.scrollIntoView({ block: 'nearest' });
      else announce('Delivery unconfirmed. Open Contact to see your draft.', 12000);
    } finally {
      clearTimeout(timer);
      clearTimeout(progress);
      waiting.hidden = true;
      fields.disabled = false;
      label.textContent = 'Send message';
    }
  });
})();
