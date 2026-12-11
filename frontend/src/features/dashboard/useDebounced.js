import { useEffect, useState } from 'react'

/** Returns value after it stopped changing for `delay` ms (so typing does not call the API on every key). */
export function useDebounced(value, delay = 350) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return v
}
