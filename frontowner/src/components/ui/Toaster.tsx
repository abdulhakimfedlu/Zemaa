import { hideToast, useToast } from '../../lib/toast'
import { Icon } from './Icon'

export function Toaster() {
  const message = useToast()

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center">
      {message && (
        <p className="pointer-events-auto flex items-center gap-3 rounded-full bg-accent py-1 pl-6 pr-1 font-medium text-on-accent">
          {message}
          <button
            type="button"
            aria-label="Close message"
            onClick={hideToast}
            className="grid h-10 w-10 place-items-center rounded-full -outline-offset-2 focus-visible:outline-on-accent"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </p>
      )}
    </div>
  )
}
