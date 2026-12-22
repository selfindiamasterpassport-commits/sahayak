import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSchemes, loadQuestions, loadDocuments, questionList } from '../src/schemes.js';
import { OPS, requiredFields } from '../src/engine.js';

const schemes = loadSchemes();
const questions = loadQuestions();
const documents = loadDocuments();

function walkRules(node, visit) {
  if (Array.isArray(node.any)) node.any.forEach((n) => walkRules(n, visit));
  else if (Array.isArray(node.all)) node.all.forEach((n) => walkRules(n, visit));
  else visit(node);
}

test('every scheme has the required metadata', () => {
  for (const s of schemes) {
    for (const key of ['id', 'name', 'nameHi', 'category', 'level', 'summary', 'summaryHi', 'benefit', 'benefitHi', 'applyUrl', 'sourceUrl']) {
      assert.equal(typeof s[key], 'string', `${s.id}: missing ${key}`);
      assert.ok(s[key].trim().length > 0, `${s.id}: empty ${key}`);
    }
    assert.match(s.applyUrl, /^https:\/\//, `${s.id}: applyUrl must be https`);
    assert.match(s.sourceUrl, /^https:\/\//, `${s.id}: sourceUrl must be https`);
  }
});

test('scheme ids are unique', () => {
  assert.equal(new Set(schemes.map((s) => s.id)).size, schemes.length);
});

test('every scheme has at least one valid rule', () => {
  for (const s of schemes) {
    assert.ok(Array.isArray(s.rules) && s.rules.length > 0, `${s.id}: no rules`);
    walkRules({ all: s.rules }, (rule) => {
      assert.ok(OPS[rule.op], `${s.id}: unknown op ${rule.op}`);
      assert.equal(typeof rule.field, 'string', `${s.id}: rule without field`);
      if (rule.op === 'in') assert.ok(Array.isArray(rule.value) && rule.value.length > 0, `${s.id}: in needs a list`);
      if (rule.op === 'gte' || rule.op === 'lte') assert.equal(typeof rule.value, 'number', `${s.id}: ${rule.op} needs a number`);
      if (rule.op === 'eq' || rule.op === 'neq') assert.ok(rule.value !== undefined, `${s.id}: ${rule.op} needs a value`);
    });
  }
});

test('verifiedOn dates, when present, are valid ISO dates', () => {
  for (const s of schemes) {
    if (!s.verifiedOn) continue;
    assert.match(s.verifiedOn, /^\d{4}-\d{2}-\d{2}$/, `${s.id}: bad date`);
    assert.ok(!Number.isNaN(Date.parse(s.verifiedOn + 'T00:00:00Z')), `${s.id}: invalid date`);
  }
});

test('documents referenced by schemes exist in the catalog', () => {
  const ids = new Set(documents.map((d) => d.id));
  for (const s of schemes) {
    assert.ok(Array.isArray(s.documents) && s.documents.length > 0, `${s.id}: no documents`);
    for (const doc of s.documents) assert.ok(ids.has(doc), `${s.id}: unknown document ${doc}`);
  }
});

test('notes are provided in both languages', () => {
  for (const s of schemes) {
    assert.equal(Boolean(s.note), Boolean(s.noteHi), `${s.id}: note/noteHi must come together`);
  }
});

test('questions cover exactly the facts rules use', () => {
  const ruleFields = new Set(requiredFields(schemes));
  const qNames = questionList(questions).map((q) => q.name);
  assert.equal(new Set(qNames).size, qNames.length, 'duplicate question names');
  for (const f of ruleFields) assert.ok(qNames.includes(f), `rule field without a question: ${f}`);
  for (const q of qNames) assert.ok(ruleFields.has(q), `question not used by any rule: ${q}`);
});

test('question metadata is complete and bilingual', () => {
  for (const section of questions.sections) {
    assert.ok(section.title.en && section.title.hi, `section ${section.id}: titles`);
    for (const q of section.questions) {
      assert.ok(q.label.en && q.label.hi, `${q.name}: labels`);
      assert.ok(q.fact.en && q.fact.hi, `${q.name}: fact labels`);
      assert.ok(['number', 'select', 'bool'].includes(q.type), `${q.name}: type`);
      if (q.type === 'select') {
        assert.ok(Array.isArray(q.options) && q.options.length > 0, `${q.name}: options`);
        for (const o of q.options) assert.ok(o.value && o.label.en && o.label.hi, `${q.name}: option labels`);
      }
    }
  }
});

test('documents catalog is complete and unique', () => {
  assert.ok(documents.length >= 15);
  assert.equal(new Set(documents.map((d) => d.id)).size, documents.length);
  for (const d of documents) assert.ok(d.id && d.en && d.hi, `bad document: ${JSON.stringify(d)}`);
});

test('every question option value is used where it matters', () => {
  const land = questionList(questions).find((q) => q.name === 'landHolding');
  assert.deepEqual(land.options.map((o) => o.value), ['none', 'upTo2ha', 'moreThan2ha']);
});
