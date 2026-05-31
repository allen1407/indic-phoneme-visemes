/**
 * or.js — Odia (Oriya) phoneme → viseme mapper
 * Script: U+0B00–0B7F
 * 14 vowels + 12 matras + 36 consonants + diacritics
 * Rules (Eastern Indo-Aryan — hi.js schwa deletion architecture):
 *   - Schwa deletion: CC-environment rules (same as hi.js)
 *   - Halant ଼ / inherent-vowel suppressor: ୍ (U+0B4D)
 *   - Inherent vowel is /a/ (closer to Hindi than Bengali /ɔ/)
 *   - ଳ retroflex lateral approximant (shared with Dravidian family)
 *   - ଵ va (alternate form) — same phoneme as ବ in most positions
 *   - ଡ଼ and ଢ଼: nukta forms (retroflex flap, same pattern as Bengali ড়/ঢ়)
 *   - Odia has no distinct /f/ — ଫ is always aspirated /pʰ/
 *   - ୟ ya (alternate form of ଯ) — used in some conjuncts
 *   - Anusvara ଂ and chandrabindu ଁ both present
 *   - Visarga ଃ present
 *   - Odia script is fully cursive/circular — no straight strokes,
 *     but phoneme inventory closely matches Bengali/Assamese
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  'ଅ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // short a /a/
  'ଆ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },  // long aa /aː/
  'ଇ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // short i
  'ଈ': { v:'viseme_C', w:1.00, dur:0.12, type:'vowel' },  // long ii
  'ଉ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // short u
  'ଊ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },  // long uu
  'ଋ': { v:'viseme_D', w:0.80, dur:0.09, type:'vowel' },  // syllabic r (Sanskrit)
  'ୠ': { v:'viseme_D', w:1.00, dur:0.12, type:'vowel' },  // long syllabic r (rare)
  'ଌ': { v:'viseme_H', w:0.75, dur:0.09, type:'vowel' },  // syllabic l (rare Sanskrit)
  'ଏ': { v:'viseme_C', w:0.90, dur:0.10, type:'vowel' },  // e /e/
  'ଐ': { v:'viseme_C', w:0.95, dur:0.11, type:'vowel' },  // ai /əi/
  'ଓ': { v:'viseme_B', w:0.90, dur:0.10, type:'vowel' },  // o /o/
  'ଔ': { v:'viseme_B', w:0.95, dur:0.11, type:'vowel' },  // au /əu/

  // ── Vowel matras ────────────────────────────────────────────────
  'ା': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },  // aa matra
  'ି': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // i matra
  'ୀ': { v:'viseme_C', w:1.00, dur:0.12, type:'matra' },  // ii matra
  'ୁ': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // u matra
  'ୂ': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },  // uu matra
  'ୃ': { v:'viseme_D', w:0.80, dur:0.09, type:'matra' },  // syllabic r matra
  'େ': { v:'viseme_C', w:0.90, dur:0.10, type:'matra' },  // e matra
  'ୈ': { v:'viseme_C', w:0.95, dur:0.11, type:'matra' },  // ai matra
  'ୋ': { v:'viseme_B', w:0.90, dur:0.10, type:'matra' },  // o matra
  'ୌ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },  // au matra

  // ── Diacritics ──────────────────────────────────────────────────
  '୍': { v:'viseme_X', w:0.00, dur:0.00, type:'halant'    }, // halant (virama) — U+0B4D
  'ଂ': { v:'viseme_X', w:0.70, dur:0.07, type:'diacritic' }, // anusvara — nasal
  'ଃ': { v:'viseme_E', w:0.60, dur:0.06, type:'diacritic' }, // visarga — breathy h
  'ଁ': { v:'viseme_D', w:0.50, dur:0.06, type:'diacritic' }, // chandrabindu — nasalises vowel

  // ── Consonants: Velars ──────────────────────────────────────────
  'କ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // k
  'ଖ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // kh (aspirated)
  'ଗ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // g
  'ଘ': { v:'viseme_E', w:0.80, dur:0.09, type:'consonant' }, // gh (aspirated)
  'ଙ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // ṅ (velar nasal)

  // ── Consonants: Palatals ────────────────────────────────────────
  'ଚ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // ch
  'ଛ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // chh (aspirated)
  'ଜ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // j
  'ଝ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // jh (aspirated)
  'ଞ': { v:'viseme_H', w:0.60, dur:0.07, type:'consonant' }, // ñ (palatal nasal)

  // ── Consonants: Retroflexes ─────────────────────────────────────
  'ଟ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṭ
  'ଠ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ṭh (aspirated)
  'ଡ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ḍ
  'ଢ': { v:'viseme_H', w:0.85, dur:0.09, type:'consonant' }, // ḍh (aspirated)
  'ଣ': { v:'viseme_H', w:0.70, dur:0.07, type:'consonant' }, // ṇ (retroflex nasal)

  // ── Consonants: Dentals ─────────────────────────────────────────
  'ତ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // t (dental)
  'ଥ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // th (aspirated dental)
  'ଦ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // d (dental)
  'ଧ': { v:'viseme_H', w:0.80, dur:0.09, type:'consonant' }, // dh (aspirated)
  'ନ': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // n (dental)

  // ── Consonants: Bilabials ───────────────────────────────────────
  'ପ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // p
  'ଫ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' }, // ph — always /pʰ/ in Odia (no /f/)
  'ବ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // b
  'ଭ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' }, // bh (aspirated)
  'ମ': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // m

  // ── Consonants: Approximants ────────────────────────────────────
  'ଯ': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // y /j/
  'ୟ': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // ya (alternate form — conjunct use)
  'ର': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // r (flap /ɾ/)
  'ଲ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // l (dental)
  'ଵ': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' }, // va (alternate — same as ବ in most contexts)
  'ବ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // b/v (labiodental in some positions)

  // ── Consonants: Sibilants ───────────────────────────────────────
  'ଶ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ś (palatal sibilant)
  'ଷ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // ṣ (retroflex sibilant)
  'ସ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // s (dental)

  // ── Consonants: Glottal ─────────────────────────────────────────
  'ହ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // h

  // ── Odia-unique consonants ──────────────────────────────────────
  'ଳ': { v:'viseme_D', w:0.80, dur:0.09, type:'consonant' }, // ḷ — retroflex lateral approximant
                                                               // (shared with Dravidian family;
                                                               //  distinguishes Odia from Hindi/Bengali)

  // ── Nukta consonants (retroflex flaps) ─────────────────────────
  'ଡ଼': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // ṛa — retroflex flap /ɽ/
  'ଢ଼': { v:'viseme_D', w:0.75, dur:0.08, type:'consonant' }, // ṛha — aspirated retroflex flap
};

// Inherent vowel is /a/ in Odia (like Hindi, unlike Bengali /ɔ/)
const INHERENT_SCHWA = { v:'viseme_D', w:0.65, dur:0.07 };

// ─── SCHWA DELETION (hi.js CC-environment rules) ─────────────────
function markSchwaDeletion(tokens) {
  const n = tokens.length;
  for (let i = 0; i < n; i++) {
    const tok = tokens[i];
    if (tok.type !== 'consonant') continue;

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

    if (tok.type === 'consonant') {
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