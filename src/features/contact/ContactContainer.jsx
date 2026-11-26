import Reveal from '../../common/Reveal.jsx'
import Icon from '../../utils/iconMap.jsx'
import ConsultationForm from './ConsultationForm.jsx'
import { CONTACT } from '../../constant/siteData.js'

const contactLinks = [
  {
    icon: 'FaLocationDot',
    title: 'Office Address',
    value: CONTACT.address,
    href: CONTACT.mapsUrl,
    badgeBg: 'bg-gradient-to-br from-blue-600 to-indigo-600',
    fullWidth: true,
  },
  {
    icon: 'FaPhone',
    title: 'Direct Phone',
    value: CONTACT.phone,
    href: CONTACT.phoneHref,
    badgeBg: 'bg-gradient-to-br from-blue-600 to-blue-500',
  },
  {
    icon: 'FaEnvelope',
    title: 'Email',
    value: CONTACT.email,
    href: `mailto:${CONTACT.email}`,
    badgeBg: 'bg-gradient-to-br from-blue-600 to-blue-500',
  },
  {
    icon: 'FaLinkedin',
    title: 'LinkedIn',
    value: 'LinkedIn',
    href: CONTACT.linkedin,
    badgeBg: 'bg-gradient-to-br from-blue-600 to-blue-700',
  },
  {
    icon: 'FaFacebook',
    title: 'Facebook',
    value: 'facebook.com/QuickConsultingServices',
    href: CONTACT.facebook,
    badgeBg: 'bg-gradient-to-br from-blue-600 to-blue-700',
  },
  {
    icon: 'FaInstagram',
    title: 'Instagram',
    value: '@quick_consulting_services',
    href: CONTACT.instagram,
    badgeBg: 'bg-gradient-to-br from-pink-500 to-rose-600',
  },
  {
    icon: 'FaYoutube',
    title: 'YouTube',
    value: '@quick_consulting',
    href: CONTACT.youtube,
    badgeBg: 'bg-gradient-to-br from-red-600 to-red-500',
  },
]

const ContactContainer = () => {
  return (
    <section
      id="contact"
      className="bg-white dark:bg-slate-950 py-16 md:py-24 px-4 md:px-6 relative overflow-x-clip transition-colors duration-300"
      style={{ scrollMarginTop: 72 }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Centered section heading block */}
        <Reveal className="text-center mb-12 md:mb-16">
          <span className="text-blue-600 dark:text-blue-400 text-xs font-semibold uppercase tracking-widest mb-3 inline-block">
            Get in Touch
          </span>
          <h2 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Visit Our Office or Schedule a Consultation
          </h2>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Have questions about registration, tax compliance, or implementing AI in your business? Speak with our
            specialists today.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-start relative z-10">
          {/* Contact cards grid + WhatsApp CTA */}
          <Reveal className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {contactLinks.map((link) => (
                <a
                  key={link.title}
                  href={link.href}
                  target={link.href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className={`glossy-surface group flex items-start gap-4 p-4 rounded-xl border border-gray-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 shadow-sm hover:shadow-glossy-lg hover:-translate-y-1 transition-all duration-300 ${
                    link.fullWidth ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div
                    className={`${link.badgeBg} text-white p-3 rounded-lg shrink-0 shadow-sm flex items-center justify-center`}
                  >
                    <Icon name={link.icon} className="text-base" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-slate-900 dark:text-white text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {link.title}
                    </h4>
                    <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400 mt-1 break-words leading-relaxed group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors">
                      {link.value}
                    </p>
                  </div>
                </a>
              ))}
            </div>

            <div className="pt-2">
              <a
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glossy inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-glossy transition active:scale-95 w-full sm:w-auto"
              >
                <Icon name="FaWhatsapp" className="text-lg" />
                Chat on WhatsApp
              </a>
            </div>
          </Reveal>

          {/* Form with ring-wrapper and glow-orbit */}
          <Reveal delay={0.15} className="ring-wrapper flex justify-center items-center mt-6 lg:mt-0 p-4 sm:p-8">
            <div className="glow-orbit" />
            <ConsultationForm />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export default ContactContainer
