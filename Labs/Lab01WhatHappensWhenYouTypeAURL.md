# Lab 01: Time a real page load

**Lesson:** [1 · What happens when you type a URL](../Lessons/Lesson01WhatHappensWhenYouTypeAURL.md) · **Time:** ~15 min

Lesson 1 says a page load is DNS lookup → TCP connection → (TLS) → HTTP request → response. Here you'll measure each step.

## Predict first ✍️
Before running anything, guess which phase takes the longest for `https://www.wikipedia.org`: DNS, TCP connect, TLS handshake, or waiting for the server's first byte?

My guess: ____________

## Part A: Measure with curl
`curl -w` prints timing for each phase (in seconds, cumulative from the start):

```bash
curl -s -o /dev/null -w "DNS lookup:    %{time_namelookup}s\nTCP connect:   %{time_connect}s\nTLS handshake: %{time_appconnect}s\nFirst byte:    %{time_starttransfer}s\nTotal:         %{time_total}s\n" https://www.wikipedia.org
```

Run it **twice in a row**. Then try a site far away from you (e.g. `https://www.abc.net.au`).

| Run | DNS | TCP | TLS | First byte | Total |
|---|---|---|---|---|---|
| wikipedia, 1st | | | | | |
| wikipedia, 2nd | | | | | |
| far-away site | | | | | |

> ℹ️ **Reading the numbers:** they're cumulative. TCP connect time alone = `time_connect − time_namelookup`; TLS alone = `time_appconnect − time_connect`.

## Part B: See it in the browser
1. Open Chrome/Firefox **DevTools** (`F12`) → **Network** tab → tick **Disable cache**.
2. Load `https://www.wikipedia.org`.
3. Click the first request (the document) → **Timing** tab. You'll see *DNS Lookup*, *Initial connection*, *SSL*, *Waiting for server response (TTFB)*, *Content Download*.
4. Look at the **Headers** tab: find the **status code**, `content-type`, and the request **method**.

## Questions
1. Was the 2nd curl run's DNS time smaller than the 1st? Which lesson explains why?
2. Which phase was the biggest? Did your prediction hold?
3. Why is the TLS handshake roughly as long as (or longer than) the TCP connect? (Hint: round trips, Lesson 4.)
4. Why did the far-away site have a bigger TCP connect time, even though the page might be small?

<details><summary>Answers</summary>

1. Usually yes. The answer got cached (OS/resolver cache, Lesson 3).
2. Often TTFB (server work) or TLS; it depends on the site and network.
3. TLS needs its own round trip(s) on top of TCP's handshake, plus crypto work.
4. Distance = latency. Every round trip has to physically travel further, and connection setup needs several round trips.
</details>
