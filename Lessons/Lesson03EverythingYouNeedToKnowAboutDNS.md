# Lesson 3: Everything You Need to Know About DNS

**Source:** ByteByteGo, *Everything You Need to Know About DNS: Crash Course System Design #4* (5:40) https://www.youtube.com/watch?v=27r4Bzuj5NQ

## The one-sentence version

DNS is the **internet's directory**: it turns names like `google.com` into IP addresses. Your browser asks a **DNS resolver**, which (if it hasn't cached the answer) walks a **three-level hierarchy** of servers (**root → TLD → authoritative**) to find it. Every answer is cached with a **TTL**, which makes DNS fast but makes changes slow to spread.

## How this connects to Lessons 1 and 2

Lesson 1 said step one of loading a page is "the browser looks up the IP address." This lesson opens that box. Lesson 2 noted that DNS is itself an **application-layer protocol**: DNS queries are just more packets travelling across the same internet.

```text
 Lesson 1:  WHAT the browser does     →  DNS lookup, TCP connect, HTTP request
 Lesson 2:  HOW the data travels      →  edge → access network → core routers → edge
 Lesson 3:  HOW the name lookup works →  caches → resolver → root → TLD → authoritative
```

## Mental model: asking for directions in a big library

You want one specific book (the IP address) and you only know its title (the domain name).

| DNS | Library |
|---|---|
| **Browser / OS cache** | The sticky note on your desk from last time you looked it up |
| **DNS resolver** | The librarian at the front desk who does the searching for you |
| **Root name server** | The building map: "Fiction is on floor 2, Science on floor 3" |
| **TLD name server (.com)** | The floor directory: "Books starting with G are in aisle 14" |
| **Authoritative name server** | The shelf itself: the only place that holds the real, official answer |
| **TTL** | How long you're allowed to trust your sticky note before checking again |

## Part 1: Two kinds of DNS server

The confusing part of DNS is that "DNS server" means different things. There are two roles:

| | DNS resolver (recursive resolver) | Authoritative name server |
|---|---|---|
| **Job** | Does the legwork: takes your question, finds the answer, caches it | Holds the official answer for a domain |
| **Who runs it** | Your ISP, or public providers: Cloudflare `1.1.1.1`, Google `8.8.8.8` | The domain's registrar by default, or a provider you choose (AWS Route 53, Cloudflare) |
| **Who talks to it** | Your browser / OS | Resolvers |
| **When you "update DNS records"** | Not touched | **This** is what you're editing |

## Part 2: The hierarchy of authoritative servers

How does the resolver find the right authoritative server among millions? Through three levels, read **right to left** in the domain name:

```text
                      ┌──────────────────┐
                      │   ROOT ( . )     │   13 logical servers
                      └────────┬─────────┘   "who handles .com?"
           ┌───────────────────┼───────────────────┐
      ┌────▼────┐         ┌────▼────┐         ┌────▼────┐
      │ .com    │         │ .org    │         │   .uk   │   TLD name servers
      └────┬────┘         └─────────┘         └─────────┘   "who handles google.com?"
           │
   ┌───────▼────────┐
   │ google.com     │   Authoritative name server
   │ NS servers     │   "google.com is 142.250.x.x"
   └────────────────┘

       www . google . com . (root)      ← read right to left: root → TLD → domain
```

| Level | What it stores | Notable facts |
|---|---|---|
| **Root name servers** | IP addresses of the TLD name servers | Exactly **13 logical** root servers, each with one IP address. Behind each IP are **many physical servers**; **anycast** routes you to the nearest one. |
| **TLD name servers** | IP addresses of the authoritative servers for every domain under that TLD | Generic TLDs: `.com` `.org` `.edu`. Country-code TLDs: `.de` `.uk` `.in`. Many others. |
| **Authoritative name servers** | The actual records for a domain (its IP addresses) | Registrar runs them by default; you can switch to AWS, Cloudflare, etc. |

> ℹ️ **Anycast, in one line (ties back to Lesson 2):** many servers around the world announce the *same* IP address via BGP, and routers simply deliver your packet to the closest one. One address, hundreds of machines.

> 💡 **System design link:** this hierarchy is a textbook example of **decentralization and delegation**. No single server knows everything; each level only knows who to ask next. That is why DNS scales to the whole internet and survives failures. You'll see the same idea in sharding, where you split data across machines and keep a small map of "who owns what."

## Part 3: Life of a DNS query

The user types `google.com`. Here is every place the answer could come from, in order:

```text
   [1] Browser cache ──miss──► [2] OS cache ──miss──► [3] DNS Resolver cache
                                                               │ miss / expired
                                                               ▼
        Resolver ──[4] "where is .com?"──────────► Root server
                 ◄──── list of .com TLD servers ───

        Resolver ──[5] "where is google.com?"────► .com TLD server
                 ◄──── google.com's NS servers ────

        Resolver ──[6] "IP of google.com?"───────► google.com authoritative
                 ◄──── 142.250.x.x ────────────────

   [8] Browser ◄── OS ◄── [7] Resolver      (each layer caches the answer for its TTL)
```

```mermaid
sequenceDiagram
    participant B as Browser
    participant OS as Operating system
    participant R as DNS resolver
    participant Root as Root server
    participant TLD as .com TLD server
    participant Auth as google.com authoritative
    B->>B: 1. check browser cache
    B->>OS: 2. miss, OS call
    OS->>R: 3. miss, ask the resolver
    Note over R: check resolver cache, miss or expired
    R->>Root: 4. where is .com?
    Root-->>R: list of .com TLD servers
    R->>TLD: 5. where is google.com?
    TLD-->>R: NS servers for google.com
    R->>Auth: 6. IP of google.com?
    Auth-->>R: 142.250.x.x
    R-->>OS: 7. IP address, cached for its TTL
    OS-->>B: 8. IP address, cached for its TTL
```

1. **Browser cache.** Answer found? Done.
2. **Operating system.** The browser makes an OS call; the OS has its own cache.
3. **DNS resolver.** Checks its cache. If missing **or expired**, it starts asking.
4. **Root server** replies with the list of `.com` TLD servers. (Since `.com` is so common, the resolver usually has these cached already and skips this step.)
5. **.com TLD server** replies with google.com's authoritative name servers.
6. **google.com's authoritative server** replies with the IP address.
7. The resolver returns the IP to the OS (and caches it).
8. The OS returns it to the browser, which can now open the TCP connection (Lesson 1).

> ℹ️ **Added, not from the video: recursive vs. iterative.** Your OS asks the resolver one question and waits for the final answer (a **recursive** query). The resolver then asks root, TLD and authoritative servers one at a time, each replying "ask this one next" (**iterative** queries). Only the resolver does the walking.

### Why so many caches?

| Benefit | Why |
|---|---|
| **Speed** | A full walk is 3+ round trips; a cache hit is near-instant. Most lookups never reach the root. |
| **Load** | 13 logical root servers could never handle every lookup on Earth. Caching shields them. |

**The trade-off:** caches can hold **stale** answers. That is exactly the problem in Part 4.

## Part 4: Changing DNS on a live, high-traffic system

### Why DNS changes are slow ("propagation")

- Every DNS record carries a **TTL** (time to live): how long caches may keep it before re-asking.
- Default TTLs are often **long** (hours). Until a cached copy expires, users keep getting the old IP.
- Some resolvers are **not good citizens**: they ignore the TTL and keep old answers even longer.

### The safe two-step playbook (e.g. moving a site to a new server IP)

```text
 Days before          Change day                  After change
 ─────────────        ──────────────────          ──────────────────────────
 Lower TTL to   ──►   Point record to new IP ──►  Keep OLD server running
 ~60 seconds          (caches refresh within      until its traffic dies down,
 and WAIT for the     ~60s because of the new     then decommission it
 old long TTL to      short TTL)
 expire everywhere
```

1. **Lower the TTL well in advance** (say to 60 s). You must wait at least the *old* TTL so every cache picks up the short one. Then, when you change the record, the change spreads in about a minute.
2. **Leave the old server running** after the switch. Badly behaved resolvers will keep sending some users there. Turn it off only when traffic falls to an acceptable level, which takes patience.

> ℹ️ **Tip (added):** after the migration settles, raise the TTL again. Short TTLs mean more DNS queries and slightly slower lookups.

> 💡 **System design link:** this is your first taste of **caching and staleness** (cache invalidation) and of **zero-downtime migration**. Both come back repeatedly: in CDNs, in application caches like Redis, and in blue-green deployments, where you also keep the old version alive until traffic has fully moved.

## Extra (not from the video): common record types and trying it yourself

| Record | Meaning | Example |
|---|---|---|
| **A** | Name → IPv4 address | `google.com → 142.250.x.x` |
| **AAAA** | Name → IPv6 address | `google.com → 2607:f8b0:...` |
| **CNAME** | Name → another name (an alias) | `www.shop.com → shop.myhost.net` |
| **NS** | Which servers are authoritative for this domain | `google.com → ns1.google.com` |
| **MX** | Which servers receive email for this domain | `google.com → smtp.google.com` |

DNS queries normally travel over **UDP port 53** (small, fast question/answer; see Lesson 2's TCP vs. UDP). Try these in your terminal:

```text
 dig google.com             # the A record, plus the remaining TTL in seconds
 dig +trace google.com      # watch the full walk: root → .com → google.com
 dig NS google.com          # google.com's authoritative name servers
```

## Lessons 1 + 2 + 3 together

| Lesson 1 step | What we now know |
|---|---|
| **Browser looks up the IP address** | Browser cache → OS cache → resolver → root → TLD → authoritative |
| **Browser opens a TCP connection** | Only possible once DNS has returned the IP |
| **Packets travel to the server** | DNS packets themselves travel the same routes (UDP, port 53); root servers use anycast via BGP |

## The three questions

| Question | Answer |
|---|---|
| **What problem does it solve?** | Humans remember names, machines need IP addresses. DNS translates one to the other for the entire internet, reliably and fast. |
| **How does it work, roughly?** | A resolver answers from cache or walks a hierarchy: root servers point to TLD servers, which point to a domain's authoritative servers, which hold the answer. Every layer caches results for the record's TTL. |
| **What's the trade-off?** | Heavy caching makes DNS fast and keeps load off the top of the hierarchy, but changes propagate slowly and some caches serve stale answers past their TTL. |

## Key terms

| Term | Simple meaning |
|---|---|
| **DNS** | Domain Name System: the internet's directory from names to IP addresses. |
| **Domain name** | The human-readable name, e.g. `google.com`. |
| **DNS resolver** | The server (ISP, 1.1.1.1, 8.8.8.8) that finds answers for you and caches them. |
| **Authoritative name server** | The server holding the official records for a domain. |
| **Root name server** | Top of the hierarchy; knows where the TLD servers are. 13 logical ones. |
| **TLD** | Top-level domain: the last part of a name (.com, .org, .uk). |
| **TLD name server** | Knows the authoritative servers for every domain under its TLD. |
| **Registrar** | The company you buy a domain from; runs its authoritative servers by default. |
| **Anycast** | Many servers share one IP address; you're routed to the nearest. |
| **DNS record** | One entry in DNS, e.g. "google.com → this IP" (A, AAAA, CNAME, NS, MX). |
| **TTL** | Time to live: how long a cached record may be reused before re-asking. |
| **DNS propagation** | The delay before a record change is seen everywhere, caused by cached copies. |
| **Recursive / iterative query** | "Give me the final answer" (to the resolver) / "tell me who to ask next" (resolver to hierarchy). |

## Review questions

1. What does DNS translate, and why do we need it?
2. What is the difference between a DNS resolver and an authoritative name server? Give an example of each.
3. Name the three levels of the authoritative hierarchy and what each one stores.
4. There are only 13 root server IP addresses. How can they handle the whole internet?
5. List, in order, every place the browser's lookup for google.com might be answered.
6. Why does the resolver usually skip asking the root server for .com domains?
7. You changed your domain's A record an hour ago, but some users still reach the old server. Why?
8. You must move a high-traffic site to a new IP tomorrow, and the record's TTL is 24 hours. What should you have done, and what should you do now?

## Answers

1. Human-readable domain names into machine-readable IP addresses. People remember names; computers route packets using IPs.
2. The resolver does the searching on your behalf and caches results (ISP resolver, 1.1.1.1, 8.8.8.8). The authoritative server holds the official records for a domain (registrar's servers, AWS Route 53, Cloudflare).
3. Root (where the TLD servers are), TLD (where each domain's authoritative servers are), authoritative (the domain's actual records).
4. Each IP is backed by many physical servers using anycast, so you reach the nearest one. And caching means most lookups never reach the root at all.
5. Browser cache → OS cache → resolver cache → root → .com TLD → google.com's authoritative server.
6. .com is so common that the resolver already has the .com TLD servers cached.
7. Caches still hold the old record until its TTL runs out, and some resolvers ignore the TTL entirely.
8. You should have lowered the TTL to ~60 s at least 24 hours in advance. Now: lower it immediately, delay the switch if you can until the old 24 h TTL has expired, and after switching keep the old server running until its traffic dies down.

Next up: HTTP vs HTTPS Explained.
