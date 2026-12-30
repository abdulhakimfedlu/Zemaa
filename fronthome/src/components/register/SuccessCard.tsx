import { useEffect, useRef, useState, type Ref } from 'react'
import { links } from '../../data/register'
import { cardFileName, cardHint, copyText, download, drawCard } from '../../lib/card'
import { box, mainButton, plainButton } from '../form/styles'
import { Logo } from '../ui/Logo'

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

type SuccessCardProps = { schoolName: string; code: string; sentAt: string; headingRef: Ref<HTMLHeadingElement> }

export function SuccessCard({ schoolName, code, sentAt, headingRef }: SuccessCardProps) {
  const sentOn = day.format(new Date(sentAt))
  const [message, setMessage] = useState('')
  /** Where the person was going when we reminded them. */
  const [leaving, setLeaving] = useState('')
  const kept = useRef(false)
  const reminded = useRef(false)
  const dialog = useRef<HTMLDialogElement>(null)

  // One reminder, if they try to leave without downloading or copying.
  useEffect(() => {
    const needed = () => !kept.current && !reminded.current
    function onClick(event: MouseEvent) {
      const link = (event.target as HTMLElement).closest('a[href]:not([download]):not([target])')
      if (!link || !needed()) return
      event.preventDefault()
      reminded.current = true
      setLeaving(link.getAttribute('href')!)
    }
    function onClose(event: BeforeUnloadEvent) {
      if (!needed()) return
      reminded.current = true
      event.preventDefault()
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener('beforeunload', onClose)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('beforeunload', onClose)
    }
  }, [])

  useEffect(() => {
    if (leaving) dialog.current?.showModal()
  }, [leaving])

  async function save() {
    try {
      download(await drawCard({ schoolName, code, sentOn }), cardFileName(schoolName))
      kept.current = true
      setMessage('Card downloaded.')
    } catch {
      setMessage('The card could not be made. Copy the code instead.')
    }
  }

  async function copy() {
    try {
      await copyText(code)
      kept.current = true
      setMessage('Code copied.')
    } catch {
      setMessage('Could not copy. Write the code down.')
    }
  }

  return (
    <div className="text-center">
      <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-medium tracking-[-0.03em] outline-none sm:text-4xl">
        We received your request
      </h1>

      <div className={`${box} mx-auto mt-8 max-w-[560px] text-left`}>
        <Logo />
        <p className="mt-6 break-words text-xl font-medium">{schoolName}</p>
        <p className="mt-6 whitespace-nowrap text-center text-[clamp(1.6rem,8vw,3rem)] font-semibold tracking-wider">{code}</p>
        <p className="mt-2 text-center">{cardHint}</p>
        <p className="mt-6 text-sm text-main/70">Sent on {sentOn}</p>
      </div>

      <div className="mx-auto mt-6 flex max-w-[560px] flex-col justify-center gap-3 sm:flex-row">
        <button type="button" onClick={save} className={mainButton}>
          Download card
        </button>
        <button type="button" onClick={copy} className={plainButton}>
          Copy code
        </button>
        <a href={links.status} className={plainButton}>
          Check your status
        </a>
      </div>
      <p role="status" className="mt-3 min-h-6">
        {message}
      </p>
      <p className="mt-2 font-medium">Keep this code safe. You need it to check your request.</p>

      {leaving && (
        <dialog ref={dialog} aria-labelledby="keep-title" onClose={() => setLeaving('')} className="m-auto w-[min(440px,calc(100vw-2rem))] rounded-3xl border border-main/20 bg-raised p-6 text-main backdrop:bg-black/70">
          <h2 id="keep-title" className="text-2xl font-medium">
            Keep your code first
          </h2>
          <p className="mt-3 leading-6">You have not downloaded or copied it. You need {code} to check your request.</p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              className={mainButton}
              onClick={() => {
                dialog.current?.close()
                void save()
              }}
            >
              Download card
            </button>
            <a href={leaving} className={plainButton} onClick={() => dialog.current?.close()}>
              Leave anyway
            </a>
          </div>
        </dialog>
      )}
    </div>
  )
}
