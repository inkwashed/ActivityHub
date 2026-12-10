# My Blog engine

This is the implementation reference for the My Blog family. Project process remains in [WORKFLOW.md](WORKFLOW.md); shared visual standards remain in [STYLE-GUIDE.md](STYLE-GUIDE.md). Lesson READMEs own prompts, samples, and exceptions. JHS and ES are internal classifications, not labels shown to students or separate Git branches.

## Variants and consumers

| Variant | Reference | Contract |
| --- | --- | --- |
| JHS | `myblog/NH1-5/` | Free title/body writing, Write/Photos/Design tabs, read-only Sample, three-column composition, layout-only reset |
| ES | `myblog/NH6-5/`, `myblog/NH6-6/` | Guided TYPE/WRITE sentence rows, optional help, and layout-only reset. Lessons with reading content add Read before the writing tab. |

New JHS lessons should follow NH1-5's structure with different prompts and samples. ES shares Photos/Design/Share with JHS while keeping its guided Post editor. NH1-5 is listed under NEW HORIZON 1 on the homepage; NH6-5 is listed under NEW HORIZON Elementary 6. There is no separate JHS Lab yet: any future lab must have its own draft ID, remain unlisted, and preserve shared relative paths.

The lesson tabs and visible TYPE/WRITE mode labels stay in English in both interface languages. Keep the mode switch’s accessible description localizable.

## Ownership

- `shared/blog-post.js`: state validation, writing controls, uploads/rotation/deletion, autosave, profile/avatar adapter, tabs, Sample, and Share capture.
- `shared/blog-post.css`: base shell, inline/free writing, photo rows and sample article.
- `shared/blog-layout.js`: pure layout model, text splitting/wrapping, source inclusion, collision resolution, swaps, crop offsets.
- `shared/blog-design.js` / `.css`: shared three-tab Design selection, toolbar, crop sliders, preview fitting and three-tab geometry.
- `shared/blog-snapshot.js`: variable-height webpage PNG, including header, profile, composition and activity credit.
- `shared/builder-photo.js`: existing shared async preview/download lifecycle, cancellation and object-URL cleanup. Food renderers remain independent.
- `shared/profile.js` / `.css`: shared Profile modal, name editing, avatar preview, theme controls and badges; used by the homepage, all three lessons and Journal.
- Shared tokens, controls, icons, translations, autosave, local links, QR and copyright provide suite-wide behavior. Do not copy these into lesson code.

## Creating a JHS lesson

Copy the NH1-5 lesson shell into `myblog/<textbook-unit>/`, update its manifest, title, textbook label, back destination, QR path and lesson README. Keep the new lesson unlisted until release is requested.

Configuration requires a unique `id`, `mode: 'free'`, `design: true`, an activity `title`, `images: []`, and `fields` named `title` and `body`. Use `multiline: true` on body. Current limits are 120 title characters and 2,000 body characters. Each field supplies a label, maximum length and default. `sample` supplies title, author and paragraphs; its portrait is a local asset. The NH1-5 portrait generator uses `config.sample.avatar`; other lessons should provide their own sample asset rather than overwriting Fumiya.

The entry script mounts its configuration through `BlogPost.mount`. Preserve the reference shell's IDs: `blog-title`, `blog-body`, `blog-avatar`, `blog-author-name`, `blog-upload`, `blog-images`, `blog-gallery`, `blog-status`; tab buttons and `data-blog-view` / panel attributes; Design grid, picker, toolbar, crop and help controls; Sample and Share dialogs. `blog-reset` is optional and absent in both current three-tab variants. The renderer is DOM-coupled: configuration alone is not a replacement for this shell.

Load tokens, blog base styles, shared controls and the scoped JHS styles. Load layout/design before mounting the app, and load avatar config/art plus the shared services used by the reference. Interface labels and accessible names translate; authored content and lesson English remain English.

## State and persistence

Drafts use `letseigo.app.<id>`, version 1. NH6-5 retains `world-blog`; NH1-5 uses `myblog-nh1-5`. State contains `fields`, up to three `images`, and design `layout`; guided ES also retains `typedRows`, `inputMode`, `ink` and `inkLayout` as described below. Never reuse an existing lesson's ID for another lesson or lab.

Photos are decoded locally from JPG/PNG/WebP, limited to 15 MB input, resized to a maximum dimension of 960px and saved as validated JPEG data URLs. Rotation re-encodes the photo clockwise by 90 degrees. Uploaded photo UIDs stay stable through layout changes and rotation. Older photos receive deterministic legacy UIDs. Storage failure is reported; local drafts are not permanent backups. No external upload occurs.

The author adapter reads the shared name from `letseigo.profile` and validated avatar parts from `letseigo.app.avatar`. Missing data uses the default silhouette/name. Share serializes the avatar SVG at an explicit 512px size. Lesson draft actions must not overwrite the shared profile. Explicit name edits in the shared Profile dialog update that same record; successful saves emit `letseigo:profilechange` so Blog authors and the current Journal page refresh immediately.

## Layout contract

Each non-empty explicit line becomes a numbered text element; blank lines are ignored and visual line wrapping does not create new elements. The first key remains `text` for compatibility; later keys are `text:1`, `text:2`, etc. Text placement follows its numbered position when lines are inserted or deleted. Photos use `photo:<uid>`.

`layout: null` means automatic placement: ES pictures stack down the left with writing beside them. JHS photos go across the top with full-width text sections below. Custom arrays store key, column, row, width, photo height and crop offsets. Validation removes stale sources and includes any missing/new source automatically. Design never deletes source content.

The model uses 816 logical pixels, three columns, 12px gaps and 120px rows. Widths span 1–3 columns; photos span 1–3 rows. Text height is calculated from wrapping and grows to fit. Adjacent vertical/horizontal moves swap order; moves into empty space nudge one grid unit. Remaining collisions push blocks downward. Manual downward movement stops at row 24; long text can extend farther.

Selection works through the element picker or block buttons. Blank canvas clicks deselect. Toolbar controls disable at applicable limits. Photos cover their blocks; 0–100 crop offsets default to 50. Sliders appear only for cropped axes. Reset layout clears custom placement/cropping and preserves all writing/photos.

## Viewport and Share

JHS stays within the stable viewport. Write's body field scrolls internally; Photos, Design's canvas and its editing panel have intentional scroll regions. Short-window Design may scroll its workspace. Keep shared 44px controls and visible keyboard focus; do not shrink the entire interface to fit. Textbook/unit information remains visible.

ES Write keeps the byline and TYPE/WRITE controls above the full-width sentence area. The ES Save button sits in the Design sidebar footer. ES Design uses a 1,200px logical grid with seven square columns. Saved six- and eight-column designs keep their block coordinates and any width beyond seven columns. Existing three-column drafts migrate to equivalent horizontal positions and widths. The + ribbons extend the square grid at the chosen edge, with no automatic spare row. The − controls remove an outer row or column if it is empty in the current arrangement. The grid keeps at least one row and seven columns. Typed and handwritten layouts save their grid dimensions independently. Default layout resets the active grid. Share and Journal include any added space. ES Share and Journal use that same wide layout on every viewport. The PNG starts at 4:3 and grows vertically for longer posts. JHS Share uses a natural-height webpage snapshot. Its modal uses the shared dialog frame, with a keyboard-focusable scrolling image region. Heading/status and centered shared Download action remain outside that region. Only the preview scrolls for tall posts. Sample/help retain native dialog behavior and shared styling.

Preview and export consume the same computed layout and crop offsets. Exports include rounded frame/photo corners, a 96px logical avatar, and `Let's EiGo! ・<activity title>` at lower left. Rendering normally uses 2× resolution, capped at 16,000px output height. Export layout is independent of the current screen size. Closing Share cancels pending work and releases its URL.

## Verification and releases

Run from repository root:

- `node tests/check-blog-post.cjs`: both variants' state, grammar, limits and migration.
- `node tests/check-blog-layout.cjs`: layout, source inclusion, text splitting, swaps and wrapping.
- `node tests/check-blog-jhs-browser.cjs`: current JHS photo rotation/deletion, crop state, reload, export, text sections, deselection, responsive Share and basic keyboard/help checks.
- `node tests/check-sharing.cjs` when shared export plumbing changes.
- `node tests/check-profile-browser.cjs`: shared Profile save/cancel/failure behavior, all lesson/Journal integrations, immediate Blog author updates, responsive themes/languages and local-file asset loading.

The browser check needs Playwright available to Node and a local HTTP server. `BLOG_BASE_URL` defaults to `http://127.0.0.1:8776`; `CHROME_PATH` optionally selects installed Chrome. `NODE_PATH` can point to an existing Playwright installation. Older `work/check-*.cjs` files are historical development probes, not the current acceptance suite.

Browser checks do not substitute for physical iPad/Safari, onscreen keyboard, handwriting, image-picker, screen-reader or actual browser-zoom testing. Keep those limitations explicit.

Run `node scripts/version-builder-assets.cjs` after shared asset changes. Publish consumers and shared files together only when requested. Review both variants for shared behavior changes; do not migrate ES to the JHS UI implicitly.

The shared QR button follows Language in both variants. `page-qr.js` accepts `/myblog/<lesson>/` routes and shares only the public lesson URL, never draft contents. Textbook labels use the shared muted color and textbook/unit wording without a school-level suffix.

JHS consumer NH2-4 (Welcome to Japan) follows NH1-5 with a separate draft ID, a simple homestay-advice prompt and an original starter sample. It is listed under NEW HORIZON Junior High 2 after Junior High 1.

## Journal prototype

`myblog/journal/` is an unlisted, read-only collection of the latest draft per catalogued lesson. It reuses validation/layout/snapshot rendering and supplies blank pages for unfilled slots. See its README for catalog extension and the explicit distinction between a current-draft collection and a future durable, versioned archive.

JHS photo progress/errors stay in Photos; successful uploads clear their progress message. The shared action footer has no routine status text. A save failure remains an explicit global alert until a successful save.

ES guided mode uses configurable sample rows with grey standard phrases and green variable hints. TYPE uses one textarea per sentence, stored in validated `typedRows`; legacy segmented drafts migrate to complete strings. Focused sentences show the untyped sample suffix, which disappears on blur for nonempty answers. Tap a sentence or activate it with the keyboard to open its full-screen editor. In WRITE, Pen, Eraser and Undo stay in the editor header. The top-right × closes either editor, saves pending changes and returns focus to the same sentence. Escape leaves the editor open. Help never contributes to saved/exported text. `fields.body` derives from typed rows for Design and Journal. See NH6-5 README and `tests/check-blog-es-browser.cjs`.

## ES handwriting

`shared/blog-ink.js` owns bounded stroke validation, pad input and rendering. Load it before BlogPost wherever guided configurations are normalized, including Journal. Guided state has separate `ink` and `inkLayout` data plus an `inputMode` defaulting to type. The shared layout planner accepts an optional ink array and produces `ink:<sentence-index>` blocks; Design and Snapshot use the same stroke renderer. Typed and handwritten layouts are preserved independently. Journal checks strokes when determining written status and renders the active mode. No recognition or external service is used. See NH6-5 README for responsive line mapping, limits and device caveats.

## Writing achievements

Load `shared/achievements.js` before BlogPost. On draft restore and persistence, BlogPost checks JHS body text for at least 100 non-whitespace Unicode characters (title excluded), or every ES configured sentence row for at least one nonblank typed field OR a valid handwriting stroke. Input modes may be mixed; help, images and design are irrelevant. Journal also checks its catalogued drafts when opened. Existing work receives credit when its lesson or Journal is opened.

`letseigo.achievements` version 1 stores completion booleans by stable lesson ID separately from drafts. Each lesson counts once forever within this browser storage; erasing or deleting a draft cannot revoke credit. Ranks derive from the growing completed set: green 1, bronze 5, silver 10, gold 15, diamond 20. There are currently only three distinct lessons; higher ranks require future lessons. Clearing site data still clears the ledger. No account or cloud synchronization is introduced. New lessons must use unique permanent IDs and include the shared script. Failed ledger writes do not announce success and are retried on later saves/opens.

Checks: `node tests/check-achievements.cjs` and `node tests/check-achievements-browser.cjs` (same browser environment as the other suites). Browser coverage includes real typed completion, deletion/reload, ES row attempts, profile details, rank rendering, Japanese and narrow layout; pure checks additionally cover mixed handwriting/typing and all thresholds. Physical iPad/Safari verification remains outstanding.

My Blog headers use the shared Profile trigger in place of fullscreen, including Journal. Follow [Shared Profile integration](WORKFLOW.md#shared-profile-integration) for dependencies, trigger markup, event handling and coordinated publishing. Profile layout/behavior must be changed in the shared component rather than copied into lesson code.

## Picture Dictionary reuse

Save the Animals ships the first dictionary catalog in [dictionary.js](../myblog/NH6-6/dictionary.js). It supplies ordered categories, English headwords, English and Japanese definitions, and local illustration paths. [Picture Dictionary artwork and cards](STYLE-GUIDE.md#picture-dictionary-artwork-and-cards) owns the visual references, generation prompt, and card format.

When a second app adopts the dictionary, extract the catalog, illustrations, and renderer into one shared resource. Give entries stable IDs so apps and blogs can surface relevant units or categories from the same catalog. Keep textbook category order for browsing and search across headwords and common variants, with Japanese terms supported when available. Resolve artwork from the shared catalog so every activity shows the same illustration for the same entry.

## Startup recovery

All four lesson entrypoints load `shared/app-startup.js` synchronously before other scripts. `BlogPost.mount` marks readiness only after initial setup completes. On window load without readiness, or after 30 seconds, a non-dialog recovery screen offers reload and expandable teacher diagnostics (script download filename or startup error, no draft serialization). Late successful initialization removes it. Normal Retry uses browser caching. Load fresh files navigates through `shared/app-recover.html` to obtain a clean JavaScript context, fetches same-origin lesson HTML with cache reload and a unique request parameter, then gives every same-origin script and stylesheet a fresh URL before restarting the document at the same lesson address. Publish the recovery HTML alongside the bootstrap and lesson pages; it accepts only same-origin activity paths. It performs no local/session storage deletion or migration. Failed recovery fetches retain the screen and re-enable controls; local-file opening instead directs users to the online lesson. This requires a connection and cannot guarantee recovery from server/network restrictions. Already-saved work stays in place; unsaved transient state cannot be promised after any restart. Failed images alone do not trigger a fatal screen. The bootstrap itself must load for this protection to work; it is not an offline shell or compatibility polyfill. Journal now uses the same guard, with its own core-ready signal.

Run `tests/check-blog-startup-browser.cjs` with Playwright and installed Chrome: four normal lesson starts, an aborted reading script, normal retry, fresh script request URLs, failed recovery downloads, preserved local/session storage, and missing-ResizeObserver compatibility guidance. A partial two-tab Save the Animals view can occur before `BlogReading.mount` adds Read; earlier config/engine errors or a failed dependency download can stop that stage. This reproduces the symptom, not the original classroom cause. Physical affected-device diagnosis still needs browser/OS version and the displayed diagnostic.

The bootstrap checks native dialog support, ResizeObserver and basic modern browser APIs without relying on lesson initialization. Missing features receive explicit Safari/iPadOS/browser-update guidance; otherwise compatibility is presented as unconfirmed. No full compatibility certification is implied by these feature checks. Teacher diagnostics remain local and are not sent to a service.

**Maintenance requirement:** preserve early bootstrap inclusion, the completion signal at the end of successful `BlogPost.mount`, both recovery actions, storage preservation, and the browser regression checks in new and existing lesson shells. Remove or replace these failsafes only as an intentional, documented engine change with equivalent recovery coverage; do not drop them while copying or simplifying lesson entrypoints. Journal has its own readiness integration. The generalized system also covers other activities; see WORKFLOW.md.

### ES Basic Mode

Use [Save the Animals](../myblog/NH6-6/basic.html) as the first ES example. The
[shared Basic Mode style guide](STYLE-GUIDE.md#basic-mode-navigation-sections-and-scrolling)
defines the compact header, section links and scrolling. Reuse
`shared/basic-shell.css`, `shared/basic-navigation.js`, tokens and controls.
Each lesson owns its Basic markup, prompts and content adapters.

- **Keep the lesson goal achievable.** Use the same English prompts and guided
  sentence frames as the full lesson, with native text fields. Include reading,
  samples or a dictionary when students need them to write the post. Choose
  sections from the activity itself. Save the Animals uses Encyclopedia, Read,
  Write and Dictionary and reuses its existing animal catalogue and dictionary data.
- **Carry research into writing.** Group illustrated choices by the same
  primary habitat as the encyclopedia and offer a name search.
  Show the selected animal’s pronunciation, category and Habitat / Problem /
  Action phrases. Save **Bookmark animal** to the existing version-1
  `.reading` record using stable profile IDs. Update only the bookmarks array
  in the latest record. Show the kept animals and their phrases in **My Notes**
  above the fields. Dictionary search opens matching categories, and choosing a word shows its definition in Read.
- **Keep startup independent.** Opt in with `data-basic-page="basic.html"` on
  the early startup script. The guard can open Basic Mode when the full lesson
  lacks a required capability, fails to load or times out. Keep Basic Mode
  usable with native controls and local assets. Handwriting, photo editing,
  Design and Share stay in the full editor.
- **Keep typed sentences with the lesson draft.** Use the lesson’s existing
  version-1 draft key. Restore `typedRows` and handle older body-only drafts.
  In NH6-6, saved sentences outside the current frames appear in free-text
  fields. On input, read the latest stored record and update only the edited
  row and the derived `fields.body`, preserving title, images, layout and ink.
  The full editor must finish restoring a draft before it can autosave. Show
  save status and prompt students to copy their sentences if saving fails.
- **Offer vocabulary feedback without restricting answers.** Use the lesson’s
  full-mode vocabulary lists to softly highlight recognized phrases in each
  blank. Leave custom wording editable and save it normally.
- **Keep recovery visible.** State what students can do in Basic Mode in the
  selected interface language. Link directly to the full lesson for retry and
  to the correct textbook section for back navigation. Use ordinary section
  links. NH6-6’s Encyclopedia and Dictionary stay open as sections, with
  native disclosures for their individual categories.

For a lesson with frequently consulted references, keep research and writing
visible side by side when there is room. NH6-6 gives the Encyclopedia and
Dictionary 30% of the workspace and places the selected profile and Write
section in the remaining pane. The top links form two groups aligned to their
respective panes. A divider marks the boundary between the groups. Each pane
scrolls independently above 54em
wide and 32em high, using CSS flexbox. On narrower or shorter screens both
panes return to natural vertical flow. Section links target the same
elements at every size, and selecting an animal reveals its profile.

Open the lesson with `?basic=1` to test the same page used by automatic
fallback. This uses the real draft in that browser, including when the page
was opened in Basic Mode deliberately. Test full-to-Basic-to-full draft
round trips, including older writing and preservation of full-mode fields.
Run `node tests/check-blog-startup-browser.cjs` for missing native dialogs,
failed dependencies, retry, reading, shared bookmarks, search and draft restoration. Run
`node tests/check-basic-shell-browser.cjs` for section navigation, scrolling and
enlarged text. Check physical iPad Safari separately for touch scrolling and
the software keyboard.

## Work-file backup integration

The shared Save & Sync dialog (shared/work-files.js), available in each regular Blog/Journal header, exports saved Blog versioned records, including text, handwriting, image data and design/reading state under `letseigo.app.*`. This is an editable work archive, distinct from Blog's PNG snapshot. It also covers separate Basic drafts where used and the shared full/Basic NH6-6 draft. No Blog-local backup implementation or Profile settings are needed. Close other activity tabs before restoring a work archive to avoid a live editor re-saving its older state. Linked Autosave now runs on visible regular Blog pages and Journal at the shared five-minute interval. Blog flushes pending edits before work-file capture and pauses persistence during confirmed import/reload. Basic Mode retains a homepage Save & Sync link rather than loading these modern dependencies. See WORKFLOW.md → Shared work files and Save & Sync for format, status, conflict and storage requirements. Preserve these keys/validation rules when changing lesson state formats.
