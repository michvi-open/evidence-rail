# Changelog

## v0.1.1 — Unreleased (release candidate)

Security fix for the reference app.

- Validator messages and JSON parse errors, which can repeat text from a
  pasted record, and several record- and form-derived values were inserted
  into the page without HTML escaping, so a crafted record could run script.
  All such output is now escaped.
- The page no longer loads web fonts from a third-party service; it uses the
  same font names with system fallbacks and makes no network requests.
- A Content-Security-Policy pins the single inline script by hash and blocks
  network access.
- Regression tests (`node --test tests/*.test.mjs`) and a CI job cover the fix.

Documentation: the data model no longer states an unassessed compatibility
with an external standard. The repository no longer includes the project
charter or the release checklist; the README and the data model now carry
the scope and non-goals references. `packages/js` is marked `private` so it
cannot be published to npm by accident. Licence texts, licence assignments
and copyright notices are unchanged.

Licensing descriptions: the scope notes after the licence texts in `LICENSE`,
`packages/js/LICENSE` and `LICENSE-CC0` now list `packages/js/` with the
Apache 2.0 code and no longer mention the charter. The licence texts are
unchanged, and permissions granted under earlier versions are not affected.

Documentation corrections: `packages/js/README.md` and `README.md` no longer
state that `tests/validate.py` uses the same canonicalization or that the
reference app and the Python harness have been shown to agree; they now say
which checks are and are not automated. The reference app's hash-status
messages no longer say "hash verified" or "tamper-evident": a matching hash
shows the record has not changed since that hash was computed, not who
computed it. The Content-Security-Policy script hash is updated to match.
The data model no longer says the optional `signature` field "enables
non-repudiation": v0.1 specifies no signature algorithm or verification
procedure, the tools do not create or verify signatures, and both signature
fields are covered by `record_hash`. No schema, hashing or signature
behaviour changed.

No change to the schemas, record format, hashing, signatures or examples.
Existing records and their `record_hash` values are unaffected.

## v0.1.0

Prepared for the EvidenceRail v0.1 public release.

Includes:

- Control Evidence Record (CER) schema;
- Review/Outcome Record (ROR) schema;
- trigger and action vocabularies;
- trigger-context schemas;
- positive, negative, and flagship examples;
- Python schema and fixture validation;
- Node validator and hashing helpers;
- static browser reference implementation;
- canonical Michvi schema namespace;
- security, conduct, contribution, and CI scaffolding.

This release does not provide age verification, content moderation, compliance certification, identity verification, platform monitoring, or child-content storage.
