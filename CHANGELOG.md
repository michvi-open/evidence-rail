# Changelog

## v0.1.5

Copyright notice and attribution. The copyright line in `LICENSE` and
`packages/js/LICENSE` now names Shikhar Jha, in place of "The EvidenceRail
Contributors". The Apache 2.0 and CC0 1.0 licence terms are unchanged, and
permissions granted under earlier versions are not affected. The README's
attribution now reads: "EvidenceRail is an independent open-source project
initiated and maintained by Shikhar Jha, with institutional support from
MICHVI LLP." The README refers to the institution as "MICHVI LLP"
throughout. `packages/js` is version 0.1.5.

No change to code, schemas, record format, hashing or example records.
v0.1.4 was tagged but not published as a release; its changes, listed below,
are included in v0.1.5.

## v0.1.4

Documentation corrections. The `description` text of `external_references`
in `schema/cer.schema.json` and of `triggerType` in
`schema/common.schema.json` no longer refers to "Charter §7"; the charter is
not part of this repository. The data model's example for
`age_assurance_reference` now reads "a token ID issued by an age-assurance
provider". `packages/js` is version 0.1.4.

The ROR screen of the reference app now says that `linked_record_hash` is
copied from the pasted CER's stored `record_hash`, and that the CER's hash is
also recomputed and compared with it; it previously said the value was
recomputed. The data model now states that v0.1 does not specify the
Sequential Integrity Profile's chaining rules and that the tools do not create
or verify hash chains, only the shape of `previous_record_hash`; it speaks of
sequence-integrity checks rather than guarantees. The README's "Relationship
to Michvi LLP" section now describes the project as separate from Michvi
LLP's confidential advisory engagements and internal methodologies.

Description text only. The schema structure, identifiers and validation
behaviour, the record format, hashing, signatures and example records are
unchanged; existing records and their `record_hash` values are unaffected.

## v0.1.3

Contact correction. Security reports continue to use GitHub's private
vulnerability reporting; if that cannot be used, `SECURITY.md` now gives
`opensource@michvi.com` as the fallback. `CODE_OF_CONDUCT.md` now offers
`opensource@michvi.com` for conduct reports, in place of "an appropriate
private GitHub channel". `packages/js` is version 0.1.3.

No change to code, schemas, record format, hashing or example records.
v0.1.2 was tagged but not published as a release; its changes, listed below,
are included in v0.1.3.

## v0.1.2

Documentation, licence-description and reference-app message corrections.
The record schemas (`schema_version` 0.1.0), schema identifiers, record
format, hashing, signatures and example records are unchanged; existing
records and their `record_hash` values are unaffected.

Repository contents: the project charter and the release checklist are no
longer included; the README and the data model carry the scope and
non-goals references. `packages/js` is marked `private` so it cannot be
published to npm by accident.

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

The chain view's success message now states only what it compares: each
linked review record's `linked_record_hash` equals the CER's stored
`record_hash`; it does not check `linked_record_id` or show when either hash
was recorded. The `evidenceMetadata` description in
`schema/common.schema.json` and the data model's ROR integrity sentence no
longer call records "independently tamper-evident": a hash supports
comparison against an independently retained, trusted reference value, and a
record and its recomputable hash alone do not establish authenticity or
historical integrity. Description text only; the schema's structure,
identifiers and validation behaviour are unchanged. A code comment in
`packages/js` and the reference app no longer refers to a Python fixture
generator that is not part of this repository.

The ROR schema and data model no longer call a ROR "independently
tamper-evident" or say its `linked_record_hash` lets a verifier "confirm the
base record hasn't drifted"; they use the same qualified explanation as the
CER. The chain view's mismatch message now names the CER's stored
`record_hash`, which is what it compares. The `hash_canonicalization_method`
descriptions say that `JCS-1.0` in the examples is an illustrative metadata
label, not a claim of verified RFC 8785 (JCS) compliance, and that the v0.1
tools do not read the field. Description and UI text only; record formats,
identifiers, field values, hashing, validation and linking are unchanged.

Release metadata: `packages/js` is version 0.1.2, and `SECURITY.md` names
the supported release instead of a release-candidate line.

## v0.1.1 — 2026-11-17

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
with an external standard, and an editorial sentence was removed from charter
section 11. Licence assignments and copyright notices are unchanged.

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
