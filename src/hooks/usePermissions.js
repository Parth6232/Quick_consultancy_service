import { useCallback } from 'react'
import { useSelector } from 'react-redux'
import {
  isSuperAdmin as checkSuperAdmin,
  isStaff as checkStaff,
  can as checkCan,
  canAny as checkCanAny,
  hasAdminAccess as checkAdminAccess,
} from '../utils/permissions.js'

const usePermissions = () => {
  const user = useSelector((s) => s.auth.user)

  const can = useCallback(
    (module, action) => checkCan(user, module, action),
    [user],
  )

  const canAny = useCallback(
    (pairs) => checkCanAny(user, pairs),
    [user],
  )

  return {
    user,
    isSuperAdmin: checkSuperAdmin(user),
    isStaff: checkStaff(user),
    hasAdminAccess: checkAdminAccess(user),
    can,
    canAny,
  }
}

export default usePermissions
