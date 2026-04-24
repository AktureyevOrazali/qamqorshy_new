# Landing Page Redesign Design

## Goal

Rework the Qamqorshy landing page so the first screen clearly explains the platform, centers its primary message, and leads users toward booking care. The page should support the existing language switcher with locale-specific copy for Russian, English, and Kazakh.

## Problems To Fix

- The first viewport is visually low because `app/layout.tsx` adds header padding and `app/page.tsx` adds another large top padding.
- The hero has too many abstract support cards before the user understands what the site does.
- Several labels read like internal UI notes instead of useful public website copy.
- Service cards hide important details behind a modal, while the user expects care type information and prices on the page.
- The landing copy currently maps Russian, English, and Kazakh to the same English copy.

## Selected Approach

Use a clean product landing layout. Keep the warm existing visual language, but make the first screen simpler and more centered:

- Hero: centered platform explanation, price preview, care type preview, and booking CTA.
- Care types: child care, pet care, and elderly care with includes, audience, and starting price visible.
- Pricing: one compact section that compares starting prices and explains price variability.
- Booking: four clear steps that point to the booking system.
- Footer/contact: support details, location, and quick links.

This avoids adding a new visual system, keeps implementation scoped to the active landing files, and directly addresses the screenshots.

## Page Structure

### Hero

The hero should sit naturally in the first viewport below the fixed header. It should remove duplicated top spacing and center the main message in a constrained content column.

Content:

- Platform label: Qamqorshy caregiving platform.
- Title: a direct statement that users can book trusted help for children, pets, and elderly family members.
- Subtitle: one sentence explaining that Qamqorshy combines care types, caregiver matching, transparent starting prices, and booking in one flow.
- Primary CTA: booking system button.
- Secondary CTA: care types/prices anchor.
- Three compact care chips: child care, pet care, elderly care with starting rates.

### Care Types

Show three equal cards. Each card should include:

- Care type name.
- Short practical description.
- What is included.
- Best-fit use cases.
- Starting price.
- Booking CTA.

The cards should not use generic labels like `Category`.

### Pricing

Show a simple comparison of starting prices for the three care types, plus a note:

Final price depends on visit duration, time, task complexity, and caregiver availability.

The pricing section should stay visible on the public landing page for clients and remain hidden for caregivers, matching current behavior.

### Booking

Show four steps:

1. Choose care type.
2. Choose a caregiver or send an open request.
3. Add date, duration, address, and tasks.
4. Review price and send the booking request.

Each step should use user-facing language, not implementation language.

### Footer And Contact

End the page with a footer-like contact area:

- Email: support@qamqorshy.kz.
- Phone number used in current app copy: +7 700 000 00 00.
- Location: Almaty, Kazakhstan.
- Quick links to services, pricing, specialists, and booking.
- Short platform description.

## Localization

Landing copy should be split by `Lang` in `app/page.tsx` or another local landing-copy module. Russian, English, and Kazakh should each have their own strings. Navigation can continue using `lib/i18n.ts`.

The implementation should preserve existing CTA behavior:

- Anonymous users go to `/login`.
- Clients go to `/book`.
- Caregivers go to `/jobs`.
- Caregiver hero title/subtitle can still use existing role-specific copy.

## Implementation Scope

Primary files:

- `C:\Users\Admin\Qamqorhy\qamqorly2\app\page.tsx`
- `C:\Users\Admin\Qamqorhy\qamqorly2\components\home\services-showcase.tsx`

Optional supporting files if needed:

- `C:\Users\Admin\Qamqorhy\qamqorly2\app\globals.css`
- `C:\Users\Admin\Qamqorhy\qamqorly2\shared\ui\buttons\primary-button.tsx`

Avoid touching unrelated backend, profile, admin, or verification files that are currently modified in the worktree.

## Responsive Behavior

- Desktop: hero content centered in first viewport with supporting care/pricing chips below it.
- Tablet: cards wrap cleanly into two columns where needed.
- Mobile: no oversized headings, no text overflow, buttons stack full width, and cards appear in a readable single column.

## Verification

- Run `npm run lint` in `qamqorly2`.
- Run `npm run build` if lint passes and time allows.
- Inspect the page locally if a dev server is available, checking desktop and mobile widths for centering, text overflow, and CTA visibility.
