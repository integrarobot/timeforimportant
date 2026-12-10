# Time for Important

Less admin. More time for what matters.

[Browse the live catalogue](https://timeforimportant.com) · [Claude and ChatGPT plugins](PLUGINS.md) · [Licences](LICENSE.md)

A free-to-access library of AI workflow packages focused on audit firms, valuation firms, civil and structural engineering firms, inspection companies and notary offices. Each completed package guides the user's own AI through configuring a specific workflow with their tools, context and review rules.

## Main categories

The home page, navigation and library start with five types of professional firm. Departmental workflows, everyday work and earlier business categories remain accessible in the secondary directory. Existing URLs and package versions are preserved. Inspection proposals are listings in development, not new downloadable or validated packages.

## Availability

[Taleb Decision Coach](agents/taleb-decision-coach/START.md) is available in **Management** as a supervised pilot package: framing, exposure analysis, bounded alternatives and outcome review. Its four procedures, optional journal helper and synthetic cases are included. Named-platform compatibility and production acceptance are unverified.

The catalogue contains **272 workflows across 27 categories**: 24 have downloadable supervised pilot packages; the other 248 remain concepts in development. The creator-managed Claude marketplace lists the 22 current procedural plugins with equivalent ChatGPT packages. Downloads do not establish platform compatibility, business acceptance or official-directory admission. New versions are published after review.

The package files are intended to be free to download. Running them may require a paid AI subscription or other services. GitHub hosts the source files; it does not run the workflows or provide the user's private memory, connectors or scheduled tasks.

## Browse the source

- `content/catalog.json`: agent and category records, availability and package metadata.
- `content/agent-details.json`: proposed workflows, inputs, outputs and review points.
- `content/site.json`: website copy.
- `content/packages/<agent-id>/`: completed downloadable packages, when available.
- `src/assets/`: website styles, scripts, fonts and other assets.
- `tools/`: static website generator using the Python standard library.
- `tests/`: catalogue, package and website checks.

## Build locally

Python 3.9 or later is required. No Python dependencies are needed.

```sh
python3 -m unittest discover -s tests -v
python3 tools/build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8000/. The output directory `dist/` is generated and is not committed.

## Publication

GitHub is the source of truth for public content and package versions. The website is designed to deploy to Cloudflare Workers Static Assets from this repository. See [DEPLOYMENT.md](DEPLOYMENT.md) for the setup and [CONTRIBUTING.md](CONTRIBUTING.md) for package publication.

The catalogue is live at https://timeforimportant.com. GitHub Actions validates and builds each update, then publishes successful pushes to `main` to Cloudflare. Pull requests validate without deployment credentials. HTTPS and the canonical domain redirect are configured; see [DEPLOYMENT.md](DEPLOYMENT.md) for the current setup.

## Reuse and third-party material

Original agent content and documentation use **CC BY 4.0**; original software uses **MIT**. Reuse, adaptation and commercial use are permitted under those licences. Credit Time for Important — Javier Martín and follow [LICENSE.md](LICENSE.md). Third-party components retain their own licences. Average is distributed under the SIL Open Font License 1.1 included in `src/assets/fonts/Average-OFL.txt`. Times New Roman font files are not included.

## Registered website downloads

Visitors register with name and email before downloading packages from the website. Registration data is private; source files remain public. See [REGISTRATION.md](REGISTRATION.md) for the Worker, retention, owner exports and local preview requirements.

## Annual performance review package

[Performance Reviews](agents/performance-reviews/START.md) prepares annual evidence and the manager conversation for any company. It includes a 41-slide guide, five procedures, private continuity design, 84 checklist criteria, 22 fictional AI scenarios and an optional audit helper. The manager makes every assessment. Named-platform compatibility and production acceptance remain unverified.

## Delivery and evidence standard

[Agent standard 1.0](AGENT-STANDARD.md) applies to Inbox 0 0.3.0 and every new package or release. It separates package availability, verified installation and validated use. Shared templates are in standards/agent-v1/. Inbox 0 includes continuity protocols, correction review, runtime controls and full-work pilot metrics. Installation and use remain pending until scoped evidence supports them.
