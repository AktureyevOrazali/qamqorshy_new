# Landing Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the public landing page so it clearly explains Qamqorshy, centers the first viewport, shows care types and starting prices, links to booking, and supports Russian, English, and Kazakh copy.

**Architecture:** Keep the active Next.js App Router page at `qamqorly2/app/page.tsx` as the landing route, with the existing `ServicesShowcase` client component handling the interactive service detail modal. Replace abstract hero/support content with locale-specific product content and reduce duplicated spacing that makes the first screen look off-center.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, lucide-react, existing `PrimaryButton`.

---

## File Structure

- Modify `C:\Users\Admin\Qamqorhy\qamqorly2\app\page.tsx`: landing copy model, locale copy, hero layout, pricing, booking, footer/contact sections.
- Modify `C:\Users\Admin\Qamqorhy\qamqorly2\components\home\services-showcase.tsx`: service card content structure and modal language.
- Verify with `npm run lint` from `C:\Users\Admin\Qamqorhy\qamqorly2`.
- Verify with `npm run build` from `C:\Users\Admin\Qamqorhy\qamqorly2` if lint passes.

---

### Task 1: Landing Copy And Data Model

**Files:**
- Modify: `C:\Users\Admin\Qamqorhy\qamqorly2\app\page.tsx`

- [ ] **Step 1: Replace the service card type**

Change `ServiceCard` so each care type can show visible care information and pricing:

```ts
type ServiceCard = {
  type: CareType
  title: string
  summary: string
  rate: string
  includesLabel: string
  includes: string[]
  bestForLabel: string
  bestFor: string
}
```

- [ ] **Step 2: Replace abstract landing copy fields**

Use a simpler `LandingCopy` model:

```ts
type LandingCopy = {
  heroEyebrow: string
  heroTitle: string
  heroLine: string
  primaryCta: string
  secondaryCta: string
  heroStats: { label: string; value: string }[]
  servicesEyebrow: string
  servicesTitle: string
  servicesLine: string
  serviceCards: ServiceCard[]
  pricingEyebrow: string
  pricingTitle: string
  pricingLine: string
  pricingNote: string
  bookingEyebrow: string
  bookingTitle: string
  bookingLine: string
  bookingSteps: FlowStep[]
  trustEyebrow: string
  trustTitle: string
  trustLine: string
  trustPoints: string[]
  footerDescription: string
  footerContactTitle: string
  footerLinksTitle: string
  footerEmail: string
  footerPhone: string
  footerLocation: string
}
```

- [ ] **Step 3: Add real copy for `en`, `ru`, and `kz`**

Create three copy objects. Keep rates consistent:

```ts
const copyByLang: Record<Lang, LandingCopy> = {
  en: englishCopy,
  ru: russianCopy,
  kz: kazakhCopy,
}
```

Expected content requirements:

- English title explains booking trusted care for children, pets, and elderly family members.
- Russian title explains ordering trusted care for children, pets, and elderly relatives.
- Kazakh title explains booking reliable care for children, pets, and elderly relatives.
- Each locale includes care type details, rates, booking steps, pricing note, trust points, and footer contact labels.

---

### Task 2: Centered First Viewport And Simplified Sections

**Files:**
- Modify: `C:\Users\Admin\Qamqorhy\qamqorly2\app\page.tsx`

- [ ] **Step 1: Remove duplicated page top padding**

Change the landing wrapper from large top padding to natural page spacing below the global layout padding:

```tsx
<div className="pb-8 text-[#2d3147] md:pb-12">
```

- [ ] **Step 2: Adjust section and shell classes**

Use section sizing that centers content without forcing cramped full-screen cards:

```ts
const sectionClass = 'scroll-mt-24 py-6 md:flex md:min-h-[calc(100svh-5rem)] md:items-center md:py-8'
const shellClass = 'relative w-full overflow-hidden rounded-[1.5rem] border border-[#ead9ca] bg-[linear-gradient(180deg,rgba(255,252,248,0.98),rgba(245,237,230,0.96))] p-4 shadow-[0_22px_60px_rgba(105,79,55,0.08)] sm:rounded-[2rem] sm:p-6 md:p-8'
const innerCardClass =
  'flex h-full flex-col rounded-[1.15rem] border border-white/85 bg-white/76 p-5 shadow-[0_14px_32px_rgba(96,72,50,0.05)] backdrop-blur-sm'
```

- [ ] **Step 3: Rebuild hero**

Replace the two-column hero and abstract right card with centered content:

- Label.
- Centered title.
- Subtitle.
- Two CTAs.
- Three care/rate preview cards.
- Three trust stats.

Use no negative letter spacing classes.

- [ ] **Step 4: Rebuild sections**

Render this section order:

1. Hero.
2. Services with `ServicesShowcase`.
3. Pricing, hidden for caregivers.
4. Booking steps.
5. Trust/contact/footer.

Keep CTA targets from current logic:

```ts
const primaryCtaHref = session ? (isCaregiver ? '/jobs' : '/book') : '/login'
const primaryCtaText = session ? (isCaregiver ? home.ctaSearch : home.ctaOrder) : copy.primaryCta
```

---

### Task 3: Service Cards And Modal Cleanup

**Files:**
- Modify: `C:\Users\Admin\Qamqorhy\qamqorly2\components\home\services-showcase.tsx`

- [ ] **Step 1: Update the service card type**

Match the `ServiceCard` type from `app/page.tsx`:

```ts
type ServiceCard = {
  type: CareType
  title: string
  summary: string
  rate: string
  includesLabel: string
  includes: string[]
  bestForLabel: string
  bestFor: string
}
```

- [ ] **Step 2: Replace generic card labels**

Remove `Category`. Show each card with:

- icon.
- title.
- summary.
- rate.
- best-fit text.
- details button.

- [ ] **Step 3: Replace modal copy**

Modal should show:

- care title and summary.
- includes list using `activeCard.includesLabel`.
- best-fit paragraph using `activeCard.bestForLabel`.
- starting rate.
- booking CTA.

No modal text should mention "calm flow" or internal page behavior.

---

### Task 4: Verification

**Files:**
- Verify: `C:\Users\Admin\Qamqorhy\qamqorly2\app\page.tsx`
- Verify: `C:\Users\Admin\Qamqorhy\qamqorly2\components\home\services-showcase.tsx`

- [ ] **Step 1: Run lint**

Run:

```powershell
npm run lint
```

Expected: command completes without ESLint errors.

- [ ] **Step 2: Run production build**

Run:

```powershell
npm run build
```

Expected: command completes successfully, or any failure is unrelated to the two modified landing files and is reported clearly.

- [ ] **Step 3: Inspect changed files**

Run:

```powershell
git diff -- qamqorly2/app/page.tsx qamqorly2/components/home/services-showcase.tsx
```

Expected: diff only contains landing page and services showcase changes.
