import { useState } from 'react'
import { motion } from 'framer-motion'
import { useDeleteStaffMutation, useUpdateStaffMutation } from '../../store/redux/apiSlice.js'
import Icon from '../../utils/iconMap.jsx'

const DeleteStaffModal = ({ staff, onClose }) => {
  const [deleteStaff, { isLoading: isDeleting }] = useDeleteStaffMutation()
  const [updateStaff, { isLoading: isDisabling }] = useUpdateStaffMutation()
  const [errorMsg, setErrorMsg] = useState('')

  if (!staff) return null

  const handleDelete = async () => {
    setErrorMsg('')
    try {
      await deleteStaff(staff._id).unwrap()
      onClose()
    } catch (err) {
      setErrorMsg(err?.data?.message || 'Failed to delete staff member')
    }
  }

  const handleDisableInstead = async () => {
    setErrorMsg('')
    try {
      await updateStaff({ id: staff._id, body: { isActive: false } }).unwrap()
      onClose()
    } catch (err) {
      setErrorMsg(err?.data?.message || 'Failed to disable staff member')
    }
  }

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-2xl p-6"
      >
        <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
          <Icon name="FaTrash" className="text-lg" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
          Delete {staff.name}?
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
          This permanently removes <span className="font-semibold">{staff.email}</span> and revokes their login immediately.
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 bg-slate-50 dark:bg-slate-900/50 border border-gray-100 dark:border-slate-700 rounded-xl p-3 mb-4">
          Their past activity history will be kept. If you may want them back later, disabling their account is the safer option.
        </p>

        {errorMsg && (
          <p className="text-xs text-red-500 font-semibold mb-3">{errorMsg}</p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            Cancel
          </button>
          {staff.isActive && (
            <button
              type="button"
              onClick={handleDisableInstead}
              disabled={isDisabling || isDeleting}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 transition cursor-pointer disabled:opacity-50"
            >
              {isDisabling ? 'Disabling...' : 'Disable instead'}
            </button>
          )}
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting || isDisabling}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white transition cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? 'Deleting...' : 'Delete permanently'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default DeleteStaffModal
