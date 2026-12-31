---
name: adoptionmatch-style
description: >-
  Reusable personal UI/UX, color, typography, layout, and product-craft rules
  learned while building AdoptionMatch (plus project-specific token overrides).
  Use this skill whenever designing, building, refactoring, or reviewing UI
  components, layouts, filters, modals, or microcopy in this repository, or
  when the user asks to record or promote new style decisions.
---

# Personal Style & UX Rules (AdoptionMatch Skill)

> **Living Skill:** Built to hold **portable, project-agnostic design and UX principles** (so you can later copy this skill to `~/.gemini/config/skills/` or any new repo) alongside a small section of project-specific tokens.
>
> **Decision Log:** [`design/style-decisions.md`](../../../design/style-decisions.md) — log new taste calls there first, then promote settled rules into this file.

---

## Universal Design & UX Rules (Portable)

Apply these across any screen or component:

### 1. Color & Contrast
- **HSL & 60–30–10 balance**: Derive tints/hovers/borders by keeping Hue constant and adjusting Saturation/Lightness. Maintain roughly 60% canvas, 30% elevated neutral card surfaces, and 10% unified primary accent for CTAs and key highlights.
- **Tinted dark ink**: Use deep palette-tinted ink instead of pure `#000000`.
- **Strict WCAG AA contrast (`>= 4.5:1`)**: Verify white text on colored CTAs/badges meets AA contrast; darken vibrant accents as needed rather than sacrificing legibility.
- **Non-alarmist semantic colors**: Reserve red for destructive actions or real errors. Use soft neutral tints, lilac, or warm amber for non-fatal caveats or "good to know" notes.

### 2. Typography & Visual Cleanliness
- **Minimum `12px` (`text-xs`) floor**: Never use micro-text (`10px` / `11px`). Establish hierarchy with font weight, spacing, and contrast.
- **Keep photos unobstructed**: Never overlap decorative badges, floating vibe tags, hover popups, or extra text onto photography.
- **Zero internal jargon**: Never expose internal theme names, edition labels, or design-system labels in user-facing copy.
- **Eliminate redundant chrome**: Remove duplicate banners/CTAs when an action is already clearly placed in the header or triggered naturally in flow.
- **Proximity matches meaning**: Place progress/list counters (`3 / 5`) next to the list/deck they count — never over a photo gallery where they look like image counts.

### 3. Layout & Responsive Craft
- **Balance multi-column desktop layouts**: Keep hero content dominant; cap variable-height sidebar lists (e.g., 2–3 items + overflow link) and stack secondary modules beneath to even out column heights.
- **Fit inputs to their container**: Never cram multi-column form controls into narrow sidebars. Use full-width selects, clean `2×2` grids, or equal-width pill rows.
- **Tailor desktop vs. mobile flows over shared state**: Share logic/state across viewports, but adapt presentation (e.g., desktop inline sidebars vs. mobile filter drawer).
- **Clean 2-row mobile actions**: Put the primary CTA full-width on row 1 and group secondary/icon buttons cleanly on row 2 so buttons never wrap awkwardly.
- **Headerless focused onboarding**: Omit top navigation headers on single-step welcome/setup screens.

### 4. Interaction, Trust & Product Craft
- **No gesture collisions**: Keep media gallery navigation (tap zones / `←` `→` arrow keys) separate from item decision actions.
- **Neutral browsing + Undo**: Provide neutral prev/next navigation alongside explicit accept/reject choices, and add confirmation or Undo guardrails on destructive removals.
- **Consistent detail access**: Clicking an item's image, title, or detail button should open the same detail view from both discovery feeds and saved dashboards.
- **In-place context controls**: Edit lightweight search settings (location, radius) via a header dropdown/popover instead of leaving the page.
- **Clean queue state**: Exclude already-saved items from discovery queues, advance cleanly after acting in a modal, and hide logged-in-only controls from unauthenticated guests.
- **Lazy registration & honest handoffs**: Let visitors browse before signing in; prompt auth at the save moment and return them straight to that item. Never auto-mark external-site actions as complete on click — ask users to confirm when they return.
- **Transparent AI & truthful copy**: Pair guided/AI filtering with editable manual controls, treat missing data neutrally, never promise data the upstream API doesn't guarantee, and use an **Archive** section strictly for previously saved items that became unavailable upstream.

### 5. Overhaul-Proof Testing
- **Unit-test logic directly (`Vitest`)**: Keep business logic, filtering, and state in hooks/pure modules and unit-test them with zero DOM or CSS dependency so full UI overhauls never break logic tests.
- **Test behavior, not visuals, in E2E (`Playwright`)**: Query elements by accessible role/label (`getByRole`, `getByLabel`) or stable `data-testid` attributes — never by Tailwind/CSS classes, DOM nesting (`div > div > h2`), or pixel layout. Assert user outcomes (e.g., saving adds to pack and excludes from deck), not colors or spacing.

---

## Project-Specific Overrides (AdoptionMatch)

- **Tokens ([`tailwind.config.ts`](../../../tailwind.config.ts)):**
  - Canvas: Periwinkle (`#6C8BF5`)
  - Elevated Cards: Crisp White (`#FFFFFF`), `rounded-[24px]`–`rounded-[32px]`
  - Primary CTA & Match Badge: Electric Tangerine (`#D84C00`, dark hover `#B83B00`)
  - Highlight Accent: Buttercup (`#FDF18A`)
  - Ink: Indigo-Cocoa (`#1E2540`) / Muted (`#5A6588`)
  - Font: **Plus Jakarta Sans** (`800` display, `600`/`700` body)
- **Copy voice:** Warm, compassionate (`Not My Fit` instead of `Reject`), strictly accurate to shelter/rescue postings (no promised foster notes).

---

## Quick Pre-Ship Verification

Before finishing any UI or copy change:
- [ ] All text is `>= 12px` (`text-xs`) and passes WCAG AA contrast.
- [ ] No text, stickers, or unrelated counters overlap photos.
- [ ] Desktop sidebars are balanced and filter controls fit cleanly without awkward wrapping.
- [ ] Mobile action buttons stack cleanly in 2 rows where needed.
- [ ] Copy is truthful to available data and compassionate in tone.
- [ ] `npm run build` succeeds with zero TypeScript or lint errors.

---

## How to Evolve This Skill

1. Log new taste/UX calls as **portable, generic rules** in [`design/style-decisions.md`](../../../design/style-decisions.md) (with the concrete example in the Origin column).
2. When a rule proves reusable, promote it into **Universal Design & UX Rules** above and mark its row `Promoted to Skill`.
3. To reuse these rules in another repo later, copy the **Universal Design & UX Rules** section (or copy this folder to `~/.gemini/config/skills/`).
