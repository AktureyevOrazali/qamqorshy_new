'use client'

import { useMemo, useState } from 'react'
import { CheckCircle2, ExternalLink, FileText, ShieldAlert, XCircle } from 'lucide-react'

import { getBackendUrl, type VerificationDocument } from '@/lib/api'

type Caregiver = {
  id: string
  fullName: string
  email: string
  verificationDocumentsCount?: number
  caregiver: {
    verificationStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED'
    categories: string
  } | null
}

type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

const profileStatusColors = {
  UNVERIFIED: 'bg-slate-100 text-slate-600',
  PENDING: 'bg-amber-100 text-amber-700',
  VERIFIED: 'bg-emerald-100 text-emerald-700',
}

const docStatusColors = {
  PENDING: 'border-amber-200 bg-amber-50 text-amber-700',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  REJECTED: 'border-rose-200 bg-rose-50 text-rose-700',
}

const documentTypeLabels = {
  ID_CARD: 'ID card',
  DIPLOMA: 'Diploma',
  CERTIFICATE: 'Certificate',
}

export default function CaregiverVerifyTable({
  initial,
  verificationDocuments,
}: {
  initial: Caregiver[]
  verificationDocuments: VerificationDocument[]
}) {
  const [rows, setRows] = useState(initial)
  const [documents, setDocuments] = useState(verificationDocuments)
  const [comments, setComments] = useState<Record<string, string>>(
    Object.fromEntries(verificationDocuments.map((doc) => [doc.id, doc.adminComment || '']))
  )
  const [message, setMessage] = useState('')
  const [reviewingId, setReviewingId] = useState<string | null>(null)

  const orderedDocuments = useMemo(
    () =>
      [...documents].sort((a, b) => {
        if (a.status === 'PENDING' && b.status !== 'PENDING') return -1
        if (a.status !== 'PENDING' && b.status === 'PENDING') return 1
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }),
    [documents]
  )

  const pendingDocuments = documents.filter((doc) => doc.status === 'PENDING').length

  const reviewDocument = async (id: string, status: ReviewStatus) => {
    setReviewingId(id)
    setMessage('')

    try {
      const res = await fetch(`/api/verification-documents/admin/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminComment: comments[id] || '' }),
      })

      const payload = await res.json()

      if (!res.ok) {
        setMessage(payload.detail || 'Review action failed')
        return
      }

      const updated = payload as VerificationDocument
      setDocuments((prev) => prev.map((doc) => (doc.id === id ? updated : doc)))
      setRows((prev) =>
        prev.map((row) =>
          row.id === updated.caregiverUserId && row.caregiver && updated.caregiverVerificationStatus
            ? {
                ...row,
                caregiver: {
                  ...row.caregiver,
                  verificationStatus: updated.caregiverVerificationStatus,
                },
              }
            : row
        )
      )
      setMessage(`Document ${status.toLowerCase()} successfully`)
    } catch {
      setMessage('Review action failed')
    } finally {
      setReviewingId(null)
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <section className="rounded-lg border border-[#e7dbcf] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#2d3147]">Uploaded documents</h3>
            <p className="mt-1 text-sm text-slate-500">{pendingDocuments} pending review</p>
          </div>
          {message ? (
            <div className="rounded-lg border border-[#8d6241]/15 bg-[#8d6241]/5 px-3 py-2 text-sm font-semibold text-[#8d6241]">
              {message}
            </div>
          ) : null}
        </div>

        <div className="mt-5 space-y-3">
          {orderedDocuments.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-500">
              No uploaded documents yet.
            </div>
          ) : (
            orderedDocuments.map((doc) => (
              <article key={doc.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <FileText className="h-4 w-4 text-[#8d6241]" />
                      <p className="font-semibold text-[#2d3147]">{documentTypeLabels[doc.documentType]}</p>
                      <span
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold uppercase tracking-widest ${
                          docStatusColors[doc.status]
                        }`}
                      >
                        {doc.status}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                      <p>
                        <span className="font-semibold text-[#2d3147]">Uploaded by:</span>{' '}
                        {doc.caregiverFullName || 'Unknown caregiver'}
                      </p>
                      <p>
                        <span className="font-semibold text-[#2d3147]">Email:</span> {doc.caregiverEmail || 'Unknown'}
                      </p>
                      <p>
                        <span className="font-semibold text-[#2d3147]">Uploaded:</span>{' '}
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                      <p>
                        <span className="font-semibold text-[#2d3147]">Profile status:</span>{' '}
                        {doc.caregiverVerificationStatus || 'UNVERIFIED'}
                      </p>
                    </div>

                    {doc.originalFileName ? (
                      <p className="mt-2 truncate text-sm text-slate-500">{doc.originalFileName}</p>
                    ) : null}
                    {doc.adminComment ? (
                      <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">{doc.adminComment}</p>
                    ) : null}
                  </div>

                  <a
                    href={getBackendUrl(doc.fileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#d7c7b8] px-3 py-2 text-sm font-semibold text-[#8d6241] transition hover:bg-[#faf9f6]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open
                  </a>
                </div>

                <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto_auto]">
                  <input
                    type="text"
                    placeholder="Admin comment"
                    value={comments[doc.id] || ''}
                    onChange={(e) => setComments((prev) => ({ ...prev, [doc.id]: e.target.value }))}
                    className="rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
                  />
                  <button
                    type="button"
                    onClick={() => reviewDocument(doc.id, 'REJECTED')}
                    disabled={reviewingId === doc.id}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewDocument(doc.id, 'APPROVED')}
                    disabled={reviewingId === doc.id}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8d6241] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#724f35] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <aside className="rounded-lg border border-[#e7dbcf] bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#2d3147]">Caregiver directory</h3>
            <p className="mt-1 text-sm text-slate-500">{rows.length} specialists</p>
          </div>
          <ShieldAlert className="h-5 w-5 text-[#8d6241]" />
        </div>

        <div className="mt-5 space-y-3">
          {rows.map((row) => {
            const status = row.caregiver?.verificationStatus || 'UNVERIFIED'

            return (
              <article key={row.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#2d3147]">{row.fullName}</p>
                    <p className="mt-1 truncate text-sm text-slate-500">{row.email}</p>
                  </div>
                  <span className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-widest ${profileStatusColors[status]}`}>
                    {status}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1">{row.verificationDocumentsCount || 0} docs</span>
                  {row.caregiver?.categories ? (
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1">{row.caregiver.categories}</span>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      </aside>
    </div>
  )
}
