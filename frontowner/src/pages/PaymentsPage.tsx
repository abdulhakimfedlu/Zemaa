import { useState } from 'react'
import { getSchools } from '../api/ownerApi'
import { OnlinePayments } from '../components/payments/OnlinePayments'
import { RecordPaymentDialog } from '../components/payments/RecordPaymentDialog'
import { Button } from '../components/ui/Button'
import { DataTable, type Column } from '../components/ui/DataTable'
import { FilterBar, FilterInput, FilterSelect } from '../components/ui/Fields'
import { TextLink } from '../components/ui/Link'
import { PageHeader } from '../components/ui/PageHeader'
import { Loaded } from '../components/ui/States'
import { StatusLabel } from '../components/ui/StatusLabel'
import { formatDate, formatMoney, includesText } from '../lib/format'
import { schoolStatuses } from '../lib/subscription'
import { useData } from '../lib/useData'
import type { SchoolSummary } from '../types'

const none = <span className="text-faint">None</span>

export function PaymentsPage() {
  const result = useData(getSchools)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [paying, setPaying] = useState<SchoolSummary | null>(null)

  const columns: Column<SchoolSummary>[] = [
    { header: 'School', cell: (school) => <TextLink to={`/schools/${school.id}`}>{school.name}</TextLink> },
    { header: 'Status', cell: (school) => <StatusLabel status={school.status} /> },
    { header: 'Plan', cell: (school) => school.planName },
    { header: 'Last payment', cell: (school) => (school.lastPayment ? formatDate(school.lastPayment.paidOn) : none) },
    { header: 'Amount', cell: (school) => (school.lastPayment ? formatMoney(school.lastPayment.amount) : none) },
    { header: 'Next payment due', cell: (school) => (school.nextDueOn ? formatDate(school.nextDueOn) : none) },
    {
      header: 'New payment',
      cell: (school) => (
        <Button aria-label={`Record payment from ${school.name}`} onClick={() => setPaying(school)}>
          Record
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Payments" text="What each school paid and when the next payment is due. Overdue schools come first." />
      <Loaded result={result} label="payments">
        {(schools) => {
          const found = schools
            .filter((school) => includesText(school.name, search) && (!status || school.status === status))
            .sort(
              (a, b) =>
                schoolStatuses.indexOf(a.status) - schoolStatuses.indexOf(b.status) ||
                (a.nextDueOn ?? '').localeCompare(b.nextDueOn ?? ''),
            )
          const options = schoolStatuses.map((value) => ({
            value,
            label: `${value} (${schools.filter((school) => school.status === value).length})`,
          }))

          return (
            <>
              <FilterBar>
                <FilterInput label="Search by school name" value={search} onChange={setSearch} />
                <FilterSelect label="Status" value={status} onChange={setStatus} all="All statuses" options={options} />
              </FilterBar>
              <DataTable
                key={[search, status].join('|')}
                caption="Payments"
                columns={columns}
                rows={found}
                empty={
                  schools.length === 0
                    ? { title: 'No schools yet', text: 'Payments appear here after the first school joins.' }
                    : { title: 'No school matches', text: 'Try another name, or choose all statuses.' }
                }
              />
            </>
          )
        }}
      </Loaded>
      <OnlinePayments />
      {paying && <RecordPaymentDialog school={paying} onClose={() => setPaying(null)} />}
    </>
  )
}
