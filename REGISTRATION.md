# Download registration

Website downloads require a name and email. No password or email ownership check is used. Agent sources remain publicly available on GitHub under their existing open licences; this is a registration gate for this website, not a way to make public files confidential.

## Visitor flow

A download button opens `/register/?next=…`. A valid form stores the registration privately, sets a random 30-day Secure/HttpOnly/SameSite=Lax cookie, and returns to a confirmation page that automatically starts the selected attachment download. A manual link remains available when scripting or automatic downloads are disabled. Returning browsers can download other packages without registering again. ZIP, PDF and PowerPoint attachment URLs are checked server-side, including direct requests. Public diagrams in SVG/PNG and catalogue pages remain accessible.

The registration page lets visitors forget this browser or delete the current registration. Re-registering an existing email creates a separate record and cannot change an earlier registration. There are no marketing subscriptions or verification emails. Requested agent packages are also emailed through the configured transactional mailbox; see [EMAIL_DELIVERY.md](EMAIL_DELIVERY.md) for attachment delivery, queueing and retries.

## Private storage

`RegistrationStore` is a SQLite-backed Cloudflare Durable Object, provisioned by the `registration-v1` migration in `wrangler.jsonc`. It requests Western European placement, without claiming an EU-only guarantee. Public Git history contains its code and schema, never visitor records. Sessions expire after 30 days; an hourly alarm deletes records older than 365 days and removes expired anti-abuse hashes. The form allows ten registrations per hourly network hash and does not store raw IPs.

`assets.run_worker_first = true` ensures the authentication check precedes asset serving. Encoded paths are rejected. Registration pages, API responses and downloads are `private, no-store`; protected responses are never put into a shared application cache. All form mutations require an exact same-origin Origin header. If storage is unavailable, the Worker returns an error rather than releasing an attachment or claiming a successful registration.

## Owner export

`GET /api/registrations/export` requires a separate Bearer secret, `REGISTRATION_ADMIN_TOKEN`; a visitor cookie cannot access it. It returns CSV pages of up to 1,000 records, with an `X-Next-Cursor` header when another page exists. Spreadsheet formula prefixes are escaped. No admin token is accepted in a URL.

On the owner's Mac the deployment token is stored as a generic macOS Keychain item with service `timeforimportant.registration-admin` and account equal to the local username. Export without exposing it:

```sh
python3 tools/export_registrations.py --output "$HOME/Downloads/timeforimportant-registrations.csv"
```

The exporter follows pagination and refuses to save personal data inside this public checkout. Save exports privately and remove them when no longer needed. The endpoint stays closed when its secret is not configured. To rotate the secret, update the Keychain item and use `wrangler secret put REGISTRATION_ADMIN_TOKEN` through stdin; never commit secrets, cookies, CSV exports or production storage.

## Validation and deployment

Run `npm test` (Python catalogue checks and Node SQLite-backed Worker tests), `npm run build`, then `wrangler deploy --dry-run`. Use `wrangler dev` for a functional local preview; the static Python preview cannot process registration forms. Push reviewed source to the configured production branch to deploy through the existing GitHub Actions pipeline. Preserve the Durable Object namespace/migration on subsequent deployments. Do not remove its binding or downgrade to a static-only configuration.

The Inbox 0 snapshot incorporated alongside registration is the version already being served when this change started. Its ZIP SHA-256 is `dc37cc1f3411bfd31bc48aa2c9e35d3431de9404429322904019a11ca5b0e44d`. Pending local document revisions were not substituted into it.
