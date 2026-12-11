import { useMemo } from 'react'
import { useGetActivitySummaryQuery, useGetStaffQuery } from '../../store/redux/apiSlice.js'
import Icon from '../../utils/iconMap.jsx'
import UserAvatar from '../../common/UserAvatar.jsx'
import timeAgo from '../../utils/timeAgo.js'
import { formatExactTime, getModuleLabel } from './adminConstants.js'

const StatCard = ({ label, value, sub, icon, accent }) => (
  <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {label}
        </p>
        <p className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white mt-1.5">
          {value}
        </p>
        {sub && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
        <Icon name={icon} className="text-base" />
      </div>
    </div>
  </div>
)

const OverviewSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-28 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="h-64 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700" />
      <div className="h-64 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700" />
    </div>
  </div>
)

const OverviewTab = ({ onSelectActor }) => {
  const tzOffset = useMemo(() => new Date().getTimezoneOffset(), [])
  const {
    data: summary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
    refetch: refetchSummary,
  } = useGetActivitySummaryQuery({ days: 30, tzOffset })

  const { data: staffList = [], isLoading: isStaffLoading } = useGetStaffQuery()

  const activeStaffCount = staffList.filter((s) => s.isActive).length
  const totalStaffCount = staffList.length

  // Pivot byModule into module -> { create, update, delete, status_change, other, total }
  const moduleRows = useMemo(() => {
    const map = new Map()
    ;(summary?.byModule || []).forEach(({ module, action, count }) => {
      if (!map.has(module)) {
        map.set(module, {
          module,
          create: 0,
          update: 0,
          delete: 0,
          status_change: 0,
          other: 0,
          total: 0,
        })
      }
      const row = map.get(module)
      if (action in row) {
        row[action] += count
      } else {
        row.other += count
      }
      row.total += count
    })
    return Array.from(map.values()).sort((a, b) => b.total - a.total)
  }, [summary])

  const maxModuleTotal = useMemo(
    () => Math.max(1, ...moduleRows.map((r) => r.total)),
    [moduleRows],
  )

  if (isSummaryLoading || isStaffLoading) {
    return <OverviewSkeleton />
  }

  if (isSummaryError) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-10 text-center">
        <Icon name="FaXmark" className="text-3xl text-red-400 mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-800 dark:text-white mb-1">
          Failed to load activity overview
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          Please check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => refetchSummary()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer"
        >
          <Icon name="FaArrowsRotate" /> Retry
        </button>
      </div>
    )
  }

  const totals = summary?.totals || { today: 0, last7Days: 0, last30Days: 0 }
  const actors = summary?.byActor || []

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Staff"
          value={`${activeStaffCount} / ${totalStaffCount}`}
          sub={totalStaffCount === 0 ? 'No staff accounts yet' : `${totalStaffCount - activeStaffCount} disabled`}
          icon="FaUsers"
          accent="bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
        />
        <StatCard
          label="Actions Today"
          value={totals.today ?? 0}
          sub="Since midnight local time"
          icon="FaClockRotateLeft"
          accent="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
        />
        <StatCard
          label="Last 7 Days"
          value={totals.last7Days ?? 0}
          sub="Weekly team output"
          icon="FaChartLine"
          accent="bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400"
        />
        <StatCard
          label="Last 30 Days"
          value={totals.last30Days ?? 0}
          sub="Monthly activity total"
          icon="FaGaugeHigh"
          accent="bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
        />
      </div>

      {/* Breakdown + Team activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity by module */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 md:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Activity by module
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Last {summary?.days ?? 30} days breakdown
              </p>
            </div>
          </div>

          {moduleRows.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
              No module activity recorded yet.
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-slate-700 text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      <th className="py-2.5 pr-3 font-semibold">Module</th>
                      <th className="py-2.5 px-2 font-semibold text-right">Create</th>
                      <th className="py-2.5 px-2 font-semibold text-right">Update</th>
                      <th className="py-2.5 px-2 font-semibold text-right">Delete</th>
                      <th className="py-2.5 px-2 font-semibold text-right">Status</th>
                      <th className="py-2.5 pl-3 font-semibold text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-700/60">
                    {moduleRows.map((row) => (
                      <tr key={row.module}>
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-slate-800 dark:text-gray-200">
                            {getModuleLabel(row.module)}
                          </div>
                          <div className="mt-1 h-1.5 w-24 rounded-full bg-gray-100 dark:bg-slate-700 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500"
                              style={{ width: `${Math.round((row.total / maxModuleTotal) * 100)}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-2 text-right text-emerald-600 dark:text-emerald-400 font-semibold">{row.create}</td>
                        <td className="py-3 px-2 text-right text-blue-600 dark:text-blue-400 font-semibold">{row.update}</td>
                        <td className="py-3 px-2 text-right text-red-600 dark:text-red-400 font-semibold">{row.delete}</td>
                        <td className="py-3 px-2 text-right text-amber-600 dark:text-amber-400 font-semibold">{row.status_change}</td>
                        <td className="py-3 pl-3 text-right font-bold text-slate-900 dark:text-white">{row.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="sm:hidden space-y-3">
                {moduleRows.map((row) => (
                  <div
                    key={row.module}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-gray-100 dark:border-slate-700/60"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {getModuleLabel(row.module)}
                      </span>
                      <span className="text-xs font-bold text-slate-700 dark:text-gray-200">
                        {row.total} total
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                        Create {row.create}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400">
                        Update {row.update}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-400">
                        Delete {row.delete}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400">
                        Status {row.status_change}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Team activity */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 md:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Team activity
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Click a team member to view their activity log
              </p>
            </div>
          </div>

          {actors.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
              No team activity yet.
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-slate-700/60">
              {actors.map((actor) => {
                const actorId = actor.role === 'admin' ? 'admin' : actor.id
                const isAdminActor = actor.role === 'admin'
                const modEntries = Object.entries(actor.modules || {}).filter(([, v]) => v > 0)

                return (
                  <button
                    key={actorId || actor.name}
                    type="button"
                    onClick={() => onSelectActor(actorId)}
                    className="w-full text-left py-3.5 px-2 -mx-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition flex items-start justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <UserAvatar name={actor.name} size="sm" isAdmin={isAdminActor} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {actor.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              isAdminActor
                                ? 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400'
                                : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {isAdminActor ? '👑 Admin' : '🧑‍💼 Staff'}
                          </span>
                        </div>

                        {modEntries.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {modEntries.map(([mod, count]) => (
                              <span
                                key={mod}
                                className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-gray-100 dark:bg-slate-700 text-slate-700 dark:text-gray-300"
                              >
                                {getModuleLabel(mod)} {count}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {actor.total}
                      </p>
                      {actor.lastActionAt && (
                        <p
                          title={formatExactTime(actor.lastActionAt)}
                          className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5"
                        >
                          {timeAgo(actor.lastActionAt)}
                        </p>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OverviewTab
