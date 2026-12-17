import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import TextField from '@/components/form/TextField'
import Button from '@/components/ui/Button'
import { verifyApi } from '@/api/messages'
import { cx } from '@/utils/cx'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Verify membership' }]
const STATE = {
  valid: { text: 'Valid member', cls: 'border-green-600 bg-green-600/10' },
  expired: { text: 'Membership expired', cls: 'border-amber-600 bg-amber-600/10' },
  suspended: { text: 'Membership suspended', cls: 'border-primary bg-primary/10' },
}

/** Public: type the number printed on a membership card to see if it is genuine. Shows no contact details. */
export default function VerifyPage() {
  const { memberNo } = useParams()
  const navigate = useNavigate()
  const [value, setValue] = useState(memberNo ?? '')
  const q = useQuery({ queryKey: ['verify', memberNo], queryFn: () => verifyApi.check(memberNo), enabled: !!memberNo, retry: false })
  const r = q.data
  const s = r?.found ? STATE[r.state] : null

  return (
    <>
      <SeoHead title="Verify membership" description="Check that a membership card number is genuine." />
      <PageHeader title="Verify membership" native="सदस्यता प्रमाणीकरण" subtitle="Enter the membership number printed on the card." crumbs={crumbs} />
      <Section>
        <div className="mx-auto flex w-full max-w-[520px] flex-col gap-6">
          <form noValidate className="flex flex-col gap-3 sm:flex-row sm:items-end"
            onSubmit={(e) => { e.preventDefault(); if (value.trim()) navigate(`/verify/${encodeURIComponent(value.trim())}`) }}>
            <TextField label="Membership number" value={value} onChange={(e) => setValue(e.target.value)} className="flex-1" />
            <Button type="submit" size="md">Check</Button>
          </form>

          {memberNo && q.isPending && <p role="status" className="text-muted">Checking...</p>}
          {q.isError && <p role="alert" className="font-semibold text-link">Could not check right now. Try again later.</p>}
          {r && !r.found && <p role="status" className="rounded-2xl border border-line bg-soft p-5">No member found with this number. Check the number and try again.</p>}
          {s && (
            <div role="status" className={cx('flex flex-col gap-2 rounded-2xl border-2 p-5', s.cls)}>
              <p className="font-head text-xl font-bold">{s.text}</p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                <dt className="text-muted">Name</dt><dd className="font-semibold">{r.name}</dd>
                <dt className="text-muted">Member no.</dt><dd className="font-semibold">{r.member_no}</dd>
                {r.branch && <><dt className="text-muted">Branch</dt><dd className="font-semibold">{r.branch}</dd></>}
                {r.expires_at && <><dt className="text-muted">Valid until</dt><dd className="font-semibold">{r.expires_at}</dd></>}
              </dl>
            </div>
          )}
        </div>
      </Section>
    </>
  )
}
