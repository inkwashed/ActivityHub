# School Tour

Let’s Try! 2 · Unit 8 · “This is my favorite place.”

Open `apps/school-tour/index.html` from the intact ActivityHub checkout, or serve the checkout root and open `/apps/school-tour/`. This classroom preview is unlisted in the activity directory while artwork and pronunciation are under review. The header’s back arrow returns to Let’s Try! 2.

## Play

Tap “This is my favorite place.” above the map to hear the unit’s target sentence in either mode.

- **LEARN** starts at the library. Tap any of the 16 places for its scene, two-line model, and on-demand audio. The first line is the speaking model. The second line is exposure. Expand Listen and tap the dotted-underlined room name or key phrase to hear it by itself. The header speaker plays both sentences. Mark one favorite to see the partner exchange. Selecting a new favorite replaces the previous star.
- **PLAY** draws a route between two places. Select slot **A** (start) or **B** (destination), then tap a room tile. Selected places fill their slots with an illustrated room card marked A or B. The empty slot is selected automatically after the first choice. Tapping the room in the other slot swaps the two slots, even when one is empty. Doorway and hallway nodes show where to walk and turn, and the route uses the stairs when the rooms are on different floors. Numbered directions with icons appear in Listen for partner practice and start in the hallway outside room A, already facing along the route. Clear route resets both slots.
- **Quiz** is available from the bottom-left of Explore. It draws eight distinct rooms from the full catalog. Each clue repeats the room’s short LEARN description and has a matching recording. A wrong choice displays a large rounded red cross over the room tile and invites another try. A correct choice displays a large rounded green check over the tile and shows “That’s right!”, the room picture, and Next. Listen continues to offer the clue recording. The round waits at each reveal until the student is ready. A “Nice job!” sticker appears at the end of the round. Use **← Learn** in the same spot to return to room exploration. Switching views preserves the current quiz and favorite for the visit.
- The map shows two stacked floors with eight places each. On each floor, room doors face a cross hallway and the center hallway leads to stairs marked ↓ 1F or ↑ 2F. Room positions stay fixed on phones so directions apply at every screen size. A room selection in LEARN brings the detail into view. Back to map returns focus to the selected room.

## Builder-style layout

Follow the [Builder-style activity baseline](../../docs/STYLE-GUIDE.md#builder-style-activity-baseline) and [map activity rules](../../docs/STYLE-GUIDE.md#builder-style-map-activities). School Tour is standalone: it shares nav, controls, Listen disclosure and viewport shell conventions, not Builder engine state or artwork adapters.

- The Let’s Try! 2 Unit 8 header includes Language, QR, textbook context, Save & Sync, and the shared Profile modal in that order.
- Keep the unit prompt above the map. Keep spoken room models, exposure lines and clue transcripts in Listen, and the separate partner dialogue with the favorite in Explore. Reuse the shared sentence styles where applicable; preserve the lesson’s two-line model hierarchy and original English.
- Keep the map and Explore/Listen bodies independently scrollable as needed in wide layouts. The map owns thumbnail, door, and hallway geometry. Listen starts expanded in School Tour and can be collapsed using its header button. Quiz puts the clue controls before the map on phones and opens Listen on entry. Keep quiz progression in Explore’s separate action row.
- Keep the shared copyright in its own viewport row with `data-anchored-copyright`. The nav and copyright are outside activity scrolling; they are not part of the map or panel height. Verify against the [visual verification gate](../../docs/WORKFLOW.md#builder-style-visual-verification-gate) when changing layout.

## Content and assets

`rooms.js` owns the room order, map rows, labels, models, clues, media references, and the content hash for local media. Map tiles and detail cards share the scene files. The map thumbnails keep the full scene in view at every screen size. All 16 room scenes are ImageGen illustrations exported as 480 × 220 WebP files. The approved library and teachers’ office set the visual direction for the remaining scenes.

The labels use lowercase room vocabulary. School Tour uses the shorter **nurse’s office** and **principal’s office** in both modes. The label **teachers’ office** follows the [MEXT Unit 8 lesson plan](https://www.mext.go.jp/content/20220525-mxt_kyoiku01-000022931_17.pdf). The reception-window pass, principal’s visitor meeting, and shoe cubbies are examples specific to this illustrated school.

The 65 bundled draft clips use Kokoro US English Heart at 0.7×, with the repo’s lead-in workflow, 24 kHz mono and 64 kbps MP3. Each model reads its two lines as a complete clip. Each clue uses only its written clue text. The audition sheet, untrimmed masters, exact prompts, and generation provenance are under `work/audio/school-tour-preview-20261120/` in this checkout. The corrected teachers’ office model and its audition sheet are in `work/audio/school-tour-teachers-office-20261120/`. The shortened office models are in `work/audio/school-tour-short-office-models/`. The matching QUIZ clue recordings are in `work/audio/school-tour-matching-clues/`. The individual room names and key phrases are in `work/audio/school-tour-vocabulary/`. The target sentence recording is in `work/audio/school-tour-target/`. These drafts are for the local preview and require pronunciation review before release. Review pacing, sentence boundaries, final consonants and the room and clue vocabulary. Follow the approved shared audio workflow when preparing the release.

When updating media, refresh `mediaVersion` in `rooms.js` with the first 12 hex digits of SHA-256 over the concatenated room-scene WebP and MP3 bytes, sorted by relative file path, then run `node scripts/version-builder-assets.cjs apps/school-tour`. The catalog and entry-point checks detect stale hashes.

## Verification

```sh
SCHOOL_TOUR_BASE_URL=http://127.0.0.1:8765 node tests/check-school-tour-browser.cjs
node scripts/version-builder-assets.cjs --check apps/school-tour
```

The browser test expects a static server at the base URL and Playwright on the Node module path. Set `CHROME_PATH` to use installed Chrome. The test checks both eight-question rounds and all 16 clue, thumbnail, and reveal mappings, retry, playback events and replay, favorite replacement, mode retention, language, keyboard focus, and responsive geometry between 320 and 1440 CSS pixels. Local asset paths and media hashes are checked independently of the browser. Chromium testing used a loopback server with outside requests blocked. Direct opening of a local file in the automated browser was blocked by its URL policy. Physical iPad Safari touch, VoiceOver and audible playback are pending.

School Tour starts with Listen open and opens it when entering PLAY. Long directions, clues or models can grow the pane and fold Explore to its header in the bounded layout. The [shared pane standard](../../docs/STYLE-GUIDE.md#builder-create--listen-panels) covers disclosure and scrolling.
