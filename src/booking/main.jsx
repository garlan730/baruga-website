// booking.barugamedicalcenter.com: check-up booking for existing patients.
// Built by scripts/build-booking.mjs and published with `npm run deploy:booking`.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LangProvider } from '../i18n.jsx'
import BookingPage, { NEW_PATIENT_URL } from './BookingPage.jsx'
import './booking.css'

// Links shared before this site became existing-patients-only (?layanan=ortho&promo=1) belong to the main site's form.
const params = new URLSearchParams(window.location.search)
if (params.has('layanan') || params.has('promo')) {
  window.location.replace(NEW_PATIENT_URL + window.location.search)
} else {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <LangProvider>
        <BookingPage />
      </LangProvider>
    </StrictMode>,
  )
}
