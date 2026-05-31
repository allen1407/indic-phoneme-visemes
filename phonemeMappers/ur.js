/**
 * ur.js — Urdu (Devanagari transliteration) phoneme → viseme mapper
 *
 * NOTE: Native Urdu is written in Nastaliq script (Perso-Arabic).
 * This mapper handles Urdu text that has been transliterated to
 * Devanagari — which is how Bhashini typically processes Urdu input.
 *
 * Key differences from Hindi:
 *   - Nukta consonants (क़ ख़ ग़ ज़ फ़) are PRIMARY consonants, not rare
 *   - ق (q) → क़, خ (kh) → ख़, غ (gh) → ग़, ز (z) → ज़, ف (f) → फ़
 *   - Same schwa deletion rules as Hindi
 *   - ع (ain) and ह both map to viseme_E
 */

import { CHAR_MAP as HI_CHAR_MAP } from './hi.js';

export const CHAR_MAP = {
  ...HI_CHAR_MAP,

  // Nukta consonants promoted to primary with slightly higher weights
  // (more frequently used in Urdu than Hindi)
  'क़': { v: 'viseme_E', w: 0.75, dur: 0.09, type: 'consonant' }, // q — uvular
  'ख़': { v: 'viseme_E', w: 0.75, dur: 0.09, type: 'consonant' }, // kh — velar fricative
  'ग़': { v: 'viseme_E', w: 0.72, dur: 0.09, type: 'consonant' }, // gh — voiced velar fricative
  'ज़': { v: 'viseme_H', w: 0.75, dur: 0.08, type: 'consonant' }, // z
  'फ़': { v: 'viseme_G', w: 0.85, dur: 0.09, type: 'consonant' }, // f — labiodental

  // ऐन (ain ع) — pharyngeal, maps to open mouth
  'ॳ': { v: 'viseme_A', w: 0.80, dur: 0.09, type: 'consonant' },
};

// ─── SCHWA DELETION (same as Hindi) ──────────────────────────────
function markSchwaDeletion(tokens) {
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const next = tokens[i + 1];
    if (tok.type !== 'consonant') continue;
    if (!next || next.type === 'space' || next.type === 'punct') { tok.deleteSchwa = true; continue; }
    if (next.type === 'halant' || next.type === 'diacritic' || next.type === 'matra') { tok.deleteSchwa = true; continue; }
    if (next.type === 'consonant') { tok.deleteSchwa = true; continue; }
  }
  return tokens;
}

function tokenise(text) {
  return [...text].flatMap(ch => {
    if (CHAR_MAP[ch]) return [{ char: ch, ...CHAR_MAP[ch], deleteSchwa: false }];
    if (/\s/.test(ch)) return [{ char: ch, type: 'space', v: 'viseme_X', w: 0, dur: 0.06 }];
    if (/[۔،؟!,.!?;:]/.test(ch)) return [{ char: ch, type: 'punct', v: 'viseme_X', w: 0, dur: 0.12 }];
    return [];
  });
}

const INHERENT_SCHWA = { v: 'viseme_D', w: 0.65, dur: 0.07 };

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