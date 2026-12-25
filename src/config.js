// Clinic facts used across the site. Edit here, not in components.

export const CLINIC = {
  name: 'Klinik Utama Baruga Medical Center',
  shortName: 'Baruga Medical Center',
  phoneDisplay: '0851-2101-9161',
  phone: '+6285121019161',
  whatsapp: '6285121019161', // international format without "+"
  partnershipWhatsapp: '6287782319329', // travel/KBIH partnership line (from the partnership proposal)
  email: 'admin@barugamedicalcenter.com',
  addressLines: ['Jl. Raya Baruga No.28, Antang, Kec. Manggala', 'Kota Makassar, Sulawesi Selatan 90234'],
  mapsUrl: 'https://maps.app.goo.gl/yTKFD9eF7oSNfg1E9',
  instagram: 'https://www.instagram.com/barugamedicalcenter/',
  reviewUrl: 'https://g.page/r/CU5zPJWFZ-HQEBE/review', // "write a review" link from Google Business Profile
  facebook: '', // leave empty to hide
  tiktok: '',
}

// Google Business Profile rating shown on the site. Update now and then from the profile.
export const GOOGLE_RATING = { score: '5,0', count: 26 }

// Dental and general practice share the same hours for now.
export const HOURS = [
  { days: { id: 'Senin – Sabtu', en: 'Mon – Sat' }, time: '17:00 – 22:00 WITA' },
  { days: { id: 'Minggu & libur nasional', en: 'Sun & public holidays' }, time: { id: 'Tutup', en: 'Closed' } },
]

// Current promotion shown in the hero. It disappears automatically after `end` (inclusive,
// clinic date); set PROMO to null to hide it. Mirrors the campaign at promo.barugamedicalcenter.com.
export const PROMO = {
  start: '2026-10-23',
  end: '2026-12-31',
  service: 'ortho', // booking option the promo button preselects
  tag: { id: 'Promo Terbatas', en: 'Limited Offer' },
  value: { id: 'Diskon 10%', en: '10% Off' },
  title: { id: 'Perawatan Behel (Ortodonti)', en: 'Orthodontic Treatment (Braces)' },
  perk: { id: 'Plus konsultasi awal GRATIS untuk ortodonti & prostodonti.', en: 'Plus a FREE first consultation for orthodontics & prosthodontics.' },
  terms: { id: 'Syarat & ketentuan berlaku. Kuota terbatas.', en: 'Terms apply. Limited slots.' },
  detailsUrl: 'https://promo.barugamedicalcenter.com/',
}

export function activePromo(now = new Date()) {
  if (!PROMO) return null
  const today = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' })
  return today >= PROMO.start && today <= PROMO.end ? PROMO : null
}

// Google Apps Script web app that copies each booking into the clinic calendar
// (admin@barugamedicalcenter.com). Setup: apps-script/README.md. Empty = WhatsApp only.
export const BOOKING_API_URL = 'https://script.google.com/macros/s/AKfycbzuU4pkHbuLTxBXBD-O1xYy0GHrLlUqdRz8F_9YmXtrwXOl2sp17Rg7dj2yO5QA9c2ASg/exec'

// Adds bookings from the booking site to Booking Pasien in the patient tracker app (its worker/ folder).
// Empty = off.
export const TRACKER_BOOKING_URL = 'https://baruga-booking-push.garlan730.workers.dev/website-booking'

export const waLink = (message = '', number = CLINIC.whatsapp) =>
  `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`

// Doctors grouped by department, in display order. Photos live in /public/img/doctors;
// a missing photo falls back to initials. `service` links a group to a booking option.
export const DOCTOR_GROUPS = [
  {
    service: 'ortho',
    title: { id: 'Spesialis Ortodonti', en: 'Orthodontics' },
    doctors: [
      { name: 'drg. Gerwyn Dewanta P., Sp.Orto', photo: '/img/doctors/gerwyn.jpg' },
      { name: 'drg. Muh. Arizal Fuad Alam, Sp.Ort', photo: '/img/doctors/arizal.jpg' },
    ],
    role: { id: 'Dokter Gigi Spesialis Ortodonti', en: 'Orthodontist' },
  },
  {
    service: 'prosto',
    title: { id: 'Spesialis Prostodonti', en: 'Prosthodontics' },
    doctors: [
      { name: 'drg. Ian Afifah Sudarman, Sp.Pros', photo: '/img/doctors/ian.jpg' },
      { name: 'drg. Andi Adhiyat Takdir, Sp.Pros', photo: '/img/doctors/adhiyat.jpg' },
      { name: 'drg. Rezki Wahyuni Syamsuddin, Sp.Pros', photo: '/img/doctors/rezki.jpg' },
    ],
    role: { id: 'Dokter Gigi Spesialis Prostodonti', en: 'Prosthodontist' },
  },
  {
    service: 'surgery',
    title: { id: 'Spesialis Bedah Mulut & Maksilofasial', en: 'Oral & Maxillofacial Surgery' },
    doctors: [{ name: 'drg. Husnul Basyar, Sp.BMM', photo: '/img/doctors/husnul.jpg' }],
    role: { id: 'Dokter Gigi Spesialis Bedah Mulut & Maksilofasial', en: 'Oral & Maxillofacial Surgeon' },
  },
  {
    service: 'perio',
    title: { id: 'Spesialis Periodonti', en: 'Periodontics' },
    doctors: [{ name: 'drg. Nur Masyta Suriadi, Sp.Perio', photo: '/img/doctors/masyta.jpg' }],
    role: { id: 'Dokter Gigi Spesialis Periodonti', en: 'Periodontist' },
  },
  {
    service: 'dentist',
    title: { id: 'Dokter Gigi', en: 'General Dentistry' },
    doctors: [
      { name: 'drg. Andi Arigoh Asjad', photo: '/img/doctors/arigoh.jpg' },
      { name: 'drg. Andi Akbar Muhrano Sofyan', photo: '/img/doctors/akbar.jpg' },
    ],
    role: { id: 'Dokter Gigi', en: 'Dentist' },
  },
  {
    service: 'gp',
    title: { id: 'Dokter Umum', en: 'General Practice' },
    doctors: [{ name: 'dr. Andi Gunara', photo: '/img/doctors/gunara.jpg' }],
    role: { id: 'Dokter Umum · Vaksin Umroh & Haji', en: 'General Practitioner · Umrah & Hajj Vaccines' },
  },
]

// Display order of the team grid (by name). Doctors not listed follow in group order.
export const TEAM_ORDER = [
  'drg. Gerwyn Dewanta P., Sp.Orto',
  'drg. Andi Adhiyat Takdir, Sp.Pros',
  'drg. Muh. Arizal Fuad Alam, Sp.Ort',
  'drg. Ian Afifah Sudarman, Sp.Pros',
]

// Booking options. `group` points at DOCTOR_GROUPS to offer a doctor choice.
export const SERVICES = [
  { key: 'prosto', group: 'prosto', title: { id: 'Prostodonti (Gigi Palsu)', en: 'Prosthodontics (Dentures)' }, hint: { id: 'Gigi tiruan, crown, implan', en: 'Dentures, crowns, implants' } },
  { key: 'ortho', group: 'ortho', title: { id: 'Ortodonti (Behel)', en: 'Orthodontics (Braces)' }, hint: { id: 'Behel, clear aligner', en: 'Braces, clear aligners' } },
  { key: 'dentist', group: 'dentist', title: { id: 'Perawatan Gigi Umum', en: 'General Dentistry' }, hint: { id: 'Tambal, scaling, cabut gigi', en: 'Fillings, scaling, extractions' } },
  { key: 'specialist', group: null, title: { id: 'Spesialis Lainnya', en: 'Other Specialists' }, hint: { id: 'Bedah mulut, periodonti (gusi)', en: 'Oral surgery, periodontics (gums)' } },
  { key: 'vaccine', group: 'gp', title: { id: 'Vaksin Umroh & Haji', en: 'Umrah & Hajj Vaccine' }, hint: { id: 'Meningitis, polio, ICV', en: 'Meningitis, polio, ICV' } },
  { key: 'gp', group: 'gp', title: { id: 'Dokter Umum', en: 'General Practitioner' }, hint: { id: 'Konsultasi & surat sehat', en: 'Check-ups & certificates' } },
]

// National holidays 2027 (SKB 3 Menteri, setneg.go.id), without those on a Sunday. Add the new
// list every year, plus any other day the clinic closes (cuti bersama is not included).
const CLOSED_DATES = [
  '2027-01-01', '2027-01-05', '2027-02-06', '2027-03-08', '2027-03-10', '2027-03-11', '2027-03-26', '2027-05-01',
  '2027-05-06', '2027-05-17', '2027-05-20', '2027-06-01', '2027-08-17', '2027-12-25',
]
// Bookable times, Monday–Saturday (getDay 1–6), 30-minute slots from 17:00 until 21:30.
export const SCHEDULE = { openDays: [1, 2, 3, 4, 5, 6], startHour: 17, endHour: 22, slotMinutes: 30, closedDates: CLOSED_DATES }
