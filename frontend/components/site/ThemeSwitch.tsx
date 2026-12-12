'use client';

import { useTheme } from '@/lib/theme-context';

interface ThemeSwitchProps {
  className?: string;
  label?: string;
}

export default function ThemeSwitch({ className = '', label }: ThemeSwitchProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <label className={`theme-switch ${className}`} aria-label={label}>
      <input
        type="checkbox"
        checked={theme === 'dark'}
        onChange={toggleTheme}
        aria-label={label}
      />
      <span className="theme-switch__track" />
    </label>
  );
}
