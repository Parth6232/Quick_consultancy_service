import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  useGetPermissionsCatalogQuery,
  useGetStaffQuery,
  useUpdateStaffMutation,
} from '../../store/redux/apiSlice.js'
import Icon from '../../utils/iconMap.jsx'
import UserAvatar from '../../common/UserAvatar.jsx'
import timeAgo from '../../utils/timeAgo.js'
import { formatExactTime } from './adminConstants.js'
import StaffFormModal from './StaffFormModal.jsx'
import DeleteStaffModal from './DeleteStaffModal.jsx'
import { showToast } from '../../utils/toast.js'

const PermissionMatrix = ({ member, modules }) => (
  <div className="flex flex-wrap gap-2">
    {modules.map((mod) => {
      const modPerms = member.permissions?.[mod.key] || {}
      const granted = mod.actions.filter((a) => modPerms[a.key] === true)

      return (
        <div
          key={mod.key}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-gray-100 dark:border-slate-700/80 text-[11px]"
        >
          <span className="font-bold text-slate-700 dark:text-gray-200">{mod.label}:</span>
          {granted.length === 0 ? (
            <span className="text-gray-400 dark:text-slate-500">No access</span>
          ) : granted.length === mod.actions.length ? (
            <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold border border-emerald-200/70 dark:border-emerald-500/30">
              Full access
            </span>
          ) : (
            <span className="flex flex-wrap gap-1">
              {granted.map((a) => (
                <span
                  key={a.key}
                  className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold"
                >
                  {a.label}
                </span>
              ))}
            </span>
          )}
        </div>
      )
    })}
  </div>
)

const ActiveToggle = ({ member, disabled, onToggle }) => (
  <button
    type="button"
    role="switch"
    aria-checked={member.isActive}
    disabled={disabled}
    onClick={() => onToggle(member)}
    className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
      member.isActive
        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30'
        : 'bg-gray-100 text-gray-600 border border-gray-200 dark:bg-slate-700 dark:text-gray-300 dark:border-slate-600'
    }`}
  >
    <span
      className={`w-2 h-2 rounded-full ${
        member.isActive ? 'bg-emerald-500' : 'bg-gray-400'
      }`}
    />
    {member.isActive ? 'Active' : 'Disabled'}
  </button>
)

const StaffSkeleton = () => (
  <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6 space-y-4 animate-pulse">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="h-16 rounded-xl bg-gray-100 dark:bg-slate-700/60" />
    ))}
  </div>
)

const StaffTab = () => {
  const {
    data: catalog,
    isLoading: isCatalogLoading,
    isError: isCatalogError,
    refetch: refetchCatalog,
  } = useGetPermissionsCatalogQuery()

  const {
    data: staffList = [],
    isLoading: isStaffLoading,
    isError: isStaffError,
    refetch: refetchStaff,
  } = useGetStaffQuery()

  const [updateStaff] = useUpdateStaffMutation()
  const [togglingId, setTogglingId] = useState(null)
  const [modalState, setModalState] = useState({ open: false, staff: null })
  const [deleteTarget, setDeleteTarget] = useState(null)

  const modules = catalog?.modules || []

  const handleToggleActive = async (member) => {
    setTogglingId(member._id)
    try {
      await updateStaff({
        id: member._id,
        body: { isActive: !member.isActive },
      }).unwrap()
    } catch (err) {
      showToast(err?.data?.message || 'Failed to update staff status', 'error')
    } finally {
      setTogglingId(null)
    }
  }

  if (isCatalogLoading || isStaffLoading) {
    return <StaffSkeleton />
  }

  if (isCatalogError || isStaffError) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-10 text-center">
        <Icon name="FaXmark" className="text-3xl text-red-400 mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-800 dark:text-white mb-1">
          Failed to load staff & permissions
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          Please try again.
        </p>
        <button
          type="button"
          onClick={() => {
            refetchCatalog()
            refetchStaff()
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer"
        >
          <Icon name="FaArrowsRotate" /> Retry
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Staff Accounts & Access Control
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {staffList.length} staff member{staffList.length === 1 ? '' : 's'} configured
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalState({ open: true, staff: null })}
          className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 px-5 py-2.5 rounded-xl shadow-glossy transition active:scale-95 cursor-pointer"
        >
          <Icon name="FaUserPlus" className="text-xs" />
          Add Staff
        </button>
      </div>

      {staffList.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-14 text-center">
          <Icon name="FaUsers" className="text-4xl text-gray-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-base font-bold text-slate-800 dark:text-white mb-1">
            No staff members yet
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-5">
            Create a staff account and choose the exact permissions they need.
          </p>
          <button
            type="button"
            onClick={() => setModalState({ open: true, staff: null })}
            className="inline-flex items-center gap-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-xl transition cursor-pointer"
          >
            <Icon name="FaPlus" /> Add Staff
          </button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden lg:block bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-bold text-slate-500 dark:text-gray-400 border-b border-gray-100 dark:border-slate-700">
                  <tr>
                    <th className="px-5 py-3.5">Staff Member</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Last Login</th>
                    <th className="px-5 py-3.5">Activity</th>
                    <th className="px-5 py-3.5">Permissions</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-700/60">
                  {staffList.map((member) => (
                    <tr
                      key={member._id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-700/20 transition-colors align-top"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={member.name} size="sm" />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate">
                              {member.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <ActiveToggle
                          member={member}
                          disabled={togglingId === member._id}
                          onToggle={handleToggleActive}
                        />
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">
                        {member.lastLoginAt ? (
                          <span title={formatExactTime(member.lastLoginAt)}>
                            {timeAgo(member.lastLoginAt)}
                          </span>
                        ) : (
                          <span className="text-gray-400 dark:text-slate-500">Never</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs whitespace-nowrap">
                        <p className="font-bold text-slate-800 dark:text-gray-200">
                          {member.stats?.totalActions ?? 0} actions
                        </p>
                        <p className="text-gray-500 dark:text-gray-400 mt-0.5">
                          {member.stats?.lastActionAt
                            ? `Last ${timeAgo(member.stats.lastActionAt)}`
                            : 'No actions'}
                        </p>
                      </td>
                      <td className="px-5 py-4 max-w-md">
                        <PermissionMatrix member={member} modules={modules} />
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setModalState({ open: true, staff: member })}
                            title="Edit staff & permissions"
                            className="p-2 rounded-lg text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition cursor-pointer"
                          >
                            <Icon name="FaPenToSquare" className="text-xs" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(member)}
                            title="Delete staff"
                            className="p-2 rounded-lg text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 transition cursor-pointer"
                          >
                            <Icon name="FaTrash" className="text-xs" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile stacked cards */}
          <div className="lg:hidden space-y-4">
            {staffList.map((member) => (
              <div
                key={member._id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar name={member.name} size="sm" />
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 dark:text-white truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {member.email}
                      </p>
                    </div>
                  </div>
                  <ActiveToggle
                    member={member}
                    disabled={togglingId === member._id}
                    onToggle={handleToggleActive}
                  />
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-gray-500 dark:text-gray-400 pt-1">
                  <span>
                    Login:{' '}
                    <strong className="text-slate-700 dark:text-gray-200">
                      {member.lastLoginAt ? timeAgo(member.lastLoginAt) : 'Never'}
                    </strong>
                  </span>
                  <span>
                    Actions:{' '}
                    <strong className="text-slate-700 dark:text-gray-200">
                      {member.stats?.totalActions ?? 0}
                    </strong>
                    {member.stats?.lastActionAt && ` (${timeAgo(member.stats.lastActionAt)})`}
                  </span>
                </div>

                <PermissionMatrix member={member} modules={modules} />

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setModalState({ open: true, staff: member })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 cursor-pointer"
                  >
                    <Icon name="FaPenToSquare" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(member)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 cursor-pointer"
                  >
                    <Icon name="FaTrash" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <AnimatePresence>
        {modalState.open && (
          <StaffFormModal
            open={modalState.open}
            staff={modalState.staff}
            modules={modules}
            onClose={() => setModalState({ open: false, staff: null })}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteTarget && (
          <DeleteStaffModal
            staff={deleteTarget}
            onClose={() => setDeleteTarget(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default StaffTab
