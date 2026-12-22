// Sahayak rule engine: transparent, explainable, bilingual eligibility matching.
//
// A rule node is one of:
//   { field, op, value }          a simple fact check
//   { any: [node, ...] }          passes when at least one child passes
//   { all: [node, ...] }          passes when every child passes
// A scheme's `rules` array is an implicit `all`.

export const OPS = {
  eq: (a, b) => a === b,
  neq: (a, b) => a !== b,
  in: (a, b) => Array.isArray(b) && b.includes(a),
  gte: (a, b) => typeof a === 'number' && a >= b,
  lte: (a, b) => typeof a === 'number' && a <= b,
  exists: (a) => a !== undefined && a !== null && a !== '',
};

const MISSING = Symbol('missing');
const DEFAULT_CTX = { lang: 'en', fields: {} };

// Build a description context from the question metadata (data/questions.json).
// `fields` may be the full questions.json object or a flat name -> question map.
export function createContext(fields, lang = 'en') {
  const flat = {};
  const list = Array.isArray(fields?.sections)
    ? fields.sections.flatMap((s) => s.questions ?? [])
    : Array.isArray(fields) ? fields : [];
  for (const q of list) flat[q.name] = q;
  if (!Array.isArray(fields) && fields && !Array.isArray(fields?.sections)) Object.assign(flat, fields);
  return { lang, fields: flat };
}

function getField(profile, field) {
  const v = profile?.[field];
  if (v === undefined || v === null || v === '') return MISSING;
  return v;
}

function humanize(field) {
  return field.replace(/([A-Z])/g, ' $1').toLowerCase();
}

function factLabel(field, ctx) {
  const meta = ctx.fields?.[field];
  return meta?.fact?.[ctx.lang] ?? meta?.fact?.en ?? humanize(field);
}

export function valueLabel(field, value, ctx = DEFAULT_CTX) {
  const meta = ctx.fields?.[field];
  const opt = meta?.options?.find((o) => o.value === value);
  if (opt) return opt.label?.[ctx.lang] ?? opt.label?.en ?? String(value);
  if (typeof value === 'boolean') {
    if (ctx.lang === 'hi') return value ? 'हाँ' : 'नहीं';
    return value ? 'yes' : 'no';
  }
  if (typeof value === 'number') {
    const locale = ctx.lang === 'hi' ? 'hi-IN' : 'en-IN';
    try { return new Intl.NumberFormat(locale).format(value); } catch { return String(value); }
  }
  return String(value);
}

function describeRule(rule, ctx) {
  const hi = ctx.lang === 'hi';
  const fact = factLabel(rule.field, ctx);
  const val = valueLabel(rule.field, rule.value, ctx);
  switch (rule.op) {
    case 'eq': return `${fact}: ${val}`;
    case 'neq': return hi ? `${fact}: ${val} नहीं` : `${fact}: not ${val}`;
    case 'in': {
      const vals = (rule.value ?? []).map((v) => valueLabel(rule.field, v, ctx)).join(hi ? ', ' : ', ');
      return hi ? `${fact}: इनमें से एक [${vals}]` : `${fact}: one of [${vals}]`;
    }
    case 'gte': return hi ? `${fact}: कम से कम ${val}` : `${fact}: at least ${val}`;
    case 'lte': return hi ? `${fact}: अधिकतम ${val}` : `${fact}: at most ${val}`;
    case 'exists': return hi ? `${fact}: दिया गया है` : `${fact}: provided`;
    default: throw new Error(`Unknown operator: ${rule.op}`);
  }
}

function evalNode(node, profile, ctx) {
  if (Array.isArray(node?.any) || Array.isArray(node?.all)) {
    const isAny = Array.isArray(node.any);
    const children = isAny ? node.any : node.all;
    const results = children.map((c) => evalNode(c, profile, ctx));
    const sep = isAny ? (ctx.lang === 'hi' ? ' या ' : ' OR ') : '; ';
    const texts = (list) => list.map((r) => r.text).join(sep);

    if (isAny) {
      const pass = results.filter((r) => r.status === 'pass');
      if (pass.length) return { status: 'pass', text: texts(pass), missing: [] };
      const unknown = results.filter((r) => r.status === 'unknown');
      if (unknown.length) return { status: 'unknown', text: texts(unknown), missing: unknown.flatMap((r) => r.missing) };
      return { status: 'fail', text: texts(results), missing: [] };
    }
    const failed = results.filter((r) => r.status === 'fail');
    if (failed.length) return { status: 'fail', text: texts(failed), missing: [] };
    const unknown = results.filter((r) => r.status === 'unknown');
    if (unknown.length) return { status: 'unknown', text: texts(unknown), missing: unknown.flatMap((r) => r.missing) };
    return { status: 'pass', text: texts(results), missing: [] };
  }

  const op = OPS[node.op];
  if (!op) throw new Error(`Unknown operator: ${node.op}`);
  const text = describeRule(node, ctx);
  const value = getField(profile, node.field);
  if (value === MISSING) return { status: 'unknown', text, missing: [node.field] };
  return { status: op(value, node.value) ? 'pass' : 'fail', text, missing: [] };
}

// Evaluate a single rule (simple or grouped). Returns { pass, known, text }.
export function evaluateRule(rule, profile, ctx = DEFAULT_CTX) {
  const r = evalNode(rule, profile, ctx);
  return { pass: r.status === 'pass', known: r.status !== 'unknown', text: r.text };
}

// Match one scheme against a profile. Reports which conditions passed,
// failed, or could not be evaluated because the profile is missing a fact.
export function matchScheme(scheme, profile, ctx = DEFAULT_CTX) {
  const passed = [];
  const failed = [];
  const unknown = [];
  const missing = new Set();
  for (const rule of scheme.rules) {
    const r = evalNode(rule, profile, ctx);
    if (r.status === 'pass') passed.push(r.text);
    else if (r.status === 'fail') failed.push(r.text);
    else {
      unknown.push(r.text);
      for (const f of r.missing ?? []) missing.add(f);
    }
  }
  return {
    scheme,
    eligible: failed.length === 0 && unknown.length === 0,
    possible: failed.length === 0 && unknown.length > 0,
    passed,
    failed,
    unknown,
    missingFields: [...missing],
  };
}

// Find all eligible schemes, plus "possible" ones where the user is only
// missing information. Results keep source order.
export function findSchemes(schemes, profile, ctx = DEFAULT_CTX) {
  const results = schemes.map((s) => matchScheme(s, profile, ctx));
  return {
    eligible: results.filter((r) => r.eligible),
    possible: results.filter((r) => r.possible),
    ineligible: results.filter((r) => r.failed.length > 0),
  };
}

function collectFields(node, set) {
  if (Array.isArray(node?.any)) node.any.forEach((n) => collectFields(n, set));
  else if (Array.isArray(node?.all)) node.all.forEach((n) => collectFields(n, set));
  else if (node?.field) set.add(node.field);
}

// List the distinct fields a scheme set cares about, useful for prompts.
export function requiredFields(schemes) {
  const fields = new Set();
  for (const s of schemes) for (const r of s.rules) collectFields(r, fields);
  return [...fields];
}
