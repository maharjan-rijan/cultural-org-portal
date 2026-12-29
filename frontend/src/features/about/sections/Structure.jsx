import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import RichInline from '../../../components/common/RichInline'
import RichText from '../../../components/common/RichText'

export default function Structure({ content }) {
  return (
    <Section innerClassName="flex flex-col gap-8">
      <SectionHeading eyebrow="संरचना · How we are organized" title="From the center to the ward" />
      <div className="grid gap-10 lg:grid-cols-[1.1fr_.9fr]">
        <ol className="flex flex-col gap-3">
          {content.levels.map((l, i) => (
            <li
              key={i}
              className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-5"
              style={{ marginLeft: `${i * 12}px` }}
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-band font-head text-lg font-bold text-on-band">
                {l.step ?? i + 1}
              </span>
              <div>
                <h3 className="font-head text-lg font-bold"><RichInline html={l.title} /></h3>
                <RichText html={l.text} className="text-[15px] leading-relaxed text-muted" />
              </div>
            </li>
          ))}
        </ol>

        <div>
          <h3 className="mb-4 font-head text-xl font-bold">Wings and affiliates</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {content.wings.map((w, i) => (
              <li key={i} className="rounded-2xl border border-line border-t-[5px] border-t-primary bg-surface p-4">
                <div className="font-bold"><RichInline html={w.title} /></div>
                <RichText html={w.text} className="mt-1 text-sm leading-relaxed text-muted" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
