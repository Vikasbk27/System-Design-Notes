# Lab 05: Collect real status codes from the wild

**Lesson:** [5 · HTTP status codes](../Lessons/Lesson05HTTPStatusCodesExplained.md) · **Time:** ~15 min

`curl -I` sends a request and shows only the **status line and headers**. Perfect for status-code hunting.

## Predict first ✍️
For each command below, **write the status code you expect before running it.**

| # | Command | My prediction | Actual |
|---|---|---|---|
| 1 | `curl -sI https://github.com \| head -1` | | |
| 2 | `curl -sI http://github.com \| head -1` | | |
| 3 | `curl -sI https://github.com/this-page-does-not-exist-12345 \| head -1` | | |
| 4 | `curl -sI https://api.github.com/user \| head -1` | | |
| 5 | `curl -sI -X DELETE https://api.github.com/repos/Vikasbk27/System-Design-Notes \| head -1` | | |
| 6 | `curl -sI https://google.com \| head -1` | | |

## Part A: Follow a redirect
```bash
curl -sI http://google.com | grep -iE "^HTTP|^location"
curl -sIL http://google.com | grep -iE "^HTTP|^location"    # -L follows the redirects
```
How many hops until you reach a 200? Are they 301 (permanent) or 302 (temporary)?

## Part B: Make a 304 happen
```bash
curl -sI https://api.github.com/repos/Vikasbk27/System-Design-Notes | grep -i etag
# copy the ETag value, including the quotes, then:
curl -sI https://api.github.com/repos/Vikasbk27/System-Design-Notes -H 'If-None-Match: "PASTE_ETAG_HERE"' | head -1
```
You asked "has it changed since this version?" and the server said **304 Not Modified**, with no body.

## Part C: The rest, on your own server
The remaining codes (201, 204, 429, 500…) are hard to trigger safely on other people's servers. [Lab 07](Lab07NotesAPI/README.md) runs your own API where you can trigger every one of them.

## Questions
1. Why did #4 give 401 and not 403? Would logging in help?
2. Why did #5 not delete your repo? Which code did you get, and what does it mean?
3. In Part A, why might a site use a 301 from `http://` but a 302 somewhere else?
4. What's in a 304 response body, and why is that the point?

<details><summary>Answers</summary>

1. You sent no credentials, so the server doesn't know who you are (authentication missing). Yes, with a valid token you'd get 200.
2. You weren't authenticated: 401 (GitHub's API may also answer 404 for resources you can't access, to avoid revealing they exist). Without a valid token and permission, nothing happens.
3. HTTP → HTTPS is forever (301); temporary detours (login pages, regional sites, A/B tests) use 302.
4. Nothing. The client reuses its cached copy, saving bandwidth and time.
</details>
