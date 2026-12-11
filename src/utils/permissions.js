export const isSuperAdmin = (user) => user?.role === 'admin'

export const isStaff = (user) => user?.role === 'staff'

export const can = (user, module, action) => {
  if (!user) return false
  if (isSuperAdmin(user)) return true
  if (isStaff(user)) {
    return user.permissions?.[module]?.[action] === true
  }
  return false
}

export const canAny = (user, pairs) => {
  if (!Array.isArray(pairs) || pairs.length === 0) return false
  return pairs.some(([module, action]) => can(user, module, action))
}

export const hasAdminAccess = (user) => {
  if (!user) return false
  if (isSuperAdmin(user)) return true
  if (!isStaff(user)) return false
  const perms = user.permissions || {}
  return Object.values(perms).some(
    (modPerms) =>
      modPerms &&
      typeof modPerms === 'object' &&
      Object.values(modPerms).some((val) => val === true),
  )
}

export const firstAllowedAdminRoute = (user) => {
  if (isSuperAdmin(user)) return '/admin/dashboard'
  if (can(user, 'blog', 'create')) return '/blog/create'
  if (can(user, 'portfolio', 'create')) return '/portfolio/add'
  if (can(user, 'jobs', 'create')) return '/careers/create'
  if (can(user, 'applications', 'view')) return '/admin/applications'
  return '/'
}

export const getAdminQuickActions = ({ isSuperAdmin: superAdmin, can: canFn }) => {
  const actions = []
  if (superAdmin) {
    actions.push({ label: 'Admin Dashboard', to: '/admin/dashboard', icon: 'FaGaugeHigh' })
  }
  if (canFn('blog', 'create')) {
    actions.push({ label: 'Add Blog Post', to: '/blog/create', icon: 'FaNewspaper' })
  }
  if (canFn('portfolio', 'create')) {
    actions.push({ label: 'Add Portfolio', to: '/portfolio/add', icon: 'FaBriefcase' })
  }
  if (canFn('jobs', 'create')) {
    actions.push({ label: 'Post a Job', to: '/careers/create', icon: 'FaPlus' })
  }
  if (canFn('applications', 'view')) {
    actions.push({ label: 'Job Applications', to: '/admin/applications', icon: 'FaUsers' })
  }
  return actions
}
