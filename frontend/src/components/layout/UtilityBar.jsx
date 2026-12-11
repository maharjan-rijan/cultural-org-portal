import { useMemo } from 'react'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/store/AuthContext'
import { homeFor } from '@/utils/roles'
import { todayAd, todayBs } from '@/utils/bsDate'
import { todayNs } from '@/utils/nepalSambat'
import Container from '@/components/common/Container'
import Avatar from '@/components/common/Avatar'
import LanguageSwitcher from '@/components/layout/LanguageSwitcher'
import ThemeToggle from '@/components/layout/ThemeToggle'

const itemCls = 'flex min-h-11 w-full items-center px-4 text-left text-ink data-focus:bg-soft'

/** Blue bar with BS / NS / AD dates, language, theme and the member login (or the signed-in user). */
export default function UtilityBar() {
  const { t } = useTranslation()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const bs = useMemo(todayBs, [])
  const ns = useMemo(() => todayNs(), [])
  const ad = useMemo(() => todayAd(), [])

  const logout = async () => { await signOut(); navigate('/', { replace: true }) }

  return (
    <div className="bg-band text-on-band">
      <Container className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1 text-[13px]">
        {/* Dates are numbers and names that must not be machine-translated */}
        <p translate="no" className="flex flex-wrap items-center gap-x-2">
          <span>{t('today')}</span>
          <span aria-hidden="true">·</span>
          {bs && <span>{bs} BS</span>}
          {ns && <><span aria-hidden="true" className="opacity-60">|</span><span>{ns}</span></>}
          <span aria-hidden="true" className="opacity-60">|</span>
          <span>{ad}</span>
        </p>

        <div className="flex flex-wrap items-center">
          <LanguageSwitcher />
          <ThemeToggle />

          {user ? (
            <Menu as="div" className="relative ml-2">
              <MenuButton className="flex min-h-11 items-center gap-2 rounded-full px-2 font-semibold">
                <Avatar src={user.avatar_url} name={user.name} size={28} className="ring-2 ring-white/60" />
                <span translate="no" className="max-w-[140px] truncate">{user.name}</span>
              </MenuButton>
              <MenuItems anchor="bottom end" className="z-50 w-56 rounded-2xl border border-line bg-surface py-2 shadow-xl [--anchor-gap:4px] focus:outline-none">
                <MenuItem><Link to={homeFor(user)} className={itemCls}>Dashboard</Link></MenuItem>
                <MenuItem><Link to="/member/profile" className={itemCls}>My profile</Link></MenuItem>
                <MenuItem><button type="button" onClick={logout} className={itemCls}>Sign out</button></MenuItem>
              </MenuItems>
            </Menu>
          ) : (
            <Link to="/login" className="inline-flex min-h-11 items-center pl-3 font-semibold">{t('nav.login')}</Link>
          )}
        </div>
      </Container>
    </div>
  )
}
