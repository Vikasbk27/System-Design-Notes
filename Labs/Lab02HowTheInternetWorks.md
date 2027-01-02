# Lab 02: Trace your packets across the internet

**Lesson:** [2 · How the internet works](../Lessons/Lesson02HowTheInternetWorks.md) · **Time:** ~15 min

Lesson 2 says packets hop **router to router** from the edge, through access networks, into the core. Let's see the actual hops.

## Predict first ✍️
How many router hops do you think it takes to reach `google.com`? And `bbc.co.uk`?

My guesses: google ______ · bbc ______

## Part A: Your own edge
```bash
ip route | head -3          # your default gateway = your first router (the "access network" exit)
ip -br addr                 # your device's IP addresses (which interface is Wi-Fi/Ethernet?)
```
Is your IP address something like `192.168.x.x` or `10.x.x.x`? Those are **private** addresses used inside your home/office network; your router translates them to a public IP (added: this is called NAT).

## Part B: Trace the route
```bash
tracepath -n google.com
```
or, for a live, continuously updating view (press `q` to quit):
```bash
mtr -n google.com
```

| Destination | Number of hops | First hop (your router) | Slowest hop (ms) |
|---|---|---|---|
| google.com | | | |
| bbc.co.uk | | | |
| a site on another continent | | | |

> ℹ️ Some hops show `no reply` or `???`: many routers are configured not to answer trace probes. That's normal.

## Part C: Packets are small
```bash
ping -c 4 -s 1400 google.com      # ~1400-byte packets: fine
ping -c 2 -M do -s 1600 google.com  # too big to send without splitting → error
```
That error shows the **maximum packet size** on your link (~1500 bytes, called the MTU). This is why data is **chopped into packets** (Lesson 2's packet switching).

## Questions
1. Which hop is your access network's exit? Which hops look like the network core?
2. Did the far-away site take more hops, more milliseconds, or both?
3. Run `mtr` to the same site twice. Could your packets take a different path? Which Lesson 2 idea allows that?
4. Which of the four TCP/IP layers does `ping` mostly test?

<details><summary>Answers</summary>

1. Hop 1 is your home/office router (the access network). Later hops with ISP or carrier names are the core.
2. Usually both, but milliseconds grow with *distance*, not just hop count.
3. Yes. Routing is dynamic (routing protocols and BGP pick paths) and packets travel independently.
4. The network (IP) layer. `ping` uses ICMP directly over IP, with no TCP or HTTP.
</details>
