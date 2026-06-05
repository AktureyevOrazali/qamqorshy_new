'use client'

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useCallback, useEffect, useState } from 'react'

type Booking = {
  id: string
  serviceType: string
  scheduledAt: string
  duration?: number
  status: string
  caregiverId?: string
  price?: number | null
  address?: string | null
  notes?: string | null
  tasks?: unknown
  client?: {
    fullName?: string | null
    clientProfile?: {
      address?: string | null
      about?: string | null
    } | null
  } | null
  reviews: any[]
}

type Update = {
  id: string
  text: string
  checklist?: string | string[] | null
  createdAt: string
}

const QUICK_REPLY_OPTIONS = {
  ru: ['Уход', 'Питание', 'Прогулка', 'Лекарства', 'Гигиена'],
  en: ['Care', 'Meal', 'Walk', 'Medication', 'Hygiene'],
  kz: ['Күтім', 'Тамақтану', 'Серуен', 'Дәрі', 'Гигиена'],
}

const TASK_PROGRESS_OPTIONS = {
  ru: ['Начато', 'В процессе', 'Завершено'],
  en: ['Started', 'Ongoing', 'Finished'],
  kz: ['Басталды', 'Жалғасуда', 'Аяқталды'],
}

const formatChecklist = (checklist: Update['checklist']) => {
  if (Array.isArray(checklist)) {
    return checklist.join(', ')
  }
  return typeof checklist === 'string' ? checklist : ''
}

const parseTasks = (tasks: unknown): string[] => {
  if (Array.isArray(tasks)) {
    return tasks.map((task) => String(task).trim()).filter(Boolean)
  }

  if (typeof tasks === 'string') {
    try {
      const parsed = JSON.parse(tasks)
      if (Array.isArray(parsed)) {
        return parsed.map((task) => String(task).trim()).filter(Boolean)
      }
    } catch {
      return tasks
        .split(',')
        .map((task) => task.replace(/[\[\]"]+/g, '').trim())
        .filter(Boolean)
    }
  }

  return []
}

const formatTask = (task: string) =>
  task
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/(^|\s)\S/g, (letter) => letter.toUpperCase())

const formatDateTime = (value: string | Date) =>
  new Date(value).toLocaleString(undefined, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

const getClientName = (booking?: Booking) => booking?.client?.fullName || 'Client'

const getBookingAddress = (booking?: Booking) => booking?.address || booking?.client?.clientProfile?.address || ''

const getServiceLabel = (serviceType: string) => {
  if (serviceType === 'CHILD') return 'Child care'
  if (serviceType === 'PET') return 'Pet care'
  if (serviceType === 'ELDER') return 'Elder care'
  return serviceType
}

export default function UpdatesPanel({ canPost, dict, lang = 'ru' }: { canPost: boolean; dict: any; lang?: 'ru' | 'en' | 'kz' }) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [bookingId, setBookingId] = useState('')
  const [updates, setUpdates] = useState<Update[]>([])
  const [quickReply, setQuickReply] = useState('')
  const [taskProgress, setTaskProgress] = useState('')
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  // lang is now passed as a prop to avoid SSR issues with 'document'

  const quickReplies = QUICK_REPLY_OPTIONS[lang] || QUICK_REPLY_OPTIONS.ru
  const taskProgressOptions = TASK_PROGRESS_OPTIONS[lang] || TASK_PROGRESS_OPTIONS.ru
  const selectedProgressSummary = quickReply && taskProgress ? `${quickReply}: ${taskProgress}` : ''

  const loadBookings = useCallback(async () => {
    const res = await fetch('/api/bookings')
    const data = await res.json()
    const bookingsList = Array.isArray(data) ? data : (data.bookings || [])
    setBookings(bookingsList)
    if (!bookingId && bookingsList[0]?.id) {
      setBookingId(bookingsList[0].id)
    }
  }, [bookingId])

  const loadUpdates = useCallback(async (id: string) => {
    if (!id) {
      setUpdates([])
      return
    }
    const res = await fetch(`/api/quality-updates?bookingId=${id}`)
    const data = await res.json()
    setUpdates(Array.isArray(data) ? data : (data.updates || []))
  }, [])

  useEffect(() => {
    void loadBookings()
  }, [loadBookings])

  useEffect(() => {
    if (!bookingId) {
      return
    }
    setQuickReply('')
    setTaskProgress('')
    setComment('')
    void loadUpdates(bookingId)
  }, [bookingId, loadUpdates])

  const submitUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedProgressSummary = selectedProgressSummary.trim()
    const trimmedComment = comment.trim()
    if (!bookingId || !trimmedProgressSummary) {
      return
    }
    const res = await fetch('/api/quality-updates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingId,
        text: trimmedComment || trimmedProgressSummary,
        checklist: trimmedProgressSummary,
      }),
    })
    if (!res.ok) {
      return
    }
    setQuickReply('')
    setTaskProgress('')
    setComment('')
    loadUpdates(bookingId)
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const caregiverId = selectedBooking?.caregiverId
    if (!bookingId || !caregiverId || !reviewText.trim()) return
    setSubmittingReview(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          caregiverId,
          rating,
          text: reviewText,
        }),
      })
      if (res.ok) {
        setReviewText('')
        await loadBookings()
      }
    } catch (err) {
      console.error(err)
    } finally {
      setSubmittingReview(false)
    }
  }

  const finishCare = async () => {
    if (!bookingId) return
    
    const confirmed = window.confirm(
      lang === 'ru' 
        ? 'Вы уверены, что хотите завершить уход? Это действие нельзя отменить.' 
        : 'Are you sure you want to finish the care session? This action cannot be undone.'
    )
    
    if (!confirmed) return
    
    setLoading(true)
    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'COMPLETED' }),
      })
      if (res.ok) {
        await loadBookings()
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const selectedBooking = bookings.find((b) => b.id === bookingId)
  const selectedTasks = parseTasks(selectedBooking?.tasks)
  const selectedStart = selectedBooking ? new Date(selectedBooking.scheduledAt) : null
  const selectedEnd =
    selectedStart && selectedBooking?.duration
      ? new Date(selectedStart.getTime() + selectedBooking.duration * 60 * 60 * 1000)
      : null
  const selectedTaskLabels = selectedTasks.map((task) => {
    const label = selectedBooking ? dict?.booking?.tasks?.[selectedBooking.serviceType]?.[task] : null
    return typeof label === 'string' ? label : formatTask(task)
  })
  
  const filteredBookings = bookings.filter(b => 
    b.serviceType.toLowerCase().includes(search.toLowerCase()) ||
    getClientName(b).toLowerCase().includes(search.toLowerCase()) ||
    new Date(b.scheduledAt).toLocaleString().toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="grid gap-4 md:gap-6 md:grid-cols-[340px_1fr] h-auto md:h-[80vh]">
      <aside className="flex flex-col rounded-2xl border border-[#e7dbcf] bg-white p-4 shadow-sm overflow-hidden max-h-[50vh] md:max-h-none md:rounded-[2.5rem] md:p-6">
        <div className="mb-4">
          <h2 className="font-serif text-2xl font-semibold text-[#2d3147] mb-4">{lang === 'ru' ? 'Сессии' : 'Sessions'}</h2>
          <div className="relative">
            <input
              type="text"
              placeholder={lang === 'ru' ? 'Поиск сессий...' : 'Search sessions...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-100 bg-[#faf9f6] px-4 py-2 text-xs outline-none focus:border-[#8d6241] transition-all"
            />
            <span className="absolute right-3 top-2 opacity-30 text-xs">🔍</span>
          </div>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto pr-1 custom-scrollbar">
          {filteredBookings.map((item) => (
            <button
              key={item.id}
              onClick={() => setBookingId(item.id)}
              className={`w-full rounded-2xl border px-4 py-4 text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${
                bookingId === item.id ? 'border-[#8d6241] bg-[#faf7f5] shadow-md' : 'border-slate-50 bg-white hover:border-[#e7dbcf]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-bold text-sm text-[#2d3147]">{getServiceLabel(item.serviceType)}</p>
                  <p className="mt-1 truncate text-[11px] font-semibold text-[#8d6241]">{getClientName(item)}</p>
                </div>
                <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${
                  item.status === 'COMPLETED' ? 'bg-slate-100 text-slate-400' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                }`}>
                  {item.status}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] font-medium text-slate-400">
                <span className="truncate">{formatDateTime(item.scheduledAt)}</span>
                <span className="text-right">{item.duration ? `${item.duration}h` : 'Time TBD'}</span>
              </div>
              {getBookingAddress(item) && (
                <p className="mt-2 truncate text-[10px] text-slate-400">{getBookingAddress(item)}</p>
              )}
            </button>
          ))}
          {filteredBookings.length === 0 && (
            <div className="text-center py-20 opacity-40">
              <span className="text-3xl block mb-2">🎈</span>
              <p className="text-xs italic">{lang === 'ru' ? 'Ничего не найдено' : 'No results found'}</p>
            </div>
          )}
        </div>
      </aside>

      <section className="flex flex-col rounded-[2.5rem] border border-[#e7dbcf] bg-white shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="p-8 pb-4 border-b border-slate-50">
          <div className="flex justify-between items-center">
            <h2 className="font-serif text-3xl font-semibold text-[#2d3147]">
              {lang === 'ru' ? 'Обновления' : 'Updates'} {selectedBooking && <span className="text-[#8d6241]/60"> — {getServiceLabel(selectedBooking.serviceType)}</span>}
            </h2>
            {selectedBooking && selectedBooking.status !== 'COMPLETED' && canPost && (
              <button 
                onClick={finishCare}
                disabled={loading}
                className="rounded-full bg-red-50 px-4 py-1.5 text-[11px] font-bold text-red-600 hover:bg-red-100 transition uppercase tracking-widest border border-red-100"
              >
                {loading ? '...' : (lang === 'ru' ? 'Завершить уход' : 'Finish Care')}
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {selectedBooking && (
            <div className="mb-6 rounded-[1.5rem] border border-[#e7dbcf] bg-[#fffdfb] p-5 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {lang === 'ru' ? 'Выбранный заказ' : 'Selected booking'}
                  </p>
                  <h3 className="mt-1 truncate font-serif text-2xl font-semibold text-[#2d3147]">
                    {getServiceLabel(selectedBooking.serviceType)} for {getClientName(selectedBooking)}
                  </h3>
                </div>
                <div className="rounded-full bg-[#faf7f5] px-4 py-2 text-[10px] font-black uppercase tracking-widest text-[#8d6241]">
                  {selectedBooking.status}
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-4">
                <div className="rounded-2xl bg-[#faf9f6] p-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Client</p>
                  <p className="mt-1 truncate text-sm font-semibold text-[#2d3147]">{getClientName(selectedBooking)}</p>
                </div>
                <div className="rounded-2xl bg-[#faf9f6] p-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Starts</p>
                  <p className="mt-1 text-sm font-semibold text-[#2d3147]">
                    {selectedStart ? formatDateTime(selectedBooking.scheduledAt) : 'TBD'}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#faf9f6] p-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Ends</p>
                  <p className="mt-1 text-sm font-semibold text-[#2d3147]">
                    {selectedEnd ? formatDateTime(selectedEnd) : 'TBD'}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#faf9f6] p-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Duration</p>
                  <p className="mt-1 text-sm font-semibold text-[#2d3147]">{selectedBooking.duration ? `${selectedBooking.duration}h` : 'TBD'}</p>
                </div>
              </div>

              {(getBookingAddress(selectedBooking) || selectedBooking.price || selectedTasks.length > 0 || selectedBooking.notes) && (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {getBookingAddress(selectedBooking) && (
                    <div className="rounded-2xl border border-slate-100 bg-white p-3">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Address</p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{getBookingAddress(selectedBooking)}</p>
                    </div>
                  )}
                  {selectedBooking.price ? (
                    <div className="rounded-2xl border border-slate-100 bg-white p-3">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Offer</p>
                      <p className="mt-1 text-sm font-semibold text-[#8d6241]">{Number(selectedBooking.price).toLocaleString()} KZT</p>
                    </div>
                  ) : null}
                  {selectedTasks.length > 0 && (
                    <div className="rounded-2xl border border-slate-100 bg-white p-3 md:col-span-2">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Tasks</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedTaskLabels.map((task) => (
                          <span key={task} className="rounded-full bg-[#faf7f5] px-3 py-1 text-[10px] font-bold text-[#5d6477]">
                            {task}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedBooking.notes && (
                    <div className="rounded-2xl border border-slate-100 bg-white p-3 md:col-span-2">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Notes</p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{selectedBooking.notes}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {canPost && selectedBooking?.status !== 'COMPLETED' && (
            <form onSubmit={submitUpdate} className="grid grid-cols-1 gap-4 mb-10 bg-[#faf9f6]/50 p-6 rounded-[2rem] border border-slate-50">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                  {lang === 'ru' ? 'Быстрый ответ' : 'Quick reply'}
                </label>
                <select 
                  onChange={(e) => setQuickReply(e.target.value)}
                  className="q-select text-sm"
                  value={quickReply}
                >
                  <option value="" disabled>{lang === 'ru' ? 'Выбрать задачу...' : 'Choose task...'}</option>
                  {quickReplies.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                  {lang === 'ru' ? 'Прогресс задач' : 'Task progress'}
                </label>
                <select
                  value={taskProgress}
                  onChange={(e) => setTaskProgress(e.target.value)}
                  className="q-select text-sm"
                >
                  <option value="" disabled>{lang === 'ru' ? 'Выбрать прогресс...' : 'Choose progress...'}</option>
                  {taskProgressOptions.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={lang === 'ru' ? 'Дополнительный комментарий...' : 'Additional comment...'}
              className="min-h-24 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#8d6241]"
            />
            
            <button 
              type="submit"
              className="rounded-xl bg-[#8d6241] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#724f35] transition shadow-lg shadow-[#8d6241]/20"
              disabled={!selectedProgressSummary}
            >
              {lang === 'ru' ? 'Отправить' : 'Send'}
            </button>
          </form>
        )}
        
        {selectedBooking?.status === 'COMPLETED' && (
          <div className="mb-8 rounded-2xl bg-emerald-50 p-6 border border-emerald-100 flex items-center gap-4">
            <span className="text-3xl">🌿</span>
            <div>
              <p className="font-bold text-emerald-900">{lang === 'ru' ? 'Успешно завершено' : 'Successfully completed'}</p>
              <p className="text-emerald-700 text-sm opacity-80">{lang === 'ru' ? 'Обновления больше не принимаются.' : 'No more updates accepted.'}</p>
            </div>
          </div>
        )}

        {!canPost && selectedBooking?.status === 'COMPLETED' && selectedBooking.reviews.length === 0 && (
          <div className="mb-10 rounded-[2rem] border border-[#e7dbcf] bg-[#fffdfb] p-8 shadow-lg shadow-[#8d6241]/5">
            <h3 className="font-serif text-2xl font-semibold text-[#2d3147] mb-4">
              {lang === 'ru' ? 'Оставить отзыв' : 'Leave a review'}
            </h3>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-2xl transition-all hover:scale-125 ${star <= rating ? 'text-[#d0a144]' : 'text-slate-200'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder={lang === 'ru' ? 'Поделитесь вашим впечатлением...' : 'Share your experience...'}
                className="min-h-24 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#d0a144]"
              />
              <button
                type="submit"
                disabled={submittingReview || !reviewText.trim()}
                className="rounded-xl bg-[#d0a144] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#b88d3a] transition shadow-lg shadow-[#d0a144]/20"
              >
                {submittingReview ? '...' : (lang === 'ru' ? 'Опубликовать отзыв' : 'Post review')}
              </button>
            </form>
          </div>
        )}

        {!canPost && selectedBooking?.status === 'COMPLETED' && selectedBooking.reviews.length > 0 && (
          <div className="mb-10 rounded-[2rem] border border-slate-100 bg-slate-50/50 p-8">
             <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">{lang === 'ru' ? 'Ваш отзыв' : 'Your review'}</h3>
             <div className="flex gap-1 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className={`text-sm ${star <= selectedBooking.reviews[0].rating ? 'text-[#d0a144]' : 'text-slate-200'}`}>★</span>
                ))}
             </div>
             <p className="text-sm text-slate-600 italic">&ldquo;{selectedBooking.reviews[0].text}&rdquo;</p>
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">{lang === 'ru' ? 'История' : 'Timeline'}</h3>
          <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[1px] before:bg-slate-100 pl-8">
            {updates.map((update) => {
              const progress = formatChecklist(update.checklist)
              const hasSeparateComment = !progress || update.text.trim() !== progress.trim()

              return (
                <article key={update.id} className="relative">
                  <div className="absolute -left-[25px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-[#8d6241] shadow-sm"></div>
                  <div className="rounded-2xl border border-slate-100 p-5 bg-white shadow-sm hover:shadow-md transition-shadow">
                    {progress && (
                      <span className="mb-3 inline-flex rounded-full bg-[#faf7f5] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#8d6241]">
                        {progress}
                      </span>
                    )}
                    {hasSeparateComment && (
                      <p className="text-sm text-slate-600 leading-relaxed font-sans">{update.text}</p>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#8d6241]/40 uppercase tracking-widest">
                        {progress && hasSeparateComment ? (lang === 'ru' ? 'Комментарий' : 'Comment') : ''}
                      </span>
                      <span className="text-[9px] text-slate-400 font-medium">🕒 {new Date(update.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </article>
              )
            })}
            {updates.length === 0 && (
              <p className="text-sm text-slate-300 italic py-6">Здесь пока пусто...</p>
            )}
          </div>
          </div>
        </div>
      </section>
    </div>
  )
}
