import { useCallback, useEffect, useState } from 'react'

// Kept in step with the inline script in index.html, which sets the class before first paint
const STORAGE_KEY = 'sh-theme'
const THEME_COLOR = { light: '#b3121d', dark: '#a9111b' }

export function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  }, [theme])

  const toggle = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Private browsing: the choice lasts for this visit only
    }
  }, [theme])

  return { theme, toggle }
}
