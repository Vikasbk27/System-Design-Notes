# Lesson 6: APIs Explained (the API Roadmap)

**Source:** ByteByteGo, *APIs Explained in 6 Minutes!* (6:40, includes a ~1 min sponsor segment, skipped here) https://www.youtube.com/watch?v=hltLrjabkiY

## The one-sentence version

An **API** (Application Programming Interface) is a **set of rules that lets two pieces of software talk to each other**. This video is a **roadmap**: it names everything you'll meet around APIs, from **types** and **styles** (REST, GraphQL, gRPC…) to **security**, **documentation**, **performance**, **gateways**, **frameworks** and **integration patterns**. Think of it as a map, not the territory: later lessons go deep on each stop.

## How this connects to earlier lessons

Lessons 1 to 5 covered **how a request travels**: DNS, TCP, TLS, HTTP and status codes. An API is **what the request says and what the server agrees to answer**. Most web APIs ride on exactly that HTTP stack.

```text
 Lessons 1-4:  the road        →  DNS, TCP, TLS, HTTP
 Lesson 5:     the reply code  →  200, 404, 429, 503...
 Lesson 6:     the contract    →  "send me THIS, I'll reply with THAT" = an API
```

## Mental model: a restaurant menu

| API idea | Restaurant |
|---|---|
| API | The **menu**: what you can order and what you'll get. You never enter the kitchen |
| Client / server | Customer / kitchen |
| Request / response | Your order / the dish |
| Authentication | Showing your reservation or membership card |
| Rate limiting | "Max 3 orders per table per 10 minutes" |
| API gateway | The **waiter** at the door: checks you in, takes every order, routes it to the right station |
| Documentation | The menu's descriptions and allergy notes |
| Versioning | "Menu v2" launched while v1 is still honoured for a while |

## The roadmap at a glance

```text
  1. Basics ──► 2. Styles ──► 3. REST terms ──► 4. Security ──► 5. Docs
                                                                  │
  10. Design patterns ◄── 9. Frameworks ◄── 8. Gateways ◄── 7. Performance ◄── 6. Features
```

## Stop 1: Three types of API (who can use it?)

| Type | Who can use it | Example |
|---|---|---|
| Public | Anyone (often with a free API key) | Twitter/X, weather services |
| Private | Only inside one organization, connecting its own systems | Your company's order service calling its billing service |
| Partner | Specific business partners with proper credentials | An airline sharing seat availability with a travel site |

## Stop 2: Architectural styles (how does it talk?)

| Style | Key idea | Best for |
|---|---|---|
| REST | Most common. Resource-based URLs (`/products/42`), HTTP methods, **stateless** | Most web and mobile backends (Lesson 7 goes deep) |
| GraphQL | Client asks for **exactly the fields it needs** in **one request** | Complex UIs pulling data from many places |
| gRPC | **Protocol Buffers** (compact binary) over **HTTP/2**; very fast | Service-to-service (microservice) calls |
| SOAP | Formal, strict, **XML**-based protocol | Older enterprise systems (banks, government) |
| WebSocket | **Real-time, two-way** communication over a **persistent connection** | Chat, live dashboards, multiplayer games |

> ℹ️ **Callback to Lesson 5:** a WebSocket starts life as a normal HTTP request that gets the reply **101 Switching Protocols**. After that, the connection stays open and both sides can send at any time.

### Request/response vs. persistent connection

```text
  REST / GraphQL / gRPC (request → response, then done)
  Client ── request ──►  Server
  Client ◄── response ── Server

  WebSocket (connection stays open; either side can speak anytime)
  Client ◄═════════════════════►  Server
          "new message!"  "typing..."  "price = 101.5"
```

## Stop 3: Core REST terminology

| Term | What it does |
|---|---|
| HTTP methods | `POST` create · `GET` read · `PUT` update · `DELETE` remove |
| Status codes | Tell the result of each request (all of Lesson 5) |
| Headers | Extra context on a request/response: content type, auth token, caching hints |
| Cookies | Small data the browser stores and sends back, used to **maintain state** across requests (e.g. staying logged in) |

## Stop 4: Security, i.e. who are you?

| Method | How it works | Notes |
|---|---|---|
| Basic Auth | Username + password, just **encoded** (base64, *not* encrypted), sent with every request | Outdated, not recommended for modern APIs |
| Token-based | Log in once, get a **temporary access token**, send it with each request | Tokens can be **revoked** |
| JWT | JSON Web Token: a token that **carries user data inside it**, **digitally signed** so it can't be forged | Server can verify it without a database lookup |
| OAuth | The standard for **delegated authorization** across services | "Sign in with Google"; an app gets limited access without your password |
| Session-based | Server **stores the user's state** and gives the browser a session ID cookie | Traditional web apps |

> ℹ️ **Session vs. token, the key difference (added):** with sessions, the **server remembers you** (state lives on the server). With tokens/JWTs, **you carry proof of who you are** on every request, so the server can stay **stateless**. Stateless servers are much easier to scale (Lesson 7).

## Stop 5: Documentation

- **OpenAPI specification** (and **Swagger** tools) define a **standard API contract** that both humans and machines can read. Tools can generate docs, client code and tests from it.
- **Postman** enables collaborative testing and development.
- Clear docs drive **adoption** and correct use. An API nobody understands doesn't get used.

## Stop 6: Features of a modern, usable API

| Feature | What it means | Example |
|---|---|---|
| Pagination | Return large results in **manageable chunks** | `GET /orders?limit=20&offset=40` |
| Parameters | Input via **URL path**, **query string** or **request body** | Path `/users/42` · query `?sort=new` · JSON body |
| Idempotency | Repeating the same request has the **same effect as doing it once**, so it's safe to **retry** | Retrying "charge $10" must not charge $20 |
| Versioning | Evolve the API **without breaking existing clients** | `/v1/products` → `/v2/products` |

## Stop 7: Performance

| Practice | Why |
|---|---|
| Caching | Reduce server load and speed up responses (like Lesson 3's DNS caching and Lesson 5's 304) |
| Rate limiting | Protect against abuse (returns **429**) |
| Load balancing | Spread traffic across many servers |
| Efficient pagination | Never send 1 million rows at once |
| Database indexing | Faster queries for frequently accessed data |
| Scaling | **Vertical** = a bigger server (simple, has a ceiling). **Horizontal** = more servers (near-unlimited, but more complex to design) |
| Performance testing | Test under realistic load to ensure reliability |

```text
  Vertical scaling                 Horizontal scaling
  ┌──────────┐                     ┌────┐ ┌────┐ ┌────┐ ┌────┐
  │          │                     │ S1 │ │ S2 │ │ S3 │ │ S4 │ ...
  │  BIGGER  │                     └────┘ └────┘ └────┘ └────┘
  │  SERVER  │                       ▲ traffic split by a load balancer
  └──────────┘
```

## Stop 8: API gateways

A **single, central entry point** for all API traffic. It handles cross-cutting jobs so each service doesn't have to:

```text
                          ┌──────────────────────┐      ┌─────────────────┐
  Mobile app ──┐          │     API GATEWAY      │ ───► │  User service   │
  Web app   ───┼────────► │  routing · auth      │ ───► │  Order service  │
  Partner   ───┘          │  rate limit · logs   │ ───► │  Payment service│
                          └──────────────────────┘      └─────────────────┘
```

```mermaid
flowchart LR
    mobile[Mobile app] --> gw
    web[Web app] --> gw
    partner[Partner] --> gw
    gw["API Gateway<br/>routing, auth,<br/>rate limit, logs"] --> users[User service]
    gw --> orders[Order service]
    gw --> payments[Payment service]
```

| Option | Known for |
|---|---|
| AWS API Gateway | Cloud-native apps on AWS |
| Kong | Open-source flexibility |
| Apigee (Google) | Enterprise-grade API management |

## Stop 9: Frameworks for building APIs

| Framework | Language | Known for |
|---|---|---|
| Express.js | Node.js | Lightweight, minimal |
| Spring Boot | Java | Robust, big ecosystem |
| Flask / Django | Python | Widely used; Flask is small, Django is "batteries included" |
| FastAPI | Python | High performance, auto-generated OpenAPI docs |

## Stop 10: APIs in system design patterns

| Pattern | What it is | Example |
|---|---|---|
| Synchronous | Caller **waits** for an immediate response | Login, checking a balance |
| Asynchronous | Long tasks run **in the background**; the user isn't kept waiting | "Your video is processing, we'll notify you" |
| Webhooks | Event-driven: **the server calls you** when something happens | Stripe calls your URL when a payment succeeds |
| Batch processing | Handle large data volumes in bulk | Nightly report over all of today's orders |
| Message queues | **Reliable delivery** between systems via a buffer | Order service → queue → email service |

```text
  Polling (you keep asking)                 Webhook (they tell you)
  You ── "paid yet?" ──► Stripe   ✗ no      You ◄── POST /webhook "paid!" ── Stripe
  You ── "paid yet?" ──► Stripe   ✗ no
  You ── "paid yet?" ──► Stripe   ✓ yes     (one call, exactly when it happens)
```

> 💡 **System design link:** this lesson is basically the **vocabulary of system design interviews**. When you design "a URL shortener" or "a chat app", you'll pick an **API style** (REST vs. WebSocket), draw an **API gateway** and **load balancer**, add **rate limiting** and **caching**, choose **sync vs. async**, and put a **message queue** between services. Every one of those boxes was on this roadmap.

## The three questions

| Question | Answer |
|---|---|
| What problem does it solve? | Lets separate pieces of software (apps, services, companies) work together through a clear contract, without knowing each other's internals. |
| How does it work, roughly? | A client sends a request in an agreed format (REST, GraphQL, gRPC…), proves its identity (tokens, OAuth), and the server replies. Gateways, caching, rate limits and load balancers surround it to keep it secure and fast. |
| What's the trade-off? | Every style trades something: REST is simple but can over- or under-fetch; GraphQL is flexible but more complex to build; gRPC is fast but less browser-friendly; WebSockets are real-time but hold connections open. A public API is also a promise: once clients depend on it, changing it is hard (hence versioning). |

## Key terms

| Term | Simple meaning |
|---|---|
| API | Rules that let two pieces of software talk. |
| Public / private / partner API | Open to anyone / internal only / shared with specific partners. |
| REST | Resource-based, stateless API style over HTTP; the most common. |
| GraphQL | Client requests exactly the fields it needs in one query. |
| gRPC / Protocol Buffers | Fast binary RPC over HTTP/2 / its compact data format. |
| SOAP | Older, strict XML-based protocol. |
| WebSocket | Persistent, two-way, real-time connection. |
| JWT | Signed token that carries user info inside it. |
| OAuth | Standard for letting one app access another on your behalf. |
| OpenAPI / Swagger | Standard format and tools for describing an API contract. |
| Pagination | Returning big results in pages. |
| Idempotency | Repeating a request has the same effect as sending it once. |
| Versioning | Keeping old API versions working while releasing new ones. |
| Vertical / horizontal scaling | Bigger machine / more machines. |
| API gateway | Front door for all API traffic: routing, auth, rate limits, monitoring. |
| Webhook | The server calls your URL when an event happens. |
| Message queue | Buffer that reliably passes messages between systems. |

## Review questions

1. Define an API in one sentence, and name the three types by who can use them.
2. You're building a live chat app. Which API style fits the message stream, and why?
3. Your mobile screen needs data from users, posts and comments, and REST forces 3 calls. Which style solves this?
4. Which style would you pick for fast communication between internal microservices?
5. Why is Basic Auth discouraged? How does a JWT differ from a session?
6. What is idempotency, and why does it matter for retries (remember 429/503 from Lesson 5)?
7. Vertical vs. horizontal scaling: give one advantage of each.
8. List four jobs an API gateway handles.
9. Your app must react when a customer's payment succeeds at Stripe. Polling or webhook? Why?

## Answers

1. A set of rules letting software systems communicate. Public (anyone), private (internal), partner (specific partners with credentials).
2. WebSocket: a persistent, two-way connection lets messages arrive instantly in both directions without repeated requests.
3. GraphQL: one request asking for exactly the fields needed from all three.
4. gRPC: Protocol Buffers over HTTP/2 make it compact and fast.
5. Basic Auth sends the (only encoded, not encrypted) password with every request. A session keeps user state on the server; a JWT carries signed user data in the token itself, so the server can stay stateless.
6. Repeating a request has the same effect as sending it once. After a 429 or 503 the client will retry, and idempotency guarantees the retry doesn't, say, create two orders.
7. Vertical: simple, with no code changes. Horizontal: can keep growing and survives a single server failing.
8. Request routing, authentication, rate limiting, monitoring.
9. Webhook: Stripe calls you once, exactly when it happens. Polling wastes requests and adds delay.

Next up: What Is REST API?
