import { Icon } from '../ui/Icon'

/* Small example pictures for the feature tiles. They repeat the tile text, so they are decorative. */

const row = 'flex items-center gap-3 rounded-xl border border-main/10 bg-main/[0.05] px-4 py-3'

export function ScoreVisual() {
  return (
    <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
      <div className="rounded-2xl bg-main px-7 py-5 text-contrast">
        <p className="text-sm text-contrast/60">Algebra Assignment</p>
        <p className="mt-1 text-5xl font-medium tracking-[-0.04em]">
          22.5<span className="text-xl text-contrast/50"> / 25</span>
        </p>
      </div>
      <div className="rounded-2xl border border-main/10 bg-main/[0.05] p-5">
        <p className="text-sm text-main/55">Feedback from Dawit</p>
        <p className="mt-2 leading-6">Clear steps and a correct answer. Next time, check your signs in part two.</p>
      </div>
    </div>
  )
}

export function DeadlineVisual() {
  const items = [
    { work: 'Biology Worksheet', due: 'Late', urgent: true },
    { work: 'Algebra Assignment', due: 'Tomorrow' },
    { work: 'History Essay', due: 'In 6 days' },
  ]

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.work} className={row}>
          <span className="truncate">{item.work}</span>
          <span
            className={`ml-auto shrink-0 rounded-full px-2.5 py-0.5 text-sm ${
              item.urgent ? 'bg-main font-medium text-contrast' : 'text-main/60'
            }`}
          >
            {item.due}
          </span>
        </div>
      ))}
    </div>
  )
}

export function MaterialVisual() {
  return (
    <div className="space-y-2">
      {['Week 1 notes', 'Practice link', 'Lecture slides'].map((name) => (
        <div key={name} className={row}>
          <Icon name={name === 'Practice link' ? 'share' : 'assignment'} />
          {name}
        </div>
      ))}
    </div>
  )
}

export function ReportVisual() {
  const bars = [48, 62, 55, 74, 100, 68, 82, 59, 71, 88]

  return (
    <div className="flex h-40 items-end gap-2 border-b border-main/20 sm:gap-3">
      {bars.map((height, index) => (
        <span
          key={index}
          className={`flex-1 rounded-t-md ${height === 100 ? 'bg-main' : 'bg-gradient-to-b from-main/35 to-main/5'}`}
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  )
}

export function EnrollmentVisual() {
  const steps = ['Registrar enrolls', 'Teacher sees student', 'Student sees class']

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      {steps.map((step, index) => (
        <div key={step} className="flex-1 rounded-xl border border-main/10 bg-main/[0.05] p-4">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-main text-sm font-medium text-contrast">
            {index + 1}
          </span>
          <p className="mt-3 leading-5">{step}</p>
        </div>
      ))}
    </div>
  )
}

export function AnnouncementVisual() {
  return (
    <div className="space-y-2">
      <div className="mr-6 rounded-2xl rounded-bl-sm bg-main p-4 text-contrast sm:mr-16">
        <p className="text-sm text-contrast/60">Whole school</p>
        <p>Exams start on Monday.</p>
      </div>
      <div className="ml-6 rounded-2xl rounded-br-sm border border-main/10 bg-main/[0.07] p-4 sm:ml-16">
        <p className="text-sm text-main/60">Grade 10, Section B</p>
        <p>Bring your lab coat tomorrow.</p>
      </div>
    </div>
  )
}
