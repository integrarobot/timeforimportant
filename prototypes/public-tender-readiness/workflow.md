# 04 Workflow and human authority

Standard 1.0, procedure 1.1. Common workflow reference: https://drive.google.com/file/d/1pOhAY7BnzFA9TXkNpHlpVPuFwBZcd265/view .

The existing agent-card viewer remains the intended procedure diagram. The sample implements only the embedded Spain-like comparison path below; it does not validate the general agent.

```mermaid
flowchart TD
  A[Open existing card and static sample] --> B[Explicit buyer country, territory/regime and portal; bidder home country separately]
  B --> C{Supported sample and source versions confirmed?}
  C -- No --> X[Blocked; retain unknowns]
  C -- Yes --> D[Select lots; retain only common and selected-lot requirements]
  D --> E[Manually extracted structured evidence; automatic status comparison]
  E --> F{Missing, unreadable, unknown or conflicting?}
  F -- Yes --> G[Open gaps; no ready state]
  F -- No --> H[Human row review, separate from matched output]
  H --> I[New amendment of same procedure]
  I --> J[Reopen changed requirement; retain prior review in audit]
  J --> K[Unaffected IDs/checks preserved; independent gap remains open]
  K --> L[Save and read back; fresh execution recovers]
  L --> M[Excel-safe matrix and audit export]
  M --> N[Separate human review disposition; no submission or bid decision]
  I -- Replay --> H
  I -- Stale or simultaneous conflict --> X
  I -- Different procedure --> X
```

This is a method diagram, not a verified runtime/host installation. Source changes require review; procedure changes need owner decision, regression and rollback. Updating documentation cannot promote availability or validation. Lifecycle: G0 scoped static build → G1 criteria → G2 engineering evidence → G3 host installation pending → G4 real pilot pending → G5 operational maintenance pending.
