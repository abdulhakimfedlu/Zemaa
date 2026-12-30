import { useState } from 'react'
import { sampleStudents } from '../../data/sections'
import { StudentCard } from './StudentCard'

/** How a card looks at each place in the stack: front, middle, back. */
const places = [
  'z-20',
  'z-10 -translate-y-[18px] scale-[0.94] brightness-[var(--card-middle)]',
  'z-0 -translate-y-9 scale-[0.88] brightness-[var(--card-back)]',
]

/** Stack of student records. Hovering with a mouse, or pressing the button, shows the next one. */
export function StudentCards() {
  const [turns, setTurns] = useState(0)
  const total = sampleStudents.length
  const showNext = () => setTurns((count) => count + 1)

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute -inset-10 bg-[radial-gradient(closest-side,rgb(var(--glow)/0.22),transparent)]"
      />
      <ul
        className="relative grid"
        onPointerEnter={(event) => event.pointerType === 'mouse' && showNext()}
      >
        {sampleStudents.map((student, index) => {
          const place = (((index - turns) % total) + total) % total
          const justLeft = turns > 0 && place === total - 1

          return (
            <li
              key={student.name}
              aria-hidden={place !== 0}
              className={`origin-top transition duration-700 ease-in-out [grid-area:1/1] motion-reduce:animate-none motion-reduce:transition-none ${
                places[place]
              } ${justLeft ? 'card-to-back' : ''}`}
            >
              <StudentCard student={student} />
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        onClick={showNext}
        className="relative mx-auto mt-6 flex h-11 items-center rounded-full border border-main/20 px-6 transition-colors hover:bg-main/10"
      >
        Next student
      </button>
    </div>
  )
}
