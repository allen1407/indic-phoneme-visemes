/**
 * sd.js — Sindhi (Devanagari) phoneme → viseme mapper
 * Sindhi has implosive consonants unique among Indian languages.
 * When written in Devanagari, these use special Unicode characters.
 * Implosives use same viseme as their non-implosive counterparts
 * (the implosion is laryngeal — not visible on lips/mouth).
 */

import { CHAR_MAP as HI_CHAR_MAP } from './hi.js';

export const CHAR_MAP = {
  ...HI_CHAR_MAP,

  // ── Sindhi implosive consonants ──────────────────────────────────
  // These are laryngeal modifications — same mouth shape as base consonant
  'ॻ': { v: 'viseme_E', w: 0.70, dur: 0.09, type: 'consonant' }, // voiced velar implosive (like ग)
  'ॼ': { v: 'viseme_H', w: 0.70, dur: 0.09, type: 'consonant' }, // voiced palatal implosive (like ज)
  'ॾ': { v: 'viseme_H', w: 0.75, dur: 0.09, type: 'consonant' }, // voiced retroflex implosive (like ड)
  'ॿ': { v: 'viseme_X', w: 0.90, dur: 0.09, type: 'consonant' }, // voiced bilabial implosive (like ब)

  // Sindhi also uses these combining forms for implosives
  // U+0952 combined with base consonant — treat as base consonant
  // (handled by falling through to base in tokeniser)

  // Sindhi-specific: ñ sound more prominent
  'ञ': { v: 'viseme_H', w: 0.65, dur: 0.08, type: 'consonant' },
};

// ─── SCHWA DELETION (moderate — same as Hindi) ───────────────────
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
    if (/[।॥,.!?;:]/.test(ch)) return [{ char: ch, type: 'punct', v: 'viseme_X', w: 0, dur: 0.12 }];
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