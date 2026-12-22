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
const PROGRESS_KEY = 'sahayak-progress';
const ADVANCE_MS = 200;

const STR = {
  en: {
    title: 'Sahayak — Find welfare schemes you qualify for',
    tagline: 'Welfare scheme finder for India',
    skipLink: 'Skip to content',
    actionsAria: 'Actions',
    langAria: 'Language',
    kicker: 'Welfare scheme finder · Central government schemes',
    heroTitle: 'Find the welfare schemes <span class="hl">meant for you</span>',
    intro: 'A short survey, one question at a time. At the end you get a full report of every scheme you qualify for — with the exact reasons why, what to carry, and where to apply.',
    stepsTitle: 'How this works',
    steps: [
      'Answer {n} short questions — one at a time.',
      'Skip anything you are not sure about. You can go back and change any answer.',
      'At the end, get a full report of schemes, benefits and documents to carry.',
    ],
    facts: ['Works offline', 'Free · no sign-up', 'Nothing leaves your device'],
    start: 'Start the survey',
    startNote: (n) => `${n} short questions · about 3 minutes · nothing leaves your device`,
    surveyPrivacy: 'Private by design: your answers stay in this browser and nothing is sent to a server. You can clear them at any time.',
    print: 'Print report',
    share: 'Copy share link',
    editAnswers: 'Change answers',
    startOver: 'Start over',
    back: '← Back',
    backToReport: '← Report',
    skip: 'Not sure — skip',
    skipLast: 'Not sure — skip to report',
    next: 'Next →',
    seeReport: 'See my report →',
    qOf: (i, n) => `Question ${i} of ${n}`,
    partOf: (i, n, title) => `Part ${i} of ${n} · ${title}`,
    followupKicker: 'Follow-up · skipped questions',
    surveyProgress: 'Survey progress',
    progressAria: (q, total, done, skipped) => `Question ${q} of ${total}: ${done} answered, ${skipped} skipped`,
    reportEyebrow: 'Scheme report',
    reportTitle: 'Your scheme report',
    reportSub: (done, total, skipped) => (skipped === 0 ? `All ${total} questions answered.` : `${done} of ${total} questions answered · ${skipped} skipped.`),
    yes: 'Yes',
    no: 'No',
    invalidAge: 'Enter an age between 0 and 120.',
    invalidIncome: 'Enter an amount of 0 or more.',
    invalidNumber: 'Enter a number.',
    unitYears: 'years',
    verdictEyebrow: 'The verdict',
    verdictTitle: (n) => (n === 1 ? 'scheme you qualify for' : 'schemes you qualify for'),
    verdictMetaPossible: (p) => (p === 1 ? '1 more scheme may fit once you answer a missing fact.' : `${p} more schemes may fit once you answer a few missing facts.`),
    verdictMetaSettled: 'You have answered enough to settle every scheme.',
    verdictMetaNone: 'No scheme matches the answers so far. Open the ruled-out list below to see why.',
    tallyAria: (e, p, r, total) => `All ${total} schemes checked: ${e} eligible, ${p} possible, ${r} ruled out`,
    followupTag: 'Not settled yet',
    followupTitle: (p) => (p === 1 ? '1 more scheme could still match' : `${p} more schemes could still match`),
    followupBody: (n) => (n === 1 ? 'One skipped question is all that is missing. Answer it to confirm.' : `${n} skipped questions are all that is missing. Answer them to confirm.`),
    followupBtn: (n) => (n === 1 ? 'Answer 1 pending question' : `Answer ${n} pending questions`),
    eligibleHeading: 'Schemes you qualify for',
    possibleHeading: 'Possibly eligible — a few answers missing',
    summarySub: (e, t) => `${e} ${e === 1 ? 'scheme' : 'schemes'} out of ${t} in the database`,
    possibleSub: (n) => `${n} ${n === 1 ? 'scheme' : 'schemes'} with answers pending`,
    possibleMore: (n) => `Show ${n} more possible ${n === 1 ? 'scheme' : 'schemes'}`,
    stampEligible: 'Eligible',
    stampPossible: 'Possible',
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
    docCount: (c, t) => `${c} of ${t} ticked`,
    ruledOut: 'Show ruled-out schemes',
    ruledHint: 'Open',
    didNotMatch: 'Did not match',
    shareCopied: 'Share link copied to clipboard',
    shareInAddressBar: 'Share link is now in the address bar',
    eligibleWord: 'eligible',
    possibleWord: 'possible',
    ruledWord: 'ruled out',
    noEligibleYet: 'No scheme matches all your answers yet. Answer the pending questions above or check the ruled-out list below.',
    noEligiblePending: 'No scheme matches all your answers yet. Answer the pending questions above to settle the rest.',
    printSub: (date, e) => `Prepared ${date} · ${e} eligible ${e === 1 ? 'scheme' : 'schemes'} · Offline helper — confirm on official portals`,
    disclaimer: 'Sahayak is an independent, offline-first helper. Scheme rules are simplified eligibility proxies and may change; always confirm on the official portal before applying.',
    footerCredit: 'Found a bug or an outdated rule? Open an issue on {link}.',
  },
  hi: {
    title: 'सहायक — वह कल्याणकारी योजनाएँ खोजें जिनके आप पात्र हैं',
    tagline: 'भारत के लिए कल्याण योजना खोजक',
    skipLink: 'मुख्य भाग पर जाएँ',
    actionsAria: 'क्रियाएँ',
    langAria: 'भाषा',
    kicker: 'कल्याण योजना खोजक · भारत सरकार की योजनाएँ',
    heroTitle: 'अपने लिए बनी <span class="hl">कल्याणकारी योजनाएँ</span> खोजें',
    intro: 'एक-एक करके पूछे गए छोटे सवालों का सर्वे। अंत में आपको उन सभी योजनाओं की पूरी रिपोर्ट मिलती है जिनके आप पात्र हैं — साथ में सही कारण, ज़रूरी दस्तावेज़ और आवेदन कहाँ करें।',
    stepsTitle: 'यह कैसे काम करता है',
    steps: [
      '{n} छोटे प्रश्नों के उत्तर दें — एक बार में एक।',
      'जिसका उत्तर न पता हो उसे छोड़ें। आप पीछे जाकर कोई भी उत्तर बदल सकते हैं।',
      'अंत में योजनाओं, लाभ और साथ ले जाने वाले दस्तावेज़ों की पूरी रिपोर्ट पाएँ।',
    ],
    facts: ['ऑफ़लाइन चलता है', 'मुफ़्त · कोई साइन-अप नहीं', 'जानकारी डिवाइस से बाहर नहीं जाती'],
    start: 'सर्वे शुरू करें',
    startNote: (n) => `${n} छोटे प्रश्न · लगभग 3 मिनट · जानकारी डिवाइस से बाहर नहीं जाती`,
    surveyPrivacy: 'निजी डिज़ाइन: आपके उत्तर इसी ब्राउज़र में रहते हैं और किसी सर्वर पर नहीं भेजे जाते। आप इन्हें कभी भी मिटा सकते हैं।',
    print: 'रिपोर्ट प्रिंट करें',
    share: 'शेयर लिंक कॉपी करें',
    editAnswers: 'उत्तर बदलें',
    startOver: 'फिर से शुरू करें',
    back: '← पीछे',
    backToReport: '← रिपोर्ट',
    skip: 'पता नहीं — छोड़ें',
    skipLast: 'पता नहीं — रिपोर्ट देखें',
    next: 'आगे →',
    seeReport: 'मेरी रिपोर्ट देखें →',
    qOf: (i, n) => `प्रश्न ${i} / ${n}`,
    partOf: (i, n, title) => `भाग ${i}/${n} · ${title}`,
    followupKicker: 'आगे के प्रश्न · छूटे हुए प्रश्न',
    surveyProgress: 'सर्वे की प्रगति',
    progressAria: (q, total, done, skipped) => `प्रश्न ${q}/${total}: ${done} भरे, ${skipped} छोड़े`,
    reportEyebrow: 'योजना रिपोर्ट',
    reportTitle: 'आपकी योजना रिपोर्ट',
    reportSub: (done, total, skipped) => (skipped === 0 ? `सभी ${total} प्रश्नों के उत्तर दिए गए।` : `${total} में से ${done} प्रश्नों के उत्तर · ${skipped} छोड़े गए।`),
    yes: 'हाँ',
    no: 'नहीं',
    invalidAge: '0 से 120 के बीच उम्र लिखें।',
    invalidIncome: '0 या उससे अधिक राशि लिखें।',
    invalidNumber: 'संख्या लिखें।',
    unitYears: 'वर्ष',
    verdictEyebrow: 'निष्कर्ष',
    verdictTitle: (n) => (n === 1 ? 'योजना जिसके आप पात्र हैं' : 'योजनाएँ जिनके आप पात्र हैं'),
    verdictMetaPossible: (p) => (p === 1 ? '1 और योजना कुछ बाकी उत्तरों से मिल सकती है।' : `${p} और योजनाएँ कुछ बाकी उत्तरों से मिल सकती हैं।`),
    verdictMetaSettled: 'हर योजना के लिए पर्याप्त उत्तर मिल चुके हैं।',
    verdictMetaNone: 'अभी दिए गए उत्तरों से कोई योजना नहीं मिली। कारण नीचे रद्द सूची में देखें।',
    tallyAria: (e, p, r, total) => `${total} योजनाएँ जाँची गईं: ${e} पात्र, ${p} संभावित, ${r} रद्द`,
    followupTag: 'अभी तय नहीं',
    followupTitle: (p) => (p === 1 ? '1 और योजना मिल सकती है' : `${p} और योजनाएँ मिल सकती हैं`),
    followupBody: (n) => (n === 1 ? 'केवल एक छूटा हुआ प्रश्न बाकी है। पुष्टि के लिए उसका उत्तर दें।' : `केवल ${n} छूटे हुए प्रश्न बाकी हैं। पुष्टि के लिए इनके उत्तर दें।`),
    followupBtn: (n) => (n === 1 ? '1 बाकी प्रश्न का उत्तर दें' : `${n} बाकी प्रश्नों के उत्तर दें`),
    eligibleHeading: 'योजनाएँ जिनके आप पात्र हैं',
    possibleHeading: 'संभावित पात्र — कुछ उत्तर बाकी हैं',
    summarySub: (e, t) => `${t} में से ${e} योजनाएँ`,
    possibleSub: (n) => `${n} योजनाएँ · कुछ उत्तर बाकी`,
    possibleMore: (n) => `${n} और संभावित योजनाएँ दिखाएँ`,
    stampEligible: 'पात्र',
    stampPossible: 'संभावित',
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
    docCount: (c, t) => `${t} में से ${c} टिक`,
    ruledOut: 'रद्द योजनाएँ दिखाएँ',
    ruledHint: 'खोलने के लिए दबाएँ',
    didNotMatch: 'मेल नहीं खाया',
    shareCopied: 'शेयर लिंक क्लिपबोर्ड पर कॉपी हो गया',
    shareInAddressBar: 'शेयर लिंक अब पता बार में है',
    eligibleWord: 'पात्र',
    possibleWord: 'संभावित',
    ruledWord: 'रद्द',
    noEligibleYet: 'अभी कोई योजना आपके सभी उत्तरों से नहीं मिली। ऊपर बाकी प्रश्नों के उत्तर दें या नीचे रद्द योजनाओं की सूची देखें।',
    noEligiblePending: 'अभी कोई योजना आपके सभी उत्तरों से नहीं मिली। बाकी योजनाएँ तय करने के लिए ऊपर बाकी प्रश्नों के उत्तर दें।',
    printSub: (date, e) => `तैयार: ${date} · ${e} पात्र योजनाएँ · ऑफ़लाइन सहायक — आधिकारिक पोर्टल पर पुष्टि करें`,
    disclaimer: 'सहायक एक स्वतंत्र, ऑफ़लाइन-प्रथम सहायक है। योजना नियम सरलीकृत पात्रता अनुमान हैं और बदल सकते हैं; आवेदन से पहले आधिकारिक पोर्टल पर पुष्टि करें।',
    footerCredit: 'कोई गलती या पुराना नियम मिला? {link} पर इश्यू खोलें।',
  },
};

// Short plain-language help lines shown under specific questions.
const HELP = {
  age: { en: 'We only use this to check age limits for schemes.', hi: 'हम इसका उपयोग केवल योजनाओं की आयु-सीमा देखने के लिए करते हैं।' },
  annualIncome: { en: 'A rough yearly total for the whole household is fine.', hi: 'पूरे परिवार की अनुमानित सालाना आय लिखें।' },
  landHolding: { en: 'Count land registered in the name of anyone in the family.', hi: 'परिवार में किसी के भी नाम की कृषि भूमि गिनें।' },
  isUnorganisedWorker: { en: 'No provident fund (PF) or ESI from an employer.', hi: 'नियोक्ता की ओर से PF या ESI नहीं मिलता।' },
  isBpl: { en: 'Check your ration card or family register if unsure.', hi: 'पता न हो तो राशन कार्ड या परिवार रजिस्टर देखें।' },
  hasGirlChildUnder10: { en: 'A daughter, granddaughter or any girl under 10 living in the household.', hi: 'बेटी, पोती या घर में रहने वाली 10 वर्ष से कम की कोई बालिका।' },
  hasSevereDisability: { en: 'A UDID or disability certificate showing 80% or more.', hi: '80% या अधिक दिव्यांगता दिखाने वाला UDID या प्रमाण पत्र।' },
  hasPension: { en: 'Any existing pension from the government or an employer.', hi: 'सरकार या नियोक्ता से मिल रही कोई भी पेंशन।' },
};

const PLACEHOLDER = {
  age: { en: 'e.g. 34', hi: 'जैसे 34' },
  annualIncome: { en: 'e.g. 180000', hi: 'जैसे 180000' },
};

const state = {
  lang: 'en',
  answers: {},
  checkedDocs: new Set(),
  phase: 'intro',      // 'intro' | 'survey' | 'report'
  mode: 'full',        // 'full' | 'followup'
  pos: 0,
  followup: null,      // frozen queue of field names for a follow-up round
  shared: false,       // true while showing a shared link without touching saved progress
};

let advanceTimer = null;

function t() { return STR[state.lang]; }
function tr(key) { return STR[state.lang][key]; }

function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function pad2(n) { return String(n).padStart(2, '0'); }

function schemeName(s) { return state.lang === 'hi' ? s.nameHi : s.name; }
function schemeSummary(s) { return state.lang === 'hi' ? s.summaryHi : s.summary; }
function schemeBenefit(s) { return state.lang === 'hi' ? s.benefitHi : s.benefit; }
function schemeNote(s) { return state.lang === 'hi' ? s.noteHi : s.note; }
function docLabel(id) {
  const d = DOC_BY_ID[id];
  if (!d) return id;
  return state.lang === 'hi' ? d.hi : d.en;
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

function formatToday() {
  try {
    return new Intl.DateTimeFormat(state.lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    }).format(new Date());
  } catch {
    return '';
  }
}

/* ---------------- Saved progress ---------------- */

function sanitizeAnswers(obj) {
  const clean = {};
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return clean;
  for (const q of QUESTION_LIST) {
    const v = obj[q.name];
    if (v === undefined || v === null || v === '') continue;
    if (q.type === 'bool' && typeof v === 'boolean') clean[q.name] = v;
    else if (q.type === 'number' && typeof v === 'number' && Number.isFinite(v)) clean[q.name] = v;
    else if (q.type === 'select' && typeof v === 'string' && q.options.some((o) => o.value === v)) clean[q.name] = v;
  }
  return clean;
}

function sanitizeQueue(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const name of list) {
    if (typeof name === 'string' && QUESTION_BY_NAME[name] && !out.includes(name)) out.push(name);
  }
  return out;
}

function saveProgress() {
  if (state.shared) return;
  if (state.phase === 'intro') { clearProgress(); return; }
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({
      answers: state.answers,
      phase: state.phase,
      mode: state.mode,
      pos: state.pos,
      followup: state.followup,
      checkedDocs: [...state.checkedDocs],
    }));
  } catch { /* storage may be unavailable on file:// */ }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object') return null;
    return {
      answers: sanitizeAnswers(obj.answers),
      phase: obj.phase === 'report' ? 'report' : 'survey',
      mode: obj.mode === 'followup' ? 'followup' : 'full',
      pos: Number.isInteger(obj.pos) && obj.pos >= 0 ? obj.pos : 0,
      followup: sanitizeQueue(obj.followup),
      checkedDocs: Array.isArray(obj.checkedDocs)
        ? obj.checkedDocs.filter((id) => typeof id === 'string' && DOC_BY_ID[id])
        : [],
    };
  } catch {
    return null;
  }
}

function clearProgress() {
  try { localStorage.removeItem(PROGRESS_KEY); } catch { /* ignore */ }
}

/* ---------------- Survey queue ---------------- */

function fullQueue() { return QUESTION_LIST.map((q) => q.name); }

function followupFields() {
  const ctx = createContext(QUESTIONS, state.lang);
  const { possible } = findSchemes(SCHEMES, state.answers, ctx);
  const names = [];
  for (const r of possible) {
    for (const f of r.missingFields) {
      if (QUESTION_BY_NAME[f] && !names.includes(f)) names.push(f);
    }
  }
  const order = QUESTION_LIST.map((q) => q.name);
  names.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return names;
}

function currentQueue() {
  if (state.mode === 'followup' && state.followup && state.followup.length) return state.followup;
  return fullQueue();
}

function sectionOf(name) {
  for (let i = 0; i < QUESTIONS.sections.length; i++) {
    const section = QUESTIONS.sections[i];
    const qi = (section.questions ?? []).findIndex((q) => q.name === name);
    if (qi >= 0) return { section, index: i, qi };
  }
  return null;
}

function helpFor(q) {
  const h = HELP[q.name];
  return h ? h[state.lang] : '';
}

/* ---------------- Survey rendering ---------------- */

function renderAnswer(q, name) {
  const answer = state.answers[name];
  const box = $('qAnswer');
  const help = helpFor(q);
  if (q.type === 'number') {
    const isAge = name === 'age';
    const ph = PLACEHOLDER[name]?.[state.lang] ?? q.placeholder ?? '';
    box.innerHTML = `<div class="num-field">
      <div class="num-box">
        ${isAge ? '' : '<span class="num-affix" aria-hidden="true">₹</span>'}
        <input id="qInput" name="${esc(q.name)}" type="number" inputmode="numeric"
          ${q.min !== undefined ? `min="${q.min}"` : ''}${q.max !== undefined ? ` max="${q.max}"` : ''}
          placeholder="${esc(ph)}" value="${answer === undefined ? '' : esc(String(answer))}"
          aria-labelledby="qTitle"${help ? ' aria-describedby="qHelp qError"' : ' aria-describedby="qError"'} autocomplete="off">
        ${isAge ? `<span class="num-affix num-suffix">${esc(tr('unitYears'))}</span>` : ''}
      </div>
    </div>`;
    return;
  }
  const opts = q.type === 'bool'
    ? [{ value: 'yes', label: tr('yes') }, { value: 'no', label: tr('no') }]
    : q.options.map((o) => ({ value: o.value, label: o.label[state.lang] }));
  const current = answer === undefined ? null : controlValue(q, answer);
  box.innerHTML = `<div class="options${q.type === 'bool' ? ' options-bool' : ''}" role="radiogroup" aria-labelledby="qTitle"${help ? ' aria-describedby="qHelp"' : ''}>
    ${opts.map((o) => `<label class="opt">
      <input type="radio" name="q_${esc(q.name)}" value="${esc(o.value)}"${current === o.value ? ' checked' : ''}>
      <span class="opt-mark" aria-hidden="true"></span>
      <span class="opt-text">${esc(o.label)}</span>
    </label>`).join('')}
  </div>`;
}

function controlValue(q, answer) {
  if (answer === undefined || answer === null) return '';
  if (q.type === 'bool') return answer ? 'yes' : 'no';
  return String(answer);
}

function refreshSurveyChrome(queue) {
  const pos = state.pos;
  const total = queue.length;
  const name = queue[pos];
  const q = QUESTION_BY_NAME[name];
  const answeredHere = state.answers[name] !== undefined;
  const done = queue.filter((n) => state.answers[n] !== undefined).length;
  const skipped = queue.slice(0, pos).filter((n) => state.answers[n] === undefined).length;

  const prog = $('qProgress');
  prog.innerHTML = queue.map((n, i) => {
    let cls = 'qtick';
    if (state.answers[n] !== undefined) cls += ' is-done';
    else if (i < pos) cls += ' is-skipped';
    if (i === pos) cls += ' is-current';
    return `<span class="${cls}" aria-hidden="true"></span>`;
  }).join('');
  prog.setAttribute('aria-valuenow', String(pos + 1));
  prog.setAttribute('aria-valuetext', tr('progressAria')(pos + 1, total, done, skipped));

  const last = pos >= total - 1;
  const input = q && q.type === 'number' ? $('qInput') : null;
  const canNext = q && q.type === 'number' ? !!(input && input.value.trim() !== '') : answeredHere;
  const next = $('nextBtn');
  next.disabled = !canNext;
  next.textContent = last ? tr('seeReport') : tr('next');

  const back = $('backBtn');
  back.disabled = pos === 0 && state.mode === 'full';
  back.textContent = state.mode === 'followup' && pos === 0 ? tr('backToReport') : tr('back');

  $('skipBtn').textContent = last ? tr('skipLast') : tr('skip');
}

function renderSurvey() {
  const queue = currentQueue();
  if (state.pos < 0) state.pos = 0;
  if (state.pos > queue.length - 1) state.pos = queue.length - 1;
  const pos = state.pos;
  const total = queue.length;
  const name = queue[pos];
  const q = QUESTION_BY_NAME[name];
  const sec = sectionOf(name);

  $('qPart').textContent = state.mode === 'followup'
    ? tr('followupKicker')
    : tr('partOf')(sec.index + 1, QUESTIONS.sections.length, sec.section.title[state.lang]);
  $('qCount').textContent = tr('qOf')(pos + 1, total);
  $('qNo').textContent = pad2(pos + 1);
  $('qTitle').innerHTML = `<span class="sr-only">${esc(tr('qOf')(pos + 1, total))}: </span>${esc(q.label[state.lang])}`;

  const help = helpFor(q);
  $('qHelp').textContent = help;
  $('qHelp').hidden = !help;
  $('qError').hidden = true;
  $('qError').textContent = '';

  renderAnswer(q, name);
  refreshSurveyChrome(queue);
}

/* ---------------- Survey navigation ---------------- */

function scrollToTop() { window.scrollTo(0, 0); }
function focusQuestion() { const el = $('qTitle'); if (el) el.focus({ preventScroll: true }); }
function focusReport() { const el = $('reportHeading'); if (el) el.focus({ preventScroll: true }); }

function clearAdvance() {
  if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
}

function scheduleAdvance() {
  clearAdvance();
  advanceTimer = setTimeout(() => { advanceTimer = null; goNext(); }, ADVANCE_MS);
}

function clearHash() {
  if (!location.hash) return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; }
}

function showError(msg) {
  const el = $('qError');
  el.textContent = msg;
  el.hidden = false;
  const input = $('qInput');
  if (input) input.setAttribute('aria-invalid', 'true');
}

function clearError() {
  $('qError').hidden = true;
  $('qError').textContent = '';
  const input = $('qInput');
  if (input) input.removeAttribute('aria-invalid');
}

function parseNumber(q, raw) {
  const n = Number(raw);
  if (raw === '' || !Number.isFinite(n)) return { error: tr('invalidNumber') };
  if ((q.min !== undefined && n < q.min) || (q.max !== undefined && n > q.max)) {
    return { error: tr(q.name === 'age' ? 'invalidAge' : 'invalidIncome') };
  }
  return { value: n };
}

function finishSurvey() {
  clearAdvance();
  state.mode = 'full';
  state.followup = null;
  state.pos = 0;
  state.phase = 'report';
  render();
  scrollToTop();
  focusReport();
}

function goNext() {
  clearAdvance();
  const queue = currentQueue();
  if (!queue.length) { finishSurvey(); return; }
  if (state.pos > queue.length - 1) state.pos = queue.length - 1;
  const name = queue[state.pos];
  const q = QUESTION_BY_NAME[name];
  if (q.type === 'number') {
    const input = $('qInput');
    const raw = input ? input.value.trim() : '';
    if (raw === '') return;
    const parsed = parseNumber(q, raw);
    if (parsed.error) { showError(parsed.error); if (input) input.focus(); return; }
    state.answers[name] = parsed.value;
  }
  if (state.pos >= queue.length - 1) { finishSurvey(); return; }
  state.pos += 1;
  render();
  scrollToTop();
  focusQuestion();
}

function goBack() {
  clearAdvance();
  if (state.mode === 'followup' && state.pos === 0) {
    state.mode = 'full';
    state.followup = null;
    state.pos = 0;
    state.phase = 'report';
    render();
    scrollToTop();
    focusReport();
    return;
  }
  if (state.pos > 0) {
    state.pos -= 1;
    render();
    scrollToTop();
    focusQuestion();
  }
}

function skipQuestion() {
  clearAdvance();
  const queue = currentQueue();
  if (!queue.length) { finishSurvey(); return; }
  const name = queue[state.pos];
  delete state.answers[name];
  if (state.pos >= queue.length - 1) { finishSurvey(); return; }
  state.pos += 1;
  render();
  scrollToTop();
  focusQuestion();
}

function startSurvey() {
  clearAdvance();
  clearHash();
  state.shared = false;
  state.mode = 'full';
  state.followup = null;
  state.pos = 0;
  state.phase = 'survey';
  render();
  scrollToTop();
  focusQuestion();
}

function startFollowup() {
  const queue = followupFields();
  if (!queue.length) return;
  clearAdvance();
  clearHash();
  state.shared = false;
  state.followup = queue;
  state.mode = 'followup';
  state.pos = 0;
  state.phase = 'survey';
  render();
  scrollToTop();
  focusQuestion();
}

/* ---------------- Report ---------------- */

const CATEGORY_HI = {
  Agriculture: 'कृषि', Health: 'स्वास्थ्य', Housing: 'आवास', Savings: 'बचत', Pension: 'पेंशन',
  Employment: 'रोज़गार', Business: 'व्यवसाय', Education: 'शिक्षा', Energy: 'ऊर्जा',
  Finance: 'वित्त', Food: 'खाद्य', Insurance: 'बीमा',
};

function metaLine(s) {
  const hi = state.lang === 'hi';
  const category = hi ? (CATEGORY_HI[s.category] ?? s.category) : s.category;
  const level = hi ? (s.level === 'Central' ? 'केंद्र सरकार' : s.level) : s.level;
  return `<p class="entry-meta">${esc(category)} · ${esc(level)}</p>`;
}

function entryLinks(s) {
  const parts = [];
  parts.push(`<a class="btn btn-primary" href="${esc(s.applyUrl)}" target="_blank" rel="noopener">${esc(tr('apply'))} ↗</a>`);
  parts.push(`<a class="link-source" href="${esc(s.sourceUrl)}" target="_blank" rel="noopener">${esc(tr('source'))}</a>`);
  if (s.verifiedOn) parts.push(`<span class="checked">${esc(tr('checked'))}: ${esc(formatDate(s.verifiedOn))}</span>`);
  return `<div class="entry-links">${parts.join('')}</div>`;
}

function eligibleEntry(r, index) {
  const s = r.scheme;
  const docs = (s.documents ?? []).map((id) => docLabel(id)).join(', ');
  const note = schemeNote(s);
  const why = r.passed.map((p) => `<li>${esc(p)}</li>`).join('');
  return `<article class="entry">
    <div class="entry-no" aria-hidden="true">${pad2(index + 1)}</div>
    <div class="entry-body">
      <div class="entry-head">
        <div>
          <h3>${esc(schemeName(s))}</h3>
          ${metaLine(s)}
        </div>
        <span class="stamp">${esc(tr('stampEligible'))}</span>
      </div>
      <p class="entry-summary">${esc(schemeSummary(s))}</p>
      <div class="benefit">
        <span class="benefit-label">${esc(tr('benefits'))}</span>
        <span class="benefit-value">${esc(schemeBenefit(s))}</span>
      </div>
      <div class="why">
        <h4>${esc(tr('why'))}</h4>
        <ul>${why}</ul>
      </div>
      ${docs ? `<p class="entry-docs"><b>${esc(tr('docsShort'))}</b>${esc(docs)}</p>` : ''}
      ${note ? `<p class="entry-note"><b>${esc(tr('note'))}</b>${esc(note)}</p>` : ''}
      ${entryLinks(s)}
    </div>
  </article>`;
}

function possibleEntry(r, index) {
  const s = r.scheme;
  const missing = r.unknown.map((u) => `<li>${esc(u)}</li>`).join('');
  return `<article class="entry entry-possible">
    <div class="entry-no" aria-hidden="true">${pad2(index + 1)}</div>
    <div class="entry-body">
      <div class="entry-head">
        <div>
          <h3>${esc(schemeName(s))}</h3>
          ${metaLine(s)}
        </div>
        <span class="stamp">${esc(tr('stampPossible'))}</span>
      </div>
      <p class="entry-summary">${esc(schemeSummary(s))}</p>
      <div class="benefit">
        <span class="benefit-label">${esc(tr('benefits'))}</span>
        <span class="benefit-value">${esc(schemeBenefit(s))}</span>
      </div>
      <div class="why why-pending">
        <h4>${esc(tr('toConfirm'))}</h4>
        <ul>${missing}</ul>
      </div>
      ${entryLinks(s)}
    </div>
  </article>`;
}

function verdictMeta(eligibleCount, possibleCount) {
  if (possibleCount > 0) return tr('verdictMetaPossible')(possibleCount);
  if (eligibleCount > 0) return tr('verdictMetaSettled');
  return tr('verdictMetaNone');
}

function renderReport() {
  const resultsEl = $('results');
  const ctx = createContext(QUESTIONS, state.lang);
  const { eligible, possible, ineligible } = findSchemes(SCHEMES, state.answers, ctx);
  const answeredCount = QUESTION_LIST.filter((q) => state.answers[q.name] !== undefined).length;
  const totalQ = QUESTION_LIST.length;
  const skippedCount = totalQ - answeredCount;
  const sortedPossible = possible.slice().sort((a, b) => a.missingFields.length - b.missingFields.length);
  const pending = followupFields();

  let html = '';

  // Print-only letterhead, then the report letterhead.
  html += `<div class="print-head">
    <p class="print-brand">Sahayak · सहायक</p>
    <p class="print-sub">${esc(tr('printSub')(formatToday(), eligible.length))}</p>
  </div>`;

  html += `<header class="report-head">
    <p class="report-eyebrow">${esc(tr('reportEyebrow'))} · ${esc(formatToday())}</p>
    <h1 class="report-title" id="reportHeading" tabindex="-1">${esc(tr('reportTitle'))}</h1>
    <p class="report-sub">${esc(tr('reportSub')(answeredCount, totalQ, skippedCount))}</p>
  </header>`;

  const ticks =
    '<span class="tick is-eligible"></span>'.repeat(eligible.length) +
    '<span class="tick is-possible"></span>'.repeat(possible.length) +
    '<span class="tick is-ruled"></span>'.repeat(ineligible.length);

  html += `<div class="verdict">
    <div>
      <p class="verdict-eyebrow">${esc(tr('verdictEyebrow'))}</p>
      <h2 class="verdict-title"><span class="verdict-num">${eligible.length}</span> ${esc(tr('verdictTitle')(eligible.length))}</h2>
      <p class="verdict-meta">${esc(verdictMeta(eligible.length, possible.length))}</p>
    </div>
    <div class="verdict-side">
      <div class="tally" role="img" aria-label="${esc(tr('tallyAria')(eligible.length, possible.length, ineligible.length, SCHEMES.length))}">${ticks}</div>
      <ul class="legend">
        <li><span class="key key-eligible" aria-hidden="true"></span>${esc(tr('eligibleWord'))} <b>${eligible.length}</b></li>
        <li><span class="key key-possible" aria-hidden="true"></span>${esc(tr('possibleWord'))} <b>${possible.length}</b></li>
        <li><span class="key key-ruled" aria-hidden="true"></span>${esc(tr('ruledWord'))} <b>${ineligible.length}</b></li>
      </ul>
    </div>
  </div>`;

  if (possible.length > 0 && pending.length > 0) {
    html += `<section class="followup" aria-labelledby="followupTitle">
      <div>
        <p class="followup-tag">${esc(tr('followupTag'))}</p>
        <h2 id="followupTitle">${esc(tr('followupTitle')(possible.length))}</h2>
        <p>${esc(tr('followupBody')(pending.length))}</p>
      </div>
      <button type="button" class="btn btn-primary" data-followup>${esc(tr('followupBtn')(pending.length))} <span aria-hidden="true">→</span></button>
    </section>`;
  }

  // Documents to carry: union across eligible schemes, in stable order.
  if (eligible.length > 0) {
    const docIds = [];
    for (const r of eligible) {
      for (const id of r.scheme.documents ?? []) if (!docIds.includes(id)) docIds.push(id);
    }
    if (docIds.length > 0) {
      const checkedCount = docIds.filter((id) => state.checkedDocs.has(id)).length;
      const items = docIds.map((id) => {
        const checked = state.checkedDocs.has(id) ? ' checked' : '';
        return `<li><label><input type="checkbox" data-doc="${esc(id)}"${checked}><span>${esc(docLabel(id))}</span></label></li>`;
      }).join('');
      html += `<section class="slip" aria-labelledby="docsTitle">
        <div class="slip-head">
          <h3 id="docsTitle">${esc(tr('documentsHeading'))}</h3>
          <span class="slip-count" data-doc-count>${esc(tr('docCount')(checkedCount, docIds.length))}</span>
        </div>
        <p class="slip-hint">${esc(tr('documentsHint'))}</p>
        <ul class="doc-list">${items}</ul>
      </section>`;
    }
  }

  html += `<div class="list-head"><h2>${esc(tr('eligibleHeading'))}</h2><span class="list-sub">${esc(tr('summarySub')(eligible.length, SCHEMES.length))}</span></div>`;
  if (eligible.length > 0) {
    html += `<div class="entries">${eligible.map((r, i) => eligibleEntry(r, i)).join('')}</div>`;
  } else {
    html += `<div class="empty-state empty-inline"><p>${esc(ineligible.length > 0 ? tr('noEligibleYet') : tr('noEligiblePending'))}</p></div>`;
  }

  if (sortedPossible.length > 0) {
    html += `<div class="list-head"><h2>${esc(tr('possibleHeading'))}</h2><span class="list-sub">${esc(tr('possibleSub')(sortedPossible.length))}</span></div>`;
    const first = sortedPossible.slice(0, 4).map((r, i) => possibleEntry(r, i)).join('');
    html += `<div class="entries">${first}</div>`;
    if (sortedPossible.length > 4) {
      const rest = sortedPossible.slice(4).map((r, i) => possibleEntry(r, i + 4)).join('');
      html += `<details class="more"><summary>${esc(tr('possibleMore')(sortedPossible.length - 4))}</summary><div class="entries">${rest}</div></details>`;
    }
  }

  if (ineligible.length > 0) {
    const items = ineligible.map((r) => `<li><span class="ruled-name">${esc(schemeName(r.scheme))}</span><span class="ruled-reason">${esc(tr('didNotMatch'))}: ${esc(r.failed.join('; '))}</span></li>`).join('');
    html += `<details class="ruled-out">
      <summary><span>${esc(tr('ruledOut'))}</span><span class="ruled-count">${ineligible.length}</span><span class="ruled-hint">${esc(tr('ruledHint'))}</span></summary>
      <ul class="ruled-list">${items}</ul>
    </details>`;
  }

  resultsEl.innerHTML = html;
}

/* ---------------- Phases, static text, language ---------------- */

function render() {
  if (state.phase === 'survey' && state.mode === 'followup' && currentQueue().length === 0) {
    state.mode = 'full';
    state.followup = null;
    state.pos = 0;
    state.phase = 'report';
  }
  const phase = state.phase;
  $('introView').hidden = phase !== 'intro';
  $('surveyView').hidden = phase !== 'survey';
  $('reportView').hidden = phase !== 'report';
  const inReport = phase === 'report';
  $('printBtn').hidden = !inReport;
  $('shareBtn').hidden = !inReport;

  if (phase === 'survey') renderSurvey();
  else if (phase === 'report') renderReport();

  saveProgress();
}

function applyStatic() {
  const s = t();
  const n = QUESTION_LIST.length;
  document.documentElement.lang = state.lang === 'hi' ? 'hi' : 'en';
  document.title = s.title;
  $('skipLink').textContent = s.skipLink;
  $('mainTools').setAttribute('aria-label', s.actionsAria);
  $('langSwitch').setAttribute('aria-label', s.langAria);
  $('tagline').textContent = s.tagline;
  $('kicker').textContent = s.kicker;
  $('heroTitle').innerHTML = s.heroTitle;
  $('intro').textContent = s.intro;
  $('stepsTitle').textContent = s.stepsTitle;
  $('steps').innerHTML = s.steps.map((x) => `<li>${esc(x.replace('{n}', String(n)))}</li>`).join('');
  $('facts').innerHTML = s.facts.map((x) => `<span>${esc(x)}</span>`).join('');
  $('startLabel').textContent = s.start;
  $('startNote').textContent = s.startNote(n);
  $('surveyPrivacy').textContent = s.surveyPrivacy;
  $('printLabel').textContent = s.print;
  $('shareLabel').textContent = s.share;
  $('printBtn').setAttribute('aria-label', s.print);
  $('shareBtn').setAttribute('aria-label', s.share);
  $('printBtn2').textContent = s.print;
  $('shareBtn2').textContent = s.share;
  $('editBtn').textContent = s.editAnswers;
  $('resetBtn').textContent = s.startOver;
  $('backBtn').textContent = s.back;
  $('skipBtn').textContent = s.skip;
  $('nextBtn').textContent = s.next;
  $('qProgress').setAttribute('aria-label', s.surveyProgress);
  $('footerNote').textContent = s.disclaimer;
  $('footerCredit').innerHTML = esc(s.footerCredit).replace('{link}', `<a href="${REPO_URL}" target="_blank" rel="noopener">GitHub</a>`);
  $('langEn').setAttribute('aria-pressed', String(state.lang === 'en'));
  $('langHi').setAttribute('aria-pressed', String(state.lang === 'hi'));
}

function setLang(lang) {
  clearAdvance();
  state.lang = lang === 'hi' ? 'hi' : 'en';
  try { localStorage.setItem(LANG_KEY, state.lang); } catch { /* storage may be unavailable on file:// */ }
  applyStatic();
  render();
  if (state.phase === 'survey') focusQuestion();
  else if (state.phase === 'report') focusReport();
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
    return sanitizeAnswers(obj);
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

/* ---------------- Events ---------------- */

$('startBtn').addEventListener('click', startSurvey);
$('backBtn').addEventListener('click', goBack);
$('skipBtn').addEventListener('click', skipQuestion);
$('nextBtn').addEventListener('click', goNext);

$('qAnswer').addEventListener('change', (e) => {
  const el = e.target;
  if (!el || el.type !== 'radio') return;
  const queue = currentQueue();
  const name = queue[state.pos];
  const q = QUESTION_BY_NAME[name];
  if (!q || el.name !== 'q_' + name) return;
  state.answers[name] = q.type === 'bool' ? el.value === 'yes' : el.value;
  $('qError').hidden = true;
  refreshSurveyChrome(queue);
  saveProgress();
});

// Choosing an option with a click, tap or Space settles it and moves on.
// Arrow keys only fire `change`, so keyboard users can still compare options first.
$('qAnswer').addEventListener('click', (e) => {
  const el = e.target;
  if (!el) return;
  let radio = el.type === 'radio' ? el : null;
  if (!radio && el.closest) {
    const label = el.closest('label.opt');
    if (label) radio = label.querySelector('input[type="radio"]');
  }
  if (!radio) return;
  scheduleAdvance();
});

$('qAnswer').addEventListener('input', (e) => {
  const el = e.target;
  if (!el || el.id !== 'qInput') return;
  const queue = currentQueue();
  const name = queue[state.pos];
  const q = QUESTION_BY_NAME[name];
  const raw = el.value.trim();
  $('qError').hidden = true;
  $('qError').textContent = '';
  el.removeAttribute('aria-invalid');
  if (raw === '') delete state.answers[name];
  else {
    const parsed = parseNumber(q, raw);
    if (parsed.error) delete state.answers[name];
    else state.answers[name] = parsed.value;
  }
  refreshSurveyChrome(queue);
  saveProgress();
});

$('surveyView').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const target = e.target;
  if (target && target.closest && target.closest('button, a')) return;
  e.preventDefault();
  if (!$('nextBtn').disabled) goNext();
});

$('results').addEventListener('click', (e) => {
  if (e.target.closest('[data-followup]')) startFollowup();
});

$('results').addEventListener('change', (e) => {
  const box = e.target.closest('input[data-doc]');
  if (!box) return;
  if (box.checked) state.checkedDocs.add(box.dataset.doc);
  else state.checkedDocs.delete(box.dataset.doc);
  const counter = $('results').querySelector('[data-doc-count]');
  if (counter) {
    const all = $('results').querySelectorAll('input[data-doc]');
    const checked = $('results').querySelectorAll('input[data-doc]:checked');
    counter.textContent = tr('docCount')(checked.length, all.length);
  }
  saveProgress();
});

$('editBtn').addEventListener('click', startSurvey);

$('resetBtn').addEventListener('click', () => {
  clearAdvance();
  state.answers = {};
  state.checkedDocs.clear();
  state.mode = 'full';
  state.followup = null;
  state.pos = 0;
  state.phase = 'intro';
  clearHash();
  state.shared = false;
  render();
  scrollToTop();
  $('startBtn').focus({ preventScroll: true });
});

$('langEn').addEventListener('click', () => setLang('en'));
$('langHi').addEventListener('click', () => setLang('hi'));
$('printBtn').addEventListener('click', () => window.print());
$('printBtn2').addEventListener('click', () => window.print());
$('shareBtn').addEventListener('click', share);
$('shareBtn2').addEventListener('click', share);

// Ctrl+P from anywhere prints the current report, then restores the screen.
let printRestore = null;
window.addEventListener('beforeprint', () => {
  if (state.phase === 'report' || printRestore) return;
  printRestore = { phase: state.phase, mode: state.mode, pos: state.pos, followup: state.followup };
  state.phase = 'report';
  state.mode = 'full';
  state.followup = null;
  render();
});
window.addEventListener('afterprint', () => {
  if (!printRestore) return;
  const saved = printRestore;
  printRestore = null;
  state.phase = saved.phase;
  state.mode = saved.mode;
  state.pos = saved.pos;
  state.followup = saved.followup;
  render();
  if (state.phase === 'survey') focusQuestion();
});

// Pasting a shared link into the same tab only changes the hash; load it too.
window.addEventListener('hashchange', () => {
  const hash = location.hash;
  if (!hash.startsWith('#p=')) return;
  const decoded = decodeProfile(hash.slice(3));
  if (!decoded) return;
  clearAdvance();
  state.answers = decoded;
  state.mode = 'full';
  state.followup = null;
  state.pos = 0;
  state.phase = 'report';
  state.shared = true;
  render();
  scrollToTop();
  focusReport();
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
    if (decoded) {
      state.answers = decoded;
      state.phase = 'report';
      state.shared = true;
    }
  }

  if (!state.shared) {
    const saved = loadProgress();
    if (saved) {
      state.answers = saved.answers;
      state.checkedDocs = new Set(saved.checkedDocs);
      if (saved.phase === 'report') {
        state.phase = 'report';
      } else if (saved.mode === 'followup' && saved.followup.length) {
        state.mode = 'followup';
        state.followup = saved.followup;
        state.pos = Math.min(saved.pos, saved.followup.length - 1);
        state.phase = 'survey';
      } else {
        state.mode = 'full';
        state.pos = Math.min(saved.pos, QUESTION_LIST.length - 1);
        state.phase = 'survey';
      }
    }
  }

  applyStatic();
  render();

  if (state.phase === 'survey') focusQuestion();
  else if (state.phase === 'report') focusReport();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('Service worker registration failed:', err));
    });
  }
}

init();
