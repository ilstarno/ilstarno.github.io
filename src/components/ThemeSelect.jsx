import React, { useEffect, useState } from 'react';

export default function ThemeSelect() {
  const [theme, setTheme] = useState('system');

  useEffect(() => {
    const refresh = () => setTheme(document.documentElement.dataset.theme || 'system');
    refresh();
    window.addEventListener('site-theme-change', refresh);
    return () => window.removeEventListener('site-theme-change', refresh);
  }, []);

  function change(event) {
    const value = event.target.value;
    setTheme(value);
    if (value === 'system') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = value;
    }
    window.dispatchEvent(new Event('site-theme-change'));
    try {
      localStorage.setItem('site-theme', value);
    } catch {
      // Appearance still works when storage is disabled.
    }
  }

  return (
    <label>
      Theme{' '}
      <select value={theme} onChange={change}>
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
