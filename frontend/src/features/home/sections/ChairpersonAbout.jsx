import Section from '../../../components/common/Section'
import SectionHeading from '../../../components/common/SectionHeading'
import Button from '../../../components/ui/Button'
import PictureSlot from '../../../components/common/PictureSlot'

export default function ChairpersonAbout({ chairperson, about, aboutImage }) {
  return (
    <Section tone="band" innerClassName="grid items-center gap-10 lg:grid-cols-2">
      <figure className="m-0 flex min-w-0 flex-col gap-[22px] rounded-3xl border border-white/20 bg-white/10 p-[clamp(24px,4vw,40px)]">
        <svg width="44" height="36" viewBox="0 0 44 36" aria-hidden="true">
          <path
            d="M0 36V18C0 8 5 2 15 0l2 5c-5 2-7 5-7 9h7v22zM24 36V18c0-10 5-16 15-18l2 5c-5 2-7 5-7 9h7v22z"
            style={{ fill: 'var(--band-accent)' }}
          />
        </svg>
        <blockquote className="m-0 font-head text-[clamp(20px,2.6vw,26px)] font-semibold leading-normal">
          {chairperson.quote}
        </blockquote>
        <figcaption className="flex items-center gap-3.5">
          {chairperson.photo ? (
            <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-band-accent">
              <PictureSlot src={chairperson.photo} alt={chairperson.name} label="" />
            </span>
          ) : (
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-band-accent font-head text-xl font-bold text-band">
              {chairperson.initials}
            </span>
          )}
          <span className="flex flex-col">
            <span className="font-bold">{chairperson.name}</span>
            <span className="text-sm opacity-85">{chairperson.role}</span>
          </span>
        </figcaption>
      </figure>

      <div className="flex min-w-0 flex-col gap-[18px]">
        {aboutImage && (
          <div className="aspect-[16/9] overflow-hidden rounded-3xl border border-white/20">
            <PictureSlot src={aboutImage} alt="" label="" />
          </div>
        )}
        <SectionHeading eyebrow={about.eyebrow} title={about.title} onBand />
        <p className="text-[17px] leading-[1.7] opacity-90">{about.text}</p>
        <ul className="flex flex-col gap-2.5 text-base">
          {about.points.map((p) => (
            <li key={p} className="flex items-start gap-2.5">
              <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-band-accent" />
              {p}
            </li>
          ))}
        </ul>
        <Button to="/about" variant="band" size="md" className="self-start">Read our story</Button>
      </div>
    </Section>
  )
}
