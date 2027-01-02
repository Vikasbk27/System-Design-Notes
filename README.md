# System Design Notes

Beginner-friendly notes on system design, following the **ByteByteGo** YouTube series one video at a time. Each lesson answers three questions: *what problem does it solve, how does it work, and what's the trade-off?*

**Progress:** 7 / 57 lessons `██░░░░░░░░░░░░░░░░░░` 12%

## Start here 👋

| If you want to… | Go to |
|---|---|
| **Read** a lesson | the 📘 links in the table below (they render right here on GitHub) |
| **Test yourself** (flashcards + spaced repetition) | 🃏 **[Flashcard site](https://vikasbk27.github.io/System-Design-Notes/)** |
| **Get hands-on** with real commands and code | 🧪 [Labs](Labs/README.md) |
| **Learn how to study** this material | 🧠 [Study guide](StudyGuide.md) |
| **Ask a question** about a lesson | [Open an issue](../../issues/new/choose) |
| **Get notified** when new lessons land | Click **Watch → All Activity** at the top of the page |

## Lessons

### Part 1 · Step 1: How the web works

| # | Lesson | Notes | PDF | Lab | Video | In one line |
|---|---|---|---|---|---|---|
| 1 | What happens when you type a URL | [📘](Lessons/Lesson01WhatHappensWhenYouTypeAURL.md) | [📄](Lesson01WhatHappensWhenYouTypeAURL.pdf) | [🧪](Labs/Lab01WhatHappensWhenYouTypeAURL.md) | [▶️](https://www.youtube.com/watch?v=AlkDbnbv7dk) | URL → DNS → TCP → (TLS) → HTTP → render |
| 2 | How the internet works | [📘](Lessons/Lesson02HowTheInternetWorks.md) | [📄](Lesson02HowTheInternetWorks.pdf) | [🧪](Labs/Lab02HowTheInternetWorks.md) | [▶️](https://www.youtube.com/watch?v=sMHzfigUxz4) | Packets hop router to router; four protocol layers |
| 3 | Everything you need to know about DNS | [📘](Lessons/Lesson03EverythingYouNeedToKnowAboutDNS.md) | [📄](Lesson03EverythingYouNeedToKnowAboutDNS.pdf) | [🧪](Labs/Lab03DNS.md) | [▶️](https://www.youtube.com/watch?v=27r4Bzuj5NQ) | Resolver walks root → TLD → authoritative; TTL caching |
| 4 | HTTP vs HTTPS | [📘](Lessons/Lesson04HTTPvsHTTPSExplained.md) | [📄](Lesson04HTTPvsHTTPSExplained.pdf) | [🧪](Labs/Lab04HTTPS.md) | [▶️](https://www.youtube.com/watch?v=WvSVSbGo0wI) | TLS proves identity (certificate) and agrees on keys |
| 5 | HTTP status codes | [📘](Lessons/Lesson05HTTPStatusCodesExplained.md) | [📄](Lesson05HTTPStatusCodesExplained.pdf) | [🧪](Labs/Lab05StatusCodes.md) | [▶️](https://www.youtube.com/watch?v=qmpUfWN7hh4) | 2xx ok · 3xx go elsewhere · 4xx your fault · 5xx server's fault |
| 6 | APIs explained (the API roadmap) | [📘](Lessons/Lesson06APIsExplained.md) | [📄](Lesson06APIsExplained.pdf) | [🧪](Labs/Lab06PublicAPI.md) | [▶️](https://www.youtube.com/watch?v=hltLrjabkiY) | Types, styles, auth, gateways, sync vs async |
| 7 | What is a REST API? | [📘](Lessons/Lesson07WhatIsRESTAPI.md) | [📄](Lesson07WhatIsRESTAPI.pdf) | [🧪](Labs/Lab07NotesAPI/README.md) | [▶️](https://www.youtube.com/watch?v=-mN3VyJuCjM) | Nouns + HTTP verbs + status codes + stateless |

**Up next:** 8 · Latency Numbers Programmers Should Know

## How the lessons connect

```mermaid
flowchart LR
    L1["1 · Typing a URL"] --> L2["2 · The internet"]
    L1 --> L3["3 · DNS"]
    L1 --> L4["4 · HTTPS"]
    L4 --> L5["5 · Status codes"]
    L5 --> L6["6 · APIs"]
    L6 --> L7["7 · REST"]
    L2 -. "anycast, BGP" .-> L3
    L3 -. "caching, TTL" .-> L5
```

## What's in this repo

| Path | What it is |
|---|---|
| `Lessons/` | The notes in Markdown: readable and searchable on GitHub. **This is the source of truth.** |
| `LessonNN….pdf` | The same notes as printable PDFs |
| `Labs/` | Hands-on exercises, including a REST API you can run and break |
| `QuizSite/` | The flashcard web app (deployed to GitHub Pages) |
| `Scripts/BuildQuiz.py` | Builds the flashcards from every lesson's review questions |
| `StudyGuide.md` · `ConfusionsLog.md` | How to study · a running list of things that confused me |
| `SystemDesignTracker.xlsx` | Watch list of all 57 videos |
| `.github/` | PR checks, Pages deployment, issue/PR templates |

## Adding a new lesson

1. Create a branch: `git switch -c lesson-08-latency` (`main` is protected, so all changes go through pull requests).
2. Add `Lessons/Lesson08….md` (and the PDF). Keep the `## Review questions` / `## Answers` sections, with the same number of items.
3. Run `python3 Scripts/BuildQuiz.py` to refresh the flashcards.
4. Add a row to the table above, update the progress bar, commit, push, open a PR.
5. The **Check notes** workflow validates the lesson; once merged, the flashcard site redeploys automatically.
