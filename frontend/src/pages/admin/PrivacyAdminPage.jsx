import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { privacyApi } from '@/api/content'
import { errorText } from '@/api/admin'
import DashHeader from '@/components/dashboard/DashHeader'
import TextField from '@/components/form/TextField'
import TextAreaField from '@/components/form/TextAreaField'
import Button from '@/components/ui/Button'

/** Admin and super admin: write or update the privacy policy shown at /privacy. */
export default function PrivacyAdminPage() {
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['privacy'], queryFn: privacyApi.get })
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => { if (q.data) { setTitle(q.data.title); setBody(q.data.body ?? '') } }, [q.data])

  const save = useMutation({
    mutationFn: () => privacyApi.save({ title, body }),
    onSuccess: () => { setSaved(true); qc.invalidateQueries({ queryKey: ['privacy'] }) },
  })

  return (
    <>
      <DashHeader title="Privacy policy" subtitle="Write or update the policy shown on the public Privacy policy page.">
        <Button size="md" variant="outline" to="/privacy">View page</Button>
      </DashHeader>
      {q.isPending ? <p role="status" className="text-muted">Loading...</p> : (
        <form className="flex max-w-[820px] flex-col gap-4" noValidate
          onSubmit={(e) => { e.preventDefault(); setSaved(false); save.mutate() }}>
          <TextField label="Title" value={title} onChange={(e) => { setSaved(false); setTitle(e.target.value) }} />
          <TextAreaField label="Policy text" rich rows={18} value={body} onChange={(e) => { setSaved(false); setBody(e.target.value) }}
            hint="Use the buttons for bold, italic and lists." />
          {save.isError && <p role="alert" className="font-semibold text-link">{errorText(save.error)}</p>}
          {saved && <p role="status" className="font-semibold text-link">Saved. The public page is updated.</p>}
          <div><Button type="submit" size="md" disabled={save.isPending || !title.trim()}>{save.isPending ? 'Saving...' : 'Save policy'}</Button></div>
        </form>
      )}
    </>
  )
}
