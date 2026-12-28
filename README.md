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

- In Syllabus or Subjects, expand a unit or search for a chapter. Quantitative Aptitude follows the topic order in the Parmar Toppers Batch maths schedule with extra practice topics. The lesson groups are a study guide. Use the linked SSC notices to check the official syllabus for each cycle.
- Existing check marks carry over to all lessons split from the old topic. New topics start unchecked. The denominator now counts individual lessons, so the percentage can change. Topic mocks still use the original, broader question banks.
- Open Revision, select a stage and subject, and tick any chapter to record the first revision. Use + and − to change the count. Clearing multiple revisions asks for confirmation. Study completion and revision are independent.
- Revision lists the current stage’s distinct revised chapters and the total number of revisions. The full mock and PYP cards open submitted attempts for this exam across all stages. Retakes count as separate attempts. The PYP card also shows how many different past papers you finished and excludes similar practice sets.
- Open a subject in Syllabus or Subjects and use Add chapter to track extra topics. You can rename personal chapters without losing completion, or remove them along with their check marks and revision counts. Personal chapters do not create new practice sets. Completion is tracked separately by exam and stage. The dashboard percentage covers the first stage. Other stage percentages appear under Syllabus.
- Start a chapter mock, subject mock, mixed full-length mock or archived paper from Mock Tests. Every available chapter and sectional set has 25 questions. Quantitative Aptitude and elementary Statistics & Probability each have three sets per chapter. Other objective subjects have two. Retakes keep the same questions. Sets for different test types or exams may overlap.
- The moon and sun buttons switch between dark and light mode, including during a test. The preference stays in this browser.
- Click a question diagram to enlarge it. Tap an option to select it, then use Save & next. Open Questions on mobile to see the numbered palette. Mark for Review & Next flags an item, and the flag icon removes the mark. Selected answers count even when flagged. Question paper lists the questions available in the current section or test. The timer continues when the tab is closed. An expired test is scored on returning.
- After submission, review every correct choice including skipped questions. Filter by outcome and subject. Review original practice questions and links to source PDFs for past questions. Mock analysis shows time per question, negative marks, subject accuracy, weak chapters and changes on retake. My Progress shows the most recent eight attempts with filters for accuracy and attempt rate.
- Guests save progress in this browser. Sign up to transfer guest progress and sync attempts, active mocks, bookmarks and completed chapters across devices. To change your password, open Account settings and choose Change password. This requires your current password and signs out other sessions. Passwords are salted and hashed with scrypt. Sign-in uses an HTTP-only cookie. Concurrent updates from stale tabs are rejected to protect newer progress.

## SSC CGL practice

- 177 chapter mocks and 18 sectional mocks across Tier I and Tier II objective subjects.
- Every Tier I chapter set includes previous-year questions. The instructions display the number of PYQs before the test. Original exercises supplement smaller archives. Some specialist sets consist entirely of original exercises.
- Three mixed Tier I full mocks, one Tier II Paper I objective mock and 131 past papers. There are 118 Tier I shifts, including 37 from 2025 and 53 from 2026. The 13 Tier II papers include six older or specialist single-paper sittings and seven 150-question Paper I exams.
- Open **Mock Tests → Previous year papers** and select an exam year and tier. The year refers to the exam cycle. The title gives the sitting date. For example, the 2025 Tier II Paper I took place on 19 January 2026. Pick **Similar papers** for 44 additional reconstructed CGL Tier I sets from September 2025. These are counted separately from past papers. The app includes one version per shift. Some JE questions are in Hindi in the source PDFs.

## Scope and sources

The syllabus is an English-language study checklist grouped into study topics, with links to the corresponding syllabus guides. Selection Post has level tabs. Delhi Police has Constable, Driver, Head Constable and AWO/TPO checklists. Test coverage focuses on first-stage objective papers and the Constable (Executive) exam for Delhi Police. Skill, descriptive and physical tests have checklists. Some specialist or later-stage topics have no dedicated question bank.

The [CGL 2026 notice, mirrored by CareerPower](https://www.careerpower.in/blog/wp-content/uploads/2026/10/13174236/Notice_of_adv_cgl.pdf) describes the scheme and syllabus in sections 13.8–13.11. All CGL Tier I practice uses four 15-minute sections, including older papers. The Tier II Paper I practice set uses the five objective sections, with 30, 30, 40, 20 and 15 minutes respectively. Its raw practice total includes the qualifying computer test and excludes DEST. Scores are unnormalised.

Every new full test and previous paper uses sectional practice timers. Older sittings may originally have used a single timer or longer combined sections. MTS keeps two 45-minute sessions. Other multi-subject papers without their own split get time proportional to question count. CGL Finance and Economics uses 48 and 72 minutes. The historical English, Quant and Statistics papers have one 120-minute section each. Ending a section locks it and forfeits unused time. Closing the tab does not stop the timer. On return, the app advances through any expired sections and scores an expired attempt. Existing in-progress sessions retain the timing with which they began.

The archive uses answer keys printed in publicly available exam PDFs from CareerPower, Adda247, SSCStudy and Testbook. Some figures and formulae are images. See the [key audit](ANSWER_AUDIT.md) for PDF comparisons, recalculations and unresolved questions. The two incomplete JE Mechanical PDFs contribute only selected questions to the practice pool. Exam notices and answer keys can change. Confirm current rules at [SSC](https://ssc.gov.in/).

| Exam | Complete papers | Years |
| --- | ---: | --- |
| CGL | 131 | 2020, 2021, 2022, 2023, 2024, 2025, 2026 |
| CHSL | 3 | 2024 |
| JE, Civil, Electrical and Mechanical | 13 | 2024, 2026 |
| MTS | 1 | 2024 |
| CPO | 13 | 2024, 2026 |
| GD, English option | 55 | 2024, 2025, 2026 |
| Stenographer | 10 | 2024, 2025 |
| Combined Hindi Translators (JHT) | 1 | 2024 |
| Selection Post, graduate | 1 | 2024 |
| Delhi Police Constable | 3 | 2023 |

See the [source index](SOURCES.md) for all 231 past papers and the other practice sources. The archive in `src/archive.json` indexes 189 past papers with 20,370 questions and 44 similar papers with 4,400 questions. Their text and diagrams live in `public/papers`. Each payload loads on demand before the timer starts. The full-paper imports have subject-level analysis and question timings. Weak-chapter analysis uses only bank entries with chapter tags.

The original bank in `src/questions.json` contains 4,854 entries. Original exercises are generated deterministically by `src/practice.js` and `src/concepts.js`. Each paper includes the source URL and an ordered list of questions, with a subject key, chapter index, zero-based correct option, prompt and four choices. A chapter index of -1 keeps a question in subject or paper practice only. Embedded markup is trusted build-time content. Sanitize any external imports before adding them. Keep existing IDs and item order stable for saved attempts.

## Development

Keep the API running on port 3000 and use `npm run dev` in a second terminal for Vite hot reload. The server reads `.env` on startup. `npm run offline` creates a standalone `PrepPath.html` with embedded fonts, questions and figures. This version is guest-only. Opening source links requires an internet connection.

## Verification

- `npm test` checks every item, local figure and full-paper length, plus marking, timing, syllabus isolation and chapter coverage.
- Use an isolated local test database for `npm run test:accounts`. It checks signup, account isolation, protected sessions, login, logout and sync.
- With the production server running, `npm run e2e` exercises a real Chromium browser. Set `TEST_URL` to choose a different test origin and `SHOTS` to record screenshots.
- `npm run test:revision` uses a local test database to check study groups, counters, history, migration, mobile layout and sync.
- `npm run check:offline` exercises the single-file build with external networking disabled. Browser tests use /usr/bin/chromium by default. Set `CHROMIUM` to override the executable.

This is an independent personal study tool. SSC and the paper hosts are not sponsors. The linked papers retain their original attributions.
