import { useQuery } from '@tanstack/react-query'
import { contentApi, aboutImagesApi } from '@/api/content'
import { committeeApi } from '@/api/committee'
import { toPost } from '@/features/content/toPost'
import { demoHeroSlides, demoGallery, demoAbout } from '@/features/home/demoPictures'

const STALE = 60 * 1000

/** Every picture of the published gallery albums, newest album first: [{ id, src, alt }]. */
const photosOfAlbums = (items) => items.flatMap((i) =>
  [i.image, ...(i.images ?? []).map((x) => x.url)].filter(Boolean).map((src, n) => ({ id: `${i.id}-${n}`, src, alt: i.title, caption: i.title })))

/**
 * Pictures for the home page. Real photos uploaded in the dashboard are used when they exist
 * (Gallery -> slider and gallery strip, News -> news cards, About us -> about picture, the chairperson's profile photo);
 * built-in demo pictures fill the gaps, so the page is never bare.
 */
export function useHomeImages() {
  const gallery = useQuery({ queryKey: ['content', 'gallery', 'home'], queryFn: () => contentApi.list('gallery', { per_page: 8 }), staleTime: STALE })
  const news = useQuery({ queryKey: ['content', 'news', 'home'], queryFn: () => contentApi.list('news', { per_page: 4 }), staleTime: STALE })
  const about = useQuery({ queryKey: ['about', 'images'], queryFn: aboutImagesApi.publicList, staleTime: STALE })
  const central = useQuery({ queryKey: ['committee', 'central'], queryFn: committeeApi.central, staleTime: STALE })

  const real = photosOfAlbums(gallery.data?.data ?? [])
  const heroReal = real.slice(0, 4)
  const strip = [...real.slice(0, 6), ...demoGallery].slice(0, 6)

  const bearers = central.data?.groups?.find((g) => g.key === 'office-bearers')?.members ?? []
  const chair = bearers.find((m) => /chairperson/i.test(m.position) && !/vice/i.test(m.position))

  return {
    heroSlides: heroReal.length ? heroReal : demoHeroSlides,
    gallery: strip,
    realNews: (news.data?.data ?? []).map(toPost),
    aboutImage: (about.data ?? [])[0]?.url ?? demoAbout,
    chairperson: chair ? { name: chair.name, photo: chair.photo } : null,
  }
}
