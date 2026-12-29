import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ShieldAlert } from 'lucide-react'

export function UnauthorizedPage() {
  return (
    <div className="container py-20 flex flex-col items-center text-center space-y-6">
      <div className="rounded-full bg-red-50 p-4 text-red-600">
        <ShieldAlert className="h-10 w-10" />
      </div>
      <div className="space-y-2 max-w-md">
        <h1 className="text-2xl font-semibold text-slate-900">Access denied</h1>
        <p className="text-slate-600">
          You don&apos;t have permission to view that page. Sign in with an authorized admin account or return home.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Link to="/admin/login">
          <Button>Admin sign in</Button>
        </Link>
        <Link to="/login">
          <Button variant="outline">Student login</Button>
        </Link>
        <Link to="/">
          <Button variant="outline">Back to home</Button>
        </Link>
      </div>
    </div>
  )
}
