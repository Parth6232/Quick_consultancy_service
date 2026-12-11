import { useEffect } from 'react'
import AdminDashboardContainer from '../features/admin/AdminDashboardContainer.jsx'

const AdminDashboardPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 pt-16">
      <AdminDashboardContainer />
    </div>
  )
}

export default AdminDashboardPage
