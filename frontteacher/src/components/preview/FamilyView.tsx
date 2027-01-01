import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { getFamily, openAsStudent, replyAsParent, seeAsParent, type FamilyData } from '../../api/demoApi'
import { fileSize, formatDate, formatTime } from '../../lib/format'
import { markText, resultText } from '../../lib/marks'
import { useData } from '../../lib/useData'
import { Button } from '../ui/Button'
import { Panel } from '../ui/Panel'
import { Loaded } from '../ui/States'
import { StatusLabel } from '../ui/StatusLabel'
import { field } from '../ui/styles'

/** DEMO ONLY. Without a parent, this is what the student sees. */
export function FamilyView({ studentId, parentId }: { studentId: string; parentId: string }) {
  const result = useData(getFamily, `${studentId}|${parentId}`)

  return (
    <Loaded result={result} label="what they see">
      {(data) => (
        <div className="grid items-start gap-5 md:grid-cols-2">
          <Marks data={data} />
          <Messages data={data} studentId={studentId} isStudent={!parentId} />
          {parentId && <ParentChat data={data} studentId={studentId} parentId={parentId} />}
          <Panel title="Notifications in the app">
            <List empty="No notifications yet.">
              {data.notes.map((note) => (
                <li key={note.id} className="py-3 first:pt-0 last:pb-0">
                  <span className="block break-words leading-6">{note.text}</span>
                  <span className="text-sm text-faint">{formatTime(note.at)}</span>
                </li>
              ))}
            </List>
          </Panel>
          {parentId && (
            <Panel title="SMS on the parent's phone">
              <List empty="No SMS yet. Mark this student absent today, and it arrives after 10 minutes.">
                {data.sms.map((sms) => (
                  <li key={sms.id} className="py-3 first:pt-0 last:pb-0">
                    <span className="block break-words leading-6">{sms.text}</span>
                    <span className="mt-1 flex items-center gap-3 text-sm text-faint">
                      {formatTime(sms.at)}
                      {sms.state === 'Failed' && <StatusLabel status="Failed" />}
                    </span>
                  </li>
                ))}
              </List>
            </Panel>
          )}
        </div>
      )}
    </Loaded>
  )
}

function List({ empty, children }: { empty: string; children: ReactNode[] }) {
  return children.length === 0 ? <p className="leading-6 text-soft">{empty}</p> : <ul className="divide-y divide-line">{children}</ul>
}

function Marks({ data }: { data: FamilyData }) {
  return (
    <Panel title={`Marks of ${data.name}`}>
      <List empty="No marks are published yet.">
        {data.marks.map((subject) => (
          <li key={subject.id} className="py-4 first:pt-0 last:pb-0">
            <p className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="font-medium">{subject.subject}</span>
              <span className="tabular-nums">{resultText(subject.result)}</span>
            </p>
            <p className="text-sm text-faint">{subject.teacher}</p>
            <ul className="mt-2 space-y-1.5 text-soft">
              {subject.works.map((work) => (
                <li key={work.id} className="flex justify-between gap-4">
                  <span className="min-w-0 break-words">{work.name}</span>
                  <span className="whitespace-nowrap tabular-nums">{typeof work.mark === 'number' ? `${work.mark} of ${work.max}` : markText(work.mark)}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </List>
    </Panel>
  )
}

function Messages({ data, studentId, isStudent }: { data: FamilyData; studentId: string; isStudent: boolean }) {
  return (
    <Panel title="Messages from teachers">
      <List empty="No messages yet.">
        {data.messages.map((message) => (
          <li key={message.id} className="py-4 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="min-w-0 break-words font-medium">{message.title}</p>
              {isStudent && !message.seen && <StatusLabel status="Unread" />}
            </div>
            <p className="text-sm text-faint">
              {message.subject}, {message.teacher}, {formatTime(message.sentAt)}
              {message.editedAt && ', Edited'}
            </p>
            {/* The teacher counts a message as seen when the student opens it. */}
            {isStudent && !message.seen ? (
              <div className="mt-3">
                <Button aria-label={`Open ${message.title}`} onClick={() => openAsStudent(message.id, studentId)}>
                  Open
                </Button>
              </div>
            ) : (
              <>
                <p className="mt-2 whitespace-pre-wrap break-words leading-6 text-soft">{message.text}</p>
                {message.dueOn && <p className="mt-1 text-sm">Due {formatDate(message.dueOn)}</p>}
                {message.file && (
                  <p className="mt-1 break-words text-sm">
                    File: {message.file.name}, {fileSize(message.file.size)}
                  </p>
                )}
              </>
            )}
          </li>
        ))}
      </List>
    </Panel>
  )
}

function ParentChat({ data, studentId, parentId }: { data: FamilyData; studentId: string; parentId: string }) {
  const [text, setText] = useState('')
  const unseen = data.chat.some((message) => message.from === 'teacher' && message.state === 'Sent')

  // The parent has the chat open, so the teacher sees "Seen".
  useEffect(() => {
    if (unseen) seeAsParent(parentId, studentId)
  }, [unseen, parentId, studentId])

  function send(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    replyAsParent(parentId, studentId, text)
    setText('')
  }

  return (
    <Panel title="Chat with you">
      {!data.chatAllowed ? (
        <p className="leading-6 text-soft">The school's plan does not include chat.</p>
      ) : (
        <>
          <ul className="max-h-[320px] space-y-2 overflow-y-auto">
            {data.chat.length === 0 && <li className="leading-6 text-soft">No messages yet.</li>}
            {data.chat.map((message) => (
              <li key={message.id} className={`w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 leading-6 ${message.from === 'parent' ? 'ml-auto bg-accent text-on-accent' : 'border border-line bg-tint'}`}>
                {message.text}
              </li>
            ))}
          </ul>
          <form onSubmit={send} className="mt-4 flex gap-2">
            <label htmlFor="parent-text" className="sr-only">
              Reply as the parent
            </label>
            <input id="parent-text" placeholder="Reply as the parent" maxLength={1000} autoComplete="off" value={text} onChange={(event) => setText(event.target.value)} className={field()} />
            <Button type="submit" disabled={!text.trim()}>
              Send
            </Button>
          </form>
        </>
      )}
    </Panel>
  )
}
