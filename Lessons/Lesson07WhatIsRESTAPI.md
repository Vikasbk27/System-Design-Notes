# Lesson 7: What Is a REST API?

**Source:** ByteByteGo, *What Is REST API? Examples And How To Use It: Crash Course System Design #3* (5:20) https://www.youtube.com/watch?v=-mN3VyJuCjM

## The one-sentence version

**REST** (REpresentational State Transfer) is the most common **set of rules** for building web APIs. You organize your data as **resources** with **noun-based URLs** (`/products/42`), act on them with **HTTP verbs** (POST, GET, PUT, DELETE = **CRUD**), reply with proper **status codes** and usually **JSON**, and keep every request **stateless**. That simplicity is why it's everywhere.

## How this connects to earlier lessons

Lesson 6 listed REST as one of five API styles and called it the most common. This lesson zooms in on it. Almost everything here reuses earlier pieces: the request and response are **HTTP** (Lesson 1), secured by **HTTPS** (Lesson 4), and answered with **status codes** (Lesson 5).

```text
 Lesson 6:  the API map                →  REST, GraphQL, gRPC, SOAP, WebSocket
 Lesson 7:  REST, up close             →  resources + verbs + status codes + stateless
```

## Mental model: a library's catalogue desk

| REST | Library |
|---|---|
| Resource | A **thing** the library holds: a book, a member, a loan |
| URI | The thing's **shelf address**: `/books/42` |
| HTTP verb | What you want done: add a book, look one up, update its record, remove it |
| Status code | The librarian's answer: "here it is" (200), "no such book" (404), "system's down" (503) |
| Stateless | The librarian **doesn't remember you**: every request must include everything needed (your card, the book ID) |
| Pagination | "Here are the first 20 results; ask for the next 20" |
| Versioning | A new catalogue system, with the old one kept running until everyone switches |

## Part 1: What REST is (and isn't)

- **API** = a way for two computers to talk to each other (Lesson 6).
- **REST** = the common API standard most **mobile and web apps** use to talk to their servers.
- REST is **not a formal specification**; it's a **set of rules/conventions**. It has been the standard for web APIs since the early 2000s.
- An API that follows these rules is called **RESTful**. Real examples: **Twilio**, **Stripe**, **Google Maps**.

## Part 2: Resources and URIs, use nouns, not verbs

A RESTful API organizes **resources** into unique **URIs** (Uniform Resource Identifiers). Each URI identifies one type of thing on the server. **Group by noun, not verb**, because the HTTP method already says what you're doing.

| ✓ RESTful (nouns) | ✗ Not RESTful (verbs in the URL) |
|---|---|
| `GET /products` | `GET /getAllProducts` |
| `GET /products/42` | `GET /getProductById?id=42` |
| `POST /products` | `POST /createProduct` |
| `DELETE /products/42` | `POST /deleteProduct/42` |
| `GET /users/7/orders` (added: nested resources) | `GET /getOrdersForUser?user=7` |

## Part 3: The request, i.e. verb + URI + optional body

```text
  POST /v1/products HTTP/1.1            ← HTTP verb + URI (the resource)
  Host: api.shop.com
  Content-Type: application/json        ← headers
  Authorization: Bearer eyJhbGci...

  { "name": "Desk lamp", "price": 25 }  ← optional body, usually JSON
```

### HTTP verbs = CRUD

| Verb | CRUD | Meaning | Example |
|---|---|---|---|
| POST | Create | Create a new resource | `POST /products` |
| GET | Read | Read data about an existing resource | `GET /products/42` |
| PUT | Update | Update an existing resource | `PUT /products/42` |
| DELETE | Delete | Remove an existing resource | `DELETE /products/42` |

(Added: there's also `PATCH` for a *partial* update, e.g. changing only the price, whereas `PUT` traditionally replaces the whole resource.)

## Part 4: The response, i.e. status code + optional body

```text
  HTTP/1.1 201 Created                  ← status code first: what happened
  Content-Type: application/json
  Location: /v1/products/43

  { "id": 43, "name": "Desk lamp", "price": 25 }   ← optional body, usually JSON
```

A **well-implemented** RESTful API returns **proper status codes** (all of Lesson 5):

| Range | Meaning | Example from the video |
|---|---|---|
| 2xx | Request succeeded | 200 OK, 201 Created |
| 4xx | Something was wrong with **our request** | Incorrect syntax → 400 |
| 5xx | Something went wrong **on the server** | Service unavailable → 503 |

## Part 5: Retries and idempotency

A well-behaved client **could choose** to retry a failed request that got a **5xx**. "Could," because some actions are **not idempotent** and need extra care.

> ℹ️ **Idempotent** = making **multiple identical requests** has the **same effect as making one**.

| Verb | Idempotent? | Why (added detail) |
|---|---|---|
| GET | Yes | Reading 5 times changes nothing |
| PUT | Yes | "Set price to 25" five times leaves price = 25 |
| DELETE | Yes | After the first delete it's gone; repeats don't delete more (they may return 404, but the *state* is the same) |
| POST | No | "Create an order" five times → **five orders** |

```text
  Client ── POST /orders ──► Server   creates order #1 ... but the reply is lost (timeout)
  Client ── POST /orders ──► Server   retry → creates order #2  ✗ duplicate!

  Fix (added): send an Idempotency-Key header (e.g. "abc-123").
  The server sees the same key twice and returns order #1 instead of making #2.
  Stripe's API works exactly this way.
```

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: POST /orders  Idempotency-Key abc-123
    S-->>C: 201 Created order 1 (reply lost, timeout)
    C->>S: retry POST /orders  Idempotency-Key abc-123
    Note over S: same key seen before
    S-->>C: 201 order 1 again, no duplicate
```

## Part 6: Stateless, REST's most important property

A REST implementation should be **stateless**: the two parties **don't store any information about each other**, and **every request/response cycle is independent** of all others.

```text
  Stateful (server remembers)          Stateless (each request is complete)
  Req 1 → Server A: "I'm Vikas"        Req 1 → any server: token + "get my orders"
  Req 2 → Server A: "my orders"        Req 2 → any server: token + "get page 2"
          ↑ must hit A again,                  ↑ ANY server can answer:
            A remembers you                      just add more servers
```

Result: web apps that are **easy to scale** and **well-behaved**. Any server behind a load balancer can handle any request. This is exactly the **horizontal scaling** from Lesson 6, and why tokens/JWTs (which carry identity on every request) suit REST so well.

## Part 7: Pagination and versioning

### Pagination: don't return everything at once

If an endpoint could return a huge amount of data, **paginate**. A common scheme uses **limit** and **offset**:

```text
  GET /products?limit=20&offset=0     → items 1-20
  GET /products?limit=20&offset=20    → items 21-40
  GET /products                        → server uses sensible defaults (e.g. limit=20, offset=0)
```

### Versioning: change without breaking clients

Versioning provides **backward compatibility**. When you make breaking changes, existing consumers get time to move to the new version. The most straightforward way is to **prefix the version in the URI**:

```text
  GET /v1/products/42    → old format, still works for existing apps
  GET /v2/products/42    → new format (say, price now an object with currency)
```

> 💡 **System design link:** in interviews, the first concrete step after clarifying requirements is usually **"define the API"**, and it's almost always REST. E.g. for a URL shortener: `POST /v1/urls` → **201** with the short code, `GET /{code}` → **301/302** redirect (Lesson 5!). Say out loud that your servers are **stateless** (so you can scale horizontally behind a load balancer), that list endpoints are **paginated**, and which endpoints are **idempotent** (so clients can retry safely). Those three words signal you know what you're doing.

## Lesson 6 + 7 together

| Lesson 6 roadmap item | How it shows up in REST |
|---|---|
| HTTP methods | POST/GET/PUT/DELETE = CRUD on resources |
| Status codes | 2xx / 4xx / 5xx tell the client what happened |
| Idempotency | GET, PUT, DELETE safe to retry; POST needs care |
| Pagination | `?limit=&offset=` with sensible defaults |
| Versioning | `/v1/...` prefix in the URI |
| Horizontal scaling | Made easy by statelessness |
| GraphQL, gRPC | Alternatives ByteByteGo compares in separate videos |

## The three questions

| Question | Answer |
|---|---|
| What problem does it solve? | Gives web and mobile clients a simple, predictable, standard way to work with a server's data, using plain HTTP that every language and tool already understands. |
| How does it work, roughly? | Resources live at noun-based URIs; clients use HTTP verbs (CRUD) with optional JSON bodies; servers reply with status codes and JSON. Each request is stateless, big lists are paginated, and versions are prefixed in the URI. |
| What's the trade-off? | Simple and "good enough" for most cases, but not ideal for everything: clients may need several calls or get more data than they need (where GraphQL helps), it's chattier and slower than binary gRPC between services, and it's request/response only (no real-time push, unlike WebSockets). |

## Key terms

| Term | Simple meaning |
|---|---|
| REST | REpresentational State Transfer: conventions for resource-based web APIs. |
| RESTful API | An API that follows the REST conventions. |
| Resource | A thing the API manages (product, user, order). |
| URI / endpoint | The address of a resource, e.g. `/products/42`. |
| HTTP verb / method | What to do: POST, GET, PUT, DELETE (+ PATCH). |
| CRUD | Create, Read, Update, Delete. |
| JSON | The usual text format for request/response bodies. |
| Idempotent | Many identical requests = same effect as one. |
| Idempotency key (added) | Unique ID sent with a POST so the server can ignore duplicates. |
| Stateless | Server keeps no memory of the client between requests. |
| Pagination (limit / offset) | Page size / how many items to skip. |
| Versioning | Keeping `/v1` working while releasing `/v2`. |
| Backward compatibility | Old clients keep working after an update. |

## Review questions

1. What does REST stand for, and is it a formal specification?
2. Rewrite these as RESTful endpoints: `/getAllUsers`, `/deleteUser?id=5`, `/createOrder`.
3. Map each HTTP verb to its CRUD operation.
4. Your client gets a 503. Should it retry? What about a 400?
5. Define idempotency. Which of GET, POST, PUT, DELETE is *not* idempotent, and why does it matter?
6. A user taps "Pay" and the network times out. How do you make the retry safe?
7. What does "stateless" mean, and why does it make scaling easier?
8. An endpoint returns 2 million products. What should you add, and what happens if the client sends no parameters?
9. You need to change a response format in a way that breaks old mobile apps. What do you do?
10. Design the REST API for a simple notes app: create, list, read, update and delete notes.

## Answers

1. REpresentational State Transfer. No, it's a set of conventions, not a formal spec.
2. `GET /users`, `DELETE /users/5`, `POST /orders`.
3. POST = Create, GET = Read, PUT = Update, DELETE = Delete.
4. 503: it *may* retry (ideally with backoff), being careful if the request isn't idempotent. 400: no, the request itself is wrong and must be fixed.
5. Many identical requests have the same effect as one. POST isn't idempotent: retrying it can create duplicates (two orders, two charges).
6. Send an idempotency key with the POST; the server returns the original result for a repeated key instead of charging again.
7. The server stores nothing about the client between requests; each request carries all it needs. So any server can handle any request, and you can simply add servers behind a load balancer.
8. Pagination, e.g. `?limit=20&offset=0`. With no parameters the server applies sensible defaults.
9. Release a new version (e.g. `/v2/...`), keep `/v1` running, and give clients time to migrate.
10. `POST /v1/notes` → 201 · `GET /v1/notes?limit=20&offset=0` → 200 · `GET /v1/notes/{id}` → 200 or 404 · `PUT /v1/notes/{id}` → 200 · `DELETE /v1/notes/{id}` → 204.

Next up: Latency Numbers Programmers Should Know.
