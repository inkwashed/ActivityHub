# Let’s EiGo! style guide

Living visual specification for the shared site and explicitly scoped app families. Update this owning guide when an agreed standard changes; dated verification belongs in the verification records.

## Source of truth

- `shared/tokens.css`: palette, typeface, spacing, sizes, radii, and motion duration.
- `shared/controls.css`: buttons, choices, theme radio picker, and EASY/HARD switch.
- `shared/theme.js`: validated local theme selection, early restore, and picker synchronization.
- `shared/icons/`: balanced language, Reset, and camera icons.
- `docs/style-guide.html`: working examples using the same styles as the app.

Load the blocking local `shared/theme.js` before any styles (no `defer`/`async`), then tokens, app base styles, shared builder chrome, shared controls, then optional shared layout components and shared responsive policy. A documented app geometry file may follow the responsive policy. Load shared/builder-editor.css after app geometry for CreativeBuilder consumers, then shared/builder-workspace.css, followed by the approved panel spacing and builder-panel-workspace adapters; together they own final stage, output, and tablet/desktop fit geometry. App styles own layout and activity artwork; shared styles own control appearance and states. Reuse the shared classes instead of copying button rules into each applet.

See [styling ownership and exceptions](STYLE-ARCHITECTURE.md) for the family boundaries and verification record. Shared visually-hidden and fullscreen icon states belong in `controls.css`; CreativeBuilder positioning/hit-area rules belong in `builder-editor.css`. App geometry may decorate those elements but should not copy their coordinate rules.

## Visual direction

A warm, clear classroom workspace: pale backgrounds, near-white surfaces, dark text, softly shaded controls, and restrained accents. Blue is the default for visitors without a saved theme; Green retains the original cream/sage identity. Keep the activity prominent. Avoid decorative content that reduces its available space.

## Palette

| Role | Token | Color |
| --- | --- | --- |
| Page background | `--ah-canvas` | #f3f7fb |
| Panel/control surface | `--ah-surface` | #fdfefe |
| Main text | `--ah-ink` | #253e50 |
| Supporting text | `--ah-muted` | #475c6a |
| Thin control border | `--ah-border` | #637e91 |
| Hover fill | `--ah-hover` | #e6eff6 |
| Pressed fill | `--ah-pressed` | #d4e4f0 |
| Secondary action fill | `--ah-secondary` | #deecf7 |
| Secondary action hover | `--ah-secondary-hover` | #ccdfef |
| Selected fill / border | `--ah-selected` / `--ah-selected-border` | #ecf4fb / #346a94 |
| Strong fill (HARD mode) | `--ah-strong` | #294f70 |
| Decorative accent | `--ah-accent` | #c46b3e |
| Keyboard focus | `--ah-focus` | #245eb3 |

Do not use orange as small text on cream without checking contrast. Food/artwork colors are activity-specific, not UI palette tokens.

## Curated site themes

All palettes live in `shared/tokens.css`, selected with `html[data-ah-theme]`. Blue uses the root defaults; an explicit green selection retains the original palette. Keep muted surfaces dominant; do not recolor activity artwork, student choices, lesson content or export artwork. The palette is related to Teacher Tools through restrained colored controls and pale surfaces, without copying its stronger Ocean Blue (#1e40af / #60a5fa). Blue also echoes the original Let’s Go! blue/white direction. Maroon takes POST’s #963f4c and #f1e3d8 directly.

| Theme | Canvas | Surface | Ink | Secondary | Selected border / dot | Strong | Focus |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Green | #f8f6ed | #fffefa | #263f36 | #e0ead7 | #417655 | #294e40 | #245eb3 |
| Blue (default) | #f3f7fb | #fdfefe | #253e50 | #deecf7 | #346a94 | #294f70 | #245eb3 |
| Maroon | #fcf5ef | #fffdfa | #49342c | #f2e1dc | #963f4c | #74323e | #326c68 |
| Gold | #fbf7ed | #fffefa | #493c24 | #f1e5c6 | #846321 | #70521d | #245a8e |
| Purple | #f8f5fa | #fffdff | #41354d | #eadef1 | #78538e | #624275 | #315e9b |

The full hover, press, muted, border, disabled and play-surface values are executable tokens, not copies in app styles. Green’s canvas, surfaces, primary text, fills, focus and accents are preserved; its control border and supporting text are slightly darker to meet contrast checks. Decorative dividers remain subtle. Accent colors are decorative, not small-text colors. Disabled controls are intentionally muted and are exempt from active-control contrast requirements.

Profile places the shared theme picker immediately below Name. Use a labelled fieldset and native radios with descriptive accessible names and native checked state. Five 22px colored dots sit in 44×44px labels with 4px gaps. Selection uses a dark ring separated from the dot by the panel color; keyboard focus uses a distinct 3px outline outside that ring. Arrow keys change/wrap selection; Space selects; Tab enters/leaves the group. Theme swatches are preference radios, not app artwork swatches. Keep the same shared picker in the interactive guide. Forced-color mode retains swatch colors with system-colored selection/focus rings.

`shared/theme.js` owns the independent `letseigo.theme` string key and only accepts green/blue/maroon/gold/purple. Startup never writes a default or overwrites an unknown stored value. Explicit user selection writes only that key; names, avatar, badges, language, and app saves are independent. Shared entrypoints load this small local script synchronously before CSS so a saved palette is applied before rendering. Storage and pageshow/visibility events synchronize other tabs and restored pages. A failed save keeps the choice for the current page and exposes a translated status message; it cannot promise persistence/navigation without working storage. With JavaScript unavailable, the root blue styles remain usable.

POST keeps its documented independent warm typography/editor/postcard identity; shared navigation buttons and dialogs adopt the selected suite tokens. Its preview art and the homepage’s POST illustration background stay warm. Avatar pictures, food artwork and My Town map/route colors are content, not generic chrome. Blog exports capture the current theme tokens for their surface, header, typed text, photo backing, credit and border; photos, avatars and handwritten ink retain their original colors. Do not theme their source art. Fixed SVG utility icons retain their dark stroke; the five pale palettes keep these readable.

Run `tests/check-themes.cjs` for validated restore/storage isolation, entrypoint order and WCAG sRGB contrast. Active text and supporting text must reach 4.5:1 on all interactive light fills; inverse labels on strong fills must reach 4.5:1; selected borders, focus and dot identities must reach 3:1 against adjacent light surfaces. Control boundaries are checked against canvas, surface, hover and selected fills. `tests/check-themes-browser.cjs` covers responsive pages, native radio keyboard use, focus, reload/navigation, first-style restore, cross-tab updates and unavailable storage. See [theme verification](STYLE-ARCHITECTURE.md#theme-verification) for dated evidence and physical-device limitations.

## Type and spacing

Use `--ah-font`: Arial Rounded MT Bold first, then Arial Rounded MT / Arial Rounded, ui-rounded and Trebuchet/Arial fallbacks. This restores the familiar system-font appearance; the installed bold-only face cannot provide a genuine regular weight even when CSS requests 400. Preserve existing heading/emphasis weight rules, but do not claim they guarantee visual weight contrast with a single bold face. Bundling a commercial regular/light Arial Rounded face requires an appropriate webfont license; do not copy system font files into the site. Optional bundled Quicksand/Fredoka remain available for explicit use. Keep dedicated handwriting-guide fonts and user-selected artwork/card fonts under their existing owners. Body/action text is 16px; regular labels and supporting text are at least 14px. Only nonessential metadata may reach 12px. Headings may scale fluidly. Keep student-facing wording short.

Use 4, 8, 12, 16, and 24px spacing tokens as a baseline. Quantity dots sit close to their labels (2px padding plus the card gap), not at a distant card edge. Surplus card height surrounds centered content.

## Controls

| Purpose | Shared classes | Examples |
| --- | --- | --- |
| Neutral action | `ah-button` | Reset |
| Secondary action | `ah-button ah-button-secondary` | Save, Download photo |
| Icon action | `ah-button ah-button-icon` | Language, fullscreen, close, back |
| Selectable card | `ah-choice` | Sauce, topping |
| Connected category selector | `ah-selector-tray` containing `ah-button` pills | Shapes / Letters / Background |
| Difficulty | `ah-mode-toggle` and switch markup | EASY/HARD with command knob |

Actions use a thin 1px border and dark text. Secondary actions start a shade darker rather than using an unrelated solid fill. Choice cards retain a 2px border for selection clarity and use `--ah-radius-control` (12px) for rounded corners. Their corner radius belongs in the shared control rule, not in app or example overrides. Text buttons are pills; icon buttons have 12px corners; panels use roughly 20px corners.

### Behavior contract

- Default: light shade and visible border.
- Hover: darker shading and theme-selected border, only on devices supporting hover. Selected cards retain a distinct tinted hover state.
- Press/tap: deeper shade and subtle 0.98 scale, without reflow. The mode switch uses an inset stroke instead of scaling.
- Keyboard focus: 3px theme-focus outline with 3px offset.
- Selected: theme-selected border plus tint and `aria-pressed`. Do not add selection checkmarks to choice buttons or swatches. Preserve quantity dots when they communicate an amount; selection must not add content or change button dimensions.
- Disabled: muted shading, no hover or press response. Use native `disabled`. For links, `aria-disabled` alone does not suppress activation; prevent navigation explicitly.
- Motion: 150ms control transitions. Reduced motion disables transitions and press scaling; activity animations also respect it.
- Touch: minimum 44×44 CSS pixels. Hover is optional feedback, never required.
- Use native buttons for actions, links for navigation/downloads, and checkbox switches for modes. Give icon-only controls accessible names and hide decorative art from screen readers.

### Connected category selectors

Use the shared `ah-selector-tray` component for similar groups that switch between mutually exclusive trays, categories or views. This is a reusable suite pattern, first used by Paper Craft’s Shapes / Letters / Background selector. Reuse `shared/controls.css`; do not recreate the housing or selected treatment in app-local styles. The working example is in `docs/style-guide.html` under “Connected category tray”.

- Housing: `--ah-radius-pill` (999px), 4px inner padding, 4px gaps, a 1px `--ah-border` outline and `--ah-selected` fill. The fully rounded outer ends wrap around the inner pills rather than using the panel corner radius.
- Buttons: shared `ah-button` pills, equal flexible widths and at least 44px touch targets. Reserve a 2px border on every choice, transparent when inactive, so selection does not change dimensions.
- Active choice: `--ah-surface` fill, 2px `--ah-selected-border` outline and bold label. Set exactly one `aria-pressed="true"`; all other choices are false. Reuse shared hover, press and focus states, theme tokens and reduced-motion behavior.
- Grouping: house only related selectors together. Put Help and other independent actions outside the housing. Give the group a descriptive, translated accessible name; translate interface labels as appropriate.
- Responsive behavior: allow labels and choices to wrap for narrow screens or enlarged text. Preserve full touch targets and visible keyboard focus; do not clip labels or shrink controls to force a single row.
- Behavior: native buttons support Tab and Enter/Space. App code updates the active choice and corresponding tray together, preserving activity state. This is a pressed-button group; use full tab semantics and arrow-key behavior only if implementing a proper tab interface.

```html
<div class="ah-selector-tray" role="group" aria-label="Piece category"
     data-i18n-aria-label="Piece category">
  <button type="button" class="ah-button" aria-pressed="true"
          data-i18n="Shapes">Shapes</button>
  <button type="button" class="ah-button" aria-pressed="false"
          data-i18n="Letters">Letters</button>
  <button type="button" class="ah-button" aria-pressed="false"
          data-i18n="Background">Background</button>
</div>
```

Use this pattern for new comparable selectors. Existing app interfaces are migrated when requested; documenting the pattern does not change their current presentation.

### Builder category trays and preview artwork

The connected selector tray chooses a content category (such as Shapes / Letters / Background). It is distinct from LEARN/PLAY and EASY/HARD: retain the shared mode switches in their documented heading positions. Changing category must not reset the creation or difficulty. Keep Help outside the housing, and keep category labels visible in both modes. PLAY may hide labels on the *content choices*, while those buttons retain meaningful accessible names; LEARN keeps instructional vocabulary visible.

For pale or white cut-outs, button previews may use a 2-unit outline in `--ah-selected-border` on a 100-unit SVG viewBox. Keep this a rendering option, separate from the underlying piece data: a preview outline must not enter canvas artwork or exports when the activity calls for flat cut-outs. The CSS token makes the outline follow theme changes without rewriting stored colors. Paper Craft demonstrates this for shapes and uppercase letters; other activities keep their reviewed artwork.

Preset colors belong to each configured item, not the interface theme. For Pencil Case-style independent pieces, show those colors in the choice previews and start each new PLAY copy with its configured color. Recolor only the selected copy; Duplicate preserves that copy’s color. LEARN can keep a per-type palette and fixed positions. Disable piece-color swatches without a selected piece; background controls remain usable independently. Do not silently use a color tap as a global default unless that behavior is an explicit lesson choice and is explained.

Interactive LEARN scenes must retain group semantics when they contain selectable piece buttons; an image role hides those controls from assistive technology. Preserve native keyboard activation, selected pressed states and 44px targets. White/background contrast, dense fixed placements, enlarged text and physical touch still need visual/device review.

### Artwork long-press protection

Shared builder workspace styles disable text/element selection and the WebKit touch callout only within `.builder-play-area` and explicitly marked `[data-builder-no-selection]` artwork surfaces (My Selfie’s portrait). Include descendants so SVG letters and images cannot be highlighted separately. Disable native image/SVG dragging with `-webkit-user-drag:none`. Keep sentence/output text, choices, menus and the rest of the page outside this protection.

`builder-workspace.js` cancels `selectstart`, `dragstart` and `contextmenu` inside those surfaces; native input/textarea/select and editable-content targets are exempt, including editable text selection styles. Do not blanket-cancel touchstart, pointerdown or scrolling to solve long-press selection: preserve existing one-finger drag, pinch resizing, keyboard focus and intentional LEARN/page-flow scrolling. Fullscreen and touch actions retain their existing owners. This mitigates browser highlighting and long-press popovers; physical iPad Safari testing is still required, since operating-system actions are not entirely controlled by page code.

## Shared header and icons

### Standard app navigation

This is the default header contract for every new regular Let’s EiGo! app page, including standalone activities and My Blog. Use the same order when bringing an existing app’s header up to standard. It does not require adopting the Builder engine or retrofitting unrelated pages.

- **Left, in order:** explicit textbook-back link (or appropriate suite return link for a non-textbook app), app mark, activity title.
- **Right, in order:** **Language → QR → textbook/unit label (when applicable) → Save & Sync → Profile (if enabled)**. Language, QR and Save & Sync are required, working modal controls. QR always sits immediately after Language. The textbook/unit label is noninteractive context, not part of the title or a tab stop. Omit it for non-textbook apps; Save & Sync then directly follows QR.
- **Profile is opt-in.** Reserve its position after Save & Sync in the design, not an empty box in the UI. If useful, add the shared avatar trigger and modal via [Shared Profile integration](WORKFLOW.md#shared-profile-integration). Otherwise omit the trigger and its modal dependencies; the activity and Save & Sync must work without Profile.
- Use shared 44×44px minimum targets, icon artwork, visible focus, translations and dialog styles. Keep DOM, visual and keyboard order aligned; do not use CSS ordering to move controls around. Keep utility buttons reachable and full-sized on narrow screens; wrap the header instead of clipping, shrinking targets or hiding buttons. For new standard app headers, hide only the textbook label below 740px; keep it legible when shown. Use the Builder sizing below for Builder-style shells. Blog/POST may keep their own title typography and shell, not a different utility order for new pages.
- The homepage is a separate shell. Basic Mode and recovery pages retain their compatibility-first navigation, including the existing Save & Sync link to the homepage instead of native modal dependencies. Redirects have no app header. Older app headers are not evidence of an exception for a new page.

### Header typography and activity controls

Builders place the optional fullscreen button at the right end of the activity prompt row above the creation area, using shared builder-prompt-row styling: a reserved 44px column, 8px gap, and wrapping prompt text. Keep the same button in both modes and while fullscreen is active; do not overlay it on artwork. Use 24px icons in 44px targets. Builder activity controls follow [Builder Create / Listen panels](#builder-create--listen-panels) on migrated layouts and applicable new Builders. Mode and its help belong in Create, and difficulty and its help belong in Listen when present. This is separate from the global app navigation header. Preserve an explicitly documented legacy layout on an unmigrated app until its rollout. Wrap rather than overflow. Legacy Lab retains its documented difficulty fixture.

Reset uses `reset.svg`; picture preview/Save uses `camera.svg`. Both have a 24×24 viewBox, 1.8px rounded strokes, and similar drawing bounds; render them at the shared 24px icon size. Avoid font glyphs for these actions because their apparent size varies by platform.

Language uses similarly sized speech bubbles and matching strokes. Reuse the shared SVG rather than drawing a different icon for each app. EASY/HARD retains its command-symbol knob, wording, and shades.

For Builder-style activity navigation, use the `ah-builder` chrome from `shared/builder-layout.css` and the compact dimensions in the [baseline](#builder-style-activity-baseline). Use an uppercase `.ah-app-title` self-link inside `.brand`: inherited `--ah-font`, 900 weight, 14px (12px through 950px), 1px tracking (0.6px through 620px), and no underline except the shared focus treatment. Use a 30×30px `.site-logo` and 44×44px minimum header targets. The `.edition` text uses 14px (12px through 950px), and is hidden only below 740px. Don’t copy the homepage wordmark, invent a local typeface, or mistake CSS font weight for the face installed on a device.

Use the shared rounded five-point star for favorites and ratings. Use `shared/icons/star-outline.svg` for an unselected star and `shared/icons/star-filled.svg` for a selected star or a favorite marker. Keep the same silhouette in controls and on thumbnails, and expose the control state with native semantics or `aria-pressed` as appropriate. Keep interactive targets at least 44px when the artwork is smaller.

## Layout and dialogs

Let tablet/desktop activities fill available height, preserving room for prompts and actions. Constrain geometry by both width and height. Phones, short windows, and enlarged text may scroll; never hide overflow to disguise clipping.

All native `<dialog>` elements must use `class="ah-dialog"` from `shared/controls.css`, including language, help, preview, and terms dialogs. It supplies the shared 20px panel radius, thin border, cream fill, 24px padding, dimmed backdrop, heading layout, and viewport-constrained scrolling. Use `.dialog-heading`, a labelled title, and a shared 44px close button with an accessible name. Preserve native focus handling and Escape dismissal. App CSS may adjust content-specific width or scrolling (such as license text), but must not duplicate the dialog frame. Check actual dialog opening in the interactive guide and every affected app when changing this component. Export artwork may use its own palette; surrounding controls remain shared.

## Review checklist

1. Reuse tokens, classes, icons, and header order.
2. Check default, hover, pressed, focus, selected, disabled, and reduced-motion states.
3. Check tablet portrait/landscape, desktop fullscreen, a narrow phone, and enlarged text.
4. Check long prompts and all selections, not only an empty activity.
5. Distinguish logic tests from real-browser visual verification.
6. Package `shared/` alongside `apps/`, preserving relative paths. Opening `apps/pizza/index.html` still works directly. Copying only the pizza folder no longer includes all UI assets.

## Verification records

See [STYLE-ARCHITECTURE.md](STYLE-ARCHITECTURE.md) for ownership/audit history and [BUILDER-WORKSPACE-VERIFICATION.md](BUILDER-WORKSPACE-VERIFICATION.md) for dated Builder checks. Those records do not replace fresh checks for a new change or establish physical-device coverage.

## Interface languages

Language settings offer English and 日本語. Translate functional labels, mode wording, instructions, dialog messages, and accessible control labels. Keep lesson vocabulary and target English sentences unchanged. Use the shared translation helper and common dictionary; extend only app-specific strings locally. Visible difficulty labels remain EASY / HARD in both languages; accessible names and help are localized. Allow wrapping instead of clipping Japanese instructions.

Default interface language follows the first supported browser/system language preference (including regional variants), falling back to English. The language menu allows a manual choice that is remembered locally across visits and applets.

Copyright uses the shared compact footer (`shared/copyright.js`) with a 12px text-only notice. Do not add a button or terms dialog to individual applets. Include its measured height in the viewport layout. The root home page links to the full terms.

Reviewed Builders preserve independent LEARN/PLAY and EASY/HARD choices. Mode help describes building; separate difficulty help describes the lesson’s language rules. Use the optional shared switch and accessible help-dialog pattern. The piece picker provides access to overlapping pieces; selection and keyboard focus remain distinguishable. Builder Lab’s legacy mode-coupled fixture is an explicit exception, not a production default.

Builder PLAY editing uses the shared inset quick-tools toolbar inside the play frame, following the responsive placement policy below. It does not reserve a lane in the choices panel. Order the vertical actions from top to bottom: larger (+), smaller (−), rotate left, rotate right, flip, duplicate, layer forward, layer backward, delete. Reuse the shared size, rotation, flip, duplicate, and delete SVGs with translated accessible labels/tooltips. Put the compact piece picker in its app-documented row below or beside the choices heading, leaving difficulty and slot controls unobstructed and expose instructions through the info button beside LEARN/PLAY. Header controls may wrap on narrower screens.

The text-only footer attribution is `Let’s EiGo! © 2026 letseigo.com · All rights reserved.`; Japanese retains `Let’s EiGo!` and `letseigo.com` and translates the rights notice. Keep the domain as plain text in applet footers.

## Brand

Use **Let’s EiGo!** on the home page, in page titles, and in documentation. Applet headers display their activity name, without an additional site-brand line. Place the site brand unobtrusively before the copyright notice in the shared footer. Keep the shared palette and control styling; applets retain their own logos and browser-tab favicons. The repository name and internal `ah-`/`ActivityHubI18n` identifiers remain unchanged.

Homepage usage terms open in a native, scrollable dialog with a close button and Escape dismissal; closing returns focus to the opener. Applet footers remain text only. `LICENSE.txt` is authoritative: after editing it, run `node scripts/sync-license.cjs` to update the embedded homepage text. Embedding allows direct local opening without a network request. The license wording remains English; dialog controls support English/Japanese.

For unobtrusive text actions such as the homepage’s Use & copyright modal opener, use a native button with `ah-text-action`: underlined text with no filled background or border, a 44px touch height, and visible keyboard focus. Use actual links for navigation.

The Let’s Go–family paper-airplane logo lives in `shared/icons/site-mark.svg`: a light paper plane with dark-green outlines, a shaded fold, and an offset blue circle/ring on a transparent canvas. Use this SVG for the home page header and favicon, preserving its square aspect ratio. Its five named color variables keep the palette editable; inline SVG can inherit theme overrides, while external images/favicons use the defaults inside the SVG. Host-page CSS does not cross into an SVG loaded as an image. Applets should retain their own identity: Pizza Kitchen uses `apps/pizza/icon.svg` in its header and favicon. Store activity-specific marks with their applet; use the shared airplane only as a fallback when an applet has no mark. Use empty alt text beside a visible brand/activity title to avoid duplicate announcements.

Builder applets reuse the same shared controls, modal frames, and header ordering. Parfait uses an app-specific glass and fruit artwork; these do not redefine the shared control palette. Reusable behavior belongs to the builder engine described in WORKFLOW.md.

## Featured POST exception

By user request, `apps/post/` retains its independent stationery styling and formatting for now, including its header, controls, fonts, and footer. Its home-page feature follows this site guide. Unifying the app shell is deferred.

## Builder-style activity baseline

Apply this contract to **regular Builders and standalone activities requested to look like Builders**. Using Builder visuals does not require loading the Builder engine. Before editing, identify the shared CSS/markup owners and record any intentional departures in the app README. Do not use a screenshot, a historical audit, or the first convenient app as the specification. Basic Mode, Blog, POST, and documented pending migrations retain their own contracts.

| Region | Required behavior |
| --- | --- |
| Global navigation | Use [shared Builder chrome](#shared-header-and-icons) and existing shared control classes/icons. Keep it outside the activity scroller. The Builder-size workspace uses a 56px minimum nav row, 6px vertical / 16px horizontal padding and 8px row gap; wrap rather than lock the height. |
| Lesson prompt | Place the target/model prompt above the play area, in a centered row at least 44px high with an 8px gap to the stage. Use the suite font, 21px at widths ≥740px and 25px in the standard phone stack, with 1.3 line height. Wrap normally, with no ellipsis or fit-to-box shrinking. Mark English teaching text with `lang="en"`; do not translate it with the interface. Optional fullscreen retains its own 44px space. |
| Play area | Give the main interactive stage the remaining usable height and the larger column in the standard wide workspace. Use the shared play-surface color and panel radius, not a nested decorative frame or redundant instruction banner. Start from a 1330px workspace cap, 10px vertical / 16px horizontal padding, 16px column gap, and a side column of at least 350px or 42% at ≥740px. Keep art proportions and usable hit areas; opt a map into local scroll rather than clipping or shrinking its labels. A long side-panel sentence must not resize the stage. At narrow or very short sizes use a reachable stack; activity-specific ordering and geometry are documented locally. |
| Side panes and target output | Use the [Create / Listen contract](#builder-create--listen-panels) for equivalent roles, not necessarily literal titles. Place headers and applicable mode/speaker controls outside their independently scrollable bodies; action-only rows stay outside the bodies too. **Lesson output in Listen is distinct from the prompt above the stage:** use natural wrapping and the regular Builder output treatment (21px, 1.4 line height, shared surface/divider/radius, 10px × 12px content padding). The panel is the frame; don’t add a duplicate border or decorative quotation marks around each sentence. Document intentional differences for clues, model/exposure hierarchies, or partner dialogue. |
| App footer | Keep the shared text-only copyright visible in a separate shell row below the activity scroller, on tablet and in stacked layouts. Use `body[data-app-shell][data-anchored-copyright]`, the shared copyright script, and `shared/app-shell.css` last. Let the content row take the remaining space, including after wrapping; do not subtract the footer a second time, overlay the activity, or use hard-coded offsets. Existing measured/in-flow Builder implementations are legacy until migrated; do not use them as templates. This is separate from each panel’s non-scrolling action row. |

See [School Tour’s layout notes](../apps/school-tour/README.md#builder-style-layout) for an example of adapting the contract without the Builder engine. See the [visual verification gate](WORKFLOW.md#builder-style-visual-verification-gate) before calling a layout complete.

## Builder layout standards

Regular Builders use `body.ah-builder` and `shared/builder-layout.css` after app base styles and before controls. See the [baseline](#builder-style-activity-baseline) for final workspace values; the base stylesheet’s looser header padding and 22px question are fallbacks, not the compact workspace target. Later workspace and panel adapters own final responsive dimensions and panel spacing. Section headings within panel bodies are normally 18px, separate from the 24px pane titles.

Artwork stages remain app-specific within the shared stable play frame. The workspace subtracts measured header/footer space; approved panel workspaces place output in the choices column without reducing the left stage. The current preferred-artwork fitting policy below supersedes historical Parfait heading/stage spacer experiments.

## Builder option panes

Whole-section paging is an optional retained component (`shared/builder-panes.js` and `.css`), not the default approved scrolling workspace. A `[data-builder-panes]` panel contains named `[data-builder-pane]` sections, a live `[data-pane-status]`, and shared 44px previous/next icon buttons in side rails. Arrows cycle through panes. Hidden panes retain their controls and selections but leave the tab order. Keep the panel footprint stable; allow scrolling on short screens or enlarged text. Page labels and accessible navigation names translate, while ingredient vocabulary stays English.

Parfait filling uses a restrained contrasting contour so pale cream stays visible against the glass. Decorative fruit rows use consistent orientation and even spacing rather than broad random rotation; strawberry points face upward. Layer ordering is content behind the glass outline, with the open rim allowing above-glass decoration.

Builders with a fixed set of ingredient slots follow the multiple-item selector standard below. Ingredient paging is separate from slot swapping; give paging and swap controls distinct accessible names. Keep lesson output in English with natural wrapping.

`shared/builder-create.css` is a Pizza-only legacy component, not a reusable layout template. New palettes use shared editor/workspace and the applicable panel-density adapter. PLAY may show icon-only choices with accessible names and a picker; LEARN retains labelled choices. Layout follows width and available space, not a blanket portrait bottom-tray rule.

Keep the target-language question above the artwork. Approved panel workspaces visually hide the redundant choices title while preserving its accessible heading and numbered sections. Do not add decorative eyebrows; legacy grid-map titles retain their documented context.

In both LEARN and PLAY, place Reset/Save permanently after the ingredient sections in the menu. Give both buttons equal flexible widths so together they fill the panel’s inner width, with the final panel adapter’s gap (6px in food panels; documented 8px defaults elsewhere). Preserve the neutral Reset and secondary Save styling and minimum 44px touch height. The canvas has no action row. Pizza implements the common action-row sizing in shared/choice-pager.css, without mode-specific width overrides. Split panels keep the action row outside the scrolling options body.

PLAY palette sizing follows the current per-panel adapter described below, using available choices height. Keep the menu column stable between modes.

Pizza uses [Create / Listen](#builder-create--listen-panels): LEARN/PLAY and mode help belong in Create; EASY/HARD and its help belong in Listen. Keep numbered Sauce and Toppings headings in the Create body, with interface headings translated. General instructions go in the info dialog, not in persistent body text.

For long ingredient lists, use `shared/choice-pager.js` and `.css`: keep each section heading visible and page its existing choice buttons in app-configured groups (Lab uses four) with 44px side arrows and a page indicator. Unlike whole-section panes, this keeps sauce and toppings together. Hidden choices retain their state and leave keyboard navigation; arrows wrap. Pizza displays all nine toppings in a three-column, three-row grid in both LEARN and PLAY, without paging arrows or a page indicator. Paged layouts remain available for other builders and the Lab.

Pizza keeps its English question above the creation. The redundant choices title is visually hidden in the approved panel workspace; numbered Sauce/Toppings headings retain context.

## Responsive layout policy (approved panel-workspace Builders)

Load `shared/builder-editor.css` after app geometry/card sizing for CreativeBuilder consumers, then `shared/builder-workspace.css`, followed by the applicable panel spacing adapter and `builder-panel-workspace.css`. Load `builder-workspace.js` after builder initialization, then initialize `BuilderPanelWorkspace` before autosave restoration. These shared components own the approved layout for Pizza, Parfait, Sandwich, Class Supplies and Lab; My Selfie retains its separate layout; My Town uses its map-specific adapter and the shared scrolling panel pattern.

At 740 CSS px wide or larger, including portrait iPads, use a single-screen two-column workspace. Subtract measured header/footer heights from `100svh`; reserve 6–10px vertical padding, a 12–16px column gap, and a choices column of at least 350px (otherwise 42%). Keep choices top-aligned. Use content-aware card heights from the applicable panel adapter; the former 46px compact PLAY minimum is obsolete. Keep all interactive targets at least 44px. Do not scale down the whole interface or hide overflowing controls. Normal tablet/desktop use should require no page scrolling; exceptional enlarged text or unusually long content may scroll inside the bounded choices/output region.

The activity column has a question row of at least 44px and a flexible, sentence-independent play frame with a 6–8px gap. Use [Create / Listen](#builder-create--listen-panels) for the right column on migrated apps and applicable new Builders. Retain the older single choices/output scroller only for documented unmigrated consumers. Changing sentence length or difficulty must not resize the left frame. PLAY fits the base beside its tools while pieces can use the whole frame. Stable viewport units reduce changes from browser chrome.

Style the output with `--ah-surface`, a 1px `--ah-divider` border, `--ah-radius-panel` corners, and 10px vertical / 12px horizontal padding. Use natural wrapping and the shared Listen text size in split panels. Older output layouts use a preferred size of 21px. In split panels, only the Listen body scrolls; in unmigrated single-column layouts the output stays content-height. Preserve speaker/vocabulary controls. Legacy consumers that have not adopted the panel workspace retain the older `clamp(76px,14svh,140px)` output box and 21→16px fitting until individually reviewed; do not copy that budget into a new panel workspace.

The bordered output box provides visual separation: do not add decorative quotation marks around builder results. Keep ordinary sentence punctuation, pronunciation controls, and Sandwich initials intact. This applies to the Lab and all production builders.

Below 740px width, deliberately stack activity above controls with a stable 404px play frame and the growable output beneath choices. Keep `data-jump-section` hooks and `shared/builder-jump.js` for keyboard-accessible section navigation. Nest the existing PLAY toolbar inside the play frame: centered on the right in landscape, or centered at the bottom in portrait/compact layouts. Never duplicate controls. Test landscape 1024×768/1133×744, portrait 744×1133/768×1024, desktop 1366×768, phones, enlarged text, and long content in every affected Builder.

## Numbered section headings

Use `ah-section-number` from shared/controls.css for numbered activity sections: a theme-strong circle with a bold surface-colored number (30px normally, 26px for compact/tablet layouts). Pair it with heading text using `ah-section-heading`, or an existing flex heading with an 8–10px gap. Use real `legend` or heading elements, with the number in its own span so translation never removes it. Keep numbering stable across option pages and modes. Section numbers describe steps/categories, not changing layer or page counts. Pizza uses 1 Sauce / 2 Toppings; parfait uses 1 Ice cream / 2 Choose some fruit / 3 Syrup. Reuse this component in future applets with numbered sections; do not create app-local badge styles.

Legacy PLAY builders use English count-and-size language (small/medium/big). Reviewed builders opt into independent build mode and difficulty: Class Supplies, Pizza, Parfait and Sandwich preserve the selected difficulty across LEARN/PLAY and apply their app-specific language rules consistently. Parfait places difficulty beside (3) Syrup to preserve fruit-slot space; EASY names ingredients, HARD counts size-grouped pieces. Piece touch areas grow with their artwork and retain a 44px minimum. Size words describe relative ingredient size, not identical pixel dimensions across different foods.

PLAY touch editing uses one finger to move a piece and two fingers on that piece to resize it. Keep the +/− controls as an accessible alternative; rotate and flip remain explicit toolbar actions. Pinching respects the same size limits and size labels as the toolbar. In PLAY, reserve native touch gestures on the artwork canvas for editing; preserve page scrolling outside it. Start on a piece, then place the second finger anywhere on the canvas to resize that piece.

Tablet/desktop geometry for all builders is owned by the responsive policy above. App layout files retain food-specific drawing geometry, but must not independently size the stage from output height or override the final shared workspace.


## Stable mode layout and review

Changing interaction mode should not move the main question or change canvas width merely to accommodate tools. Tools stay nested in the play frame. Use the visible Create / Listen titles on opted-in split panels; visually hide redundant choices titles only on the older workspace where specified. Follow the scroll ownership for the active layout. Keep long text and enlarged fonts free to wrap.

When changing a dimension, remove superseded declarations rather than stacking
more overrides. Check both modes at identical viewport sizes and inspect the
winning CSS rule when only one mode changes. Use shared controls unchanged;
keep food geometry and app-specific menu sizing in the app layout file.

PLAY quick tools sit inside the frame, above movable artwork. Keep 44px buttons, 6px gaps and 10px edge clearance. With nine controls, landscape viewports at least 740px wide use a single right rail when the frame is at least 344px wide and 464px high (64px reserved). Shorter frames at least 394px wide and 264px high use a two-column/five-row rail (114px reserved). Otherwise use a bottom strip: one row at frame widths of at least 464px (64px reserved), two rows with five columns from 264px wide (114px reserved), or three rows of three below 264px (164px reserved). These thresholds include every button and the outer clearance. Shared `builder-workspace.css` owns the layout for all CreativeBuilder consumers; remove app-local copies. The reservation protects base fitting, not full-frame piece movement. Preserve pointer isolation and never export tools.

Height does not switch a sufficiently wide workspace into a portrait stack. Compact output and spacing first. Keep a minimum 240px play frame; in 740–840px-wide workspaces reserve at least 354px for artwork above a bottom toolbar. Legacy bounded layouts may scroll the activity internally. Approved panel workspaces keep the creation fixed while the choices column scrolls, with deliberate page flow at heights of 380px or less. Below 740px, retain the intentional activity-first page stack and section-jump control. Never shrink touch targets to force a tiny viewport to fit.

Creative movement bounds belong to the actual play frame in approved panel-workspace consumers, including space behind tools. Keep LEARN presets independent. Square exports include the editing frame; Pizza additionally expands symmetrically for its full composition. Do not reintroduce fixed cropping as a shared default.

Mode help must describe the currently selected mode: update its dialog title, instructions, and info-button accessible label together. Translate these interface strings without changing lesson vocabulary or activity state.


Panel padding is owned by the final panel adapter, independent of LEARN/PLAY. Food builders use the available-height rules below (10px regular, 8px compact); do not reintroduce the obsolete 14px Pizza override. Other builders retain their documented adapter/default until reviewed.

Parfait follows the approved panel workspace: the question stays above the glass, the redundant choices title is visually hidden, and Reset/Save fill the menu action row. Keep the paired fruit slots and ingredient sections together. Difficulty is beside (3) Syrup.

For four short base choices, opt into `four-choice-row` from shared/choice-row.css (after app layout). Use four equal cards with artwork above wrapping 14px labels and an 8px gap. At widths of 380px or less, use two columns. Pizza sauces and Parfait ice cream/syrups use this pattern; Pizza PLAY retains accessible labels while displaying icons only.

### Multiple-item selectors

Use this pattern whenever a builder offers two or more explicit item slots, including Parfait’s fruit pair and Sandwich’s three fillings.

- Show ingredient artwork only, with no visible slot numbers, names, plus signs, or placeholder text. Empty slots show an upright grey circle/slash symbol. Use the configured ingredient artwork and orientation.
- Use shared `ah-choice` styling and `aria-pressed` to identify the selected slot. Give each slot an accessible name containing its position and current ingredient, or a translated empty-slot instruction.
- Keep slots equal-width with a 48px minimum height and approximately 36px artwork. Place a shared-style 44px swap button with opposing arrows between every adjacent pair, with 8px gaps. Three slots therefore have two swap buttons. Preserve touch targets on narrow screens rather than shrinking them.
- Label each swap accessibly with its affected positions (for example, “Swap fillings 1 and 2”); the two-slot case may use “Swap fruit choices.” Translate control labels and announcements, while ingredient vocabulary remains English.
- Keep selection, keyboard focus, disabled states, and clear controls visible and usable. Interaction and state-preservation requirements belong to the multiple-item selector contract in WORKFLOW.md.

Parfait uses this standard for its two fruit slots.

Filled item slots expose a simple theme-strong × clear button in the upper-right corner, without an enclosing circle. Use `ah-button slot-clear` from shared/controls.css: 22px × glyph, `--ah-strong` color, transparent background, 44px hit target, and shared hover/pressed/focus feedback. The glyph is aria-hidden; give the button a translated slot-specific accessible label. Keep it a sibling of the selection button, never a nested button. Hide it for empty slots and return focus to the cleared slot. Parfait and Sandwich both use this shared treatment; do not override it per app.

Parfait shows all nine fruit choices in a three-by-three grid without paging arrows or page status. Preserve both editable fruit slots in LEARN. Ice cream and syrup stay on the same panel; retain shared button sizing.

Paired-fruit choice icons and selected-slot previews use the same configured rotation as placed fruit. Keep the angle in ingredient configuration rather than duplicating per-fruit CSS. Empty-slot icons remain upright.

Parfait uses [Create / Listen](#builder-create--listen-panels), with independent LEARN/PLAY in Create and EASY/HARD in Listen. PLAY displays all fruit icons and a piece picker, hides paired slots, and uses the same landscape/stacked toolbar placement as Pizza. Save is available in both modes.

Parfait LEARN places the selected fruit pair and swap control on the “Add fruit” heading row. Allow wrapping only when narrow screens or enlarged text need it.

Parfait PLAY uses short section titles (Flavor, Fruit, Syrup) and picture-only flavor, fruit, and syrup choices. Hide choice text visually while keeping accessible names; LEARN retains instructional headings and vocabulary labels.

Food panel padding, heading separation and card sizing are owned by shared/builder-food-panels.css as described below. Minimum card height is not a fixed rendered height; wrapping labels, quantity dots and enlarged text must be allowed to increase it. Do not add independent app-specific height formulas.

In Parfait PLAY, place the piece picker beside the Fruit heading, using the remaining width without wrapping the heading row. Preserve the accessible picker label. LEARN continues to show its paired slots in that row.

## PLAY list and visual stacking

The picker reads from back to front: item 1 is behind item 2, and so on. Preserve this relationship even when ingredient types repeat. Selection highlights a piece without changing its depth. Explicit category grouping is allowed (scoops before fruit), but items within each category retain their creation order. Previews and exports must look consistent with the editor. Implementation and verification requirements are owned by the Builder PLAY stacking contract in WORKFLOW.md.

LEARN four-choice cards use 6px vertical padding and a 3px artwork/label gap; scoop icons are 32px. Long flavor labels can still increase row height rather than shrinking vocabulary text. Paired fruit selectors use a 48px minimum height, distinct from ingredient cards. PLAY retains its shared responsive artwork sizing.

The shared PLAY toolbar includes one-layer forward/backward actions after Duplicate, using `shared/icons/layer-up.svg` and `layer-down.svg`: an up/down arrow between two layers. Forward swaps with the next item in its category; backward swaps with the preceding item. Disable a direction at its category boundary, and both without selection. Keep selected identity, transforms and app metadata unchanged; update drawing depth, picker and export together. In Parfait, scoops remain behind fruit. Accessible names/tooltips and help are translated through the shared English/Japanese interface. TOP and the former opt-in `layerSteps` setting are retired; all six CreativeBuilder consumers use these controls. See the nine-control responsive layout policy above and `tests/check-layer-order.cjs`.


Parfait now includes Share beside Reset with equal flexible widths, using the shared camera icon, secondary button, and photo-preview dialog. Photo captions retain English target sentences; dialog controls translate.

## Pronunciation in builder results

Place a shared-style 44px speaker button beside the order sentence. Render ingredient names as inline buttons with inherited English sentence typography and a subtle dotted underline; keep complete vocabulary phrases together as one playback target. Preserve visible keyboard focus, a minimum 44px target height, and natural wrapping on smaller screens. Load `shared/pronunciation.css` in pronunciation-enabled Builders. Translate playback control labels and errors, never the spoken lesson text. If neither a complete recording sequence nor browser speech is available, retain plain result text and disable playback with an explanatory accessible label. A complete recorded sequence remains playable without device speech.

The language dialog includes a “Default voice” labelled native select and a shared “Try voice” button for pronunciation-enabled builders. Show Automatic and a distinct Device default (English) option, plus at most three recommended English voices: Google US English and up to two standard alternatives. Include language/accent code and translated on-device/online labels; omit novelty voices. Preserve 44px controls, shrink the select within the dialog, and translate helper/error text. Voice selection and preview never alter the English order or ingredients.

Pronunciation diagnostics appear only in voice settings; keep the artwork/order area free of playback messages. In settings, show immediate starting feedback and browser-reported playback status; these events do not prove the user heard sound. The preview uses secondary button styling and a persistent active treatment while speech is pending/playing. Deduplicate identical voice labels to avoid confusing device voice lists.

Use stable small-viewport height (`svh`) for builder fit budgets and card growth so mobile browser chrome cannot resize the activity during scrolling. The final shared workspace sizes the Parfait stage proportionally inside the same stable frame as Pizza and Sandwich. Keep the iPad Silent Mode note in pronunciation settings.

Recorded vocabulary uses the existing inline pronunciation buttons without changing sentence text or layout. Voice settings explain that device voice choices affect speech fallback and voice previews; recorded vocabulary and supported recorded sentences retain their approved voice. Keep that explanation translated.

The English target question is also a native inline pronunciation button, using the same dotted underline, focus treatment, and minimum target height as vocabulary. Keep heading typography and play the approved question recording on tap.

Homepage applet cards—including featured applets—use a compact square preview column capped at 260px, with the remaining width assigned to the text column. Use 20px card padding, a 24px column gap, and 16px preview corners. At 620px and below, stack the card with a centered preview capped at 220px and a 20px gap. Images use proportional containment; never stretch artwork or enlarge the preview to match text height. Text may grow independently.

Sandwich shows all 16 LEARN fillings in four columns by four rows, with no paging arrows or page indicator. This is app-specific, not a new universal paging standard.

Sandwich prototype uses three icon-only editable filling slots with adjacent swap arrows and a source selector that appears for the active LEARN filling. Keep source labels readable, use native 44px selects, and preserve the selection when moving between slots. Its side-view food geometry is app-specific; shared typography, panel padding, paging, mode toggle, toolbar, and modal standards still apply.

### Builder choices-column alignment

The direct `#builder > [data-jump-section="choices"]` column is top-aligned using shared/builder-layout.css in LEARN and PLAY. Do not vertically center it to match the artwork or changing order text. Stacked layouts use horizontal auto margins only, not vertical auto margins. Approved panel-workspace consumers visually hide the redundant menu title while retaining its accessible heading; legacy consumers keep their existing heading. The PLAY toolbar reserves space inside the play frame according to the responsive policy. CreativeBuilder palette consumers load shared/builder-card-sizing.css and declare row counts; final food/reference adapters own density. My Town and My Selfie retain their separate layouts. Sandwich uses four LEARN rows and four PLAY rows, with editable bread beside the piece picker. Final workspace padding and toolbar spacing follow the responsive policy above.

Sandwich’s PLAY palette keeps all 16 fillings in four columns and four rows, with bread beside the piece picker. Grid column counts remain app-owned; use the food-panel sizing policy below rather than independent growth formulas.


## Non-live Builder reference candidate

`_dev/builder/index.html` demonstrates the current shared workspace plus a candidate composition of slot selectors, four-across paged quantity buttons, a dropdown, Reset/Save, and a four-column PLAY palette. It is a review surface, not automatic approval of new universal dimensions. Its README tracks unresolved sizing, overflow, artwork-bounds and component-adoption decisions. Promote approved changes here and into shared code with the workflow’s explicit consumer rollout; keep unapproved experiments scoped to the lab.

The Lab’s LEARN choice grids follow Sandwich’s 20% artwork enlargement at the tablet/desktop breakpoint (740×600 CSS px), retaining the 36px layout box and existing card heights. Apply artwork sizing/transforms to the direct root SVG (`.ingredient-art > svg`), not every descendant SVG: nested ingredient fragments must retain their configured dimensions. Check both slot-choice and quantity-choice cards, including labels, quantity dots and edge clipping. Slot previews and PLAY sizing are independent. This is implemented in the Lab and Sandwich; further rollout requires explicit migration.

Keep the textbook/unit label (`.edition`) visible in tablet/desktop builder headers, including the compact workspace. Use the actual textbook/unit in lesson applets and “TEXTBOOK NAME · Unit 0” in the Lab. Header wrapping is measured by the shared viewport script; do not hide lesson context to force a single header row. The single phone-layout breakpoint is **max-width:739px**: hide `.edition` at 739px and below; show it at 740px and above, regardless of height or orientation. This matches the shared activity-first/tablet workspace boundary. A landscape phone at 740px+ follows the wider policy; do not add height or device-detection exceptions that also hide labels on short tablet windows. `shared/builder-layout.css` is the only owner of Builder `.edition` styling/visibility. App styles and workspace adapters must not override it. Blog has a separate policy and is unchanged.

## Shared play surface and PLAY bounds

Shared Builder play frames use the borderless tan `--ah-play-surface` (#eee6d2) on `.builder-play-area`, with the shared panel corner radius. The visible surface is the full shared frame, not the food silhouette. Keep its dimensions independent of sentences and mode. Artwork stays proportional inside it; food-specific Save scenery remains unchanged.

PLAY uses that frame for movement, converting its rectangle to the app’s existing scene coordinates. Use rotated visible selection bounds plus editing clearance against the real frame; minimum hit targets remain 44px. Ordinary pieces stay reachable, and oversized pieces may overlap/crop at the edge while remaining recoverable. Do not constrain them to the food silhouette or toolbar-safe base rectangle. Recheck positions when the frame resizes.

Measure the root SVG’s visible geometry for PLAY selection and hit areas, with a small margin and a 44px minimum touch target. Transform the hit area with the artwork. Do not use the full square SVG canvas for a flat ingredient or change illustration/export coordinates to trim it. Re-measure when rendered art changes, including syrup on scoops; duplicate pieces need their own hit elements.


### Unified PLAY palette sizing

Shared `builder-card-sizing.css` defaults remain available to existing consumers: 72px minimum PLAY cards, 4px padding and 64px artwork boxes (normally 76px rendered height including borders). Pizza, Parfait and Sandwich opt into the food-panel policy below. Class Supplies and Builder Lab use the reference-panel adapter below. Avatar/My Selfie and My Town retain their separate policies. Keep proportional root-SVG sizing and app-owned column counts.

Builder button panels use the shared surface fill, thin divider border, and rounded corners without a drop shadow or raised lower edge. Apply this flat panel treatment to the Lab and all Builder applets; food artwork and photo previews may retain their own shadows.

Mode switches start from identical preferred food geometry; toolbar clearance may require a minimal shift or last-resort scale as specified below. Pizza uses the full available square as its preference in both LEARN and PLAY. Remove legacy mode-specific board dimensions and workspace grid-row overrides rather than allowing them to defeat the final shared frame rules.

Mode-stable artwork also requires identical internal drawing coordinates, not just equal CSS boxes. Check SVG viewBoxes, root transforms, background-image sizing and permanent scene elements across LEARN/PLAY. Sandwich live bread use the same unscaled coordinates in both modes; only its Save renderer may apply the compact photo transform. Keep upper artwork within the viewBox rather than shrinking the whole LEARN scene.

The homepage closing note and terms link belong in a dedicated footer after the main activity directory, never between textbook sections. Align its width and horizontal padding with the directory; keep it in normal document flow. Separate adjacent textbook sections with 40px of space.

Builder headings show the activity title and target question without extra eyebrow captions such as “Made by you” or “You’re the chef!”. Apply this to the Lab as well; retain textbook/unit context in the header.

Builder section headings use shared/builder-layout.css: 18px bold text with 1.3 line height in both LEARN and PLAY, at every viewport size. Apply the same typography to h2, legend, and labelled .ah-section-heading controls (including the Lab dropdown). Do not add app- or mode-specific heading font sizes; numbered badges retain their shared sizing.

The EASY/HARD switch uses shared/icons/command.svg at 24 × 24px inside the centered knob. Do not use the ⌘ text glyph: platform font metrics can shift its visible alignment. Keep the image decorative and the native switch accessibly labelled.

App state autosaves locally without a toggle or repeated save messages. Reset remains the way to start over; keep its existing active-mode behavior. Do not reopen dialogs or resume audio automatically when restoring a saved activity.

Home-screen shortcuts use the shared site airplane by default, while browser-tab favicons and applet header marks keep their own artwork. Keep each applet’s `rel="icon"` pointed at its app-specific asset; never replace it when updating `apple-touch-icon` or manifest icons. Every app entry includes shared/icons/apple-touch-icon.png (180px) and its own manifest referencing shared 192px/512px PNGs. Keep shared/icons/site-mark.svg as the editable master; regenerate the PNGs after palette/geometry changes. Manifests retain app-specific names and launch URLs and use browser display mode; this icon convention does not imply offline support or change navigation.

App-link sharing uses a QR icon button immediately after Language in the header, with a translated accessible label. Use shared/page-qr.js and shared/page-qr.css for the native dialog, black-and-white airplane QR, PNG download and Copy link. Show the public entry URL and keep the QR square with a four-module quiet zone. Keep image/creation actions separate from QR sharing; reviewed Builders label the picture action Save. POST follows the same Language-then-QR header order, alongside a homepage back link. Its language dialog explains that its card editor remains English; card text is never translated. The local Lab uses an explicitly labelled homepage demonstration.

QR dialog actions use the short labels “Download” and “Copy”, with a decorative download arrow or overlapping-sheets icon on the left, using the same shared button spacing as Reset/Save.

## Shared Profile

`shared/profile.js` owns Profile markup, translations and behavior; `shared/profile.css` owns its layout and avatar trigger styling. The homepage, NH1-5, NH2-4, NH6-5 and Journal all use these same files. Do not put modal layout in home.css or Blog/Journal styles. Theme palettes and persistence remain in tokens.css/theme.js; shared controls own buttons and theme-radio visuals. See [integration and rollout](WORKFLOW.md#shared-profile-integration) for dependencies and consumer verification.

Use the same 44px avatar trigger wherever Profile is enabled. In regular app navigation it occupies the final slot after Save & Sync; Builder fullscreen placement is independent. Successful name saves immediately update the current Blog author or Journal presentation without reloading or modifying draft content.

The Profile trigger is a rounded-square saved-avatar button. The avatar fills the button’s interior with no padding and follows its shared rounded corners. The larger Profile dialog avatar also uses a rounded-square crop with the shared control radius. Both previews show the artwork at 110% scale, anchored at the top center so the top stays visible and the extra height crops at the bottom. Use the shared grey profile silhouette when no valid local avatar is available. It opens a landscape ID-card Profile dialog, up to 680px wide. The identity row top-aligns three columns: selfie on the left (144px normally) with Edit Selfie directly beneath it, Name in the middle, and Badges at the right. The Name label starts level with the top of the avatar. Show the saved name as wrapping text with a shared 44px pencil button (`shared/icons/pen.svg`); an empty name reads “Add your name.” The pencil reveals a labelled text input with Save name and Cancel. Enter saves; Cancel or Escape discards the draft and returns focus to the pencil; Escape when not editing closes Profile. Closing Profile also discards an unsaved draft. Write only on explicit Save, preserving the existing version-1 `letseigo.profile` format and other fields. A failed local save keeps the editor/draft open and shows a translated status; never report a failed write as saved. Theme controls occupy their own full-width row beneath the divider. At widths of 600px and below, badges move beneath the avatar/name pair, above the theme controls. Keep avatar left/name right on narrow screens with smaller artwork and wrapping controls, permitting vertical scrolling instead of locking an aspect ratio. Retain the shared dialog frame, all five theme palettes, keyboard focus and English/Japanese labels. Run `node tests/check-profile-browser.cjs` with Playwright available (and optional `CHROME_PATH`) for save/cancel, storage, cross-tab, keyboard and responsive regressions.

## My Blog writing and snapshots

The shared BlogSnapshot renderer captures resolved theme tokens at export start, before image loading. Both arranged and simple exports use that captured palette, including when the theme cannot be saved to storage. Regenerate a snapshot after changing themes; existing downloaded images remain unchanged.

ES My Blog uses Post/Photos/Design, with guided TYPE textareas or WRITE pads rather than the former segmented fields. Show Help controls visual samples only; hints and guides do not enter saved/exported answers. Keep the profile beside writing and use layout-only reset. The ES lesson README and MY-BLOG-ENGINE.md own the current focus, handwriting and help behavior; Builder changes must not alter it.


## Object color controls (Class Supplies reference)

For builders with individually recolorable objects, use native, keyboard-accessible scene selection and show the selected object's artwork in a dashed preview beside labelled color swatches. Fixed scene objects may also be selectable without becoming draggable. Use the shared numbered section heading and `ah-choice` swatch buttons, with accessible color names and `aria-pressed`; selection follows the shared border/tint treatment without checkmarks. Keep targets at least 44px. In narrow panels, wrap the preview above the swatches and allow heading controls to wrap rather than clipping or shrinking targets. Class Supplies uses two rows of five colors; palette size and color availability by difficulty remain app-specific.

Review artwork outlines at their actual default scene size, especially after resizing individual SVGs. Use one per-item size definition for matching LEARN and newly added PLAY artwork; palette thumbnails may use the shared independent card dimensions. Keep outline and detail weights visually consistent across objects, while manual PLAY scaling naturally scales the artwork.

Class Supplies is the current reference for these patterns, not a shared color-control component or a requirement to add recoloring to other builders.


### Builder Save photo download action

Center a content-width Download button below the photo with a 12px top gap. Apply `builder-photo-preview` to the photo so shared styling removes competing bottom margins. Use `ah-button ah-button-secondary builder-photo-download` from shared/controls.css and the decorative shared/icons/download.svg icon, matching the QR modal. Put the translated “Download” label in a child span so translation preserves the icon. Keep the link hidden until the image is ready, retaining the app's filename and download behavior. Pizza, Parfait, Sandwich and Class Supplies use this pattern.

Pizza, Parfait, Sandwich and Class Supplies export a proportional square artwork region inside the captioned image. Approved panel-workspace exports union the original framing with the real editing frame, retaining edge and toolbar-covered pieces without exporting controls. Extra background can vary with viewport. Pizza adds symmetric expansion around its intended center for rotated/extreme pieces; other app coordinate mappings remain local. See app READMEs and HOME-PREVIEWS.md; matching artwork does not imply an identical crop at every viewport.

Junior-high My Blog lessons use a full-width title field and multiline body instead of inline sentence blanks. Put a compact Sample button beside the activity heading. Its native shared-style dialog contains a readable webpage-style sample with title, author and paragraphs; retain internal scrolling, selectable English text, Escape dismissal and focus return. NH1-5 opts into Write/Photos/Design tabs at every size: keep photos out of Write, preserve internal text-field scrolling, and put Share below the panels. NH1-5 omits whole-post Reset; its Design panel has Reset layout with the shared reset icon, preserving all text/photos. Put selection instructions in a shared help dialog opened by the labelled info button beside Arrange your post. Design uses three columns with selectable blocks, a Builder-style rail of 44px movement and size buttons, 1–3 column widths and Short/Medium/Tall photo heights. Text grows automatically. Design hides profile/name and title to concentrate on arranging blocks; retain them in Write and Share. Fit the compact preview to the available width and height while retaining usable selection targets; very tall layouts can scroll internally. Use an element picker in the editing panel, and disable toolbar actions at their limits. Always include all source elements; editing text and deleting photos belong to Write and Photos. On phones, place the horizontal editing rail and scrollable controls beneath the scrollable design preview.

JHS My Blog Share keeps variable-height webpage artwork. Use a focusable scrolling preview region inside the shared dialog; keep the heading/status and centered shared Download action outside that region. Do not force square framing. My Blog keeps textbook/unit labels visible at all breakpoints.

JHS My Blog navigation uses a tab strip, not pill action buttons: rounded upper corners, a baseline, muted inactive tabs and a surface-filled active tab with a theme-selected top indicator. Retain native tab semantics, arrow-key navigation and inset visible focus.

ES My Blog offers TYPE/WRITE via a shared-style pill opposite the author/avatar. WRITE pads use theme-selected baseline and black guide rules, one or two writing lines per sentence according to available width. Keep help as a faint overlay, omit automatic periods, and expose Pen/Eraser and per-sentence Undo as labelled 44px controls. Open one sentence at a time in a full-viewport dialog in TYPE and WRITE. Keep the shared 44px × in the top-right and the WRITE tools in the header, above the scrolling sentence area. Restrict touch drawing behavior to the active pad so the surrounding Post panel can still scroll.

Profile badges occupy the top-right column beside Name on wide screens; at widths of 600px and below, they span a row beneath the avatar/name pair and above the theme controls. Show only the highest earned rank per badge family, in an evenly spaced responsive grid, with 30px app icons matching the My Blog header and an invisible 44px touch target. No visible button border, fill, or label; retain native button semantics and a visible keyboard focus outline. Green preserves the original My Blog SVG; bronze, silver, gold and aqua diamond reuse its geometry with rank palettes in `shared/badges/`. The accessible button name includes the rank as a non-color cue. A native button expands one shared full-width help panel below the complete avatar/name/badge area (including Edit Selfie) and above the theme controls, showing a 30px copy of the selected badge at the left of its rank-specific title, a compact progress counter at the upper right, and a short earning explanation below; it supports keyboard activation and `aria-expanded`. An empty collection explains how to earn the first badge. Labels and details support English/Japanese.


## Grid-map Builder workspaces (My Town reference)

Grid-map activities retain the common Builder chrome rather than copying food-specific markup. Use `#builder`, a `.kitchen` activity column with `data-jump-section="activity"`, and a top-aligned choices column with `data-jump-section="choices"`; make both section targets focusable with `tabindex="-1"`. Mark the app-owned scene with `data-builder-scene`. The shared workspace script wraps that scene and `.order` in the standard play area and bounded output container. Keep the question above the map; omit a redundant choices title when space is constrained.

Load shared tokens, layout, controls, responsive and workspace styles in their established order. A final app adapter may handle map fitting and the internal choices layout, but must not fork button colors, heading typography, dialog styling or output fitting. Use the compact 26px choices title, shared 18px section heading and 14px help/choice labels; section numbers are appropriate for distinct steps, not required for a single map-editing category.

For the My Town-specific adapter (not a general Builder breakpoint), its 740px width threshold selects the two-column workspace independently of height; short windows compact padding and retain intentional section scrolling. Keep choices, actions and directions together in the shared scrolling right column. Allow exceptional enlarged text to scroll rather than hiding controls. Labelled place cards use four columns, a 6px gap, 68px minimum height and 36px artwork in the compact My Town adapter. Reset and Save occupy equal widths with an 8px gap. BUILD/ROUTE may replace LEARN/PLAY for an activity whose second mode practices routes rather than free composition; keep the shared mode-switch treatment.

Preserve map proportions as railway rows or other features change its height. Use one coordinate model for artwork, hit targets, route tracing and Share. My Town retains a 360px minimum map width and permits scrolling inside the play area on narrow screens instead of compressing the map further. Below the shared threshold, stack the activity above choices, retain the 404px play frame and enable the shared section-jump control. My Town relocates the sentence below the buttons panel using its map-specific adapter and shared `builder-panel-workspace.css`. The whole choices/sentence column scrolls together, without inner list or sentence scrolling. Disable legacy text shrinking; let output wrap naturally. The map adapter does not opt into CreativeBuilder's free-piece editing. Phones and extremely short windows use the shared page-scroll fallback.

Include the shared header QR control using the intended public app path. Before publication, state that the QR destination is not yet available; enabling the control is not deployment. Use the shared picture-preview lifecycle and centered download action; use Save for the picture-preview action. Map art and logical lots remain app-specific, and BUILD edits, drag/swap behavior, route rules and save migration belong in the app README/model rather than global style rules.

Verify empty and populated maps, BUILD/ROUTE, station-dependent resizing, drag/swap, output overflow, QR/Share, and desktop/tablet/phone layouts. Preserve keyboard access, visible route nodes and touch editing; physical-device checks remain necessary before classroom release.

### Builder recovery, selection and picture saving

Use the existing Reset button for temporary Restore, with translated visible/accessibility labels and no extra controls or confirmation. Use **Save** for the reviewed Builder English picture-preview/export action (food Builders, Class Supplies, My Town, My Selfie and Lab’s sample). Blog retains its existing Share wording; QR sharing keeps its own Share wording. Preserve the existing preview and centered Download action.

Selected LEARN fruit/filling slots use a 3px inset ink outline and subtle selected tint inside their existing footprint. Keep unselected slots visible and keyboard focus as a separate outside focus outline. Do not change selection behavior, dimensions, or add animation.

Builder polaroid exports include “Let's EiGo! ・ [App name]” at the bottom left, using Blog's muted #627067 color with 28px Arial on the 1000px export canvas (about 11px when displayed at 390px wide) for readability in scaled Builder previews. The shared photo renderer owns this credit (50px left inset, 24px bottom baseline inset on the 1000px canvas). Long sentences grow the lower margin to keep the credit clear without shrinking artwork or sentence text. Supply a stable appName matching the visible app-page brand title (title case is appropriate for the credit), not a generic Builder or browser-tab label; never include student information. Square portrait exports and custom canvases keep their own formats. The former upper-margin preview flag is retired.

### PLAY artwork fitting

Builders with a persistent base use full-frame LEARN dimensions as their preferred artwork coordinates. Pizza, Parfait, Sandwich, Class Supplies and Builder Lab consume this shared fitting policy. Reserve the nested toolbar strip independently. For approved full-placement workspaces, fit the visible persistent base and fixed hit targets independently of movable PLAY pieces: preserve size/position first, translate the minimum distance second, scale proportionally only when the base cannot fit. Transparent SVG/frame margins do not force shrinking. Keep six pixels for outlines/shadows and retain 44px editing targets. Background artwork supplies normalized bounds in its app markup; Sandwich’s bounds include the bottom bread and its stroke.

Fit on mode entry, viewport changes and restoration. Full-placement workspaces keep base framing stable during dragging, resizing, deletion and reset; oversized items do not shrink the base. Legacy union-fitting consumers may refit an oversized edit. Base fitting itself must not rewrite piece coordinates, sizes or layer order. Outer-edge constraints can clamp an item when its available frame becomes smaller, and picker recovery intentionally changes position. Bases and ingredients use one fitted coordinate container; exports map the normalized composition into their full-frame photo bounds. Grid builders and other non-opted-in scenes retain their own geometry pending an explicit review.


### Food choice panels: available-height spacing

Pizza, Parfait and Sandwich opt in with `main.food-builder` and load `shared/builder-food-panels.css` after workspace and card styles. That file owns final panel padding and section rhythm. Remove app panel-padding variables; keep other shared consumers on their existing defaults.

Regular food panels use 10px padding and 8px section separation; compact panels use 8px and 6px. Neighboring controls/grids retain 6px gaps. Parent flex/grid gaps own section separation; fieldset legends own only the gap before their content. Avoid adding heading, fieldset and grid margins together. Functional text and Japanese labels retain their size and may wrap.

On bounded two-column layouts, use the choices column’s measured container height, to select density. The older single-column workspace hides its redundant title; split panels retain the visible Create title. Sentence length must not change choice density. Compact budgets are 600px for Pizza, 640px for Sandwich and 700px for Parfait, based on rendered regular-panel requirements. Thus the taller Parfait panel stays compact longer while Pizza regains larger previews sooner. These are content budgets, not device names. Phones retain a naturally growing panel and intentional activity-region scrolling.

LEARN cards have a 68px minimum, 36px artwork and 6px vertical padding (4px compact). Actual cards grow for wrapped labels and Pizza quantity dots. PLAY cards use 76px minimum/64px artwork normally and 68px minimum/56px artwork compact, with 4px padding; these budgets include the shared borders. Sauce artwork retains its proportions. Sandwich slot selectors use a 48px minimum and natural height. All action, info, mode, clear and swap controls remain at least 44×44px, with the existing focus styling. Keep all choices available and designated section scrolling when content cannot comfortably fit.

Pizza’s former decorative slogan/footer is removed in every mode and viewport. Do not reintroduce it through a responsive exception. The old 600px-height breakpoint must not enlarge food section badges in a shorter tablet workspace; food tablet badges keep their established 26px size. Artwork fitting, toolbar reservations, sentence output, Save and Restore are independent of this panel policy.

### Class Supplies and Builder Lab panels

These two opt into `reference-builder` and `shared/builder-reference-panels.css`, loaded after workspace/card styles. Use 10px padding/8px section gaps normally, 8px/6px below a 650px available choices-column height. LEARN cards grow from 68px; PLAY uses 76px/64px card/art budgets or compact 68px/56px. At phone widths up to 420px, icon-only previews use 60px cards/48px art to retain four comfortable columns. All action targets remain at least 44px. Class Supplies keeps its two rows of five 44px color swatches with 6px gaps; its preview moves above them when necessary. Lab paging arrows move below the full-width choices on narrow phones; the four-choice page size is unchanged.

These panel adapters do not change scene coordinates. Class Supplies and Lab now explicitly opt into the shared preferred-artwork fitting policy: preserve full-frame position/size, shift minimally, then scale only if necessary. Class Supplies preserves preset LEARN positions and existing export framing. Lab Save is a sample dialog, not a production exporter; its English vocabulary/long-label examples are deliberate fixtures.

Scene integration: put `data-builder-fit` on the scene wrapper discovered by the workspace. Mark the persistent base with `data-builder-fit-base`: an SVG or a wrapper with a direct SVG child uses visible SVG bounds; a plain rectangular base uses its full rectangle. Do not accidentally measure a descendant ingredient as the base. Use `data-builder-fixed-hit` for fixed interactive surfaces (the pencil-case selector). Keep movable SVG pieces in the same coordinate container, but in full-placement workspaces exclude them from base fitting and bound their rotated 44px-minimum targets against the outer play frame. Keep six pixels of editing clearance. Never resize the base independently, rewrite stored item coordinates during viewport fitting, or count transparent viewBox margins as artwork.

Class Supplies measures the case’s transformed SVG silhouette and fixed selector; its square 100×100 viewBox contains unused space and is not the case outline. Lab deliberately treats its full board rectangle as the base, demonstrating a base that can genuinely need a shift or reduction sooner than a sparse silhouette. Its sample Save does not represent a production export. Both return exactly to full-frame LEARN geometry on mode exit. Physical touch/pinch verification remains necessary.


### Approved choices-and-sentence workspace

Pizza, Parfait, Sandwich, Class Supplies and Builder Lab load `builder-panel-workspace.css/js` after the shared workspace. Initialize `BuilderPanelWorkspace(builder)` (or use the script’s `data-builder` global name). The adapter preserves the existing output controls and listeners. On migrated apps, the [split-panel layer](#builder-create--listen-panels) runs after this adapter and owns final headings and scroll regions. Unmigrated layouts retain a single right-column scroller and naturally growing output. Keep numbered section headings and do not auto-scroll on routine choice edits.

At widths of at least 740px, give the left frame the height remaining after its question. Do not retain the former sentence-height allowance in food geometry. Below 740px, stack activity then controls/output with intentional activity-region scrolling. Extremely short windows (380px high or less) also use page flow with a usable creation height. Keep 44px controls; content growth is preferable to clipped text. My Selfie and My Town retain their separately reviewed layouts.

Fit the base within the toolbar-safe inner rectangle using the full frame as preferred dimensions: preserve size/position, translate minimally, then scale proportionally only if necessary. Ingredients share that transform. Full-placement consumers set `data-builder-placement="full"`; the toolbar strip is a base-fitting exclusion, **not** an item movement boundary. `placementBounds` returns the outer frame. Keep rotated visible hit bounds reachable at real edges; oversized pieces may crop but their center remains recoverable. Toolbar events remain separate from captured drag gestures.

Selecting a partly or fully covered item through the existing piece picker moves it minimally into the safe region and saves that new position. It is not a temporary visual offset or undo history. A very large piece may not fit wholly beside the toolbar, but remains selected and accessible to move or shrink. Do not add another recovery control.

The shared `exportFrame(mapping, baseline)` hook unions the complete editable frame with the app's original photo framing and pads to a square. Each exporter owns its mapping: Pizza preserves its baked 94% inset; Parfait maps to its 376×249.6 ingredient plane at (12,0) in 400×320 glass coordinates; Sandwich retains its 90% photo transform and compact LEARN stack. No tools/selection outlines enter exported art. Tall/narrow frames add background and make the creation smaller within the square; preserving all edge pieces takes priority over filling the photo. Existing non-opted-in exporters retain their fixed framing.

Class Supplies alone retains its reviewed width-limited preferred-frame adapter to preserve case vertical placement. This exception must not become a leftover sentence budget in new Builders. Lab uses a full rectangular base and a clearly labelled non-exporting Save sample.

Sandwich difficulty controls sentence detail, not quantity language: EASY explains filling initials; HARD adds explicitly selected origins. Store one country per filling type, separately for each build mode. Bread has no origin. Missing choices stay unresolved rather than being inferred.

#### Growing sentence regions and layout ownership

The approved right-column workspace uses content-height output, not the legacy 21–16px fixed-height fitting loop. Its adapter calls `output.stopFitting()` to disconnect that loop's observers and clears the fitted font override. My Selfie has no sentence/output card; its portrait fills the space below the prompt. My Selfie keeps a proportional square portrait (96% of the smaller available dimension), its 404px phone play frame, and its app-specific preview cards; do not reserve food toolbar or sentence space. At widths below 740px, or widths at least 740px with heights at most 380px, use page flow with the shared Jump to choices / Back to activity control; the short-wide play frame remains 340px high. At 381px high and above, wide windows retain two columns and may scroll the activity if its 240px minimum artwork row cannot fit. Its bounded choices column uses the shared native scrollbar colors, stable gutter and lower inset shadow; `BuilderScrollCue` in `builder-panel-workspace.js` can be used independently of `BuilderPanelWorkspace`. Show the cue only for a scrollable column with more than 2px remaining below, clear it at the bottom and in page-flow layouts, and update after tab/content/size changes. Picture-card heights follow their scaled previews with a 44px minimum touch target rather than fixed tall minimums. Compact nose/mouth grids wrap before 44px targets overflow; the five desktop tabs remain one row and scroll horizontally by touch/trackpad or keyboard focus if enlarged text needs more space. The tab strip has no visible scrollbars and never scrolls vertically; only the outer choices panel shows its native scrollbar. My Town retains its map geometry and disables text fitting, but now uses [Create / Listen](#builder-create--listen-panels) for its right column. Its speaker stays in the Listen header, not in the scrolling sentence.

Geometry observers belong to the shared workspace coordinator, not panel adapters or artwork renderers. This ownership does not change the preferred-size/minimal-shift/last-resort-scale policy, full-frame piece placement, or app-specific base geometry. See WORKFLOW.md for repaint and recovery contracts.

#### Mode artwork visibility

Shared editor layers retain their sizing boxes across LEARN/PLAY changes. The editor sets inactive layers to `opacity:0`, `inert` and `aria-hidden`; `.builder-inactive-layer` disables pointer events. Opacity leaves sizing and inherited visibility stable through rapid transitions. Avoid app overrides that force inactive descendants visible or focusable. This is an internal sizing/accessibility contract, not a visual layout change; keep existing clipping, glass translucency and toolbar geometry.

### PLAY piece selection accessibility
Movable pieces retain native button semantics and expose `aria-pressed="true"` only for the selected piece, `false` otherwise. Keep the existing item name and visual selection treatment; focus is separate from selection. Use the shared creative editor selection path so pointer, keyboard, picker and restored selections agree. Do not use `aria-selected` on ordinary buttons.

### Builder toggle language
LEARN/PLAY and EASY/HARD use the shared toggle typography and dimensions from `shared/controls.css` in both interface languages; do not shrink labels with app-specific Japanese overrides. Visible EASY/HARD labels remain English learning words. The switch accessible name (for example, “Hard mode”), checked state and localized help explain the control in the selected interface language. Language changes must not change mode or difficulty.

## Homepage feedback announcement

The feedback invitation is a small, in-flow aside beside the introduction at widths of 1000px and above (224px column with a 32px gap). Below that, it stacks after the introduction and stays at most 360px wide. Use a surface fill, subtle divider border and a narrow selected-color top edge; retain the shared feedback button and visible new-tab notice. Keep the bug-report link independent. This homepage-only layout belongs in home.css.

Builder starting badges use the original app favicon directly. Ranked variants preserve its geometry in bronze, silver, gold and aqua diamond palettes; generated artwork lives in shared/badges and is derived by scripts/generate-builder-badges.cjs. Keep all badge families in the same icon-only grid and show only one details bubble at a time. Ranked builder descriptions say “Play [app] [5/10/15/20] times.” Titles use Bronze/Silver/Gold/Diamond plus Pizza, Sandwich, Parfait, Pen or Map. My Blog Bronze uses “Growing Journalist” and “Write at least 5 entries in My Blog.” Higher Blog ranks retain their previous wording pending approved copy. The help heading shows current progress toward the next rank (for example 2/5); the highest rank displays 20/20. Keep cooldowns and counting mechanics out of student-facing descriptions. `shared/achievements.js` owns rank copy in both languages.

## Homepage navigation

The homepage navigation uses a compact 56px minimum height with 6px vertical padding, 44px shared controls, the original 38px airplane and 26px wordmark (24px below 620px; 21px below 380px). The viewport has two rows: navigation and the independently scrolling `.home-scroll` region. The header is outside that region, so the content scrollbar begins below its divider and never crosses navigation. The region contains main content and both footers, has a stable gutter, a translated accessible name and keyboard focus; native hash/skip links scroll within it. The tagline/report row spans the complete intro grid, placing the report link at the far right above the feedback column. Intro top padding is 12px with a 12px gap before the title/feedback row; avoid restoring the old 48px top allowance. On narrow screens the tagline wraps within its column while the report link remains right-aligned. Let navigation wrap for very narrow screens or enlarged text; the content row automatically fills the remaining height without JavaScript header measurements. The fixed skip link appears above navigation on keyboard focus. Keep theme, QR and Profile dialogs in the native top layer. Header layout belongs in home.css; Profile trigger dimensions remain shared.

## Shared scrollbar style

`shared/controls.css` owns native scrollbar colors for all consumers, using `--ah-border` against a transparent track and normal native width, matching the Builder right choices panel. Browsers without standard scrollbar-color support get a rounded 12px WebKit scrollbar with a selected-border hover color. Forced-colors mode uses system colors; operating-system overlay/auto-hide settings remain in control. Do not hide or force persistent scrollbars globally. App styles own overflow, stable gutters and scroll cues; the Builder panel retains its gutter and lower inset cue. Avatar's intentionally hidden horizontal tab scrollbar remains its documented exception. Future scrollable regions inherit this shared appearance without another palette or stylesheet. Verify the homepage region, dialogs and representative Builder/Blog panels when changing it, including physical Safari/iPad scroll behavior.

## App headers and overflow

My Blog and Journal already use viewport shells with independent content panels. Builders, School Tour and POST load `shared/app-shell.css` last and opt in with `body[data-app-shell]`. The header is a separate viewport grid row, followed by the keyboard-focusable, translated `.app-scroll[data-site-scroll]` region. No scrollbar extends through the header. New and restyled Builder-style shells keep the copyright outside this region; existing in-flow consumers retain their documented layout until migrated. Keep dialog overlays in the native top layer and retain each family's inner panel scrolling.

Most tablet layouts fit the workspace; scrolling remains intentional for phone/very-short layouts, long or enlarged text, and POST's editor. Do not remove necessary overflow or compress artwork/44px controls to avoid a scrollbar. The app shell uses the existing stable viewport height policy and moves the phone/short-window Jump control's bottom clearance into the content region. Builder jump direction listens for captured scroll events so both page and nested scrolling work. Legacy `apps/mytown/` is only a redirect; it has no activity header to migrate.

Use the global scrollbar appearance in controls.css; app-shell.css owns only viewport/overflow geometry. New page-flow applets can opt into this shell; do not wrap Blog/Journal again. Shared copyright uses the body for anchored shells and the `data-site-scroll` region for legacy in-flow shells when present. Run `tests/check-app-scroll-browser.cjs` for all app families, forced overflow, keyboard scrolling, header separation, theme colors, Builder jumps and footer placement, plus the existing geometry/workspace checks. Physical Safari/iPad scrolling, pinch/drag and on-screen keyboard checks remain necessary.

## Home Screen app top edge

Headers remain separate from content scrolling, and also declare `position:sticky; top:0` with an explicit opaque background. Shared controls.css owns this baseline; homepage styling uses the same sticky/opaque policy. Theme headers use canvas color; POST preserves its independent #fff8ed header. Do not add backdrop filters or translucent fills to navigation. This gives WebKit a viewport-constrained edge element to consider for solid color extension instead of a system scroll-edge blur; it does not recreate document scrolling or put scrollbars beside the header.

WebKit's [color-extension explanation](https://bugs.webkit.org/show_bug.cgi?id=301756) supports the fixed/sticky distinction. A [Home Screen app report](https://github.com/yetone/magpie/issues/3515) describes this CSS change removing a blur over its header; that result does not establish identical behavior on every OS/device. Chrome checks verify opaque sticky header geometry, no CSS backdrop filter and continued separate scrolling. Actual installed iPad/iPhone status-bar rendering must be checked on-device after publication. Retain current viewport and manifest settings; do not add black-translucent status-bar metadata or change installation modes as an unverified workaround.

## App title navigation

Each activity header title is a native link to its own `index.html`, retaining the existing plain-text typography without a hover underline, with a minimum 44px touch height and visible keyboard focus. POST retains its existing branded self-link. The separate back arrow still returns to the textbook/home destination. Title navigation reloads the activity document without requiring browser chrome in Home Screen mode; normal browser caching still applies, so it is not a forced cache purge. Existing saved creations and preferences keep their normal restore behavior; unsaved transient activity state may restart. Keep new applets, including Paper Craft, in the shared header/scroll browser audit.

## Homepage app shortcuts

The home-only My shortcuts panel sits between the Teacher Tools invitation and activity finder. home.js derives its catalog from published activity cards, retaining distinct Blog lessons and existing app icons. Icon-only links use 60px shared buttons with 40px artwork, accessible app names and native hover titles; the chooser retains visible names. The heading is screen-reader-only; the pencil occupies its own top-aligned right column while the left-aligned icons wrap independently and opens a native dialog with labeled checkboxes and Save/Cancel. Start with the first four directory entries when no preference exists; an explicitly empty choice stays empty. Store only app identifiers under `letseigo.home.shortcuts`, independently of Profile and creations. Storage failure keeps the current visit's choice and reports that persistence failed. home.css owns responsive wrapping and uses shared theme tokens and controls; home-ja.js owns the Japanese interface copy. This adds no app offline capability.

## Picture Dictionary artwork and cards

The Save the Animals dictionary establishes the style for future Let’s EiGo! picture dictionaries. Use the finished local WebP tiles as ImageGen references. Pick a reference close to the new subject and one from another category to keep the linework and palette consistent. These four tiles show the intended range.

| Subject | Reference |
| --- | --- |
| Habitat | [Forest](../myblog/NH6-6/art/dictionary-forest.webp) |
| Land animal | [Bear](../myblog/NH6-6/art/dictionary-bear.webp) |
| Sea animal | [Sea turtle](../myblog/NH6-6/art/dictionary-sea-turtle.webp) |
| Problem or action | [Plant trees](../myblog/NH6-6/art/dictionary-plant-trees.webp) |

- Draw clean, consistent dark-teal outlines with flat colors from a limited, cheerful palette. Use slightly chibi proportions and recognizable silhouettes. Show one clear concept per card with one or two setting details.
- Compose in a full-bleed square, leaving room around ears, tails, tools, and other identifying details. Keep labels and definitions in HTML. For general vocabulary, illustrate a familiar example of the term. Use the detailed species artwork for encyclopedia profiles.
- When generating a batch, specify a grid of equal square cells, with no gutters, lettering, or frames, and give the exact row-major order. Inspect each tile at card size for clarity, stray seams, and missing details. Export individual lightweight local WebP tiles at about 400 × 400 pixels using the existing `dictionary-<term>.webp` convention.
- Keep the card reading order image, English term, then definition. Definitions and category headings follow the interface language. Use square image frames with `object-fit: contain` and keep the theme tint and corner radius on the card UI. The current modal uses four columns above 890px, three through 890px, and two through 640px, with text wrapping and a scrollable body.

**Reusable ImageGen prompt**

> Create a square, full-bleed picture dictionary illustration for elementary English learners. Subject and setting: [describe one recognizable subject and one or two setting details]. Match the attached Let’s EiGo! dictionary references. Use clean dark-teal monoline outlines, flat colors, a limited palette, and friendly, slightly chibi proportions. Keep the silhouette readable at thumbnail size and leave breathing room around the subject. Use an uncluttered background and omit lettering, borders, gradients, and textures.

Closed dialogs explicitly use `dialog:not([open]){display:none!important}` in shared controls, rather than depending solely on the browser's native dialog stylesheet. This prevents modal content appearing inline on older engines; it does not polyfill native dialog interaction or make unsupported browsers fully compatible. If one device shows inline dialogs and inert close buttons, record its OS/browser version and whether it used an embedded browser. Failed resource loads can also break layout; preserve saved creations when troubleshooting and do not clear site data as a first step.

Activity startup recovery uses a non-dialog screen so missing native dialog support cannot hide the recovery controls. `shared/app-startup.js` owns the English/Japanese message, Retry, Load fresh files and local teacher details; see WORKFLOW.md for readiness integration and storage-preserving recovery requirements.

### Builder Basic Mode

Reduced Builder pages use `shared/builder-basic.css`, shared tokens and native 44px-minimum buttons. Generated inventory/output sentences are hidden in Basic Builders (including live announcements); keep actionable status/error messages and My Town direction practice visible. Shape Builder Basic adapts to one through five shape/letter columns from actual panel width, reserving at least 84px per card plus margins and allowing wider cards for enlarged text. Its existing render/resize path measures width; CSS retains a four-column fallback (three below 360px) without container queries or ResizeObserver. Keep activity sections in ordinary vertical flow **inside the content scroller**, with explicit SVG dimensions and visible selected states; use the Basic Mode navigation and scrolling standard below. Avoid dialogs, container queries and gesture-only controls. Explain reduced features and the app’s actual draft relationship, and offer full-mode retry plus textbook/Home navigation. Builder Basic drafts remain separate; NH6-6 intentionally preserves its normal Blog draft. Lesson vocabulary remains English; basic recovery/save instructions follow the language preference. Regular app pages must not display Basic Mode links in footers or activity controls. Basic Mode is an automatic fallback with manual URL access through `index.html?basic=1` or direct `basic.html`.

Creative PLAY art keeps its `cqw` sizing on supporting browsers. The shared editor also supplies `--food-px` from the untransformed layer width during painting; use that explicit square size when container units are unavailable. Do not change saved transforms or use transformed screen width for a nonzero layout box. Existing workspace repainting refreshes the fallback after fitting/resizing. This mitigates one source of invisible artwork; it is not certification of every older engine.

The homepage Edit shortcuts dialog keeps its heading, instructions, status and footer actions outside the scrolling checkbox list. home.css bounds the form to the dynamic viewport; only #shortcut-options scrolls, using the shared scrollbar appearance. Preserve native checkbox keyboard focus and visible Save/Cancel when the list grows.

## Basic Mode navigation, sections and scrolling

This is the shared shell for Basic Modes. The navigation and compatibility reference is `myblog/NH6-6/basic.html`, `basic.css` and the shared section-navigation code in `shared/basic-navigation.js`. Its lesson-specific animal, writing and dictionary UI is not a reusable app specification. The seven production Builder Basic pages and local Builder Lab now share `shared/basic-shell.css` and `shared/basic-navigation.js` with NH6-6. Builder activity styling remains in `shared/builder-basic.css`; Blog activity styling remains local. For most Builder activities with a preview and choices, use [Shape Builder’s Basic workspace](#builder-basic-workspace-shape-builder-reference) as the layout reference.

### Navigation block

- Keep a compact, opaque top navigation block separate from the activity scroller. Stack the app header, optional global section-link row, then the Basic Mode notice. In a Builder split workspace, put choice-section links in the options pane instead of spanning the global navigation block. Navigation must remain visible as activity content scrolls; its scrollbar must not run alongside the header.
- Match the normal suite’s visual language with shared tokens, controls and existing app/shared icons: 44px back target and 24px back arrow, 30px app icon, bold plain-text app title, and textbook/unit information on the right. NH6-6 uses 6px vertical/12px horizontal header padding and an 8px brand gap, yielding a roughly 56px header before wrapping. Use a subtle shared divider, no frosted/transparent fill or hover underline on the title. Title links must have an explicit useful destination; NH6-6 currently links to its introduction, not a reload.
- Back links use explicit textbook/Home destinations, not browser history. Retain visible keyboard focus and accessible names. Allow long titles/unit labels to wrap or stack at narrow widths and enlarged text rather than reducing touch targets or clipping controls.
- Keep the Basic Mode notice short, readable and in flow beneath section navigation. Explain reduced mode without claiming an unconfirmed browser diagnosis. Include a direct full-mode retry link that removes a manual Basic test flag. Do not add Profile, theme dialogs or other full-app dependencies just to mimic the full header.

### “Tabs” are section links in Basic Mode

Use a labeled native `<nav>` with ordinary anchors to stable section IDs. NH6-6 uses Encyclopedia, Read, Write and Dictionary. Adapt labels and section count to the reduced activity; do not invent empty sections or duplicate the full app’s tab count. Give each link at least 44px height and equal flexible space where practical; wrap long labels or the row before causing horizontal overflow. Use shared selected/hover/focus colors with readable text.

These are in-page section links, not an ARIA tab widget: keep sections in document flow, preserve native Tab/Enter navigation and URL fragments, and do not add `role="tab"`, `aria-selected`, arrow-key-only navigation or hidden panels. Direct section links and browser Back/Forward must work. If an anchor targets content inside collapsed `<details>`, expand that details element for both click and initial/hash navigation before exposing the target. Any optional current-section indicator must represent the real current section (use `aria-current`, not a fabricated selected-tab state). A true panel-switching tab system would be an intentional separate standard change requiring complete keyboard and fallback behavior.

### Scroll ownership and compatibility

Use a bounded viewport shell with a non-shrinking navigation block and a remaining-height activity region (`flex:1; min-height:0; overflow:auto` in the NH6-6 reference). Keep a `100vh` fallback before dynamic viewport sizing. Basic mode must not require `:has()`, container queries, ResizeObserver, native dialogs or the full app workspace engine to keep navigation usable. Do not copy the full app shell solely for layout.

In the stacked layout, let the activity region scroll vertically and inherit the shared native scrollbar appearance. In the Builder split layout below, its right options body takes over scrolling. Keep each section and its controls in natural flow; avoid fixed activity heights, clipped content and nested vertical scrolling panels. Inputs/textareas may retain native editing behavior. Hash navigation, keyboard focus and programmatic `scrollIntoView` must reveal their targets inside the activity scroller without hiding them behind navigation. Do not auto-scroll on every save or selection change; move focus only for a meaningful user action. At viewport heights of 300px or less, the shared shell deliberately uses document flow so a wrapped navigation block cannot consume the entire content region. Navigation then scrolls with the page. Above that height, navigation and content scrolling remain separate; long/enlarged content must stay reachable.

My Blog lessons with a substantial reference library may divide the content region into two sibling scroll panes at roomy sizes. Keep the narrow and short layout in one vertical flow, and keep native section links pointing to the same targets. See [ES Basic Mode](MY-BLOG-ENGINE.md#es-basic-mode) for the NH6-6 layout.

Check portrait/landscape iPad, a narrow phone, short windows and enlarged text; long translated labels; enough content to force overflow; visible navigation throughout scrolling; direct/hash links, expanded details, Back/Forward and keyboard reachability; shared scrollbar colors/focus in all themes. Physical Safari/iPad touch scrolling, software keyboard and VoiceOver remain separate device checks. This standard does not change draft keys, migration, autosave, export capabilities or the documented limits of Basic Mode.

### Builder Basic workspace: Shape Builder reference

Use [Shape Builder Basic](../apps/paper-craft/basic.html) as the default layout reference for Builders with an artwork preview and a substantial set of choices. Pizza, Parfait, Sandwich and Class Supplies are natural candidates when their Basic layouts are next updated. Preserve an app-specific layout where splitting would make a map, portrait, menu or another activity harder to use. Document the reason in the app README. This is a formatting standard, not an all-app migration or a change to the shared My Blog Basic shell.

- **Roomy screens:** Keep proportional artwork on the left and one scrolling options body on the right. Shape Builder starts the split at 46.25em wide and 31.25em high, allocating roughly 40/60 of the remaining width to artwork and choices after any tool rail. Use those as starting points, not fixed ratios if artwork or enlarged controls need more room. Keep a tool rail between the panes only when the reduced activity already needs object-editing actions; omit it otherwise.
- **Options pane:** Put its compact section links directly above its scrolling body, outside that body, not across the artwork. These are native in-page anchors to real, in-flow sections, not hidden tabs. Use shared selector and choice styles, visible headings and selected/focus states, and at least 44px targets. Fit as many usable cards as space allows; Shape Builder's one-to-five columns are an example, not a universal count.
- **Narrow, short or enlarged layouts:** Return to one vertical flow, preview first, optional wrapping edit actions below it, then choices with their section links attached. Keep one activity scroller and preserve the shared <=300px page-flow escape. Preserve proportions, scrolling, focus reachability and hash navigation rather than forcing a split.
- **Keep Basic reduced:** Match formatting, not Shape Builder's PLAY-only dragging, color/background controls, nine edit actions, draft schema or inline PNG export. Retain each app's existing actions and compatibility limits, including Reset/Restore or Save only where already supported. Do not depend on native dialogs, container units/queries, ResizeObserver or the full Builder workspace. Use collapsed native help for general instructions, and keep action areas buttons-only.

The reference implementation is app-local (`apps/paper-craft/basic-workspace.css/js`). Share genuinely common layout code when migrating consumers; do not import the Shape Builder editor or copy its CSS into each app. The shared Basic shell and native navigation still own their respective contracts. Existing apps keep their current layout until intentionally migrated.

### Builder Create / Listen panels

Create / Listen is the approved standard for regular Builders with both choices and a spoken-output area. Reuse the applicable header, scroll and action conventions in activities with different modes or no spoken output; do not add a dummy Listen panel or difficulty controls solely to match the template. Shared `builder-split-panels.css/js` owns the layout and control relocation, loaded after the existing panel adapter and before `app-shell.css`. Pizza, Parfait, Class Supplies, Shape Builder, My Town and Sandwich Builder use the shared layout. My Restaurant in SERVE and School Tour in its two-pane views use the shared height and disclosure behavior with their own panel markup. Basic Mode retains its separate compatibility layout.

Panel titles have zero margins and are vertically centered with their controls; the shared panel rule must override higher-specificity option-heading margins inside the pantry. Create keeps its 24px title, the activity mode switch and help when present in a non-scrolling header, option sections and their headings in an independently scrolling body, and Reset/Save in a non-scrolling footer. Listen keeps its 24px title and adjacent speaker on the left, with EASY/HARD and difficulty help aligned right when present; only its sentence body scrolls. This supersedes migrated apps' older first-option mode and option-heading difficulty placement. Keep existing live controls and handlers rather than duplicating them. Set the spoken text in the shared Listen body to 1.2rem (19.2px at the default root size) with a 1.4 line height, including directions, clues and models. Vocabulary buttons inherit the surrounding text size.

At widths of 740px and above and heights above 380px, an open Listen pane starts with roughly one quarter of the available height and at least 140px. It grows to fit longer text while reserving Create’s header, footer and about 96px for its options. If the text still needs more room, Create can fold to its header so Listen fills the remaining space and its text can scroll. Keep Create open while keyboard focus is in its options or footer. Keep the Create header toggle visible in every layout, including when Listen is closed or absent. Users can fold Create independently or reopen it while Listen keeps the height its text needs within the space available. An explicitly folded Create stays folded until reopened. Manually reopening Create keeps it open until Listen closes or the layout stacks. Its header, options and footer get their usual space, and Listen continues to use the content-based height rules. Shorter content, closing Listen, or moving to the stacked layout reopens an automatically folded Create pane. Roomy layouts keep both outer panels and the artwork in place while their bodies scroll independently. Phones and very short windows keep the panes stacked and Create available.

Listen starts collapsed on each load, except in School Tour, where it starts expanded. A chevron at the end of its header toggles the sentence body, exposing the expanded state and controlled region to assistive technology. Keep the speaker, difficulty controls and chevron reachable when collapsed. In split layouts, an expanded Create takes the freed height and the Listen row reserves at least 66px, growing if the header wraps. In stacked layouts, collapse shortens the page. The sentence continues to update while hidden.

Shape Builder is trialing the existing PLAY piece picker between Create and LEARN/PLAY using `data-header-picker="true"` on the shared panel script. Keep the accessible label, engine-owned LEARN visibility and live selection/reveal handler; constrain its width and allow wrapping. Other Builders retain their existing picker positions until this placement is approved for rollout.

My Town uses the Create/Listen panels with BUILD/ROUTE and mode help in Create. Its numbered activity heading and destination/Undo/status remain in the scrolling body. Listen has the speaker, EASY/HARD and inventory/directions. My Town EASY omits bridge/track crossing phrases; HARD includes them. Difficulty changes route language only. Route-wording rules and the Basic Mode exception live in the [My Town README](../apps/my-town/README.md#create--listen-panels).

### Builder-style map activities

School Tour uses the shared navigation and controls with its own map layout. Center the target sentence over the map in a 44px-minimum row with an 8px gap above the map. Use Builder prompt typography (21px on tablet/desktop, 25px in the phone stack, 1.3 line height). Align the Explore header with the top of the prompt row and place the LEARN/PLAY switch there. In PLAY, use the same room tiles to fill dashed A/B route slots and show doorway and hallway nodes plus written directions. Enter School Detective in LEARN from Quiz in Explore’s bottom-left action slot, and use Learn in the same slot to return to room exploration. Below Explore, use the same 24px Listen header, icon speaker controls and shared collapse behavior as the Builders. Open Listen uses the shared content-based height rules and can fold Explore to its header. When Listen collapses, Explore grows. School Tour starts with Listen expanded so the room model is visible immediately. Entering Quiz opens Listen again so the clue is readable. Keep room artwork, quiz feedback and favorite/partner controls in Explore, with quiz progression in its separate action row. Spoken models and the clue transcript belong in Listen.

Use the same 1330px workspace cap and 16px desktop column gap as Builders. Give the map the full height between the prompt and copyright. As space permits, grow the four room rows and size the thumbnails while maintaining their aspect ratio. Keep the two-floor map’s room positions consistent across sizes. Separate the floor plans with a visible horizontal gap, show stairs with direction and destination floor labels, and keep doorways visible along the hallway-facing walls. Scroll the map when room labels or illustrations cannot fit at their usable sizes. On phones stack the map and panels in the activity scroller, placing the clue controls before the map in Quiz.

School Tour uses the [anchored app footer](#builder-style-activity-baseline). Its quiz progression row belongs to Explore, outside the Explore body; it is not the copyright region.

### Builder action footers and status messages

Action footers are for actions only (for example Reset/Restore and Save). Do not place visible status text inside or beneath the action row in its fixed footer: confirmations, warnings and translated messages must not change footer height, move buttons or alter their spacing. Routine success feedback such as “Dish removed.” should use the shared `sr-only` utility with a polite live status when an announcement is useful. Keep actionable errors and confirmation prompts visible near their related controls inside the scrolling content, never in the action footer. Preserve necessary recovery/storage errors; do not hide them merely to stabilize the layout. Verify long translated messages and empty/nonempty status states keep footer geometry unchanged. This applies to regular and Basic Builder action areas.

### Builder help and info placement

In regular Builders, put general usage instructions and optional explanations in a shared-style `ah-dialog`, opened by a 44px info-icon button (`shared/icons/info.svg`) beside the relevant mode or section heading. Use `aria-haspopup="dialog"`, an accessible translated name, a labelled dialog heading, a Close button, Escape dismissal and focus return. Keep Create uncluttered: do not duplicate that help as persistent paragraphs or decorative tips in its scrolling body. Pizza, Class Supplies, Shape Builder, My Town and Sandwich supply the existing header-help pattern; My Restaurant uses COOK/SERVE help.

This rule applies to explanatory prose, not necessary field labels, short section titles, set membership legends, lesson output, selection/state feedback, actionable errors or destructive-change confirmations. Those remain visible near their controls. Action footers remain buttons-only. Basic Mode must not depend on native dialogs: use an initially collapsed native `details` help section with a labelled 44px summary and info icon instead, inside the content scroller.

<a id="homepage-save--sync"></a>

## Shared Save & Sync

The header's circle/check status button opens a distinct Save & Sync dialog, never Profile. Reuse the canonical Teacher Tools file-sync geometry in `shared/icons/file-sync.svg` and shared 44px controls; `shared/work-files.css` adapts state colors to Let’s EiGo! tokens. Muted circle/check means no manual reference; filled check means unchanged since export/import (or a verified linked-file match); dashed ring means pending/busy; exclamation means permission/conflict/error. State-specific hover titles, accessible names and the dialog's visible summary distinguish manual from linked saving. A manual check must never imply a confirmed file download/save. Provide English/Japanese UI, keyboard focus, native dialog Escape/focus return and wrapping action rows. Keep disabled optional Autosave controls visibly explained on unsupported browsers. WORKFLOW.md owns format, storage, safety and verification.

Save & Sync uses a two-pane settings layout: Export & Import and File Sync are the left-hand native-button ARIA tabs with a clear selected treatment; only the active details panel is shown. The dialog heading, current status and selector remain outside the independently scrolling detail pane. At 600px and below the selector becomes a horizontal row above the pane. Keep roving tab focus, arrow keys, Home/End, associated tab/panel labels, English/Japanese text and visible focus. Import review and operation messages remain in the details area for either section; switching sections must not perform file operations. Opening chooses File Sync when a file is linked, otherwise Export & Import. File operations remain owned by work-files.js; the same layout is used in the app-header rollout.

Save & Sync section selectors place Teacher Tools’ floppy-disk backup icon (shared/icons/backup.svg) to the right of Export & Import, and the shared circle/check File Sync artwork to the right of File Sync. Keep icons decorative, labels accessible, and translate label spans without replacing icon elements.

File Sync shows a read-only, wrapping filename/status field above its actions, including an explicit localized “No file linked” state. Arrange Create/Link and Review/Save in equal-width two-column rows; Disconnect spans the full row below. Keep native disabled states, 48px minimum action heights and wrapping labels without horizontal overflow.

Export & Import includes a wrapping last-file status field matching the File Sync filename field. Distinguish Last Exported File from Last Imported File, with localized empty/legacy placeholders; record only completed import actions and requested export names.

Save & Sync is now shared across regular app headers, Journal and local Builder Lab, using one standalone modal and the same status artwork. Preserve existing language/unit/Profile controls and keep artwork and app photo/export actions separate. Basic navigation uses a lightweight status-icon link to the homepage modal. The two-pane modal, selected states, translations and five-minute linked-file semantics remain shared; no per-app copies. Shared work-file CSS must load before the final app-shell stylesheet. Nested/local-file asset paths are resolved from the shared script URL.

Use the [standard app navigation order](#standard-app-navigation) for the Save & Sync trigger. The homepage order is independent.

Save & Sync owns a scoped, explicit hidden-state rule for its internal file input and inactive panels. App upload-field styling must not expose that input: Load Data is the sole visible picker control. Import review shows the selected filename separately from the last completed export/import reference; resetting the native input allows selecting the same file again but must never be presented as “No file chosen” feedback. Check visibility before and after selection in every app consumer.

### Native dropdowns in Safari

Use a labeled native `<select class="ah-select">` inside a `<span class="ah-select-wrap">` for styled single-choice dropdowns. This applies to the homepage finder, Builder piece and lesson pickers, and shared voice settings. Safari can retain its compact native closed appearance even when CSS sets padding, borders or minimum height. Shared controls explicitly set both `-webkit-appearance: none` and `appearance: none`, reserve space for a theme-colored chevron, and size the field with border-box geometry and at least a 44px target that grows with text. Keep the native option picker and keyboard behavior. Use the wrapper for width, margins and flex/grid placement. App-level padding must preserve the chevron clearance. For an aligned row like the homepage finder, give companion fields matching sizing.

Check the closed field and open picker in Safari, including iPadOS when available. Include compact Builder panels, long labels, enlarged text, focus, disabled states and selections that update the activity. A Chromium pass alone does not establish Safari behavior.
