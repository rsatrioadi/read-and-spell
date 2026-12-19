# Read and spell

An offline phonics and spelling practice app for a 7-year-old, following the UK (England) curriculum. Plain HTML, CSS and JavaScript, no build step. Installable on phone and tablet as a Progressive Web App (PWA).

## How to run

Serve the folder over HTTPS (or `localhost`), open it once with internet, then "Add to Home screen". After that it works fully offline. Opening it as a `file://` page works too, but without offline caching.

```
npx http-server -p 8080 .     # local test
node --test tests/            # 17 engine tests
node tests/e2e.mjs            # browser checks, phone + tablet (needs the server running)
node tests/e2e-types.mjs      # every question type
node tests/e2e-dialect.mjs    # British/American switch
node tests/pwa-check.mjs      # Chrome installability (serve the folder at /read-and-spell/ on :8090)
```

To publish an update: change files, bump `VERSION` in `sw.js`, upload. The app picks it up the next time it is opened online.

## Goal and subgoals

Goal: a daily, roughly 10-minute practice app that takes the child through the UK synthetic phonics sequence and the Year 2 to Year 4 spelling curriculum, keeps bringing back what he has passed, targets the English vs Indonesian (and Dutch) spelling and sound mix-ups, speaks in a British voice and works offline on phone and tablet.

1. Curriculum content in the right order (UK SSP phases 2 to 5, NC Appendix 1, statutory word lists).
2. Activities that match how SSP is taught (GPC recall, blending, segmenting, exception words, decodable sentences, dictation).
3. Spaced review so "passed" topics come back.
4. English vs Indonesian confusion strand.
5. Offline PWA with British TTS, saved progress and a grown-ups view.

## Plan, with the source each step follows

| Step | Follows |
|---|---|
| Phase 2 to 5 GPCs in a fixed incremental order; words decodable from GPCs taught so far; tricky words introduced gradually | DfE SSP validation core criteria (2021); Letters and Sounds phase sequence |
| Year 2 and Years 3-4 spelling rules units, with the rule shown as a teaching card | National Curriculum English Appendix 1 |
| Exception words with the tricky part highlighted, look-say-cover-write-check | NC Appendix 1 lists; Ehri (2014) orthographic mapping |
| Spelling by segmenting, optional sound boxes (one box per sound), copy the correct word after an error | DfE criteria (segmenting, dictation); Graham & Santangelo (2014) explicit spelling instruction |
| Read a word, then pick which spoken word it is (objective blending check); yes/no decodable sentences | DfE criteria (blending, decodable text) |
| Short daily sessions, mastery gate (80%) before moving on, regular assessment visible to the parent | EEF Toolkit: Phonics |
| Leitner boxes with gaps of 1, 2, 4, 8, 16, 30 days; secure items still return every 30 days; reviews interleaved with new items | Latimier, Peyre & Ramus (2021); Dunlosky et al. (2013) |
| Minimal pairs (thin/tin, van/fan, cup/cap) and "which is the English spelling" traps (ship/syip, photo/foto, yes/jes) | Syam, Gardner & Cribb (2024); Akis & Jamilah (2025); Winskel & Widjaja (2007) |
| Speak only whole words and sentences, never isolated phonemes; pick an on-device en-GB voice | Readium Web Speech notes; MDN `localService` |

## Evaluation criteria and results (2026-12-19)

| # | Criterion | Result |
|---|---|---|
| C1 | All 69 Phase 2-5 GPCs taught; all 45 Y1, 64 Y2 and 100+ Y3-4 statutory words practised | Pass (tests) |
| C2 | Every Phase 2-5 word decodable with only the GPCs taught up to its unit | Pass, 0 exceptions. Partial: the checker works at grapheme level, so it cannot tell that a word uses a not-yet-taught pronunciation |
| C3 | All SSP activity types present; GPC options never include two spellings of the same sound; homophones always have a sentence | Pass |
| C4 | Right answer moves up a box, wrong answer resets; secure items return within 30 days; 80% mastery gate; sessions mix review and new | Pass |
| C5 | Works offline after first visit, including fonts and practice | Pass (phone and tablet, headless Chrome) |
| C6 | Phone (Pixel 7) and tablet (iPad) layouts, no sideways scroll, no script errors | Pass |
| C7 | Uses a British voice when one exists, warns the parent when not | Pass with a mocked voice list. Not yet tested on a real device |
| C8 | Progress survives a reload; backup code to move devices | Pass |
| C9 | Confusion strand: th, c/ch/sh, vowels, oo/ee/y, v/z/final sounds, borrowed words | Pass, 6 units, 30 minimal pairs, 44 spelling traps |

Not yet evaluated: real-device speech quality, and whether the child engages and progresses. That needs a week of use.

## Sources

- DfE (2021). Validation of systematic synthetic phonics programmes: core criteria. https://www.gov.uk/government/publications/phonics-teaching-materials-core-criteria-and-self-assessment/validation-of-systematic-synthetic-phonics-programmes-supporting-documentation
- DfE (2013). National Curriculum in England, English Appendix 1: Spelling. https://www.gov.uk/government/publications/national-curriculum-in-england-english-programmes-of-study
- DfE (2007). Letters and Sounds (phase sequence; withdrawn as a programme in 2021). https://educationhub.blog.gov.uk/2021/05/17/the-removal-of-letters-and-sounds-2007-from-the-departments-list-of-validated-phonics-programmes-teachers-questions-answered/
- Education Endowment Foundation. Teaching and Learning Toolkit: Phonics (+5 months, high evidence). https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/phonics
- Ehri, L. C. (2014). Orthographic mapping in the acquisition of sight word reading, spelling memory, and vocabulary learning. Scientific Studies of Reading 18(1). https://www.readingrockets.org/resources/resource-library/orthographic-mapping-acquisition-sight-word-reading-spelling-memory-and
- Graham, S. & Santangelo, T. (2014). Does spelling instruction make students better spellers, readers, and writers? A meta-analytic review. Reading and Writing 27. https://link.springer.com/10.1007/s11145-014-9517-0
- Latimier, A., Peyre, H. & Ramus, F. (2021). A meta-analytic review of the benefit of spacing out retrieval practice episodes on retention. Educational Psychology Review 33. https://link.springer.com/10.1007/s10648-020-09572-8
- Dunlosky, J. et al. (2013). Improving students' learning with effective learning techniques. Psychological Science in the Public Interest 14(1).
- Winskel, H. & Widjaja, V. (2007). Phonological awareness, letter knowledge, and literacy development in Indonesian beginner readers and spellers. Applied Psycholinguistics 28. https://www.cambridge.org/core/journals/applied-psycholinguistics/article/phonological-awareness-letter-knowledge-and-literacy-development-in-indonesian-beginner-readers-and-spellers/2BE96D055C8522963D3EC5AAE8A7DAAA
- Syam, A. R., Gardner, S. & Cribb, M. (2024). Pronunciation features of Indonesian-accented English. Languages 9(6), 222. https://mdpi.com/2226-471X/9/6/222
- Akis, M. I. A. & Jamilah (2025). EFL consonant pronunciation: a PRAAT and CALD-based study of Indonesian learners. Lingua Didaktika 19(1). https://ejournal.unp.ac.id/index.php/linguadidaktika/article/view/133711
- Readium. SpeechSynthesis in browsers and OSes. https://readium.org/speech/docs/WebSpeech.html
- MDN. SpeechSynthesisVoice.localService. https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService

Font: Andika by SIL International (Open Font License), designed for beginning readers.

## Installing on Android

Open the site in Chrome. After a tap and about 30 seconds, an "Install app on this device" button appears on the home screen of the app (or use Chrome's menu, then Install app / Add to Home screen). The manifest has 192 and 512 px icons, separate maskable icons, screenshots for Chrome's richer install sheet, and a service worker with a fetch handler, which meets Chrome's install criteria (web.dev/articles/install-criteria).

## Deploying (GitHub Pages)

Live at https://satrio.rukmono.id/read-and-spell/ (GitHub Pages, custom domain). Pages serves `main` from the root folder, so every push to `main` redeploys. GitHub caches files for about 10 minutes, so an update can take that long to reach the device. `.nojekyll` makes Pages serve the files as they are.
