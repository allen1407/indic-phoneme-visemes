/**
 * kok.js — Konkani (Devanagari) phoneme → viseme mapper
 * Konkani shares ळ with Marathi and has aggressive schwa deletion.
 * Portuguese loanwords make फ़ (labiodental f) more common.
 * Extends Marathi mapper.
 */

import { CHAR_MAP as MR_CHAR_MAP } from './mr.js';

export const CHAR_MAP = {
  ...MR_CHAR_MAP,

  // फ़ (labiodental f) — more common in Konkani due to Portuguese loans
  // Already in hi.js nukta variants but worth noting higher frequency
  'फ़': { v: 'viseme_G', w: 0.85, dur: 0.09, type: 'consonant' },
};

// ─── SCHWA DELETION (aggressive — same as Marathi) ───────────────
function markSchwaDeletion(tokens) {
  const n = tokens.length;
  for (let i = 0; i < n; i++) {
    const tok = tokens[i];
    const next  = tokens[i + 1];
    const next2 = tokens[i + 2];
    if (tok.type !== 'consonant') continue;
    if (!next || next.type === 'space' || next.type === 'punct') { tok.deleteSchwa = true; continue; }
    if (next.type === 'halant' || next.type === 'diacritic' || next.type === 'matra') { tok.deleteSchwa = true; continue; }
    if (next.type === 'consonant') { tok.deleteSchwa = true; continue; }
    // Penultimate deletion (Marathi rule)
    if (next && next.type === 'consonant' && next2 && (next2.type === 'matra' || next2.type === 'vowel')) {
      tok.deleteSchwa = true; continue;
    }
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

const INHERENT_SCHWA = { v: 'viseme_D', w: 0.60, dur: 0.06 };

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