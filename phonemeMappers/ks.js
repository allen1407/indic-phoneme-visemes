/**
 * ks.js — Kashmiri (Devanagari) phoneme → viseme mapper
 * Script: Devanagari (when written in Devanagari — Bhashini standard)
 * Native script: Sharada / Perso-Arabic (not handled here)
 *
 * Kashmiri is a Dardic language (not standard Indo-Aryan).
 * Key differences from Hindi:
 *   - Highly distinctive vowel system: 5 long + 5 short + nasalised pairs
 *   - Retroflex phonemes common (like Hindi)
 *   - Persian/Arabic loanwords: ز ख़ ग़ ق all frequent → nukta consonants
 *   - Word-final schwa almost always deleted (more aggressive than Hindi)
 *   - Unique: /tsʰ/ affricate — written as छ but realised differently
 *   - Tone-like pitch accent on some syllables — not modelled in visemes
 *   - ŋ velar nasal common word-initially (like Manipuri)
 *   - ã nasalised vowels very common — chandrabindu ँ heavily used
 */

import { CHAR_MAP as HI_CHAR_MAP } from './hi.js';

export const CHAR_MAP = {
  ...HI_CHAR_MAP,

  // ── Kashmiri-specific vowel extensions ──────────────────────────
  // Kashmiri has a richer vowel inventory than Hindi
  // Extra vowels written with Devanagari extensions
  'ॳ': { v:'viseme_C', w:0.85, dur:0.10, type:'vowel' },  // /e/ front mid (distinct from ए)
  'ॴ': { v:'viseme_F', w:0.85, dur:0.10, type:'vowel' },  // /o/ back mid (distinct from ओ)
  'ॵ': { v:'viseme_A', w:0.90, dur:0.10, type:'vowel' },  // /ɔ/ open-mid back
  'ॶ': { v:'viseme_C', w:0.80, dur:0.09, type:'vowel' },  // /ɨ/ close central (unique)
  'ॷ': { v:'viseme_F', w:0.85, dur:0.10, type:'vowel' },  // /ʏ/ near-close front rounded (rare)

  // Nasalised vowels very common in Kashmiri
  // chandrabindu ँ already in hi.js at viseme_D — weight increased for Kashmiri
  'ँ': { v:'viseme_D', w:0.65, dur:0.08, type:'diacritic' }, // chandrabindu — more prominent than Hindi

  // ── Nukta consonants (Persian/Arabic — more common than Hindi) ──
  'क़': { v:'viseme_E', w:0.75, dur:0.09, type:'consonant' }, // /q/ uvular — very common in Kashmiri
  'ख़': { v:'viseme_E', w:0.75, dur:0.09, type:'consonant' }, // /x/ velar fricative
  'ग़': { v:'viseme_E', w:0.72, dur:0.09, type:'consonant' }, // /ɣ/ voiced velar fricative
  'ज़': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // /z/ — common
  'फ़': { v:'viseme_G', w:0.85, dur:0.09, type:'consonant' }, // /f/ labiodental

  // ── Kashmiri-specific consonant notes ───────────────────────────
  // ट ड (retroflex) — more common than Hindi
  // च → /tʃʰ/ in Kashmiri (slightly more aspirated) — same viseme_H
  // ञ → common in Kashmiri, rare in Hindi
  // ण → frequent intervocalically
};

// ─── SCHWA DELETION (more aggressive than Hindi) ─────────────────
// Kashmiri deletes word-final schwa AND many medial schwas
function markSchwaDeletion(tokens) {
  const n = tokens.length;
  for (let i = 0; i < n; i++) {
    const tok  = tokens[i];
    const next = tokens[i + 1];
    const next2 = tokens[i + 2];
    if (tok.type !== 'consonant') continue;

    // Explicit halant
    if (next && next.type === 'halant')    { tok.deleteSchwa = true; continue; }
    // Diacritic after
    if (next && next.type === 'diacritic') { tok.deleteSchwa = true; continue; }
    // Matra follows
    if (next && next.type === 'matra')     { tok.deleteSchwa = true; continue; }
    // Word-final
    if (!next || next.type === 'space' || next.type === 'punct') {
      tok.deleteSchwa = true; continue;
    }
    // Pre-cluster
    if (next && next.type === 'consonant') { tok.deleteSchwa = true; continue; }
    // Kashmiri extra: penultimate deletion (like Marathi)
    if (next && next.type === 'consonant' &&
        next2 && (next2.type === 'matra' || next2.type === 'vowel')) {
      tok.deleteSchwa = true; continue;
    }
  }
  return tokens;
}

function tokenise(text) {
  return [...text].flatMap(ch => {
    if (CHAR_MAP[ch]) return [{ char: ch, ...CHAR_MAP[ch], deleteSchwa: false }];
    if (/\s/.test(ch)) return [{ char: ch, type:'space', v:'viseme_X', w:0, dur:0.06 }];
    if (/[।॥,.!?;:]/.test(ch)) return [{ char: ch, type:'punct', v:'viseme_X', w:0, dur:0.12 }];
    return [];
  });
}

const INHERENT_SCHWA = { v:'viseme_D', w:0.65, dur:0.07 };

export function textToKeyframes(text, totalDuration = null) {
  const tokens = markSchwaDeletion(tokenise(text));
  const kfs = [];
  let t = 0.04;
  kfs.push({ t:0, v:'viseme_X', w:1.0 });

  for (const tok of tokens) {
    if (tok.type === 'space')     { kfs.push({ t, v:'viseme_X', w:0.8 }); t += 0.08; continue; }
    if (tok.type === 'punct')     { kfs.push({ t, v:'viseme_X', w:1.0 }); t += tok.dur; continue; }
    if (tok.type === 'halant')    continue;
    if (tok.type === 'diacritic' || tok.type === 'matra' || tok.type === 'vowel') {
      kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue;
    }
    if (tok.type === 'consonant') {
      kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur;
      if (!tok.deleteSchwa) { kfs.push({ t, v:INHERENT_SCHWA.v, w:INHERENT_SCHWA.w }); t += INHERENT_SCHWA.dur; }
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