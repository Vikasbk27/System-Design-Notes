# Labs: learn by doing

Reading notes builds familiarity; **doing** builds understanding. Each lab is a short hands-on exercise (10–30 min) that lets you *see* a lesson's ideas on your own machine.

**How to do a lab:**
1. **Predict first.** Each lab asks you to guess the result before running anything. Write your guess down. Being wrong and then seeing why is where the learning happens.
2. **Run it** and fill in the results table (edit the file, or keep a copy in your own notebook).
3. **Answer the questions** at the end without looking at the notes, then check.

| Lab | Lesson | What you'll do | Tools |
|---|---|---|---|
| [Lab 01](Lab01WhatHappensWhenYouTypeAURL.md) | 1 · Typing a URL | Time each phase of a real page load: DNS, TCP, TLS, first byte | Browser DevTools, `curl` |
| [Lab 02](Lab02HowTheInternetWorks.md) | 2 · How the internet works | Trace the routers your packets hop through | `tracepath`, `mtr`, `ip` |
| [Lab 03](Lab03DNS.md) | 3 · DNS | Walk the DNS hierarchy yourself and watch TTLs count down | `dig` |
| [Lab 04](Lab04HTTPS.md) | 4 · HTTP vs HTTPS | Watch a TLS handshake and inspect a real certificate | `curl -v`, `openssl` |
| [Lab 05](Lab05StatusCodes.md) | 5 · Status codes | Collect real 301, 304, 404 and more from live sites | `curl -I` |
| [Lab 06](Lab06PublicAPI.md) | 6 · APIs | Use a real public API: rate limits, pagination, ETags | `curl`, GitHub API |
| [Lab 07](Lab07NotesAPI/README.md) | 7 · REST | **Run and break your own REST API** (201, 204, 304, 404, 429, 500…) | Python, FastAPI |

All commands are for Linux/macOS terminals. On Windows, use WSL or Git Bash.
