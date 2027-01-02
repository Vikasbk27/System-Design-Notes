# Lesson 2: How the Internet Works

**Source:** ByteByteGo, *How the Internet Works in 9 Minutes* https://www.youtube.com/watch?v=sMHzfigUxz4

## The one-sentence version

The internet is a **network of networks**. Your device connects through a local **access network** to a mesh of **routers** (the core). Data is chopped into **packets** that hop router-to-router to their destination, and everything follows shared rules called **protocols**, organized into **four layers**.

## How this connects to Lesson 1

Lesson 1 followed **one request** from Bob's browser: DNS → TCP → HTTP. This lesson zooms out to the **roads that request travels on**. When Lesson 1 said "the browser sends an HTTP request to the server," this lesson explains how those bytes physically get there.

```text
 Lesson 1:  WHAT the browser does  →  DNS lookup, TCP connect, HTTP request
 Lesson 2:  HOW the data travels   →  edge → access network → core routers → edge
```

## Mental model: the internet as a postal system

Keep this analogy in mind; most of the lesson maps onto it.

| Internet | Postal system |
|---|---|
| **Host** (your phone, a server) | A house that sends and receives mail |
| **Access network** | The road from your house to the local post office |
| **Router** | A sorting center |
| **Packet** | One envelope (a big parcel is split into many envelopes) |
| **IP address** | The postal address on each envelope |
| **Forwarding table** | The sorting center's chart: "envelopes for this area go to that truck" |
| **Routing (BGP)** | Head office planning which routes connect all the cities |
| **Protocols** | The agreed rules: address format, stamp placement, what to do if mail is lost |

## Part 1: The three pieces of the internet

```text
  ┌───────────── NETWORK EDGE ─────────────┐       ┌──── NETWORK CORE ────┐
  │ Hosts: phones, laptops, IoT, servers   │       │                      │
  │        │                               │       │   Router ── Router   │
  │        ▼                               │       │     │   ╲    │       │
  │ ACCESS NETWORK (home / office / 5G) ───┼──────►│   Router ── Router ──┼──► ...to the
  │                                        │       │                      │    other edge
  └────────────────────────────────────────┘       └──────────────────────┘
```

```mermaid
flowchart LR
    subgraph EDGE["Network edge"]
        H["Hosts: phones, laptops, IoT, servers"] --> A["Access network: home / office / 5G"]
    end
    subgraph CORE["Network core"]
        R1[Router] --- R2[Router]
        R1 --- R3[Router]
        R2 --- R4[Router]
        R1 --- R4
        R3 --- R4
    end
    A --> R3
    R4 --> O["...to the other edge"]
```

### 1. Network edge: the endpoints

- The devices at the ends of every conversation are **hosts** (also called *end systems*).
- Hosts fall into two roles:
- **Clients** are personal devices that ask for things (your PC, your phone).
- **Servers** are powerful machines that provide things (web pages, video, email).
- Most servers live in **data centers** holding thousands of connected machines.

> 💡 **System design link:** "Client" and "server" are the first two boxes in every system design diagram you'll draw. The data center is where your servers, databases and caches will live.

### 2. Access networks: the on-ramp

An access network is the connection from a host to its **first router**.

| Type | Who uses it | Typical technology |
|---|---|---|
| **Home** | Households | DSL, cable, fiber |
| **Institutional** | Companies, universities | High-speed fiber, complex internal networks |
| **Mobile** | Phones on the go | Cellular (4G/5G) |

### 3. Network core: the highway system

- A **mesh of routers and links** that connects all the access networks together.
- **Routers** are specialized devices whose only job is to move packets toward their destination.

## Part 2: Packet switching, the core idea

The single most important concept in this video.

**How it works:**

1. Your data (an email, a web page, a video) is **split into small packets**.
2. Each packet carries **a piece of the data plus the source and destination address**.
3. Packets travel **independently**: they may take **different routes** and arrive **out of order**.
4. The receiver **reassembles** them into the original data.

**Why do it this way?**

| Benefit | Why |
|---|---|
| **Efficient sharing** | Packets from millions of users interleave on the same links, so no one reserves a whole line. |
| **Resilience** | If one route breaks or gets congested, packets take another path. |

**The trade-off:** packets can arrive late, out of order, or not at all. Something has to fix that, which is exactly **TCP's** job (see Part 4).

## Part 3: Forwarding vs. routing

People often mix these up. The difference is **local vs. global**.

| | Forwarding | Routing |
|---|---|---|
| Scope | **Local**: inside one router | **Global**: across the whole network |
| Question it answers | "This packet just arrived. Which exit do I send it out of?" | "What's the best overall path from A to B?" |
| How | Looks up the destination in the router's **forwarding table** | **Routing algorithms** compute paths using topology, traffic and link capacity |
| Postal analogy | A worker at one sorting center putting an envelope on the right truck | Head office designing the national delivery routes |

Routing *builds* the forwarding tables; forwarding *uses* them.

### BGP: how the internet's networks agree on routes

- The internet is made of **Autonomous Systems (AS)**: large networks run by one organization, such as an ISP or a big company like Google.
- **BGP (Border Gateway Protocol)** is how these networks talk to each other. Each AS **announces which IP address ranges it can reach**, and that information spreads across the internet.
- Routers use these announcements to choose paths **across multiple networks**.
- It's **dynamic**: if a link fails, routes are recalculated and traffic flows around the problem.

> ℹ️ **Real-world note (not from the video):** when BGP announcements go wrong, whole companies can vanish from the internet. Facebook's 2021 global outage happened this way.

## Part 4: Protocols, the language of the internet

A **protocol** defines **message formats**, the **order of messages**, and **expected responses**. It's the grammar that lets any device talk to any other.

The four protocols named in the video, and what each one is responsible for:

| Protocol | Job | One-line memory hook |
|---|---|---|
| **IP** | Addresses packets and gets them across networks | "The address on the envelope" |
| **TCP** | Reliable, in-order delivery: splits data, acknowledges receipt, resends lost packets | "Registered mail with delivery confirmation" |
| **UDP** | Fast delivery with no guarantees | "Postcards: quick, but some may get lost" |
| **HTTP** | The format of web requests and responses between browsers and servers | "The language the letter is written in" |

### TCP vs. UDP: when to use which *(examples added, not from the video)*

| Use TCP when… | Use UDP when… |
|---|---|
| Every byte must arrive correctly: web pages, files, email, payments | Speed matters more than perfection: video calls, online games, live streams |
| A missing piece would break things | A dropped frame is better than a frozen screen |

## Part 5: The TCP/IP stack (four layers)

Protocols are organized into **layers**. Each layer does one job and relies on the layer below it.

| # | Layer | Responsibility | Protocols / examples | Postal analogy |
|---|---|---|---|---|
| 4 | **Application** | What the user's app wants to say | HTTP (web), SMTP (email), FTP (files) | The letter's content |
| 3 | **Transport** | Delivery between *applications*: reliable (TCP) or fast (UDP) | TCP, UDP | Registered mail vs. regular post |
| 2 | **Network (IP)** | Addressing and routing *between networks* | IPv4, IPv6 | The address and the route between cities |
| 1 | **Link** | Moving bits across *one physical hop* | Wi-Fi, Ethernet, network cards, drivers | The truck on one stretch of road |

> ℹ️ **Clarification:** the video calls the transport layer the one that "ensures reliable transfer." Strictly, only **TCP** guarantees reliability; **UDP** lives in the same layer but makes no guarantees.

### Encapsulation and decapsulation

```text
 SENDING (top → down)                          RECEIVING (bottom → up)
 Application:  [ HTTP data ]                    strip link header
 Transport:    [TCP hdr| HTTP data ]            strip IP header
 Network:      [IP hdr|TCP hdr| HTTP data ]     strip TCP header
 Link:         [Link hdr|IP hdr|TCP hdr|data]   → app receives HTTP data
```

- **Encapsulation:** going down the stack, each layer **wraps** the data with its own header, like envelopes inside envelopes.
- **Decapsulation:** going up at the receiver, each layer **removes** its header and passes the rest upward.

### Why layers are a great idea

Each layer can change **without affecting the others**. Switching from a cable to Wi-Fi changes only the **link layer**, and your browser (application layer) never notices.

> 💡 **System design link:** this is **separation of concerns**, one of the most important ideas in all of software design. You'll see the same principle when we split systems into services, put load balancers in front of servers, or add a cache layer. Each piece has one job and a clean boundary.

## Lesson 1 + Lesson 2 together

Here's Bob's request from Lesson 1, now mapped onto the layers:

| Lesson 1 step | Layer it happens at |
|---|---|
| Browser builds an HTTP request | Application |
| DNS lookup (finding the IP address) | Application (DNS is itself an app-layer protocol) |
| TCP handshake, reliable delivery | Transport |
| Packets addressed to the server's IP and routed through the core | Network |
| Bits sent over Wi-Fi or cable to the first router | Link |

## The three questions

| Question | Answer |
|---|---|
| **What problem does it solve?** | Letting billions of different devices, on different hardware and networks, exchange data reliably with each other. |
| **How does it work, roughly?** | Data is split into addressed packets, routers forward them hop by hop along paths chosen by routing protocols (BGP between networks), and a layered stack of protocols handles each concern separately. |
| **What's the trade-off?** | Packet switching shares the network efficiently and survives failures, but packets can be delayed, lost or reordered, so extra work (TCP) is needed for reliability, and that adds latency. |

## Key terms

| Term | Simple meaning |
|---|---|
| **Host / end system** | Any device at the edge of the internet (client or server). |
| **Data center** | A building full of servers that power internet services. |
| **Access network** | The link from your device to its first router (home, office, mobile). |
| **Network core** | The mesh of routers that interconnects all the networks. |
| **Router** | A device that forwards packets toward their destination. |
| **Packet** | A small chunk of data with source and destination addresses. |
| **Packet switching** | Sending data as independent packets that share the network. |
| **Forwarding** | A router's local decision: which output link this packet goes to. |
| **Forwarding table** | A router's lookup chart from destination to output link. |
| **Routing** | Computing the end-to-end path across the network. |
| **Autonomous System (AS)** | A large network run by one organization (an ISP, Google…). |
| **BGP** | The protocol networks use to tell each other which IP addresses they can reach. |
| **Protocol** | Agreed rules for message format, order and responses. |
| **TCP / UDP** | Reliable-and-ordered delivery / fast-with-no-guarantees delivery. |
| **IPv4 / IPv6** | Old (running out) and new (huge) formats for IP addresses. |
| **TCP/IP stack** | The four-layer model: Application, Transport, Network, Link. |
| **Encapsulation** | Each layer wrapping data with its own header on the way down. |

## Review questions

1. What's the difference between the network edge and the network core?
2. Name the three types of access network and one technology each uses.
3. Explain packet switching in your own words. Give one advantage and one downside.
4. Forwarding vs. routing: which one is local and which is global? Use the postal analogy.
5. What does BGP do, and what is an Autonomous System?
6. You're building a video-calling app. TCP or UDP for the live video? Why?
7. List the four TCP/IP layers from top to bottom, with one protocol each.
8. You switch your laptop from Ethernet to Wi-Fi. Which layer changed? Why doesn't your browser care?

## Answers

1. The edge is the hosts (clients and servers) plus their access networks; the core is the mesh of routers connecting all those networks together.
2. Home: DSL, cable or fiber. Institutional: high-speed fiber. Mobile: cellular (5G).
3. Data is split into addressed packets that travel independently and are reassembled at the destination. Advantages: efficient sharing and resilience to failures. Downside: packets can be lost, delayed or reordered.
4. Forwarding is local (one sorting center putting an envelope on the right truck); routing is global (head office planning delivery routes).
5. An AS is a large network run by one organization. BGP lets each AS announce which IP ranges it can reach so routers can pick paths across networks.
6. UDP. A late video frame is useless; it's better to skip it and keep the call smooth than to pause and resend.
7. Application (HTTP), Transport (TCP), Network (IP), Link (Wi-Fi / Ethernet).
8. The link layer. Layers are independent, and the application layer only relies on the layers below doing their job, not on how they do it.

Optional extra (not in the watch list): ByteByteGo's "What is OSI Model" explains the 7-layer model, a more detailed version of these 4 layers. Next up: Everything You Need to Know About DNS.
