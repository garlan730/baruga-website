import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { activePromo, BOOKING_API_URL, CLINIC, HOURS, SCHEDULE, SERVICES, waLink } from '../config.js'
import { useLang } from '../i18n.jsx'
import { Reveal, SectionHead } from './ui.jsx'
import { WhatsAppIcon } from './WhatsAppFloat.jsx'

const pad = (n) => String(n).padStart(2, '0')
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

function allSlots() {
  const out = []
  for (let m = SCHEDULE.startHour * 60; m < SCHEDULE.endHour * 60; m += SCHEDULE.slotMinutes) {
    out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`)
  }
  return out
}

// Slots still bookable on `date`: on today, only those at least 30 minutes away.
function slotsFor(date, now = new Date()) {
  const slots = allSlots()
  if (date !== isoDate(now)) return slots
  const cutoff = now.getHours() * 60 + now.getMinutes() + 30
  return slots.filter((s) => {
    const [h, m] = s.split(':').map(Number)
    return h * 60 + m >= cutoff
  })
}

function upcomingDays(count = 14) {
  const days = []
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  while (days.length < count) {
    const open = SCHEDULE.openDays.includes(d.getDay()) && !SCHEDULE.closedDates.includes(isoDate(d))
    if (open && slotsFor(isoDate(d)).length) days.push(new Date(d))
    d.setDate(d.getDate() + 1)
  }
  return days
}

// Fire-and-forget copy to the clinic calendar. Apps Script needs a "simple" request
// (text/plain, no-cors); the script runs even though the response can't be read.
function saveToCalendar(booking) {
  if (!BOOKING_API_URL) return
  fetch(BOOKING_API_URL, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(booking),
  }).catch(() => {})
}

export function BookingContact() {
  const { t } = useLang()
  return (
    <div className="bk-contact">
      <div>
        <h5>{t({ id: 'Alamat', en: 'Address' })}</h5>
        <a href={CLINIC.mapsUrl} target="_blank" rel="noreferrer">
          {CLINIC.addressLines.map((l) => <span key={l}>{l}<br /></span>)}
        </a>
      </div>
      <div>
        <h5>{t({ id: 'Jam Praktik', en: 'Opening Hours' })}</h5>
        {HOURS.map((h, i) => <p key={i}>{t(h.days)}: {t(h.time)}</p>)}
      </div>
      <div>
        <h5>{t({ id: 'Telepon & WhatsApp', en: 'Phone & WhatsApp' })}</h5>
        <a href={`tel:${CLINIC.phone}`}>{CLINIC.phoneDisplay}</a>
      </div>
      <div>
        <h5>Email</h5>
        <a href={`mailto:${CLINIC.email}`}>{CLINIC.email}</a>
      </div>
    </div>
  )
}

// `full` is the roomier version on /buat-janji: tappable dates and times, notes, and a summary.
export function BookingForm({ full = false }) {
  const { t, lang } = useLang()
  const [params] = useSearchParams()
  const promo = activePromo()
  const [form, setForm] = useState({ service: '', name: '', phone: '', date: '', time: '', note: '' })
  const [sentUrl, setSentUrl] = useState('')
  const [usePromo, setUsePromo] = useState(false)
  const sentRef = useRef(null)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  // Links like /buat-janji?layanan=ortho&promo=1 preselect a service (and the promo).
  const fromUrl = params.get('layanan')
  const promoFromUrl = params.get('promo') === '1'
  useEffect(() => {
    if (fromUrl && SERVICES.some((s) => s.key === fromUrl)) setForm((f) => ({ ...f, service: fromUrl }))
    if (promoFromUrl) setUsePromo(true)
  }, [fromUrl, promoFromUrl])

  const days = useMemo(() => upcomingDays(), [])
  const slots = form.date ? slotsFor(form.date) : []
  const locale = lang === 'id' ? 'id-ID' : 'en-GB'
  const dayLabel = (d) => d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })
  const pickDate = (date) => setForm((f) => ({ ...f, date, time: slotsFor(date).includes(f.time) ? f.time : '' }))
  const svc = SERVICES.find((s) => s.key === form.service)
  const showPromo = promo && (form.service === promo.service || usePromo)

  const submit = (e) => {
    e.preventDefault()
    if (!svc) return
    const date = days.find((d) => isoDate(d) === form.date)
    const lines = [
      t({ id: 'Halo Baruga Medical Center, saya mau buat janji:', en: 'Hello Baruga Medical Center, I would like to book an appointment:' }),
      '',
      `${t({ id: 'Nama', en: 'Name' })}: ${form.name.trim()}`,
      `${t({ id: 'No. WhatsApp', en: 'WhatsApp' })}: ${form.phone.trim()}`,
      `${t({ id: 'Layanan', en: 'Service' })}: ${t(svc.title)}`,
      `${t({ id: 'Jadwal', en: 'Time' })}: ${dayLabel(date)}, ${form.time} WITA`,
      showPromo && usePromo ? `${t({ id: 'Promo', en: 'Promo' })}: ${t(promo.value)} ${t(promo.title)}` : null,
      form.note.trim() ? `${t({ id: 'Catatan', en: 'Notes' })}: ${form.note.trim()}` : null,
    ].filter((l) => l !== null)
    // Open WhatsApp first, straight from the click, so popup blockers allow it.
    const url = waLink(lines.join('\n'))
    window.open(url, '_blank', 'noopener')
    saveToCalendar({
      service: svc.key,
      serviceLabel: svc.title.id,
      name: form.name.trim(),
      phone: form.phone.trim(),
      date: form.date,
      time: form.time,
      promo: showPromo && usePromo ? `${promo.value.id} ${promo.title.id}` : '',
    })
    if (full) setSentUrl(url)
  }

  // The confirmation is much shorter than the form, so bring it into view.
  useEffect(() => {
    if (sentUrl) sentRef.current?.scrollIntoView({ block: 'center' })
  }, [sentUrl])

  // Replaces the form once sent, so a second tap can't add the booking to the calendar twice.
  if (sentUrl) {
    return (
      <div className="bk-card bk-sent" role="status" ref={sentRef}>
        <h2>{t({ id: 'Tinggal satu langkah lagi.', en: 'One last step.' })}</h2>
        <p>{t({ id: 'Tekan kirim di WhatsApp supaya permintaan Anda sampai ke tim kami. Jadwal berlaku setelah kami konfirmasi.', en: 'Press send in WhatsApp so your request reaches our team. Your time is set once we confirm it.' })}</p>
        <a href={sentUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
          <WhatsAppIcon size={18} /> {t({ id: 'Buka WhatsApp lagi', en: 'Open WhatsApp again' })}
        </a>
        <button type="button" className="btn btn-secondary" onClick={() => { setSentUrl(''); setForm((f) => ({ ...f, date: '', time: '', note: '' })) }}>
          {t({ id: 'Buat janji lain', en: 'Book another visit' })}
        </button>
      </div>
    )
  }

  return (
    <Reveal as="form" className="bk-card" onSubmit={submit}>
      <fieldset className="bk-field">
        <legend>{t({ id: 'Mau perawatan apa?', en: 'What do you need?' })}</legend>
        <div className="bk-chips">
          {SERVICES.map((s) => (
            <label key={s.key} className={`bk-chip${form.service === s.key ? ' active' : ''}`}>
              <input type="radio" name="service" value={s.key} checked={form.service === s.key} onChange={set('service')} required />
              {t(s.title)}
            </label>
          ))}
        </div>
      </fieldset>

      {showPromo && (
        <label className="bk-promo">
          <input type="checkbox" checked={usePromo} onChange={(e) => setUsePromo(e.target.checked)} />
          <span>
            <strong>{t(promo.value)} {t(promo.title)}</strong> — {t({ id: 'gunakan promo ini', en: 'apply this offer' })}
          </span>
        </label>
      )}

      {full ? (
        <>
          <fieldset className="bk-field">
            <legend>{t({ id: 'Tanggal', en: 'Date' })}</legend>
            <div className="bk-days">
              {days.map((d) => (
                <label key={isoDate(d)} className={`bk-chip bk-day${form.date === isoDate(d) ? ' active' : ''}`}>
                  <input type="radio" name="date" value={isoDate(d)} checked={form.date === isoDate(d)} onChange={(e) => pickDate(e.target.value)} aria-label={dayLabel(d)} required />
                  <span>{d.toLocaleDateString(locale, { weekday: 'short' })}</span>
                  <strong>{d.getDate()}</strong>
                  <span>{d.toLocaleDateString(locale, { month: 'short' })}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="bk-field">
            <legend>{t({ id: 'Jam (WITA)', en: 'Time (WITA)' })}</legend>
            {form.date ? (
              <div className="bk-times">
                {slots.map((s) => (
                  <label key={s} className={`bk-chip${form.time === s ? ' active' : ''}`}>
                    <input type="radio" name="time" value={s} checked={form.time === s} onChange={set('time')} required />
                    {s}
                  </label>
                ))}
              </div>
            ) : (
              <p className="bk-hint">{t({ id: 'Pilih tanggal dulu untuk melihat jamnya.', en: 'Choose a date first to see the times.' })}</p>
            )}
          </fieldset>
        </>
      ) : (
        <div className="bk-row">
          <label>
            {t({ id: 'Tanggal', en: 'Date' })}
            <select required value={form.date} onChange={(e) => pickDate(e.target.value)}>
              <option value="">{t({ id: 'Pilih tanggal', en: 'Choose a date' })}</option>
              {days.map((d) => <option key={isoDate(d)} value={isoDate(d)}>{dayLabel(d)}</option>)}
            </select>
          </label>
          <label>
            {t({ id: 'Jam', en: 'Time' })}
            <select required value={form.time} onChange={set('time')} disabled={!form.date}>
              <option value="">{form.date ? t({ id: 'Pilih jam', en: 'Choose a time' }) : t({ id: 'Pilih tanggal dulu', en: 'Choose a date first' })}</option>
              {slots.map((s) => <option key={s} value={s}>{s} WITA</option>)}
            </select>
          </label>
        </div>
      )}

      <div className="bk-row">
        <label>
          {t({ id: 'Nama', en: 'Name' })}
          <input required value={form.name} onChange={set('name')} autoComplete="name" />
        </label>
        <label>
          {t({ id: 'No. WhatsApp', en: 'WhatsApp number' })}
          <input required type="tel" inputMode="tel" placeholder="08xx" pattern="[0-9+\s\-]{8,16}" title={t({ id: 'Contoh: 081234567890', en: 'Example: 081234567890' })} value={form.phone} onChange={set('phone')} autoComplete="tel" />
        </label>
      </div>

      {full && (
        <>
          <div className="bk-row bk-row-single">
            <label>
              {t({ id: 'Keluhan atau catatan (opsional)', en: 'Concern or notes (optional)' })}
              <textarea rows={3} maxLength={500} value={form.note} onChange={set('note')} />
            </label>
          </div>
          {svc && form.date && form.time && (
            <p className="bk-summary">
              <strong>{t(svc.title)}</strong>
              {dayLabel(days.find((d) => isoDate(d) === form.date))}, {form.time} WITA
            </p>
          )}
        </>
      )}

      <button type="submit" className="btn btn-primary bk-submit">
        <WhatsAppIcon size={18} /> {t({ id: 'Kirim via WhatsApp', en: 'Send via WhatsApp' })}
      </button>
      <p className="bk-note">{t({ id: 'Belum pasti jadwalnya? Chat saja dulu — kami bantu carikan waktu yang pas.', en: 'Not sure about the time? Just message us — we’ll help find a slot.' })}</p>
    </Reveal>
  )
}

export default function Booking() {
  return (
    <section className="booking-section" id="contact">
      <div className="container bk-wrap">
        <div className="bk-intro">
          <SectionHead
            label={{ id: 'Buat Janji', en: 'Book an Appointment' }}
            title={{ id: 'Atur jadwal kunjungan Anda.', en: 'Schedule your visit.' }}
            text={{ id: 'Isi formulir singkat ini, lalu kirim lewat WhatsApp. Tim kami akan membalas untuk konfirmasi jadwal.', en: 'Fill in this short form and send it via WhatsApp. Our team will reply to confirm.' }}
          />
          <BookingContact />
        </div>

        <BookingForm />
      </div>
    </section>
  )
}
