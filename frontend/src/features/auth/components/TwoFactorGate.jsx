import { useEffect, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { twoFactorApi } from '@/api/twoFactor'
import { errorText } from '@/api/admin'
import { useAuth } from '@/store/AuthContext'
import { STAFF_ROLES } from '@/config/permissions'
import TextField from '@/components/form/TextField'
import Button from '@/components/ui/Button'
import SeoHead from '@/components/common/SeoHead'

const COOLDOWN = 30

function Prompt({ email }) {
  const qc = useQueryClient()
  const { signOut } = useAuth()
  const [code, setCode] = useState('')
  const [wait, setWait] = useState(0)
  const [sentTo, setSentTo] = useState(email)
  const sentOnce = useRef(false)

  const send = useMutation({
    mutationFn: twoFactorApi.send,
    onSuccess: (r) => { setSentTo(r.message); setWait(COOLDOWN) },
  })
  const verify = useMutation({
    mutationFn: () => twoFactorApi.verify(code),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['two-factor'] }),
  })

  useEffect(() => { // one email when this screen opens
    if (sentOnce.current) return
    sentOnce.current = true
    send.mutate()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (wait <= 0) return undefined
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  return (
    <main className="grid min-h-screen place-items-center bg-bg p-4">
      <SeoHead title="Confirm it is you" />
      <form onSubmit={(e) => { e.preventDefault(); verify.mutate() }} noValidate
        className="flex w-full max-w-[420px] flex-col gap-5 rounded-3xl border border-line bg-surface p-8 shadow-xl">
        <header className="flex flex-col gap-1.5">
          <h1 className="font-head text-2xl font-bold">Confirm it is you</h1>
          <p className="text-muted">
            {send.isPending ? 'Sending your code...' : send.isError ? errorText(send.error) : `${sentTo} Enter the 6-digit code to open the dashboard.`}
          </p>
        </header>
        <TextField label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus
          value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          error={verify.isError ? errorText(verify.error) : undefined} />
        <Button type="submit" disabled={code.length !== 6 || verify.isPending}>{verify.isPending ? 'Checking...' : 'Continue'}</Button>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
          <button type="button" disabled={wait > 0 || send.isPending} onClick={() => send.mutate()}
            className="min-h-11 font-semibold text-link underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline">
            {wait > 0 ? `Send a new code in ${wait}s` : 'Send a new code'}
          </button>
          <button type="button" onClick={signOut} className="min-h-11 font-semibold text-muted underline">Sign out</button>
        </div>
      </form>
    </main>
  )
}

/**
 * Layout route around the dashboard. People with an office role must confirm a code sent to their email
 * once per sign-in (the API refuses dashboard calls until then). Plain members pass straight through.
 */
export default function TwoFactorGate() {
  const { user } = useAuth()
  const needed = (user?.roles ?? []).some((r) => STAFF_ROLES.includes(r))
  const status = useQuery({ queryKey: ['two-factor'], queryFn: twoFactorApi.status, enabled: needed, retry: false, staleTime: 60 * 1000 })

  if (!needed) return <Outlet />
  if (status.isPending) return <div role="status" className="grid min-h-screen place-items-center text-muted">Loading...</div>
  if (status.isError) return <div role="alert" className="grid min-h-screen place-items-center p-4 text-center font-semibold text-link">{errorText(status.error)}</div>
  return status.data.required && !status.data.passed ? <Prompt email={`We emailed a code to ${status.data.email}.`} /> : <Outlet />
}
