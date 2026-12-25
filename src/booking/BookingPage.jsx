import { useEffect, useRef, useState } from 'react'
import { WhatsAppIcon } from '../components/WhatsAppFloat.jsx'
import { DOCTOR_GROUPS, waLink } from '../config.js'
import { useLang } from '../i18n.jsx'
import { cleanPhone, daysFromNow, isBookable, isoDate, monthDays, saveToCalendar, saveToTracker, slotsFor } from '../schedule.js'

export const NEW_PATIENT_URL = 'https://barugamedicalcenter.com/buat-janji'

// Small copies of public/img/doctors (256px high); replace both when a photo changes.
const PHOTOS = import.meta.glob('./doctors/*.jpg', { eager: true, import: 'default' })

// Plain-language field per doctor group, and the service key that sets the calendar colour.
const FIELDS = {
  ortho: { label: { id: 'Behel', en: 'Braces' }, service: 'ortho' },
  prosto: { label: { id: 'Gigi palsu', en: 'Dentures' }, service: 'prosto' },
  surgery: { label: { id: 'Bedah mulut', en: 'Oral surgery' }, service: 'specialist' },
  perio: { label: { id: 'Gusi', en: 'Gums' }, service: 'specialist' },
  dentist: { label: { id: 'Gigi umum', en: 'General dentistry' }, service: 'dentist' },
  gp: { label: { id: 'Dokter umum & vaksin', en: 'GP & vaccines' }, service: 'gp' },
}
const DOCTORS = DOCTOR_GROUPS.flatMap((g) =>
  g.doctors.map((d) => {
    const file = d.photo.split('/').pop()
    const key = file.replace('.jpg', '')
    return { key, fullName: d.name, name: d.name.split(',')[0], shortName: key[0].toUpperCase() + key.slice(1), photo: PHOTOS[`./doctors/${file}`], ...FIELDS[g.service] }
  }),
)
const ANY_DOCTOR = { key: 'any', fullName: 'dokter belum dipilih', name: { id: 'Belum tahu', en: 'Not sure yet' }, service: 'any' }
const findDoctor = (key) => (key === ANY_DOCTOR.key ? ANY_DOCTOR : DOCTORS.find((d) => d.key === key))

// The patient's last booking, kept only on this device and only if they agree.
const STORE = 'bmc-patient'
function readPatient() {
  try {
    const p = JSON.parse(localStorage.getItem(STORE))
    return p?.name && p?.phone && findDoctor(p.doctor) ? p : null
  } catch {
    return null
  }
}
function storePatient(p) {
  try {
    if (p) localStorage.setItem(STORE, JSON.stringify(p))
    else localStorage.removeItem(STORE)
  } catch {
    // storage unavailable; the patient just isn't remembered
  }
}

const EMPTY = { doctor: '', date: '', time: '', name: '', phone: '', plan: '' }
const startWith = (p) => (p ? { ...EMPTY, doctor: p.doctor, name: p.name, phone: p.phone } : EMPTY)

// Calendar entry title, e.g. "Kontrol behel – drg. …". The calendar script keeps 60 characters, so a
// long visit plan is shortened here, and the doctor's "Sp." title left out; WhatsApp gets the full plan.
function calendarLabel(plan, fullName) {
  const doctorName = fullName.split(',')[0]
  const room = 60 - ` – ${doctorName}`.length
  const what = plan.length > room ? `${plan.slice(0, room - 1).trim()}…` : plan
  return `${what || 'Pasien lama'} – ${doctorName}`
}

const LAST_MONTH = 6 // how many months ahead the calendar goes

// "4 minggu lagi", so patients can check the date against what the doctor told them.
function fromNow(iso) {
  const n = daysFromNow(iso)
  if (n === 0) return { id: 'hari ini', en: 'today' }
  if (n === 1) return { id: 'besok', en: 'tomorrow' }
  if (n < 7) return { id: `${n} hari lagi`, en: `in ${n} days` }
  const weeks = Math.round(n / 7)
  return { id: `${n % 7 ? 'sekitar ' : ''}${weeks} minggu lagi`, en: `in ${n % 7 ? 'about ' : ''}${weeks} ${weeks === 1 ? 'week' : 'weeks'}` }
}

function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

// One line on the page; tapping it opens a month calendar that closes once a day is chosen.
function DateField({ date, onPick, longDate, locale, t }) {
  const sheet = useRef(null)
  const [month, setMonth] = useState(0)
  const days = monthDays(month)
  const earliest = monthDays(0).some(isBookable) ? 0 : 1
  const todayIso = isoDate(new Date())

  const open = () => {
    const now = new Date()
    const [year, monthNumber] = date.split('-').map(Number)
    // Open on the chosen date's month. Otherwise on this month, or the next one when less than a week of open days is left.
    if (date) setMonth((year - now.getFullYear()) * 12 + monthNumber - 1 - now.getMonth())
    else setMonth(monthDays(0).filter(isBookable).length >= 6 ? 0 : 1)
    sheet.current.showModal()
  }

  return (
    <>
      <button type="button" className="field" aria-haspopup="dialog" onClick={open}>
        <Icon d="M6.5 5h11a3 3 0 0 1 3 3v9.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM3.5 10h17M8 3v4M16 3v4" />
        {date ? (
          <>
            <span><strong>{longDate(date)}</strong><small>{t(fromNow(date))}</small></span>
            <em>{t({ id: 'Ubah', en: 'Change' })}</em>
          </>
        ) : (
          <strong>{t({ id: 'Pilih tanggal', en: 'Choose a date' })}</strong>
        )}
      </button>

      <dialog ref={sheet} aria-labelledby="sheet-title" onClick={(e) => e.target === e.currentTarget && sheet.current.close()}>
        <div className="sheet">
          <div className="bar">
            <h2 id="sheet-title">{t({ id: 'Pilih tanggal', en: 'Choose a date' })}</h2>
            <button type="button" className="nav" aria-label={t({ id: 'Tutup', en: 'Close' })} onClick={() => sheet.current.close()}><Icon d="M6 6l12 12M18 6 6 18" /></button>
          </div>
          <div className="bar">
            <button type="button" className="nav" aria-label={t({ id: 'Bulan sebelumnya', en: 'Previous month' })} disabled={month <= earliest} onClick={() => setMonth(month - 1)}><Icon d="m15 5-7 7 7 7" /></button>
            <strong className="month" aria-live="polite">{days[0].toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</strong>
            <button type="button" className="nav" aria-label={t({ id: 'Bulan berikutnya', en: 'Next month' })} disabled={month >= LAST_MONTH} onClick={() => setMonth(month + 1)}><Icon d="m9 5 7 7-7 7" /></button>
          </div>
          <div className="days">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <span key={n} className="weekday" aria-hidden="true">{new Date(2024, 0, n).toLocaleDateString(locale, { weekday: 'short' })}</span>
            ))}
            {days.map((d, i) => {
              const iso = isoDate(d)
              const look = {
                className: iso === todayIso ? 'day today' : 'day',
                style: i === 0 ? { gridColumnStart: ((d.getDay() + 6) % 7) + 1 } : undefined, // weeks start on Monday
              }
              return isBookable(d) ? (
                <button type="button" key={iso} {...look} aria-pressed={date === iso} aria-label={longDate(iso)} onClick={() => { onPick(iso); sheet.current.close() }}>{d.getDate()}</button>
              ) : (
                <span key={iso} {...look} aria-hidden="true">{d.getDate()}</span>
              )
            })}
          </div>
        </div>
      </dialog>
    </>
  )
}

export default function BookingPage() {
  const { t, lang, setLang } = useLang()
  const [saved, setSaved] = useState(readPatient)
  const [form, setForm] = useState(() => startWith(saved))
  const [showDoctors, setShowDoctors] = useState(!saved)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState(null)
  const [sentUrl, setSentUrl] = useState('')
  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }))
    setError(null)
  }

  const doctor = findDoctor(form.doctor)
  const locale = lang === 'id' ? 'id-ID' : 'en-GB'
  const longDate = (iso) => new Date(`${iso}T00:00`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })
  const showTime = (time) => (lang === 'id' ? time.replace(':', '.') : time)
  const slots = form.date ? slotsFor(form.date) : []

  const restart = () => {
    const p = readPatient()
    setSaved(p)
    setForm(startWith(p))
    setShowDoctors(!p)
    setError(null)
    setSentUrl('')
    window.scrollTo(0, 0)
  }

  // Back from the "sent" screen starts a fresh form, so the same booking can't be sent twice.
  useEffect(() => {
    window.addEventListener('popstate', restart)
    return () => window.removeEventListener('popstate', restart)
  }, [])

  useEffect(() => {
    document.title = t({ id: 'Buat Janji Pasien Lama | Baruga Medical Center', en: 'Booking for Existing Patients | Baruga Medical Center' })
  }, [t])

  // Take the patient to the first unanswered question.
  useEffect(() => {
    if (!error) return
    const field = document.getElementById(error.field)
    field?.scrollIntoView({ block: 'center' })
    field?.focus({ preventScroll: true })
  }, [error])

  const firstProblem = (name, phone) => {
    if (!doctor) return { field: 'doctor', text: { id: 'Pilih dokter dulu.', en: 'Choose a doctor first.' } }
    if (!form.date) return { field: 'when', text: { id: 'Pilih tanggal dulu.', en: 'Choose a date first.' } }
    if (!isBookable(new Date(`${form.date}T00:00`))) return { field: 'when', text: { id: 'Tanggal ini sudah lewat. Pilih tanggal lain.', en: 'This date has passed. Choose another one.' } }
    if (!slots.includes(form.time)) return { field: 'time', text: { id: 'Pilih jam dulu.', en: 'Choose a time first.' } }
    if (!name) return { field: 'name', text: { id: 'Isi nama pasien dulu.', en: 'Enter the patient’s name.' } }
    if (!phone) return { field: 'phone', text: { id: 'Isi nomor WhatsApp yang benar, contoh 081234567890.', en: 'Enter a valid WhatsApp number, for example 081234567890.' } }
    return null
  }

  const submit = (e) => {
    e.preventDefault()
    const name = form.name.trim()
    const phone = cleanPhone(form.phone)
    const plan = form.plan.trim()
    const problem = firstProblem(name, phone)
    if (problem) return setError(problem)
    const url = waLink(
      [
        t({ id: 'Halo Baruga Medical Center, saya pasien lama dan mau buat janji:', en: 'Hello Baruga Medical Center, I am an existing patient and would like to book a visit:' }),
        '',
        `${t({ id: 'Nama', en: 'Name' })}: ${name}`,
        `${t({ id: 'No. WhatsApp', en: 'WhatsApp' })}: ${phone}`,
        `${t({ id: 'Dokter', en: 'Doctor' })}: ${t(doctor.name)}`,
        `${t({ id: 'Jadwal', en: 'Time' })}: ${longDate(form.date)}, ${showTime(form.time)} WITA`,
        ...(plan ? [`${t({ id: 'Rencana kunjungan', en: 'Reason for visit' })}: ${plan}`] : []),
      ].join('\n'),
    )
    // Open WhatsApp first, straight from the click, so popup blockers allow it.
    window.open(url, '_blank', 'noopener')
    saveToCalendar({ service: doctor.service, serviceLabel: calendarLabel(plan, doctor.fullName), name, phone, date: form.date, time: form.time, promo: '' })
    const chosen = doctor === ANY_DOCTOR ? { doctorKey: '', doctorName: '' } : { doctorKey: doctor.key, doctorName: doctor.fullName }
    saveToTracker({ name, phone, ...chosen, date: form.date, time: form.time, plan })
    if (saved || remember) storePatient({ name, phone, doctor: form.doctor })
    window.history.pushState(null, '')
    setSentUrl(url)
    window.scrollTo(0, 0)
  }

  const errorText = (field) => error?.field === field && <p className="error" id={`${field}-error`} role="alert">{t(error.text)}</p>
  const inputProps = (field) => ({
    id: field,
    value: form[field],
    onChange: (e) => set({ [field]: e.target.value }),
    ...(error?.field === field ? { 'aria-invalid': true, 'aria-describedby': `${field}-error` } : {}),
  })
  const summary = (
    <dl>
      <div><dt>{t({ id: 'Dokter', en: 'Doctor' })}</dt><dd>{doctor && t(doctor.name)}</dd></div>
      <div><dt>{t({ id: 'Jadwal', en: 'Time' })}</dt><dd>{form.date && longDate(form.date)}, {showTime(form.time)} WITA</dd></div>
      {form.plan.trim() && <div><dt>{t({ id: 'Rencana', en: 'Reason' })}</dt><dd>{form.plan.trim()}</dd></div>}
    </dl>
  )
  const header = (
    <header>
      <a href="https://barugamedicalcenter.com/"><img src="/img/logo.png" alt="Baruga Medical Center" /></a>
      <button type="button" className="link" lang={lang === 'id' ? 'en' : 'id'} onClick={() => setLang(lang === 'id' ? 'en' : 'id')}>
        {lang === 'id' ? 'English' : 'Bahasa Indonesia'}
      </button>
    </header>
  )

  if (sentUrl) {
    return (
      <div className="page">
        {header}
        <main role="status">
          <h1>{t({ id: 'Tinggal tekan kirim di WhatsApp.', en: 'Now press send in WhatsApp.' })}</h1>
          <p className="hint">{t({ id: 'Jadwal berlaku setelah kami membalas.', en: 'Your time is set once we reply.' })}</p>
          {summary}
          <a className="primary" href={sentUrl} target="_blank" rel="noreferrer"><WhatsAppIcon size={20} /> {t({ id: 'Buka WhatsApp lagi', en: 'Open WhatsApp again' })}</a>
          <button type="button" className="link" onClick={() => window.history.back()}>{t({ id: 'Buat janji lain', en: 'Book another visit' })}</button>
        </main>
      </div>
    )
  }

  return (
    <div className="page">
      {header}
      <main>
        <h1>{saved ? t({ id: `Halo lagi, ${saved.name}.`, en: `Hello again, ${saved.name}.` }) : t({ id: 'Buat janji.', en: 'Book a visit.' })}</h1>
        <p className="hint">
          {saved
            ? t({ id: 'Pilih tanggal dan jam, lalu kirim.', en: 'Choose a date and time, then send.' })
            : t({ id: 'Khusus pasien yang sudah pernah berobat di sini.', en: 'For patients who have visited us before.' })}
        </p>

        <form onSubmit={submit} noValidate>
          <section id="doctor" tabIndex={-1} aria-labelledby="doctor-title">
            <h2 id="doctor-title">{t({ id: 'Pilih dokter', en: 'Choose a doctor' })}</h2>
            {errorText('doctor')}
            {showDoctors ? (
              <>
                <div className="doctors">
                  {DOCTORS.map((d) => (
                    <button type="button" key={d.key} className="doctor" aria-pressed={form.doctor === d.key} aria-label={`${d.name}, ${t(d.label)}`} onClick={() => set({ doctor: d.key })}>
                      <img src={d.photo} alt="" />
                      <strong>{d.shortName}</strong>
                      <small>{t(d.label)}</small>
                    </button>
                  ))}
                  <button type="button" className="option" style={{ gridColumn: `span ${3 - (DOCTORS.length % 3)}` }} aria-pressed={form.doctor === ANY_DOCTOR.key} onClick={() => set({ doctor: ANY_DOCTOR.key })}>
                    {t({ id: 'Saya tidak ingat dokternya\u00a0/ Belum tahu', en: 'I don’t remember my doctor\u00a0/ Not sure yet' })}
                  </button>
                </div>
              </>
            ) : (
              <div className="chosen">
                {doctor.photo && <img src={doctor.photo} alt="" />}
                <strong>{t(doctor.name)}</strong>
                <button type="button" className="link" onClick={() => setShowDoctors(true)}>{t({ id: 'Ganti', en: 'Change' })}</button>
              </div>
            )}
          </section>

          <section id="when" tabIndex={-1} aria-labelledby="when-title">
            <h2 id="when-title">{t({ id: 'Mau datang kapan?', en: 'When would you like to come?' })}</h2>
            {errorText('when')}
            <DateField date={form.date} longDate={longDate} locale={locale} t={t} onPick={(iso) => set({ date: iso, time: slotsFor(iso).includes(form.time) ? form.time : '' })} />
          </section>

          {form.date && (
            <section id="time" tabIndex={-1} aria-labelledby="time-title">
              <h2 id="time-title">{t({ id: 'Jam', en: 'Time' })} <span>(WITA)</span></h2>
              {errorText('time')}
              <div className="times">
                {slots.map((s) => (
                  <button type="button" key={s} className="option" aria-pressed={form.time === s} onClick={() => set({ time: s })}>{showTime(s)}</button>
                ))}
              </div>
            </section>
          )}

          <section>
            <label htmlFor="name">{t({ id: 'Nama pasien', en: 'Patient’s name' })}</label>
            <input maxLength={80} autoComplete="name" {...inputProps('name')} />
            {errorText('name')}
            <label htmlFor="phone">{t({ id: 'Nomor WhatsApp', en: 'WhatsApp number' })}</label>
            <input type="tel" inputMode="tel" placeholder="08xx" autoComplete="tel" {...inputProps('phone')} />
            {errorText('phone')}
            <label htmlFor="plan">{t({ id: 'Rencana kunjungan', en: 'Reason for visit' })}</label>
            <input maxLength={100} autoComplete="off" placeholder={t({ id: 'Kontrol, konsultasi, scaling…', en: 'Check-up, consultation…' })} {...inputProps('plan')} />
            {saved ? (
              <button type="button" className="link" onClick={() => { storePatient(null); restart() }}>
                {t({ id: `Bukan ${saved.name}? Hapus data ini`, en: `Not ${saved.name}? Remove these details` })}
              </button>
            ) : (
              <label className="remember">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                {t({ id: 'Ingat nama, nomor, dan dokter saya di HP ini', en: 'Remember my name, number, and doctor on this phone' })}
              </label>
            )}
          </section>

          {doctor && form.date && form.time && summary}
          <button type="submit" className="primary"><WhatsAppIcon size={20} /> {t({ id: 'Kirim lewat WhatsApp', en: 'Send on WhatsApp' })}</button>
        </form>

        <div className="links">
          <a href={waLink(t({ id: 'Halo Baruga Medical Center, saya mau mengubah atau membatalkan janji saya.\nNama:\nJadwal sekarang:\nJadwal baru:', en: 'Hello Baruga Medical Center, I would like to change or cancel my appointment.\nName:\nCurrent time:\nNew time:' }))} target="_blank" rel="noreferrer">
            {t({ id: 'Ubah atau batalkan jadwal', en: 'Change or cancel a booking' })}
          </a>
          <a href={NEW_PATIENT_URL}>{t({ id: 'Pasien baru? Buat janji di sini', en: 'New patient? Book here' })}</a>
        </div>
      </main>
    </div>
  )
}
