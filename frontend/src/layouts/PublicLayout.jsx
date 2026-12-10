import { Outlet } from 'react-router-dom'
import UtilityBar from '@/components/layout/UtilityBar'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import NewsTicker from '@/components/common/NewsTicker'
import { posts } from '@/features/news/newsData' // later: latest posts from the API

const headlines = posts.slice(0, 6).map((p) => ({ id: p.slug, title: p.title, to: `/news/${p.slug}` }))

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <UtilityBar />
      <Header />
      <NewsTicker items={headlines} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
