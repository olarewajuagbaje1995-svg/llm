# IDPPAG Academy — Design System

## Brand palette (official IDPPAG)

| Token | Tailwind | Value | Usage |
|-------|----------|-------|-------|
| Navy 900 | `navy-900` | `#101D35` | Primary brand, logomark, headers, active states |
| Navy 800 | `navy-800` | `#263750` | Secondary navy, hover surfaces |
| Gold 500 | `gold-500` | `#C6A34A` | Primary accent, buttons, active nav |
| Gold 600/700 | `gold-600` / `gold-700` | `#9E822E` / `#7A621A` | Accent hover, active text |
| Gold 50/100 | `gold-50` / `gold-100` | `#FBF9F1` / `#F7EFD9` | Active nav backgrounds, subtle highlights |
| Background | `bg-slate-50` | `#F8FAFC` (tailwind slate-50); `#F7F8FA` (custom `background`) | Page backgrounds |
| Slate 900/600/50 | `slate-*` | slate scale | Body text, borders, muted text |

`warm-*` is retained in `tailwind.config.js` as an alias mapped to the gold values for backwards compatibility with existing components.

## Color rules

- Institutional, clean layout. No excessive gradients or glassmorphism.
- No invented accreditations or statistics.
- Active/selected states use `gold-100` background + `gold-700` text.
- Brand logomark ("ID") uses `navy-900` fill on white text.
- Public site active nav: `gold-700` underline.
- Student/Admin sidebar active: `bg-gold-100 text-gold-700`.

## UI components (`src/components/ui/`)

| Component | File | Variants / notes |
|-----------|------|------------------|
| Button | `Button.tsx` | `primary` (gold), `secondary` (slate), `ghost`, `danger`, `link` (gold), `outline`; sizes `sm/md/lg`; `isLoading`, `fullWidth` |
| Badge | `Badge.tsx` | `default`, `secondary`, `success`, `warning`, `error`, `info`, `outline` |
| Alert | `Badge.tsx` | `info`, `success`, `warning`, `error` |
| Card | `Card.tsx` | padding `none/sm/md/lg`; Header/Title/Description/Content/Footer sub-parts |
| Tabs | `Tabs.tsx` | List/Trigger/Content |
| Dialog | `Dialog.tsx` | Dialog + DialogTrigger (portal-based) |
| Dropdown | `Dropdown.tsx` | Dropdown/Trigger/Menu/Item/Separator + `useDropdown` |
| Table | `Table.tsx` | Header/Body/Footer/Row/Head/Cell/Caption |
| Pagination | `Pagination.tsx` | prev/next + numbered + ellipsis |
| Input / Select / Textarea | `Input.tsx` | `label`, `error`, `helperText`, `required` |
| MockIndicator / MockBadge | `MockIndicator.tsx` | Hidden when Supabase configured; labelled preview-mode banners |
| EmptyState | `EmptyState.tsx` | Labelled empty/fallback states |
| Skeleton / SkeletonText | `Skeleton.tsx` | Loading states |
| SEO | `SEO.tsx` | document.title + meta description |

## Shells

| Shell | File | Layout |
|-------|------|--------|
| PublicShell | `src/components/shells/PublicShell.tsx` | Sticky header, main outlet, footer |
| StudentShell | `src/components/shells/StudentShell.tsx` | Top bar + collapsible sidebar drawer + main content |
| AdminShell | `src/components/shells/AdminShell.tsx` | Top bar + sidebar + breadcrumbs + main content |
| PreviewPage | `src/components/shells/PreviewPage.tsx` | Placeholder stub (breadcrumb, title, description, placeholder box) |

## Layout primitives (`src/components/layouts/`)

| Component | File | Props / notes |
|-----------|------|---------------|
| PageLayout | `PageLayout.tsx` | `children?`, `className?`; `min-w-0 overflow-x-hidden bg-background px-5 py-6 text-slate-900 sm:px-8 sm:py-7`, max-w-6xl container |
| PageHeader | `PageHeader.tsx` | `eyebrow?`, `title: string`, `description?`, `actions?`, `className?`; eyebrow `text-warm-600`, title `text-navy-900`, description `text-slate-600`. `title` is `string` only (no JSX). |
| StatCard | `StatCard.tsx` | `label`, `value: React.ReactNode`, `caption?`, `icon?`, `variant?` (`default`/`accent`/`outline`), `className?`; NO children field |
| SectionHeading | `SectionHeading.tsx` | `label`, `title`, `description`, `actions` |
| FilterBar | `FilterBar.tsx` | search + filter pill group with badge active states |
| StatusBadge | `StatusBadge.tsx` | maps status strings to Badge variants |

## Layout rules (StudentShell P0 fix)

- Root: `overflow-x-hidden` to prevent horizontal bleed.
- Sidebar: fixed desktop column (`w-64`) below top bar (`md:top-14`), drawer on mobile; inner nav uses `min-w-0` so flex children shrink.
- Main content: `min-w-0` with responsive left padding `md:pl-64 lg:pl-64 xl:pl-80` to clear the sidebar at 768/1024/1280px and give breathing room on larger screens.
- On route change: drawer closes and scroll returns to top.

## Forms & validation

- Real search/filters/tabs/validation/pagination/upload feedback to be applied per portal in the standardisation pass; no mock data presented as real.
- Only clearly labelled fallback/empty states when no records exist.

## Accessibility

- Focus-visible ring (`ring-2 ring-gold-500 ring-offset-2`) for keyboard users (WCAG 2.4.7).
- Reduced-motion support.
- `aria-label`/`aria-expanded` on nav toggles; breadcrumbs labelled.
