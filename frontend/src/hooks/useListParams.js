import { useSearchParams } from 'react-router-dom'

/**
 * Keeps list filters in the URL (?q=...&category=...&page=2) so links are shareable
 * and the Back button works.  const { values, page, setParams } = useListParams(['q', 'category'])
 */
export function useListParams(keys) {
  const [params, setSearchParams] = useSearchParams()

  const values = Object.fromEntries(keys.map((k) => [k, params.get(k) ?? '']))
  const page = Math.max(1, Number(params.get('page')) || 1)

  const setParams = (patch) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        Object.entries(patch).forEach(([k, v]) => (v === '' || v == null ? next.delete(k) : next.set(k, String(v))))
        if (!('page' in patch)) next.delete('page') // changing a filter returns to page 1
        return next
      },
      { replace: true },
    )

  return { values, page, setParams }
}
