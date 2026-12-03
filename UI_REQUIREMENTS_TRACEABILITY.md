# UI requirements traceability

## Source inventory

| Source | Phase or revision | Review |
|---|---|---|
| [goal.txt](goal.txt) | Four-screen assignment and GitHub Pages destination | Reviewed |
| [DESIGN_BRIEF.md](DESIGN_BRIEF.md) | Implementation brief, sections 1–13 | Reviewed |
| [MIS 321 Phase 1 (1).pdf](<System Analysis and Design Phases (IMPORTANT)/MIS 321 Phase 1 (1).pdf>) | Phase 1, preliminary investigation, 22 PDF pages | Reviewed, including the survey charts on PDF pp. 14–15 |
| [Phase 2.png](<System Analysis and Design Phases (IMPORTANT)/Phase 2.png>) | Phase 2, context diagram | Reviewed visually |
| [phase3.pdf](<System Analysis and Design Phases (IMPORTANT)/phase3.pdf>) | Phase 3, Level 0 and Level 1 DFDs | Both pages reviewed as diagrams and text |
| [MIS321_Phase4_Data_Dictionary.docx](<System Analysis and Design Phases (IMPORTANT)/MIS321_Phase4_Data_Dictionary.docx>) | Phase 4, selected data dictionary and process 2.2 decision tables | Reviewed, including all tables and element forms |
| [Week UI Design HCI lecture](<Rules of UI/Week UI Design  HCI (Kendall  Kendall Ch. 11  14).pptx>) | Kendall & Kendall Ch. 11 and Ch. 14, 22 slides | Reviewed slides, speaker notes, classroom example and slide 6 graphic |

Phase 1 seeks to help beginners and teenagers make games without programming, while giving developers a fast way to test an idea. Guests can attempt one free generation. Verified Creators can refine, store and publish games. Players may be Guests or Creators. Administrators and external AI, identity, hosting, email, payment and advertising services sit outside these four screens.

The four screens are Home, Registration, Game Gallery and Published Game Details. Phase 3 Level 0 connects registration to process 1.0 and gallery search to process 4.0 and D4. Process 3.0 distributes starter templates to Creators from D3. Phase 3 Level 1 and Phase 4 describe a guest prompt and a Creator prompt/interview as inputs to 2.1. Process 2.2 checks generation policy, identity, guest usage and, for Creators, credit authorization. Phase 4 specifies Creator, Interview Answers, process 2.2 and Plans, Credits and Payments (D5). It defines Plan, Credit_Account, Credit_Transaction and Payment_Record, including derived Credit_Balance and controlled Transaction_Type and Payment_Status. D1 and D4 element definitions are absent from this selected dictionary.

## Field mapping

| Documented input or output | UI label or use | Rule and source |
|---|---|---|
| Free Game Idea / Game Idea – Prompt | Game idea | Trimmed free text, 10–2,000 characters, Phase 1 p. 17 FR-10 and Phase 3 p. 2 |
| Registration Data: email and password | Email address, Password | Required, email syntax, password length 8 as a prototype rule, Phase 1 p. 16 FR-01 and Phase 3 p. 1 |
| Profile display name | Display name | Optional during demo registration, FR-06 describes a profile attribute, p. 16 |
| Registration Data: age range | Age range | Required, Under 18 / 18 or older as provisional groupings, FR-08 and Phase 2 Guest flow |
| Confirm password and demo acknowledgment | Confirmation and checkbox | Prototype-only checks, brief §6 |
| Published game title, description, tags, cover image | Game card and details, text search | FR-50, Phase 1 p. 19 |
| Game type, popularity, date | Gallery filters and sorting | FR-14 and FR-52, pp. 17 and 19. Popularity levels and dates belong to labeled sample data |
| Visibility | Gallery eligibility | Only public entries, FR-49 and FR-52, p. 19 |
| Original creator and game identity | Byline and URL identifier | FR-54 attribution, p. 19. IDs and sample names are prototype fixtures |
| Interview style, controls and difficulty | Preview metadata where relevant | Phase 4 Interview Answers form and Phase 1 FR-09/FR-12, p. 17. Used as sample game metadata, never as a D4 dictionary assertion |

## Requirements matrix

| Requirement ID | Source path and page/section | Documented requirement / lecture rule | Screen(s) / component(s) | Implementation and verification | Status |
|---|---|---|---|---|---|
| UI-01 | goal.txt and brief §§4–10 | Deliver four connected responsive interfaces | Shared navigation, all screens | Traverse routes and check responsive widths | Verified |
| FR-05 / 09–12 | Phase 1 pp. 16–17 and Phase 3 p. 2 | Guest starts without an account, plain-text entry, prompt assistance and confirmed design before generation | Home | Example prompt, bounds and local draft feedback. Generation and interview service deferred | Verified for draft; generation and interview out of scope |
| FR-01 / 02 / 06–08 / 79 | Phase 1 pp. 16, 20, Phase 2 Guest, Phase 3 p. 1 and Phase 4 Creator form | Email/password, age range, minor defaults and email verification | Registration | Demo validation, minor notice, context and submission feedback. Real account/verification/consent enforcement deferred | Verified for demo; live accounts out of scope |
| FR-03 / 04 | Phase 1 p. 16 and Phase 3 p. 1 | Account login, recovery and Google identity | Registration | Requires account and identity integrations | Out of scope |
| FR-14 / 49 / 50 / 52 | Phase 1 pp. 17–19 and Phase 3 p. 1 process 4.0, D4 | Public gallery, game type, popularity, date and publication metadata | Gallery and details | Test public eligibility, eight game types, query, filter groups, reset, sorting and result count | Verified for sample gallery |
| FR-53–55 | Phase 1 p. 19 and Phase 2 Player | Play counts, likes, ratings, remix with attribution and reporting | Details | Show attribution and a local pending remix. Gameplay, counts, ratings and reporting require backend | Verified for attribution and remix handoff; other actions out of scope |
| FR-15 / 22 / 26 / 45 | Phase 1 pp. 17–18 and Phase 3 pp. 1–2, D3 | Starter templates, asset selection and art-style presets | Homepage and gallery | Use licensed art for scenes. Creator template picker and asset engine belong to later screens | Out of scope |
| FR-13 / 16–21 / 23–44 / 46–48 / 51 / 56–74 / 76–78 | Phase 1 pp. 17–20, Phase 3 pp. 1–2 and Phase 4 process 2.2/D5 forms | Generation, library management, editing, preview execution, project storage, publishing, export, billing, moderation and support | Home narrative / later screens | Production workflows require services. No simulated queue, credentials, payments, playable build or public stats | Out of scope |
| NFR-01–10 / FR-75 | Phase 1 pp. 20–21; brief §§2, 10 | Performance, security, privacy, transparency, accessibility, compatibility and localization | All screens | Static local assets, truthful fixture labeling, responsive browser checks, keyboard navigation and local draft only. English assignment UI. Production targets, Turkish localization and legal conformity require later evaluation | Verified for listed browser checks; production targets unverified |
| L-04–05 | UI lecture slides 4–5 | Purpose, user fit, quantity, place, timing and medium | All screens | Immediate web output at each decision point, scannable task-specific copy | Reviewed visually |
| L-06 / L-17 | UI lecture slides 6, 17 | Show sorting and limits, let users change them, express conditions without SQL | Gallery | Labeled sort, active filters, OR within groups and AND across groups, reset and counts | Verified |
| L-07–08 / 10–11 | UI lecture slides 7–8, 10–11 | Simple, consistent and attractive UI, easy movement, touch-first layout and useful defaults | All screens | Persistent nav, clear return links, native controls and mobile layouts. Real-user testing still needed | Verified for listed layouts; real-user testing pending |
| L-12 / L-19–21 | UI lecture slides 12, 19–21 | Apply all ten heuristics to status, terminology, control, consistency, prevention, recognition, flexibility, simplicity, recovery and help | All screens | Live result count, labels, history, reset, built-in controls, compact cards, inline validation and contextual help | Verified for listed flows |
| L-13 | UI lecture slide 13 | Contrast, legible fonts, keyboard, zoom, touch, predictable copy and non-color cues | All screens | Keyboard and browser checks. Audio and time-limited input absent. Assistive technology needs separate evaluation | Verified for tested layout, keyboard and focus; assistive-technology audit pending |
| L-14–16 / 18 | UI lecture slides 14–16, 18 | Use natural language, form-fill and menus. Minimize actions, give timely feedback, protect trust | All screens | Prompt and examples, registration form and specific feedback, gallery feedback, no fake wait or state | Verified for prompt, form and gallery feedback |
| UI-02 | Brief §§3, 11 and goal.txt | Asset credits, build, run guide, publication on GitHub Pages | Repository | Check asset notices, local build and hosted routes | Verified |

## Conflicts, assumptions and gaps

- FR-52 and Phase 3 process 4.0 govern the searchable catalog. The brief’s starter-template suggestion applies to the distinct Creator flow in FR-45 and process 3.0. Related items and the primary details action therefore refer to published-game examples and remixing.
- The guest draft remains on Home after submission. The brief’s provisional registration redirect is unsuitable here because FR-05 allows one free generation as a Guest. A remix requires a Creator and can lead to demo registration.
- Example game records represent public listings. They use fictional creators, explicit sample popularity bands and fixed example dates. They contain original preview artwork and omit real engagement metrics.
- The age split is a prototype decision. FR-08 names the field and intended safeguards without giving allowed values or a jurisdiction-specific consent threshold. The notice describes the intended defaults without asserting a live account policy.
- Phase 4’s wording says a Guest becomes a Creator after verification. Phase 1 FR-02 specifies verification before publishing. The demo never grants account privileges or represents verification as complete.
- No second dictionary, D1/D4 schema, revision history, runtime integration or existing application was found. The coursework filenames refer to local copies. Original course PDFs, Office files and the asset ZIPs are excluded from the public repository because the coursework contains student identifiers and the app uses only selected assets.
- The Phase 1 narrative overstates the share selecting creator-controlled AI compared with the p. 14 chart (38.7%). The prototype avoids quoting survey figures. The on-screen prompt advice uses concrete examples. Actual AI involvement controls belong to the creation workflow.

## Implementation audit

- **Homepage.** Edge confirmed the keyboard skip link, empty prompt recovery, example insertion, save, reload and clear. The draft stays on Home. Unit tests cover both length boundaries and Unicode input.
- **Registration.** Edge checked validation focus, age range, the minors notice, showing and hiding passwords, a failed confirmation and the retained email field, successful validation and the absence of saved registration entries. The remix selection survived a refresh. The form comes first in both visual and keyboard order on narrow screens.
- **Gallery.** Edge verified the collapsible filter control, combined filters, active-filter removal, case-insensitive search, empty state and reset, newest and name sorting, and URL restoration after reload and browser back/forward. Unit tests additionally cover popularity sorting and exclusion of private and unlisted records.
- **Details.** Edge verified record-specific titles, return to the filtered gallery, invalid IDs and the remix context. Visual review confirmed attribution, concept artwork labeling and related-game cards.
- **Cross-screen.** Edge rendered the four main routes at 1440, 1024, 768, 375 and 360 px without horizontal overflow, failed asset requests or uncaught errors. Desktop and mobile screenshots were reviewed. Screen-reader testing, real-user testing, formal WCAG conformance and performance measurement on 4G remain unverified.
- **Build.** Five Node tests passed. TypeScript and the Vite production build passed. Vite emitted two bundler warnings about React Router's module directives. The served build passed browser checks. The project has no separate lint command.
- **Contrast.** Sampled text, primary button, focus and error pairs measured 8.99:1 or more. The default input boundary measured 4.12:1 against its field background.
- **Publication.** GitHub Pages built from the root of `gh-pages` with HTTPS enforced. The full Edge browser suite passed again on the [published site](https://suladzhan.github.io/ai-instant-game-buider-ui-mis-321/), including direct detail links and assets under the project URL. [GitHub deployment run](https://github.com/suladzhan/ai-instant-game-buider-ui-mis-321/actions/runs/47014147656).

## Gamebrew update

- The prototype is branded Gamebrew. The homepage shows a frameless preview with a 2D/3D selector. Eight listings have authored moving previews. Dune Dash, Cloudroot Peak and The Lantern Below add opt-in 3D scenes with keyboard and touch-operable controls.
- Video starts only in view and defaults to still images under reduced motion. The shared preview control pauses video and live scene motion. The original soundtrack is opt-in and follows navigation.
- The prototype still represents sample games. Interactive 3D demonstrates steering and camera controls. Full gameplay, generation, accounts and publication are outside the prototype.
- Production checks covered all eight video previews, three opt-in WebGL scenes, their controls, shared motion pause, reduced motion and opt-in music. The previous form, search and route suite passed again at five sizes. Vite completed with its existing React Router directive warnings and a size warning for the separately loaded 3D chunk.

## Playable demo update

- The footer lists the project team and student numbers from the Phase 4 cover sheet. The earlier source files stay in the local coursework folder.
- The UI uses softer surfaces, rounded clips and a brief blurred page transition. A same-page search update remains immediate. Reduced-motion preferences disable page motion and default the preview videos to stills.
- The game catalog now includes Pulse Range as a first-person sci-fi target game. Cloudroot Peak, Dune Dash and Emberline Run have playable demos. The scope extension adds local examples and keeps the planned game-generation service separate.
- All four Cloudroot gaps, five pickups and the summit gate were exercised in simulation. Tests check one-time pickups, checkpoints, clear lanes, actual barrier hits and the finish routes in both runners. Browser checks exercise rendered assets from the pinned Kenney source, one Cloudroot pickup, steering, collisions, restarts, all five Pulse Range hits and touch layouts.
- The current soundtrack is the supplied MP3 “Evening Improvisation (with Ethera)”. Playback is enabled by default and the Music button saves the visitor’s preference. The asset credits list the asset origins and licenses.
