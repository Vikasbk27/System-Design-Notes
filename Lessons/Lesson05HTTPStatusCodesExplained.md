# Lesson 5: HTTP Status Codes Explained

**Source:** ByteByteGo, *HTTP Status Codes Explained In 5 Minutes* (5:05) https://www.youtube.com/watch?v=qmpUfWN7hh4

## The one-sentence version

Every HTTP response starts with a **three-digit status code**, and the **first digit tells you who's responsible**: **2xx** it worked, **3xx** look somewhere else, **4xx the client** made a mistake, **5xx the server** failed. Reading them correctly is the fastest way to debug web apps, mobile apps and APIs.

## How this connects to earlier lessons

Lessons 1 to 4 got the request *to* the server: DNS found it, TCP connected, TLS secured it. This lesson is about the **first thing in the reply**.

```text
 Request:   GET /users/42 HTTP/1.1          Response:  HTTP/1.1 404 Not Found      ← status line
            Host: api.example.com                      Content-Type: application/json
            Authorization: Bearer abc...               {"error": "user not found"}
```

## Mental model: the five families at a glance

| Range | Meaning | Whose problem? | Video's vibe |
|---|---|---|---|
| ⚪ 1xx | Informational | Nobody's; just FYI | "The humble 100s" |
| 🟢 **2xx** | Success | Nobody's | "The server giving you a high five" |
| 🔵 **3xx** | Redirection | Nobody's; go elsewhere | "The web's traffic controllers" |
| 🟠 **4xx** | Client error | **Yours** (the caller) | "Hey, check what you sent me" |
| 🔴 **5xx** | Server error | **The server's** | "The server's cry for help" |

> ℹ️ **Debugging rule of thumb:** see a 4xx? Fix your **request**. See a 5xx? Check the **server** (logs, upstreams, load). This one split saves hours.

## Part 1: 🟢 2xx, success

| Code | Meaning | Example |
|---|---|---|
| 🟢 **200 OK** | Everything went well | GET a page or a list of users |
| 🟢 **201 Created** | Worked, **and something new was created** | POST to an API that adds a user profile: "Got your data, new profile is live!" |
| 🟢 **204 No Content** | Worked, but **nothing to send back** | DELETE some user data: done, empty body |

## Part 2: 🔵 3xx, redirection

| Code | Meaning | Example |
|---|---|---|
| 🔵 **301 Moved Permanently** | A forwarding address. The `Location` header gives the **new permanent URL** | Old domain moved to a new one; browsers and search engines update |
| 🔵 **302 Found** | **Temporary** redirect to a new `Location`; the original URL still works | Send users to a login page, then back |
| 🔵 **304 Not Modified** | "Has this changed since I cached it?" "Nope, you're good!" | Browser reuses its cached CSS/image: saves bandwidth and time |

```text
  Browser ── GET /logo.png  (If-None-Match: "v7") ──►  Server
  Browser ◄── 304 Not Modified  (no body)  ─────────   Server     → use cached copy
```

(Added: the "has it changed?" question is asked with headers like `If-None-Match` (ETag) or `If-Modified-Since`.)

## Part 3: 🟠 4xx, client errors ("hey, you goofed up")

| Code | Meaning | Analogy / fix |
|---|---|---|
| 🟠 **400 Bad Request** | "Uh, what is this?" The request doesn't make sense (malformed JSON, missing fields) | Check your request body and parameters |
| 🟠 **401 Unauthorized** | Missing or invalid **credentials**: the server doesn't know who you are | A locked room without the key. Send a valid auth token |
| 🟠 **403 Forbidden** | "I know you, but you can't come in here" | General ticket trying to sneak into VIP; a guest account calling admin features |
| 🟠 **404 Not Found** | The requested resource isn't there | Double-check routes and endpoints |
| 🟠 **429 Too Many Requests** | "Slow down!" You've hit a **rate limit** | Retry with **backoff** |

### 🟠 401 vs. 403: the most commonly confused pair

| | 🟠 401 Unauthorized | 🟠 403 Forbidden |
|---|---|---|
| **Server's view** | "**Who are you?**" | "I know who you are. **No.**" |
| **Really about** | **Authentication** (identity) missing or wrong | **Authorization** (permission) denied |
| **Will logging in help?** | Yes | No, you need more permissions |

> ℹ️ **Retries with backoff (added detail):** after a 429, wait before retrying and **double the wait each time** (1 s, 2 s, 4 s, 8 s…), often with a little random "jitter" so thousands of clients don't all retry at the same instant. Many servers also send a `Retry-After` header saying how long to wait.

## Part 4: 🔴 5xx, server errors

Something's wrong on the server side. These usually need deeper investigation and aren't obvious at first glance.

| Code | Meaning | First move |
|---|---|---|
| 🔴 **500 Internal Server Error** | Generic "something broke" (unhandled exception, bug) | Dig into the server logs |
| 🔴 **502 Bad Gateway** | A server acting as a **gateway/proxy** got no valid response from the server behind it | Is the app server up? Overloaded? Misconfigured? |
| 🔴 **503 Service Unavailable** | Server **can't handle requests right now**: maintenance or traffic overload | Scale up, wait, or finish maintenance |

### 🔴 502 vs. 503

```text
  502 Bad Gateway: problem BETWEEN servers
  Client ──► Nginx (reverse proxy) ──► App server
                  ▲                    ✗ crashed / garbage reply / timeout
                  └── returns 502 to the client

  503 Service Unavailable: problem is the server's CURRENT STATE
  Client ──► Server: "I'm up, but overloaded / in maintenance. Try later."
```

```mermaid
sequenceDiagram
    participant C as Client
    participant N as Nginx (reverse proxy)
    participant A as App server
    C->>N: Request
    N->>A: Forward request
    A--xN: Crashed / garbage reply / timeout
    N->>C: 502 Bad Gateway
```

| | 🔴 502 Bad Gateway | 🔴 503 Service Unavailable |
|---|---|---|
| **Origin** | Bad communication between servers (proxy ↔ upstream) | The server itself can't take requests right now |
| **Common causes** | Upstream overloaded, network glitch, misconfiguration | Planned maintenance, traffic overload |

> 💡 **System design link:** status codes are how the boxes in your diagrams **talk about failure**.
>
> - **Rate limiters** (a classic interview question) return **429**.
> - **Load balancers and reverse proxies** return **502** when backends die, and **health checks** use 2xx vs. 5xx to decide which servers get traffic.
> - **503** is used deliberately for **load shedding**: refusing some requests so the system survives a spike.
> - **304** is HTTP-level **caching**, the same idea as Lesson 3's DNS TTLs.
>
> As a rule, **retry 5xx and 429** (with backoff), but **don't retry most 4xx**: sending the same bad request again won't fix it.

## Part 5: ⚪ 1xx, informational

| Code | Meaning |
|---|---|
| ⚪ **101 Switching Protocols** | Server agrees to change protocol, e.g. upgrading an HTTP connection to a **WebSocket** (for chat, live updates) |

## Part 6: Pro tips for debugging status code issues

1. **Start with the basics:** check the request **headers and body**.
2. Make sure you're using the **correct HTTP method** (GET vs. POST vs. DELETE…).
3. Confirm the **endpoint URL**.
4. Use tools like **Postman** or **Insomnia** to send test requests and inspect responses. (Added: `curl -i` shows the status line and headers from the terminal; your browser's DevTools Network tab shows the code for every request.)
5. **Check the server logs** if you have access.

## The three questions

| Question | Answer |
|---|---|
| **What problem does it solve?** | Gives every response a compact, standard, machine-readable outcome, so clients, proxies and humans instantly know whether it worked, and if not, whose fault it is. |
| **How does it work, roughly?** | A three-digit code in the response's status line; the first digit is the class (1 info, 2 success, 3 redirect, 4 client error, 5 server error), the rest is the specific case. |
| **What's the trade-off?** | Codes are coarse: one number can't explain everything (a 500 just says "something broke"), so you still need error bodies and logs. APIs also misuse them (e.g. 200 with an error inside), which breaks client logic. |

## Cheat sheet

| Code | Name | Remember it as |
|---|---|---|
| ⚪ **101** | Switching Protocols | Upgrading to WebSocket |
| 🟢 **200** | OK | High five |
| 🟢 **201** | Created | New thing is live |
| 🟢 **204** | No Content | Done, nothing to say (DELETE) |
| 🔵 **301** | Moved Permanently | Forwarding address, forever |
| 🔵 **302** | Found | Temporary detour |
| 🔵 **304** | Not Modified | Your cached copy is fine |
| 🟠 **400** | Bad Request | "Uh, what is this?" |
| 🟠 **401** | Unauthorized | No key: who are you? |
| 🟠 **403** | Forbidden | Not in the VIP section |
| 🟠 **404** | Not Found | Wrong route |
| 🟠 **429** | Too Many Requests | Slow down, back off |
| 🔴 **500** | Internal Server Error | Cry for help: read the logs |
| 🔴 **502** | Bad Gateway | Proxy couldn't reach the app |
| 🔴 **503** | Service Unavailable | Busy or under maintenance |

## Review questions

1. What does the first digit of a status code tell you? Name all five classes.
2. Your API creates a new order. Which success code should it return? What about after deleting an order?
3. A logged-in guest user calls an admin-only endpoint. 401 or 403? Why?
4. Your client receives 429. What should it do?
5. Users see 502 from your site, which runs Nginx in front of a Node.js app. Where do you look first?
6. How is 503 different from 502?
7. Explain how 304 saves bandwidth. Which earlier lesson used a similar idea?
8. Which of these should a client automatically retry: 400, 404, 429, 503? Why?

## Answers

1. Who's responsible / what kind of outcome: 1xx informational, 2xx success, 3xx redirection, 4xx client error, 5xx server error.
2. 201 Created for the new order; 204 No Content after a successful delete.
3. 403. The server knows who the user is (authenticated) but they lack permission (authorization). 401 would mean the server doesn't know who they are.
4. Stop hammering the server: wait and retry with exponential backoff (plus jitter), honouring `Retry-After` if present.
5. The Node.js app server behind Nginx: is it running, overloaded, timing out, or is the proxy misconfigured? Check both sets of logs.
6. 502 means a proxy/gateway got a bad or no response from the server behind it (communication problem). 503 means the server itself is up but can't take requests right now (maintenance, overload).
7. The browser asks whether its cached copy has changed; if not, the server sends a tiny 304 with no body instead of the whole file. Lesson 3's DNS caching with TTLs follows the same "reuse what you have" idea.
8. 429 and 503, with backoff, because they're temporary. 400 and 404 won't change on retry; the request itself must be fixed.

Next up: APIs Explained in 6 Minutes.
