import { useSearchParams } from 'react-router-dom'
import Reveal from '../../common/Reveal.jsx'
import Icon from '../../utils/iconMap.jsx'
import OverviewTab from './OverviewTab.jsx'
import StaffTab from './StaffTab.jsx'
import UsersTab from './UsersTab.jsx'
import ActivityTab from './ActivityTab.jsx'

const TABS = [
  { key: 'overview', label: 'Overview', icon: 'FaGaugeHigh' },
  { key: 'staff',    label: 'Staff & Access', icon: 'FaUserShield' },
  { key: 'users',    label: 'Users', icon: 'FaUsers' },
  { key: 'activity', label: 'Activity Log', icon: 'FaClockRotateLeft' },
]

const AdminDashboardContainer = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tab')
  const activeTab = TABS.some((t) => t.key === rawTab) ? rawTab : 'overview'
  const actorFilter = searchParams.get('actor') || ''

  const setTab = (tabKey, extra = {}) => {
    const next = new URLSearchParams(searchParams)
    next.set('tab', tabKey)
    if ('actor' in extra) {
      if (extra.actor) {
        next.set('actor', extra.actor)
      } else {
        next.delete('actor')
      }
    } else if (tabKey !== 'activity') {
      next.delete('actor')
    }
    setSearchParams(next, { replace: false })
  }

  const handleSelectActorFromOverview = (actorId) => {
    setTab('activity', { actor: actorId || '' })
  }

  const handleActorFilterChange = (actorId) => {
    const next = new URLSearchParams(searchParams)
    next.set('tab', 'activity')
    if (actorId) {
      next.set('actor', actorId)
    } else {
      next.delete('actor')
    }
    setSearchParams(next, { replace: true })
  }

  return (
    <section className="py-6 md:py-8 px-4 md:px-6 max-w-7xl mx-auto min-h-screen">
      <Reveal className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
          Super Admin
        </p>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white">
          Admin{' '}
          <span className="text-blue-600 dark:text-blue-400">
            Dashboard
          </span>
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
          Monitor team activity, manage staff accounts, and control module permissions.
        </p>
      </Reveal>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 dark:border-slate-700 pb-3">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTab(tab.key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-gray-300 border border-gray-100 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700'
              }`}
            >
              <Icon name={tab.icon} className="text-xs" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {activeTab === 'overview' && (
        <OverviewTab onSelectActor={handleSelectActorFromOverview} />
      )}
      {activeTab === 'staff' && <StaffTab />}
      {activeTab === 'users' && <UsersTab />}
      {activeTab === 'activity' && (
        <ActivityTab
          actorFilter={actorFilter}
          onActorFilterChange={handleActorFilterChange}
        />
      )}
    </section>
  )
}

export default AdminDashboardContainer
