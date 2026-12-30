import { useEffect } from 'react'
import { getRequest, markNotificationsRead } from '../api/ownerApi'
import { BlockSender } from '../components/requests/BlockSender'
import { DuplicatePanel } from '../components/requests/DuplicatePanel'
import { RequestChecklist } from '../components/requests/RequestChecklist'
import { RequestConversation } from '../components/requests/RequestConversation'
import { RequestNotes } from '../components/requests/RequestNotes'
import { CopyButton } from '../components/ui/CopyButton'
import { DetailList } from '../components/ui/DetailList'
import { Icon } from '../components/ui/Icon'
import { TextLink } from '../components/ui/Link'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { RequestFlags } from '../components/ui/RequestFlags'
import { StatusLabel } from '../components/ui/StatusLabel'
import { formatDateTime } from '../lib/format'
import { requestListPath } from '../lib/requestTabs'
import { useData } from '../lib/useData'
import { NotFoundPage } from './NotFoundPage'

export function RequestPage({ id }: { id: string }) {
  const result = useData(getRequest, id)

  useEffect(() => {
    void markNotificationsRead(id)
  }, [id])

  if (result.notFound) return <NotFoundPage />

  return (
    <Loaded result={result} label="this request">
      {(request) => (
        <>
          <PageHeader
            title={request.name}
            text={
              <>
                <StatusLabel status={request.status} />
                <RequestFlags duplicate={request.matches.length > 0} blocked={!!request.blocked} />
              </>
            }
            back={{ to: requestListPath(request.status), label: 'Join requests' }}
          />

          {request.combinedInto && (
            <div className="mb-5">
              <Notice>
                You combined this request with another one. <TextLink to={`/requests/${request.combinedInto}`}>Open the request that stayed</TextLink>
              </Notice>
            </div>
          )}
          {request.disputes?.map((dispute) => (
            <div key={dispute.id} className="mb-5">
              <Notice tone="pending">
                Someone says they are from this school and did not send this request: {dispute.email}, {dispute.phone} ({formatDateTime(dispute.at)}).
              </Notice>
            </div>
          ))}
          {request.hadTrial && request.status !== 'Approved' && (
            <div className="mb-5">
              <Notice tone="pending">License number {request.licenseNumber} already had a free trial. If you approve, the school gets no second trial.</Notice>
            </div>
          )}
          {request.matches.length > 0 && (
            <div className="mb-5">
              <DuplicatePanel request={request} />
            </div>
          )}
          {request.schoolId && (
            <div className="mb-5">
              <Notice>
                The school was created. {request.personName} will be invited as its first admin at {request.email}.{' '}
                <TextLink to={`/schools/${request.schoolId}`}>Open school page</TextLink>
              </Notice>
            </div>
          )}
          {request.status === 'Approved' && !request.schoolId && (
            <div className="mb-5">
              <Notice>This school was approved. It is not in your list of schools.</Notice>
            </div>
          )}
          {request.declineReason && (
            <div className="mb-5">
              <Notice tone="stopped">
                <strong className="font-medium">Reason the school sees:</strong> {request.declineReason}
              </Notice>
            </div>
          )}

          <div className="grid items-start gap-5 xl:grid-cols-[3fr_2fr]">
            <div className="space-y-5">
              <Panel title="Request">
                <DetailList
                  items={[
                    ['School name', request.name],
                    [
                      'Registration code',
                      <span className="inline-flex flex-wrap items-center gap-3">
                        <span className="font-medium tracking-wide">{request.code}</span>
                        <CopyButton code={request.code} />
                      </span>,
                    ],
                    ['City', request.city],
                    ['Phone', request.phone],
                    ['Email', request.email],
                    ['License number', request.licenseNumber],
                    ['Mobile number', request.personPhone],
                    ['Number of students', request.studentCount.toLocaleString('en')],
                    ['Chosen plan', request.planName],
                    ['Date sent', formatDateTime(request.sentAt)],
                    ['Person', request.personName],
                    ['Position', request.personPosition],
                    [
                      'License document',
                      request.license.url ? (
                      <a
                        href={request.license.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 break-all font-medium underline decoration-line-strong underline-offset-4 hover:decoration-accent"
                      >
                        <Icon name="document" />
                        {request.license.fileName}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                      ) : (
                        <span className="break-all">{request.license.fileName} (only the name is saved in this demo)</span>
                      ),
                    ],
                  ]}
                />
              </Panel>
              <RequestConversation request={request} />
            </div>
            <div className="space-y-5">
              {!request.combinedInto && <RequestChecklist request={request} />}
              <RequestNotes request={request} />
              <BlockSender request={request} />
            </div>
          </div>
        </>
      )}
    </Loaded>
  )
}
