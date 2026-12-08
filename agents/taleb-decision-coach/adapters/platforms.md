# Environment setup and portable operation

The package depends on capabilities, not a provider name. No provider compatibility is claimed in this release.

| Capability | Check | Fallback |
|---|---|---|
| Instructions | Can the environment load START.md, AGENTS.md and the relevant skill? | Paste the needed procedure into the conversation |
| Evidence | Can it read the sources authorised for this case? | User supplies excerpts with provenance; declare partiality |
| Private writing | Can it create and read back config and events in the agreed location? | Manual Markdown/JSON import/export |
| Recovery | Can a fresh execution recover the same private state? | User attaches the latest record each time |
| Python helper | Does Python 3.9+ run the included tests? | Manual event record following the same schema |
| Native skills | Does the actual platform expose and activate the skill? | Load it as an explicit procedure and name that mode |

Use a dedicated workspace in the user's chosen AI and grant only the needed sources. In environments supporting native skills, follow the current supported installer. A local folder is not automatically visible to a remote executor. A read-only attachment is not writable memory. Do not label these capabilities installed solely from the presence of files.

Start on request, without a scheduler. If the person later asks for recurrence, verify the current provider's actual scheduling mechanism, effective permissions, source access, recovery and destination. Record the real task ID and inspect a later execution. Do not create a recurring task merely because an analysis has a review date.
