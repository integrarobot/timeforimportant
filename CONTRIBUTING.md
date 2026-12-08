# Publishing a package

Keep concepts marked `in-development` until a real, reviewed bundle exists. Do not add a compatibility claim merely because a provider is named in the instructions.

1. Create a versioned ZIP in `content/packages/<agent-id>/` containing `START.md`, the requirements, checklist, operating instructions, diagram, skills and a setup guide. Include the PDF slide document and editable presentation where available.
2. Add the package metadata to the matching agent in `content/catalog.json`: `file`, `version`, `startFile`, `includedFiles`, `requiredTools`, and `launchInstruction`. The `file` path is relative to `content/`. The launch instruction must refer to the declared start file.
3. Set `status` to `available` only after the actual files and instructions have been reviewed. Record tested compatibility with dates and the limits observed. Untested providers remain unverified.
4. Include the applicable CC BY 4.0 and MIT licence notices and attribution in each bundle. Use synthetic examples in public packages. Keep client records, private mailbox data, tokens, local memory and personal configuration outside the repository and outside downloadable ZIPs.
5. Run `python3 -m unittest discover -s tests -v` and `python3 tools/build.py`. Inspect the relevant generated page and download. The generator verifies declared ZIP members and produces a SHA-256 checksum; these checks do not prove the agent works in a user's environment.
6. Commit the public source and bundle. Use a new filename and version for subsequent releases. If a GitHub Release is added, link the exact matching bundle and version.

Free package access does not imply free execution. Explain required AI subscriptions or external tools on the package page. Use GitHub for public reusable materials and version control, Cloudflare for the published site, and the user's authorised tools for execution.
