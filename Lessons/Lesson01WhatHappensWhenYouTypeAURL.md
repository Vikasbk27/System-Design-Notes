# Lesson 1: What Happens When You Type a URL?

**Source:** ByteByteGo, *What happens when you type a URL into your browser?* (~5 min) https://www.youtube.com/watch?v=AlkDbnbv7dk

## The big picture

Bob types `http://example.com/product/electric/phone.png` and presses Enter. Six things happen:

```text
  1. Parse the URL        → what to fetch, from where, and how
  2. DNS lookup           → domain name ─► IP address
  3. TCP connection       → open a reliable line to the server (handshake)
  4. TLS handshake        → only for HTTPS: set up encryption
  5. HTTP request/response→ "please send me this" ─► "here it is"
  6. Render + repeat      → show the HTML; fetch images, JS, CSS the same way
```

```mermaid
sequenceDiagram
    participant B as Browser
    participant C as Browser and OS cache
    participant R as DNS resolver
    participant S as Server
    Note over B: 1. Parse the URL
    B->>C: 2. DNS lookup for example.com
    C->>R: on a miss, ask the resolver
    R-->>C: IP address
    C-->>B: IP address
    B->>S: 3. TCP handshake
    S-->>B: connection open
    B->>S: 4. TLS handshake, HTTPS only
    S-->>B: encryption agreed
    B->>S: 5. HTTP request for /product/electric/phone.png
    S-->>B: HTTP response
    Note over B: 6. Render, then repeat for images, JS, CSS
```

Everything below explains one of these steps.

## Step 1: The URL has four parts

URL = **Uniform Resource Locator**, the address of something on the internet.

```text
    http://          example.com          /product/electric/        phone.png
    ───────          ───────────          ─────────────────         ─────────
    scheme             domain                   path                 resource
```

| Part | What it means | Example |
|---|---|---|
| **Scheme** | Which protocol (set of rules) to use for talking to the server | `http://` or `https://` |
| **Domain** | The human-friendly name of the website | `example.com` |
| **Path** | Like a folder on the server | `/product/electric/` |
| **Resource** | Like a file inside that folder | `phone.png` |

- **HTTP** sends data as plain text, so anyone in between could read it.
- **HTTPS** is HTTP with **encryption**, so only the browser and server can read it.
- The path and resource together say *exactly which thing* on the server you want. Think of them as **folder + file**.

## Step 2: DNS lookup (finding the server's address)

Computers don't find each other by names like `example.com`. They use **IP addresses** (e.g. `93.184.216.34`), the way phones use numbers.

**DNS (Domain Name System)** is the **phone book of the internet**: it translates domain names into IP addresses.

DNS answers are **cached (saved) at every level**, so the browser checks the closest, fastest place first:

```text
 Browser cache ──miss──► Operating system cache ──miss──► DNS resolver (on the internet)
      │                         │                                │
    found? done              found? done                 asks a chain of DNS servers
                                                          until it finds the IP
```

1. **Browser cache:** the browser remembers recent lookups for a short time.
2. **OS cache:** if the browser doesn't know, it asks your operating system, which has its own short-term cache.
3. **DNS resolver:** if neither knows, the OS asks a DNS resolver on the internet, which queries a chain of DNS servers until the IP is found. The answer gets cached along the way.

> 💡 **First system design idea in disguise: caching.** DNS would be slow if every lookup went around the internet. Saving answers close to where they're needed makes it fast. You'll see this pattern everywhere.

## Step 3: TCP connection (opening a reliable line)

With the IP address in hand, the browser opens a **TCP connection** to the server.

- **TCP (Transmission Control Protocol)** makes sure data arrives **complete and in order**, like a phone call where both sides confirm they can hear each other.
- Opening a connection needs a **handshake**: a few back-and-forth messages before real data flows. Each back-and-forth is a **round trip**, and round trips take time.
- **Optimization:** browsers use **keep-alive** connections, which reuse an already-open connection instead of opening a new one for every request.

## Step 4: TLS handshake (only for HTTPS)

If the scheme is HTTPS, there's an extra step: the **SSL/TLS handshake**, where browser and server agree on how to encrypt the conversation.

- It's **expensive**: more round trips and more computation.
- **Optimization:** browsers use **SSL session resumption**, which reuses encryption details from a previous visit so the full handshake doesn't have to run again.

## Step 5: HTTP request and response

Now the browser sends an **HTTP request** over the open connection: "please give me `/product/electric/phone.png`".

- HTTP itself is a **simple** protocol: **request in, response out.**
- The server processes the request and sends back a **response**, usually HTML for a web page.

## Step 6: Render, then repeat for everything else

- The browser **renders** (draws) the HTML on screen.
- The page usually needs **more resources**, such as images, JavaScript and CSS.
- For each one, the browser **repeats the same process**: DNS lookup → TCP connection → HTTP request. Caches and keep-alive make the repeats much faster.

## The three questions

| Question | Answer |
|---|---|
| **What problem is being solved?** | Getting a resource from a server somewhere in the world onto your screen, using only a human-friendly name. |
| **How does it work, roughly?** | Name → IP (DNS) → open connection (TCP) → secure it (TLS, if HTTPS) → ask and receive (HTTP) → display. |
| **What's the cost or downside?** | Every step adds **latency** (waiting time), especially round trips. Most of the cleverness (caching, keep-alive, session resumption) exists to **avoid repeating expensive steps**. |

## Key terms

| Term | Simple meaning |
|---|---|
| **Client** | The thing asking for data (your browser). |
| **Server** | The computer that holds and serves the data. |
| **URL** | The full address of a resource. |
| **Protocol** | An agreed set of rules for two computers to talk. |
| **IP address** | A server's numeric address on the internet. |
| **DNS** | The phone book that turns names into IP addresses. |
| **DNS resolver** | The server that runs the lookup chain on your behalf. |
| **Cache** | A short-term memory of recent answers, so you don't redo slow work. |
| **TCP** | Reliable, ordered delivery of data; needs a handshake first. |
| **Handshake** | The setup messages exchanged before real data flows. |
| **Round trip** | One message there and its reply back; a basic unit of delay. |
| **Keep-alive** | Reusing an open TCP connection for multiple requests. |
| **HTTP / HTTPS** | The request/response language of the web; HTTPS adds encryption. |
| **SSL/TLS** | The encryption layer behind HTTPS. |
| **Latency** | How long you wait for a response. |

## Connecting it to system design

- This flow is the **foundation** for everything else. Later topics are ways to make this loop faster, bigger, or harder to break.
- Two recurring patterns already showed up:
- **Caching:** DNS answers cached in the browser, the OS and resolvers.
- **Reusing expensive work:** keep-alive connections and TLS session resumption.
- Not covered in this video, but coming soon: what happens **on the server side** when millions of people send requests at once. That leads to **scaling** and **load balancers** (Lesson 2).

## Review questions

1. What are the four parts of a URL? Label them in `https://shop.com/books/novel.html`.
2. Why does DNS exist? What would break without it?
3. List the three places a DNS answer might be cached, in the order they're checked.
4. Why is opening a new TCP connection slow, and what trick do browsers use to avoid it?
5. What extra step does HTTPS add, and why is it costly?
6. A page has 1 HTML file and 20 images. Roughly what does the browser do for the images?

## Answers

1. Scheme `https://`, domain `shop.com`, path `/books/`, resource `novel.html`.
2. Computers find each other by IP address, not by name. Without DNS you'd have to type numeric IP addresses for every site.
3. Browser cache → operating system cache → DNS resolver (which also caches along its lookup chain).
4. It needs a handshake with several round trips. Browsers use keep-alive to reuse an existing connection.
5. The SSL/TLS handshake, which sets up encryption. It costs extra round trips and computation. Session resumption reduces that cost.
6. It repeats the same process for each image: DNS lookup (usually cached), TCP connection (often reused via keep-alive), then an HTTP request.

Next up: Lesson 2, How the Internet Works (see the watch tracker).
