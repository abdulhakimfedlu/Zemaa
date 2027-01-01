import { useState, type FormEvent } from 'react'
import { sendDue } from '../api/attendanceApi'
import { getDemo, newLoginCard, removeLink, reopenTerm, sendAnnouncement, setPaused, setPlan, setPretendOffline, startAgain, type DemoData } from '../api/demoApi'
import { FamilyView } from '../components/preview/FamilyView'
import { Button } from '../components/ui/Button'
import { Confirm } from '../components/ui/Confirm'
import { Select } from '../components/ui/Fields'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { EmptyState, Loaded } from '../components/ui/States'
import { field } from '../components/ui/styles'
import { navigate } from '../lib/router'
import { setTeacher } from '../lib/session'
import { useData } from '../lib/useData'
import type { SchoolPlan } from '../types'

/** DEMO ONLY: DELETE THIS PAGE, components/preview AND api/demoApi.ts WHEN THE BACKEND IS READY. */
export function PreviewPage() {
  const result = useData(getDemo)

  return (
    <>
      <PageHeader title="Demo preview" text="See what a student or parent receives from you." />
      <div className="mb-5">
        <Notice tone="pending">Demo only. Everything here is invented and stays in this browser. No SMS is sent.</Notice>
      </div>
      <Loaded result={result} label="the preview">
        {(data) => (
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
            <Families data={data} />
            <Controls data={data} />
          </div>
        )}
      </Loaded>
    </>
  )
}

function Families({ data: { students } }: { data: DemoData }) {
  const [chosen, setChosen] = useState('student-1')
  const [viewer, setViewer] = useState('parent-1')
  const student = students.find(({ id }) => id === chosen) ?? students.at(0)
  if (!student) return <EmptyState title="No students yet" text="This teacher has no students." />
  // Another student has other parents.
  const parent = student.parents.find(({ id }) => id === viewer)?.id ?? ''

  return (
    <div className="space-y-5">
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            id="student"
            label="Student"
            value={student.id}
            options={students.map(({ id, label }) => ({ value: id, label }))}
            onChange={(id) => {
              setChosen(id)
              setViewer(students.find((item) => item.id === id)?.parents[0]?.id ?? '')
            }}
          />
          <Select id="viewer" label="Look as" value={parent} options={[{ value: '', label: 'The student' }, ...student.parents.map(({ id, label }) => ({ value: id, label }))]} onChange={setViewer} />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="leading-6 text-soft">
            Login card for the student app: {student.username}, {student.password || 'own password'}
          </p>
          {!student.password && <Button onClick={() => newLoginCard(student.id)}>Give a new login card</Button>}
          {parent && (
            <Button
              onClick={() => {
                removeLink(parent, student.id)
                setViewer('')
              }}
            >
              Remove this parent from the student
            </Button>
          )}
        </div>
      </Panel>
      <FamilyView key={`${student.id}|${parent}`} studentId={student.id} parentId={parent} />
    </div>
  )
}

const plans: SchoolPlan[] = ['Free trial', 'Standard', 'Plus', 'Premium']

function Controls({ data }: { data: DemoData }) {
  const [asking, setAsking] = useState(false)

  return (
    <Panel title="Try other situations">
      <div className="space-y-5">
        <Select
          id="teacher"
          label="Open as another teacher"
          value={data.teacherId}
          options={data.teachers.map(({ id, name }) => ({ value: id, label: name }))}
          onChange={(id) => {
            setTeacher(id)
            navigate('/')
          }}
        />
        <Select id="plan" label="Plan of the school" value={data.plan} options={plans.map((plan) => ({ value: plan, label: plan }))} onChange={(plan) => setPlan(plan as SchoolPlan)} />
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
          <input type="checkbox" checked={data.offline} onChange={(event) => setPretendOffline(event.target.checked)} className="h-5 w-5 accent-[rgb(var(--main))]" />
          Act as if the internet is off
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
          <input type="checkbox" checked={data.paused} onChange={(event) => setPaused(event.target.checked)} className="h-5 w-5 accent-[rgb(var(--main))]" />
          Pause the school's account
        </label>
        <div className="border-t border-line pt-5">
          <p className="mb-3 leading-6 text-soft">{data.waiting === 0 ? 'No messages about attendance are waiting.' : `${data.waiting} waiting for the 10 minutes after attendance.`}</p>
          <Button disabled={data.waiting === 0} onClick={() => sendDue(true)} className="w-full">
            Send them now
          </Button>
        </div>
        <Announce classes={data.classes} />
        {data.closed.map(({ id, label }) => (
          <div key={id} className="border-t border-line pt-5">
            <p className="mb-3 leading-6 text-soft">Closed: {label}</p>
            <Button onClick={() => reopenTerm(id)} className="w-full">
              Open again as the school
            </Button>
          </div>
        ))}
        <div className="border-t border-line pt-5">
          <Button look="danger" onClick={() => setAsking(true)} className="w-full">
            Start the demo again
          </Button>
        </div>
      </div>
      {asking && (
        <Confirm title="Start the demo again?" action="Start again" danger onConfirm={async () => startAgain()} onClose={() => setAsking(false)}>
          Everything you tried in this browser is removed, and the sample data comes back.
        </Confirm>
      )}
    </Panel>
  )
}

function Announce({ classes }: { classes: DemoData['classes'] }) {
  const [title, setTitle] = useState('')
  const [audience, setAudience] = useState('All students')

  function send(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) return
    sendAnnouncement(title, audience)
    setTitle('')
  }

  return (
    <form onSubmit={send} className="space-y-4 border-t border-line pt-5">
      <div>
        <label htmlFor="announcement" className="mb-2 block font-medium">
          Announcement from the school
        </label>
        <input id="announcement" maxLength={120} autoComplete="off" value={title} onChange={(event) => setTitle(event.target.value)} className={field()} />
      </div>
      <Select id="audience" label="For" value={audience} options={[...['Everyone', 'All students', 'All parents', 'All teachers'].map((name) => ({ value: name, label: name })), ...classes.map(({ id, name }) => ({ value: id, label: name }))]} onChange={setAudience} />
      <Button type="submit" disabled={!title.trim()} className="w-full">
        Send announcement
      </Button>
    </form>
  )
}
