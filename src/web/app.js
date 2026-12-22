// app.js — runs in the same inline module after engine.js (build strips exports).
// Data is read from inline JSON script tags. No network calls, no tracking.

const $ = (id) => document.getElementById(id);
const readData = (id) => JSON.parse($(id).textContent);

const SCHEMES = readData('schemes-data');
const QUESTIONS = readData('questions-data');
const DOCUMENTS = readData('documents-data');
const QUESTION_LIST = QUESTIONS.sections.flatMap((s) => s.questions ?? []);
const QUESTION_BY_NAME = Object.fromEntries(QUESTION_LIST.map((q) => [q.name, q]));
const DOC_BY_ID = Object.fromEntries(DOCUMENTS.map((d) => [d.id, d]));

const REPO_URL = 'https://github.com/selfindiamasterpassport-commits/sahayak';
const LANG_KEY = 'sahayak-lang';

const STR = {
  en: {
    title: 'Sahayak — Find welfare schemes you qualify for',
    tagline: 'Welfare scheme finder for India',
    intro: 'Answer what you know — results update as you type. Nothing leaves your device. Each match shows the exact conditions you meet.',
    print: 'Print plan',
    share: 'Copy link',
    reset: 'Clear all answers',
    privacy: 'Private by design: your answers stay in this browser, or in a link you choose to share.',
    step: 'Step',
    skip: '— skip —',
    yes: 'Yes',
    no: 'No',
    emptyTitle: 'Your matches will appear here',
    emptyBody: 'Fill in a few answers to see schemes you qualify for. Every match shows the conditions you meet, what is still missing, and the documents you will need.',
    eligibleHeading: 'Schemes you qualify for',
    possibleHeading: 'Possibly eligible — a few answers missing',
    summarySub: (e, t) => `${e} ${e === 1 ? 'scheme' : 'schemes'} out of ${t} in the database`,
    benefits: 'Benefit',
    why: 'Why you qualify',
    toConfirm: 'To confirm, tell us',
    note: 'Note',
    docsShort: 'Documents',
    apply: 'Official portal',
    source: 'Source',
    checked: 'Checked',
    documentsHeading: 'Documents to carry',
    documentsHint: 'Tick what you already have. Carry the rest to the office or your nearest Common Service Centre (CSC).',
    quickTitle: 'Answer these to confirm more schemes',
    quickCount: (n) => `helps with ${n} pending ${n === 1 ? 'scheme' : 'schemes'}`,
    answerAbove: 'Answer above ↑',
    ruledOut: (n) => `Show ruled-out schemes (${n})`,
    didNotMatch: 'Did not match',
    shareCopied: 'Share link copied to clipboard',
    shareInAddressBar: 'Share link is now in the address bar',
    eligibleWord: 'eligible',
    possibleWord: 'possible',
    noEligibleYet: 'No scheme matches all conditions yet. Add a few more answers or check the ruled-out list below.',
    disclaimer: 'Sahayak is an independent, offline-first helper. Scheme rules are simplified eligibility proxies and may change; always confirm on the official portal before applying.',
    footerCredit: 'Found a bug or an outdated rule? Open an issue on {link}.',
  },
  hi: {
    title: 'सहायक — वह कल्याणकारी योजनाएँ खोजें जिनके आप पात्र हैं',
    tagline: 'भारत के लिए कल्याण योजना खोजक',
    intro: 'जो जानते हैं वह भरें — परिणाम तुरंत अपडेट होते हैं। आपकी जानकारी आपके डिवाइस से बाहर नहीं जाती। हर मिलान में वे शर्तें दिखती हैं जो आप पूरी करते हैं।',
    print: 'योजना प्रिंट करें',
    share: 'लिंक कॉपी करें',
    reset: 'सभी उत्तर मिटाएँ',
    privacy: 'निजी डिज़ाइन: आपके उत्तर इसी ब्राउज़र में रहते हैं, या उस लिंक में जिसे आप साझा करें।',
    step: 'चरण',
    skip: '— छोड़ें —',
    yes: 'हाँ',
    no: 'नहीं',
    emptyTitle: 'आपके लिए मिलने वाली योजनाएँ यहाँ दिखेंगी',
    emptyBody: 'पात्र योजनाएँ देखने के लिए कुछ उत्तर भरें। हर योजना में वे शर्तें दिखेंगी जो आप पूरी करते हैं, जो अभी अधूरी हैं, और ज़रूरी दस्तावेज़।',
    eligibleHeading: 'योजनाएँ जिनके आप पात्र हैं',
    possibleHeading: 'संभावित पात्र — कुछ उत्तर बाकी हैं',
    summarySub: (e, t) => `${t} में से ${e} योजनाएँ`,
    benefits: 'लाभ',
    why: 'आप क्यों पात्र हैं',
    toConfirm: 'पुष्टि के लिए बताएँ',
    note: 'नोट',
    docsShort: 'दस्तावेज़',
    apply: 'आधिकारिक पोर्टल',
    source: 'स्रोत',
    checked: 'जाँच की तारीख',
    documentsHeading: 'साथ ले जाने वाले दस्तावेज़',
    documentsHint: 'जो आपके पास हैं उन्हें टिक करें। बाकी कार्यालय या नज़दीकी सामान्य सेवा केंद्र (CSC) ले जाएँ।',
    quickTitle: 'और योजनाएँ पक्की करने के लिए ये उत्तर दें',
    quickCount: (n) => `${n} लंबित योजनाओं में मददगार`,
    answerAbove: 'ऊपर उत्तर दें ↑',
    ruledOut: (n) => `रद्द योजनाएँ दिखाएँ (${n})`,
    didNotMatch: 'मेल नहीं खाया',
    shareCopied: 'शेयर लिंक क्लिपबोर्ड पर कॉपी हो गया',
    shareInAddressBar: 'शेयर लिंक अब पता बार में है',
    eligibleWord: 'पात्र',
    possibleWord: 'संभावित',
    noEligibleYet: 'अभी कोई योजना सभी शर्तों से नहीं मिली। कुछ और उत्तर भरें या नीचे रद्द योजनाओं की सूची देखें।',
    disclaimer: 'सहायक एक स्वतंत्र, ऑफ़लाइन-प्रथम सहायक है। योजना नियम सरलीकृत पात्रता अनुमान हैं और बदल सकते हैं; आवेदन से पहले आधिकारिक पोर्टल पर पुष्टि करें।',
    footerCredit: 'कोई गलती या पुराना नियम मिला? {link} पर इश्यू खोलें।',
  },
};

const state = {
  lang: 'en',
  answers: {},
  checkedDocs: new Set(),
};

function t() { return STR[state.lang]; }
function tr(key) { return STR[state.lang][key]; }

function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function schemeName(s) { return state.lang === 'hi' ? s.nameHi : s.name; }
function schemeSummary(s) { return state.lang === 'hi' ? s.summaryHi : s.summary; }
function schemeBenefit(s) { return state.lang === 'hi' ? s.benefitHi : s.benefit; }
function schemeNote(s) { return state.lang === 'hi' ? s.noteHi : s.note; }
function docLabel(id) {
  const d = DOC_BY_ID[id];
  if (!d) return id;
  return state.lang === 'hi' ? d.hi : d.en;
}
function fieldLabel(name) {
  const q = QUESTION_BY_NAME[name];
  return q ? q.label[state.lang] : name;
}

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat(state.lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    }).format(new Date(iso + 'T00:00:00'));
  } catch {
    return iso;
  }
}

/* ---------------- Form ---------------- */

function readControl(q, el) {
  const raw = el.value.trim();
  if (raw === '') return undefined;
  if (q.type === 'bool') return raw === 'yes';
  if (q.type === 'number') {
    const n = Number(raw);
    return Number.isFinite(n) ? n : undefined;
  }
  return raw;
}

function controlValue(q, answer) {
  if (answer === undefined || answer === null) return '';
  if (q.type === 'bool') return answer ? 'yes' : 'no';
  return String(answer);
}

function renderField(q) {
  const wrap = document.createElement('div');
  wrap.className = 'field';
  wrap.id = 'field_' + q.name;

  const label = document.createElement('label');
  label.htmlFor = 'q_' + q.name;
  label.textContent = q.label[state.lang];

  let el;
  if (q.type === 'select' || q.type === 'bool') {
    el = document.createElement('select');
    const skip = document.createElement('option');
    skip.value = '';
    skip.textContent = tr('skip');
    el.appendChild(skip);
    const opts = q.type === 'bool'
      ? [{ value: 'yes', label: tr('yes') }, { value: 'no', label: tr('no') }]
      : q.options.map((o) => ({ value: o.value, label: o.label[state.lang] }));
    for (const o of opts) {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.label;
      el.appendChild(opt);
    }
  } else {
    el = document.createElement('input');
    el.type = 'number';
    el.inputMode = 'numeric';
    if (q.min !== undefined) el.min = String(q.min);
    if (q.max !== undefined) el.max = String(q.max);
    if (q.placeholder) el.placeholder = q.placeholder;
  }
  el.id = 'q_' + q.name;
  el.name = q.name;

  const answer = state.answers[q.name];
  el.value = controlValue(q, answer);
  if (answer !== undefined) wrap.classList.add('has-answer');

  wrap.appendChild(label);
  wrap.appendChild(el);
  return wrap;
}

function renderForm() {
  const form = $('form');
  form.innerHTML = '';
  QUESTIONS.sections.forEach((section, idx) => {
    const fieldset = document.createElement('fieldset');
    fieldset.className = 'section';

    const legend = document.createElement('legend');
    const kicker = document.createElement('span');
    kicker.className = 'section-kicker';
    kicker.textContent = `${tr('step')} ${idx + 1}`;
    legend.appendChild(kicker);
    legend.appendChild(document.createTextNode(section.title[state.lang]));

    const grid = document.createElement('div');
    grid.className = 'fields';
    for (const q of section.questions) grid.appendChild(renderField(q));

    fieldset.appendChild(legend);
    fieldset.appendChild(grid);
    form.appendChild(fieldset);
  });
}

function syncControl(name) {
  const q = QUESTION_BY_NAME[name];
  const el = $('q_' + name);
  if (!q || !el) return;
  el.value = controlValue(q, state.answers[name]);
  const wrap = $('field_' + name);
  if (wrap) wrap.classList.toggle('has-answer', state.answers[name] !== undefined);
}

/* ---------------- Results ---------------- */

function cardLinks(s) {
  const parts = [];
  parts.push(`<a class="btn btn-primary" href="${esc(s.applyUrl)}" target="_blank" rel="noopener">${esc(tr('apply'))} ↗</a>`);
  parts.push(`<a class="source" href="${esc(s.sourceUrl)}" target="_blank" rel="noopener">${esc(tr('source'))}</a>`);
  if (s.verifiedOn) parts.push(`<span class="small">${esc(tr('checked'))}: ${esc(formatDate(s.verifiedOn))}</span>`);
  return `<div class="card-links">${parts.join('')}</div>`;
}

const CATEGORY_HI = {
  Agriculture: 'कृषि', Health: 'स्वास्थ्य', Housing: 'आवास', Savings: 'बचत', Pension: 'पेंशन',
  Employment: 'रोज़गार', Business: 'व्यवसाय', Education: 'शिक्षा', Energy: 'ऊर्जा',
  Finance: 'वित्त', Food: 'खाद्य', Insurance: 'बीमा',
};

function metaRow(s) {
  const hi = state.lang === 'hi';
  const category = hi ? (CATEGORY_HI[s.category] ?? s.category) : s.category;
  const level = hi ? (s.level === 'Central' ? 'केंद्र सरकार' : s.level) : s.level;
  return `<div class="meta"><span class="badge muted">${esc(category)}</span><span class="badge">${esc(level)}</span></div>`;
}

function eligibleCard(r) {
  const s = r.scheme;
  const docs = (s.documents ?? []).map((id) => docLabel(id)).join(', ');
  const note = schemeNote(s);
  const why = r.passed.map((p) => `<li>${esc(p)}</li>`).join('');
  return `<article class="card">
    <h3>${esc(schemeName(s))}</h3>
    ${metaRow(s)}
    <p>${esc(schemeSummary(s))}</p>
    <p class="benefit">${esc(tr('benefits'))}: ${esc(schemeBenefit(s))}</p>
    <div class="why"><strong>${esc(tr('why'))}</strong><ul>${why}</ul></div>
    ${docs ? `<p class="small" style="margin-top:.5rem"><strong>${esc(tr('docsShort'))}:</strong> ${esc(docs)}</p>` : ''}
    ${note ? `<p class="note">${esc(tr('note'))}: ${esc(note)}</p>` : ''}
    ${cardLinks(s)}
  </article>`;
}

function possibleCard(r) {
  const s = r.scheme;
  const missing = r.unknown.map((u) => `<li>${esc(u)}</li>`).join('');
  return `<article class="card possible">
    <h3>${esc(schemeName(s))}</h3>
    ${metaRow(s)}
    <p>${esc(schemeSummary(s))}</p>
    <p class="benefit">${esc(tr('benefits'))}: ${esc(schemeBenefit(s))}</p>
    <div class="why"><strong>${esc(tr('toConfirm'))}</strong><ul>${missing}</ul></div>
    ${cardLinks(s)}
  </article>`;
}

function renderResults() {
  const resultsEl = $('results');
  const chip = $('countChip');
  const ctx = createContext(QUESTIONS, state.lang);
  const { eligible, possible, ineligible } = findSchemes(SCHEMES, state.answers, ctx);
  const answeredCount = Object.keys(state.answers).length;

  if (answeredCount === 0) {
    chip.hidden = true;
    resultsEl.innerHTML = `<div class="empty-state"><h2>${esc(tr('emptyTitle'))}</h2><p>${esc(tr('emptyBody'))}</p></div>`;
    return;
  }

  chip.hidden = false;
  chip.innerHTML = `<strong>${eligible.length}</strong> ${esc(tr('eligibleWord'))} · ${possible.length} ${esc(tr('possibleWord'))}`;

  // Sort possible schemes by how close they are to being confirmed.
  const sortedPossible = possible.slice().sort((a, b) => a.missingFields.length - b.missingFields.length);

  // Most common missing facts across possible schemes, for quick answers.
  const freq = new Map();
  for (const r of possible) {
    for (const f of new Set(r.missingFields)) freq.set(f, (freq.get(f) ?? 0) + 1);
  }
  const topMissing = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .filter(([f]) => QUESTION_BY_NAME[f]);

  let html = '';

  if (possible.length > 0 && topMissing.length > 0) {
    const rows = topMissing.map(([field, count]) => {
      const q = QUESTION_BY_NAME[field];
      let control;
      if (q.type === 'bool') {
        control = `<span class="yesno">
          <button type="button" data-quick-field="${esc(field)}" data-quick-value="yes">${esc(tr('yes'))}</button>
          <button type="button" data-quick-field="${esc(field)}" data-quick-value="no">${esc(tr('no'))}</button>
        </span>`;
      } else {
        control = `<button type="button" class="jump" data-jump-field="${esc(field)}">${esc(tr('answerAbove'))}</button>`;
      }
      return `<div class="row"><span class="q-label">${esc(q.label[state.lang])}</span>${control}<span class="small">${esc(tr('quickCount')(count))}</span></div>`;
    }).join('');
    html += `<div class="quick"><h3>${esc(tr('quickTitle'))}</h3>${rows}</div>`;
  }

  // Documents to carry: union across eligible schemes, in stable order.
  if (eligible.length > 0) {
    const docIds = [];
    for (const r of eligible) {
      for (const id of r.scheme.documents ?? []) if (!docIds.includes(id)) docIds.push(id);
    }
    if (docIds.length > 0) {
      const items = docIds.map((id) => {
        const checked = state.checkedDocs.has(id) ? ' checked' : '';
        return `<li><label><input type="checkbox" data-doc="${esc(id)}"${checked}><span>${esc(docLabel(id))}</span></label></li>`;
      }).join('');
      html += `<div class="docs"><h3>${esc(tr('documentsHeading'))}</h3><p class="hint">${esc(tr('documentsHint'))}</p><ul>${items}</ul></div>`;
    }
  }

  html += `<div class="result-summary"><h2>${esc(tr('eligibleHeading'))}</h2><span class="sub">${esc(tr('summarySub')(eligible.length, SCHEMES.length))}</span></div>`;
  if (eligible.length > 0) {
    html += eligible.map(eligibleCard).join('');
  } else {
    html += `<div class="empty-state"><p>${esc(tr('noEligibleYet'))}</p></div>`;
  }

  if (sortedPossible.length > 0) {
    html += `<h2 style="font-family:var(--font-display);font-size:1.2rem;margin:1.4rem 0 .7rem">${esc(tr('possibleHeading'))}</h2>`;
    const first = sortedPossible.slice(0, 4).map(possibleCard).join('');
    html += first;
    if (sortedPossible.length > 4) {
      const rest = sortedPossible.slice(4).map(possibleCard).join('');
      html += `<details class="possible-more"><summary>${esc(tr('possibleHeading'))} (${sortedPossible.length - 4} +)</summary>${rest}</details>`;
    }
  }

  if (ineligible.length > 0) {
    const items = ineligible.map((r) => `<div class="ruled-item"><strong>${esc(schemeName(r.scheme))}</strong><span class="reason">${esc(tr('didNotMatch'))}: ${esc(r.failed.join('; '))}</span></div>`).join('');
    html += `<details class="ruled-out"><summary>${esc(tr('ruledOut')(ineligible.length))}</summary>${items}</details>`;
  }

  resultsEl.innerHTML = html;
}

function update() {
  renderResults();
}

/* ---------------- Static text, language ---------------- */

function applyStatic() {
  const s = t();
  document.documentElement.lang = state.lang === 'hi' ? 'hi' : 'en';
  document.title = s.title;
  $('tagline').textContent = s.tagline;
  $('intro').textContent = s.intro;
  $('printBtn').textContent = s.print;
  $('shareBtn').textContent = s.share;
  $('resetBtn').textContent = s.reset;
  $('privacy').textContent = s.privacy;
  $('footerNote').textContent = s.disclaimer;
  $('footerCredit').innerHTML = esc(s.footerCredit).replace('{link}', `<a href="${REPO_URL}" target="_blank" rel="noopener">GitHub</a>`);
  $('langEn').setAttribute('aria-pressed', String(state.lang === 'en'));
  $('langHi').setAttribute('aria-pressed', String(state.lang === 'hi'));
}

function setLang(lang) {
  state.lang = lang === 'hi' ? 'hi' : 'en';
  try { localStorage.setItem(LANG_KEY, state.lang); } catch { /* storage may be unavailable on file:// */ }
  applyStatic();
  renderForm();
  renderResults();
}

/* ---------------- Share links ---------------- */

function encodeProfile(answers) {
  const bytes = new TextEncoder().encode(JSON.stringify(answers));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeProfile(str) {
  try {
    const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    const clean = {};
    for (const q of QUESTION_LIST) {
      const v = obj[q.name];
      if (v === undefined || v === null || v === '') continue;
      if (q.type === 'bool' && typeof v === 'boolean') clean[q.name] = v;
      else if (q.type === 'number' && typeof v === 'number' && Number.isFinite(v)) clean[q.name] = v;
      else if (q.type === 'select' && typeof v === 'string' && q.options.some((o) => o.value === v)) clean[q.name] = v;
    }
    return clean;
  } catch {
    return null;
  }
}

let toastTimer;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

async function share() {
  const encoded = encodeProfile(state.answers);
  const base = location.href.split('#')[0];
  const url = `${base}#p=${encoded}`;
  try { history.replaceState(null, '', `#p=${encoded}`); } catch { location.hash = 'p=' + encoded; }
  try {
    await navigator.clipboard.writeText(url);
    toast(tr('shareCopied'));
  } catch {
    toast(tr('shareInAddressBar'));
  }
}

/* ---------------- Events and init ---------------- */

$('form').addEventListener('input', (e) => {
  const el = e.target;
  if (!el || !el.name) return;
  const q = QUESTION_BY_NAME[el.name];
  if (!q) return;
  const value = readControl(q, el);
  if (value === undefined) delete state.answers[q.name];
  else state.answers[q.name] = value;
  const wrap = $('field_' + q.name);
  if (wrap) wrap.classList.toggle('has-answer', value !== undefined);
  update();
});
// Some browsers fire only 'change' for select elements when picked via keyboard.
$('form').addEventListener('change', (e) => {
  if (e.target && e.target.tagName === 'SELECT') e.target.dispatchEvent(new Event('input', { bubbles: true }));
});

$('results').addEventListener('click', (e) => {
  const quick = e.target.closest('[data-quick-field]');
  if (quick) {
    const field = quick.dataset.quickField;
    const value = quick.dataset.quickValue === 'yes';
    if (!QUESTION_BY_NAME[field]) return;
    state.answers[field] = value;
    syncControl(field);
    update();
    return;
  }
  const jump = e.target.closest('[data-jump-field]');
  if (jump) {
    const field = jump.dataset.jumpField;
    const el = $('q_' + field);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
      const wrap = $('field_' + field);
      if (wrap) {
        wrap.classList.remove('flash');
        void wrap.offsetWidth;
        wrap.classList.add('flash');
      }
    }
  }
});

$('results').addEventListener('change', (e) => {
  const box = e.target.closest('input[data-doc]');
  if (!box) return;
  if (box.checked) state.checkedDocs.add(box.dataset.doc);
  else state.checkedDocs.delete(box.dataset.doc);
});

$('resetBtn').addEventListener('click', () => {
  state.answers = {};
  state.checkedDocs.clear();
  try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; }
  renderForm();
  update();
});

$('langEn').addEventListener('click', () => setLang('en'));
$('langHi').addEventListener('click', () => setLang('hi'));
$('printBtn').addEventListener('click', () => window.print());
$('shareBtn').addEventListener('click', share);

// Pasting a shared link into the same tab only changes the hash; load it too.
window.addEventListener('hashchange', () => {
  const hash = location.hash;
  if (!hash.startsWith('#p=')) return;
  const decoded = decodeProfile(hash.slice(3));
  if (decoded) {
    state.answers = decoded;
    renderForm();
    renderResults();
  }
});

function init() {
  let savedLang = null;
  try { savedLang = localStorage.getItem(LANG_KEY); } catch { /* ignore */ }
  if (savedLang !== 'hi' && savedLang !== 'en') {
    savedLang = (navigator.language || 'en').toLowerCase().startsWith('hi') ? 'hi' : 'en';
  }
  state.lang = savedLang;

  const hash = location.hash;
  if (hash.startsWith('#p=')) {
    const decoded = decodeProfile(hash.slice(3));
    if (decoded) state.answers = decoded;
  }

  applyStatic();
  renderForm();
  renderResults();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('Service worker registration failed:', err));
    });
  }
}

init();
