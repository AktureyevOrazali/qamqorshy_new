# Quality Check Caregiver Presets Design

## Goal

Improve the quality check experience for caregivers by making quick update messages depend on both interface language and booking care type.

The current quality panel has one shared preset list for all services and contains broken Cyrillic text in several Russian and Kazakh strings. The updated panel should feel more polished, more useful during real care sessions, and lighter on explanatory text.

## Scope

This change covers the frontend quality check page and panel:

- `qamqorly2/app/quality/page.tsx`
- `qamqorly2/components/quality/updates-panel.tsx`

Backend APIs and database models stay unchanged.

## Care Types

The booking flow uses three stable service type values:

- `CHILD`
- `PET`
- `ELDER`

Preset messages should be selected from `PRESET_MESSAGES[lang][serviceType]`, with a fallback to Russian elderly-care presets if the service type or language is missing.

## Preset Messages

Presets should exist for `ru`, `en`, and `kz`, and each language should have separate groups for `CHILD`, `PET`, and `ELDER`.

Child care presets should cover:

- arrival or pickup
- meal or snack
- homework or activities
- nap or bedtime
- mood and safety update

Pet care presets should cover:

- walk completed
- feeding
- fresh water
- pet condition
- home/key handoff when relevant

Elder care presets should cover:

- care started
- meal served
- medication reminder
- walk or mobility support
- wellbeing check

The panel should include more presets than before, roughly 7 to 9 options per service type. Messages should be concise and ready to send without editing, while still allowing the caregiver to customize the textarea.

## Interface

The caregiver update form should become more direct:

- replace the preset dropdown with compact clickable preset chips
- show only useful labels and actions
- keep the custom message textarea visible
- keep the checklist/progress input, but make its placeholder specific to the selected service type
- use readable service labels instead of raw enum values in the sidebar and header

The visual style should be calmer and less bulky:

- reduce oversized rounded corners
- reduce decorative shadow intensity
- avoid extra explanatory paragraphs
- keep spacing compact on mobile
- keep timeline cards readable and scannable

## Client View

Clients should still see updates and completed-session review controls. The design should stay consistent with the improved panel, but the main behavior change is for caregivers posting updates.

## Error Handling

Existing API behavior remains unchanged. If sending an update fails, the panel may continue to fail silently as it does now, but the implementation can add a small inline error only if it does not add visual clutter.

## Testing

Verification should include:

- `npm run build` in `qamqorly2`
- inspect TypeScript compile result through the Next build
- manually review the changed quality panel markup for mobile-friendly class usage

If a local dev server is already running, use the existing server for visual inspection. Otherwise, build verification is enough for this scoped UI/content change.
