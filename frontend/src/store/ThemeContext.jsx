import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// Display settings of this browser: theme (light, dark or follow the device), text size and reduced motion.
// They are kept in localStorage and applied to <html>. The Settings page in the dashboard changes them.
const ThemeContext = createContext({
  theme: 'light', preference: 'light', setTheme: () => {}, toggle: () => {},
  textSize: 'normal', setTextSize: () => {}, reduceMotion: false, setReduceMotion: () => {},
})
const KEYS = { theme: 'theme', size: 'text-size', motion: 'reduce-motion' }
export const TEXT_SIZES = { normal: '100%', large: '112.5%', larger: '125%' }

const read = (k) => { try { return localStorage.getItem(k) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, v) } catch { /* storage unavailable: the setting still applies for this visit */ } }
const systemDark = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(() => read(KEYS.theme) || 'light') // light | dark | system
  const [systemIsDark, setSystemIsDark] = useState(systemDark)
  const [textSize, setTextSizeState] = useState(() => (TEXT_SIZES[read(KEYS.size)] ? read(KEYS.size) : 'normal'))
  const [reduceMotion, setReduceMotionState] = useState(() => read(KEYS.motion) === '1')

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return undefined
    const on = (e) => setSystemIsDark(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const theme = preference === 'system' ? (systemIsDark ? 'dark' : 'light') : preference

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('theme-light', 'theme-dark')
    root.classList.add(`theme-${theme}`)
  }, [theme])
  useEffect(() => { document.documentElement.style.fontSize = TEXT_SIZES[textSize] }, [textSize])
  useEffect(() => { document.documentElement.classList.toggle('reduce-motion', reduceMotion) }, [reduceMotion])

  const setTheme = useCallback((t) => { setPreference(t); write(KEYS.theme, t) }, [])
  const toggle = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme])
  const setTextSize = useCallback((s) => { setTextSizeState(s); write(KEYS.size, s) }, [])
  const setReduceMotion = useCallback((v) => { setReduceMotionState(v); write(KEYS.motion, v ? '1' : '0') }, [])

  const value = useMemo(
    () => ({ theme, preference, setTheme, toggle, textSize, setTextSize, reduceMotion, setReduceMotion }),
    [theme, preference, setTheme, toggle, textSize, setTextSize, reduceMotion, setReduceMotion],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
