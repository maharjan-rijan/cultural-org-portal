import { useState } from 'react'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { useAuth } from '@/store/AuthContext'
import { STAFF_ROLES } from '@/config/permissions'
import Button from '@/components/ui/Button'

const keyFor = (user) => `membership-prompt-${user.id}`
const wasDismissed = (user) => { try { return sessionStorage.getItem(keyFor(user)) === '1' } catch { return false } }

/**
 * Pop-up for signed-in people who are not members yet: "Please fill up the membership form".
 * Shows again on the next sign-in (the "Later" choice lasts for this browser session only).
 * Not shown to staff, to members, or while an application is waiting for review.
 */
export default function MembershipPrompt() {
  const { user } = useAuth()
  const [dismissed, setDismissed] = useState(() => (user ? wasDismissed(user) : true))

  const isStaff = (user?.roles ?? []).some((r) => STAFF_ROLES.includes(r))
  const needsForm = !!user && !user.member_no && !isStaff && user.application_status !== 'pending'
  if (!needsForm) return null

  const close = () => {
    try { sessionStorage.setItem(keyFor(user), '1') } catch { /* private mode: it just shows again */ }
    setDismissed(true)
  }
  const rejected = user.application_status === 'rejected'

  return (
    <Dialog open={!dismissed} onClose={close} className="relative z-[60]">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
        <DialogPanel className="flex w-full max-w-[460px] flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-xl">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500 font-head text-xl font-bold text-black">!</span>
            <div>
              <DialogTitle className="font-head text-xl font-bold">Please fill up the membership form</DialogTitle>
              <p className="mt-1 text-sm text-muted">Namaste, {user.name}.</p>
            </div>
          </div>
          <p className="leading-relaxed">
            {rejected
              ? 'Your earlier application was not approved. You can send a new application to your branch.'
              : 'Your account is created, but you are not a member yet. Fill up the membership form so your branch can approve it and issue your membership ID card.'}
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="md" onClick={close}>Later</Button>
            <Button to="/membership/apply" size="md" onClick={close}>Fill membership form</Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
