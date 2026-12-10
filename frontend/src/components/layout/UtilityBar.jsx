import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { todayAd, todayBs } from '@/utils/bsDate'
import LanguageSwitcher from '@/components/layout/LanguageSwitcher'
import ThemeToggle from '@/components/layout/ThemeToggle'
import Container from '@/components/common/Container'

/** Blue bar with BS/AD date, language, theme and login. */
export default function UtilityBar() {
  const { t } = useTranslation()
  const bs = useMemo(todayBs, [])
  const ad = useMemo(() => todayAd(), [])

  return (
    <div className="bg-band text-on-band">
      <Container className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13px]">
        <span>
          {t('today')} · {bs && <>{bs} &nbsp;|&nbsp; </>}{ad}
        </span>
        <div className="flex flex-wrap items-center">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link to="/login" className="inline-flex min-h-11 items-center pl-3 font-semibold">
            {t('nav.login')}
          </Link>
        </div>
      </Container>
    </div>
  )
}
