import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useDispatch } from 'react-redux'
import { logout } from '../store/redux/slices/authSlice.js'
import { apiSlice } from '../store/redux/apiSlice.js'
import Icon from '../utils/iconMap.jsx'
import logo from '../assets/logo.jpeg'
import UserAvatar from './UserAvatar.jsx'
import { NAV_LINKS, isNavActive } from '../constant/navLinks.js'
import usePermissions from '../hooks/usePermissions.js'
import { getAdminQuickActions } from '../utils/permissions.js'

const MobileSidebar = ({ open, onClose }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const { user, isSuperAdmin, isStaff, can } = usePermissions()
  const quickActions = getAdminQuickActions({ isSuperAdmin, can })
  const subtitle = user ? (isSuperAdmin ? 'Administrator' : isStaff ? 'Staff' : user.email) : ''
  const badgeText = isSuperAdmin ? '👑 Admin' : isStaff ? '🧑‍💼 Staff' : 'User'
  const badgeClass = isSuperAdmin
    ? 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400'
    : isStaff
      ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
      : 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400'

  useEffect(() => {
    if (open) {
      const prevOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = prevOverflow
      }
    }
  }, [open])

  const handleNav = (to) => {
    onClose()
    setTimeout(() => navigate(to), 150)
  }

  const handleLogout = () => {
    onClose()
    dispatch(logout())
    dispatch(apiSlice.util.resetApiState())
  }

  const navLinks = NAV_LINKS

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100]"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.28, ease: 'easeOut' }}
            className="fixed top-0 left-0 h-full w-64 max-w-[80vw] bg-white dark:bg-slate-900 z-[101] shadow-2xl flex flex-col border-r border-gray-100 dark:border-slate-800"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <img src={logo} alt="Quick Consulting Services" className="h-7 w-auto object-contain rounded" />
                <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                  QUICK<span className="text-blue-600">CONSULTING</span>
                </span>
              </div>
              <button
                onClick={onClose}
                aria-label="Close menu"
                className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-gray-300 transition"
              >
                <Icon name="FaXmark" />
              </button>
            </div>

            <nav className="flex flex-col px-3 py-4 gap-1 text-sm font-semibold text-slate-700 dark:text-gray-200 flex-1 overflow-y-auto">
              {navLinks.map((link) => {
                const active = isNavActive(location.pathname, link)
                return (
                  <button
                    key={link.label}
                    onClick={() => handleNav(link.to)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex items-center gap-3 text-left px-4 py-3 rounded-xl transition cursor-pointer ${
                      active
                        ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400'
                        : 'hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-blue-600 to-emerald-500"
                      />
                    )}
                    <Icon name={link.icon} className="text-blue-600 dark:text-blue-400 shrink-0" />
                    {link.label}
                  </button>
                )
              })}
            </nav>

            {/* Auth footer */}
            <div className="px-3 py-4 border-t border-gray-100 dark:border-slate-800">
              {user ? (
                <div className="flex flex-col gap-3 px-2">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={user.name} size="lg" isAdmin={isSuperAdmin} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                      {subtitle && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{subtitle}</p>
                      )}
                      <span className={`inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${badgeClass}`}>
                        {badgeText}
                      </span>
                    </div>
                  </div>
                  {quickActions.length > 0 && (
                    <div className="flex flex-col gap-0.5 pt-2 border-t border-gray-100 dark:border-slate-800">
                      {quickActions.map((item) => (
                        <button
                          key={item.to}
                          onClick={() => handleNav(item.to)}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer text-left"
                        >
                          <Icon name={item.icon} className="text-blue-500 text-xs shrink-0" />
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-xl transition cursor-pointer"
                  >
                    <Icon name="FaRightFromBracket" className="text-xs shrink-0" />
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleNav('/login')}
                  className="w-full flex items-center gap-3 text-left px-4 py-3 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 transition text-sm font-semibold text-slate-700 dark:text-gray-200"
                >
                  <Icon name="FaUser" className="text-blue-600 dark:text-blue-400" />
                  Login
                </button>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    document.body,
  )
}

export default MobileSidebar
