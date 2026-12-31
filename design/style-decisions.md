# Portable Style, UX & Product Decisions Log

A living collection of **reusable, project-agnostic design, UX, and product rules** learned while building projects.

Every rule here is written so it can translate cleanly to **future projects** and be promoted into a reusable AI agent skill ([`.agents/skills/adoptionmatch-style/SKILL.md`](../.agents/skills/adoptionmatch-style/SKILL.md), or later copied to a global skill in `~/.gemini/config/skills/`).

---

## How to Use This File

Whenever you notice a strong taste preference, spot a UI bug, reject a layout, or learn a UX principle:
1. Distill it into a **generic rule** (*what to do*, *what to avoid*, and *why*) — not tied to one app's domain.
2. Add a row to the [Decision Log](#decision-log) (with a short note on the real example that taught you the lesson).
3. When a rule feels solid, promote it into the agent skill so future builds follow it automatically.

---

## 1. Color & Visual Relationships

- **Think in HSL, derive variants from a single Hue**: Keep Hue fixed and adjust Saturation and Lightness to create hover states, borders, and tinted badges instead of picking unrelated hex codes. Avoid `100%` saturation (it looks harsh and dated).
- **Follow the 60–30–10 surface budget**: Spend ~60% on the primary canvas/background, ~30% on elevated cards and structural containers, and ~10% on a high-contrast primary accent reserved for CTAs and key signals.
- **Pair bold canvases with crisp neutral cards and a unified accent**: A saturated primary background works well when paired with crisp white cards and a complementary punchy accent (e.g., cool background + warm CTA). Keep key highlights (CTAs, primary badges) in the same accent family instead of letting multiple bright colors fight for attention.
- **Tint dark ink instead of using pure `#000000`**: Use a deep palette-tinted dark ink (e.g., deep indigo-charcoal or warm espresso) so typography harmonizes with the canvas while staying ultra-legible.
- **Enforce WCAG AA contrast (`>= 4.5:1`) everywhere**: Never put white text on light pastel/bright orange/pink buttons that fail contrast. Darken the button fill until contrast passes comfortably.
- **Use semantic color without alarmism**: Reserve red strictly for destructive actions or true errors. Use soft neutral tints, lilac, or warm amber for "good to know" caveats and nuances so informational notes don't feel like warnings or failures.
- **Express personality through restraint, not gimmicks**: Achieve a fun, distinctive brand feel through confident color blocking, friendly geometry (generous rounded corners, pill buttons), and strong typography — avoid noisy decorative themes or heavy physics animations before core usability is rock solid.

---

## 2. Typography & Visual Cleanliness

- **Hold a strict `12px` (`text-xs`) minimum font-size floor**: Never use micro-text (`10px`, `11px`). Build hierarchy with font weight, spacing, and contrast rather than shrinking copy.
- **Do not overlap text, stickers, or floating tags onto photos**: Keep photography and hero visuals clean and unobstructed. Avoid floating marketing tags, hover popups, or decorative badges layered across images.
- **Never leak internal design names or jargon into the UI**: Users should never see internal theme names, version/edition labels, or design-system nicknames inside the live interface.
- **Cut redundant chrome and duplicate CTAs**: If a primary action (like Sign In) already lives in the header and triggers naturally in context, don't add a separate promo banner repeating the same callout. Remove unnecessary helper text when the UI affordance is already clear.
- **Proximity communicates ownership**: Always place counters and indicators (like `3 / 5`) directly next to the element they actually describe — never over a photo gallery where a list counter looks like a photo count.

---

## 3. Layout & Responsive Craft

- **Keep multi-column desktop layouts visually balanced**: Anchor the hero content in the center and cap variable-height sidebars (e.g., show 2–3 preview items + a `+X more` overflow link) while stacking complementary modules below so column heights stay even.
- **Never squish inputs into cramped containers**: Match form and filter layouts to the actual column width. Use full-width stacked selects, clean `2×2` grids, or equal-width pill rows instead of letting labels and controls wrap awkwardly.
- **Build tailored Desktop and Mobile flows over shared state**: Rather than cramming a desktop layout onto a phone, share one state/business-logic layer and render viewport-appropriate UIs (e.g., persistent desktop sidebars vs. a slide-up mobile filter drawer).
- **Use clean multi-row button layouts on mobile**: When actions crowd a small screen, give the primary CTA its own full-width row and group secondary/icon buttons cleanly on a second horizontal row so touch targets stay even and tappable.
- **Keep focused onboarding screens headerless**: Strip top navigation chrome on single-purpose entry screens so users focus cleanly on the one required step.

---

## 4. Interaction Design & Navigation

- **Avoid gesture conflicts**: Don't overload horizontal swipes for both media carousels and item decisions. Use tap zones / keyboard arrow keys (`←` / `→`) for photo galleries and explicit controls for decisions.
- **Provide neutral browsing alongside explicit decisions**: Always let users step backward and forward (plus Undo) without forcing an accept/reject choice on every item.
- **Keep item interactions consistent across every view**: If an item opens a detail modal from the main feed, clicking its image, title, or button in a saved/dashboard view should open that same detail modal too.
- **Adjust lightweight search context in-place**: Allow editing settings like location or radius via an inline header dropdown/popover rather than navigating the user off the page.
- **Remove already-handled items from the discovery queue**: Once a user saves or acts on an item, exclude it from the active feed (and advance smoothly when closing a detail modal) so they don't see duplicates or get stuck on the same item.
- **Put guardrails around destructive actions**: Protect remove/delete buttons with an inline confirmation step and/or a timed **Undo** toast so accidental clicks are effortless to reverse.
- **Hide actions unavailable to the current user state**: Don't show account-only actions (like dislike/personalization feedback) to logged-out visitors.

---

## 5. Product, Onboarding, AI & Trust

- **Use lazy registration instead of upfront login walls**: Let visitors experience core value immediately. Trigger Sign In / Sign Up only when they attempt an action that needs persistence (like saving), return returning users straight to the item they were viewing, and route brand-new accounts through a separate setup flow.
- **Don't offer "Skip" on genuinely required inputs**: If skipping an onboarding field breaks the core experience (like having no location for a location-based search), make it required cleanly instead of dropping users into an irrelevant feed.
- **Never silently assume an external action happened**: When sending users to an external website, don't auto-mark the task as done on click — ask them to confirm when they return.
- **Keep AI transparent and user-controllable (Anti-Black-Box UX)**: Let users choose between guided/AI-assisted matching and manual filters, and surface AI-derived preferences as visible, editable pills. Use AI to extract structured traits once, then run deterministic business logic for predictable ranking — and treat missing/unknown data neutrally instead of penalizing it.
- **Keep UI copy strictly truthful to data reality**: Never promise features or data guarantees (e.g., rich notes that aren't guaranteed) that the upstream API or source doesn't reliably provide.
- **Frame negative choices compassionately**: When a product deals with sensitive or emotional choices, replace harsh rejection copy (`No`, `Reject`) with neutral, kind framing (`Not My Fit`, `Pass`).
- **Preserve saved items in an Archive when upstream listings vanish**: When a third-party item a user saved becomes unavailable, move it to a read-only **Archive** state with context rather than silently vanishing it (and don't add manual archive buttons for still-active items when Archive specifically means "no longer available").
- **Verify API/data feasibility first, then decouple behind an Adapter**: Confirm upstream API constraints early so the UI never promises unsupported functionality, then develop against a clean mock adapter so frontend iteration isn't blocked.
- **Master fundamentals before flashy experiments**: Get layout hierarchy, contrast, and core user loops right before investing in playful experimental animations.

---

## Decision Log

Track new portable lessons here as you discover them.

| Date | Category | Portable Rule | Avoid | Example / Origin | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-10-31 | Product / AI | Pair AI/guided matching with manual filters; extract traits with AI and rank deterministically | Black-box AI that hides items or scores unpredictably | Dual Quiz + Manual Filter design | Promoted to Skill |
| 2026-11-01 | Onboarding | Use lazy registration at the save/persist moment instead of an upfront login wall | Blocking first-time visitors before they see value | V1–V5 user flow iteration | Promoted to Skill |
| 2026-11-03 | Color | Think in HSL, follow 60–30–10 surface budgets, and avoid alarmist reds for non-error caveats | Random hex codes, 100% saturation, red for neutral nuances | Color theory exploration & Shelter-Speak badges | Promoted to Skill |
| 2026-11-03 | Interaction | Separate media-carousel navigation (tap/arrow keys) from card decision gestures | Overlapping swipe gestures for both photos and decisions | Desktop & mobile card controls | Promoted to Skill |
| 2026-11-08 | Typography | Enforce a strict `>= 12px` font-size floor; use weight/contrast for hierarchy | Micro-text (`10px` / `11px`) | Typography upgrade & Impeccable audit | Promoted to Skill |
| 2026-11-08 | Trust | Prompt users to confirm external-site actions upon return instead of auto-marking on click | Silently marking outbound clicks as completed | Shelter application handoff flow | Promoted to Skill |
| 2026-11-09 | Cleanliness | Never overlap floating tags/labels on photos or leak internal theme names into UI copy | Cluttered photo overlays, edition labels, duplicate banners | Card cleanup & sidebar banner removal | Promoted to Skill |
| 2026-11-09 | Color | Pair saturated canvas + crisp white cards + unified WCAG AA complementary accent | Competing bright accents or low-contrast CTA pills | Periwinkle + Tangerine palette & contrast audit | Promoted to Skill |
| 2026-11-09 | Onboarding | Strip headers on focused onboarding screens; don't allow skipping truly required inputs | Optional skip that leaves core search broken; extra header chrome | Welcome location screen | Promoted to Skill |
| 2026-11-09 | Responsive | Put primary CTA on row 1 and secondary buttons cleanly on row 2 on narrow viewports | Cramped single-row button wrapping on mobile | Mobile profile modal button fix | Promoted to Skill |
| 2026-11-09 | Layout | Cap variable-height sidebar lists and size filter grids to their container width | Infinitely growing sidebars or squished multi-column filters | Desktop 3-column rebalance & filter redesign | Promoted to Skill |
| 2026-11-09 | Navigation | Pair explicit decisions with neutral prev/next arrows, Undo, and clear counter proximity | Forcing accept/reject to browse; putting list count on top of photos | Deck navigation & `X / Y` counter placement | Promoted to Skill |
| 2026-11-09 | State / UX | Exclude already-saved items from discovery queues; hide logged-in-only controls from guests; archive vanished upstream items | Duplicate cards, dead guest buttons, manual archiving of live items | Deck exclusion, guest card cleanup, Dashboard Archive | Promoted to Skill |
| 2026-12-30 | Testing | Unit-test pure hooks/logic directly (zero DOM/CSS coupling); in Playwright E2E tests, query by accessible role/label or `data-testid` and assert user behavior, not visual styling | Fragile CSS/DOM-nesting selectors or styling assertions that break during UI overhauls | Vitest + Playwright setup & unified `MatchingView` (#29) | Promoted to Skill |
| *YYYY-MM-DD* | *Category* | *Generic rule to reuse in any project...* | *Anti-pattern to avoid...* | *Where you learned it...* | *Exploring* |

---

## Scratchpad / Rules Still Forming

Drop rough observations here while you're still testing whether they hold true across screens:

- *(Add observations about motion/animation timing, empty states, form validation, data tables, etc.)*
