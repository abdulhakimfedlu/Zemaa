import { useState } from 'react'
import { reactivateSchool, removeSchool, replaceSchoolCode, suspendSchool } from '../../api/ownerApi'
import { navigate } from '../../lib/router'
import { showToast } from '../../lib/toast'
import type { SchoolSummary } from '../../types'
import { Button, ButtonLink } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { ExtendTrialDialog } from './ExtendTrialDialog'

type Question = 'trial' | 'code' | 'suspend' | 'reactivate' | 'remove' | null

export function SchoolActions({ school }: { school: SchoolSummary }) {
  const [question, setQuestion] = useState<Question>(null)
  const close = () => setQuestion(null)

  return (
    <>
      <ButtonLink to={`/schools/${school.id}/edit`}>
        Edit details
      </ButtonLink>
      {school.trialEndsOn && !school.lastPayment && <Button onClick={() => setQuestion('trial')}>Extend trial</Button>}
      <Button onClick={() => setQuestion('code')}>Make new code</Button>
      {school.suspended ? (
        <Button onClick={() => setQuestion('reactivate')}>Reactivate</Button>
      ) : (
        <Button look="danger" onClick={() => setQuestion('suspend')}>
          Suspend
        </Button>
      )}
      <Button look="danger" onClick={() => setQuestion('remove')}>
        Remove
      </Button>

      {question === 'trial' && <ExtendTrialDialog school={school} onClose={close} />}
      {question === 'code' && (
        <ConfirmDialog
          title="Make a new school code?"
          text={`The code ${school.code} stops working right away. Anyone who has not joined ${school.name} yet will need the new code. People who already joined are not affected.`}
          confirmLabel="Make new code"
          onClose={close}
          onConfirm={async () => {
            const { code } = await replaceSchoolCode(school.id)
            showToast(`New school code: ${code}`)
          }}
        />
      )}
      {question === 'suspend' && (
        <ConfirmDialog
          danger
          title={`Suspend ${school.name}?`}
          text={`Everyone in ${school.name} will lose access until you reactivate it. No information is deleted. Parents with a child in another active school keep their access there.`}
          confirmLabel="Suspend school"
          onClose={close}
          onConfirm={async () => {
            await suspendSchool(school.id)
            showToast('School suspended')
          }}
        />
      )}
      {question === 'reactivate' && (
        <ConfirmDialog
          title={`Reactivate ${school.name}?`}
          text={`Everyone in ${school.name} will get back the access they had before.`}
          confirmLabel="Reactivate school"
          onClose={close}
          onConfirm={async () => {
            await reactivateSchool(school.id)
            showToast('School reactivated')
          }}
        />
      )}
      {question === 'remove' && (
        <ConfirmDialog
          danger
          title={`Remove ${school.name}?`}
          text={`${school.name} leaves the platform and everyone in it loses access. Its payment history is deleted too. You cannot undo this. To stop access for a while, suspend the school instead.`}
          confirmLabel="Remove school"
          onClose={close}
          onConfirm={async () => {
            await removeSchool(school.id)
            showToast('School removed')
            navigate('/schools')
          }}
        />
      )}
    </>
  )
}
