(() => {
  const download = document.querySelector('[data-auto-download]');
  if (download) {
    const clean = new URL(location.href);
    clean.searchParams.delete('success');
    history.replaceState(null, '', clean.pathname + clean.search);
    download.click();
  }
  const form = document.querySelector('.registration-form');
  if (form) form.addEventListener('submit', () => {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Registering…';
  });
  // A restored page must remain usable after Back/Forward cache navigation.
  window.addEventListener('pageshow', () => {
    if (form) {
      const button = form.querySelector('button[type="submit"]');
      button.disabled = false;
      button.textContent = form.elements.next.value ? 'Register and download' : 'Register for free';
    }
  });
})();
