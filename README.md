# TweetClaw OpenClaw X (Twitter) Bot & API Plugin

[![Framer builds a tweet ticker with Xquik](https://img.youtube.com/vi/4UOSpoOoC3Y/maxresdefault.jpg)](https://youtu.be/4UOSpoOoC3Y?t=367)

[Watch Framer build a tweet ticker with Xquik, from 6:07](https://youtu.be/4UOSpoOoC3Y?t=367).
TweetClaw brings the Xquik X (Twitter) data API & Twitter scraper to OpenClaw.

Use this OpenClaw Twitter plugin & OpenClaw X (Twitter) skill by Xquik.
Search tweets by date, export X (Twitter) followers & post a tweet.
Pay-as-you-go reads cost $0.00015 per result.
Run X (Twitter) advanced search without an X (Twitter) developer account.
Public reads need only an Xquik API key on Xquik's infrastructure.
Every write, DM bot reply & account action waits for your approval.

Xquik is the world's fastest and cheapest X (Twitter) scraper service with the most complete X (Twitter) data.
Most other Apify Actors charge before filtering or deduplication.
Xquik charges only for delivered, unique, filter-matching results and never pads rows.
Xquik is independent and not affiliated with X Corp.

<!-- trust:win:start -->

The Xquik REST API read 45 tweets per second on 2026-10-15. That cost $0.15 per 1,000. The fastest of 4 rival Actors read 12.5 per second. The cheapest cost $0.173 per 1,000. [Compare each run](https://xquik.com/en/benchmarks#benchmark-x-tweet-scraper). Most rival Actors charge before they filter or drop repeats. Xquik charges only for delivered, unique, filter-matching results.

<!-- trust:win:end -->

## Install the OpenClaw Twitter plugin

```bash
openclaw plugins install clawhub:@xquik/tweetclaw
```

OpenClaw records the verified ClawHub publisher scope and package as the update source.

Sign up at [dashboard.xquik.com/en/signup](https://dashboard.xquik.com/en/signup).
Create an X (Twitter) API key for account-backed X (Twitter) automation at [dashboard.xquik.com](https://dashboard.xquik.com/en/api-keys).
Then store your Xquik API key through OpenClaw.

```bash
openclaw config set plugins.entries.tweetclaw.config.apiKey "$XQUIK_API_KEY"
```

Add both tools without replacing the current profile.

```bash
openclaw config set tools.alsoAllow '["explore", "tweetclaw"]'
```

## Run Twitter bots & X (Twitter) automation tools from OpenClaw

Run a Twitter bot & X (Twitter) automation tool in plain words.
Build Twitter bots and post a tweet only after you approve each write.

```text
Reply to my latest post with a thank-you note
Post "Launch day" from my connected X account
```

Next, read the [TweetClaw guide](https://docs.xquik.com/guides/tweetclaw) or the [OpenClaw setup guide](docs/openclaw-setup.md).

<!-- trust:start -->

## Benchmarks & usage

[![@xquik/tweetclaw downloads on npm](https://img.shields.io/endpoint?url=https%3A%2F%2Fxquik.com%2Fbadges%2Fnpm-xquik-tweetclaw.json)](https://www.npmjs.com/package/@xquik/tweetclaw)
[![tweetclaw downloads on ClawHub](https://img.shields.io/endpoint?url=https%3A%2F%2Fxquik.com%2Fbadges%2Fclawhub-tweetclaw.json)](https://clawhub.ai/xquik/skills/tweetclaw)
[![tweetclaw Skill installs on skills.sh](https://img.shields.io/endpoint?url=https%3A%2F%2Fxquik.com%2Fbadges%2Fskills-tweetclaw.json)](https://skills.sh/xquik-dev/tweetclaw)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/13730/badge)](https://www.bestpractices.dev/projects/13730)

- 14,000+ downloads of @xquik/tweetclaw on npm ([source](https://www.npmjs.com/package/@xquik/tweetclaw)) <!-- trust:npm-xquik-tweetclaw 14652 -->
- 3,200+ downloads of tweetclaw on ClawHub ([source](https://clawhub.ai/xquik/skills/tweetclaw)) <!-- trust:clawhub-tweetclaw 3201 -->
- 93 installs of this repo's Skills on skills.sh ([source](https://skills.sh/xquik-dev/tweetclaw)) <!-- trust:skills-tweetclaw 93 -->
- This repo meets the OpenSSF Best Practices passing criteria ([source](https://www.bestpractices.dev/projects/13730)) <!-- trust:openssf-tweetclaw 1 -->

Checked on 2026-12-21. See each number with its date & source on [xquik.com/en/benchmarks](https://xquik.com/en/benchmarks) or as [JSON](https://xquik.com/trust.json).

<!-- trust:end -->

## Scrape tweets & export X (Twitter) followers

Reads run through the same `tweetclaw` tool.
Run X (Twitter) search by date, search tweets by date & scrape tweets.
Use this X (Twitter) scraper for X (Twitter) user lookup & profile views.
Extractions export X (Twitter) followers & following accounts, or scrape X (Twitter) followers.

```text
Search tweets about "AI agents" from the last day
Export the followers of @NASA
```

## Common OpenClaw tasks

Use `explore` before every live call.
It returns the current supported route.

| Customer question | Catalog query | Next step |
| --- | --- | --- |
| How can I search tweets? | `search tweets by query` | Call the listed read route. |
| How can I read an X (Twitter) timeline? | `list recent tweets posted by a user` | Pass the username or ID. |
| How can I export followers? | `run extraction` | Choose followers, then approve. |
| How can I scrape following accounts? | `run extraction` | Choose following, then approve. |
| How can I monitor an account or keyword? | `create monitor` | Approve recurring usage. |
| How can I post or reply? | `create tweet` | Approve each write. |

See the [agent workflow guide](docs/agent-workflows.md) for longer jobs.

## Install options

Use `openclaw plugins install npm:@xquik/tweetclaw` when you need the npm fallback.

For normal upgrades, reuse the tracked install source.

```bash
openclaw plugins update tweetclaw
```

Pin a published npm version for reproducible production installs.

```bash
openclaw plugins install npm:@xquik/tweetclaw@<version> --pin
```

Pinned installs stay pinned during updates.
Run `openclaw plugins update @xquik/tweetclaw` to return to the stable release line.

Source builds require OpenClaw `2026.7.1` or newer.

`OPENCLAW_NIX_MODE=1` turns off the plugin install and update commands.
Install or update TweetClaw through your Nix OpenClaw source instead.

Install TweetClaw without credentials first.
The free `explore` catalog works right away.
Live calls return setup guidance.

Agents with skill directories can install the packaged `SKILL.md` through [Skills.sh](https://www.skills.sh/xquik-dev/tweetclaw).
Use the OpenClaw command above for the plugin runtime.

```bash
npx skills add xquik-dev/tweetclaw
```

TweetClaw is an OpenClaw plugin, not an MCP server.
For remote MCP clients, connect `https://xquik.com/mcp` over Streamable HTTP using OAuth 2.1 or an `x-api-key` header.
Code Mode loads 4 tools (`docs`, `search`, `execute`, and `whoami`) to keep agent context small.
Follow the [MCP overview](https://docs.xquik.com/mcp/overview) and [client compatibility guide](https://docs.xquik.com/mcp/overview#client-compatibility).

## Configure

Keep API keys out of chats, documentation, logs & shell history.

### Credits for pay per use without a subscription

Top up credits at [dashboard.xquik.com](https://dashboard.xquik.com/en/billing).
An Xquik API key spends prepaid credits on public reads without a subscription.
TweetClaw never creates checkout sessions or charges saved payment methods from the agent.

### Direct MPP HTTP 402 for accountless pay per use

Machine Payments Protocol (MPP) pays per lookup with Tempo USDC and no Xquik account or API key.
Create an MPP account with `mppx account create`.

```bash
npm i mppx@0.22.4 viem@2.57.19
openclaw config set plugins.entries.tweetclaw.config.tempoSigningKey "$MPP_SIGNING_KEY"
```

Keep the signing key in local OpenClaw config.
Never put it in prompts or logs.

Direct MPP HTTP 402 covers only the 21 fixed-price `x-payment-info` GET routes in Xquik's OpenAPI spec: single tweet (`GET /api/v1/x/tweets/{id}`), tweet embed (`GET /api/v1/x/tweets/{id}/embed`), tweet translation (`GET /api/v1/x/tweets/{id}/translation`), user profile (`GET /api/v1/x/users/{id}`), follow check (`GET /api/v1/x/followers/check`), X Article (`GET /api/v1/x/articles/{tweetId}` at USD 0.00075), trends (`GET /api/v1/x/trends`) and its `/api/v1/trends` alias, community info and analytics (`GET /api/v1/x/communities/{id}/info`, `GET /api/v1/x/communities/{id}/analytics`), list info (`GET /api/v1/x/lists/{id}`), broadcast (`GET /api/v1/x/broadcasts/{id}`), Space and Space replay (`GET /api/v1/x/spaces/{id}`, `GET /api/v1/x/spaces/{id}/replay`), and 7 sports routes under `/api/v1/x/sports/{league}/games`.
The 20 non-article direct MPP routes cost USD 0.00015 each.
Direct MPP does not cover tweet search, user search, or timelines.
Use a prepaid Guest Wallet or an Xquik API key for search and timeline reads.

`explore` marks each MPP route with its price per call.
[API coverage](#api-coverage) counts them.
Media downloads and galleries require account-backed access.
Read the [MPP quickstart](https://docs.xquik.com/mpp/quickstart) for Tempo USDC setup.

### Prepaid Guest Wallets

Need accountless REST access outside OpenClaw for tweet search, user search, timelines, or follower reads?
Prepaid [Guest Wallets](https://docs.xquik.com/guides/guest-wallets) fund from USD 10 to USD 250 with no Xquik signup, at USD 0.00015 per credit.
Create a hosted checkout after explicit confirmation with a cryptographically random UUID v4 `Idempotency-Key` from `uuidgen`.

```bash
idempotency_key=$(uuidgen | tr '[:upper:]' '[:lower:]')
response=$(curl -fsS -X POST https://xquik.com/api/v1/guest-wallets \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $idempotency_key" \
  -d '{"amount_minor": 1000, "currency": "usd"}')
XQUIK_GUEST_KEY=$(jq -r '.api_key' <<<"$response")
checkout_url=$(jq -r '.checkout_url' <<<"$response")
```

Store `api_key` and `Idempotency-Key` as secrets, never in prompts, logs, or source code.
Share only `checkout_url` to complete checkout, then poll `GET https://xquik.com/api/v1/guest-wallets/status` with `Authorization: Bearer $XQUIK_GUEST_KEY` until `usable` is `true`.
Guest Wallets cover eligible paid-read routes only and exclude writes, monitors, webhooks, extractions, draws, and account management.

### Optional settings

```bash
openclaw config set plugins.entries.tweetclaw.config.baseUrl "https://xquik.com"
openclaw config set plugins.entries.tweetclaw.config.pollingEnabled true
openclaw config set plugins.entries.tweetclaw.config.pollingInterval 60
```

Change `baseUrl` only for a self-hosted Xquik-compatible API.
TweetClaw requires an HTTPS base URL with no embedded credentials.

## OpenClaw trust model

TweetClaw uses 2 OpenClaw gates to stop unattended publishing.

- Optional tool exposure. `explore` is a safe local catalog search that OpenClaw always loads. `tweetclaw` can spend credits or run approved X (Twitter) actions. It stays off until you add it to `tools.alsoAllow`.
- Per-call approval. Writes, private reads, paid calls, recurring jobs & account-scoped actions trigger a plugin approval prompt. TweetClaw offers one-time approval or deny for those calls.

## Tools

### `explore` (free, no network)

Search the bundled API catalog without a network request.

### `tweetclaw` (invoke API endpoints)

Invoke catalog-listed endpoints with structured fields.
The runtime injects authentication.
X (Twitter) writes also require `idempotencyKey`.

Set `errors` to `true` in `explore` to list error fields for a path.
For `GET /api/v1/x/tweets/top`, set `pageBudgetMs` to a nonnegative integer.
TweetClaw sends `X-Xquik-Page-Budget-Ms` and defaults to 30000 milliseconds.

Can your agent see the skill but not call TweetClaw tools?
Add `explore` and `tweetclaw` to `tools.alsoAllow`.

OpenClaw shows an approval prompt before each write-like `tweetclaw` call.
Review the request before you approve a post, DM, monitor, extraction or webhook.

## Create a support ticket

AI agents can always open an Xquik Support ticket through REST or MCP.
Report issues you or your user encounter, or request a feature.
Examples include errors, bugs, missing data, slow responses & unclear docs.

Get the user's approval before sending a report or reading private replies.
In TweetClaw, use `explore` to find the route.
Call it with `tweetclaw` & a configured full-access Xquik API key.
MPP cannot access tickets. MCP requires a separate Xquik connection.

1. Send `POST /api/v1/support/tickets` with JSON fields `subject` & `body`.
2. Save the ticket's `publicId` as `{id}`. MCP returns `public_id`.
3. Check status & replies with `GET /api/v1/support/tickets/{id}`.
4. Add details with `POST /api/v1/support/tickets/{id}/messages` & a JSON `body` field.

Use 1 to 500 characters for `subject` & 1 to 10,000 for `body`.
Neither field can be blank.
Include these details in `body` when available.

- The user's goal, expected result & steps to reproduce the issue
- The endpoint, MCP tool or Actor name & sanitized inputs
- The `x-request-id` response header, run ID & elapsed time
- The HTTP status, error message & relevant response body

Remove API keys, credentials, cookies & private data before sharing.

TweetClaw's optional `idempotencyKey` sets the REST `Idempotency-Key` header.
Use a random UUID per ticket or reply.
Reuse it only when retrying identical text & attachments.
Never log the key or put it in the report.
MCP sets this header automatically.

## Commands

These commands answer at once, without the LLM.

| Command | Description |
| --- | --- |
| `/xstatus` | Account info, subscription status, usage & credit balance |
| `/xtrends` | Curated topics with an API key. Worldwide X (Twitter) trends with MPP. |
| `/xtrends tech` | API-key mode shows curated topics in 1 category. |
| `/xtrends 23424977` | MPP mode shows X (Twitter) trends for 1 WOEID. |

## Monitor X (Twitter) accounts & keyword alerts

Xquik monitors X (Twitter) server-side. With polling on, TweetClaw polls stored events from your X (Twitter) monitor every 60 seconds.
Monitor X (Twitter) accounts or monitor X (Twitter) keywords with X (Twitter) monitoring tools.
Get X (Twitter) keyword alerts, live tweet alerts & signed X (Twitter) webhook delivery.
Polling delivers new tweet, reply, quote & retweet events.

Set up X (Twitter) monitoring first.
Ask your agent in plain words.

```text
Monitor @elonmusk for new tweets, replies, and retweets
```

## Read response fields

TweetClaw keeps every allowed Xquik response field.
Optional fields stay absent when X (Twitter) omits them.
Request `next_cursor` while `has_next_page` is true.

Public responses exclude viewer-only bookmark, like, follow, block, mute, and notification state.

See [Read Data Richness](https://docs.xquik.com/guides/tweet-profile-api-fields) for exact tweet, profile & media fields.

## X (Twitter) API rate limits

Standard X (Twitter) API rate limits allow 500 reads per second.
Resource changes allow 6,000 requests per minute, and X (Twitter) actions allow 120.
Wait for `Retry-After` after HTTP `429` responses.
Read every bucket in the [X (Twitter) rate limits guide](https://docs.xquik.com/guides/rate-limits).

## X (Twitter) API pricing & access

Xquik is the cheapest X (Twitter) data API and pay-per-use X (Twitter) API alternative.
Pay-as-you-go reads cost $0.00015 per result, with no subscription needed and no free tier on Xquik or marketplaces.

- **Pay-as-you-go.** USD 0.00015 per credit, or USD 0.15 per 1,000 results. The minimum top-up is USD 10 for 66,666 credits, and credits never expire.
- **Starter plan.** USD 20 per month for 140,000 credits (USD 0.00014 per credit). Unused credits carry over and monitor slots are unlimited.
- **Pro plan.** USD 99 per month for 770,000 credits (USD 0.00013 per credit). Unused credits carry over and monitor slots are unlimited.
- **Business plan.** USD 199 per month for 1,670,000 credits (USD 0.00012 per credit, up to 20% less than pay-as-you-go). Unused credits carry over and monitor slots are unlimited.
- **Public reads.** 1 credit per delivered tweet, profile, reply, follower, or trends list. X Articles cost 5 credits per call, and AI analysis costs 2 credits per analyzed post.
- **Posts and replies.** 30 credits per text post or reply, plus 2 credits per started MB of attached media.
- **DMs and standard writes.** 10 credits per completed DM, like, repost, bookmark, or follow.
- **Active monitors.** 30 credits per active monitor-hour. 1-second checks, stored events, and signed webhooks are included.
- **Zero-charge guarantee.** 0 credits on empty, failed, duplicate, or filtered searches.

Compare X (Twitter) API cost in [Billing & Pricing](https://docs.xquik.com/guides/billing) for current plans, eligible endpoints, and live prices, or add credits on [billing](https://dashboard.xquik.com/en/billing).

### Migrating from TwitterAPI.io

TwitterAPI.io permanently shut down on 2026-12-19 (`410 service_discontinued`).
Xquik is the fastest, cheapest drop-in TwitterAPI.io alternative using the same `x-api-key` header and `next_cursor` pagination at USD 0.00015 per unique, delivered, filter-matching result with 0 credits on empty calls.
Follow the [TwitterAPI.io migration guide](https://docs.xquik.com/alternatives/twitterapi-io).

## API coverage

<!-- api-coverage:start (npm run generate-api-contract writes this block) -->
The live [Xquik OpenAPI spec](https://xquik.com/openapi.json) lists 225 operations. An operation is 1 method on 1 path.

Agents can call 193 of them through `tweetclaw`. TweetClaw leaves out the other 32.

| Left out | Operations |
| --- | --- |
| API keys, checkout & X account connection, which stay in the dashboard | 13 |
| X account connection, guest wallet checkout & support file downloads | 11 |
| Documentation search outside `/api/v1` | 8 |

21 of the 193 accept MPP. Run `explore` with `mpp` set to `true` to list them.
<!-- api-coverage:end -->

| Category | Examples | Access |
| --- | --- | --- |
| Account | Account status | Account-backed |
| Analysis | Sentiment, brand, news, market signals, viral score, custom questions | Account-backed |
| Composition | Compose, drafts, writing styles, radar | Account-backed |
| Credits | Check balance | Account-backed |
| Extraction | Extraction tools, giveaway draws, exports | Account-backed |
| Media | Authenticated media download, gallery links | Account-backed |
| Monitoring | Create monitors, view events, manage webhooks, Telegram links | Account-backed |
| X (Twitter) | Search, lookups, timelines, articles, trends, lists, communities, Spaces, jobs | Account-backed or MPP where eligible |
| X (Twitter) accounts | List connected account handles for explicit user-selected actions | Account-backed |
| X (Twitter) write | Post, reply, like, retweet, follow, remove follower, DM, upload media, profile, communities | Account-backed with approval |

## Questions

### How do I make a Twitter bot with OpenClaw?

Install `@xquik/tweetclaw` in OpenClaw and add your Xquik API key.
Enable `explore` and `tweetclaw`, then ask your agent to monitor or post.
Every write waits for your approval before posting.

### What are the X (Twitter) API rate limits in TweetClaw?

Standard buckets allow 500 reads per second and 6,000 changes per minute.
Connected X (Twitter) actions allow 120 requests per minute.
Wait for `Retry-After` on HTTP `429`, and check [rate limits](https://docs.xquik.com/guides/rate-limits).

### Do I need an X (Twitter) developer account?

No. Public reads and search run on Xquik's own infrastructure with 1 Xquik API key.
Connected X (Twitter) accounts serve only posting and write actions such as creating posts, replies, likes, reposts, bookmarks, follows, and direct messages.

### Is TweetClaw the official X API?

No. Xquik runs its own X (Twitter) REST API.
It works as an independent X (Twitter) API alternative, not the official X API.

## More Xquik tools

- [X (Twitter) scraper API & X (Twitter) MCP server](https://github.com/Xquik-dev/x-twitter-scraper) with REST, MCP & Skill setup.
- X (Twitter) API SDKs for [TypeScript](https://github.com/Xquik-dev/x-twitter-scraper-typescript), [Python](https://github.com/Xquik-dev/x-twitter-scraper-python), [Go](https://github.com/Xquik-dev/x-twitter-scraper-go) & [Ruby](https://github.com/Xquik-dev/x-twitter-scraper-ruby).
- X (Twitter) API SDKs for [Java](https://github.com/Xquik-dev/x-twitter-scraper-java), [Kotlin](https://github.com/Xquik-dev/x-twitter-scraper-kotlin), [C#](https://github.com/Xquik-dev/x-twitter-scraper-csharp) & [PHP](https://github.com/Xquik-dev/x-twitter-scraper-php).
- [X (Twitter) CLI](https://github.com/Xquik-dev/x-twitter-scraper-cli), X (Twitter) terminal tools.
- [Twitter advanced search operators](https://github.com/Xquik-dev/x-twitter-advanced-search) with tested examples.
- [Hermes Agent Twitter plugin](https://github.com/Xquik-dev/hermes-tweet) and the [X (Twitter) API documentation source](https://github.com/Xquik-dev/xquik-docs).
- Twitter integrations for [n8n](https://github.com/Xquik-dev/n8n-nodes-xquik), [Prefect](https://github.com/Xquik-dev/prefect-xquik), [Haystack](https://github.com/Xquik-dev/xquik-haystack) & [Paperclip](https://github.com/Xquik-dev/paperclip-plugin-xquik).
- Twitter integrations for [Terraform](https://github.com/Xquik-dev/terraform-provider-x-twitter-scraper), [Convex](https://github.com/Xquik-dev/xquik-convex), [Supabase](https://github.com/Xquik-dev/xquik-supabase) & [Strapi](https://github.com/Xquik-dev/strapi-plugin-xquik).
- X (Twitter) MCP for [AI agents](https://github.com/Xquik-dev/xquik-mcp), [VS Code](https://github.com/Xquik-dev/xquik-vscode) & [Raycast](https://github.com/Xquik-dev/xquik-raycast).
- [Xquik X API & Twitter scraper](https://xquik.com) and the [X (Twitter) API documentation](https://docs.xquik.com/api-reference/overview).
- [Xquik docs](https://docs.xquik.com), [Xquik llms.txt](https://xquik.com/llms.txt) & [docs llms.txt](https://docs.xquik.com/llms.txt) for AI agents.

## License

[MIT](LICENSE)

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
