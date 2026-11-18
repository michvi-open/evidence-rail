// Regression tests for HTML injection in reference-app/index.html (audit
// finding ER1). Run: node --test tests/
// Validator messages repeat attacker-chosen keys/values from pasted records,
// and JSON.parse errors echo pasted text, so every innerHTML interpolation must
// be escaped. The single inline script is pinned in the CSP by SHA-256 hash.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('reference-app/index.html', root), 'utf8');
const { payloads } = JSON.parse(readFileSync(new URL('tests/fixtures/xss-payloads.json', root), 'utf8'));
const flagshipCER = () => JSON.parse(readFileSync(new URL('examples/flagship/cer-flagship-under16-circumvention-restriction.json', root), 'utf8')).record;

// Script elements found by tokenizing the page as a browser does (HTML Living
// Standard tokenization), not by pattern matching: tag names are compared
// case-insensitively and end at whitespace, '/' or '>'; quoted attribute values
// may contain '>'; comments and raw-text elements cannot start a script; and a
// script ends at '</script' followed by whitespace, '/' or '>', whatever follows
// (e.g. '</script\t\n bar>'). Dependency-free; Node has no built-in HTML parser.
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes']);
const isSpace = (c) => c === ' ' || c === '\t' || c === '\n' || c === '\f' || c === '\r';
const isAlpha = (c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z');
function readTag(src, i) { // src[i] is the first character of the tag name
  let j = i;
  while (j < src.length && !isSpace(src[j]) && src[j] !== '/' && src[j] !== '>') j++;
  const name = src.slice(i, j).toLowerCase();
  const attrs = {};
  while (j < src.length && src[j] !== '>') {
    if (isSpace(src[j]) || src[j] === '/') { j++; continue; }
    let k = j;
    while (k < src.length && !isSpace(src[k]) && src[k] !== '/' && src[k] !== '>' && src[k] !== '=') k++;
    const attr = src.slice(j, k).toLowerCase();
    j = k;
    while (isSpace(src[j])) j++;
    let value = '';
    if (src[j] === '=') {
      j++;
      while (isSpace(src[j])) j++;
      if (src[j] === '"' || src[j] === "'") {
        const end = src.indexOf(src[j], j + 1);
        value = src.slice(j + 1, end < 0 ? src.length : end);
        j = end < 0 ? src.length : end + 1;
      } else {
        k = j;
        while (k < src.length && !isSpace(src[k]) && src[k] !== '>') k++;
        value = src.slice(j, k);
        j = k;
      }
    }
    if (attr) attrs[attr] = value;
  }
  return { name, attrs, end: j + 1 };
}
function rawTextEnd(src, name, from) { // index of the matching end tag
  for (let k = src.indexOf('</', from); k >= 0; k = src.indexOf('</', k + 2)) {
    const after = src[k + 2 + name.length];
    if (src.slice(k + 2, k + 2 + name.length).toLowerCase() === name && (after === undefined || isSpace(after) || after === '/' || after === '>')) return k;
  }
  return src.length;
}
function scriptElements(src) {
  const found = [];
  let i = 0;
  while ((i = src.indexOf('<', i)) >= 0) {
    if (src.startsWith('<!--', i)) { const e = src.indexOf('-->', i + 4); i = e < 0 ? src.length : e + 3; continue; }
    if (src[i + 1] === '/' || src[i + 1] === '!' || src[i + 1] === '?') { const e = src.indexOf('>', i); i = e < 0 ? src.length : e + 1; continue; }
    if (!isAlpha(src[i + 1])) { i++; continue; }
    const tag = readTag(src, i + 1);
    i = tag.end;
    if (RAW_TEXT.has(tag.name)) {
      const close = rawTextEnd(src, tag.name, i);
      if (tag.name === 'script') found.push({ attrs: tag.attrs, content: src.slice(i, close) });
      const e = src.indexOf('>', close);
      i = e < 0 ? src.length : e + 1;
    }
  }
  return found;
}
const scriptTags = scriptElements(html);
const scripts = scriptTags.filter((s) => !('src' in s.attrs)).map((s) => s.content);
const script = scripts[0];

function cspDirectives() {
  const m = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(html);
  assert.ok(m, 'CSP meta tag present');
  return Object.fromEntries(m[1].split(';').map((d) => d.trim().split(/\s+/)).map(([k, ...v]) => [k, v]));
}

// Pure section of the inline script (vocabularies, canonicalisation, validators,
// escaping helpers): everything before the UI wiring, evaluated without a DOM.
function loadPure() {
  const pure = script.slice(0, script.indexOf('// UI wiring'));
  const context = vm.createContext({ crypto: webcrypto, TextEncoder });
  return vm.runInContext(pure + '\n;({ validateCER, validateROR, escapeHtml, errorItemsHtml })', context);
}

// All innerHTML assignment right-hand sides, scanned with template/brace awareness.
function innerHtmlAssignments(src) {
  const out = [];
  for (const m of src.matchAll(/\.innerHTML\s*=(?!=)/g)) {
    let i = m.index + m[0].length, stack = [], start = i;
    for (; i < src.length; i++) {
      const c = src[i], top = stack.at(-1);
      if (top === 'tpl') {
        if (c === '\\') i++;
        else if (c === '`') stack.pop();
        else if (c === '$' && src[i + 1] === '{') { stack.push('expr'); i++; }
      } else if (c === '`') stack.push('tpl');
      else if (c === '{') stack.push('expr');
      else if (c === '}') stack.pop();
      else if (c === ';' && !stack.length) break;
    }
    out.push(src.slice(start, i).trim());
  }
  return out;
}
// Every ${...} at any depth, with nested template literals collapsed to TPL.
function interpolations(text) {
  const found = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== '$' || text[i + 1] !== '{') continue;
    let depth = 1, j = i + 2, inTpl = 0;
    for (; j < text.length && depth; j++) {
      const c = text[j];
      if (c === '`') inTpl ^= 1;
      else if (!inTpl && c === '{') depth++;
      else if (!inTpl && c === '}') depth--;
    }
    found.push(text.slice(i + 2, j - 1).replace(/`[\s\S]*?`/g, 'TPL').trim());
  }
  return found;
}

test('exactly one inline script, no external scripts, no inline event handlers, no remote resources', () => {
  assert.equal(scripts.length, 1);
  assert.ok(!scriptTags.some((s) => 'src' in s.attrs), 'no external scripts');
  assert.equal(scriptTags.length, 1, 'exactly one <script> element of any case');
  // Script-data escape states ('<!--' inside a script) change where a script ends.
  assert.ok(!script.includes('<!--'), 'inline script contains no <!-- sequence');
  assert.ok(!/<[a-z][^>]*\son[a-z]+\s*=/i.test(html), 'no inline event-handler attributes');
  assert.ok(!/(src|href)="(https?:)?\/\//i.test(html), 'no remote resources');
  assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(html), 'no font CDN');
  assert.ok(!/@import|url\(/.test(html), 'no CSS imports or url() fetches');
});

test('CSP pins the inline script hash and forbids network access', () => {
  const d = cspDirectives();
  const expected = `'sha256-${createHash('sha256').update(script, 'utf8').digest('base64')}'`;
  assert.deepEqual(d['script-src'], [expected], `update the CSP script-src to ${expected}`);
  assert.deepEqual(d['default-src'], ["'none'"]);
  assert.deepEqual(d['connect-src'], ["'none'"]);
  assert.deepEqual(d['object-src'], ["'none'"]);
  assert.deepEqual(d['base-uri'], ["'none'"]);
  assert.ok(!d['script-src'].includes("'unsafe-inline'"));
});

test('every innerHTML interpolation is escaped or renderer-owned', () => {
  const allowed = [/^escapeHtml\(/, /^errorItemsHtml\(/, /^result\.errors\.length$/, /^ror\.outcome_action \?\s*TPL\s*:\s*""$/];
  const assignments = innerHtmlAssignments(script);
  assert.ok(assignments.length >= 10, 'assignments were found');
  for (const rhs of assignments) {
    for (const expr of interpolations(rhs)) {
      assert.ok(allowed.some((re) => re.test(expr)), 'unreviewed innerHTML interpolation: ${' + expr + '}');
    }
    // A bare identifier on the right-hand side would also bypass escaping.
    // Ternaries are allowed only between template literals (checked above).
    assert.ok(/^(`|""|errorItemsHtml\(|(result\.valid|matches)\s*\?\s*`)/.test(rhs), 'unreviewed innerHTML source: ' + rhs.slice(0, 80));
  }
});

test('escapeHtml escapes &, <, >, double and single quotes', () => {
  const { escapeHtml } = loadPure();
  assert.equal(escapeHtml(`&<>"'`), '&amp;&lt;&gt;&quot;&#39;');
});

for (const payload of payloads) {
  test('validator errors render as text for payload ' + JSON.stringify(payload), () => {
    const { validateCER, validateROR, errorItemsHtml } = loadPure();
    const cer = flagshipCER();
    cer[payload] = payload;
    cer.age_state.age_band = payload;
    cer.action.action_type = payload;
    const cerResult = validateCER(cer);
    const rorResult = validateROR({ record_type: 'review_outcome_record', [payload]: 1, review_status: payload });
    for (const result of [cerResult, rorResult]) {
      assert.equal(result.valid, false);
      assert.ok(result.errors.some((e) => e.includes(payload)), 'probe must reach an error message');
      const rendered = errorItemsHtml(result.errors);
      assert.ok(!/[<>]/.test(rendered.replace(/<\/?li>/g, '')), 'unexpected markup: ' + rendered);
    }
  });

  test('JSON.parse error messages render as text for payload ' + JSON.stringify(payload), () => {
    const { errorItemsHtml } = loadPure();
    let message;
    try { JSON.parse(payload + '{'); } catch (e) { message = e.message; }
    assert.ok(!/[<>]/.test(errorItemsHtml([message]).replace(/<\/?li>/g, '')));
  });
}
