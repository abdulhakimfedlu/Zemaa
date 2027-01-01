import { useState } from 'react'
import { editMessage, maxFileSize, sendMessage } from '../../api/messagesApi'
import { fileSize } from '../../lib/format'
import { required } from '../../lib/rules'
import { useForm } from '../../lib/useForm'
import type { ClassMessage } from '../../types'
import { Button } from '../ui/Button'
import { TextArea, TextField } from '../ui/Fields'
import { Notice } from '../ui/Notice'

export function MessageForm({ room, message, onClose }: { room: string; message?: ClassMessage; onClose: () => void }) {
  const form = useForm({ title: message?.title ?? '', text: message?.text ?? '', dueOn: message?.dueOn ?? '' }, { title: required('Write a title.'), text: required('Write a message.') })
  const [file, setFile] = useState(message?.file)
  const [fileProblem, setFileProblem] = useState('')

  return (
    <form
      noValidate
      className="space-y-5 rounded-2xl border border-line-strong bg-panel p-5 sm:p-6"
      onSubmit={(event) =>
        form.submit(event, async ({ title, text, dueOn }) => {
          const input = { title, text, dueOn, file }
          await (message ? editMessage(room, message.id, input) : sendMessage(room, input))
          onClose()
        })
      }
    >
      <TextField form={form} name="title" label="Title" maxLength={100} />
      <TextArea form={form} name="text" label="Message" />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField form={form} name="dueOn" label="Due date, if there is one" type="date" />
        <div>
          <span className="mb-2 block font-medium">One file, if you need it</span>
          {file ? (
            <p className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-line-strong bg-tint px-4">
              <span className="min-w-0 truncate">
                {file.name} <span className="text-sm text-faint">{fileSize(file.size)}</span>
              </span>
              <button type="button" aria-label="Remove the file" onClick={() => setFile(undefined)} className="min-h-11 text-sm text-soft underline underline-offset-4 hover:text-main">
                Remove
              </button>
            </p>
          ) : (
            <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-dashed border-line-strong px-4 text-soft focus-within:outline focus-within:outline-2 focus-within:outline-accent hover:bg-tint">
              Choose a file
              <input
                type="file"
                className="sr-only"
                onChange={(event) => {
                  const picked = event.target.files?.[0]
                  event.target.value = ''
                  if (!picked) return
                  const tooBig = picked.size > maxFileSize
                  setFileProblem(tooBig ? 'The file can be 10 MB at most.' : '')
                  if (!tooBig) setFile({ name: picked.name, size: picked.size })
                }}
              />
            </label>
          )}
          <p role="alert" className="mt-1.5 text-sm text-stopped empty:hidden">
            {fileProblem}
          </p>
        </div>
      </div>
      {form.problem && (
        <Notice tone="stopped" role="alert">
          {form.problem}
        </Notice>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" look="main" busy={form.busy}>
          {message ? 'Save changes' : 'Send to class'}
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </div>
    </form>
  )
}
