# Lab 04: Watch a TLS handshake and inspect a certificate

**Lesson:** [4 · HTTP vs HTTPS](../Lessons/Lesson04HTTPvsHTTPSExplained.md) · **Time:** ~20 min

## Predict first ✍️
1. Which TLS version do you expect `github.com` to use?
2. Who do you think issued GitHub's certificate (which CA)?

My guesses: ______ · ______

## Part A: See the handshake with curl
```bash
curl -v -o /dev/null https://github.com 2>&1 | grep -E "Connected|TLS|SSL|subject|issuer|expire|ALPN|HTTP/"
```
Match the lines to the lesson:
- `Connected to github.com (…) port 443`: the **TCP** handshake finished
- `TLS handshake, Client hello` / `Server hello`: the **TLS** handshake
- `SSL connection using TLSv1.3 / …`: the agreed **version and cipher**
- `subject:` / `issuer:` / `expire date:`: the **certificate** checks
- `HTTP/2 200`: only now does the (encrypted) **HTTP** request happen

## Part B: Inspect the certificate
```bash
echo | openssl s_client -connect github.com:443 -servername github.com 2>/dev/null | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
```
| Field | Value |
|---|---|
| Subject (who it's for) | |
| Issuer (which CA signed it) | |
| Valid until | |
| Names it covers (SAN) | |

See the **chain of trust**:
```bash
echo | openssl s_client -connect github.com:443 -servername github.com -showcerts 2>/dev/null | grep -E "^ *[0-9] s:|i:"
```

## Part C: Watch the browser reject bad certificates
Open these in your browser (they're a public test site built for exactly this):
- `https://expired.badssl.com`: expired certificate
- `https://wrong.host.badssl.com`: certificate for the wrong hostname
- `https://self-signed.badssl.com`: not signed by a trusted CA

Each one maps to one of the four checks in Lesson 4, Part 4. Which is which?

## Part D: HTTP vs HTTPS, side by side
```bash
curl -sI http://github.com | head -3     # plain HTTP: what happens?
```
You should get a **301** redirect to `https://`. Sites push everyone onto HTTPS.

## Questions
1. Which line in Part A proves the certificate matched the hostname?
2. Does the certificate contain GitHub's **private** key? Why not?
3. Why did `http://github.com` answer at all, instead of refusing the connection?
4. Match each badssl.com page to the browser check it fails.

<details><summary>Answers</summary>

1. The line where curl reports that the subjectAltName matches `github.com` (wording varies by version).
2. No. Only the **public** key is in the certificate; the private key never leaves the server. The server proves it owns it during the handshake.
3. To **redirect** you (301) to HTTPS. It sends nothing sensitive over plain HTTP.
4. expired → "not expired" check; wrong.host → "right hostname"; self-signed → "chain of trust leads to a trusted CA".
</details>
