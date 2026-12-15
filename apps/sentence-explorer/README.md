# Sentence Explorer

Open `apps/sentence-explorer/index.html` from a local working copy or serve the repository root and open `/apps/sentence-explorer/`. Keep the relative `shared/` directory with it. This is a standalone, unlisted ActivityHub prototype.

The native textarea uses the same local Urbanist font and four-line writing guides as the ES My Blog TYPE field, including the dashed midline and theme-colored baseline. Its CSS is scoped to Sentence Explorer. The navigation and workspace use the shared UI type, controls, theme, language labels, app shell, and copyright footer. The panels use compact heading rows and stack on phones. The unlisted tool links back to the activities homepage. Examples and analyzed text remain English in both interface languages.

The header and copyright footer stay visible while the workspace scrolls. In the two-column layout, the sentence and diagram share their own scrolling column, and the Recent sentences and Examples lists scroll as needed. On narrow screens, the stacked workspace scrolls between the header and footer.

## Coverage

The navbar uses the shared app-link QR and Profile dialogs. Profile reads the same local name, avatar, badges, and theme as the homepage. The QR encodes the public app address and will open Sentence Explorer once that address is deployed.

- The analyzer handles familiar intransitive and transitive patterns, linking descriptions and identifications, indirect objects and recipient phrases, and adjective result complements. It keeps clear noun-dependent `of` phrases inside their noun phrase, as in “a big fan of his work.” It recognizes classroom vocabulary and some irregular plurals and verb forms.
- The English word bank is curated directly in `analyzer.js` and runs offline. Noun, adjective, adverb, and verb entries can overlap so the parser can use context. Regular classroom verbs are stored by object pattern and inflected locally, while irregular verbs and common comparative and superlative adjective families have explicit forms. Simple comparisons such as “noisier than the hallway” are supported. Unknown adjectives can still leave a clause partial.
- Yes/no and common wh-questions retain separate spans for an inverted helper and the subject. In questions like “What are you looking at?”, the initial question phrase is linked to the final preposition, and both stay in their original positions. Verb groups can include modals, perfect and progressive helpers, common negatives, and passive forms. Commands explain the understood “you.” Suggestions with “let’s” include the speaker. Existential “there” has its own label.
- The parser recognizes selected phrasal verbs, including separated particles, and distinguishes time clauses from time phrases with or without a preposition. It handles common shared-subject and separate-subject coordination, explicit relatives in subjects, content clauses after familiar verbs, and simple infinitives.
- Recognized adjectives and adverbs identify what they modify where clear. Location expressions such as “in the library” and “here” are labeled by their grammar, as a prepositional phrase and an adverb respectively.
- Structure displays inner roles inside their parent phrases. Selecting an inner highlight or label shows its explanation below the parent’s. Show inside can reveal additional gerund labels. Words shows word classes above recognized words. Both combines sentence roles with word classes. Unrecognized words stay plain.
- The last selected diagram view is saved in browser storage for later visits. Structure is the default when a saved view is unavailable.
- The diagram header's filter button offers Core sentence, Detailed structure, and All details, plus a checklist for sentence roles, nested roles, and word details. All details is the default. Choices persist in browser storage and apply to the displayed labels and PNG without changing the analysis or sentence text.
- Word annotations distinguish articles, other determiners such as “this” and “some,” possessive determiners such as “my,” and standalone possessive pronouns such as “mine.” The analyzer uses the noun phrase to distinguish uses of “his” and “her.”
- The soup example illustrates a location phrase inside the subject and a linking verb followed by a description. The analyzer recognizes a small set of such linking verbs and subject modifiers.
- Simple infinitive clauses can follow verbs such as `want`, `hope`, and `plan`. In “I want to be a teacher,” the diagram groups “to be a teacher” and labels “a teacher” as the subject complement inside that clause.
- The analyzer uses capitalization and sentence context to recognize single- and multiword proper names. A name typed into the field follows the same local handling as the rest of the sentence.
- Common endings spelled “’s” are labeled by context as a contraction of “is” or “has,” or as a possessive ending. The diagram keeps the original spelling, and flags ambiguous readings such as “She’s finished.”
- Common “’re” and “’m” contractions are also recognized. Progressive “going to” can introduce a destination or a planned action, depending on what follows. Nominal wh-clauses such as “who you think he is” can fill the subject-complement position, and their internal subjects and predicates get their own labels.
- An ambiguous phrase such as “with a telescope” can be grouped while leaving its attachment open. A recognizable noun phrase can be labeled even when it is a sentence fragment. Unfamiliar vocabulary, unlisted phrasal verbs, other subject–helper contractions, fronted subordinate clauses, deeply nested clauses, and complex punctuation can yield partial or no analysis. The app leaves uncertain spans plain, reports gaps, and preserves the entered text. It accepts at most 35 tokens or 1,200 characters for analysis.
- Recent sentences keeps the last five distinct sentences submitted with Diagram. Built-in examples are excluded. The list survives reloads in the same tab using session storage. Reset clears the stored list. Restore recovers it until the next sentence is added or the page is reloaded.
- The shared header Save & Sync dialog includes saved diagram view and filter preferences in Let’s EiGo! work files. Recent sentences and text in the editor are session-only. The diagram’s Save button opens the PNG preview.
- Save previews a downloadable PNG of the displayed diagram with the labels and colors of the selected view. The export wraps at a consistent width and crops to the text, labels, and highlights with a small margin.
- Analysis, history, and PNG generation run locally. If session storage is unavailable, the history works in page memory. Shared theme and language preferences follow their normal local-storage behavior. An already-loaded page can keep diagramming without a server.

## Future ideas

A Reed–Kellogg diagram view could be revisited when modifier attachments can be shown reliably.

## Verification

Run `node tests/check-sentence-explorer.cjs` for exact structure trees and word spans, vocabulary variants, repeated words, multiline spans, and unsupported or ambiguous inputs. Browser checks for this update covered all three views at 820, 390, and 320 CSS pixels, Japanese diagram labels, nested labels in the Both PNG preview, and the existing examples, history, Reset/Restore, and Easter egg flows.

On a physical iPad, check local-file opening where available, Safari and older classroom versions, the on-screen keyboard and paste, touch targets and scrolling in both orientations, and VoiceOver.
