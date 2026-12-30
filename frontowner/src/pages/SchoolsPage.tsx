import { useState } from 'react'
import { getSchools } from '../api/ownerApi'
import { ButtonLink } from '../components/ui/Button'
import { DataTable, type Column } from '../components/ui/DataTable'
import { FilterBar, FilterInput, FilterSelect } from '../components/ui/Fields'
import { TextLink } from '../components/ui/Link'
import { PageHeader } from '../components/ui/PageHeader'
import { Loaded } from '../components/ui/States'
import { StatusLabel } from '../components/ui/StatusLabel'
import { formatDate, includesText } from '../lib/format'
import { schoolStatuses } from '../lib/subscription'
import { useData } from '../lib/useData'
import type { SchoolSummary } from '../types'

const columns: Column<SchoolSummary>[] = [
  { header: 'School', cell: (school) => <TextLink to={`/schools/${school.id}`}>{school.name}</TextLink> },
  { header: 'City', cell: (school) => school.city },
  { header: 'Admin', cell: (school) => school.adminName },
  { header: 'Status', cell: (school) => <StatusLabel status={school.status} /> },
  { header: 'Plan', cell: (school) => school.planName },
  { header: 'Trial ends', cell: (school) => (school.trialEndsOn ? formatDate(school.trialEndsOn) : 'No trial') },
  { header: 'Registered', cell: (school) => formatDate(school.registeredAt) },
]

const statuses = schoolStatuses.map((value) => ({ value, label: value }))

export function SchoolsPage() {
  const result = useData(getSchools)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [city, setCity] = useState('')

  return (
    <>
      <PageHeader title="Schools" text="Every school on the platform.">
        <ButtonLink to="/schools/new" look="main">
          Register school
        </ButtonLink>
      </PageHeader>

      <Loaded result={result} label="schools">
        {(schools) => {
          const cities = [...new Set(schools.map((school) => school.city))].sort()
          const found = schools.filter(
            (school) =>
              includesText(school.name, search) && (!status || school.status === status) && (!city || school.city === city),
          )

          return (
            <>
              <FilterBar>
                <FilterInput label="Search by school name" value={search} onChange={setSearch} />
                <FilterSelect label="Status" value={status} onChange={setStatus} all="All statuses" options={statuses} />
                <FilterSelect label="City" value={city} onChange={setCity} all="All cities" options={cities.map((value) => ({ value, label: value }))} />
              </FilterBar>
              <DataTable
                key={[search, status, city].join('|')}
                caption="Schools"
                columns={columns}
                rows={found}
                pageSize={5}
                empty={
                  schools.length === 0
                    ? { title: 'No schools yet', text: 'Register the first school, or approve a request to join.' }
                    : { title: 'No school matches', text: 'Try another name, or choose all statuses and all cities.' }
                }
              />
            </>
          )
        }}
      </Loaded>
    </>
  )
}
