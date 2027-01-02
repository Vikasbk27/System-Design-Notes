# How to study these notes

Re-watching and re-reading *feel* productive but stick poorly. What works is making your brain **pull information out**, not just put it in. These techniques have strong evidence behind them.

## The six techniques

| Technique | What it means | How to do it with this repo |
|---|---|---|
| **1. Active recall** | Test yourself instead of re-reading | Answer each lesson's **Review questions** *before* looking at the answers. Use the [flashcard site](https://vikasbk27.github.io/System-Design-Notes/). |
| **2. Spaced repetition** | Review just before you'd forget | Flashcards → **"Due today"** mode. It schedules each card for you (1 → 3 → 7 → 16 → 35 days). |
| **3. Feynman technique** | Explain it simply; stumbling = a gap | Explain a lesson out loud in 5 minutes with no jargon. Where you get stuck, re-read that part. |
| **4. Draw from memory** | Redraw diagrams without looking | Blank page: redraw the DNS lookup, the TLS handshake, the 502 diagram. Compare with the notes. |
| **5. Connect ideas** | Link new facts to old ones | Each lesson's *"How this connects"* section. Keep asking *"why was it designed this way?"* |
| **6. Learn by doing** | Experiment with the real thing | Do the lesson's [lab](Labs/README.md). Predict first, then run. |

Plus **interleaving**: when reviewing, mix lessons (the flashcards shuffle across lessons by default). Telling apart "is this a DNS, TLS or HTTP problem?" is the skill system design needs.

## Routine for each new video (~45 min)

| Step | Time | What |
|---|---|---|
| 1. Watch | 5–10 min | Watch once, actively, no notes |
| 2. Brain dump | 5 min | Close everything. Write or say all you remember |
| 3. Read | 10 min | Read the lesson notes and spot what you missed |
| 4. Draw | 5 min | Redraw the main diagram from memory |
| 5. Quiz | 5 min | Review questions, no peeking |
| 6. Lab | 10–20 min | Do the lab (optional but powerful) |
| 7. Log | 1 min | Add anything confusing to [ConfusionsLog.md](ConfusionsLog.md) |

**Steps 2, 4 and 5 are where the learning happens.** Steps 1 and 3 just load the material.

## Daily (~5–10 min)
- Flashcards → **Due today**. That's it. Short and daily beats long and weekly.
- Start each new-lesson session by reviewing the previous lesson first (a free recall warm-up).
- Stop while you still want to continue; it makes coming back easier.

## After each stage: a mini design challenge
Without notes, explain end-to-end what happens when you run:

```text
GET https://api.shop.com/v1/products?limit=20
```

Cover: DNS lookup (3), TCP + TLS (1, 4), the request format and pagination (6, 7), which status codes could come back and why (5), and where caching happens (3, 5). If you can do this smoothly, **Step 1 · How the web works** is done.

## Study with a friend
- Take turns: one explains a lesson in 5 minutes, the other asks "why?" until it breaks.
- Ask and answer questions as GitHub **Issues** (the template asks for your own guess first, on purpose).
- Review each other's pull requests. Reviewing is a core engineering skill.
