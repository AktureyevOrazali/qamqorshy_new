import { redirect } from 'next/navigation'
import { Activity, CalendarCheck, CheckCircle2, ClipboardCheck, Star, Users } from 'lucide-react'

import { requireUser } from '@/lib/auth'
import { getLangFromCookies } from '@/lib/i18n'
import CaregiverVerifyTable from '@/components/admin/caregiver-verify-table'
import { getAdminVerificationDocuments, getBackendUrl } from '@/lib/api'
import { cookies } from 'next/headers'

type AdminStats = {
  usersCount: number
  clientsCount: number
  caregiversCount: number
  adminsCount: number
  bookingsCount: number
  pendingBookingsCount: number
  acceptedBookingsCount: number
  completedBookingsCount: number
  canceledBookingsCount: number
  reviewsCount: number
  pendingVerificationsCount: number
  verifiedCaregiversCount: number
  unverifiedCaregiversCount: number
}

export default async function AdminPage() {
  const user = await requireUser()
  const lang = await getLangFromCookies()
  if (user.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const store = await cookies()
  const token = store.get('qamqorshy_session')?.value

  const [statsRes, caregiversRes, verificationDocsRes] = await Promise.all([
    fetch(getBackendUrl('/api/admin/stats'), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    }),
    fetch(getBackendUrl('/api/caregivers/admin'), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    }),
    getAdminVerificationDocuments(token || ''),
  ])

  if (!statsRes.ok || !caregiversRes.ok) {
    throw new Error('Failed to fetch admin data')
  }

  const stats = (await statsRes.json()) as AdminStats
  const caregivers = await caregiversRes.json()
  const verificationDocuments = verificationDocsRes.documents

  const tx = {
    ru: {
      title: 'Operations dashboard',
      subtitle: 'Monitor users, bookings, reviews, and caregiver verification.',
      users: 'Users',
      clients: 'Clients',
      caregivers: 'Caregivers',
      bookings: 'Bookings',
      completed: 'Completed',
      pendingVerification: 'Pending verification',
      reviews: 'Reviews',
      workflow: 'Workflow status',
      bookingPipeline: 'Booking pipeline',
      caregiverTrust: 'Caregiver trust',
      specialistVerification: 'Verification queue',
    },
    en: {
      title: 'Operations dashboard',
      subtitle: 'Monitor users, bookings, reviews, and caregiver verification.',
      users: 'Users',
      clients: 'Clients',
      caregivers: 'Caregivers',
      bookings: 'Bookings',
      completed: 'Completed',
      pendingVerification: 'Pending verification',
      reviews: 'Reviews',
      workflow: 'Workflow status',
      bookingPipeline: 'Booking pipeline',
      caregiverTrust: 'Caregiver trust',
      specialistVerification: 'Verification queue',
    },
    kz: {
      title: 'Operations dashboard',
      subtitle: 'Monitor users, bookings, reviews, and caregiver verification.',
      users: 'Users',
      clients: 'Clients',
      caregivers: 'Caregivers',
      bookings: 'Bookings',
      completed: 'Completed',
      pendingVerification: 'Pending verification',
      reviews: 'Reviews',
      workflow: 'Workflow status',
      bookingPipeline: 'Booking pipeline',
      caregiverTrust: 'Caregiver trust',
      specialistVerification: 'Verification queue',
    },
  }[lang]

  const primaryMetrics = [
    { label: tx.users, value: stats.usersCount, detail: `${stats.clientsCount} clients, ${stats.caregiversCount} caregivers`, icon: Users },
    { label: tx.bookings, value: stats.bookingsCount, detail: `${stats.pendingBookingsCount} pending, ${stats.acceptedBookingsCount} accepted`, icon: CalendarCheck },
    { label: tx.completed, value: stats.completedBookingsCount, detail: `${stats.canceledBookingsCount} canceled`, icon: CheckCircle2 },
    { label: tx.pendingVerification, value: stats.pendingVerificationsCount, detail: `${stats.verifiedCaregiversCount} verified`, icon: ClipboardCheck },
    { label: tx.reviews, value: stats.reviewsCount, detail: 'Care quality signal', icon: Star },
  ]

  const workflow = [
    { label: 'Pending bookings', value: stats.pendingBookingsCount },
    { label: 'Accepted bookings', value: stats.acceptedBookingsCount },
    { label: 'Completed bookings', value: stats.completedBookingsCount },
    { label: 'Canceled bookings', value: stats.canceledBookingsCount },
  ]

  const caregiverTrust = [
    { label: 'Pending', value: stats.pendingVerificationsCount },
    { label: 'Verified', value: stats.verifiedCaregiversCount },
    { label: 'Unverified', value: stats.unverifiedCaregiversCount },
  ]

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 md:px-10 md:py-10">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#8d6241]">Admin</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#2d3147] sm:text-4xl md:text-5xl">{tx.title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">{tx.subtitle}</p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#e7dbcf] bg-white px-4 py-3 text-sm font-semibold text-[#2d3147] shadow-sm">
          <Activity className="h-4 w-4 text-[#8d6241]" />
          {stats.adminsCount} admin users
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {primaryMetrics.map((metric) => {
          const Icon = metric.icon

          return (
            <article key={metric.label} className="rounded-lg border border-[#e7dbcf] bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">{metric.label}</p>
                <Icon className="h-5 w-5 text-[#8d6241]" />
              </div>
              <p className="mt-4 text-3xl font-black text-[#2d3147]">{metric.value}</p>
              <p className="mt-1 text-xs text-slate-500">{metric.detail}</p>
            </article>
          )
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-[#e7dbcf] bg-white p-5 shadow-sm">
          <h2 className="font-serif text-xl font-semibold text-[#2d3147]">{tx.bookingPipeline}</h2>
          <div className="mt-4 space-y-3">
            {workflow.map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-lg bg-[#faf9f6] px-4 py-3">
                <span className="text-sm font-semibold text-slate-600">{item.label}</span>
                <span className="text-lg font-black text-[#2d3147]">{item.value}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-[#e7dbcf] bg-white p-5 shadow-sm">
          <h2 className="font-serif text-xl font-semibold text-[#2d3147]">{tx.caregiverTrust}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {caregiverTrust.map((item) => (
              <div key={item.label} className="rounded-lg bg-[#faf9f6] p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">{item.label}</p>
                <p className="mt-2 text-2xl font-black text-[#2d3147]">{item.value}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-8">
        <div className="mb-4">
          <h2 className="font-serif text-2xl font-semibold text-[#2d3147] sm:text-3xl">{tx.specialistVerification}</h2>
          <p className="mt-1 text-sm text-slate-500">Review uploaded files, see who submitted them, and update caregiver status.</p>
        </div>
        <CaregiverVerifyTable initial={caregivers} verificationDocuments={verificationDocuments} />
      </div>
    </section>
  )
}
