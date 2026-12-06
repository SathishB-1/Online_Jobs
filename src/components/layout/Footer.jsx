import { Link } from 'react-router-dom'
import { BrandLogo } from '../BrandLogo'

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo size="sm" />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
              RemoteBridge connects global talent with curated remote-first
              companies. Browse open roles freely and express interest with one
              structured profile.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Explore
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/jobs" className="hover:text-indigo-600 transition-colors">
                  Remote Jobs
                </Link>
              </li>
              <li>
                <Link to="/companies" className="hover:text-indigo-600 transition-colors">
                  Company Directory
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Account
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/login" className="hover:text-indigo-600 transition-colors">
                  Candidate Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-indigo-600 transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} RemoteBridge. All rights reserved.</p>
          <p>Curated remote opportunities &bull; No third-party referrals</p>
        </div>
      </div>
    </footer>
  )
}
