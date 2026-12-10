import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'
import SeoHead from '@/components/common/SeoHead'
import PageHeader from '@/components/common/PageHeader'
import Section from '@/components/common/Section'
import PhotoAlbums from '@/features/gallery/components/PhotoAlbums'
import VideoGrid from '@/features/gallery/components/VideoGrid'
import BookShelf from '@/features/gallery/components/BookShelf'
import { albums, books, videos } from '@/features/gallery/galleryData'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Gallery' }]
const tabs = ['Photos', 'Videos', 'Books']
const tabCls =
  'min-h-11 rounded-full border border-line bg-surface px-5 font-semibold ' +
  'data-selected:border-primary data-selected:bg-primary data-selected:text-on-primary'

export default function GalleryPage() {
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
            <TabPanel><PhotoAlbums albums={albums} /></TabPanel>
            <TabPanel><VideoGrid videos={videos} /></TabPanel>
            <TabPanel><BookShelf books={books} /></TabPanel>
          </TabPanels>
        </TabGroup>
      </Section>
    </>
  )
}
