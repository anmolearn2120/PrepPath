import React, { useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  return {
    dark,
    toggleTheme: () => {
      const theme = dark ? 'light' : 'dark'
      document.documentElement.dataset.theme = theme
      try {
        localStorage.setItem('prepPath.theme', theme)
      } catch {}
      setDark(!dark)
    },
  }
}
export function ThemeButton({ app }) {
  const title = app.dark ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <button
      type="button"
      className="iconbtn themeButton"
      onClick={app.toggleTheme}
      title={title}
      aria-label={title}
    >
      {app.dark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  )
}
