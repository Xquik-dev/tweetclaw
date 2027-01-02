# Changelog

All notable public changes appear in this file.

## [Unreleased]

### Fixed

- Auto-generate a lowercase UUID v4 `Idempotency-Key` header for non-GET requests when `idempotencyKey` is omitted (preserving valid caller keys) and retry transient network and HTTP failures with the same key.

## [1.11.1] - 2026-12-27

### Security

- Block webhook creation, updates, and deletion in the catalog policy and request layer, and redact webhook signing secrets in tool output (#183). Agents can now call 190 of the 225 operations in the live Xquik OpenAPI spec.

### Changed

- Refresh the bundled API catalog to match the current Xquik OpenAPI spec while keeping webhook lifecycle exclusions active.
- Pass `--manual-override-reason` with the GitHub Actions event name and `CLAWHUB_TOKEN` source in the ClawHub package publish step.

## [1.11.0] - 2026-12-22

### Added

- Catalog `POST /api/v1/webhooks/:id/replay` to replay webhook deliveries. Agents can now call 193 of the 225 operations in the live Xquik OpenAPI spec.
- Add an `errors` option to `explore` so agents can inspect error response fields for matching operations.
- Add `pageBudgetMs` to `tweetclaw` so reads that accept `X-Xquik-Page-Budget-Ms`, including `GET /api/v1/x/tweets/top`, send a page budget header and default to 30000 milliseconds.
- Add support ticket workflow instructions to the `tweetclaw` tool description, `README.md`, and OpenClaw skill docs.
- Add a SHA-pinned GitHub Actions release workflow using npm OIDC provenance and an isolated ClawHub publish job.

### Changed

- Mark `POST /api/v1/compose` with `free` set to `false` in the bundled catalog, so `explore` with `free` set to `true` no longer returns it.
- Pin the optional MPP peer dependencies to exact versions `mppx` 0.22.4 and `viem` 2.57.19. Direct MPP users must upgrade both packages together.
- Raise `POST /api/v1/x/tweets` media limits in the catalog from 4 images or 1 video to 20 images, GIFs, or videos, and increase paged read limits to up to 10,000 rows per page.
- Sync request parameters with the live Xquik OpenAPI spec, including compose generation options, `media_ids` on `POST /api/v1/x/tweets`, `pageSize` on bookmarks and timelines, `ownThreads` on user mentions, and expanded AI analysis filters.
- Sync response fields with the live Xquik OpenAPI spec, including `next_step` on paginated reads, `UserProfile.workExperience`, `communityUnavailable`, and `CommunityMemberPreview.username`.
- Support nested error code payloads alongside flat error and code fields in the request layer.
- Refresh `README.md`, package metadata, and skill guides with X (Twitter) search and bot setup, TwitterAPI.io migration routes, prepaid Guest Wallets, rate limits, and trust metrics.
- Check dependency tree resolution in `bin/check-local` before running the package verification suite.

### Security

- Refuse `GET /api/v1/x/account-connection-links` in the catalog policy and request layer alongside the other account connection link routes.
- Update dev dependency `vite` from 8.3.6 to 8.3.8 to clear critical advisory `GHSA-p4f5-76q4-ffq7`.
- Update `hono`, `@hono/node-server`, `cross-spawn`, `minimatch`, `tar`, `ws`, `semver`, `css-what`, and `parse5` to patched releases so `npm audit` stays clean.
- Harden the local release script to query ClawHub with the fixed `@xquik/tweetclaw` package name and fail if `package.json` names another package.

## [1.10.0] - 2026-11-09

### Added

- Let agents call 9 more operations. Agents can now call 192 of the 223 in the live OpenAPI spec.
- Read monitor events from the event stream. A call waits up to 25 seconds for new events and returns them with the `lastEventId` to resume from.
- Change account settings, open & answer support tickets and read 1 connected X account.

### Changed

- Leave out only API keys, checkout & X account connection, which stay in the dashboard.

## [1.9.0] - 2026-11-09

### Added

- Catalog 8 more operations. Agents can now call 183 of the 223 in the live OpenAPI spec.
- Add bookmarks, blocks, mutes, the follower audit & monitor updates by username.
- Add Twitter bot & scraping guides to the README.

### Changed

- Take the latest descriptions from the spec, including the API key `connectsXAccounts` note.
- Lead the README with the OpenClaw install & dated proof.
- Move the security policy to the repository root. It states the bug bounty reward & real response times.

### Security

- Watch dependencies with Dependabot.

## [1.8.0] - 2026-11-05

### Added

- Catalog 22 more operations. Agents can now call 175 of the 212 in the live OpenAPI spec.
- Add post monitors with their metrics, and the activity feed.
- Add sports games with box scores, plays, rosters, player props, posts & audience.
- Add the shadowban check, Community analytics & news story versions.
- Mark 21 MPP routes, up from 13. Sports games & Community analytics now accept MPP.

### Changed

- Take the latest descriptions from the spec. Analysis settings mention `images`, and extraction jobs return their `url`.
- Show live trust & usage numbers, the p99 server read time & the Convex Component badge in the README.

### Security

- Refuse the 3 API key update & revoke operations, which the API serves only to dashboard sessions.
- Pin minimatch 11.0.4, undici 8.12.3 & zod 4.6.7 so `npm audit` reports no advisory.

## [1.7.1] - 2026-10-14

### Added

- Catalog 4 more read operations. Agents can now call 156 of the 184 in the live OpenAPI spec.
- Add the Community Notes contributor lookup, with the contributor's notes & deleted notes.
- Add the Twitter trends archive of a place.

### Changed

- Take the latest parameter descriptions from the spec. They cover Community IDs, `from:` in Tweet search & the `near` filter.
- Say in the README that TweetClaw installs as an OpenClaw skill, and link the related Xquik repositories.
- Remove code comments from the source. The lint now fails on a new one.

### Security

- Refuse the 10 operations the API serves only to dashboard sessions, on top of the refused account, API key, billing, support & X account paths.

## [1.7.0] - 2026-10-13

### Added

- Catalog 50 more Xquik API operations. Agents can now call 152 of the 180 in the live OpenAPI spec.
- Add user, tweet, community, list, Space, broadcast, job & trend reads.
- Add 6 AI analysis routes, DM deletion, extraction cancel & Telegram webhook links.
- Mark 13 MPP routes, up from 7. List, broadcast, Space, Space replay, tweet translation & tweet embed lookups now accept MPP.
- Add `npm run generate-api-contract`. It builds the catalog from the live OpenAPI spec.

### Changed

- Generate the catalog from the OpenAPI spec. Summaries, parameters, response shapes & MPP prices now come from the spec.
- Take the MPP price of trends, X trends & the follow check from the spec.
- Match each request to its most specific route.
- Treat a redirect answer as an error, and drop 1 trailing slash from a request path.
- Require `idempotencyKey` only where the spec requires the header. Write status polls no longer need one.
- Count operations in 1 generated README block. Other copy no longer states route counts.
- Register the plugin through the OpenClaw SDK entry, with its schema wrapper, tool labels & result metadata.
- Build against OpenClaw 2026.9.6. Supported hosts stay at 2026.7.1 or newer.
- Pin the optional MPP packages to mppx 0.13.4 & viem 2.57.5.
- Publish npm releases with a token from the macOS Keychain. Release npm or ClawHub alone with `--only`.
- Run the REUSE lint in `check:all`.

### Fixed

- Refuse the event stream route, which the tool cannot read.

### Security

- The request layer now refuses any route outside the catalog and any path that is not sent as written.
- Payments are limited to TweetClaw's own requests, with a price cap for each route.
- Update proxy-addr, the MCP SDK, source-map-js & smol-toml to patched releases.

### Removed

- Remove the Dependabot configuration.

## [1.6.44] - 2026-08-21

- Mark secret config fields for registry discovery and remove repeated tool-call scripts.

## [1.6.43] - 2026-08-21

- Replace catalog jargon, remove repeated setup copy, and align the read filter contract.

## [1.6.42] - 2026-08-20

- Remove volatile route counts from package discovery metadata.
- Replace open-ended catalog examples with concrete wording.

## [1.6.41] - 2026-07-30

### Added

- Preserve complete safe tweet, profile, and media response fields.
- Validate rich response shapes against the canonical OpenAPI contract.

### Changed

- Update the catalog to 120 canonical operations.
- Keep the connection-attempt status route dashboard-only.
- Clarify pagination and incomplete-reply recovery guidance.

### Security

- Exclude fetching-account action, permission, and relationship state.

[1.6.41]: https://github.com/Xquik-dev/tweetclaw/releases/tag/v1.6.41
[1.6.42]: https://github.com/Xquik-dev/tweetclaw/releases/tag/v1.6.42
[1.6.43]: https://github.com/Xquik-dev/tweetclaw/releases/tag/v1.6.43
[1.6.44]: https://github.com/Xquik-dev/tweetclaw/releases/tag/v1.6.44
[1.7.0]: https://github.com/Xquik-dev/tweetclaw/releases/tag/v1.7.0
[1.7.1]: https://github.com/Xquik-dev/tweetclaw/releases/tag/v1.7.1
[1.8.0]: https://github.com/Xquik-dev/tweetclaw/releases/tag/v1.8.0
[1.9.0]: https://github.com/Xquik-dev/tweetclaw/releases/tag/v1.9.0
[1.10.0]: https://github.com/Xquik-dev/tweetclaw/releases/tag/v1.10.0
[1.11.0]: https://github.com/Xquik-dev/tweetclaw/releases/tag/v1.11.0
