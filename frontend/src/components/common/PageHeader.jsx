import Container from '@/components/common/Container'
import Breadcrumbs from '@/components/common/Breadcrumbs'
import MountainBackdrop from '@/components/common/MountainBackdrop'

/** Banner used at the top of every inner page (About, Committee, News...). */
export default function PageHeader({ title, native, subtitle, crumbs = [] }) {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-sky-top to-sky-bottom">
      <MountainBackdrop />
      <Container className="relative flex flex-col gap-4 pb-[clamp(100px,13vw,180px)] pt-[clamp(28px,5vw,56px)]">
        {crumbs.length > 0 && <Breadcrumbs items={crumbs} />}
        <h1 className="font-head text-[clamp(34px,5.5vw,56px)] font-bold leading-[1.1] tracking-tight">{title}</h1>
        {native && <p className="font-deva text-[clamp(18px,2.2vw,24px)] font-bold text-link">{native}</p>}
        {subtitle && <p className="max-w-[620px] text-lg leading-relaxed text-muted">{subtitle}</p>}
      </Container>
    </section>
  )
}
