# Quality Check Caregiver Presets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve the quality check panel with language- and service-specific caregiver quick update presets plus a cleaner, lighter interface.

**Architecture:** Keep the change inside the existing Next.js quality panel. Add local helper maps for service labels, preset messages, checklist placeholders, and empty-state copy, then render caregiver presets as chips based on `selectedBooking.serviceType`. Backend contracts and API routes stay unchanged.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS, lucide-react.

---

## File Structure

- Modify `qamqorly2/components/quality/updates-panel.tsx`
  - Owns quality session list, update form, review form, and timeline.
  - Add typed service/language helpers and service-specific preset copy.
  - Replace preset `<select>` with compact button chips.
  - Fix broken Cyrillic and clean the panel styling.
- Modify `qamqorly2/app/quality/page.tsx`
  - Fix broken Russian and Kazakh title/description strings.
  - Reduce page intro text weight so the panel remains the primary UI.

## Task 1: Fix Quality Page Copy

**Files:**
- Modify: `C:\Users\Admin\Qamqorhy\qamqorly2\app\quality\page.tsx`

- [ ] **Step 1: Replace broken localized page copy**

Use these exact `tx` values in `QualityPage`:

```tsx
  const tx = {
    ru: {
      title: 'Контроль качества',
      desc: 'Следите за сессиями ухода, обновлениями и итоговым отзывом.',
    },
    en: {
      title: 'Quality Control',
      desc: 'Track care sessions, updates, and final review.',
    },
    kz: {
      title: 'Сапаны бақылау',
      desc: 'Күтім сессияларын, жаңартуларды және қорытынды пікірді қадағалаңыз.',
    },
  }[lang]
```

- [ ] **Step 2: Tighten the page header**

Update the header wrapper classes to:

```tsx
      <div className="mb-6 max-w-2xl md:mb-8">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#2d3147] sm:text-4xl">{tx.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base">
          {tx.desc}
        </p>
      </div>
```

- [ ] **Step 3: Run a syntax check through build later**

No separate test exists for this page. Task 3 runs the build.

## Task 2: Add Service-Specific Quality Presets

**Files:**
- Modify: `C:\Users\Admin\Qamqorhy\qamqorly2\components\quality\updates-panel.tsx`

- [ ] **Step 1: Add imports for icons**

Replace the current React-only import section with:

```tsx
import { Baby, CheckCircle2, Clock3, PawPrint, Search, Send, UserRound } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
```

- [ ] **Step 2: Add service and language types**

Insert after the `Update` type:

```tsx
type Lang = 'ru' | 'en' | 'kz'
type ServiceType = 'CHILD' | 'PET' | 'ELDER'
type PresetMessages = Record<Lang, Record<ServiceType, string[]>>
```

- [ ] **Step 3: Replace `PRESET_MESSAGES` with the full matrix**

Replace the existing `PRESET_MESSAGES` constant with:

```tsx
const PRESET_MESSAGES: PresetMessages = {
  ru: {
    CHILD: [
      'Ребёнок в безопасности, мы начали уход.',
      'Забрали ребёнка и уже дома.',
      'Перекус готов, ребёнок поел спокойно.',
      'Домашнее задание проверено.',
      'Поиграли и сделали спокойную паузу.',
      'Ребёнок готовится ко сну.',
      'Настроение хорошее, всё идёт по плану.',
      'Передача родителям завершена.',
    ],
    PET: [
      'Питомец в порядке, уход начат.',
      'Прогулка завершена.',
      'Кормление выполнено.',
      'Свежая вода налита.',
      'Питомец активный и спокойный.',
      'Лоток/место отдыха проверены.',
      'Дом закрыт, ключи переданы по инструкции.',
      'Визит завершён, питомец отдыхает.',
    ],
    ELDER: [
      'Уход начат, самочувствие спокойное.',
      'Приём пищи завершён.',
      'Напоминание о лекарствах выполнено.',
      'Короткая прогулка завершена.',
      'Показатели записаны по инструкции.',
      'Помогли с гигиеной и комфортом.',
      'Настроение хорошее, жалоб нет.',
      'Сессия завершена, всё передано семье.',
    ],
  },
  en: {
    CHILD: [
      'Child is safe and care has started.',
      'Pickup is complete and we are home.',
      'Snack is ready and the child ate calmly.',
      'Homework has been checked.',
      'We played and took a quiet break.',
      'The child is getting ready for bedtime.',
      'Mood is good and everything is on track.',
      'Handoff to parents is complete.',
    ],
    PET: [
      'Pet is doing well and the visit has started.',
      'Walk is complete.',
      'Feeding is complete.',
      'Fresh water has been refilled.',
      'Pet is active and calm.',
      'Litter/rest area has been checked.',
      'Home is locked and keys were handled as instructed.',
      'Visit is complete and the pet is resting.',
    ],
    ELDER: [
      'Care has started and wellbeing is stable.',
      'Meal is complete.',
      'Medication reminder is complete.',
      'Short walk is complete.',
      'Readings were logged as instructed.',
      'Hygiene and comfort support is complete.',
      'Mood is good, no concerns reported.',
      'Session is complete and family handoff is done.',
    ],
  },
  kz: {
    CHILD: [
      'Бала қауіпсіз, күтім басталды.',
      'Баланы алып, үйге келдік.',
      'Жеңіл ас дайын, бала тыныш тамақтанды.',
      'Үй тапсырмасы тексерілді.',
      'Ойнап, тыныш үзіліс жасадық.',
      'Бала ұйқыға дайындалып жатыр.',
      'Көңіл-күйі жақсы, бәрі жоспар бойынша.',
      'Ата-анаға тапсыру аяқталды.',
    ],
    PET: [
      'Үй жануары жақсы, күтім басталды.',
      'Серуен аяқталды.',
      'Тамақтандыру орындалды.',
      'Таза су құйылды.',
      'Үй жануары белсенді және тыныш.',
      'Демалу орны тексерілді.',
      'Үй жабылды, кілт нұсқаулық бойынша тапсырылды.',
      'Визит аяқталды, үй жануары демалып жатыр.',
    ],
    ELDER: [
      'Күтім басталды, жағдайы тұрақты.',
      'Тамақтану аяқталды.',
      'Дәрі туралы ескерту орындалды.',
      'Қысқа серуен аяқталды.',
      'Көрсеткіштер нұсқаулық бойынша жазылды.',
      'Гигиена және жайлылық бойынша көмек көрсетілді.',
      'Көңіл-күйі жақсы, шағым жоқ.',
      'Сессия аяқталды, отбасыға ақпарат берілді.',
    ],
  },
}
```

- [ ] **Step 4: Add helper maps and functions**

Insert after `PRESET_MESSAGES`:

```tsx
const SERVICE_LABELS: Record<Lang, Record<ServiceType, string>> = {
  ru: { CHILD: 'Уход за детьми', PET: 'Уход за питомцами', ELDER: 'Уход за пожилыми' },
  en: { CHILD: 'Child care', PET: 'Pet care', ELDER: 'Elder care' },
  kz: { CHILD: 'Балаларға күтім', PET: 'Үй жануарларына күтім', ELDER: 'Қарттарға күтім' },
}

const CHECKLIST_PLACEHOLDERS: Record<Lang, Record<ServiceType, string>> = {
  ru: {
    CHILD: 'еда, домашка, сон...',
    PET: 'прогулка, корм, вода...',
    ELDER: 'еда, лекарства, прогулка...',
  },
  en: {
    CHILD: 'meal, homework, nap...',
    PET: 'walk, food, water...',
    ELDER: 'meal, medication, walk...',
  },
  kz: {
    CHILD: 'тамақ, сабақ, ұйқы...',
    PET: 'серуен, тамақ, су...',
    ELDER: 'тамақ, дәрі, серуен...',
  },
}

const EMPTY_TEXT: Record<Lang, { sessions: string; timeline: string }> = {
  ru: { sessions: 'Сессий не найдено', timeline: 'Пока нет обновлений' },
  en: { sessions: 'No sessions found', timeline: 'No updates yet' },
  kz: { sessions: 'Сессия табылмады', timeline: 'Әзірге жаңарту жоқ' },
}

function getServiceType(value?: string): ServiceType {
  if (value === 'CHILD' || value === 'PET' || value === 'ELDER') {
    return value
  }
  return 'ELDER'
}
```

- [ ] **Step 5: Update preset selection logic**

Replace:

```tsx
  const presets = PRESET_MESSAGES[lang] || PRESET_MESSAGES.ru
```

with:

```tsx
  const selectedServiceType = getServiceType(selectedBooking?.serviceType)
  const serviceLabel = SERVICE_LABELS[lang][selectedServiceType]
  const presets = PRESET_MESSAGES[lang][selectedServiceType]
  const checklistPlaceholder = CHECKLIST_PLACEHOLDERS[lang][selectedServiceType]
  const emptyText = EMPTY_TEXT[lang]
```

Move this block below the `selectedBooking` declaration so `selectedBooking` is in scope.

## Task 3: Clean Up Quality Panel UI

**Files:**
- Modify: `C:\Users\Admin\Qamqorhy\qamqorly2\components\quality\updates-panel.tsx`

- [ ] **Step 1: Replace broken labels in the component**

Use readable localized strings for:

```tsx
const ui = {
  sessions: lang === 'ru' ? 'Сессии' : lang === 'kz' ? 'Сессиялар' : 'Sessions',
  search: lang === 'ru' ? 'Поиск' : lang === 'kz' ? 'Іздеу' : 'Search',
  updates: lang === 'ru' ? 'Обновления' : lang === 'kz' ? 'Жаңартулар' : 'Updates',
  quickReply: lang === 'ru' ? 'Быстрое сообщение' : lang === 'kz' ? 'Жылдам хабарлама' : 'Quick update',
  progress: lang === 'ru' ? 'Прогресс' : lang === 'kz' ? 'Прогресс' : 'Progress',
  message: lang === 'ru' ? 'Сообщение' : lang === 'kz' ? 'Хабарлама' : 'Message',
  send: lang === 'ru' ? 'Отправить' : lang === 'kz' ? 'Жіберу' : 'Send',
  finish: lang === 'ru' ? 'Завершить' : lang === 'kz' ? 'Аяқтау' : 'Finish',
  completed: lang === 'ru' ? 'Сессия завершена' : lang === 'kz' ? 'Сессия аяқталды' : 'Session completed',
  noMoreUpdates: lang === 'ru' ? 'Новые обновления закрыты.' : lang === 'kz' ? 'Жаңа жаңартулар жабық.' : 'New updates are closed.',
  leaveReview: lang === 'ru' ? 'Оставить отзыв' : lang === 'kz' ? 'Пікір қалдыру' : 'Leave a review',
  yourReview: lang === 'ru' ? 'Ваш отзыв' : lang === 'kz' ? 'Сіздің пікіріңіз' : 'Your review',
  timeline: lang === 'ru' ? 'История' : lang === 'kz' ? 'Тарих' : 'Timeline',
}
```

- [ ] **Step 2: Replace the dropdown with preset chips**

Inside the caregiver form, replace the quick reply `<select>` block with:

```tsx
              <div className="space-y-2">
                <label className="pl-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {ui.quickReply}
                </label>
                <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar md:flex-wrap">
                  {presets.map((message) => (
                    <button
                      key={message}
                      type="button"
                      onClick={() => setText(message)}
                      className={`shrink-0 rounded-full border px-3 py-2 text-xs font-medium transition ${
                        text === message
                          ? 'border-[#8d6241] bg-[#8d6241] text-white shadow-sm'
                          : 'border-[#e7dbcf] bg-white text-slate-600 hover:border-[#8d6241]/40 hover:text-[#8d6241]'
                      }`}
                    >
                      {message}
                    </button>
                  ))}
                </div>
              </div>
```

- [ ] **Step 3: Update form fields**

Use `checklistPlaceholder` for the progress input and a localized message placeholder:

```tsx
                <input
                  value={checklist}
                  onChange={(e) => setChecklist(e.target.value)}
                  placeholder={checklistPlaceholder}
                  className="w-full rounded-xl border border-[#e7dbcf] bg-white px-4 py-2.5 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
                />
```

```tsx
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={lang === 'ru' ? 'Напишите короткое обновление...' : lang === 'kz' ? 'Қысқа жаңарту жазыңыз...' : 'Write a short update...'}
                className="min-h-24 w-full resize-none rounded-xl border border-[#e7dbcf] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d6241] focus:ring-2 focus:ring-[#8d6241]/10"
              />
```

- [ ] **Step 4: Use readable service labels**

Render `serviceLabel` in the main header, and use `SERVICE_LABELS[lang][getServiceType(item.serviceType)]` for sidebar items instead of raw enum values.

- [ ] **Step 5: Remove broken emoji text**

Replace broken search/empty/time/star glyph text with lucide icons or plain text:

```tsx
<Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-300" />
```

Use `Clock3` near timestamps, `CheckCircle2` for completed state, and normal star character `★` for ratings.

- [ ] **Step 6: Adjust container styling**

Keep the same two-column layout but use smaller radii and lighter shadows:

```tsx
<div className="grid gap-4 md:grid-cols-[320px_1fr] md:gap-5">
```

```tsx
<aside className="flex max-h-[45vh] flex-col overflow-hidden rounded-2xl border border-[#e7dbcf] bg-white p-4 shadow-sm md:max-h-[72vh]">
```

```tsx
<section className="flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-[#e7dbcf] bg-white shadow-sm">
```

## Task 4: Verify Build

**Files:**
- Verify: `C:\Users\Admin\Qamqorhy\qamqorly2`

- [ ] **Step 1: Run the production build**

Run:

```powershell
npm run build
```

Expected:

```text
Compiled successfully
```

If the build fails with TypeScript or JSX errors, fix the exact file and rerun `npm run build`.

- [ ] **Step 2: Review git diff**

Run:

```powershell
git diff -- qamqorly2/components/quality/updates-panel.tsx qamqorly2/app/quality/page.tsx docs/superpowers/specs/2026-05-28-quality-check-caregiver-presets-design.md docs/superpowers/plans/2026-05-28-quality-check-caregiver-presets.md
```

Expected:

- only the quality page, quality panel, spec, and plan changed
- no backend files changed
- no unrelated generated files changed

## Self-Review

Spec coverage:

- Language plus service matrix: Task 2.
- More prepared messages: Task 2.
- Child, pet, elder variation: Task 2.
- Cleaner design with less extra text: Task 3.
- Fixed broken Cyrillic: Tasks 1 and 3.
- No backend changes: File structure and Task 4 diff review.

Placeholder scan:

- The plan contains no TBD/TODO placeholders.
- The only continuation behavior is build failure handling with a concrete rerun instruction.

Type consistency:

- `Lang` matches the component prop values.
- `ServiceType` matches backend and booking form enum strings.
- `selectedServiceType`, `serviceLabel`, `presets`, and `checklistPlaceholder` are all derived from `selectedBooking`.
