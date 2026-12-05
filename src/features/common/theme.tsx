import { ScriptOnce } from '@tanstack/react-router'
import { createContext, useContext, useEffect, useState } from 'react'

export type Theme = 'dark' | 'light' | 'system'

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

// Shared with blog.izzuzantyaf.com, which reads the same cookie on `izzuzantyaf.com`.
const THEME_COOKIE = 'theme'
const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365
const SHARED_DOMAIN = '.izzuzantyaf.com'

function getThemeScript(storageKey: string, defaultTheme: Theme) {
  const key = JSON.stringify(storageKey)
  const fallback = JSON.stringify(defaultTheme)
  return `(function(){try{var c=document.cookie.match(/(?:^|;\\s*)${THEME_COOKIE}=(light|dark|system)/);var t=c?c[1]:null;if(!t){var s=localStorage.getItem(${key});t=s==='light'||s==='dark'||s==='system'?s:${fallback}}var d=matchMedia('(prefers-color-scheme: dark)').matches;var r=t==='system'?(d?'dark':'light'):t;var e=document.documentElement;e.classList.add(r);e.style.colorScheme=r}catch(e){}})();`
}

function readThemeCookie(): Theme | null {
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${THEME_COOKIE}=(light|dark|system)`),
  )
  return match ? (match[1] as Theme) : null
}

function writeThemeCookie(theme: Theme) {
  // Only share the cookie across subdomains when we are actually on the apex domain.
  const host = location.hostname
  const shared =
    host === SHARED_DOMAIN.slice(1) || host.endsWith(SHARED_DOMAIN)
      ? `; domain=${SHARED_DOMAIN}`
      : ''
  const secure = location.protocol === 'https:' ? '; secure' : ''
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${THEME_COOKIE_MAX_AGE}; samesite=lax${shared}${secure}`
}

const ThemeProviderContext = createContext<ThemeProviderState>({
  theme: 'system',
  setTheme: () => {},
})

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  const resolved =
    theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : theme
  root.classList.add(resolved)
  root.style.colorScheme = resolved
}

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'theme',
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(defaultTheme)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(storageKey)
    const cookie = readThemeCookie()
    setThemeState(
      cookie ??
        (stored === 'light' || stored === 'dark' || stored === 'system'
          ? (stored as Theme)
          : defaultTheme),
    )
    setMounted(true)
  }, [defaultTheme, storageKey])

  useEffect(() => {
    if (!mounted) return
    applyTheme(theme)
  }, [theme, mounted])

  useEffect(() => {
    if (!mounted || theme !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    function onChange() {
      applyTheme('system')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [theme, mounted])

  function setTheme(next: Theme) {
    localStorage.setItem(storageKey, next)
    writeThemeCookie(next)
    setThemeState(next)
  }

  return (
    <ThemeProviderContext value={{ theme, setTheme }}>
      <ScriptOnce>{getThemeScript(storageKey, defaultTheme)}</ScriptOnce>
      {children}
    </ThemeProviderContext>
  )
}

export function useTheme() {
  const context = useContext(ThemeProviderContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
