export const MODULE_META = {
  portfolio:    { label: 'Portfolio',    icon: 'FaBriefcase',     noun: 'portfolio project' },
  blog:         { label: 'Blog',         icon: 'FaNewspaper',     noun: 'blog post' },
  jobs:         { label: 'Careers',      icon: 'FaBriefcase',     noun: 'job posting' },
  applications: { label: 'Applications', icon: 'FaUsers',         noun: 'application' },
  reviews:      { label: 'Reviews',      icon: 'FaStar',          noun: 'review' },
  staff:        { label: 'Staff',        icon: 'FaUserShield',    noun: 'staff member' },
  auth:         { label: 'Auth',         icon: 'FaKey',           noun: 'session' },
}

export const ACTION_META = {
  create: {
    label: 'Created',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
  },
  update: {
    label: 'Updated',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-500/30',
  },
  delete: {
    label: 'Deleted',
    badgeClass: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30',
  },
  status_change: {
    label: 'Status Change',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30',
  },
  permission_change: {
    label: 'Permissions',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-400 dark:border-purple-500/30',
  },
  login: {
    label: 'Login',
    badgeClass: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-slate-700 dark:text-gray-300 dark:border-slate-600',
  },
}

export const getModuleLabel = (mod) => MODULE_META[mod]?.label || mod

export const getModuleIcon = (mod) => MODULE_META[mod]?.icon || 'FaCircleInfo'

export const getActionPhrase = (module, action) => {
  const noun = MODULE_META[module]?.noun || module
  switch (action) {
    case 'create':
      return `created ${noun}`
    case 'update':
      return `edited ${noun}`
    case 'delete':
      return `deleted ${noun}`
    case 'status_change':
      return `changed status on ${noun}`
    case 'permission_change':
      return 'updated permissions for'
    case 'login':
      return 'logged in'
    default:
      return `${action} ${noun}`
  }
}

export const formatExactTime = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export const buildEmptyPermissions = (modules = []) => {
  const perms = {}
  modules.forEach((mod) => {
    perms[mod.key] = {}
    mod.actions.forEach((act) => {
      perms[mod.key][act.key] = false
    })
  })
  return perms
}

export const normalizePermissions = (modules = [], source = {}) => {
  const base = buildEmptyPermissions(modules)
  modules.forEach((mod) => {
    mod.actions.forEach((act) => {
      base[mod.key][act.key] = source?.[mod.key]?.[act.key] === true
    })
  })
  return base
}
