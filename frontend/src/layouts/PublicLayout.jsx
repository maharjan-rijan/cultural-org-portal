import { Outlet } from 'react-router-dom'
import UtilityBar from '@/components/layout/UtilityBar'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import NewsTicker from '@/components/common/NewsTicker'
import { useLatestBar } from '@/features/news/useLatestBar'

export default function PublicLayout() {
  const { items } = useLatestBar()
  return (
    <div className="flex min-h-screen flex-col">
      <UtilityBar />
      <Header />
      <NewsTicker items={items} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
