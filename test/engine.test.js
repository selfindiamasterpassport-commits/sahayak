import test from 'node:test';
import assert from 'node:assert/strict';
import { findSchemes, matchScheme, evaluateRule, requiredFields, createContext, valueLabel } from '../src/engine.js';
import { loadSchemes, loadQuestions, loadDocuments } from '../src/schemes.js';

const schemes = loadSchemes();
const questions = loadQuestions();
const enCtx = createContext(questions, 'en');
const hiCtx = createContext(questions, 'hi');
const byId = (id) => schemes.find((s) => s.id === id);

test('data loads and has unique ids', () => {
  assert.ok(schemes.length >= 20);
  assert.equal(new Set(schemes.map((s) => s.id)).size, schemes.length);
});

test('farmer with land qualifies for PM-KISAN', () => {
  const r = matchScheme(byId('pm-kisan'), { occupation: 'farmer', landHolding: 'upTo2ha', age: 40, isIncomeTaxPayer: false }, enCtx);
  assert.equal(r.eligible, true);
  assert.equal(r.passed.length, 4);
  assert.match(r.passed.join(' '), /Occupation: one of \[Farmer\]/);
});

test('income tax payer is excluded from PM-KISAN', () => {
  const r = matchScheme(byId('pm-kisan'), { occupation: 'farmer', landHolding: 'moreThan2ha', age: 40, isIncomeTaxPayer: true }, enCtx);
  assert.equal(r.eligible, false);
  assert.ok(r.failed.some((t) => t.includes('Pays income tax')));
});

test('missing facts yield possible, not eligible', () => {
  const r = matchScheme(byId('pm-kisan'), { occupation: 'farmer' }, enCtx);
  assert.equal(r.eligible, false);
  assert.equal(r.possible, true);
  assert.deepEqual(r.missingFields.sort(), ['age', 'isIncomeTaxPayer', 'landHolding']);
});

test('PM-JAY covers poor ration-card families and every senior 70+', () => {
  const poor = matchScheme(byId('ayushman-bharat'), { annualIncome: 200000, hasRationCard: true }, enCtx);
  assert.equal(poor.eligible, true);
  const senior = matchScheme(byId('ayushman-bharat'), { age: 72 }, enCtx);
  assert.equal(senior.eligible, true);
  assert.match(senior.passed.join(' '), /Age: at least 70/);
  const richYoung = matchScheme(byId('ayushman-bharat'), { age: 35, annualIncome: 900000, hasRationCard: true }, enCtx);
  assert.equal(richYoung.eligible, false);
});

test('any-group reports missing fields until one branch can pass', () => {
  const r = matchScheme(byId('ayushman-bharat'), { age: 35 }, enCtx);
  assert.equal(r.possible, true);
  assert.deepEqual(r.missingFields.sort(), ['annualIncome', 'hasRationCard']);
});

test('Ujjwala requires a woman, no LPG, and a poor household', () => {
  const base = { gender: 'female', age: 30, hasLpgConnection: false, isBpl: true };
  assert.equal(matchScheme(byId('ujjwala'), base, enCtx).eligible, true);
  assert.equal(matchScheme(byId('ujjwala'), { ...base, hasLpgConnection: true }, enCtx).eligible, false);
  assert.equal(matchScheme(byId('ujjwala'), { ...base, gender: 'male' }, enCtx).eligible, false);
  assert.equal(matchScheme(byId('ujjwala'), { ...base, isBpl: false, annualIncome: 400000 }, enCtx).eligible, false);
});

test('widow pension checks age window and BPL status', () => {
  const base = { gender: 'female', isWidow: true, age: 50, isBpl: true, hasPension: false };
  assert.equal(matchScheme(byId('ignwps'), base, enCtx).eligible, true);
  assert.equal(matchScheme(byId('ignwps'), { ...base, age: 30 }, enCtx).eligible, false);
  assert.equal(matchScheme(byId('ignwps'), { ...base, age: 82 }, enCtx).eligible, false);
});

test('Stand Up India accepts women or SC/ST entrepreneurs', () => {
  const base = { age: 30, wantsBusinessLoan: true, socialCategory: 'general' };
  assert.equal(matchScheme(byId('stand-up-india'), { ...base, gender: 'female' }, enCtx).eligible, true);
  assert.equal(matchScheme(byId('stand-up-india'), { ...base, gender: 'male', socialCategory: 'sc' }, enCtx).eligible, true);
  assert.equal(matchScheme(byId('stand-up-india'), { ...base, gender: 'male' }, enCtx).eligible, false);
});

test('evaluateRule handles each operator', () => {
  assert.equal(evaluateRule({ field: 'age', op: 'gte', value: 10 }, { age: 10 }).pass, true);
  assert.equal(evaluateRule({ field: 'age', op: 'lte', value: 10 }, { age: 11 }).pass, false);
  assert.equal(evaluateRule({ field: 'occupation', op: 'in', value: ['a', 'b'] }, { occupation: 'b' }).pass, true);
  assert.equal(evaluateRule({ field: 'gender', op: 'neq', value: 'a' }, { gender: 'b' }).pass, true);
  assert.equal(evaluateRule({ field: 'age', op: 'exists' }, { age: 5 }).pass, true);
  assert.equal(evaluateRule({ field: 'age', op: 'exists' }, {}).known, false);
});

test('unknown operator throws loudly', () => {
  assert.throws(() => evaluateRule({ field: 'age', op: 'bogus', value: 1 }, { age: 1 }, enCtx), /Unknown operator/);
});

test('descriptions are localized in Hindi', () => {
  const r = matchScheme(byId('pm-kisan'), { occupation: 'farmer', landHolding: 'upTo2ha', age: 40, isIncomeTaxPayer: false }, hiCtx);
  const why = r.passed.join(' ');
  assert.match(why, /व्यवसाय/);
  assert.match(why, /आयु: कम से कम 18/);
  assert.match(why, /आयकर दाता: नहीं/);
});

test('valueLabel formats booleans, options and numbers per language', () => {
  assert.equal(valueLabel('isIncomeTaxPayer', false, enCtx), 'no');
  assert.equal(valueLabel('isIncomeTaxPayer', false, hiCtx), 'नहीं');
  assert.equal(valueLabel('occupation', 'farmer', hiCtx), 'किसान');
  assert.equal(valueLabel('annualIncome', 300000, enCtx), '3,00,000');
});

test('findSchemes partitions eligible, possible, ineligible', () => {
  const full = {
    age: 65, gender: 'female', residence: 'rural', socialCategory: 'sc', isStudent: false,
    occupation: 'farmer', annualIncome: 100000, landHolding: 'upTo2ha', isUnorganisedWorker: true,
    wantsBusinessLoan: false, wantsSkillTraining: false, isIncomeTaxPayer: false, isBpl: true,
    hasRationCard: true, ownsPuccaHouse: false, hasGirlChildUnder10: true, isWidow: true,
    hasSevereDisability: false, hasBankAccount: false, hasPension: false, hasLpgConnection: false,
  };
  const out = findSchemes(schemes, full, enCtx);
  const ids = out.eligible.map((r) => r.scheme.id);
  for (const id of ['pm-kisan', 'ayushman-bharat', 'old-age-pension', 'ujjwala', 'jan-dhan', 'pm-garib-kalyan', 'sukanya-samriddhi', 'mgnrega', 'ignwps', 'pm-awas-gramin']) {
    assert.ok(ids.includes(id), `expected ${id} in eligible`);
  }
  for (const id of ['pm-kmy', 'pm-sym']) {
    assert.ok(!ids.includes(id), `${id} is for ages 18-40 and must not match a 65-year-old`);
  }
  assert.equal(out.possible.length, 0);
  assert.equal(out.eligible.length + out.possible.length + out.ineligible.length, schemes.length);
});

test('requiredFields covers nested rule groups', () => {
  const fields = requiredFields(schemes);
  assert.ok(fields.includes('age'));
  assert.ok(fields.includes('hasRationCard'));
  assert.ok(fields.includes('gender'));
  assert.equal(new Set(fields).size, fields.length);
});
