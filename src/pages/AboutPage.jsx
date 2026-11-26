import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import AboutContainer from '../features/about/AboutContainer.jsx'

const AboutPage = () => {
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash)
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 50)
        return
      }
    }
    window.scrollTo({ top: 0 })
  }, [location.hash])

  return (
    <div>
      <AboutContainer />
    </div>
  )
}

export default AboutPage
