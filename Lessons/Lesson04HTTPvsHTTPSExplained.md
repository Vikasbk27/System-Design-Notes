# Lesson 4: HTTP vs HTTPS Explained

**Source:** ByteByteGo, *HTTP vs HTTPS Explained* (7:05) https://www.youtube.com/watch?v=WvSVSbGo0wI

## The one-sentence version

Plain **HTTP** sends everything (URLs, headers, cookies, passwords) as **readable text** that anyone in the middle can read or change. **HTTPS = HTTP over TLS**: before sending any HTTP, the browser runs a **TLS handshake** that (1) **proves the server's identity** with a certificate and (2) **agrees on secret keys**. The same HTTP messages then travel inside an **encrypted tunnel**.

## How this connects to earlier lessons

Lesson 1 walked through DNS → TCP → HTTP. Lesson 3 explained the DNS step. This lesson slots a new step **between TCP and HTTP**: the TLS handshake. In the Lesson 2 layer model, TLS sits on top of TCP (transport) and underneath HTTP (application).

```text
 HTTP  (plain):  DNS lookup → TCP handshake → HTTP request ............ (readable on the wire)
 HTTPS:          DNS lookup → TCP handshake → TLS handshake → HTTP request (encrypted)
```

## Mental model: postcard vs. sealed, signed envelope

| Web | Mail |
|---|---|
| **HTTP** | A **postcard**: every postal worker can read it, and could even rewrite it |
| **HTTPS** | A **locked box** that only you and the recipient have keys to |
| **Certificate** | The recipient's **government ID**, so you know you're handing the box to the right person |
| **Certificate Authority (CA)** | The **government** that issues IDs, which everyone already trusts |
| **Key exchange** | You and the recipient agreeing on a shared lock combination without ever saying it out loud |
| **Symmetric encryption** | Using that shared combination to lock and unlock every box afterwards |

## Part 1: Step zero, the TCP 3-way handshake

Before any application data, the browser opens a TCP connection (classic path for **HTTP/1.1 and HTTP/2**):

```text
  Client                         Server
    │ ───────── SYN ─────────────► │    "I'd like to connect"
    │ ◄──────── SYN-ACK ────────── │    "OK, I heard you"
    │ ───────── ACK ─────────────► │    "Great, connected"
    │                              │
    │ ═══ TCP connection ready ═══ │
```

> ℹ️ **Side note:** **HTTP/3** doesn't use TCP. It runs on **QUIC** (built on UDP), which merges the connection and TLS setup into fewer round trips. The video sets it aside; so do these notes.

## Part 2: The three problems with plain HTTP

With plain HTTP, the browser sends its request right after TCP connects, and the **entire message is clear text**: request line, headers, cookies, body. On a login form, that includes the username and password.

Who can see it? Anyone between you and the server: a **malicious Wi-Fi access point**, a **proxy**, or other machines on a shared network.

| Problem | What goes wrong | HTTPS fix |
|---|---|---|
| **No privacy** | Anyone watching can read passwords, cookies, pages | Encryption (shared symmetric keys) |
| **No identity** | You can't tell if you're talking to the real bank or an impostor | Certificate signed by a trusted CA |
| **No integrity** | An attacker can silently change the response (inject scripts, swap links) | Integrity protection: tampered data is detected and rejected |

## Part 3: HTTPS = HTTP inside a TLS tunnel

- **TLS** = **Transport Layer Security**. **SSL** was its older predecessor, which is why people still say "SSL certificate." Modern HTTPS uses TLS.
- HTTPS does **not replace** HTTP. It's the **same HTTP**, wrapped in a secure tunnel.
- Right after TCP connects, the browser holds off on the HTTP request and first starts the **TLS handshake**, which has **two jobs**:
  1. **Identity:** make sure this is the real server.
  2. **Keys:** create shared secret keys to protect the rest of the connection.

```text
 Client                                         Server
   │ ── TCP: SYN / SYN-ACK / ACK ────────────────►│
   │                                              │
   │ ── ClientHello ─────────────────────────────►│ "TLS versions + ciphers I support"
   │                                              │ (+ my temporary key-exchange value)
   │ ◄──────────────────────────── ServerHello ── │ "Here's what we'll use"
   │ ◄──────────────────────────── Certificate ── │ "Here's my ID"
   │ ◄──────────── proof I own the private key ── │ (+ its temporary key-exchange value)
   │                                              │
   │ browser verifies cert, both sides compute    │
   │ the SAME session keys independently          │
   │                                              │
   │ ══ encrypted HTTP request ══════════════════►│
   │ ◄═════════════════ encrypted HTTP response ══│
```

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    Note over C,S: TCP 3-way handshake
    C->>S: SYN
    S->>C: SYN-ACK
    C->>S: ACK
    Note over C,S: TLS handshake
    C->>S: ClientHello (TLS versions + ciphers + my temporary key-exchange value)
    S->>C: ServerHello (here's what we'll use)
    S->>C: Certificate (here's my ID)
    S->>C: Proof I own the private key + its temporary key-exchange value
    Note over C,S: Browser verifies cert. Both sides compute the SAME session keys independently
    C->>S: Encrypted HTTP request
    S->>C: Encrypted HTTP response
```

## Part 4: Job 1, proving identity with a certificate

The **certificate** is the website's identity document. It contains:

- the **domain name** it's valid for
- the server's **public key**
- a **signature from a Certificate Authority (CA)** that browsers already trust

The browser checks it before trusting anything:

| Check | Fail → browser rejects and shows a warning |
|---|---|
| **Not expired** | Expired certificates are rejected |
| **Right hostname** | A cert for `evil.com` can't be used for `mybank.com` |
| **Chain of trust** | The chain must lead back to a CA the browser trusts |
| **Private key ownership** | The server must prove it holds the private key matching the cert's public key (so a stolen copy of the cert alone is useless) |

This is what stops a random server from pretending to be your bank, your email, or your internal admin panel.

> ℹ️ **Key point:** the certificate **proves identity**. It does **not** encrypt your page data. Encryption needs shared keys, which is job 2.

## Part 5: Job 2, agreeing on keys over an untrusted network

### Old mental model: TLS 1.2 RSA key exchange

1. Client generates a random **pre-master secret**.
2. Encrypts it with the server's **public key** (from the certificate) and sends it.
3. Only the server's **private key** can decrypt it.
4. Both sides derive the same **symmetric session keys** from it.

Useful for seeing why public/private keys matter, but **removed in TLS 1.3**.

### Modern way: TLS 1.3 ephemeral Diffie-Hellman

- Client and server each make a **temporary** (ephemeral) key pair and swap only the **public** parts.
- Each side combines its own private part with the other's public part, and both arrive at the **same shared secret**.
- The shared secret is **never sent across the network**. An observer sees the handshake but can't compute the keys.
- The certificate is still used, but only for **authentication**.

| | TLS 1.2 RSA key exchange | TLS 1.3 ephemeral Diffie-Hellman |
|---|---|---|
| **Secret travels the wire?** | Yes (encrypted with server's public key) | No, computed independently on both sides |
| **Server's private key stolen later** | Recorded old sessions can be decrypted | Old sessions stay safe |
| **Forward secrecy** | No | **Yes** |

> ℹ️ **Forward secrecy:** if someone records your encrypted traffic today and steals the server's certificate private key next year, they still can't decrypt today's sessions, because the temporary handshake keys were thrown away.

## Part 6: After the handshake, sending the actual data

Now the browser knows **who** it's talking to and has **keys**. It sends the HTTP request, encrypted.

| An observer can still see | An observer can no longer see or change |
|---|---|
| Connection metadata, e.g. the server's IP address (and, added: usually the domain name too, via DNS and the TLS handshake) | Request path, headers, cookies, body, and the whole response |

### Why switch to symmetric encryption for the data?

| | Asymmetric (public/private keys) | Symmetric (one shared key) |
|---|---|---|
| **Speed** | Slow, expensive | Fast, fine for bulk data |
| **Used for** | Identity (certificate) and key agreement | Every byte afterwards: HTML, JSON, images, API responses |

So HTTPS uses each where it's strongest: the expensive kind once, at the start; the cheap kind for everything after.

> 💡 **System design link:** in real systems, TLS often ends at the **load balancer or reverse proxy** ("**TLS termination**"), which decrypts traffic and forwards it to app servers on the private network. This moves the handshake cost off your app servers and puts certificate management in one place. It's a common box in design diagrams. Also, each new HTTPS connection costs extra round trips, which is one reason connections are **reused** (keep-alive) rather than reopened per request.

## The full mental model

| Layer | Job | Analogy |
|---|---|---|
| **TCP** | Creates a reliable connection | The road between you and the server |
| **TLS** | Turns it into a protected channel: verifies server, creates fresh keys | An armoured tunnel built over the road |
| **HTTP** | Carries the request and response | The letters sent through the tunnel |

**Same HTTP, different security model.** That's why the S matters.

## The three questions

| Question | Answer |
|---|---|
| **What problem does it solve?** | Plain HTTP has no privacy, no proof of server identity and no protection against tampering. HTTPS fixes all three. |
| **How does it work, roughly?** | After TCP connects, a TLS handshake verifies the server's certificate (signed by a trusted CA) and uses ephemeral Diffie-Hellman to agree on shared keys. HTTP then flows through a fast symmetrically encrypted tunnel. |
| **What's the trade-off?** | Extra handshake round trips and CPU work on every new connection, plus certificates to obtain and renew. Mitigated by TLS 1.3, connection reuse and TLS termination at load balancers. |

## Key terms

| Term | Simple meaning |
|---|---|
| **HTTP / HTTPS** | Web's request/response format / the same thing sent over TLS. |
| **TCP 3-way handshake** | SYN → SYN-ACK → ACK: opening a reliable connection. |
| **TLS (and SSL)** | Transport Layer Security: the protocol that secures the connection. SSL is its obsolete predecessor. |
| **TLS handshake** | The setup phase: verify the server and agree on keys. |
| **ClientHello / ServerHello** | First handshake messages: "here's what I support" / "here's what we'll use." |
| **Certificate** | A site's ID: domain, public key, CA signature. |
| **Certificate Authority (CA)** | A trusted organization that signs certificates. |
| **Chain of trust** | The certificate is signed by an intermediate, which is signed by a trusted root CA. |
| **Public / private key** | A matched pair: the public one can be shared; the private one never leaves the server. |
| **Asymmetric encryption** | Uses a public/private key pair. Slow; used for identity and key agreement. |
| **Symmetric encryption** | Both sides share one key. Fast; used for all the data. |
| **Diffie-Hellman (ephemeral)** | Both sides compute the same secret from swapped public values; the secret is never sent. |
| **Forward secrecy** | Stealing the server's key later can't decrypt past recorded sessions. |
| **QUIC / HTTP/3** | Newer transport over UDP used by HTTP/3, combining connection and TLS setup. |
| **TLS termination (added)** | Decrypting HTTPS at a load balancer or proxy before traffic reaches app servers. |

## Review questions

1. Name the three fundamental problems with plain HTTP.
2. Is HTTPS a different protocol from HTTP? Explain "HTTP over TLS."
3. In what order do the TCP handshake, TLS handshake and HTTP request happen?
4. What are the two jobs of the TLS handshake?
5. List the four checks a browser runs on a certificate.
6. Does the certificate encrypt your page data? If not, what does?
7. What is forward secrecy, and why does ephemeral Diffie-Hellman give it while TLS 1.2 RSA key exchange doesn't?
8. Why does HTTPS switch to symmetric encryption after the handshake?
9. You're on café Wi-Fi visiting an HTTPS site. What can the café's router see, and what can't it?

## Answers

1. No privacy, no proof of server identity, no protection against messages being changed in transit.
2. No. It's the same HTTP messages carried inside an encrypted TLS tunnel.
3. TCP handshake → TLS handshake → HTTP request (classic HTTP/1.1 and HTTP/2 path).
4. Verify the server's identity, and create shared keys to protect the connection.
5. Not expired; matches the hostname; chain leads to a trusted CA; server proves it owns the matching private key.
6. No. The certificate only proves identity. Symmetric session keys, agreed during the handshake, encrypt the data.
7. Past sessions stay safe even if the server's long-term private key is stolen later. With ephemeral DH the session secret is never sent and the temporary keys are discarded; with RSA key exchange the secret was sent encrypted under the server's long-term key, so stealing that key unlocks recorded traffic.
8. Symmetric encryption is far faster, and after the handshake almost all traffic is bulk data (HTML, JSON, images).
9. It can see connection metadata like the server's IP address (and usually the domain). It can't read or silently change the path, headers, cookies, body or response.

Next up: HTTP Status Codes Explained in 5 Minutes.
