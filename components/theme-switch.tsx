'use client';

import { useEffect, useState } from 'react';
import { darkModeQuery, themeStorageKey } from '@/lib/theme';
import { Icon } from './ui';

function isDark() {
  const choice = document.documentElement.dataset.theme;
  return choice ? choice === 'dark' : window.matchMedia(darkModeQuery).matches;
}

export function ThemeSwitch() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(darkModeQuery);
    const sync = () => setDark(isDark());
    const onStorage = (event: StorageEvent) => {
      if (event.key !== themeStorageKey && event.key !== null) return;
      if (event.newValue === 'light' || event.newValue === 'dark') {
        document.documentElement.dataset.theme = event.newValue;
      } else {
        delete document.documentElement.dataset.theme;
      }
      sync();
    };
    sync();
    media.addEventListener('change', sync);
    window.addEventListener('storage', onStorage);
    return () => {
      media.removeEventListener('change', sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  function toggle() {
    const choice = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = choice;
    setDark(choice === 'dark');
    try { localStorage.setItem(themeStorageKey, choice); } catch { /* Session-only choice when storage is unavailable. */ }
  }

  return <button className="theme-switch" type="button" role="switch" aria-checked={dark}
    aria-label="Бараан горим" title={dark ? 'Цайвар горимд шилжих' : 'Бараан горимд шилжих'} onClick={toggle}>
    <span className="theme-sun"><Icon name="sun" size={17}/></span>
    <span className="theme-moon"><Icon name="moon" size={17}/></span>
  </button>;
}
