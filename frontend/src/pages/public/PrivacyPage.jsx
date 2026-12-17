import { useQuery } from '@tanstack/react-query'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import RichText from '@/components/common/RichText'
import { hasHtml } from '@/utils/sanitizeHtml'
import { privacyApi } from '@/api/content'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Privacy policy' }]

/** Blank line = new paragraph. A line that starts with "## " is a heading. */
export function PolicyText({ text }) {
  const blocks = (text ?? '').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
  return blocks.map((b, i) => (b.startsWith('## ')
    ? <h2 key={i} className="mt-4 font-head text-2xl font-bold">{b.slice(3)}</h2>
    : <p key={i} className="whitespace-pre-line text-[17px] leading-[1.85] text-muted">{b}</p>))
}

export default function PrivacyPage() {
  const q = useQuery({ queryKey: ['privacy'], queryFn: privacyApi.get, staleTime: 60 * 1000 })
  const page = q.data
  return (
    <>
      <SeoHead title={page?.title ?? 'Privacy policy'} description="How we collect, use and protect your information." />
      <PageHeader title={page?.title ?? 'Privacy policy'} native="गोपनीयता नीति" subtitle={page?.updated_at ? `Last updated ${new Date(page.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : undefined} crumbs={crumbs} />
      <Section>
        <article className="mx-auto flex w-full max-w-[760px] flex-col gap-5">
          {q.isPending ? <p role="status" className="text-muted">Loading...</p>
            : page?.body ? (hasHtml(page.body) ? <RichText html={page.body} className="text-[17px] leading-[1.85] text-muted" /> : <PolicyText text={page.body} />)
            : <p className="text-muted">The privacy policy has not been published yet.</p>}
        </article>
      </Section>
    </>
  )
}
