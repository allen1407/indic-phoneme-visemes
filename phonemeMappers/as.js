/**
 * as.js — Assamese phoneme → viseme mapper
 * Script: U+0980–09FF (Bengali script with Assamese-specific additions)
 * Assamese shares almost all characters with Bengali but has 2 unique letters
 * and distinct phonological features.
 *
 * Differences from bn.js:
 *   - ৱ (U+09F1): Assamese wa /w/ — not used in Bengali
 *   - ৰ (U+09F0): Assamese ra /ɹ/ — distinct from Bengali র; non-rhotic,
 *     closer to English /r/ or a retroflex approximant
 *   - র still present (used in Sanskrit loans / tatsama words)
 *   - /s/ and /ʃ/ distinctions partially collapsed (শ ষ স all → /x/ in colloquial)
 *     → mapped same viseme but flagged in comments
 *   - Inherent vowel is /ɔ/ like Bengali (not /a/)
 *   - ৎ khanda ta present (same as Bengali)
 *   - Schwa deletion: same CC-environment rules as hi.js / bn.js
 *   - Gemination less common than in Dravidian but occurs
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  'অ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // /ɔ/ inherent
  'আ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },  // long aa /a/
  'ই': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short i
  'ঈ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ii
  'উ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short u
  'ঊ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },  // long uu
  'ঋ': { v:'viseme_D', w:0.80, dur:0.09, type:'vowel' },  // syllabic r (Sanskrit loan)
  'এ': { v:'viseme_C', w:0.90, dur:0.10, type:'vowel' },  // e
  'ঐ': { v:'viseme_C', w:0.95, dur:0.11, type:'vowel' },  // oi
  'ও': { v:'viseme_B', w:0.90, dur:0.10, type:'vowel' },  // o
  'ঔ': { v:'viseme_B', w:0.95, dur:0.11, type:'vowel' },  // ou

  // ── Vowel matras ────────────────────────────────────────────────
  'া': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },
  'ি': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },
  'ী': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },
  'ু': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },
  'ূ': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },
  'ৃ': { v:'viseme_D', w:0.80, dur:0.09, type:'matra' },
  'ে': { v:'viseme_C', w:0.90, dur:0.10, type:'matra' },
  'ৈ': { v:'viseme_C', w:0.95, dur:0.11, type:'matra' },
  'ো': { v:'viseme_B', w:0.90, dur:0.10, type:'matra' },
  'ৌ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },

  // ── Diacritics ──────────────────────────────────────────────────
  '্': { v:'viseme_X', w:0.00, dur:0.00, type:'halant'    }, // hasanta
  'ং': { v:'viseme_X', w:0.70, dur:0.07, type:'diacritic' }, // anusvara
  'ঃ': { v:'viseme_E', w:0.60, dur:0.06, type:'diacritic' }, // visarga
  'ঁ': { v:'viseme_D', w:0.50, dur:0.06, type:'diacritic' }, // chandrabindu

  // ── Consonants: Velars ──────────────────────────────────────────
  'ক': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // k
  'খ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // kh
  'গ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // g
  'ঘ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // gh
  'ঙ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // ṅ

  // ── Consonants: Palatals ────────────────────────────────────────
  'চ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // ch
  'ছ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // chh
  'জ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // j
  'ঝ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // jh
  'ঞ': { v:'viseme_H', w:0.60, dur:0.07, type:'consonant' }, // ñ

  // ── Consonants: Retroflexes ─────────────────────────────────────
  'ট': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṭ
  'ঠ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ṭh
  'ড': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ḍ
  'ঢ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ḍh
  'ণ': { v:'viseme_H', w:0.70, dur:0.07, type:'consonant' }, // ṇ

  // ── Consonants: Dentals ─────────────────────────────────────────
  'ত': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // t
  'থ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // th
  'দ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // d
  'ধ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // dh
  'ন': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // n

  // ── Consonants: Bilabials ───────────────────────────────────────
  'প': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // p
  'ফ': { v:'viseme_G', w:0.85, dur:0.09, type:'consonant' }, // ph/f
  'ব': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // b
  'ভ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' }, // bh
  'ম': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // m

  // ── Consonants: Sibilants ───────────────────────────────────────
  // In colloquial Assamese শ/ষ/স all surface as /x/ (voiceless velar fricative)
  // Viseme mapped to viseme_E (velar-adjacent) to reflect this
  'শ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // /x/ in Assamese (vs /ʃ/ in Bengali)
  'ষ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // /x/ (retroflex origin, merged)
  'স': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // /x/ (dental origin, merged)

  // ── Consonants: Other ───────────────────────────────────────────
  'হ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // h
  'য': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // y/j
  'ল': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // l

  // ── Bengali nukta consonants (retained in Assamese) ────────────
  'ড়': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // ṛa flap /ɽ/
  'ঢ়': { v:'viseme_D', w:0.75, dur:0.08, type:'consonant' }, // ṛha aspirated flap
  'য়': { v:'viseme_C', w:0.70, dur:0.07, type:'consonant' }, // antahstha ya /j/
  'ৎ': { v:'viseme_H', w:0.75, dur:0.07, type:'khanda'    }, // khanda ta — word-final /t/, no inherent vowel

  // ── Assamese-unique consonants ──────────────────────────────────
  'ৰ': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // Assamese ra /ɹ/ — approximant (U+09F0)
                                                               // distinct from Bengali র (trill/flap)
  'ৱ': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' }, // Assamese wa /w/ (U+09F1)
                                                               // labiovelar approximant — absent in Bengali
};

const INHERENT_SCHWA = { v:'viseme_D', w:0.65, dur:0.07 }; // /ɔ/ like Bengali

// ─── SCHWA DELETION (hi.js CC-environment rules) ─────────────────
function markSchwaDeletion(tokens) {
  const n = tokens.length;
  for (let i = 0; i < n; i++) {
    const tok = tokens[i];
    if (tok.type !== 'consonant' && tok.type !== 'khanda') continue;

    if (tok.type === 'khanda') { tok.deleteSchwa = true; continue; }

    const next = tokens[i + 1];

    if (next && next.type === 'halant')    { tok.deleteSchwa = true; continue; }
    if (next && next.type === 'diacritic') { tok.deleteSchwa = true; continue; }
    if (next && next.type === 'matra')     { tok.deleteSchwa = true; continue; }
    if (!next || next.type === 'space' || next.type === 'punct') {
      tok.deleteSchwa = true; continue;
    }
    if (next && next.type === 'consonant') { tok.deleteSchwa = true; continue; }
  }
  return tokens;
}

// ─── TOKENISER ────────────────────────────────────────────────────
function tokenise(text) {
  return [...text].flatMap(ch => {
    if (CHAR_MAP[ch]) return [{ char: ch, ...CHAR_MAP[ch], deleteSchwa: false }];
    if (/\s/.test(ch)) return [{ char: ch, type:'space', v:'viseme_X', w:0, dur:0.06 }];
    if (/[।॥,.!?;:]/.test(ch)) return [{ char: ch, type:'punct', v:'viseme_X', w:0, dur:0.12 }];
    return [];
  });
}

// ─── KEYFRAME GENERATOR ───────────────────────────────────────────
export function textToKeyframes(text, totalDuration = null) {
  const tokens = markSchwaDeletion(tokenise(text));
  const kfs = [];
  let t = 0.04;
  kfs.push({ t:0, v:'viseme_X', w:1.0 });

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];

    if (tok.type === 'space')     { kfs.push({ t, v:'viseme_X', w:0.8 }); t += 0.08; continue; }
    if (tok.type === 'punct')     { kfs.push({ t, v:'viseme_X', w:1.0 }); t += tok.dur; continue; }
    if (tok.type === 'halant')    continue;
    if (tok.type === 'diacritic') { kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue; }
    if (tok.type === 'matra' || tok.type === 'vowel') {
      kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue;
    }

    if (tok.type === 'consonant' || tok.type === 'khanda') {
      kfs.push({ t, v:tok.v, w:tok.w });
      t += tok.dur;
      if (!tok.deleteSchwa) {
        kfs.push({ t, v:INHERENT_SCHWA.v, w:INHERENT_SCHWA.w });
        t += INHERENT_SCHWA.dur;
      }
    }
  }

  kfs.push({ t, v:'viseme_X', w:1.0 });
  const natural = t + 0.1;
  if (totalDuration && totalDuration > 0) {
    const scale = (totalDuration * 0.90) / natural;
    kfs.forEach(kf => { kf.t = +(kf.t * scale).toFixed(4); });
    return { kfs, duration: totalDuration };
  }
  return { kfs, duration: natural };
}