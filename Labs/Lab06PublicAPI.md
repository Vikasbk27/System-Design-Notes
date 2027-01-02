# Lab 06: Use a real public API (GitHub's)

**Lesson:** [6 · APIs explained](../Lessons/Lesson06APIsExplained.md) · **Time:** ~20 min

GitHub's REST API is public (Lesson 6, Stop 1), well documented, and shows off many roadmap items: JSON, versioning, rate limiting, pagination and ETags. No account needed for this lab.

## Predict first ✍️
How many API requests per hour do you think GitHub allows an anonymous (not logged in) user?

My guess: ______

## Part A: Read a resource
```bash
curl -s https://api.github.com/repos/Vikasbk27/System-Design-Notes | head -30
```
Notice: a **noun-based URI** (`/repos/{owner}/{repo}`), a **GET**, and a **JSON** response (Lesson 7 style).

## Part B: Rate limiting
```bash
curl -sI https://api.github.com/repos/Vikasbk27/System-Design-Notes | grep -i ratelimit
```
| Header | Value | Meaning |
|---|---|---|
| `x-ratelimit-limit` | | max requests per window |
| `x-ratelimit-remaining` | | how many you have left |
| `x-ratelimit-reset` | | when the window resets (Unix time: `date -d @VALUE`) |

What happens when `remaining` hits 0? (GitHub answers **403** or **429** until the reset.)

## Part C: Pagination
```bash
curl -sI "https://api.github.com/repos/torvalds/linux/commits?per_page=5" | grep -i "^link"
```
The `Link` header gives ready-made URLs for `rel="next"` and `rel="last"`. GitHub uses `page`/`per_page` instead of Lesson 7's `limit`/`offset`, but it's the same idea. Fetch page 2:
```bash
curl -s "https://api.github.com/repos/torvalds/linux/commits?per_page=2&page=2" | grep '"message"'
```

## Part D: Versioning
```bash
curl -sI https://api.github.com/zen -H "X-GitHub-Api-Version: 2022-11-28" | head -1
curl -s  https://api.github.com/zen
```
GitHub versions its API with a **header** rather than a `/v1/` URL prefix: a different way to do Lesson 6's versioning.

## Part E: Sync vs. webhook
Look at your repo's **Settings → Webhooks** page (don't add one). GitHub can `POST` to a URL you choose when someone pushes or opens a PR: that's Lesson 6's **webhook** pattern, so your app doesn't have to keep polling.

## Questions
1. Which API *type* (public/private/partner) and *style* (REST/GraphQL/…) is this?
2. Why would GitHub rate-limit anonymous users more strictly than logged-in ones?
3. What's one advantage of putting the version in a header vs. in the URL? One disadvantage?
4. A CI tool needs to know the instant a PR is opened. Polling this API or a webhook? Why?

<details><summary>Answers</summary>

1. Public, REST. (GitHub also offers a GraphQL API at `api.github.com/graphql`.)
2. Anonymous traffic can't be traced to an account, so it's easier to abuse. Limits protect the service for everyone (and push heavy users to authenticate).
3. Header: URLs stay clean and stable. URL prefix: easier to see, test and cache (you can paste it in a browser).
4. Webhook: instant and no wasted requests. Polling would burn the rate limit and still lag behind.
</details>
