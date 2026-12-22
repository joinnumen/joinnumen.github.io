(() => {
  const dialog = document.getElementById('contact');
  if (!dialog.showModal || !window.fetch || !window.AbortController) return;

  const form = dialog.querySelector('form');
  const fields = form.querySelector('fieldset');
  const label = form.querySelector('.send span');
  const error = form.querySelector('.send-error');
  const sent = dialog.querySelector('.sent');

  // Keep the email links usable if the dialog or script is unavailable.
  for (const link of document.querySelectorAll('[data-contact]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', event => {
      event.preventDefault();
      dialog.showModal();
    });
  }
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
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
    const timer = setTimeout(() => controller.abort(), 45000);
    const waiting = setTimeout(() => { label.textContent = 'Still sending…'; }, 8000);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(data)),
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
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
      }
    } catch {
      error.hidden = false;
      if (dialog.open) error.scrollIntoView({ block: 'nearest' });
    } finally {
      clearTimeout(timer);
      clearTimeout(waiting);
      fields.disabled = false;
      label.textContent = 'Send message';
    }
  });
})();
