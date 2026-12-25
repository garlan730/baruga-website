import { Link } from 'react-router-dom'
import { BookingContact, BookingForm } from '../components/Booking.jsx'
import { usePageTitle } from '../components/ui.jsx'
import { useLang } from '../i18n.jsx'
import { pageMeta } from '../pageMeta.js'

const STEPS = [
  [{ id: 'Isi formulir', en: 'Fill in the form' }, { id: 'Pilih layanan, tanggal, dan jam yang Anda inginkan.', en: 'Choose a service, date, and preferred time.' }],
  [{ id: 'Kirim lewat WhatsApp', en: 'Send it on WhatsApp' }, { id: 'Pesannya sudah kami tuliskan, Anda tinggal menekan kirim.', en: 'The message is written for you — just press send.' }],
  [{ id: 'Tunggu konfirmasi', en: 'Wait for confirmation' }, { id: 'Tim kami membalas untuk memastikan jadwal Anda.', en: 'Our team replies to confirm your time.' }],
]

// `standalone` is the booking.barugamedicalcenter.com version (src/booking), which has no other pages.
export default function Appointment({ standalone = false }) {
  const { t } = useLang()
  usePageTitle({ id: pageMeta('/buat-janji').title, en: 'Book an Appointment | Baruga Medical Center Makassar' })

  return (
    <section className="page-hero appt">
      <div className="container">
        {!standalone && (
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{t({ id: 'Beranda', en: 'Home' })}</Link>
            <span>/</span>
            {t({ id: 'Buat Janji', en: 'Book an Appointment' })}
          </nav>
        )}
        <div className="bk-wrap">
          <div className="bk-intro">
            <h1 className="headline">{t({ id: 'Buat janji kunjungan.', en: 'Book your visit.' })}</h1>
            <p className="body-text">
              {t({ id: 'Untuk perawatan gigi, dokter umum, dan vaksin Umroh & Haji. Pilih waktu yang pas, nanti kami konfirmasi lewat WhatsApp.', en: 'For dental care, general practice, and Umrah & Hajj vaccines. Pick a time that suits you and we’ll confirm on WhatsApp.' })}
            </p>
            <ol className="appt-steps">
              {STEPS.map(([title, text], i) => (
                <li key={i}>
                  <span className="appt-num">{i + 1}</span>
                  <div>
                    <strong>{t(title)}</strong>
                    <p>{t(text)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <BookingContact />
          </div>
          <BookingForm full />
        </div>
      </div>
    </section>
  )
}
