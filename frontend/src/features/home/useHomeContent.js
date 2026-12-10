import * as data from './homeData'

/**
 * Single place the HomePage reads its content from.
 * Later: replace with TanStack Query calls, e.g.
 *   const posts = useApiQuery(['posts', 'latest'], () => postsApi.latest(4))
 */
export function useHomeContent() {
  return data
}
