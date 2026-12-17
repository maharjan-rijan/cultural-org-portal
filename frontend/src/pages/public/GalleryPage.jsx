import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import PhotoAlbums from '@/features/gallery/components/PhotoAlbums'
import VideoGrid from '@/features/gallery/components/VideoGrid'
import BookShelf from '@/features/gallery/components/BookShelf'
import { useQuery } from '@tanstack/react-query'
import EmptyState from '@/components/ui/EmptyState'
import { contentApi } from '@/api/content'
import { books, videos } from '@/features/gallery/galleryData'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Gallery' }]
const tabs = ['Photos', 'Videos', 'Books']
const tabCls =
  'min-h-11 rounded-full border border-line bg-surface px-5 font-semibold ' +
  'data-selected:border-primary data-selected:bg-primary data-selected:text-on-primary'

/** Albums come from the dashboard (Gallery). An album is shown with its cover photo. */
const toAlbum = (i) => {
  const srcs = [i.image, ...(i.images ?? []).map((x) => x.url)].filter(Boolean)
  const photos = srcs.length ? srcs.map((src, n) => ({ id: `${i.id}-${n}`, src, alt: i.title })) : [{ id: `${i.id}-0`, src: null, alt: i.title }]
  return { id: i.id, title: i.title, date: i.date_label ?? '', cover: srcs[0] ?? null, count: srcs.length, photos }
}

export default function GalleryPage() {
  const list = useQuery({ queryKey: ['content', 'gallery', 'public'], queryFn: () => contentApi.list('gallery', { per_page: 48 }) })
  const albums = (list.data?.data ?? []).map(toAlbum)
  return (
    <>
      <SeoHead title="Gallery" description="Photos, videos and books from our events and archives." />
      <PageHeader title="Gallery" native="ग्यालरी" subtitle="Photos, videos and books from our events and archives." crumbs={crumbs} />

      <Section>
        <TabGroup>
          <TabList className="mb-8 flex flex-wrap gap-2">
            {tabs.map((t) => <Tab key={t} className={tabCls}>{t}</Tab>)}
          </TabList>
          <TabPanels>
            <TabPanel>
              {list.isPending ? <p role="status" className="text-muted">Loading...</p>
                : albums.length ? <PhotoAlbums albums={albums} />
                : <EmptyState title="No albums yet" text="Photo albums will appear here once they are published." />}
            </TabPanel>
            <TabPanel><VideoGrid videos={videos} /></TabPanel>
            <TabPanel><BookShelf books={books} /></TabPanel>
          </TabPanels>
        </TabGroup>
      </Section>
    </>
  )
}
