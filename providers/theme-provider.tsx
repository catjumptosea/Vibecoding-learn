'use client'

import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

type Theme = 'light' | 'dark'
type ThemePreference = Theme | 'system'

interface ThemeContextValue {
  resolvedTheme: Theme | undefined
  setTheme: (theme: ThemePreference) => void
  theme: ThemePreference
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

function getSystemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(theme: Theme) {
  const root = document.documentElement

  root.classList.remove('light', 'dark')
  root.classList.add(theme)
  root.style.colorScheme = theme
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>('system')
  const [systemTheme, setSystemTheme] = useState<Theme>('dark')

  const resolvedTheme = theme === 'light' || theme === 'dark' ? theme : undefined

  const setTheme = useCallback((nextTheme: ThemePreference) => {
    setThemeState(nextTheme)

    try {
      localStorage.setItem('theme', nextTheme)
    } catch {}
  }, [])

  useEffect(() => {
    let storedTheme: string | null = null

    try {
      storedTheme = localStorage.getItem('theme')
    } catch {}

    const preference: ThemePreference =
      storedTheme === 'light' || storedTheme === 'dark' || storedTheme === 'system'
        ? storedTheme
        : 'system'
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const updateSystemTheme = () => {
      const nextSystemTheme: Theme = mediaQuery.matches ? 'dark' : 'light'

      setSystemTheme(nextSystemTheme)
      if (preference === 'system') applyTheme(nextSystemTheme)
    }

    setThemeState(preference)
    updateSystemTheme()
    mediaQuery.addEventListener('change', updateSystemTheme)

    return () => mediaQuery.removeEventListener('change', updateSystemTheme)
  }, [])

  useEffect(() => {
    if (theme === 'light' || theme === 'dark') {
      applyTheme(theme)
    } else {
      const nextSystemTheme = getSystemTheme()

      setSystemTheme(nextSystemTheme)
      applyTheme(nextSystemTheme)
    }
  }, [theme])

  const value = useMemo(
    () => ({
      resolvedTheme: resolvedTheme ?? (theme === 'system' ? systemTheme : undefined),
      setTheme,
      theme,
    }),
    [resolvedTheme, setTheme, systemTheme, theme]
  )

  return <ThemeContext value={value}>{children}</ThemeContext>
}

export function useTheme() {
  const context = use(ThemeContext)

  if (!context) throw new Error('useTheme must be used within a ThemeProvider')

  return context
}
