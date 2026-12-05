export const themeStorageKey = 'tushee-theme';
export const darkModeQuery = '(prefers-color-scheme: dark)';

// Apply a saved choice before the first paint of a static page.
export const themeBootstrap = `try {
  const saved = localStorage.getItem('${themeStorageKey}');
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
} catch {}`;
