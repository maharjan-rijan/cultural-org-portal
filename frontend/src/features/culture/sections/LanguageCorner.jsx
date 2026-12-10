import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import { phrases } from '@/features/culture/cultureData'

export default function LanguageCorner() {
  return (
    <Section id="phrases" tone="surface" className="scroll-mt-4" innerClassName="flex flex-col gap-10">
      <SectionHeading eyebrow="भाषा कुना · Language corner" title="Learn a few words" />
      <div className="overflow-x-auto rounded-2xl border border-line bg-bg">
        <table className="w-full min-w-[480px] text-left">
          <caption className="sr-only">Common phrases</caption>
          <thead className="bg-soft text-sm">
            <tr>{['English', 'In our language', 'Pronunciation'].map((h) => <th key={h} scope="col" className="px-5 py-3 font-bold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {phrases.map((p) => (
              <tr key={p.en} className="border-t border-line">
                <th scope="row" className="px-5 py-3.5 font-semibold">{p.en}</th>
                <td className="px-5 py-3.5 font-deva text-lg">{p.native}</td>
                <td className="px-5 py-3.5 text-muted">{p.roman}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  )
}
