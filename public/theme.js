(() => {
  const storageKey = 'kshatra-appearance';
  const colors = { light: '#faf8f3', dark: '#050505', defence: '#0d1712' };
  const root = document.documentElement;

  function setTheme(theme) {
    const current = Object.hasOwn(colors, theme) ? theme : 'dark';
    root.dataset.theme = current;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors[current]);
    document.querySelectorAll('[data-theme-control]').forEach(control => { control.value = current; });
    document.dispatchEvent(new CustomEvent('site-themechange'));
  }

  function loadTheme() {
    try { return localStorage.getItem(storageKey); } catch { return 'dark'; }
  }

  setTheme(loadTheme());
  document.addEventListener('DOMContentLoaded', () => {
    for (const control of document.querySelectorAll('[data-theme-control]')) {
      control.value = root.dataset.theme;
      control.disabled = false;
      control.addEventListener('change', () => {
        setTheme(control.value);
        try { localStorage.setItem(storageKey, control.value); } catch { /* Theme still applies to this page. */ }
      });
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) setTheme(loadTheme());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) setTheme(loadTheme());
  });
})();
