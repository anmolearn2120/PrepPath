# PrepPath answer audit

The bank contains **38,274 questions**. We checked whether the app scores the choice marked in each archived edition. A match with a printed answer does not guarantee the answer survived objections or a later SSC revision. We could not retrieve a complete set of [SSC final keys](https://ssc.gov.in/home/answer-key). **No question is certified against an SSC final key by this audit.**

## What was checked

| Group | Questions | Evidence |
| --- | ---: | --- |
| 37 new CGL 2025 Tier I sittings | 3,700 | Matched the green or yellow correct-option cell to the answer row in the PDF and checked rendered pixels. The English options appear in their original order. Red selections are ignored. |
| 12 new CGL Tier II sittings | 1,700 | Matched option colours to tick and cross positions. Two fragmented ticks were checked visually. The original numbering restarts at each module. |
| Existing 2025 Tier II Paper I | 150 | One printed tick per group of four choices in the 19 January 2026 archive. |
| Existing CGL 2026 Tier I | 5,300 | Rechecked the marked option against rendered green cells. Secondary-edition differences are detailed below. |
| Other previously imported papers | 9,520 | Checked the English-track GD option colours or the printed answer letters for GD, JE, CPO and Stenographer by question. |
| Earlier local bank | 4,854 | Matched the printed option colours to 42 complete papers and 184 selected questions from two incomplete JE papers. |
| Adda247 similar sets | 4,400 | Checked printed answer letters by question. These sets remain separate from authentic past papers. |
| Original calculations | 1,452 | Recomputed all generated maths and statistics answers from the numbers in the displayed problems. |
| Other original exercises | 7,198 | Solved 205 reasoning exercises and checked 25 reported-speech items. Compared 6,968 shuffled definitions and matching questions with the project's glossary in both directions. Glossary facts still need external subject review. |

The [source index](SOURCES.md) lists each paper. The total includes 25,040 questions from 231 complete past papers, 184 selected PYQs, 4,400 reconstructed practice questions and 8,650 generated exercises. The 49 additions contain 5,400 questions. Paper IDs and the ordering of previous questions were retained for saved attempts.

## Additional evidence and decisions

- Matched 1,250 Tier II entries by SSC question ID and marked option position against Testbook mirrors of the [2024 cycle](https://cdn.testbook.com/1772440904695-SSC%20CGL%202024%20Tier%202.pdf/1772440906.pdf) (250), [2022 cycle](https://cdn.testbook.com/1770060141774-SSC%20CGL%202022%20%20Tier%202.pdf/1770060324.pdf) (700) and [2021 cycle](https://cdn.testbook.com/1774260718598-merged_document.pdf/1774260720.pdf) (300). All matched. These copies can share the same original response export. The other 450 new Tier II entries have only the primary paper checks.
- On 18 January 2025 Paper I Q17 and Statistics Q78 from 19 January 2025, the green tick is split into several graphics. The printed B mark and three red crosses agree in each case. For Q17 the positive acute-angle solution has tan x = 1. For Q78, uncorrelated jointly normal variables are independent.
- Corrected lost exponents, fractions and mathematical layouts. For example, 17 September 2025 similar set 2, Q70 has cubes in the numerator and denominator. Each numerator base is one tenth of the corresponding denominator base, so the quotient is 0.001. Statistics Q19 on 19 January 2025 has variance 1 × ½ × ½ = ¼. Four clipped question stems were restored using the same question IDs in the Hindi editions listed in the [sources](SOURCES.md).
- The GD paper from 8 May 2026, shift 3 prints Q75 before Q74 in its PDF text stream. Reading the numbered entries gives Q74 A and Q75 C, consistent with the app. Other apparent mismatches from solution text disappeared after isolating printed answer lines. No choice index was changed on the strength of a raw sequence comparison.

## Unresolved evidence

- The [position comparison](EDITION_CHECK.md) lists 1,378 positions with different letters across 53 CGL 2026 shifts. The other 3,922 positions have matching letters. The second edition may reorder questions or choices. Neither number measures correctness. Until prompts, options and final keys can be aligned, scoring follows the marked response-sheet edition. The [2025 cycle Tier II secondary copy](https://cdn.testbook.com/1775816022770-SSC%20CGL%202025%20Tier-II%20%28Held%20On_%2019%20Jan%2C%202026%29.pdf/1775816022.pdf) also starts with a different question and lacks a usable common ID for direct comparison.
- The 2025 Tier I source reflects the challenge or response stage. The daily index includes other scans, incomplete sections and material without a confirmed shift. Only papers with four complete 25-question modules, unambiguous shift metadata and recoverable option marks were added. The October file mixes dates. The 20 January 2025 Tier II English and Hindi copies both cut off a probability condition in Q17. These incomplete candidates were excluded.
- An exact answer for a rounded or ambiguous practice problem may require interpretation. For example, 16 September 2025 similar set 2, Q72 evaluates to 0.028224. The keyed option 0.028 is the nearest printed value. A missing opening parenthesis in that week's 18 September similar set 1 Q51 leaves the intended square implicit. The marked answer is 14 for (√5 + 3)² = 14 + 6√5.

## Regression checks

Run `npm test` to check the ordered keys against [the snapshot](tests/source-keys.json), recalculate the original exercises, check paper lengths and flag identical question sets even after reordering. Each key fingerprint is SHA-256 of the zero-based option digits in app order, without separators. This detects accidental changes after the review. It cannot decide whether a source itself was correct. The source PDFs, candidate details, and account data are excluded from the snapshot.
