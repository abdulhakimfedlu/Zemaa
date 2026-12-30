import { useEffect } from 'react'
import { getRequest, markNotificationsRead } from '../api/ownerApi'
import { RequestChecklist } from '../components/requests/RequestChecklist'
import { RequestConversation } from '../components/requests/RequestConversation'
import { RequestNotes } from '../components/requests/RequestNotes'
import { DetailList } from '../components/ui/DetailList'
import { Icon } from '../components/ui/Icon'
import { TextLink } from '../components/ui/Link'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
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
            text={<StatusLabel status={request.status} />}
            back={{ to: requestListPath(request.status), label: 'Join requests' }}
          />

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
              <Notice>This school was approved, but you removed it from the platform later.</Notice>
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
                    ['City', request.city],
                    ['Phone', request.phone],
                    ['Email', request.email],
                    ['Number of students', request.studentCount.toLocaleString('en')],
                    ['Date sent', formatDateTime(request.sentAt)],
                    ['Person', request.personName],
                    ['Position', request.personPosition],
                    [
                      'License document',
                      <a
                        href={request.license.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 break-all font-medium underline decoration-line-strong underline-offset-4 hover:decoration-accent"
                      >
                        <Icon name="document" />
                        {request.license.fileName}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>,
                    ],
                  ]}
                />
              </Panel>
              <RequestConversation request={request} />
            </div>
            <div className="space-y-5">
              <RequestChecklist request={request} />
              <RequestNotes request={request} />
            </div>
          </div>
        </>
      )}
    </Loaded>
  )
}
