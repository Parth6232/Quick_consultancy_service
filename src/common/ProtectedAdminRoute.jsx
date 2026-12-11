import { Link, Navigate } from 'react-router-dom'
import usePermissions from '../hooks/usePermissions.js'
import Icon from '../utils/iconMap.jsx'

const ProtectedAdminRoute = ({ children, permission, anyOf, superAdminOnly = false }) => {
  const { user, isSuperAdmin, isStaff, can, canAny } = usePermissions()

  if (!user || (!isSuperAdmin && !isStaff)) {
    return <Navigate to="/admin-login" replace />
  }

  let allowed = true
  if (superAdminOnly) {
    allowed = isSuperAdmin
  } else if (permission) {
    allowed = can(permission[0], permission[1])
  } else if (anyOf) {
    allowed = canAny(anyOf)
  }

  if (!allowed) {
    return (
      <section className="min-h-[75vh] py-16 px-4 flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="max-w-md w-full bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 flex items-center justify-center text-red-600 dark:text-red-400">
            <Icon name="FaLock" className="text-xl" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
            Access denied
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            You don&apos;t have permission to access this page. Contact your administrator if you need access.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-glossy transition active:scale-95"
          >
            <Icon name="FaArrowLeft" className="text-xs" />
            Back to home
          </Link>
        </div>
      </section>
    )
  }

  return children
}

export default ProtectedAdminRoute
