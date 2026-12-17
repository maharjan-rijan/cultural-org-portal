import { Radio, RadioGroup, Switch } from '@headlessui/react'
import DashHeader from '@/components/dashboard/DashHeader'
import Panel from '@/components/dashboard/Panel'
import { useTheme } from '@/store/ThemeContext'
import { LANGS, getLang, setLang } from '@/lib/googleTranslate'
import { cx } from '@/utils/cx'

const THEMES = [
  { value: 'light', label: 'Light', hint: 'Bright background' },
  { value: 'dark', label: 'Dark', hint: 'Easier on the eyes at night' },
  { value: 'system', label: 'Device', hint: 'Follow this device' },
]
const SIZES = [
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Large' },
  { value: 'larger', label: 'Extra large' },
]

const choice = 'flex min-h-14 cursor-pointer flex-col justify-center rounded-xl border border-line bg-surface px-4 py-2 data-checked:border-primary data-checked:ring-2 data-checked:ring-primary data-focus:outline-2 data-focus:outline-accent'

function Group({ title, text, children }) {
  return (
    <Panel title={title}>
      {text && <p className="mb-4 text-muted">{text}</p>}
      {children}
    </Panel>
  )
}

/** Settings for every signed-in person (all dashboard roles). Saved in this browser only. */
export default function SettingsPage() {
  const { preference, setTheme, textSize, setTextSize, reduceMotion, setReduceMotion } = useTheme()
  const lang = getLang()

  return (
    <>
      <DashHeader title="Settings" subtitle="Choose how the website looks for you. These settings are saved on this device." />
      <div className="grid max-w-[760px] gap-5">
        <Group title="Theme" text="Pick light or dark, or let the device decide.">
          <RadioGroup value={preference} onChange={setTheme} aria-label="Theme" className="grid gap-3 sm:grid-cols-3">
            {THEMES.map((t) => (
              <Radio key={t.value} value={t.value} className={choice}>
                <span className="font-bold">{t.label}</span>
                <span className="text-sm text-muted">{t.hint}</span>
              </Radio>
            ))}
          </RadioGroup>
        </Group>

        <Group title="Language" text="The page is translated by Google. The page reloads when you change it.">
          <RadioGroup value={lang} onChange={setLang} aria-label="Language" className="grid gap-3 sm:grid-cols-2" translate="no">
            {LANGS.map((l) => (
              <Radio key={l.code} value={l.code} lang={l.code} className={choice}>
                <span className="font-bold">{l.name}</span>
              </Radio>
            ))}
          </RadioGroup>
        </Group>

        <Group title="Text size" text="Make all text larger if it is hard to read.">
          <RadioGroup value={textSize} onChange={setTextSize} aria-label="Text size" className="grid gap-3 sm:grid-cols-3">
            {SIZES.map((s) => (
              <Radio key={s.value} value={s.value} className={choice}><span className="font-bold">{s.label}</span></Radio>
            ))}
          </RadioGroup>
        </Group>

        <Group title="Motion">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-bold" id="motion-label">Reduce motion</p>
              <p className="text-sm text-muted">Turn off sliding and fading effects.</p>
            </div>
            <Switch checked={reduceMotion} onChange={setReduceMotion} aria-labelledby="motion-label"
              className={cx('relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border border-line transition', reduceMotion ? 'bg-primary' : 'bg-soft')}>
              <span aria-hidden="true" className={cx('inline-block h-6 w-6 rounded-full bg-white shadow transition', reduceMotion ? 'translate-x-7' : 'translate-x-1')} />
            </Switch>
          </div>
        </Group>
      </div>
    </>
  )
}
