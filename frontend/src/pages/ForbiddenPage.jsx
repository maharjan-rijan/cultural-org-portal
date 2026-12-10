import { Link } from 'react-router-dom'
import { useAuth } from '@/store/AuthContext'
import { homeFor } from '@/utils/roles'
import Button from '@/components/ui/Button'

export default function ForbiddenPage() {
  const { user } = useAuth()
  return (
    <main className="grid min-h-[70vh] place-items-center px-4 text-center">
      <div className="flex max-w-[440px] flex-col items-center gap-4">
        <p className="font-head text-6xl font-bold text-primary">403</p>
        <h1 className="font-head text-2xl font-bold">You do not have access to this page</h1>
        <p className="text-muted">Your role does not include this section. If you think this is a mistake, contact an administrator.</p>
        <div className="flex gap-3">
          <Button to={homeFor(user)} size="md">Go to my dashboard</Button>
          <Link to="/" className="inline-flex min-h-11 items-center font-bold text-link">Public site</Link>
        </div>
      </div>
    </main>
  )
}
