# CMS redesign: schema-driven sections, drafts, and preview

Status: proposal, December 2026. Phase 1 (catalog publishing, image picker, hero panels) is built; the rest is planned.

## The problem in this codebase

The CMS drifts from the storefront because the two describe content separately:

- **The hero was the clearest case.** The CMS edited `content.slides` (three campaign slides with two images each). The storefront hero renders one panel per navigation link with image paths hardcoded in `lib/storefront-home.ts`. Editing the hero in the CMS changed nothing on the site.
- **Every section shares one generic shape** (`title`, `text`, `image`, `ctaLabel`, `ctaHref`, `productIds`), whatever its type. The editor cannot know that a trust strip has four pillars or that a feature has two images.
- **17 places special-case section IDs or types** (`section.id === "pairings"`, `type === "feature"`), split across the storefront page, the admin preview, and the section editor. Each code change needs matching edits in all three, and they get missed.
- **The admin preview is a second copy of the homepage** (`components/admin/preview-frame.tsx`), so it can drift from the real page too.
- **Catalog edits had no publish step in Catalog.** Products went live only through "Publish website" on the CMS page, and the status card said "Live" even with unpublished changes. A deleted product image stayed on the storefront.

What already works and stays: draft and published snapshots, revision locking against concurrent saves, website version history, undo history, staff roles, the 3-way code/CMS merge in `lib/admin/source-sync.ts`, and the viewport preview.

## Architecture: each section declares its own schema

Shopify themes solve this by putting a `{% schema %}` block inside each section file. We do the same in TypeScript: the code that renders a section also declares what is editable about it. The CMS reads those declarations instead of keeping its own copy.

```ts
// lib/sections/<type>.ts, next to the component that renders it
export const heroSchema = {
  name: "Hero",
  panels: { min: 1, max: 5 },
} as const;
```

The full version, applied to every section type:

```ts
defineSection({
  type: "trust",
  name: "Trust pillars",
  settings: [{ key: "title", kind: "text", label: "Heading" }],
  blocks: {
    kind: "pillar",
    min: 2,
    max: 4,
    settings: [
      { key: "title", kind: "text", label: "Title", required: true },
      { key: "icon", kind: "select", options: ["truck", "shield", "return"] },
    ],
  },
  presets: [{ name: "Default", settings: {...}, blocks: [...] }],
});
```

- **One registry** (`lib/sections/registry.ts`) maps each type to its schema and component. The storefront page, the CMS preview, and the editor all render through it, which removes the 17 hardcoded checks.
- **Stored content becomes instances**: `{ id, type, enabled, settings, blocks: [{ id, kind, settings }] }`, ordered per page. Each field kind (text, rich text, image, link, product, product list, collection, boolean, select) has one validator and one editor control.
- **The editor generates its forms** from the schema. "Add block" disables at `max`, "Remove" at `min`. Nobody hand-writes a section form again.

### Reconciling saved content when code changes

Content is fitted to the current schema every time it is read. This runs as a pure function in code, so no database write or migration is needed for a code change to take effect.

| Code change | What happens to saved content | What the editor shows |
|---|---|---|
| Fewer blocks allowed (hero 4 → 2) | Extra blocks kept, not rendered | "2 panels are hidden because the site now shows at most 2", with a button to remove them |
| More blocks allowed | Nothing | "Add block" re-enabled |
| New field added | Filled from the schema default | Field appears with the default |
| Field removed | Value kept in storage, not rendered | Nothing (restorable if the field returns) |
| Field renamed | A per-section `migrate()` maps old key to new | Field shows the migrated value |
| Section type removed | Instance kept, not rendered | Greyed "Unavailable in current site code" row with Delete |
| Required field now empty | Section still renders with what it has | Field flagged; Publish blocked until filled |

The hero already works this way (`lib/sections/hero.ts`, `reconcileHeroPanels`, with tests in `lib/sections/hero.test.ts`).

### Catching breaking changes before deploy

A test (run by `bun run check` and the pre-commit hook) validates the published content against the current schemas. A code change that would hide content or break a required field fails locally, before it ships, with a message naming the section and field.

## Draft, preview, and publish

| State | What it means | Shown as |
|---|---|---|
| Unsaved | Edits in this browser tab only | "Unsaved changes" + Save draft enabled |
| Draft | Saved for all staff, not live | "Draft has unpublished changes" |
| Published | What the storefront serves | "Published", with time and who |

- **Autosave drafts** a few seconds after editing stops, so staff stop losing work.
- **Publish shows a summary first**: which sections, products and images change, and any warnings (a published product with no images, a section with a missing required field).
- **Catalog and content publish separately.** Catalog has its own Publish (built). Owners publish; other roles save drafts, matching the server rules in `lib/admin/permissions.ts`.
- **Version history** keeps the last published versions with one-click restore (already stored in `websiteVersions`).

### Preview the real site, not a copy

Replace `preview-frame.tsx` with the real storefront routes in Next.js draft mode: `/api/preview` turns on `draftMode()`, and storefront reads use the draft snapshot when it is on. Each section renders a `data-section-id` attribute, so clicking in the preview selects that section in the editor (the existing `visual-editor.ts` message protocol keeps working). Drift between preview and site becomes impossible because there is one implementation.

## Editor layout (Shopify-style)

```
┌─────────────────────────────────────────────────────────────────────┐
│ Home ▾   Draft · unpublished changes   ▢ ▭ ▯   ↶ ↷   Preview  Publish │
├──────────────┬────────────────────────────────────┬─────────────────┤
│ Sections     │                                    │ Hero            │
│  ▸ Hero      │        live storefront preview     │  Panel 1        │
│    Panel 1   │      (draft mode, real routes)     │   Image  [Change]│
│    Panel 2   │                                    │   Label         │
│  ▸ New in    │                                    │   Link          │
│  ▸ Abayas    │                                    │  [Add panel]    │
│  + Add section                                    │                 │
└──────────────┴────────────────────────────────────┴─────────────────┘
```

- **Left:** the page's sections and their blocks, drag to reorder, add from presets.
- **Centre:** the preview, with desktop/tablet/phone widths (already in `preview-viewport.ts`).
- **Right:** settings generated from the selected section's schema.
- **On phones:** the panels become tabs (Sections / Preview / Settings).

## Plan

| Phase | Scope | Status |
|---|---|---|
| 1 | Catalog publish controls, image picker with upload, hero panels with code-defined limits | Built |
| 2 | Section registry and `defineSection`, migrate the 8 section types, generated settings forms, reconciler for all sections | Next |
| 3 | Real-route draft preview, remove `preview-frame.tsx`, click-to-select via `data-section-id` | After 2 |
| 4 | Editor layout redesign, autosave, publish summary, version restore | After 3 |
| 5 | Remove legacy `content.slides` with a data migration | Any time after 2 |
| 6 | Remaining CRM areas (Priority 2) | After the CMS is stable |

## Open decisions

- Should Catalog Managers publish products, or only Owners (current rule)?
- `bun run build` and `bun dev` sync code content into the database when `DATABASE_URL` is set. Should the production database be off-limits to local development?
- Who approves a publish when two staff edit the same draft?
