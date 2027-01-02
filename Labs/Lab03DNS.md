# Lab 03: Walk the DNS hierarchy yourself

**Lesson:** [3 · Everything you need to know about DNS](../Lessons/Lesson03EverythingYouNeedToKnowAboutDNS.md) · **Time:** ~20 min

## Predict first ✍️
1. How many servers will a full lookup of `www.github.com` pass through (root → … → answer)?
2. If you look up the same name twice, will the TTL number be the same both times?

My guesses: ______ · ______

## Part A: A normal lookup
```bash
dig www.github.com
```
In the `ANSWER SECTION`, note the record **type** (A? CNAME?), the **IP**, and the **TTL** (the number after the name, in seconds). At the bottom, `SERVER:` shows which **resolver** answered you.

Run it again after ~10 seconds:
```bash
dig +noall +answer www.github.com
```
| | TTL | IP address |
|---|---|---|
| 1st lookup | | |
| 10 s later | | |

## Part B: Be the resolver (the full walk)
```bash
dig +trace www.github.com
```
Find the three levels from the lesson in the output:
- `.` NS records from a **root server** (`a.root-servers.net` … `m.root-servers.net`: count them, that's the 13!)
- `com.` NS records from a **TLD server** (`*.gtld-servers.net`)
- `github.com.` NS records, then the final answer from github.com's **authoritative** servers

## Part C: Ask different resolvers
```bash
dig @1.1.1.1 +short www.github.com   # Cloudflare
dig @8.8.8.8 +short www.github.com   # Google
```
Same answer? (Big sites sometimes give different IPs to different resolvers or locations.)

## Part D: Record types
```bash
dig +short AAAA google.com    # IPv6 address
dig +short MX gmail.com       # mail servers
dig +short NS github.com      # authoritative name servers
dig +short CNAME www.github.com
```

## Questions
1. Why did the TTL go *down* on the second lookup instead of staying the same?
2. In `+trace`, which server told you where the `com.` servers are?
3. Your company wants to move `shop.example.com` to a new server tomorrow. Looking at its current TTL with `dig`, how do you decide when to lower it?
4. Why is `www.github.com` a CNAME rather than an A record? (Guess, then look it up.)

<details><summary>Answers</summary>

1. You got a **cached** copy from your resolver; the TTL counts down until the cache expires and the resolver asks again.
2. A root server.
3. Lower the TTL at least one *current TTL* before the move, so every cache has picked up the short TTL by move time (Lesson 3's playbook).
4. An alias lets GitHub point `www` at another name they control (e.g. a load balancer or CDN name), so they can change the IPs behind it without touching the `www` record.
</details>
