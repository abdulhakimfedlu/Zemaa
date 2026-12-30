import { getSchool } from '../api/schoolApi'
import { StudentLimit } from '../components/payments/StudentLimit'
import { Panel } from '../components/ui/Panel'
import { useData } from '../lib/useData'
import { NextPartPage } from './NextPartPage'

/*
 * Part C builds the list. Adding and importing must stop when subscription.room is 'full'.
 * BACKEND MUST CHECK the same limit.
 */
export function StudentsPage() {
  const { data } = useData(getSchool)

  return (
    <NextPartPage title="Students" part="C">
      {data && (
        <div className="mb-5">
          <Panel title="Room in your plan">
            <StudentLimit subscription={data.subscription} choose />
          </Panel>
        </div>
      )}
    </NextPartPage>
  )
}
