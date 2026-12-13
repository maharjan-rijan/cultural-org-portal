import { useRef } from 'react'
import Button from '@/components/ui/Button'
import ApplicationSheet from '@/features/forms/ApplicationSheet'
import { forms } from '@/features/forms/formsConfig'
import { printSheet, valuesFromApplication } from '@/features/forms/reviewUtils'

/** "Download form" for a stored application. The sheet is built off-screen and printed (choose Save as PDF). */
export default function DownloadFormButton({ application: a, kind }) {
  const ref = useRef(null)
  if (!a) return null
  const form = forms[kind]
  return (
    <>
      <Button size="md" variant="outline" onClick={() => printSheet(ref.current, `${form.title} ${a.reference ?? ''}`.trim())}>Download form</Button>
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', top: 0, width: '210mm' }}>
        <ApplicationSheet ref={ref} form={form} values={valuesFromApplication(a, kind)} appNo={a.reference}
          branchLabel={a.branch ? `${a.branch.name}${a.branch.district ? ` (${a.branch.district})` : ''}` : ''}
          photoUrl={a.photo_url} sealLabel={kind === 'executive' ? 'Central Office Seal' : 'Branch Office Seal'} />
      </div>
    </>
  )
}
