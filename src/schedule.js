// Bookable days and times, the phone number check, and the copy sent to the clinic calendar. Shared by the main site's
// form (components/Booking.jsx) and booking.barugamedicalcenter.com (booking/).
import { BOOKING_API_URL, SCHEDULE } from './config.js'

const pad = (n) => String(n).padStart(2, '0')
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

function allSlots() {
  const out = []
  for (let m = SCHEDULE.startHour * 60; m < SCHEDULE.endHour * 60; m += SCHEDULE.slotMinutes) {
    out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`)
  }
  return out
}

// Slots still bookable on `date`: on today, only those at least 30 minutes away.
export function slotsFor(date, now = new Date()) {
  const slots = allSlots()
  if (date !== isoDate(now)) return slots
  const cutoff = now.getHours() * 60 + now.getMinutes() + 30
  return slots.filter((s) => {
    const [h, m] = s.split(':').map(Number)
    return h * 60 + m >= cutoff
  })
}

const today = () => new Date(new Date().setHours(0, 0, 0, 0))
export const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n)

export function isBookable(d) {
  const open = SCHEDULE.openDays.includes(d.getDay()) && !SCHEDULE.closedDates.includes(isoDate(d))
  return open && d >= today() && slotsFor(isoDate(d)).length > 0
}

// The next `count` bookable days, starting today.
export function upcomingDays(count = 14) {
  const days = []
  for (let d = today(); days.length < count; d = addDays(d, 1)) if (isBookable(d)) days.push(d)
  return days
}

// Every day of the month that is `offset` months from now, for the booking site's calendar.
export function monthDays(offset) {
  const now = today()
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  return Array.from({ length }, (_, i) => addDays(first, i))
}

export const daysFromNow = (iso) => Math.round((new Date(`${iso}T00:00`) - today()) / 864e5)

// The number as digits (with a leading +), or '' if it isn't one. Numbers copied from WhatsApp come
// as "+62 812-3456-7890", sometimes with invisible characters, so only the digits are counted.
export function cleanPhone(value) {
  const phone = value.replace(/[^\d+]/g, '')
  return /^\+?\d{8,15}$/.test(phone) ? phone : ''
}

// Fire-and-forget copy to the clinic calendar. Apps Script needs a "simple" request
// (text/plain, no-cors); the script runs even though the response can't be read.
export function saveToCalendar(booking) {
  if (!BOOKING_API_URL) return
  fetch(BOOKING_API_URL, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(booking),
  }).catch(() => {})
}
