import { useState } from 'react'
import { getRequests } from '../api/ownerApi'
import { CopyButton } from '../components/ui/CopyButton'
import { FilterBar, FilterInput } from '../components/ui/Fields'
import { ServerNotice } from '../components/ui/ServerNotice'
import { DataTable, type Column } from '../components/ui/DataTable'
import { TextLink } from '../components/ui/Link'
import { PageHeader } from '../components/ui/PageHeader'
import { RequestFlags } from '../components/ui/RequestFlags'
import { Loaded, type EmptyText } from '../components/ui/States'
import { StatusLabel } from '../components/ui/StatusLabel'
import { Tabs } from '../components/ui/Tabs'
import { formatDate, includesText } from '../lib/format'
import { requestListPath, requestTabs } from '../lib/requestTabs'
import { useData } from '../lib/useData'
import type { RequestDetails, RequestStatus } from '../types'

const columns: Column<RequestDetails>[] = [
  {
    header: 'School',
    cell: (request) => (
      <>
        <TextLink to={`/requests/${request.id}`}>{request.name}</TextLink>
        <RequestFlags duplicate={request.matches.length > 0} blocked={!!request.blocked} />
      </>
    ),
  },
  {
    header: 'Code',
    cell: (request) => (
      <span className="inline-flex flex-wrap items-center justify-end gap-2 md:justify-start">
        <span className="whitespace-nowrap font-medium tracking-wide">{request.code}</span>
        <CopyButton code={request.code} />
      </span>
    ),
  },
  { header: 'City', cell: (request) => request.city },
  { header: 'Person', cell: (request) => request.personName },
  { header: 'Students', cell: (request) => request.studentCount.toLocaleString('en') },
  { header: 'Sent', cell: (request) => formatDate(request.sentAt) },
  { header: 'Status', cell: (request) => <StatusLabel status={request.status} /> },
]

const empty: Record<RequestStatus, EmptyText> = {
  New: { title: 'No new requests', text: 'When a school sends the form on the home page, its request appears here.' },
  Checking: { title: 'Nothing is being checked', text: 'Open a new request and tick the first check. It then moves here.' },
  'Waiting for school': { title: 'Not waiting for any school', text: 'When you ask a school a question, its request stays here until the school replies.' },
  Approved: { title: 'No approved requests', text: 'Finish the checklist of a request and approve it. It then appears here.' },
  Declined: { title: 'No declined requests', text: 'Requests you decline are kept here with your reason.' },
}

/** Capitals, spaces and dashes do not matter. */
const plainCode = (value: string) => value.toUpperCase().replace(/[\s\p{Dash}]/gu, '')

export function RequestsPage({ status }: { status: RequestStatus }) {
  const result = useData(getRequests)
  const [search, setSearch] = useState('')

  return (
    <>
      <PageHeader
        title="Join requests"
        text="Only schools send requests here. Teachers, students and parents ask their own school admin."
      />
      <Tabs
        label="Request status"
        tabs={requestTabs.map((tab) => ({
          to: requestListPath(tab.status),
          label: tab.status,
          count: result.data?.filter((request) => request.status === tab.status).length,
          current: tab.status === status,
        }))}
      />
      <ServerNotice />
      <FilterBar>
        <FilterInput label="Search by code or school name" value={search} onChange={setSearch} />
      </FilterBar>
      <Loaded result={result} label="requests">
        {(requests) => {
          // A search looks in every tab, so a school that calls can be found at once.
          const wanted = search.trim()
          const found = requests.filter((request) =>
            wanted ? includesText(request.name, wanted) || plainCode(request.code).includes(plainCode(wanted)) : request.status === status,
          )
          return (
            <DataTable
              key={`${status}|${wanted}`}
              caption={wanted ? 'Requests found' : `${status} requests`}
              columns={columns}
              rows={found}
              empty={wanted ? { title: 'No request matches', text: 'Check the code, or try the school name.' } : empty[status]}
            />
          )
        }}
      </Loaded>
    </>
  )
}
