// booking.barugamedicalcenter.com: the /buat-janji page on its own, with a slim header and footer.
// Built by scripts/build-booking.mjs and published with `npm run deploy:booking`.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { LangToggle } from '../components/Header.jsx'
import WhatsAppFloat from '../components/WhatsAppFloat.jsx'
import { CLINIC } from '../config.js'
import { LangProvider, useLang } from '../i18n.jsx'
import Appointment from '../pages/Appointment.jsx'
import '../styles.css'

const MAIN_SITE = 'https://barugamedicalcenter.com'

function BookingSite() {
  const { t } = useLang()
  return (
    <>
      <header className="header scrolled">
        <div className="header-inner">
          <a href={`${MAIN_SITE}/`} className="logo" aria-label="Baruga Medical Center">
            <img src="/img/logo.png" alt="Baruga Medical Center" />
          </a>
          <div className="header-actions">
            <a href={`${MAIN_SITE}/`} className="nav-link bs-main-link">{t({ id: 'Website utama', en: 'Main website' })}</a>
            <LangToggle />
          </div>
        </div>
      </header>
      <main>
        <Appointment standalone />
      </main>
      <footer className="footer bs-footer">
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} {CLINIC.name}</span>
          <a href={`${MAIN_SITE}/`}>barugamedicalcenter.com</a>
        </div>
      </footer>
      <WhatsAppFloat />
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LangProvider>
        <BookingSite />
      </LangProvider>
    </BrowserRouter>
  </StrictMode>,
)
