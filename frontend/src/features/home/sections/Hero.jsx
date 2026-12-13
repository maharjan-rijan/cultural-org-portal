import { Link } from 'react-router-dom'
import Container from '@/components/common/Container'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import MountainBackdrop from '@/components/common/MountainBackdrop'
import HeroSlider from '@/features/home/sections/HeroSlider'
import { useJoinLink } from '@/hooks/useJoinLink'
import { heroSlides } from '@/features/home/heroSlides'

export default function Hero({ content }) {
  const { welcome, title, tagline, text, notice } = content
  const join = useJoinLink()
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-sky-top to-sky-bottom">
      <MountainBackdrop />
      <Container className="relative grid items-center gap-10 pb-[clamp(120px,16vw,220px)] pt-[clamp(40px,7vw,88px)] lg:grid-cols-[1.15fr_.85fr]">
        <div className="flex min-w-0 flex-col gap-[22px]">
          <span className="self-start rounded-full border border-line bg-soft px-3.5 py-1.5 text-sm font-semibold text-link">
            {welcome}
          </span>
          <h1 className="font-head text-[clamp(36px,6vw,64px)] font-bold leading-[1.08] tracking-tight">{title}</h1>
          <p className="font-deva text-[clamp(20px,2.4vw,26px)] font-bold leading-snug text-link">{tagline}</p>
          <p className="max-w-[540px] text-lg leading-relaxed text-muted">{text}</p>

          <div className="mt-1.5 flex flex-wrap gap-3">
            {join && (
              <Button to={join.to} icon={<Icon name="arrowRight" size={20} strokeWidth={2} />}>
                {join.label}
              </Button>
            )}
            <Button to="/culture" variant="outline">Explore our culture</Button>
          </div>

          <Link to={notice.to} className="mt-2.5 flex items-center gap-3 rounded-[14px] border border-line bg-surface px-4 py-3 text-[15px]">
            <span className="shrink-0 rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-on-primary">
              {notice.label}
            </span>
            <span>
              {notice.text} <span className="font-semibold text-link">Read more</span>
            </span>
          </Link>
        </div>

        <div className="flex min-w-0 justify-center">
          <HeroSlider slides={heroSlides} />
        </div>
      </Container>
    </section>
  )
}
