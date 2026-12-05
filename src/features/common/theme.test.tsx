import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider, useTheme } from './theme'

// ScriptOnce needs a router in context; the pre-paint script is not under test here.
vi.mock('@tanstack/react-router', () => ({ ScriptOnce: () => null }))

function ThemeButton() {
  const { setTheme } = useTheme()
  return (
    <button type="button" onClick={() => setTheme('dark')}>
      set dark
    </button>
  )
}

function resetTheme(className = '') {
  localStorage.clear()
  document.documentElement.className = className
  document.cookie = 'theme=; path=/; max-age=0'
  // jsdom has no matchMedia; the system theme needs it.
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
}

describe('ThemeProvider', () => {
  beforeEach(() => resetTheme())

  it('uses the shared cookie over localStorage', async () => {
    localStorage.setItem('theme', 'light')
    document.cookie = 'theme=dark; path=/'
    render(
      <ThemeProvider>
        <span>child</span>
      </ThemeProvider>,
    )

    await waitFor(() =>
      expect(document.documentElement.classList.contains('dark')).toBe(true),
    )
  })

  it('writes the shared cookie so other subdomains can read it', async () => {
    render(
      <ThemeProvider>
        <ThemeButton />
      </ThemeProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'set dark' }))

    await waitFor(() => expect(document.cookie).toContain('theme=dark'))
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
