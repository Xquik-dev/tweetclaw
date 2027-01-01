# TweetClaw OpenClaw X (Twitter) bot and API plugin

TweetClaw is an OpenClaw Twitter plugin, OpenClaw Twitter skill, and OpenClaw Twitter bot that connects OpenClaw to the [Xquik X (Twitter) data API](https://xquik.com) for tweet search, follower exports, account monitors, and approved posting.
Public reads need no X developer account and no connected X account. Posting and other writes need a connected X account.

## Install the OpenClaw Twitter plugin

```bash
openclaw plugins install clawhub:@xquik/tweetclaw
```

OpenClaw records the verified ClawHub publisher scope and package as the update source.
Sign up at [dashboard.xquik.com/en/signup](https://dashboard.xquik.com/en/signup) and create an API key for account-backed X (Twitter) automation at [dashboard.xquik.com/en/api-keys](https://dashboard.xquik.com/en/api-keys).
Store your Xquik API key and enable both tools without replacing your current profile.

```bash
openclaw config set plugins.entries.tweetclaw.config.apiKey "$XQUIK_API_KEY"
openclaw config set tools.alsoAllow '["explore", "tweetclaw"]'
```

Ask your agent to search tweets or posts in plain words.

```text
Search tweets about "AI agents" from the last day
```

TweetClaw searches its local catalog with `explore`, calls `GET /api/v1/x/tweets/search` through `tweetclaw`, and returns JSON matching the OpenAPI `PaginatedTweets` schema.

```json
{
  "tweets": [
    {
      "id": "2102761519985332442",
      "text": "Example post about AI agents",
      "createdAt": "2026-12-28T12:00:00Z",
      "likeCount": 42,
      "retweetCount": 5,
      "replyCount": 3,
      "quoteCount": 1,
      "viewCount": 1500,
      "bookmarkCount": 2,
      "author": {
        "id": "9876543210",
        "username": "example",
        "name": "Example Account",
        "verified": true
      }
    }
  ],
  "has_next_page": true,
  "next_cursor": "DAACCgACGRElMJcAAA"
}
```

Next, read the [TweetClaw guide](https://docs.xquik.com/guides/tweetclaw), the [OpenClaw setup guide](docs/openclaw-setup.md), or the [Xquik API documentation](https://docs.xquik.com).

## Run an OpenClaw Twitter bot with approval

Run an OpenClaw Twitter bot and OpenClaw X (Twitter) automation workflows in plain words.
Every post, reply, DM, monitor, or extraction waits for your approval first.

```text
Reply to my latest post with a thank-you note
Post "Launch day" from my connected X account
Export the followers of @NASA
```

## Common OpenClaw tasks

Use `explore` before every live call so your agent loads the current supported route.

| Customer question | Catalog query | Next step |
| --- | --- | --- |
| Search tweets and posts by date | `tweets include authors` | Call the listed read route. |
| Read an X (Twitter) timeline | `account timeline cursors` | Pass the username or ID. |
| Export Twitter followers | `single-target or multi-target extraction` | Choose followers, then approve. |
| Scrape following accounts | `single-target or multi-target extraction` | Choose following, then approve. |
| Monitor an account or keyword | `monitor, with no count limit` | Approve recurring usage. |
| Post a tweet or reply | `publishes a post` | Approve each write. |

See the [agent workflow guide](docs/agent-workflows.md) for longer jobs.

## Demo and benchmarks

[![Framer builds a tweet ticker with Xquik](https://img.youtube.com/vi/4UOSpoOoC3Y/maxresdefault.jpg)](https://youtu.be/4UOSpoOoC3Y?t=367)

[Watch Framer build a tweet ticker with Xquik, from 6:07](https://youtu.be/4UOSpoOoC3Y?t=367).
TweetClaw brings the [Xquik X (Twitter) data API](https://xquik.com) and Twitter scraper to OpenClaw, documented at [docs.xquik.com](https://docs.xquik.com).

Xquik is the world's fastest and cheapest X (Twitter) scraper service with the most complete X (Twitter) data.
Most other Apify Actors charge before filtering or deduplication.
Xquik charges only for delivered, unique, filter-matching results and never pads rows.
Xquik is independent and not affiliated with X Corp.

<!-- trust:win:start -->

The Xquik REST API read 45 tweets per second on 2026-10-15. That cost $0.00015 per tweet. The fastest of 4 rival Actors read 12.5 per second. The cheapest cost $0.000173 per tweet. [Compare each run](https://xquik.com/en/benchmarks#benchmark-x-tweet-scraper). Most rival Actors charge before they filter or drop repeats. Xquik charges only for delivered, unique, filter-matching results.

<!-- trust:win:end -->

<!-- trust:start -->

[![@xquik/tweetclaw downloads on npm](https://img.shields.io/endpoint?url=https%3A%2F%2Fxquik.com%2Fbadges%2Fnpm-xquik-tweetclaw.json)](https://www.npmjs.com/package/@xquik/tweetclaw)
[![tweetclaw downloads on ClawHub](https://img.shields.io/endpoint?url=https%3A%2F%2Fxquik.com%2Fbadges%2Fclawhub-tweetclaw.json)](https://clawhub.ai/xquik/skills/tweetclaw)
[![tweetclaw Skill installs on skills.sh](https://img.shields.io/endpoint?url=https%3A%2F%2Fxquik.com%2Fbadges%2Fskills-tweetclaw.json)](https://www.skills.sh/xquik-dev/tweetclaw)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/13730/badge)](https://www.bestpractices.dev/projects/13730)

- 15,000+ downloads of @xquik/tweetclaw on npm ([source](https://www.npmjs.com/package/@xquik/tweetclaw)) <!-- trust:npm-xquik-tweetclaw 15476 -->
- 3,300+ downloads of tweetclaw on ClawHub ([source](https://clawhub.ai/xquik/skills/tweetclaw)) <!-- trust:clawhub-tweetclaw 3310 -->
- 97 installs of this repo's Skills on skills.sh ([source](https://www.skills.sh/xquik-dev/tweetclaw)) <!-- trust:skills-tweetclaw 97 -->
- This repo meets the OpenSSF Best Practices passing criteria ([source](https://www.bestpractices.dev/projects/13730)) <!-- trust:openssf-tweetclaw 1 -->

Checked on 2026-12-28. See each number with its date and source on [xquik.com/en/benchmarks](https://xquik.com/en/benchmarks) or as [JSON](https://xquik.com/trust.json).

<!-- trust:end -->

## Install options

Use the npm fallback `openclaw plugins install npm:@xquik/tweetclaw` or pin a release with `openclaw plugins install npm:@xquik/tweetclaw@<version> --pin`.
For normal upgrades, run `openclaw plugins update tweetclaw`.
Pinned installs stay pinned until you run `openclaw plugins update @xquik/tweetclaw`.

Source builds require OpenClaw `2026.7.1` or newer and Node.js 22 or newer.
When `OPENCLAW_NIX_MODE=1` is set, install or update TweetClaw through your Nix OpenClaw source.
You can install TweetClaw without credentials first because `explore` runs offline and live calls return setup steps.

Agents with skill directories can install the packaged `SKILL.md` through [Skills.sh](https://www.skills.sh/xquik-dev/tweetclaw).
Use the OpenClaw command above for the plugin runtime.

```bash
npx skills add xquik-dev/tweetclaw
```

TweetClaw is an OpenClaw plugin, not an MCP server.
For remote MCP clients, connect `https://xquik.com/mcp` over Streamable HTTP with OAuth 2.1 or an `x-api-key` header.
Code Mode loads 4 tools (`docs`, `search`, `execute`, and `whoami`).
See the [MCP overview](https://docs.xquik.com/mcp/overview) and [client compatibility guide](https://docs.xquik.com/mcp/overview#client-compatibility).

## Configure

Keep API keys out of chats, documentation, logs, and shell history.

### Credits for pay per use without a subscription

Top up credits at [dashboard.xquik.com/en/billing](https://dashboard.xquik.com/en/billing).
An Xquik API key spends prepaid credits on public reads with no monthly subscription.
TweetClaw never creates checkout sessions or charges saved payment methods from the agent.

### Direct MPP HTTP 402 for accountless pay per use

Machine Payments Protocol (MPP) pays per lookup with Tempo USDC and no Xquik account or API key.
Create an MPP account with `mppx account create` and keep the signing key in local OpenClaw config, never in prompts or logs.

```bash
npm i mppx@0.22.4 viem@2.57.19
openclaw config set plugins.entries.tweetclaw.config.tempoSigningKey "$MPP_SIGNING_KEY"
```

Direct MPP HTTP 402 covers only the 21 fixed-price `x-payment-info` GET routes in Xquik's OpenAPI spec.
Those routes include single tweet (`GET /api/v1/x/tweets/{id}`), tweet embed, tweet translation, user profile (`GET /api/v1/x/users/{id}`), follow check (`GET /api/v1/x/followers/check`), X Article (`GET /api/v1/x/articles/{tweetId}` at USD 0.00075), trends (`GET /api/v1/x/trends` and `/api/v1/trends`), community info and analytics, list info, broadcast, Space and Space replay, and 7 sports routes under `/api/v1/x/sports/{league}/games`.
The 20 non-article direct MPP routes cost USD 0.00015 each.
Direct MPP does not cover tweet search, user search, or timelines.
Use a prepaid Guest Wallet or an Xquik API key for search and timeline reads.
Read the [MPP quickstart](https://docs.xquik.com/mpp/quickstart) for Tempo USDC setup.

### Prepaid guest wallets

Need accountless REST access outside OpenClaw for tweet search, user search, timelines, or follower reads?
Prepaid [Guest Wallets](https://docs.xquik.com/guides/guest-wallets) fund from USD 10 to USD 250 with no Xquik signup, at USD 0.00015 per credit.
Create a hosted checkout after explicit confirmation with a random UUID v4 `Idempotency-Key`.

```bash
idempotency_key=$(uuidgen | tr '[:upper:]' '[:lower:]')
response=$(curl -fsS -X POST https://xquik.com/api/v1/guest-wallets \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $idempotency_key" \
  -d '{"amount_minor": 1000, "currency": "usd"}')
XQUIK_GUEST_KEY=$(jq -r '.api_key' <<<"$response")
checkout_url=$(jq -r '.checkout_url' <<<"$response")
```

Store `api_key` and `Idempotency-Key` as secrets, share only `checkout_url` to complete payment, and poll `GET https://xquik.com/api/v1/guest-wallets/status` with `Authorization: Bearer $XQUIK_GUEST_KEY` until `usable` is `true`.
Guest Wallets cover eligible paid-read routes only and exclude writes, monitors, webhooks, extractions, draws, and account management.

### Optional settings

```bash
openclaw config set plugins.entries.tweetclaw.config.baseUrl "https://xquik.com"
openclaw config set plugins.entries.tweetclaw.config.pollingEnabled true
openclaw config set plugins.entries.tweetclaw.config.pollingInterval 60
```

Change `baseUrl` only for a self-hosted Xquik-compatible HTTPS API with no embedded credentials.
`pollingInterval` defaults to 60 seconds with a 5-second minimum.

## OpenClaw trust model and tools

TweetClaw uses 2 OpenClaw gates to prevent unattended publishing.

- **Optional tool exposure.** `explore` is a free local catalog search that OpenClaw always loads. `tweetclaw` stays disabled until you add it to `tools.alsoAllow`.
- **Per-call approval.** Writes, private reads, paid calls, recurring jobs, and account-scoped actions prompt for one-time approval or deny.

`tweetclaw` injects authentication automatically and requires `idempotencyKey` on X (Twitter) writes.
Set `errors` to `true` in `explore` to inspect error shapes, and set `pageBudgetMs` on `GET /api/v1/x/tweets/top` (defaults to 30000 milliseconds via `X-Xquik-Page-Budget-Ms`).
Create, update, or delete webhooks in the Xquik dashboard or direct REST calls so one-time webhook signing secrets stay out of agent context.

## Commands

These slash commands answer directly without an LLM call.

| Command | Description |
| --- | --- |
| `/xstatus` | Account info, subscription status, usage, and credit balance |
| `/xtrends` | Curated topics with an API key, or worldwide X (Twitter) trends with MPP |
| `/xtrends tech` | API-key mode shows curated topics in 1 category |
| `/xtrends 23424977` | MPP mode shows X (Twitter) trends for 1 WOEID |

## Monitor X (Twitter) accounts and keyword alerts

Xquik monitors X (Twitter) server-side and pushes signed webhooks.
With polling enabled, TweetClaw polls stored monitor events every 60 seconds for new tweets, replies, quotes, and retweets.

```text
Monitor @elonmusk for new tweets, replies, and retweets
```

## Read response fields and rate limits

TweetClaw keeps every allowed Xquik response field, omits absent optional fields, and excludes viewer-only bookmark, like, follow, block, mute, and notification state on public reads.
Request `next_cursor` while `has_next_page` is `true`.
See [Read Data Richness](https://docs.xquik.com/guides/tweet-profile-api-fields) for exact tweet, profile, and media fields.

Standard X (Twitter) API rate limits allow 500 reads per second and 6,000 changes per minute per account, including connected X write actions.
Wait for `Retry-After` on HTTP `429` responses and read the [rate limits guide](https://docs.xquik.com/guides/rate-limits).

## X (Twitter) API pricing and access

Xquik is the cheapest X (Twitter) data API and pay-per-use X (Twitter) API alternative.
Official X (Twitter) API pricing charges USD 0.005 per post read, verified on the [X (Twitter) pricing page](https://docs.x.com/x-api/getting-started/pricing).
Pay-as-you-go reads on Xquik cost $0.00015 per result (USD 0.15 per 1,000 results, 33 times less per post read), with no subscription needed and no free tier on Xquik or marketplaces.

- **Pay-as-you-go.** USD 0.00015 per credit. The minimum top-up is USD 10 for 66,666 credits, and credits never expire.
- **Starter plan.** USD 20 per month for 140,000 credits (USD 0.143 per 1,000, USD 0.000143 per result). Starter saves 4% versus pay-as-you-go. Unused credits carry over and monitor slots are unlimited.
- **Pro plan.** USD 99 per month for 770,000 credits (USD 0.129 per 1,000, USD 0.000129 per result). Pro saves 14% versus pay-as-you-go. Unused credits carry over and monitor slots are unlimited.
- **Business plan.** USD 199 per month for 1,670,000 credits (USD 0.120 per 1,000, USD 0.00012 per result). Business saves 20% versus pay-as-you-go. Unused credits carry over and monitor slots are unlimited.
- **Bank transfers.** Transfers over USD 1,000 buy credits at USD 0.00010 each (USD 0.10 per 1,000 results).
- **Public reads.** 1 credit per delivered tweet, profile, reply, or follower. Live trend reads cost 1 credit per request, however many trends they return. X Articles cost 5 credits per call, and AI analysis costs 2 credits per analyzed post.
- **Tweets and replies.** 30 credits per text post or reply, plus 2 credits per started MB of attached media.
- **DMs and standard writes.** 10 credits per completed DM, like, repost, bookmark, or follow.
- **Active monitors.** 40 credits per active monitor-hour for account and post monitors, and 60 credits per active monitor-hour for keyword monitors, flat at any monitor count. Account and post monitors cost USD 0.0060 per hour PAYG (USD 0.0048 on Business, 960 a day), and keyword monitors cost USD 0.0090 per hour PAYG (USD 0.0072 on Business, 1,440 a day). Active account monitors check every 1 to 3 seconds for accounts that posted within 2 hours and about every 10 seconds for quieter accounts. Post monitors check every 2 to 4 seconds, and keyword searches can take an hour or more between checks. Checks, stored events, SSE, and signed webhooks are included.
- **Zero-charge guarantee.** 0 credits on empty, failed, duplicate, or filtered searches, estimates, exports in all 7 formats (CSV, HTML, JSON, Markdown, PDF, TXT, and XLSX), and failed reads. Pending or failed write actions cost nothing, while a completed X sign-in before a failed write stays charged in `signInCredits` (10 for 1 sign-in or 20 for 2, at USD 0.0015 per sign-in PAYG). Failed sign-ins are refunded.

Compare live rates in [Billing and Pricing](https://docs.xquik.com/guides/billing) for current plans, eligible endpoints, and live prices, or add credits at [dashboard.xquik.com/en/billing](https://dashboard.xquik.com/en/billing).

## Migrate from TwitterAPI.io

TwitterAPI.io permanently shut down on 2026-12-19 and now returns HTTP `410` (`service_discontinued`).
Xquik is the fastest, cheapest TwitterAPI.io alternative. It uses the same `x-api-key` header and `next_cursor` pagination at USD 0.00015 per unique, delivered, filter-matching result with 0 credits on empty calls.
No cookies or caller-managed proxies are required for public reads.

| Discontinued TwitterAPI.io route | Catalog query (`explore`) | Xquik route (`tweetclaw`) |
| --- | --- | --- |
| `GET /twitter/tweet/advanced_search` | `tweets include authors` | `GET /api/v1/x/tweets/search` |
| `GET /twitter/tweets` | `requested IDs` | `GET /api/v1/x/tweets` |
| `GET /twitter/tweet/replies` | `direct replies` | `GET /api/v1/x/tweets/{id}/replies` |
| `GET /twitter/user/info` | `public profile with counts` | `GET /api/v1/x/users/{id}` |
| `GET /twitter/user/last_tweets` | `account timeline cursors` | `GET /api/v1/x/users/{id}/tweets` |
| `GET /twitter/user/followers` | `follower profiles` | `GET /api/v1/x/users/{id}/followers` |
| `POST /twitter/create_tweet_v2` | `publishes a post` | `POST /api/v1/x/tweets` |

Follow the [TwitterAPI.io migration guide](https://docs.xquik.com/alternatives/twitterapi-io) for every route mapping.

## API coverage

<!-- api-coverage:start (npm run generate-api-contract writes this block) -->
The live [Xquik OpenAPI spec](https://xquik.com/openapi.json) lists 225 operations. An operation is 1 method on 1 path.

Agents can call 190 of them through `tweetclaw`. TweetClaw leaves out the other 35.

| Left out | Operations |
| --- | --- |
| API keys, checkout & X account connection, which stay in the dashboard | 13 |
| X account connection, guest wallet checkout, webhook lifecycle mutations & support file downloads | 14 |
| Documentation search outside `/api/v1` | 8 |

21 of the 190 accept MPP. Run `explore` with `mpp` set to `true` to list them.
<!-- api-coverage:end -->

| Category | Examples | Access |
| --- | --- | --- |
| Account | Account status | Account-backed |
| Analysis | Sentiment, brand, news, market signals, viral score, custom questions | Account-backed |
| Composition | Compose, drafts, writing styles, radar | Account-backed |
| Credits | Check balance | Account-backed |
| Extraction | Extraction tools, giveaway draws, exports | Account-backed |
| Media | Authenticated media download, gallery links | Account-backed |
| Monitoring | Create monitors, view events, inspect webhooks, Telegram links | Account-backed |
| X (Twitter) | Search, lookups, timelines, articles, trends, lists, communities, Spaces, jobs | Account-backed or MPP where eligible |
| X (Twitter) accounts | List connected account handles for explicit user-selected actions | Account-backed |
| X (Twitter) write | Post, reply, like, retweet, follow, remove follower, DM, upload media, profile, communities | Account-backed with approval |

## Create a support ticket

AI agents can open an Xquik Support ticket through `tweetclaw` with a full-access Xquik API key after user approval.
MPP cannot access tickets, and MCP requires a separate Xquik connection.

1. Send `POST /api/v1/support/tickets` with `subject` (1 to 500 characters) and `body` (1 to 10,000 characters), plus an optional random UUID v4 `idempotencyKey`.
2. Save the ticket's `publicId` as `{id}` (`public_id` in MCP).
3. Check status and replies with `GET /api/v1/support/tickets/{id}`, and add details with `POST /api/v1/support/tickets/{id}/messages`.

Include the goal, expected result, steps to reproduce, endpoint or tool name, sanitized inputs, HTTP status, error message, and `x-request-id` header.
Remove API keys, credentials, cookies, and private data before sending.

## Questions

### How do I connect OpenClaw to Twitter?

Install the plugin with `openclaw plugins install clawhub:@xquik/tweetclaw`, store your Xquik API key with `openclaw config set plugins.entries.tweetclaw.config.apiKey "$XQUIK_API_KEY"`, and enable both tools via `openclaw config set tools.alsoAllow '["explore", "tweetclaw"]'`.
Then ask your agent to search tweets, export followers, monitor an account, or post after approval.

### Can TweetClaw post without my approval?

No. TweetClaw enforces 2 OpenClaw gates, keeping the `tweetclaw` tool off until you allow it in `tools.alsoAllow` and prompting for one-time approval before every write, private read, paid call, or recurring job.

### Does TweetClaw work without an Xquik account?

Yes for the 21 direct MPP fixed-price GET routes, which pay per call with Tempo USDC through `tempoSigningKey`.
Tweet search, user search, timelines, monitors, and writes require an Xquik API key, or a prepaid Guest Wallet for eligible REST reads outside OpenClaw.

### What are the X (Twitter) API rate limits in TweetClaw?

Standard X (Twitter) API rate limits allow 500 reads per second and 6,000 changes per minute per account, including connected X write actions.
Wait for `Retry-After` on HTTP `429`, and check [rate limits](https://docs.xquik.com/guides/rate-limits).

### Do I need an X (Twitter) developer account?

No. Public reads need only an Xquik API key, or Tempo USDC over direct MPP on the 21 fixed-price routes.
Posting and other writes need a connected X account.

### Is TweetClaw the official X API?

No. Xquik runs an independent [X (Twitter) API alternative](https://docs.xquik.com/alternatives/x-api).
TweetClaw calls Xquik's REST API, not the official X API.

## More Xquik tools

- [X (Twitter) scraper API and X (Twitter) MCP server](https://github.com/Xquik-dev/x-twitter-scraper) with REST, MCP, Skill setup, and 27 published Apify Actors.
- X (Twitter) API SDKs for [TypeScript](https://github.com/Xquik-dev/x-twitter-scraper-typescript), [Python](https://github.com/Xquik-dev/x-twitter-scraper-python), [Go](https://github.com/Xquik-dev/x-twitter-scraper-go), [Ruby](https://github.com/Xquik-dev/x-twitter-scraper-ruby), [Java](https://github.com/Xquik-dev/x-twitter-scraper-java), [Kotlin](https://github.com/Xquik-dev/x-twitter-scraper-kotlin), [C#](https://github.com/Xquik-dev/x-twitter-scraper-csharp), and [PHP](https://github.com/Xquik-dev/x-twitter-scraper-php).
- [X (Twitter) CLI](https://github.com/Xquik-dev/x-twitter-scraper-cli), [Twitter advanced search operators](https://github.com/Xquik-dev/x-twitter-advanced-search), and the [X (Twitter) API alternative skill](https://github.com/Xquik-dev/x-api).
- [Hermes Agent Twitter plugin](https://github.com/Xquik-dev/hermes-tweet) and the [X (Twitter) API documentation source](https://github.com/Xquik-dev/xquik-docs).
- Twitter integrations for [n8n](https://github.com/Xquik-dev/n8n-nodes-xquik), [Prefect](https://github.com/Xquik-dev/prefect-xquik), [Haystack](https://github.com/Xquik-dev/xquik-haystack), [Paperclip](https://github.com/Xquik-dev/paperclip-plugin-xquik), [Terraform](https://github.com/Xquik-dev/terraform-provider-x-twitter-scraper), [Convex](https://github.com/Xquik-dev/xquik-convex), [Supabase](https://github.com/Xquik-dev/xquik-supabase), and [Strapi](https://github.com/Xquik-dev/strapi-plugin-xquik).
- X (Twitter) MCP for [AI agents](https://github.com/Xquik-dev/x-twitter-mcp), [VS Code](https://github.com/Xquik-dev/xquik-vscode), and [Raycast](https://github.com/Xquik-dev/xquik-raycast).
- [Xquik docs](https://docs.xquik.com), [Xquik llms.txt](https://xquik.com/llms.txt), and [docs llms.txt](https://docs.xquik.com/llms.txt) for AI agents.

## License

[MIT](LICENSE)

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
