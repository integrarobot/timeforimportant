# Runtime controls — supervised prototype

| Control | Implemented boundary | Remaining limitation |
| --- | --- | --- |
| Network | Browser/CLI collector permits HTTPS only to two named official hosts; no supplied arbitrary fetch URLs | Host agent browsing permissions are not controlled by the skill |
| Work | Six sources, one property; 18 second timeout per request; 2 MB response/snapshot limit; up to 50 displayed records/source | No provider-usage billing or host LLM spend cap; no unattended mode |
| Persistence | CLI validates existing checkpoint, writes temp, reads it, preserves previous and renames; browser writes/read-backs localStorage | Device/origin storage is not a business ACL or shared archive; downloads and host attachments need verification |
| Input | Coordinates require confirmation; coarse England bounds and optional seven-digit reference validation | Person must confirm actual country, point and property/reference association |
| Output | No email, filing, signing, payments, case-system mutation or scheduler in the collector | Other tools available to a host model remain governed by host controls |
| Stop | Manual collection ends after the batch; no persistent trigger exists | Active requests finish or time out; closing the tab stops its browser execution |

Permissions and a written prohibition are different. Installation must test actual boundaries. Public example data may be distributed; private firm adaptations, reviewer names and cases must stay private.
