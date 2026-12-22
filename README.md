# Daraja · درجة

Offline IELTS preparation and mock exams for Android. English and Arabic.

**Install:** download `daraja.apk` from the [latest release](https://github.com/Aboalhussn/daraja-app/releases/latest) on your phone and open it.

- Full four-section Academic mock, or one section, one part or one question type
- Question pools: a retake draws unseen questions first, in a different order
- Adaptive level test, A1 to C2, and practice at every level
- Writing and Speaking are self-checked; recordings and results stay on the phone

## Where things are

| Folder | What |
| --- | --- |
| `www/data` | All passages, scripts, questions, words |
| `www/js/build.js` | Builds each paper and marks it |
| `www/js/engine.js` | Adaptive level test scoring |
| `www/js/exam.js` | Exam screens and timing |
| `www/js/app.js` | Everything else |
| `android` | Android project (Capacitor) |

`npm test` checks the papers and answer keys. Every push to `main` builds the APK, tries it on a virtual phone and publishes a release.

All questions are original. Daraja is independent and not affiliated with IELTS or its owners. IELTS is a trade mark of its owners. Scores are practice estimates.
