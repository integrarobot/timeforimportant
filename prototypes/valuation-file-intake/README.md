# Valuation File Intake · interactive application 0.2.0

An English-only browser workspace for administrative valuation-case intake, branded Time for Important. This is a working interactive application, separate from the supervised agent plugin in `agents/valuation-file-intake/`. Neither publication establishes a validated production installation.

[Open the public Claude artifact](https://claude.ai/artifact/6a228pnUdHFcoJms2iGvh4)

## What works

- Create cases and confirm a source/version-specific requirements checklist.
- Read text PDFs (with page references), text and CSV files, or paste document text.
- Suggest a case association only when exactly one registered reference is present.
- Propose a document type from readable text; a person reviews every document.
- Detect identical-content replay with SHA-256, keep changed versions and require explicit version selection.
- Keep ambiguous and unreadable documents pending; manual review requires a named reviewer and a note.
- Record administrative preparation only after requirements, documents and the unassigned inbox are resolved.
- Invalidate preparation when new documents or requirements change the reviewed file.
- Prepare a document-request draft and a source-linked case handoff as copyable text.
- Save a browser-local workspace and export/import its JSON as copyable text. Imports require fresh review.

## How to use

Open the prototype, try the fictional example, then use **Start my workspace** to create a separate workspace. Set the applicable requirements before adding files. Review each association and classification. Complete the administrative checklist in **Review & handoff**; the professional remains responsible for the valuation and delivery.

Text PDFs, TXT and CSV are supported for automatic text reading. Scans, images, protected PDFs and partial readings require inspection of the original. No OCR, mailbox, shared folder, AI model or background task is connected. Classification is a conservative deterministic suggestion, not an LLM reading claim. The optional Claude brief is text you choose to copy into your own AI environment.

## Data, limits and recovery

Files are processed in the viewer's browser, not uploaded by this application. The PDF reader is loaded from Cloudflare's public CDN (cdnjs); the Claude publication variant loads Average from Google Fonts. No case content is sent to these library providers by the app. Requirements and extracted text are stored in localStorage when the browser permits it. This is a personal browser workspace, not a shared database or enterprise access-control system.

Original binary files are not retained across page closure. Exported JSON contains extracted text, case records and decisions for **all** workspace cases; keep it private. Copy the export into a `.json` file to retain it. Restoring replaces the current workspace and resets preparation and document-review acceptance. Corrupt stored data is left untouched; unavailable storage is reported visibly.

Limits: 10 MB per original file, 25 files per batch, 100 workspace documents, up to 60 PDF pages / 100,000 extracted characters before mandatory manual review. Local storage can impose a smaller limit; export before closing if a save fails. Multiple concurrent browser tabs are not supported as a coordinated editing mode.

## Sources and checks

`source/core.js` contains state transitions and review gates; `source/ui.js` the interface and PDF import; `source/style.css` the brand styling. `index.html` embeds the font and illustration for standalone use; `claude-artifact.html` is the readable publication variant with Google Fonts and inline SVG. `build.py` reproduces both variants from this repository's assets.

The local component checks cover 13 scenarios, including duplicate replay, ambiguity, unreadable content, changed requirements, changed versions, restored state and malformed imports. Twenty-four local browser checks exercise the actual interface, PDF text extraction, a new page execution, copyable handoff, review gates, import, corrupt storage and widths from 320 to 1440 pixels. The Claude artifact was then published and public access was verified without a signed-in account. A synthetic pasted document was associated and left pending review in that public runtime. The in-page replacement/cancel confirmation and persistence across a public-page reload were also checked in Claude. The file-chooser event could not be captured by browser automation inside Claude, so live Claude PDF import remains unverified; it passed in the standalone browser app. Real-client usefulness remains unverified.

## Licence and credits

Original software: MIT, see the repository's [MIT licence](../../LICENSES/MIT.txt). Original documentation and illustration: CC BY 4.0, Time for Important — Javier Martín, see [licence overview](../../LICENSE.md). Average: Copyright 2012 The Average Project Authors, SIL OFL 1.1; full notice in `Average-OFL.txt` and the HTML distribution. PDF.js 4.10.38 is loaded from cdnjs under the Apache 2.0 licence, copyright Mozilla Foundation; it is not redistributed here. No Times New Roman font file is supplied.

## Agent companion

The supervised agent plugin source is in [agents/valuation-file-intake](../../agents/valuation-file-intake/START.md). The application and the agent exchange an explicitly exported private JSON snapshot; no live connection is installed. App restoration resets review acceptance. All interface text and generated product outputs are English. Input source documents can use another language.
