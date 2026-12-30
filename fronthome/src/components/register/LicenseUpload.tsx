import { useEffect, useState } from 'react'
import { fileProblem } from '../../lib/checks'
import { plainButton, textLink } from '../form/styles'

type LicenseUploadProps = { file: File | null; label?: string; error?: string; onChange: (file: File | null) => void }

export function LicenseUpload({ file, label = 'License file', error, onChange }: LicenseUploadProps) {
  const [problem, setProblem] = useState('')
  const [url, setUrl] = useState('')
  const message = problem || error

  useEffect(() => {
    if (!file) return
    const address = URL.createObjectURL(file)
    const timer = setTimeout(() => setUrl(address), 0)
    return () => {
      clearTimeout(timer)
      URL.revokeObjectURL(address)
    }
  }, [file])

  async function choose(next: File) {
    const wrong = await fileProblem(next)
    setProblem(wrong ?? '')
    onChange(wrong ? null : next)
  }

  return (
    <div className="sm:col-span-2">
      <label htmlFor="license" className="mb-2 block font-medium">
        {label}
      </label>
      {file ? (
        <div className="rounded-xl border border-main/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 break-all">
              {file.name} <span className="text-main/60">({Math.max(1, Math.round(file.size / 1024))} KB)</span>
            </p>
            <button type="button" onClick={() => onChange(null)} className={`${plainButton} !min-h-11 !px-5`}>
              Remove
            </button>
          </div>
          {url && file.type.startsWith('image/') && <img src={url} alt="Preview of your file" className="mt-3 max-h-56 rounded-lg" />}
          {url && file.type === 'application/pdf' && (
            <object data={url} type="application/pdf" aria-label="Preview of your license" className="mt-3 hidden h-56 w-full rounded-lg sm:block">
              The preview cannot be shown here.
            </object>
          )}
          {url && (
            <a href={url} target="_blank" rel="noreferrer" className={`${textLink} mt-3 inline-block`}>
              Open the file
            </a>
          )}
        </div>
      ) : (
        <input
          id="license"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          aria-invalid={message ? true : undefined}
          aria-describedby="license-note"
          onChange={(event) => {
            const next = event.target.files?.[0]
            if (next) void choose(next)
          }}
          className={`min-h-12 w-full rounded-xl border bg-main/[0.05] px-4 py-2.5 file:mr-3 file:rounded-full file:border-0 file:bg-main/15 file:px-3 file:py-1 file:text-main ${message ? 'border-error' : 'border-main/20'}`}
        />
      )}
      <p id="license-note" role="status" className={`mt-1.5 text-sm ${message ? 'text-error' : 'text-main/60'}`}>
        {message || 'PDF, JPG or PNG, up to 5 MB.'}
      </p>
    </div>
  )
}
