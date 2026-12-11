import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import HomePage from '../pages/HomePage.jsx'
import AboutPage from '../pages/AboutPage.jsx'
import ServicesPage from '../pages/ServicesPage.jsx'
import BlogPage from '../pages/BlogPage.jsx'
import BlogDetailPage from '../pages/BlogDetailPage.jsx'
import CreateBlogPage from '../pages/CreateBlogPage.jsx'
import PortfolioPage from '../pages/PortfolioPage.jsx'
import PortfolioDetailPage from '../pages/PortfolioDetailPage.jsx'
import AddPortfolioPage from '../pages/AddPortfolioPage.jsx'
import AllReviewsPage from '../pages/AllReviewsPage.jsx'
import WriteReviewPage from '../pages/WriteReviewPage.jsx'
import SignupPage from '../pages/SignupPage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import AdminLoginPage from '../pages/AdminLoginPage.jsx'
import ProtectedAdminRoute from '../common/ProtectedAdminRoute.jsx'
import CareersPage from '../pages/CareersPage.jsx'
import JobDetailPage from '../pages/JobDetailPage.jsx'
import CreateJobPage from '../pages/CreateJobPage.jsx'
import AdminApplicationsPage from '../pages/AdminApplicationsPage.jsx'
import AdminDashboardPage from '../pages/AdminDashboardPage.jsx'

const ContactRedirect = () => {
  const location = useLocation()
  return <Navigate to={`/about${location.search}#contact`} replace />
}

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/contact" element={<ContactRedirect />} />
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog/:id" element={<BlogDetailPage />} />
      <Route
        path="/blog/create"
        element={
          <ProtectedAdminRoute permission={['blog', 'create']}>
            <CreateBlogPage />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/blog/edit/:id"
        element={
          <ProtectedAdminRoute permission={['blog', 'edit']}>
            <CreateBlogPage />
          </ProtectedAdminRoute>
        }
      />
      <Route path="/portfolio" element={<PortfolioPage />} />
      <Route
        path="/portfolio/add"
        element={
          <ProtectedAdminRoute permission={['portfolio', 'create']}>
            <AddPortfolioPage />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/portfolio/edit/:id"
        element={
          <ProtectedAdminRoute permission={['portfolio', 'edit']}>
            <AddPortfolioPage />
          </ProtectedAdminRoute>
        }
      />
      <Route path="/portfolio/:id" element={<PortfolioDetailPage />} />
      {/* Reviews routes */}
      <Route path="/reviews" element={<AllReviewsPage />} />
      <Route path="/reviews/write" element={<WriteReviewPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin-login" element={<AdminLoginPage />} />
      <Route path="/careers" element={<CareersPage />} />
      <Route
        path="/careers/create"
        element={
          <ProtectedAdminRoute permission={['jobs', 'create']}>
            <CreateJobPage />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/careers/edit/:id"
        element={
          <ProtectedAdminRoute permission={['jobs', 'edit']}>
            <CreateJobPage />
          </ProtectedAdminRoute>
        }
      />
      <Route path="/careers/:id" element={<JobDetailPage />} />
      <Route
        path="/admin/applications"
        element={
          <ProtectedAdminRoute permission={['applications', 'view']}>
            <AdminApplicationsPage />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedAdminRoute superAdminOnly>
            <AdminDashboardPage />
          </ProtectedAdminRoute>
        }
      />
      <Route path="*" element={<HomePage />} />
    </Routes>
  )
}

export default AppRoutes