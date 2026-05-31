/**
 * sa.js — Sanskrit (Devanagari) phoneme → viseme mapper
 * Key difference from Hindi: NO schwa deletion.
 * Every inherent 'a' is fully pronounced in Sanskrit.
 * Extra characters: ऌ ॠ ॐ
 * Visarga ः and anusvara ं are very common and important.
 */

import { CHAR_MAP as HI_CHAR_MAP } from './hi.js';

export const CHAR_MAP = {
  ...HI_CHAR_MAP,

  // Sanskrit-specific vowels
  'ऌ':  { v: 'viseme_H', w: 0.75, dur: 0.09, type: 'vowel' }, // syllabic l
  'ॠ':  { v: 'viseme_D', w: 0.85, dur: 0.12, type: 'vowel' }, // long syllabic r
  'ऎ':  { v: 'viseme_C', w: 0.75, dur: 0.08, type: 'vowel' }, // short e (Vedic)
  'ऒ':  { v: 'viseme_F', w: 0.75, dur: 0.08, type: 'vowel' }, // short o (Vedic)

  // OM symbol — treated as open rounded vowel
  'ॐ':  { v: 'viseme_B', w: 1.00, dur: 0.20, type: 'vowel' },

  // Visarga more prominent in Sanskrit — slightly higher weight
  'ः':  { v: 'viseme_E', w: 0.70, dur: 0.08, type: 'diacritic' },

  // Anusvara in Sanskrit signals full nasal — lips close firmly
  'ं':  { v: 'viseme_X', w: 0.80, dur: 0.08, type: 'diacritic' },

  // Syllabic r matra
  'ृ':  { v: 'viseme_D', w: 0.80, dur: 0.09, type: 'matra' },
  'ॄ':  { v: 'viseme_D', w: 0.85, dur: 0.12, type: 'matra' }, // long syllabic r matra
  'ॢ':  { v: 'viseme_H', w: 0.75, dur: 0.09, type: 'matra' }, // syllabic l matra
};

// ─── NO SCHWA DELETION in Sanskrit ───────────────────────────────
// Every consonant emits its inherent 'a' unless explicitly suppressed
// by halant ् or a matra
function markSchwaDeletion(tokens) {
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const next = tokens[i + 1];
    if (tok.type !== 'consonant') continue;
    // Only suppress if explicit halant or matra follows
    if (next && (next.type === 'halant' || next.type === 'matra')) {
      tok.deleteSchwa = true;
    }
    // Diacritic (anusvara, visarga) comes AFTER the schwa — don't suppress
  }
  return tokens;
}

function tokenise(text) {
  return [...text].flatMap(ch => {
    if (CHAR_MAP[ch]) return [{ char: ch, ...CHAR_MAP[ch], deleteSchwa: false }];
    if (/\s/.test(ch)) return [{ char: ch, type: 'space', v: 'viseme_X', w: 0, dur: 0.06 }];
    if (/[।॥,.!?;:]/.test(ch)) return [{ char: ch, type: 'punct', v: 'viseme_X', w: 0, dur: 0.12 }];
    return [];
  });
}

// Sanskrit inherent schwa is slightly more open and longer than Hindi
const INHERENT_SCHWA = { v: 'viseme_D', w: 0.75, dur: 0.09 };

export function textToKeyframes(text, totalDuration = null) {
  const tokens = markSchwaDeletion(tokenise(text));
  const kfs = [];
  let t = 0.04;
  kfs.push({ t: 0, v: 'viseme_X', w: 1.0 });

  for (const tok of tokens) {
    if (tok.type === 'space') { kfs.push({ t, v: 'viseme_X', w: 0.8 }); t += 0.08; continue; }
    if (tok.type === 'punct') { kfs.push({ t, v: 'viseme_X', w: 1.0 }); t += tok.dur; continue; }
    if (tok.type === 'halant') continue;
    if (tok.type === 'diacritic' || tok.type === 'matra' || tok.type === 'vowel') {
      kfs.push({ t, v: tok.v, w: tok.w }); t += tok.dur; continue;
    }
    if (tok.type === 'consonant') {
      kfs.push({ t, v: tok.v, w: tok.w }); t += tok.dur;
      if (!tok.deleteSchwa) { kfs.push({ t, v: INHERENT_SCHWA.v, w: INHERENT_SCHWA.w }); t += INHERENT_SCHWA.dur; }
    }
  }

  kfs.push({ t, v: 'viseme_X', w: 1.0 });
  const natural = t + 0.1;
  if (totalDuration && totalDuration > 0) {
    const scale = (totalDuration * 0.90) / natural;
    kfs.forEach(kf => { kf.t = +(kf.t * scale).toFixed(4); });
    return { kfs, duration: totalDuration };
  }
  return { kfs, duration: natural };
}