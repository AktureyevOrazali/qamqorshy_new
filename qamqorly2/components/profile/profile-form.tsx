'use client'

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, FileText, ShieldCheck, UploadCloud, XCircle } from 'lucide-react'

import { getBackendUrl, type VerificationDocument } from '@/lib/api'

type ProfileProps = {
  lang: 'ru' | 'en' | 'kz'
  role: 'CLIENT' | 'CAREGIVER' | 'ADMIN'
  fullName: string
  phone: string
  address?: string
  about?: string
  bio?: string
  experienceYears?: number
  hourlyRate?: number
  categories?: string
  verificationStatus?: string
  idCardUrl?: string
  diplomaUrl?: string
  verificationDocuments: VerificationDocument[]
  dict: any
}

type UploadType = 'ID_CARD' | 'DIPLOMA' | 'CERTIFICATE'

const allowedUploadTypes = new Set(['image/jpeg', 'image/png', 'application/pdf'])

export default function ProfileForm({
  dict,
  lang,
  verificationDocuments,
  ...props
}: ProfileProps) {
  const [form, setForm] = useState(props)
  const [message, setMessage] = useState('')
  const [documents, setDocuments] = useState<VerificationDocument[]>(verificationDocuments)
  const [documentType, setDocumentType] = useState<UploadType>('ID_CARD')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const isCaregiver = form.role === 'CAREGIVER'

  const copy = {
    ru: {
      profile: 'Profile',
      basics: 'Basic information',
      contact: 'Contact details',
      caregiver: 'Caregiver details',
      client: 'Client details',
      verification: 'Verification documents',
      fullName: 'Full name',
      phone: 'Phone',
      address: 'Address',
      about: 'About family and needs',
      bio: 'Biography',
      experience: 'Experience, years',
      hourlyRate: 'Hourly rate, KZT/hour',
      categories: 'Categories',
      save: 'Save changes',
      upload: 'Upload',
      uploading: 'Uploading',
      chooseFile: 'Choose a JPG, PNG, or PDF file first',
      badType: 'Only JPG, PNG, and PDF files are allowed',
      noDocs: 'No documents uploaded yet.',
      openFile: 'Open file',
      adminComment: 'Admin comment',
      uploadSuccess: 'Document uploaded and sent for review',
    },
    en: {
      profile: 'Profile',
      basics: 'Basic information',
      contact: 'Contact details',
      caregiver: 'Caregiver details',
      client: 'Client details',
      verification: 'Verification documents',
      fullName: 'Full name',
      phone: 'Phone',
      address: 'Address',
      about: 'About family and needs',
      bio: 'Biography',
      experience: 'Experience, years',
      hourlyRate: 'Hourly rate, KZT/hour',
      categories: 'Categories',
      save: 'Save changes',
      upload: 'Upload',
      uploading: 'Uploading',
      chooseFile: 'Choose a JPG, PNG, or PDF file first',
      badType: 'Only JPG, PNG, and PDF files are allowed',
      noDocs: 'No documents uploaded yet.',
      openFile: 'Open file',
      adminComment: 'Admin comment',
      uploadSuccess: 'Document uploaded and sent for review',
    },
    kz: {
      profile: 'Profile',
      basics: 'Basic information',
      contact: 'Contact details',
      caregiver: 'Caregiver details',
      client: 'Client details',
      verification: 'Verification documents',
      fullName: 'Full name',
      phone: 'Phone',
      address: 'Address',
      about: 'About family and needs',
      bio: 'Biography',
      experience: 'Experience, years',
      hourlyRate: 'Hourly rate, KZT/hour',
      categories: 'Categories',
      save: 'Save changes',
      upload: 'Upload',
      uploading: 'Uploading',
      chooseFile: 'Choose a JPG, PNG, or PDF file first',
      badType: 'Only JPG, PNG, and PDF files are allowed',
      noDocs: 'No documents uploaded yet.',
      openFile: 'Open file',
      adminComment: 'Admin comment',
      uploadSuccess: 'Document uploaded and sent for review',
    },
  }[lang]

  const updateField = (key: keyof typeof form, value: string | number) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const statusColors = {
    UNVERIFIED: 'bg-slate-100 text-slate-600',
    PENDING: 'bg-amber-100 text-amber-700',
    VERIFIED: 'bg-emerald-100 text-emerald-700',
  }

  const docStatusColors = {
    PENDING: 'border-amber-200 bg-amber-50 text-amber-700',
    APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    REJECTED: 'border-rose-200 bg-rose-50 text-rose-700',
  }

  const docStatusIcon = {
    PENDING: AlertCircle,
    APPROVED: CheckCircle2,
    REJECTED: XCircle,
  }

  const documentTypeLabel = useMemo(
    () => ({
      ID_CARD: 'ID card',
      DIPLOMA: 'Diploma',
      CERTIFICATE: 'Certificate',
    }),
    []
  )

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setMessage(res.ok ? 'Profile saved' : data.error || data.detail || 'Save failed')
  }

  const uploadDocument = async () => {
    if (!selectedFile) {
      setMessage(copy.chooseFile)
      return
    }

    if (!allowedUploadTypes.has(selectedFile.type)) {
      setMessage(copy.badType)
      return
    }

    const payload = new FormData()
    payload.append('documentType', documentType)
    payload.append('file', selectedFile)

    setUploading(true)
    setMessage('')

    try {
      const res = await fetch('/api/verification-documents', {
        method: 'POST',
        body: payload,
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.detail || 'Failed to upload document')
        return
      }

      setDocuments((prev) => [data, ...prev])
      setForm((prev) => ({ ...prev, verificationStatus: 'PENDING' }))
      setSelectedFile(null)
      setMessage(copy.uploadSuccess)
    } catch {
      setMessage('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={save} className="mx-auto max-w-5xl space-y-5 pb-20">
      <section className="rounded-lg border border-[#e7dbcf] bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#2d3147] md:text-3xl">
              {dict.nav?.profile || copy.profile}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{copy.contact}</p>
          </div>
          {isCaregiver ? (
            <div
              className={`inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-widest ${
                statusColors[form.verificationStatus as keyof typeof statusColors] || statusColors.UNVERIFIED
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              {(dict.common?.verificationStatus?.[form.verificationStatus || 'UNVERIFIED'] as string) ||
                form.verificationStatus ||
                'UNVERIFIED'}
            </div>
          ) : null}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{copy.fullName}</span>
            <input
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
            />
          </label>
          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{copy.phone}</span>
            <input
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
            />
          </label>
        </div>
      </section>

      {form.role === 'CLIENT' ? (
        <section className="rounded-lg border border-[#e7dbcf] bg-white p-5 shadow-sm md:p-6">
          <h3 className="font-serif text-xl font-semibold text-[#2d3147]">{copy.client}</h3>
          <div className="mt-4 grid gap-4">
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{copy.address}</span>
              <textarea
                className="min-h-24 w-full resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
                value={form.address || ''}
                onChange={(e) => updateField('address', e.target.value)}
              />
            </label>
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{copy.about}</span>
              <textarea
                className="min-h-32 w-full resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
                value={form.about || ''}
                onChange={(e) => updateField('about', e.target.value)}
              />
            </label>
          </div>
        </section>
      ) : null}

      {isCaregiver ? (
        <section className="rounded-lg border border-[#e7dbcf] bg-white p-5 shadow-sm md:p-6">
          <h3 className="font-serif text-xl font-semibold text-[#2d3147]">{copy.caregiver}</h3>
          <div className="mt-4 grid gap-4">
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{copy.bio}</span>
              <textarea
                className="min-h-32 w-full resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
                value={form.bio || ''}
                onChange={(e) => updateField('bio', e.target.value)}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{copy.categories}</span>
              <input
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
                value={form.categories || ''}
                onChange={(e) => updateField('categories', e.target.value)}
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{copy.experience}</span>
                <input
                  type="number"
                  min={0}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
                  value={form.experienceYears || 0}
                  onChange={(e) => updateField('experienceYears', Number(e.target.value))}
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{copy.hourlyRate}</span>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
                  value={form.hourlyRate || 0}
                  onChange={(e) => updateField('hourlyRate', Number(e.target.value))}
                />
              </label>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#2d3147]">{copy.verification}</h3>
                <p className="mt-1 text-sm text-slate-500">Required for caregivers: ID card and diploma.</p>
              </div>
              <span className="text-sm font-semibold text-slate-500">{documents.length} uploaded</span>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-[180px_1fr_auto]">
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value as UploadType)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
              >
                <option value="ID_CARD">{documentTypeLabel.ID_CARD}</option>
                <option value="DIPLOMA">{documentTypeLabel.DIPLOMA}</option>
                <option value="CERTIFICATE">{documentTypeLabel.CERTIFICATE}</option>
              </select>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 transition hover:border-[#8d6241] hover:bg-white">
                <FileText className="h-4 w-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{selectedFile?.name || copy.chooseFile}</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>
              <button
                type="button"
                onClick={uploadDocument}
                disabled={uploading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8d6241] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#724f35] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <UploadCloud className="h-4 w-4" />
                {uploading ? copy.uploading : copy.upload}
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {documents.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                  {copy.noDocs}
                </div>
              ) : (
                documents.map((doc) => {
                  const StatusIcon = docStatusIcon[doc.status]

                  return (
                    <article key={doc.id} className="rounded-lg border border-slate-200 bg-white p-4">
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[#2d3147]">{documentTypeLabel[doc.documentType]}</p>
                            <span
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold uppercase tracking-widest ${
                                docStatusColors[doc.status]
                              }`}
                            >
                              <StatusIcon className="h-3.5 w-3.5" />
                              {doc.status}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-sm text-slate-500">{doc.originalFileName || doc.fileUrl}</p>
                          {doc.adminComment ? (
                            <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                              {copy.adminComment}: {doc.adminComment}
                            </p>
                          ) : null}
                        </div>
                        <a
                          href={getBackendUrl(doc.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center rounded-lg border border-[#d7c7b8] px-3 py-2 text-sm font-semibold text-[#8d6241] transition hover:bg-[#faf9f6]"
                        >
                          {copy.openFile}
                        </a>
                      </div>
                    </article>
                  )
                })
              )}
            </div>
          </div>
        </section>
      ) : null}

      {message ? (
        <p className="rounded-lg border border-[#8d6241]/15 bg-[#8d6241]/5 px-4 py-3 text-sm font-semibold text-[#8d6241]">
          {message}
        </p>
      ) : null}

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-[#8d6241] px-6 py-3 text-sm font-bold uppercase tracking-widest text-white shadow-sm transition hover:bg-[#724f35]"
        >
          {copy.save}
        </button>
      </div>
    </form>
  )
}
