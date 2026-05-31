/**
 * bho.js — Bhojpuri (Devanagari) phoneme → viseme mapper
 * Key difference from Hindi: LESS aggressive schwa deletion.
 * Bhojpuri retains word-final schwa in many words (unlike Hindi).
 * ह is more breathy — slightly higher weight.
 * Same Devanagari character set as Hindi.
 */

import { CHAR_MAP as HI_CHAR_MAP } from './hi.js';

export const CHAR_MAP = {
  ...HI_CHAR_MAP,
  // ह more breathy in Bhojpuri
  'ह': { v: 'viseme_E', w: 0.75, dur: 0.09, type: 'consonant' },
};

// ─── SCHWA DELETION (less aggressive — word-final schwa retained) ─
function markSchwaDeletion(tokens) {
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const next = tokens[i + 1];
    if (tok.type !== 'consonant') continue;

    // Bhojpuri: do NOT delete word-final schwa (unlike Hindi)
    // Only delete when explicitly suppressed by halant/matra/diacritic
    // or in the middle of a CC cluster
    if (next && (next.type === 'halant' || next.type === 'diacritic' || next.type === 'matra')) {
      tok.deleteSchwa = true; continue;
    }
    // Pre-cluster deletion: C followed by another C (not word-final)
    if (next && next.type === 'consonant') {
      const afterNext = tokens[i + 2];
      // Only delete if the next consonant is not word-final itself
      if (afterNext && afterNext.type !== 'space' && afterNext.type !== 'punct') {
        tok.deleteSchwa = true;
      }
      // If next consonant IS word-final, keep this schwa (Bhojpuri rule)
    }
    // Word-final: Bhojpuri retains the schwa — so no deletion here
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

// Bhojpuri schwa is slightly more open than Hindi (retained more often)
const INHERENT_SCHWA = { v: 'viseme_D', w: 0.70, dur: 0.08 };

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