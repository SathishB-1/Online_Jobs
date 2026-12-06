import { Link, Navigate, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { PageLoader } from '../ui/Spinner'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <PageLoader label="Verifying your session..." />
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <PageLoader label="Checking administrator access..." />
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-semibold text-slate-900">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            This area is reserved for authorized RemoteBridge administrators.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link to="/dashboard">
              <Button variant="primary">Go to Candidate Dashboard</Button>
            </Link>
            <Link to="/">
              <Button variant="outline">Back Home</Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return children
}

export function GuestOnlyRoute({ children }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <PageLoader label="Loading..." />
  }

  if (user) {
    const from = location.state?.from?.pathname
    const target = from || (isAdmin ? '/admin' : '/dashboard')
    return <Navigate to={target} replace />
  }

  return children
}
