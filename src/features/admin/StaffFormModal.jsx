import { useState, useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { useCreateStaffMutation, useUpdateStaffMutation } from '../../store/redux/apiSlice.js'
import Icon from '../../utils/iconMap.jsx'
import Button from '../../common/Button.jsx'
import { buildEmptyPermissions, normalizePermissions } from './adminConstants.js'

const generateStrongPassword = () => {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const lower = 'abcdefghijkmnopqrstuvwxyz'
  const digits = '23456789'
  const symbols = '!@#$%^&*'
  const all = upper + lower + digits + symbols
  const pick = (pool) => pool[Math.floor(Math.random() * pool.length)]
  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)]
  for (let i = 0; i < 8; i++) chars.push(pick(all))
  return chars.sort(() => Math.random() - 0.5).join('')
}

const StaffFormModal = ({ open, staff, modules = [], onClose }) => {
  const isEdit = Boolean(staff)
  const [createStaff, { isLoading: isCreating }] = useCreateStaffMutation()
  const [updateStaff, { isLoading: isUpdating }] = useUpdateStaffMutation()
  const isSaving = isCreating || isUpdating

  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState('')
  const [permissions, setPermissions] = useState(() =>
    isEdit ? normalizePermissions(modules, staff.permissions) : buildEmptyPermissions(modules),
  )

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().trim().min(2, 'Name must be at least 2 characters'),
        email: z.string().trim().email('Invalid email address'),
        password: isEdit
          ? z
              .string()
              .refine((v) => v.length === 0 || v.length >= 8, {
                message: 'Password must be at least 8 characters',
              })
          : z.string().min(8, 'Password must be at least 8 characters'),
      }),
    [isEdit],
  )

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: staff?.name || '',
      email: staff?.email || '',
      password: '',
    },
  })

  useEffect(() => {
    if (!open) return
    setServerError('')
    setShowPassword(false)
    reset({
      name: staff?.name || '',
      email: staff?.email || '',
      password: '',
    })
    setPermissions(
      staff ? normalizePermissions(modules, staff.permissions) : buildEmptyPermissions(modules),
    )
  }, [open, staff, modules, reset])

  if (!open) return null

  const passwordVal = watch('password')

  const toggleAction = (modKey, actKey) => {
    setPermissions((prev) => ({
      ...prev,
      [modKey]: {
        ...prev[modKey],
        [actKey]: !prev[modKey]?.[actKey],
      },
    }))
  }

  const toggleModuleAll = (mod) => {
    const allChecked = mod.actions.every((a) => permissions[mod.key]?.[a.key] === true)
    setPermissions((prev) => {
      const nextMod = {}
      mod.actions.forEach((a) => {
        nextMod[a.key] = !allChecked
      })
      return { ...prev, [mod.key]: nextMod }
    })
  }

  const applyPreset = (preset) => {
    const next = buildEmptyPermissions(modules)
    modules.forEach((mod) => {
      if (preset === 'content' && (mod.key === 'blog' || mod.key === 'portfolio')) {
        mod.actions.forEach((a) => {
          next[mod.key][a.key] = true
        })
      } else if (preset === 'hr' && (mod.key === 'jobs' || mod.key === 'applications')) {
        mod.actions.forEach((a) => {
          next[mod.key][a.key] = true
        })
      } else if (preset === 'view' && mod.key === 'applications') {
        if ('view' in next[mod.key]) next[mod.key].view = true
      }
    })
    setPermissions(next)
  }

  const handleGeneratePassword = () => {
    const pwd = generateStrongPassword()
    setValue('password', pwd, { shouldValidate: true })
    setShowPassword(true)
  }

  const onSubmit = async (values) => {
    setServerError('')
    const fullPerms = normalizePermissions(modules, permissions)
    try {
      if (isEdit) {
        const body = {
          name: values.name,
          email: values.email,
          permissions: fullPerms,
        }
        if (values.password) {
          body.password = values.password
        }
        await updateStaff({ id: staff._id, body }).unwrap()
      } else {
        await createStaff({
          name: values.name,
          email: values.email,
          password: values.password,
          permissions: fullPerms,
        }).unwrap()
      }
      onClose()
    } catch (err) {
      setServerError(err?.data?.message || 'Failed to save staff member')
    }
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-700"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border-b border-gray-100 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Icon name={isEdit ? 'FaPenToSquare' : 'FaUserPlus'} className="text-blue-500 text-sm" />
            {isEdit ? `Edit Staff: ${staff.name}` : 'Add Staff Member'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-gray-500 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          >
            <Icon name="FaXmark" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                {...register('name')}
                placeholder="e.g. Riya Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                {...register('email')}
                placeholder="riya@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                {isEdit ? 'New Password (optional — leave blank to keep current)' : 'Password (min 8 characters)'}
              </label>
              <button
                type="button"
                onClick={handleGeneratePassword}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <Icon name="FaWandMagicSparkles" className="text-[10px]" />
                Generate strong password
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                placeholder={isEdit ? 'Leave blank to keep current' : 'Minimum 8 characters'}
                className="w-full pl-3.5 pr-20 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              <div className="absolute inset-y-0 right-2 flex items-center gap-1">
                {passwordVal && (
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(passwordVal)}
                    title="Copy password"
                    className="p-1.5 text-gray-400 hover:text-blue-500 transition cursor-pointer"
                  >
                    <Icon name="FaCopy" className="text-xs" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="p-1.5 text-gray-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                >
                  <Icon name={showPassword ? 'FaEyeSlash' : 'FaEye'} className="text-xs" />
                </button>
              </div>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>

          {/* Permissions grid */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Module Permissions
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Choose exactly what this staff member can create, edit, view, or delete.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => applyPreset('content')}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-400 transition cursor-pointer"
                >
                  Content editor
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('hr')}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 transition cursor-pointer"
                >
                  HR
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('view')}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-400 transition cursor-pointer"
                >
                  View only
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('clear')}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-700 dark:text-gray-300 transition cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 dark:border-slate-700 divide-y divide-gray-100 dark:divide-slate-700 overflow-hidden">
              {modules.map((mod) => {
                const allSelected = mod.actions.every((a) => permissions[mod.key]?.[a.key] === true)
                return (
                  <div
                    key={mod.key}
                    className="p-3.5 bg-gray-50/50 dark:bg-slate-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-[140px]">
                      <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={() => toggleModuleAll(mod)}
                          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="text-sm font-bold text-slate-800 dark:text-gray-100">
                          {mod.label}
                        </span>
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {mod.actions.map((act) => {
                        const checked = permissions[mod.key]?.[act.key] === true
                        return (
                          <label
                            key={act.key}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer select-none transition ${
                              checked
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
                                : 'bg-white border-gray-200 text-gray-600 dark:bg-slate-800 dark:border-slate-600 dark:text-gray-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAction(mod.key, act.key)}
                              className="w-3.5 h-3.5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                            />
                            {act.label}
                          </label>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {serverError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
              <Icon name="FaBan" className="shrink-0" />
              {serverError}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              Cancel
            </button>
            <Button type="submit" variant="primary" className="rounded-xl px-5 py-2.5" disabled={isSaving}>
              {isSaving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Staff'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default StaffFormModal
