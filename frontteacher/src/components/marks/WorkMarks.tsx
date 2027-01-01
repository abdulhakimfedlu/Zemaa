import { useState } from 'react'
import { publishWork, removeWork } from '../../api/marksApi'
import { count } from '../../lib/format'
import { navigate } from '../../lib/router'
import type { MarksData, Work } from '../../types'
import { Button } from '../ui/Button'
import { Confirm } from '../ui/Confirm'
import { Notice } from '../ui/Notice'
import { EmptyState } from '../ui/States'
import { StatusLabel } from '../ui/StatusLabel'
import { rows } from '../ui/styles'
import { BackToMarks } from './BackToMarks'
import { MarkRow } from './MarkRow'

/** The marks of one quiz, assignment or exam. */
export function WorkMarks({ room, data, work }: { room: string; data: MarksData; work: Work }) {
  const [asking, setAsking] = useState<'publish' | 'remove' | null>(null)
  const { term, students, parts, closedAt } = data
  const open = students.filter(({ id }) => work.marks[id] === undefined).length

  return (
    <div className="space-y-5">
      <div>
        <BackToMarks room={room} term={term.id} />
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h2 className="break-words text-2xl font-medium tracking-[-0.02em]">{work.name}</h2>
          <StatusLabel status={work.published ? 'Published' : 'Private'} />
        </div>
        <p className="mt-1 leading-6 text-soft">
          {parts.find((part) => part.id === work.partId)?.name}, out of {work.max}. {open === 0 ? 'Everyone is marked.' : `${count(open, 'student')} not marked.`}
        </p>
      </div>

      {closedAt ? (
        <Notice>This term is closed. The marks cannot be changed.</Notice>
      ) : (
        <p className="max-w-[640px] text-sm leading-6 text-faint">
          {work.published
            ? 'Students and parents can see these marks. To change one, write the reason. They are told about the change.'
            : 'Marks save by themselves. Press Enter for the next student. Leave a field empty when there is no mark yet. Missed counts as 0, and Excused does not count.'}
        </p>
      )}

      {students.length === 0 ? (
        <EmptyState title="No students yet" text="Your school puts students in this class. They appear here when it does." />
      ) : (
        <ul className={rows}>
          {students.map((student, index) => (
            <MarkRow
              key={`${student.id}-${work.published}`}
              index={index}
              student={student}
              place={{ room, term: term.id, work: work.id, student: student.id }}
              max={work.max}
              saved={work.marks[student.id]}
              published={work.published}
              locked={!!closedAt}
            />
          ))}
        </ul>
      )}

      {!work.published && !closedAt && (
        <div className="flex flex-wrap justify-between gap-3">
          <Button look="main" disabled={open === students.length} onClick={() => setAsking('publish')}>
            Publish
          </Button>
          <Button look="danger" onClick={() => setAsking('remove')}>
            Remove this work
          </Button>
        </div>
      )}

      {asking === 'publish' && (
        <Confirm title={`Publish ${work.name}?`} action="Publish" onConfirm={() => publishWork(room, term.id, work.id)} onClose={() => setAsking(null)}>
          Students see their own mark, and parents see their child's mark. They get a notification.
          {open > 0 && <strong className="mt-2 block font-medium text-main">{count(open, 'student')} {open === 1 ? 'is' : 'are'} not marked yet.</strong>}
        </Confirm>
      )}
      {asking === 'remove' && (
        <Confirm
          title={`Remove ${work.name}?`}
          action="Remove"
          danger
          onConfirm={async () => {
            await removeWork(room, term.id, work.id)
            navigate(`/classes/${room}/marks/${term.id}`)
          }}
          onClose={() => setAsking(null)}
        >
          Its marks are removed too. This cannot be undone.
        </Confirm>
      )}
    </div>
  )
}
