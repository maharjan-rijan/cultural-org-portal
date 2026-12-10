import { cx } from '@/utils/cx'
import Container from '@/components/common/Container'

const tones = {
  default: '',
  surface: 'bg-surface border-y border-line',
  band: 'bg-band text-on-band',
}

/** Page section with consistent vertical rhythm. */
export default function Section({ tone = 'default', className, innerClassName, children, ...rest }) {
  return (
    <section className={cx(tones[tone], className)} {...rest}>
      <Container className={cx('py-[clamp(48px,7vw,80px)]', innerClassName)}>{children}</Container>
    </section>
  )
}
