import { getClasses } from '../api/teacherApi'
import { ClassCards } from '../components/classes/ClassCards'
import { PageHeader } from '../components/ui/PageHeader'
import { Loaded } from '../components/ui/States'
import { useData } from '../lib/useData'

export function ClassesPage() {
  const result = useData(getClasses)

  return (
    <>
      <PageHeader title="My classes" text="The classes and subjects your school gave you." />
      <Loaded result={result} label="your classes">
        {(rooms) => <ClassCards rooms={rooms} />}
      </Loaded>
    </>
  )
}
