#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { findSchemes, createContext } from './engine.js';
import { loadSchemes, loadQuestions, questionList } from './schemes.js';

function parseBool(v) {
  const s = v.trim().toLowerCase();
  if (['y', 'yes', 'true', '1', 'h', 'haan', 'हाँ'].includes(s)) return true;
  if (['n', 'no', 'false', '0'].includes(s)) return false;
  return undefined;
}

async function askProfile(questions) {
  const rl = createInterface({ input, output });
  const profile = {};
  try {
    for (const q of questionList(questions)) {
      const label = q.label.en;
      let prompt;
      if (q.type === 'bool') prompt = `${label} (yes/no) `;
      else if (q.type === 'number') prompt = `${label}${q.placeholder ? ` (${q.placeholder})` : ''} `;
      else prompt = `${label} (${q.options.map((o) => o.value).join('/')}) `;

      while (true) {
        const ans = (await rl.question(prompt)).trim();
        if (ans === '') break; // skip -> unknown
        if (q.type === 'number') {
          const n = Number(ans);
          if (Number.isFinite(n)) { profile[q.name] = n; break; }
          console.log('  Please enter a number, or press Enter to skip.');
        } else if (q.type === 'bool') {
          const b = parseBool(ans);
          if (b !== undefined) { profile[q.name] = b; break; }
          console.log('  Please answer yes or no, or press Enter to skip.');
        } else {
          const match = q.options.find((o) => o.value.toLowerCase() === ans.toLowerCase());
          if (match) { profile[q.name] = match.value; break; }
          console.log(`  Please choose one of: ${q.options.map((o) => o.value).join(', ')} (or Enter to skip).`);
        }
      }
    }
  } finally {
    rl.close();
  }
  return profile;
}

function printReport(schemes, profile, ctx, lang) {
  const { eligible, possible } = findSchemes(schemes, profile, ctx);
  const hi = lang === 'hi';
  console.log(hi ? '\n=== सहायक: आपके लिए पात्र योजनाएँ ===' : '\n=== Sahayak: schemes you qualify for ===');
  if (eligible.length === 0) {
    console.log(hi ? 'दी गई जानकारी से कोई योजना नहीं मिली।' : 'None matched with the information given.');
  }
  for (const r of eligible) {
    const s = r.scheme;
    console.log(`\n* ${hi ? s.nameHi : s.name} [${s.level} | ${s.category}]`);
    console.log(`  ${hi ? s.summaryHi : s.summary}`);
    console.log(`  ${hi ? 'लाभ' : 'Benefit'}: ${hi ? s.benefitHi : s.benefit}`);
    console.log(`  ${hi ? 'आवेदन' : 'Apply'}: ${s.applyUrl}`);
    console.log(`  ${hi ? 'कारण' : 'Why'}: ${r.passed.join('; ')}`);
    if (s.note) console.log(`  ${hi ? 'नोट' : 'Note'}: ${hi ? s.noteHi : s.note}`);
  }
  if (possible.length > 0) {
    console.log(hi ? '\n--- संभावित पात्र (ये उत्तर दें) ---' : '\n--- Possibly eligible (answer these to confirm) ---');
    for (const r of possible) {
      const s = r.scheme;
      console.log(`\n? ${hi ? s.nameHi : s.name}`);
      console.log(`  ${hi ? 'अपूर्ण जानकारी' : 'Missing'}: ${r.unknown.join('; ')}`);
    }
  }
  if (eligible.length > 0) {
    if (hi) {
      console.log(`\nकुल ${eligible.length} ${eligible.length === 1 ? 'योजना मेल खाती है' : 'योजनाएँ मेल खाती हैं'}।`);
    } else {
      console.log(`\nTotal: ${eligible.length} scheme${eligible.length === 1 ? '' : 's'} matched.`);
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const schemes = loadSchemes();
  const questions = loadQuestions();

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`Sahayak - find Indian welfare schemes you qualify for.

Usage:
  sahayak                      Interactive questionnaire
  sahayak profile.json         Match using a JSON profile file
  sahayak --lang hi profile.json   Output in Hindi
  sahayak --json profile.json  Machine-readable output
  sahayak --list               List all schemes in the database

The profile is a flat JSON object of facts, e.g. {"age": 34, "occupation": "farmer"}.
Unknown facts simply show schemes as "possibly eligible".`);
    return;
  }

  const lang = args.includes('--lang') ? args[args.indexOf('--lang') + 1] : 'en';
  const ctx = createContext(questions, lang);
  if (args.includes('--list')) {
    for (const s of schemes) console.log(`${s.id.padEnd(24)} ${lang === 'hi' ? s.nameHi : s.name}`);
    return;
  }

  const profileIdx = args.findIndex((a) => !a.startsWith('--') && a !== lang);
  if (profileIdx >= 0) {
    const profile = JSON.parse(readFileSync(args[profileIdx], 'utf8'));
    if (args.includes('--json')) {
      const { eligible, possible } = findSchemes(schemes, profile, ctx);
      console.log(JSON.stringify({ eligible, possible }, null, 2));
    } else {
      printReport(schemes, profile, ctx, lang);
    }
    return;
  }

  const profile = await askProfile(questions);
  printReport(schemes, profile, ctx, lang);
}

main();
