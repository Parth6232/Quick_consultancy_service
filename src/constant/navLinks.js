export const NAV_LINKS = [
  { label: 'Home',      to: '/',          icon: 'FaHouse',     match: { exact: true } },
  { label: 'About',     to: '/about',     icon: 'FaUserTie' },
  { label: 'Services',  to: '/services',  icon: 'FaChartLine' },
  { label: 'Blog',      to: '/blog',      icon: 'FaNewspaper' },
  { label: 'Portfolio', to: '/portfolio', icon: 'FaBriefcase' },
  { label: 'Careers',   to: '/careers',   icon: 'FaBriefcase', match: { also: ['/admin/applications'] } },
]

const matchesPrefix = (pathname, prefix) =>
  pathname === prefix || pathname.startsWith(prefix + '/')

export const isNavActive = (pathname = '', link) => {
  if (!link) return false
  if (link.match?.exact) {
    return pathname === link.to
  }
  if (matchesPrefix(pathname, link.to)) {
    return true
  }
  if (Array.isArray(link.match?.also)) {
    return link.match.also.some((prefix) => matchesPrefix(pathname, prefix))
  }
  return false
}
