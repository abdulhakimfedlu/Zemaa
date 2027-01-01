import { logOut } from '../api/studentApi'
import { PlainFrame } from '../components/layout/PlainFrame'
import { Button } from '../components/ui/Button'
import { showLogin } from '../data/link'

/** Never says why. That is between the school and Zema Learn. */
export function PausedPage({ onRetry }: { onRetry: () => void }) {
  return (
    <PlainFrame title="Account paused" text="Your school's account is paused. Please ask your school.">
      <div className="space-y-3">
        <Button look="main" onClick={onRetry} className="w-full">
          Try again
        </Button>
        {showLogin && (
          <Button onClick={() => logOut()} className="w-full">
            Log out
          </Button>
        )}
      </div>
    </PlainFrame>
  )
}
