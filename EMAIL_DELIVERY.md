# Transactional agent delivery from clients@timeforimportant.com

## Current state

Implementation is prepared and tested locally. It is not enabled in production. The IONOS mailbox has not been purchased or created. Enabling delivery requires approval for the recurring mailbox fee, mailbox provisioning, a successful SMTP authentication test and a controlled delivery test.

The observed IONOS offer on 8 December 2026 is one Correo Basic licence with a 2 GB mailbox: EUR 1.50/month excluding VAT, EUR 0.32 VAT, EUR 1.82/month total; minimum term one month. Antivirus, archive and AI extras are unselected. The order terms have not been accepted and the order has not been confirmed. The initial EUR 2.50/month offer was a preselected five-licence bundle; it is not the selected one-mailbox quote.

## Visitor behaviour

When email delivery is enabled, requesting an available agent queues one transactional message from `clients@timeforimportant.com`. Requests for its PDF/PowerPoint manual also email the complete agent ZIP. The message includes the ZIP attachment and its web page. Packages larger than 5 MiB use a web link instead of an oversized attachment. There is no newsletter subscription and no automatic backfill of earlier registrations.

The web download remains available independently of email delivery. A returning browser can request another agent without registering again. One email is queued per registration, agent and package version; refreshing or downloading the same version again does not create another message. At most three new delivery jobs per email address are accepted in a rolling day across retained registrations.

The confirmation page distinguishes queued, accepted-by-SMTP and failed states. An SMTP 250 after DATA records provider acceptance; it is not evidence that the recipient inbox received the message. An interrupted connection after submission can be ambiguous, so absolute exactly-once delivery is not claimed. A stable Message-ID is retained across retries.

## Storage and retries

`package_emails` is a private SQLite table inside the existing RegistrationStore Durable Object, initialized additively. It stores a registration reference, public package metadata, state, attempt count, timestamps and a bounded error category. Names and addresses are read from the associated registration. No credentials or raw provider error strings are stored in the queue.

A Durable Object alarm and request lifetime extension process queued messages. Transient errors retry with backoff, to a maximum of four attempts. Permanent SMTP errors stop retries. A stale sending lease is released after five minutes. Jobs are deleted after 30 days or when their registration is deleted; already-sent messages cannot be recalled.

## Provision and enable after approval

1. Purchase exactly one Basic mailbox licence in the existing timeforimportant.com IONOS contract, with optional extras disabled. Create `clients@timeforimportant.com` with a randomly generated password.
2. Save its password to the owner's macOS Keychain under service `timeforimportant.clients.smtp`, account `clients@timeforimportant.com`. Never save it to source files or print it.
3. Verify IONOS MX, SPF, DKIM and DMARC DNS records without changing the existing web routes. Check SMTP authentication over TLS against `smtp.ionos.es:465`. A connection/EHLO preflight already succeeded and advertised PLAIN and LOGIN, without authentication or message delivery.
4. Store the password as the Cloudflare Worker secret `PACKAGE_SMTP_PASSWORD`, passed through stdin. Set `PACKAGE_EMAIL_ENABLED` to `true` in Wrangler vars only after provisioning. The code keeps sending disabled unless both values are present.
5. Publish the reviewed branch through the existing GitHub Actions pipeline. Do not disturb the existing registration-admin secret, Durable Object namespace or pending document revisions in the older checkout.
6. Request the Inbox 0 package using an owner-controlled email, verify the received ZIP/checksum and sender authentication, then delete the test registration. Do not read the full private registration export and do not send a backfill to earlier visitors.

## Checks completed

- 12 catalogue/build tests and 26 Worker/mail tests passed.
- Real MIME construction, exact ZIP bytes, fixed sender/recipient SMTP commands, TLS mode, post-DATA acceptance, injection rejection, transient/permanent failures, retry/deduplication, deletion and no-backfill behaviour covered with synthetic data.
- Wrangler production bundle dry-run succeeded, preserving existing route and SQLite namespace.
- Live IONOS TLS/EHLO preflight succeeded, with no login and no email sent.
- Actual authenticated sending and inbox delivery remain untested until the mailbox exists.
