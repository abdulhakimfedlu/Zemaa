import { getConnected } from '../../api/ownerApi'
import { offline } from '../../api/server'
import { useData } from '../../lib/useData'
import { Button } from './Button'
import { Notice } from './Notice'

/** Shown while the server with the home page's requests cannot be reached. */
export function ServerNotice() {
  const { data, retry } = useData(getConnected)
  if (data !== false) return null

  return (
    <div className="mb-5">
      <Notice tone="stopped" role="alert">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {offline}
          <Button onClick={retry}>Try again</Button>
        </div>
      </Notice>
    </div>
  )
}
