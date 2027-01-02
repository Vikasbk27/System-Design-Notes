# Lab 07: Run and break your own REST API

**Lessons:** [5 · Status codes](../../Lessons/Lesson05HTTPStatusCodesExplained.md), [6 · APIs](../../Lessons/Lesson06APIsExplained.md), [7 · REST](../../Lessons/Lesson07WhatIsRESTAPI.md) · **Time:** ~30 min

[`Main.py`](Main.py) is a ~150-line **Notes API** built with FastAPI. It's the answer to Lesson 7's last review question, and it lets you trigger every status code from Lesson 5 yourself.

## Setup
```bash
cd Labs/Lab07NotesAPI
python3 -m venv .venv && source .venv/bin/activate
pip install -r Requirements.txt
uvicorn Main:app --reload
```
Leave it running and open a **second terminal** for the commands below. Also open **http://127.0.0.1:8000/docs**: FastAPI generates interactive **OpenAPI/Swagger** docs automatically (Lesson 6, Stop 5). You can try every endpoint from there too.

## The endpoints
| Method | URI | Does | Success code |
|---|---|---|---|
| POST | `/v1/notes` | create a note | 201 Created (+ `Location` header) |
| GET | `/v1/notes?limit=5&offset=0` | list notes, paginated | 200 |
| GET | `/v1/notes/{noteId}` | read one note (+ `ETag`) | 200, or 304 |
| PUT | `/v1/notes/{noteId}` | replace a note | 200 |
| DELETE | `/v1/notes/{noteId}` | delete a note | 204 No Content |
| GET | `/v1/boom` | crash on purpose | 500 😈 |

## Missions
**Predict the status code before each command**, then run it. `-i` shows the status line and headers.

```bash
API=http://127.0.0.1:8000/v1
```

**1. Create (expect 201).** Look for the `Location` header:
```bash
curl -i -X POST $API/notes -H "Content-Type: application/json" -d '{"title":"TTL","body":"How long a DNS answer may be cached"}'
```

**2. Idempotency, i.e. the "Pay button" problem.** Send the same POST twice *with* a key, then twice *without*:
```bash
curl -s -X POST $API/notes -H "Content-Type: application/json" -H "Idempotency-Key: abc-123" -d '{"title":"retry me"}'
curl -s -X POST $API/notes -H "Content-Type: application/json" -H "Idempotency-Key: abc-123" -d '{"title":"retry me"}'
curl -s -X POST $API/notes -H "Content-Type: application/json" -d '{"title":"no key"}'
curl -s -X POST $API/notes -H "Content-Type: application/json" -d '{"title":"no key"}'
curl -s "$API/notes?limit=50"
```
How many "retry me" notes exist? How many "no key"?

**3. Pagination.** Create a few more notes, then:
```bash
curl -s "$API/notes"                    # defaults: limit=5, offset=0
curl -s "$API/notes?limit=2&offset=2"
curl -i "$API/notes?limit=500"          # over the max: what happens?
```

**4. 304 Not Modified.** Copy the `etag` value from the first response:
```bash
curl -i $API/notes/1
curl -i $API/notes/1 -H 'If-None-Match: "PASTE_ETAG_HERE"'
```
Now `PUT` a change and repeat the second command. Still 304?
```bash
curl -i -X PUT $API/notes/1 -H "Content-Type: application/json" -d '{"title":"TTL (edited)"}'
```

**5. Delete (expect 204), then delete again (expect 404).**
```bash
curl -i -X DELETE $API/notes/1
curl -i -X DELETE $API/notes/1
```
Is DELETE idempotent even though the second call returns 404? (Hint: compare the server's *state*.)

**6. Client errors.**
```bash
curl -i -X POST $API/notes -H "Content-Type: application/json" -d '{"title":""}'   # empty title
curl -i -X POST $API/notes -H "Content-Type: application/json" -d 'not json'
curl -i $API/notes/abc
```
> ℹ️ FastAPI answers invalid input with **422 Unprocessable Content** (not covered in Lesson 5): "I understood your JSON, but the values are invalid." It's a 4xx, so the fault is on the client side.

**7. Server error.** Watch the **server terminal** too:
```bash
curl -i $API/boom
```
The client only sees a vague `500`; the real clue (the traceback) is in the server logs. Lesson 5's advice: "dig into logs."

**8. Rate limiting.** The API allows 20 requests per 10 seconds per client:
```bash
for i in $(seq 25); do curl -s -o /dev/null -w "%{http_code} " $API/notes; done; echo
curl -i $API/notes | grep -iE "^HTTP|retry-after"
```
When does it switch to 429? What does `Retry-After` tell a well-behaved client?

## Stretch goals (edit `Main.py`)
- Add `PATCH /v1/notes/{noteId}` that updates only the fields you send.
- Add a `/v2/notes` where each note also has a `createdAt` timestamp, while `/v1` keeps working unchanged (versioning).
- Add `?search=` to the list endpoint.
- Make the rate limiter return `X-RateLimit-Remaining`, like GitHub does (Lab 06).

## Questions
1. Which missions showed that this API is **stateless** between requests? (Careful: the *notes* are state, but does the server remember *you*?)
2. Why does mission 2 matter for a real payments API?
3. Why return `Location` with a 201?
4. If you ran 3 copies of this server behind a load balancer, what would break? (Hint: where are notes and idempotency keys stored?)

<details><summary>Answers</summary>

1. All of them: no login session, every request carries everything needed. The notes are *resource* state (data), which is fine; REST's statelessness is about not keeping per-client *session* state.
2. A retried "charge the card" request must not charge twice. The idempotency key makes retries (after timeouts, 429s, 503s) safe.
3. It tells the client the URI of the new resource, so it doesn't have to guess or search.
4. Each copy keeps notes, idempotency keys and rate-limit counters **in its own memory**, so copies would disagree. Real systems move that state to a shared database/cache (e.g. Redis). This is exactly why "stateless servers + shared data store" is the standard design.
</details>
