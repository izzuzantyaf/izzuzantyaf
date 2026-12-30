import { Button } from '@base-ui-components/react/button'
import { Dialog } from '@base-ui-components/react/dialog'
import { Input } from '@base-ui-components/react/input'
import { Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export function ShareButton() {
  const triggerRef = useRef<HTMLElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const sharing = useRef(false)
  const [copied, setCopied] = useState(false)
  const [manualUrl, setManualUrl] = useState('')

  useEffect(() => {
    if (!copied) return

    const timeout = window.setTimeout(() => setCopied(false), 3000)
    return () => window.clearTimeout(timeout)
  }, [copied])

  async function sharePage() {
    if (sharing.current) return
    sharing.current = true
    setCopied(false)

    const url = new URL(window.location.pathname, window.location.origin).href

    try {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: document.title, url })
          return
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') {
            return
          }
        }
      }

      try {
        await navigator.clipboard.writeText(url)
        setCopied(true)
      } catch {
        // Clipboard writes can be blocked by the browser or permission settings.
        setManualUrl(url)
      }
    } finally {
      sharing.current = false
    }
  }

  return (
    <div className="relative shrink-0">
      <Button
        ref={triggerRef}
        onClick={sharePage}
        className="grid size-10 cursor-pointer place-items-center rounded-lg bg-muted/80 hover:bg-muted sm:size-12"
        aria-label="Share"
        title="Share"
      >
        <Share2 size={18} />
      </Button>
      <output className="absolute top-full right-0 mt-3">
        {copied ? (
          <span className="block whitespace-nowrap rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-sm">
            Link copied
          </span>
        ) : null}
      </output>

      <Dialog.Root
        open={manualUrl !== ''}
        onOpenChange={(open) => {
          if (!open) setManualUrl('')
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
          <Dialog.Popup
            initialFocus={inputRef}
            finalFocus={triggerRef}
            className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl bg-popover p-6 text-popover-foreground shadow-xl"
          >
            <Dialog.Title className="text-xl font-semibold">
              Share this page
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-muted-foreground">
              Copy the address below to share this page.
            </Dialog.Description>
            <Input
              ref={inputRef}
              value={manualUrl}
              readOnly
              onFocus={(event) => event.currentTarget.select()}
              aria-label="Page link"
              className="mt-4 w-full rounded-lg border bg-background px-3 py-2 text-sm"
            />
            <Dialog.Close className="mt-4 rounded-lg bg-muted px-4 py-2 text-sm font-medium hover:bg-accent">
              Close
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
