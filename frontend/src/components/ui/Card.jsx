import { Link } from 'react-router-dom'
import { cx } from '@/utils/cx'

const tones = { surface: 'bg-surface', bg: 'bg-bg' }

/** Bordered rounded card. Pass `to` to make the whole card a link with a hover lift. */
export default function Card({ to, tone = 'surface', className, children, as: Tag = 'div', ...rest }) {
  const cls = cx('rounded-[18px] border border-line', tones[tone], className)
  if (to) {
    return (
      <Link to={to} className={cx(cls, 'transition hover:-translate-y-1 hover:shadow-xl')} {...rest}>
        {children}
      </Link>
    )
  }
  return <Tag className={cls} {...rest}>{children}</Tag>
}
