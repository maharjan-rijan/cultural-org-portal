import { Link } from 'react-router-dom'
import { siteConfig } from '@/config/site'
import Container from '@/components/common/Container'
import Logo from '@/components/layout/Logo'

const columns = [
  {
    title: 'Explore',
    links: [
      { label: 'About us', to: '/about-us' },
      { label: 'Committee', to: '/committee' },
      { label: 'Branches', to: '/branches' },
      { label: 'Articles and blog', to: '/news' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Downloads', to: '/downloads' },
      { label: 'Photo and video gallery', to: '/gallery' },
      { label: 'Digital library', to: '/archive' },
      { label: 'Verify a letter', to: '/verify' },
    ],
  },
]

const linkCls = 'inline-flex min-h-10 items-center text-[#C5D3EE]'
const headCls = 'mb-2 text-sm font-normal uppercase tracking-widest text-[#9DBBFF]'

export default function Footer() {
  const { name, description, contact, socials } = siteConfig
  return (
    <footer className="bg-footer text-[#EAF1FF]">
      <Container className="flex flex-wrap gap-x-12 gap-y-8 pb-6 pt-[clamp(40px,6vw,64px)]">
        <div className="flex min-w-[280px] flex-[1.4_1_280px] flex-col gap-3.5">
          <div className="flex items-center gap-3">
            <Logo size={44} light />
            <span className="font-head text-xl font-bold">{name}</span>
          </div>
          <p className="max-w-[340px] text-[15px] leading-relaxed text-[#C5D3EE]">{description}</p>
        </div>

        {columns.map((col) => (
          <div key={col.title} className="flex min-w-[140px] flex-1 flex-col">
            <h3 className={headCls}>{col.title}</h3>
            {col.links.map((l) => (
              <Link key={l.label} to={l.to} className={linkCls}>{l.label}</Link>
            ))}
          </div>
        ))}

        <div className="flex min-w-[220px] flex-1 flex-col gap-2.5 text-[15px] text-[#C5D3EE]">
          <h3 className={headCls}>Contact</h3>
          <span>{contact.address}</span>
          <span>{contact.phone}</span>
          <span>{contact.email}</span>
          <span className="mt-1 flex gap-4 font-semibold text-[#EAF1FF]">
            {socials.map((s) => (
              <a key={s.label} href={s.href} className="inline-flex min-h-10 items-center">{s.label}</a>
            ))}
          </span>
        </div>
      </Container>

      <Container className="pb-7">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-sm text-[#A9B8D3]">
          <span>© {new Date().getFullYear()} {name}. All rights reserved.</span>
          <span className="flex gap-4">
            <Link to="/privacy" className="inline-flex min-h-10 items-center">Privacy policy</Link>
            <Link to="/terms" className="inline-flex min-h-10 items-center">Terms of use</Link>
          </span>
        </div>
      </Container>
    </footer>
  )
}
