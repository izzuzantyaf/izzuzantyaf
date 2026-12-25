import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Reveal } from './components/reveal'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Reveal', () => {
  it('keeps content visible when IntersectionObserver is missing', () => {
    render(
      <Reveal>
        <p>hello</p>
      </Reveal>,
    )

    expect(
      screen.getByText('hello').parentElement?.dataset.reveal,
    ).toBeUndefined()
  })

  it('reveals on intersect', () => {
    const callbacks: IntersectionObserverCallback[] = []
    const observe = vi.fn()
    class FakeIntersectionObserver {
      constructor(callback: IntersectionObserverCallback) {
        callbacks.push(callback)
      }
      observe = observe
      disconnect = vi.fn()
      unobserve = vi.fn()
      takeRecords = () => []
      root = null
      rootMargin = ''
      thresholds = []
    }
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)

    render(
      <Reveal>
        <p>hello</p>
      </Reveal>,
    )

    const wrapper = screen.getByText('hello').parentElement
    expect(wrapper?.dataset.reveal).toBe('hidden')

    const callback = callbacks[0]
    callback?.(
      [{ isIntersecting: true, target: wrapper } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    )

    expect(wrapper?.dataset.reveal).toBe('shown')
  })
})
