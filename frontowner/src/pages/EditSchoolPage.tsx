import { getSchool, updateSchool } from '../api/ownerApi'
import { SchoolFields } from '../components/school/SchoolFields'
import { Button, ButtonLink } from '../components/ui/Button'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { navigate } from '../lib/router'
import { schoolRules } from '../lib/rules'
import { showToast } from '../lib/toast'
import { useData } from '../lib/useData'
import { useForm } from '../lib/useForm'
import type { School } from '../types'
import { NotFoundPage } from './NotFoundPage'

function EditForm({ school }: { school: School }) {
  const { id, name, type, city, address, phone, email } = school
  const form = useForm({ name, type, city, address, phone, email }, schoolRules)

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(event) =>
        form.submit(event, async (values) => {
          await updateSchool(id, values)
          showToast('School details saved')
          navigate(`/schools/${id}`)
        })
      }
    >
      <Panel>
        <SchoolFields form={form} />
      </Panel>
      {form.problem && (
        <Notice tone="stopped" role="alert">
          {form.problem}
        </Notice>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" look="main" busy={form.busy}>
          Save changes
        </Button>
        <ButtonLink to={`/schools/${id}`}>Cancel</ButtonLink>
      </div>
    </form>
  )
}

export function EditSchoolPage({ id }: { id: string }) {
  const result = useData(getSchool, id)
  if (result.notFound) return <NotFoundPage />

  return (
    <>
      <PageHeader title="Edit school" back={{ to: `/schools/${id}`, label: result.data?.school.name ?? 'School' }} />
      <Loaded result={result} label="this school">
        {({ school }) => <EditForm school={school} />}
      </Loaded>
    </>
  )
}
