import { useEffect, useState } from 'react'
import { useGetUsersQuery } from '../../store/redux/apiSlice.js'
import Icon from '../../utils/iconMap.jsx'
import UserAvatar from '../../common/UserAvatar.jsx'
import timeAgo from '../../utils/timeAgo.js'
import { formatExactTime } from './adminConstants.js'

const UsersTab = () => {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  // typing ke 400ms baad search chalega
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput.trim()); setPage(1) }, 400)
    return () => clearTimeout(t)
  }, [searchInput])

  const { data, isLoading, isFetching, isError, refetch } = useGetUsersQuery(
    { search, page, limit: 20 },
    { refetchOnMountOrArgChange: true }
  )
  const users = data?.users || []

  if (isError) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-10 text-center">
        <p className="text-sm font-semibold text-slate-800 dark:text-white mb-4">Failed to load users</p>
        <button type="button" onClick={refetch}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer">
          <Icon name="FaArrowsRotate" /> Retry
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Registered Users</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {data?.totalAll ?? 0} user{data?.totalAll === 1 ? '' : 's'} registered
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Icon name="FaMagnifyingGlass" className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900/60 border border-gray-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6 space-y-4 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 rounded-xl bg-gray-100 dark:bg-slate-700/60" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-14 text-center">
          <Icon name="FaUsers" className="text-4xl text-gray-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-base font-bold text-slate-800 dark:text-white">
            {search ? 'No users match your search' : 'No users registered yet'}
          </p>
        </div>
      ) : (
        <div className={`bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden shadow-sm transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-bold text-slate-500 dark:text-gray-400 border-b border-gray-100 dark:border-slate-700">
                <tr>
                  <th className="px-5 py-3.5">#</th>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700/60">
                {users.map((u, i) => (
                  <tr key={u._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-700/20 transition-colors">
                    <td className="px-5 py-3.5 text-xs text-gray-500 dark:text-gray-400">{(page - 1) * 20 + i + 1}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={u.name} size="sm" />
                        <p className="font-bold text-slate-900 dark:text-white truncate">{u.name}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-600 dark:text-gray-300">{u.email}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">
                      <span title={formatExactTime(u.createdAt)}>{timeAgo(u.createdAt)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data?.pages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 dark:border-slate-700 text-xs text-gray-500 dark:text-gray-400">
              <span>Page {data.page} of {data.pages} · {data.total} users</span>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 font-semibold disabled:opacity-40 cursor-pointer">Prev</button>
                <button type="button" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 font-semibold disabled:opacity-40 cursor-pointer">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default UsersTab
