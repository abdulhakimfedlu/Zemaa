import { partResult, resultText, shown, studentResult } from '../../lib/marks'
import type { MarksData } from '../../types'

/** Points for each part and the total. On a phone only the table scrolls sideways. */
export function ResultTable({ data: { parts, works, students } }: { data: MarksData }) {
  return (
    <div tabIndex={0} role="region" aria-label="Results" className="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-line text-sm text-faint">
            <th scope="col" className="py-3 pr-4 font-normal">
              Student
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3 font-normal">
              Total
            </th>
            {parts.map((part) => (
              <th key={part.id} scope="col" className="px-3 py-3 font-normal">
                {part.name} <span className="whitespace-nowrap">({part.points})</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {students.map((student) => (
            <tr key={student.id}>
              <th scope="row" className="min-w-[120px] py-3 pr-4 font-medium">
                {student.name}
              </th>
              <td className="whitespace-nowrap px-3 py-3 font-medium tabular-nums">{resultText(studentResult(parts, works, student.id))}</td>
              {parts.map((part) => {
                const { points, complete } = partResult(part, works, student.id)
                return (
                  <td key={part.id} className="whitespace-nowrap px-3 py-3 tabular-nums text-soft">
                    {points === undefined ? (complete ? 'Excused' : 'Not marked') : `${shown(points)}${complete ? '' : ' so far'}`}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
