# GitHub and Cloudflare deployment

## Roles

GitHub stores the public catalogue, agent packages, editable sources and version history. Cloudflare serves the generated website. A small Worker and private SQLite-backed Durable Object handle download registration; see [REGISTRATION.md](REGISTRATION.md). Agent execution is not hosted here.

Use **Cloudflare Workers Static Assets** for this new project. Cloudflare recommends Workers for new Git-connected sites. Static asset requests are currently free and unlimited; account, build, file-size and file-count limits still apply. Large video/audio files should use a suitable media service instead of being committed to Git. GitHub Releases can hold versioned downloadable bundles when they outgrow ordinary repository assets.

## Live domain · 8 December 2026

The catalogue is connected to https://timeforimportant.com with an active Cloudflare Universal SSL certificate. The existing Worker serves the exact route `timeforimportant.com/*`, recorded in `wrangler.jsonc`. The imported IONOS A and AAAA records were preserved; the Worker route serves the static site before the old origin.

`www.timeforimportant.com` is a proxied CNAME to `timeforimportant.com`. The enabled Single Redirect rule `Canonical HTTPS and www` redirects HTTP requests on the apex and all requests on `www` to `https://timeforimportant.com`, preserving the path and query string. The rule is managed in the Cloudflare dashboard, independently of Wrangler.

Authoritative nameservers are `elaine.ns.cloudflare.com` and `gabriel.ns.cloudflare.com`. IONOS MX, SPF, both DKIM CNAMEs, DMARC and autodiscover were preserved. All mail-related CNAMEs are DNS only. Registration and renewal remain with IONOS. Some recursive resolvers may temporarily retain the previous DNS answers.

HTTPS checks against authoritative Cloudflare addresses returned 200 for the home page, library and Inbox Zero concept page, 404 for a missing route, and 301 for HTTP and www, preserving paths and query strings. The Mac's system resolver still returned the old destination during verification.

Workers Builds is connected to `integrarobot/timeforimportant`, with `main` as the production branch. Every push to `main` triggers `npm ci && npm test && npm run build`, followed by `npx wrangler deploy` only if validation and generation succeed. The repository root is `/`; the trigger watches all paths. Other branches do not match this production trigger.

The deployment credential is restricted to the `timeforimportant` Worker and its domain routes and is stored in Cloudflare Builds. No deployment credential is committed to this repository or copied into GitHub secrets. The GitHub Actions workflow remains validation only, avoiding a second deployment pipeline.

Trigger name: `Timeforimportant production (main)`. Build and deployment status can be inspected in the existing Worker's Cloudflare dashboard. A successful GitHub validation run alone does not prove that the Cloudflare deployment succeeded.

## Initial connection

1. The public source is https://github.com/integrarobot/timeforimportant, using `main`. The initial site is https://timeforimportant.javier-198.workers.dev. Continue with the one-time Git connection below to automate future deployments.
2. In Cloudflare, connect only that repository through Workers Builds. Use the repository root as the root directory and `main` as the production branch.
3. Use Node.js 22 or later. Install locked dependencies with `npm ci`.
4. Build command: `npm ci && npm test && npm run build`.
5. Deploy command: `npx wrangler deploy`. `wrangler.jsonc` serves `dist/`, preserves directory-style URLs and uses the generated 404 page. The Worker enforces registration before package attachments; its private storage binding and migrations must be preserved. The optional owner export requires the `REGISTRATION_ADMIN_TOKEN` secret.
6. First verify the generated `workers.dev` address. Check the home page, a category, an agent, search, a missing route and each available package download.
7. Add `timeforimportant.com` only after verifying the preview. Configure `www` and a canonical redirect through the actual Cloudflare account. Preserve any IONOS MX, SPF, DKIM and DMARC records. Do not copy guessed IP addresses or change nameservers until the existing DNS zone has been checked and copied where required.

Cloudflare manages the Git connection, build commands and production branch in its account. These settings are **not** created by committing `wrangler.jsonc`.

## CLI verification and deployment

```sh
npm ci
npm test
npm run deploy:check
# Requires a signed-in Cloudflare account:
npm run deploy
```

Do not enable both a second deployment workflow and Workers Builds for the same branch. The GitHub workflow in this repository only validates; it does not deploy or need Cloudflare credentials.

## Updates and rollback

Edit the sources, validate, and commit reviewed changes. Workers Builds deploys successful production builds from `main`. Revert the relevant commit to restore earlier content and let the normal build run. Keep versioned package filenames and package checksums so readers can identify exactly what they downloaded.

## Official references

- https://developers.cloudflare.com/workers/static-assets/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

## Registration runtime

As of 8 December 2026, package downloads run through the Worker before static asset serving. See [registration operations](REGISTRATION.md) for private storage, retention, owner CSV export and the distinction between website registration and public GitHub access. A static-only rollback would remove the registration gate.
