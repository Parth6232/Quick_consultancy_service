import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { apiSlice, useGetMeQuery } from '../store/redux/apiSlice.js'
import { logout, updateUser } from '../store/redux/slices/authSlice.js'

const AuthSync = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const token = useSelector((s) => s.auth.token)
  const user = useSelector((s) => s.auth.user)

  const shouldSync = Boolean(token && (user?.role === 'admin' || user?.role === 'staff'))

  const { data: me, isError, error } = useGetMeQuery(undefined, {
    skip: !shouldSync,
    pollingInterval: 60000,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  })

  useEffect(() => {
    if (!shouldSync || !me || user?.role !== 'staff') return
    const changed =
      me.name !== user.name ||
      me.email !== user.email ||
      me.role !== user.role ||
      JSON.stringify(me.permissions || {}) !== JSON.stringify(user.permissions || {})
    if (changed) {
      dispatch(updateUser(me))
    }
  }, [shouldSync, me, user, dispatch])

  useEffect(() => {
    if (!shouldSync || !isError || !error) return
    if (error.status === 401 || error.status === 403) {
      const serverMessage =
        error.data?.message ||
        (error.status === 403
          ? 'Your account has been disabled.'
          : 'Session expired. Please log in again.')
      dispatch(logout())
      dispatch(apiSlice.util.resetApiState())
      navigate('/admin-login', {
        replace: true,
        state: { message: serverMessage },
      })
    }
  }, [shouldSync, isError, error, dispatch, navigate])

  return null
}

export default AuthSync
