# Transactional agent delivery from clients@timeforimportant.com

## Configuration

Replies are received in the IONOS mailbox `clients@timeforimportant.com`. Production delivery uses Resend over HTTPS with the same From and Reply-To address. `PACKAGE_EMAIL_ENABLED=true`, `PACKAGE_EMAIL_TRANSPORT=resend` and the domain-restricted Worker secret `PACKAGE_RESEND_API_KEY` enable delivery. API keys and mailbox passwords must never be committed. The existing Resend plan is preserved; no upgrade or second paid service was purchased. SMTP authentication works locally, but connections from Cloudflare failed on both provider ports, so production uses HTTPS.

## Visitor behaviour

When email delivery is enabled, requesting an available agent queues one transactional message from `clients@timeforimportant.com`. Requests for its PDF/PowerPoint manual also email the complete agent ZIP. The message includes the ZIP attachment and its web page. Packages larger than 5 MiB use a web link instead of an oversized attachment. There is no newsletter subscription and no automatic backfill of earlier registrations.

The web download remains available independently of email delivery. A returning browser can request another agent without registering again. One email is queued per registration, agent and package version; refreshing or downloading the same version again does not create another message. At most three new delivery jobs per email address are accepted in a rolling day across retained registrations.

The confirmation page distinguishes queued, accepted-by-SMTP and failed states. An SMTP 250 after DATA records provider acceptance; it is not evidence that the recipient inbox received the message. An interrupted connection after submission can be ambiguous, so absolute exactly-once delivery is not claimed. A stable Message-ID is retained across retries.

## Storage and retries

`package_emails` is a private SQLite table inside the existing RegistrationStore Durable Object, initialized additively. It stores a registration reference, public package metadata, state, attempt count, timestamps and a bounded error category. Names and addresses are read from the associated registration. No credentials or raw provider error strings are stored in the queue.

A Durable Object alarm and request lifetime extension process queued messages. Transient errors retry with backoff, to a maximum of four attempts. Permanent SMTP errors stop retries. A stale sending lease is released after five minutes. Jobs are deleted after 30 days or when their registration is deleted; already-sent messages cannot be recalled.

## Provisioning and maintenance

1. Ensure the domain has an active mailbox licence. Any new paid licence requires the owner’s approval. Create `clients@timeforimportant.com` with a randomly generated password.
2. Save its password to the owner's macOS Keychain under service `timeforimportant.clients.smtp`, account `clients@timeforimportant.com`. Never save it to source files or print it.
3. Verify IONOS MX, SPF, DKIM and DMARC DNS records without changing the existing web routes. Check SMTP authentication over TLS against `smtp.ionos.es:465`. A connection/EHLO preflight already succeeded and advertised PLAIN and LOGIN, without authentication or message delivery.
4. Verify the Resend sending domain using the DKIM TXT and DNS-only `rsend`/`send` CNAMEs. Preserve IONOS apex MX, SPF, DKIM and DMARC. Keep receiving disabled in Resend. Create a Sending access API key restricted to timeforimportant.com, store it as `PACKAGE_RESEND_API_KEY` through stdin, and set the enable/transport vars above. Preserve the existing Resend plan and its quotas.
5. Publish the reviewed branch through the existing GitHub Actions pipeline. Do not disturb the existing registration-admin secret, Durable Object namespace or pending document revisions in the older checkout.
6. Request the Inbox 0 package using an owner-controlled email, verify the received ZIP/checksum and sender authentication, then delete the test registration. Do not read the full private registration export and do not send a backfill to earlier visitors.

## Checks completed

- Catalogue/build checks and Worker/mail tests cover both available agent packages and transactional delivery.
- Real MIME construction, exact ZIP bytes, fixed sender/recipient SMTP commands, TLS mode, post-DATA acceptance, injection rejection, transient/permanent failures, retry/deduplication, deletion and no-backfill behaviour covered with synthetic data.
- Wrangler production bundle dry-run succeeded, preserving existing route and SQLite namespace.
- Live IONOS TLS/EHLO preflight succeeded, with no login and no email sent.
- Production delivery evidence is kept in the owner’s private task outputs; code tests alone do not prove inbox delivery.
