import { useState, useEffect } from 'react'
import { useGetActivityQuery, useGetStaffQuery } from '../../store/redux/apiSlice.js'
import Icon from '../../utils/iconMap.jsx'
import timeAgo from '../../utils/timeAgo.js'
import {
  ACTION_META,
  formatExactTime,
  getActionPhrase,
  getModuleIcon,
  getModuleLabel,
} from './adminConstants.js'

const MODULE_OPTIONS = [
  { value: '', label: 'All modules' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'blog', label: 'Blog' },
  { value: 'jobs', label: 'Careers' },
  { value: 'applications', label: 'Applications' },
  { value: 'reviews', label: 'Reviews' },
  { value: 'staff', label: 'Staff' },
  { value: 'auth', label: 'Auth' },
]

const ACTION_OPTIONS = [
  { value: '', label: 'All actions' },
  { value: 'create', label: 'Create' },
  { value: 'update', label: 'Update' },
  { value: 'delete', label: 'Delete' },
  { value: 'status_change', label: 'Status change' },
  { value: 'permission_change', label: 'Permission change' },
  { value: 'login', label: 'Login' },
]

const formatChangeVal = (val) => {
  if (val === null || val === undefined || val === '') return '—'
  if (typeof val === 'boolean') return val ? 'Active' : 'Disabled'
  if (Array.isArray(val)) return val.join(', ') || '—'
  if (typeof val === 'object') return JSON.stringify(val)
  return String(val)
}

const ActivityChangesPanel = ({ changes, note }) => {
  const entries = changes ? Object.entries(changes) : []
  if (entries.length === 0 && !note) return null

  return (
    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-700/80 space-y-2 text-xs">
      {note && (
        <p className="text-gray-600 dark:text-gray-300">
          <span className="font-semibold text-slate-700 dark:text-gray-200">Note:</span> {note}
        </p>
      )}
      {entries.map(([key, val]) => {
        if (key === 'granted' && Array.isArray(val) && val.length > 0) {
          return (
            <div key={key} className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">Granted:</span>
              {val.map((perm) => (
                <span
                  key={perm}
                  className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 font-mono text-[11px]"
                >
                  +{perm}
                </span>
              ))}
            </div>
          )
        }
        if (key === 'revoked' && Array.isArray(val) && val.length > 0) {
          return (
            <div key={key} className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-red-700 dark:text-red-400">Revoked:</span>
              {val.map((perm) => (
                <span
                  key={perm}
                  className="px-2 py-0.5 rounded bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/30 font-mono text-[11px]"
                >
                  -{perm}
                </span>
              ))}
            </div>
          )
        }
        if (key === 'passwordReset' && val === true) {
          return (
            <div key={key} className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold">
              <Icon name="FaKey" className="text-[10px]" /> Password reset
            </div>
          )
        }
        if (val && typeof val === 'object' && val.changed === true) {
          return (
            <div key={key} className="text-gray-600 dark:text-gray-300">
              <span className="font-semibold text-slate-700 dark:text-gray-200 capitalize">{key}:</span>{' '}
              {key} edited
            </div>
          )
        }
        if (val && typeof val === 'object' && ('from' in val || 'to' in val)) {
          return (
            <div key={key} className="flex flex-wrap items-center gap-1.5 text-gray-600 dark:text-gray-300">
              <span className="font-semibold text-slate-700 dark:text-gray-200 capitalize">{key}:</span>
              <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 line-through">
                {formatChangeVal(val.from)}
              </span>
              <span aria-hidden="true">→</span>
              <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 font-semibold">
                {formatChangeVal(val.to)}
              </span>
            </div>
          )
        }
        if (Array.isArray(val) && val.length === 0) return null
        return (
          <div key={key} className="text-gray-600 dark:text-gray-300">
            <span className="font-semibold text-slate-700 dark:text-gray-200">{key}:</span>{' '}
            {formatChangeVal(val)}
          </div>
        )
      })}
    </div>
  )
}

const ActivitySkeleton = () => (
  <div className="space-y-3 animate-pulse">
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        className="h-20 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700"
      />
    ))}
  </div>
)

const ActivityTab = ({ actorFilter = '', onActorFilterChange }) => {
  const [module, setModule] = useState('')
  const [action, setAction] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [page, setPage] = useState(1)
  const [expandedIds, setExpandedIds] = useState({})

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(searchInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(t)
  }, [searchInput])

  useEffect(() => {
    setPage(1)
  }, [actorFilter])

  const { data: staffList = [] } = useGetStaffQuery()
  const { data, isLoading, isFetching, isError, refetch } = useGetActivityQuery({
    module,
    action,
    actor: actorFilter,
    from,
    to,
    q: debouncedQ,
    page,
    limit: 20,
  })

  const logs = data?.logs || []
  const total = data?.total ?? 0
  const pages = data?.pages ?? 1
  const currentPage = data?.page ?? page

  const hasFilters = Boolean(module || action || actorFilter || from || to || searchInput)

  const clearFilters = () => {
    setModule('')
    setAction('')
    onActorFilterChange?.('')
    setFrom('')
    setTo('')
    setSearchInput('')
    setDebouncedQ('')
    setPage(1)
  }

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 md:p-5 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <Icon name="FaSearch" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title or actor..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>

          <select
            value={module}
            onChange={(e) => {
              setModule(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by module"
            className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            {MODULE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={action}
            onChange={(e) => {
              setAction(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by action"
            className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            {ACTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={actorFilter}
            onChange={(e) => {
              onActorFilterChange?.(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by actor"
            className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            <option value="">All actors</option>
            <option value="admin">Admin (you)</option>
            {staffList.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.email})
              </option>
            ))}
          </select>

          <div className="flex items-center justify-end">
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 transition cursor-pointer"
              >
                Clear filters
              </button>
            ) : (
              <span className="text-xs text-gray-400 dark:text-slate-500">
                {total} total entries
              </span>
            )}
          </div>
        </div>

        {/* Date range row */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <span>From:</span>
            <input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value)
                setPage(1)
              }}
              className="px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-slate-800 dark:text-white"
            />
          </label>
          <label className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <span>To:</span>
            <input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value)
                setPage(1)
              }}
              className="px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-slate-800 dark:text-white"
            />
          </label>
          {hasFilters && (
            <span className="ml-auto text-gray-500 dark:text-gray-400">
              {total} matching {total === 1 ? 'entry' : 'entries'}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <ActivitySkeleton />
      ) : isError ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-10 text-center">
          <Icon name="FaXmark" className="text-3xl text-red-400 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-800 dark:text-white mb-1">
            Failed to load activity log
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Please try again.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer"
          >
            <Icon name="FaArrowsRotate" /> Retry
          </button>
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-14 text-center">
          <Icon name="FaClockRotateLeft" className="text-4xl text-gray-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-base font-bold text-slate-800 dark:text-white mb-1">
            No activity yet
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {hasFilters ? 'No entries match your current filters.' : 'Admin and staff actions will appear here.'}
          </p>
        </div>
      ) : (
        <div className={`space-y-3 transition-opacity ${isFetching ? 'opacity-70' : ''}`}>
          {logs.map((log) => {
            const actionMeta = ACTION_META[log.action] || {
              label: log.action,
              badgeClass: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-slate-700 dark:text-gray-300',
            }
            const actorIsAdmin = log.actor?.role === 'admin'
            const actorName = log.actor?.name || 'Unknown'
            const hasChanges =
              Boolean(log.note) ||
              (log.changes && Object.keys(log.changes).length > 0)
            const isExpanded = Boolean(expandedIds[log._id])

            return (
              <div
                key={log._id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 md:p-5 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-700/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon name={getModuleIcon(log.module)} className="text-sm" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-slate-800 dark:text-gray-100 leading-snug">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {actorName}
                        </span>{' '}
                        <span className="text-gray-600 dark:text-gray-300 italic">
                          {getActionPhrase(log.module, log.action)}
                        </span>{' '}
                        {log.targetTitle && (
                          <span className="font-semibold text-slate-900 dark:text-white">
                            &ldquo;{log.targetTitle}&rdquo;
                          </span>
                        )}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${actionMeta.badgeClass}`}>
                          {actionMeta.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-gray-300">
                          {getModuleLabel(log.module)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            actorIsAdmin
                              ? 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400'
                              : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {actorIsAdmin ? '👑 Admin' : '🧑‍💼 Staff'}
                        </span>
                        {log.note && !isExpanded && (
                          <span className="text-[11px] text-gray-500 dark:text-gray-400">
                            · {log.note}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className="text-left sm:text-right">
                      <p
                        title={formatExactTime(log.createdAt)}
                        className="text-xs font-semibold text-slate-700 dark:text-gray-200"
                      >
                        {timeAgo(log.createdAt)}
                      </p>
                      <p className="text-[11px] text-gray-400 dark:text-slate-500">
                        {formatExactTime(log.createdAt)}
                      </p>
                    </div>
                    {hasChanges && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(log._id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide details' : 'Details'}</span>
                        <Icon name={isExpanded ? 'FaChevronUp' : 'FaChevronDown'} className="text-[10px]" />
                      </button>
                    )}
                  </div>
                </div>

                {hasChanges && isExpanded && (
                  <ActivityChangesPanel changes={log.changes} note={log.note} />
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-between bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 px-5 py-3.5 text-xs">
          <span className="text-gray-500 dark:text-gray-400">
            Page <strong className="text-slate-900 dark:text-white">{currentPage}</strong> of{' '}
            <strong className="text-slate-900 dark:text-white">{pages}</strong> ({total} entries)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-600 font-semibold text-slate-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              <Icon name="FaChevronLeft" className="text-[10px]" /> Prev
            </button>
            <button
              type="button"
              disabled={currentPage >= pages}
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-600 font-semibold text-slate-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              Next <Icon name="FaChevronRight" className="text-[10px]" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ActivityTab
