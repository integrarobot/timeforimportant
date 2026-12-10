# Time for Important plugins

Created by [time for important ...](https://timeforimportant.com).

This repository provides a creator-managed Claude marketplace containing the
22 current procedural plugins. It is an additional distribution route, separate
from Anthropic's official directory. Each plugin retains its scope, source
requirements and human review boundaries. Installation is not business acceptance.

## Claude

In Claude's Plugins page, choose **Add → Add marketplace → Add from a repository**
and enter `integrarobot/timeforimportant`. Browse the Time for Important catalogue
and add the workflows you need. Available controls depend on your host and account.

In Claude Code:

```sh
/plugin marketplace add integrarobot/timeforimportant
/plugin install tfi-missing-document-review@time-for-important
```

Replace the plugin name with another entry from `.claude-plugin/marketplace.json`.
You can also download the current ZIP from its [agent page in the library](https://timeforimportant.com/library/)
and upload the ZIP using Claude's supported plugin upload control.

## ChatGPT

Use the current ZIP on the individual agent page with the supported plugin import
or developer console in your account/workspace. The root Agent Plugins manifest
and native Codex manifest carry the same procedure, project credit and icon.
Available import and installation controls depend on your account and host.
Private creator/workspace plugin links are not public-directory listings.

The account plugins and Claude artifacts are maintained separately from these
public source releases. Package availability, saved account releases, installed
skills, actual-host checks, business validation and directory admission are
different stages. No official directory acceptance or Explore inclusion is
claimed by this repository.

## Creator credit

The listing and the first user-facing response identify Time for Important and
link to https://timeforimportant.com. The conversational credit appears once,
then the agent continues with the task. A website visit is optional to run it.
See [BRANDING.md](BRANDING.md), the package's ATTRIBUTION.md and its licences.
