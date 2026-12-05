import React, { useEffect, useState } from 'react';

export default function ThemeSelect() {
  const [theme, setTheme] = useState('system');

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || 'system');
  }, []);

  function change(event) {
    const value = event.target.value;
    setTheme(value);
    if (value === 'system') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = value;
    }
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
