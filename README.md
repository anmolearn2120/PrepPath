# PrepPath

A personal SSC study app built with React, Vite, Node.js and MongoDB. The dashboard opens on SSC CGL. Use the exam selector in the sidebar to change exams. Click the profile picture to set your name and question goal.

## Quick start

Use Node.js 22.16+ and a local MongoDB service, or set a private Atlas URI in `.env`. The server uses the `preppath` database by default. Keep `.env` private.

```sh
cp -n .env.example .env
npm ci
npm run build
npm start
```

Open [PrepPath](http://localhost:3000). The [deployment and test guide](DEPLOYMENT.md) covers the full app on one Render web service and an optional Vercel frontend.

## Using the app

- Open a subject in Syllabus or Subjects and use Add chapter to track extra topics. You can rename personal chapters without losing completion, or remove them along with their check marks. Personal chapters do not create new practice sets. Completion is tracked separately by exam and stage. The dashboard percentage covers the first stage. Other stage percentages appear under Syllabus.
- Start a chapter mock, subject mock, mixed full-length mock or archived paper from Mock Tests. Every built-in chapter and sectional set has 25 questions. Quantitative Aptitude and elementary Statistics & Probability each have three sets per chapter. Other objective subjects have two. Retakes keep the same questions. Sets for different test types or exams may overlap.
- The moon and sun buttons switch between dark and light mode, including during a test. The preference stays in this browser.
- Click a question diagram to enlarge it. Tap an option to select it, then use Save & next. Open Questions on mobile to see the numbered palette. Mark for Review & Next flags an item, and the flag icon removes the mark. Selected answers count even when flagged. Question paper lists the questions available in the current section or test. The timer continues when the tab is closed. An expired test is scored on returning.
- After submission, review every correct choice including skipped questions. Filter by outcome and subject. Review original practice questions and links to source PDFs for past questions. Mock analysis shows time per question, negative marks, subject accuracy, weak chapters and changes on retake. My Progress shows the most recent eight attempts with filters for accuracy and attempt rate.
- Guests save progress in this browser. Sign up to transfer guest progress and sync attempts, active mocks, bookmarks and completed chapters across devices. To change your password, open Account settings and choose Change password. This requires your current password and signs out other sessions. Passwords are salted and hashed with scrypt. Sign-in uses an HTTP-only cookie. Concurrent updates from stale tabs are rejected to protect newer progress.

## SSC CGL practice

- 177 chapter mocks and 18 sectional mocks across Tier I and Tier II objective subjects.
- Every Tier I chapter set includes previous-year questions. The instructions display the number of PYQs before the test. Original exercises supplement smaller archives. Some specialist sets consist entirely of original exercises.
- Three mixed Tier I full mocks, one Tier II Paper I objective mock and 82 past papers. The archive has 81 Tier I papers, including 53 shifts from 2026, and the 150 objective questions from the 2025 Tier II Paper I held on 19 January 2026.
- Open **Mock Tests → Previous year papers** and select an exam year. The year is the exam cycle. Pick **Similar papers** for 44 additional reconstructed CGL Tier I sets from September 2025. These are counted separately from past papers. The app includes one version per shift. Some JE questions are in Hindi in the source PDFs.

## Scope and sources

The syllabus is an English-language study checklist grouped into study topics, with links to the corresponding syllabus guides. Selection Post has level tabs. Delhi Police has Constable, Driver, Head Constable and AWO/TPO checklists. Test coverage focuses on first-stage objective papers and the Constable (Executive) exam for Delhi Police. Skill, descriptive and physical tests have checklists. Some specialist or later-stage topics have no dedicated question bank.

The [CGL 2026 notice, mirrored by CareerPower](https://www.careerpower.in/blog/wp-content/uploads/2026/10/13174236/Notice_of_adv_cgl.pdf) describes the scheme and syllabus in sections 13.8–13.11. CGL Tier I mixed mocks and 2026 papers use four 15-minute sections. The Tier II Paper I practice set uses the five objective sections, with 30, 30, 40, 20 and 15 minutes respectively. Its raw practice total includes the qualifying computer test and excludes DEST. Scores are unnormalised.

The archive uses answer keys printed in publicly available exam PDFs from CareerPower, Adda247 and Testbook. Some figures and formulae are images. The checks verify the structure of each key. An independent review of every solution and later revision is outside the scope of these checks. The two incomplete JE Mechanical PDFs contribute only selected questions to the practice pool. Exam notices and answer keys can change. Confirm current rules at [SSC](https://ssc.gov.in/).

| Exam | Complete papers | Years |
| --- | ---: | --- |
| CGL | 82 | 2022, 2023, 2024, 2025, 2026 |
| CHSL | 3 | 2024 |
| JE, Civil, Electrical and Mechanical | 13 | 2024, 2026 |
| MTS | 1 | 2024 |
| CPO | 13 | 2024, 2026 |
| GD, English option | 55 | 2024, 2025, 2026 |
| Stenographer | 10 | 2024, 2025 |
| Combined Hindi Translators (JHT) | 1 | 2024 |
| Selection Post, graduate | 1 | 2024 |
| Delhi Police Constable | 3 | 2023 |

See the [source index](SOURCES.md) for all 182 past papers and the other practice sources. The 2025 and 2026 archive in `src/archive.json` indexes 140 past papers with 14,970 questions and 44 similar papers with 4,400 questions. Their text and diagrams live in `public/papers`. Each payload loads on demand before the timer starts. The full-paper imports have subject-level analysis and question timings. Weak-chapter analysis uses only bank entries with chapter tags.

The original bank in `src/questions.json` contains 4,854 entries. Original exercises are generated deterministically by `src/practice.js` and `src/concepts.js`. Each paper includes the source URL and an ordered list of questions, with a subject key, chapter index, zero-based correct option, prompt and four choices. A chapter index of -1 keeps a question in subject or paper practice only. Embedded markup is trusted build-time content. Sanitize any external imports before adding them. Keep existing IDs and item order stable for saved attempts.

## Development

Keep the API running on port 3000 and use `npm run dev` in a second terminal for Vite hot reload. The server reads `.env` on startup. `npm run offline` creates a standalone `PrepPath.html` with embedded fonts, questions and figures. This version is guest-only. Opening source links requires an internet connection.

## Verification

- `npm test` checks every item, local figure and full-paper length, plus marking, timing, syllabus isolation and chapter coverage.
- Use an isolated local test database for `npm run test:accounts`. It checks signup, account isolation, protected sessions, login, logout and sync.
- With the production server running, `npm run e2e` exercises a real Chromium browser. Set `TEST_URL` to choose a different test origin and `SHOTS` to record screenshots.
- `npm run check:offline` exercises the single-file build with external networking disabled. Browser tests use /usr/bin/chromium by default. Set `CHROMIUM` to override the executable.

This is an independent personal study tool. SSC and the paper hosts are not sponsors. The linked papers retain their original attributions.
