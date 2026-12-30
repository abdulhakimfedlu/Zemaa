import { showToast } from '../../lib/toast'
import { Button } from './Button'

export function CopyButton({ code }: { code: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      showToast('Code copied')
    } catch {
      showToast(`Could not copy. The code is ${code}`)
    }
  }

  return (
    <Button aria-label={`Copy code ${code}`} onClick={copy} className="!px-4 text-sm">
      Copy
    </Button>
  )
}
