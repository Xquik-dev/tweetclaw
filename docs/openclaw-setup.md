# Set Up TweetClaw in OpenClaw

Install, configure, and verify the TweetClaw OpenClaw X (Twitter) plugin.

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.

## Plugin tools

TweetClaw registers 2 structured tools.

- `explore` searches the local catalog for free, with no network request.
- `tweetclaw` calls catalog-listed Xquik API paths live.

Without credentials, `explore` works and live calls return setup guidance.

## Install

Install the verified ClawHub listing.

```bash
openclaw plugins install clawhub:@xquik/tweetclaw
```

OpenClaw tracks the ClawHub package and keeps npm fallback metadata.
Use `openclaw plugins install npm:@xquik/tweetclaw` for the fallback.
Release checks require a packed artifact, not a repository folder.

Source builds require OpenClaw `2026.7.1` or newer.

`OPENCLAW_NIX_MODE=1` disables plugin install and update commands.
Install or update TweetClaw through your Nix OpenClaw source instead.

## Update

Update through the tracked source.

```bash
openclaw plugins update tweetclaw
```

For reproducible production installs, pin a published npm version.

```bash
openclaw plugins install npm:@xquik/tweetclaw@<version> --pin
```

Pinned installs stay pinned. Run `openclaw plugins update @xquik/tweetclaw` to
return to the stable release line.

## Verify runtime loading

After install or update, inspect the runtime and bundled skill.

```bash
openclaw plugins inspect tweetclaw --runtime --json
openclaw skills info tweetclaw
```

Confirm these items.

- The `tweetclaw` plugin loads.
- The `explore` tool is available.
- The optional `tweetclaw` tool loads when your profile allows it.
- The `before_tool_call` approval hook runs for risky `tweetclaw` calls.
- The `xtrends` command is registered.
- The TweetClaw skill is visible to the agent.

If the Gateway does not reload automatically, run `openclaw gateway restart`.

For packaged release checks, validate the installed artifact instead of the source checkout.

```bash
npm pack
openclaw plugins install npm-pack:./xquik-tweetclaw-<version>.tgz
openclaw plugins inspect tweetclaw --runtime --json
```

Generated metadata checks target simple `defineToolPlugin` packages.
TweetClaw uses `definePluginEntry` for tools, commands, approvals, and polling.
The packed artifact smoke test proves local release health.

Maintainers should also run the deterministic source gate after building.

```bash
npm run check-openclaw-platform-fitness
```

The gate checks package metadata, runtime entries, tool ownership, approvals, and commands.
It also validates documentation and the packaged Skill.

For slow install or inspect debugging, trace lifecycle timings to stderr.

```bash
OPENCLAW_PLUGIN_LIFECYCLE_TRACE=1 openclaw plugins inspect tweetclaw --runtime --json
```

## Enable live API calls

If the Skill is visible but its tools are not, add both names.

```bash
openclaw config set tools.alsoAllow '["explore", "tweetclaw"]'
```

Use `tools.alsoAllow` to preserve the current tool profile.

## Approval model

TweetClaw uses 2 distinct gates.

- `tweetclaw` stays optional until you opt in.
- The approval hook runs before OpenClaw executes risky `tweetclaw` calls.

TweetClaw requests approval for writes, private reads, paid calls, and recurring jobs.
Approval prompts offer one-time approval or deny.
They never grant persistent trust for future account actions.

## Credential modes

TweetClaw has 3 modes.

| Mode | Required config | Use it for |
|------|-----------------|------------|
| Explore-only | none | Install checks, docs, and endpoint discovery |
| API key | `plugins.entries.tweetclaw.config.apiKey` | Account-backed workflows plus prepaid public paid-read routes |
| MPP | `plugins.entries.tweetclaw.config.tempoSigningKey` | Direct pay-per-use read routes with no Xquik account |

Store credentials in OpenClaw plugin config.
Never paste keys, passwords, cookies, or payment details into chats, docs, or logs.
Keep credentials out of issues, screenshots, and tool arguments.

Create an API key at [dashboard.xquik.com](https://dashboard.xquik.com/en/api-keys).
Set up API key mode.

```bash
openclaw config set plugins.entries.tweetclaw.config.apiKey "$XQUIK_API_KEY"
```

Set up MPP mode.

```bash
npm i mppx@0.22.4 viem@2.57.19
openclaw config set plugins.entries.tweetclaw.config.tempoSigningKey "$MPP_SIGNING_KEY"
```

## Base URL

The default API base URL is `https://xquik.com`.
Change it only for a trusted Xquik-compatible HTTPS API.

```bash
openclaw config set plugins.entries.tweetclaw.config.baseUrl "https://xquik.com"
```

TweetClaw rejects non-HTTPS URLs and URLs with embedded credentials.

## Event polling

Polling only reads events for monitors you already created.
It never creates monitors, posts content, or changes account state.

Disable polling in isolated install tests unless notification delivery is under test.

```bash
openclaw config set plugins.entries.tweetclaw.config.pollingEnabled false
```

The default interval is 60 seconds.
The config schema and runtime enforce a 5-second minimum.

```bash
openclaw config set plugins.entries.tweetclaw.config.pollingInterval 60
```

## First checks

Use `explore` before live calls.

```json
{ "query": "tweet search", "limit": 5 }
```

For MPP mode, filter for eligible endpoints.

```json
{ "mpp": true, "method": "GET", "limit": 25 }
```

For live calls, pass only catalog-listed `/api/v1/...` paths.
Put query parameters in `query`, not inside `path`.

## Fix setup problems

If install fails, verify OpenClaw `2026.7.1` or newer and install the published package.

If tools are hidden, run `--runtime --json` and add `explore` and `tweetclaw` to `tools.alsoAllow`.

If live calls return setup guidance, configure either `apiKey` or `tempoSigningKey`.

If an MPP call is rejected, run `explore` with `mpp: true`.
Direct MPP covers tweet lookup, user lookup, follower check, articles, and communities.
It also covers regional trends and X (Twitter) trends.
Other paid reads use an API key with prepaid credits.
Media downloads require account-backed access.

If a path is rejected, remove query strings and fragments from `path`.
Pass those fields through the structured `query` object instead.

If an HTTP `429` occurs, wait for `Retry-After`.
See [X (Twitter) rate limits](https://docs.xquik.com/guides/rate-limits) for read and change limits and `Retry-After` handling.

AI agents can always [create a support ticket](agent-workflows.md#create-a-support-ticket)
with `POST /api/v1/support/tickets`. Get the user's approval first.
