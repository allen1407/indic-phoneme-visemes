/**
 * test.js — indic-viseme test suite
 * Run: node --experimental-vm-modules test.js
 * Tests all available language mappers against known words.
 */

import { readFileSync, existsSync } from 'fs';

// ─── TEST CASES ───────────────────────────────────────────────────
// Each entry: [lang, word, expected_viseme_sequence, note]
// Expected sequence uses short names: A B C D E F G H X
const TEST_CASES = [
  // ── Hindi ───────────────────────────────────────────────────────
  ['hi', 'नमस्ते',    ['X','H','X','H','H','C','X'],   'na-mas-te: schwa deleted before cluster and word-final'],
  ['hi', 'राम',       ['X','D','A','X','X'],            'r-aa-m: word-final schwa deleted'],
  ['hi', 'भारत',      ['X','X','A','D','H','X'],        'bhaa-r-at'],
  ['hi', 'आम',        ['X','A','X','X'],                'aa-m: starts with vowel'],
  ['hi', 'पानी',      ['X','X','A','H','C','X'],        'paa-nii: long ii matra'],

  // ── Marathi ─────────────────────────────────────────────────────
  ['mr', 'नमस्कार',   ['X','H','X','H','E','A','D','X'], 'na-mas-kaar: aggressive deletion'],
  ['mr', 'महाराष्ट्र', null,                            'long word — just check no crash'],

  // ── Sanskrit ────────────────────────────────────────────────────
  ['sa', 'नमः',       ['X','H','D','X','D','E','X'],   'na-mah: schwa of म then visarga'],
  ['sa', 'राम',       ['X','D','A','X','D','X'],        'r-aa-m-a: Sanskrit keeps final schwa'],

  // ── Nepali ──────────────────────────────────────────────────────
  ['ne', 'नमस्ते',    ['X','H','X','H','H','C','X'],    'same as Hindi'],

  // ── Bhojpuri ────────────────────────────────────────────────────
  ['bho','राम',       ['X','D','A','X','D','X'],        'r-aa-m-a: Bhojpuri keeps final schwa'],

  // ── Tamil ───────────────────────────────────────────────────────
  ['ta', 'வணக்கம்',   ['X','G','D','H','D','E','E','D','X','X'], 'va-ṇak-kam: geminate க்க'],
  ['ta', 'நன்றி',     ['X','H','D','H','D','C','X'],   'nan-ri: ற+ி = D+C'],
  ['ta', 'அம்மா',     ['X','D','X','X','A','X'],       'am-maa: mother'],
  ['ta', 'தமிழ்',     ['X','H','D','X','C','D','X'],   'ta-mizh: ம+ி=C, ழ் with pulli'],

  // ── Telugu ──────────────────────────────────────────────────────
  ['te', 'నమస్కారం',  null,                            'na-mas-kaa-ram: just check no crash'],
  ['te', 'అమ్మ',      ['X','D','X','X','X','X'],       'am-ma: bilabial geminate X X'],

  // ── Sindhi (implosives) ─────────────────────────────────────────
  ['sd', 'ॻال',       null,                            'word with velar implosive — no crash'],

  // ── Urdu ────────────────────────────────────────────────────────
  ['ur', 'आदाब',      ['X','A','H','A','X','X'],       'aa-daab: द=H dental, ब=X bilabial'],
];

// ─── HELPERS ─────────────────────────────────────────────────────
const COLORS = {
  green:  '\x1b[32m',
  red:    '\x1b[31m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
  gray:   '\x1b[90m',
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
};
const c = (color, str) => `${COLORS[color]}${str}${COLORS.reset}`;

function compareSequence(actual, expected) {
  if (!expected) return { match: true, note: 'skip (null expected)' };
  const actualShort = actual.map(kf => kf.v.replace('viseme_', ''));
  const match = JSON.stringify(actualShort) === JSON.stringify(expected);
  return { match, actualShort };
}

// ─── INLINE MAPPERS (subset — for files we have) ─────────────────
// We read and eval each mapper file directly since we can't use
// dynamic import in this test environment
function buildRunner(mapperPath) {
  try {
    if (!existsSync(mapperPath)) return null;
    // Read the JS, strip ES module syntax, eval as CommonJS-compatible
    let src = readFileSync(mapperPath, 'utf8');
    // Convert export/import to testable form
    src = src
      .replace(/^export const /gm, 'const ')
      .replace(/^export function /gm, 'function ')
      .replace(/^import.*from.*;\n?/gm, '')
      .replace(/\.\.\.(HI_CHAR_MAP|MR_CHAR_MAP)/g, '{}'); // strip spread for isolated test

    const fn = new Function('module', 'exports', `
      const exports = {};
      ${src}
      module.exports = { textToKeyframes: typeof textToKeyframes !== 'undefined' ? textToKeyframes : null };
    `);
    const mod = { exports: {} };
    fn(mod, mod.exports);
    return mod.exports.textToKeyframes;
  } catch (e) {
    return null;
  }
}

// ─── FULL RUNNER using actual files via dynamic import ────────────
async function runTests() {
  console.log(c('bold', '\n╔══════════════════════════════════════════════════════╗'));
  console.log(c('bold', '║         indic-viseme — Test Suite                    ║'));
  console.log(c('bold', '╚══════════════════════════════════════════════════════╝\n'));

  const files = [
    'hi','mr','ne','sa','mai','doi','kok','sd','bho','ur',
    'ta','te','kn','ml',
    'bn','as','or',
    'gu','pa',
    'mni','sat','ks'
  ];

  // ── File existence check ────────────────────────────────────────
  console.log(c('cyan', '── 1. File existence check ──────────────────────────────'));
  let missingCount = 0;
  files.forEach(lang => {
    const path = `/home/claude/phonemeMappers/${lang}.js`;
    const exists = existsSync(path);
    if (!exists) missingCount++;
    console.log(`  ${exists ? c('green','✓') : c('red','✗')} ${lang}.js`);
  });
  console.log(`\n  ${c('green', `${files.length - missingCount}/${files.length}`)} files present, ${c('red', `${missingCount}`)} missing\n`);

  // ── Per-language word tests ─────────────────────────────────────
  console.log(c('cyan', '── 2. Viseme sequence tests ──────────────────────────────'));

  let passed = 0, failed = 0, skipped = 0;
  const results = [];

  for (const [lang, word, expected, note] of TEST_CASES) {
    const path = `/home/claude/phonemeMappers/${lang}.js`;
    if (!existsSync(path)) {
      console.log(`  ${c('yellow','○')} [${lang}] ${word} — ${c('yellow','SKIP (file missing)')}`);
      skipped++;
      continue;
    }

    try {
      // Dynamically import the module
      const mod = await import(`/home/claude/phonemeMappers/${lang}.js`);
      const { kfs, duration } = mod.textToKeyframes(word);

      if (!kfs || kfs.length === 0) throw new Error('Empty keyframe output');

      const { match, actualShort, note: skipNote } = compareSequence(kfs, expected);

      if (skipNote) {
        console.log(`  ${c('green','✓')} [${lang}] ${word} — ${c('gray', note)} — ${kfs.length} frames, ${duration.toFixed(2)}s`);
        passed++;
      } else if (match) {
        console.log(`  ${c('green','✓')} [${lang}] ${word} — ${c('gray', note)}`);
        console.log(`      ${c('gray', actualShort.join(' → '))}`);
        passed++;
      } else {
        console.log(`  ${c('red','✗')} [${lang}] ${word} — ${c('gray', note)}`);
        console.log(`      Expected: ${c('green', expected.join(' → '))}`);
        console.log(`      Got:      ${c('red',   actualShort.join(' → '))}`);
        failed++;
      }
    } catch (e) {
      console.log(`  ${c('red','✗')} [${lang}] ${word} — ${c('red', e.message)}`);
      failed++;
    }
  }

  // ── Stress tests — random long sentences ───────────────────────
  console.log(c('cyan', '\n── 3. Stress tests (long sentences) ─────────────────────'));

  const stressTests = [
    ['hi', 'नमस्ते मैं आपसे बात करना चाहता हूँ और आपको बहुत धन्यवाद देना चाहता हूँ'],
    ['ta', 'வணக்கம் நான் உங்களிடம் பேச விரும்புகிறேன் மிகவும் நன்றி'],
    ['sa', 'अहम् त्वया सह वार्तालापं कर्तुम् इच्छामि'],
    ['mr', 'नमस्कार मला तुमच्याशी बोलायचे आहे'],
    ['bho', 'राम राम भाई कइसन बाड़ऽ'],
  ];

  for (const [lang, text] of stressTests) {
    const path = `/home/claude/phonemeMappers/${lang}.js`;
    if (!existsSync(path)) { console.log(`  ${c('yellow','○')} [${lang}] SKIP`); continue; }
    try {
      const mod = await import(`/home/claude/phonemeMappers/${lang}.js`);
      const { kfs, duration } = mod.textToKeyframes(text);
      console.log(`  ${c('green','✓')} [${lang}] ${text.slice(0,30)}… → ${kfs.length} frames, ${duration.toFixed(2)}s`);
      passed++;
    } catch (e) {
      console.log(`  ${c('red','✗')} [${lang}] CRASH: ${e.message}`);
      failed++;
    }
  }

  // ── Duration scaling test ───────────────────────────────────────
  console.log(c('cyan', '\n── 4. Duration scaling tests ────────────────────────────'));
  const scaleLangs = [['hi','नमस्ते',2.5],['ta','வணக்கம்',1.8],['sa','नमः',1.2]];
  for (const [lang, word, targetDur] of scaleLangs) {
    const path = `/home/claude/phonemeMappers/${lang}.js`;
    if (!existsSync(path)) continue;
    const mod = await import(`/home/claude/phonemeMappers/${lang}.js`);
    const { kfs, duration } = mod.textToKeyframes(word, targetDur);
    const lastT = kfs[kfs.length-1].t;
    const ok = Math.abs(duration - targetDur) < 0.01;
    console.log(`  ${ok ? c('green','✓') : c('red','✗')} [${lang}] ${word} scaled to ${targetDur}s → got ${duration.toFixed(3)}s, last frame @ ${lastT.toFixed(3)}s`);
    ok ? passed++ : failed++;
  }

  // ── Summary ─────────────────────────────────────────────────────
  console.log(c('bold', '\n╔══════════════════════════════════════════════════════╗'));
  console.log(`  ${c('green',`✓ ${passed} passed`)}  ${failed > 0 ? c('red',`✗ ${failed} failed`) : c('gray','✗ 0 failed')}  ${c('yellow',`○ ${skipped} skipped`)}`);
  console.log(c('bold', '╚══════════════════════════════════════════════════════╝\n'));

  if (failed > 0) process.exit(1);
}

runTests().catch(console.error);