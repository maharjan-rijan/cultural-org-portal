import { cx } from '@/utils/cx'

export default function Container({ className, children, as: Tag = 'div' }) {
  return <Tag className={cx('mx-auto w-full max-w-[1200px] px-[clamp(16px,4vw,32px)]', className)}>{children}</Tag>
}
