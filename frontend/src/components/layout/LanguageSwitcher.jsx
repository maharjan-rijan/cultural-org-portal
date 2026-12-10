import { LANGS, getLang, setLang } from '@/lib/googleTranslate'
import { cx } from '@/utils/cx'

/** ने / EN / नेभा: translates the whole page with Google Translate. */
export default function LanguageSwitcher() {
  const current = getLang()

  return (
    <div role="group" aria-label="Language" translate="no" className="flex items-center gap-0.5">
      {LANGS.map(({ code, label, name }) => {
        const active = current === code
        return (
          <button
            key={code}
            type="button"
            lang={code}
            title={name}
            aria-label={name}
            aria-pressed={active}
            onClick={() => setLang(code)}
            className={cx(
              'min-h-11 min-w-11 border-b-2 px-2.5 text-[13px]',
              active ? 'border-band-accent font-bold text-band-accent' : 'border-transparent text-on-band',
            )}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
