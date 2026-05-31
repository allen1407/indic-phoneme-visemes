/**
 * mni.js — Meitei (Manipuri) phoneme → viseme mapper
 * Script: Meitei Mayek — U+ABC0–ABFF + U+AAE0–AAFF (extended)
 * 8 vowels + 8 vowel signs + 27 consonants + lonsum (final) letters + diacritics
 *
 * Rules — FUNDAMENTALLY DIFFERENT from Indic scripts:
 *   - NO inherent vowel — every vowel must be written explicitly
 *     (unlike all other scripts in this project)
 *   - NO schwa deletion — n/a (no schwa exists)
 *   - LONSUM letters (ꯟ ꯤ ꯧ ꯩ ꯪ etc.): word-final pure consonant forms —
 *     never followed by any vowel; treated like Malayalam chillus
 *   - Apun Iyek ꯭: consonant stacker (like virama) — suppresses inherent
 *     vowel (though there is none) and creates conjunct; emits no frame
 *   - Cheitap Iyek ꯬: word-final marker — emits closing silence
 *   - Cheikhei ꯫: sentence-final punctuation
 *   - Tone is NOT phonemic in Meitei (unlike Punjabi) — no tone metadata needed
 *   - Gemination exists but is not marked orthographically — not modelled
 *   - Unique phonemes: /ts/ (ꯆ), glottal stop (not written directly),
 *     /ng/ initial position (ꯉ), /ny/ (ꯇ tham is actually /t/ not /ny/)
 *   - Script direction: left-to-right
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  'ꯑ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // a /a/  — ATIYA
  'ꯤ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // i /i/  — (also lonsum i)
  'ꯨ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // u /u/
  'ꯦ': { v:'viseme_C', w:0.90, dur:0.10, type:'vowel' },  // e /e/
  'ꯣ': { v:'viseme_B', w:0.90, dur:0.10, type:'vowel' },  // o /o/
  'ꯩ': { v:'viseme_C', w:0.95, dur:0.11, type:'vowel' },  // ei /əi/ — (also lonsum ei)
  'ꯧ': { v:'viseme_B', w:0.95, dur:0.11, type:'vowel' },  // ou /ou/ — (also lonsum ou)
  'ꯥ': { v:'viseme_A', w:1.00, dur:0.12, type:'vowel' },  // aa /aː/

  // ── Vowel signs (matras) ─────────────────────────────────────────
  'ꯥ': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },  // aa sign
  'ꯤ': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // i sign
  'ꯨ': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // u sign
  'ꯦ': { v:'viseme_C', w:0.90, dur:0.10, type:'matra' },  // e sign
  'ꯣ': { v:'viseme_B', w:0.90, dur:0.10, type:'matra' },  // o sign
  'ꯩ': { v:'viseme_C', w:0.95, dur:0.11, type:'matra' },  // ei sign
  'ꯧ': { v:'viseme_B', w:0.95, dur:0.11, type:'matra' },  // ou sign

  // ── Diacritics / modifiers ───────────────────────────────────────
  '꯭': { v:'viseme_X', w:0.00, dur:0.00, type:'apun'      }, // Apun Iyek — consonant stacker (like virama)
  '꯬': { v:'viseme_X', w:0.00, dur:0.03, type:'cheitap'   }, // Cheitap Iyek — word-final marker (brief pause)
  '꯫': { v:'viseme_X', w:1.00, dur:0.15, type:'punct'     }, // Cheikhei — sentence terminator

  // ── Consonants ──────────────────────────────────────────────────
  // Meitei Mayek consonant block U+ABC0–ABC8 etc.
  'ꯀ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // KOK    /k/
  'ꯁ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // SAM    /s/
  'ꯂ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // LAI    /l/
  'ꯃ': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // MIT    /m/
  'ꯄ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // PA     /p/
  'ꯅ': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // NA     /n/
  'ꯆ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // CHIL   /tʃ/
  'ꯇ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // TIL    /t/
  'ꯈ': { v:'viseme_E', w:0.75, dur:0.08, type:'consonant' }, // KHOU   /kʰ/ (aspirated k)
  'ꯉ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // NGOU   /ŋ/ (velar nasal — can be initial!)
  'ꯊ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // THOU   /tʰ/ (aspirated t)
  'ꯋ': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' }, // WAI    /w/
  'ꯌ': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // YANG   /j/
  'ꯍ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // HUK    /h/
  'ꯎ': { v:'viseme_F', w:0.80, dur:0.08, type:'consonant' }, // UN     /un/ — vocalic (also used as vowel carrier)
  'ꯏ': { v:'viseme_C', w:0.80, dur:0.08, type:'consonant' }, // I      /i/ — vocalic carrier
  'ꯐ': { v:'viseme_G', w:0.80, dur:0.09, type:'consonant' }, // PHAM   /pʰ/ or /f/ (aspirated p / f)
  'ꯑ': { v:'viseme_D', w:0.75, dur:0.08, type:'consonant' }, // ATIYA  /ʔ/ — glottal (also vowel carrier)
  'ꯒ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // GOK    /g/
  'ꯓ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // JHAM   /dʒ/ or /z/
  'ꯔ': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // RAI    /r/
  'ꯕ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // BA     /b/
  'ꯖ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // JIL    /dʒ/
  'ꯗ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // DIL    /d/
  'ꯘ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // GHOU   /gʰ/
  'ꯙ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // DHOU   /dʰ/
  'ꯚ': { v:'viseme_X', w:0.90, dur:0.09, type:'consonant' }, // BHAM   /bʰ/

  // ── Lonsum letters (word-final pure consonants — NO vowel ever) ──
  // These are distinct characters, not composites; behave like Malayalam chillus
  'ꯟ': { v:'viseme_H', w:0.65, dur:0.07, type:'lonsum' }, // lonsum NA  /n/ final
  'ꯪ': { v:'viseme_E', w:0.60, dur:0.07, type:'lonsum' }, // lonsum NGO /ŋ/ final
  'ꯜ': { v:'viseme_H', w:0.70, dur:0.07, type:'lonsum' }, // lonsum LAI /l/ final
  'ꯝ': { v:'viseme_X', w:0.90, dur:0.07, type:'lonsum' }, // lonsum MIT /m/ final
  'ꯞ': { v:'viseme_X', w:0.90, dur:0.07, type:'lonsum' }, // lonsum PA  /p/ final
  'ꯠ': { v:'viseme_H', w:0.70, dur:0.07, type:'lonsum' }, // lonsum TIL /t/ final
  'ꯛ': { v:'viseme_E', w:0.65, dur:0.07, type:'lonsum' }, // lonsum KOK /k/ final
};

// No inherent schwa in Meitei — this object only used as a safety fallback
const NO_INHERENT_VOWEL = null;

// ─── TOKENISER ────────────────────────────────────────────────────
function tokenise(text) {
  return [...text].flatMap(ch => {
    if (CHAR_MAP[ch]) return [{ char: ch, ...CHAR_MAP[ch] }];
    if (/\s/.test(ch)) return [{ char: ch, type:'space', v:'viseme_X', w:0, dur:0.06 }];
    if (/[,.!?;:]/.test(ch)) return [{ char: ch, type:'punct', v:'viseme_X', w:0, dur:0.12 }];
    return [];
  });
}

// ─── KEYFRAME GENERATOR ───────────────────────────────────────────
export function textToKeyframes(text, totalDuration = null) {
  const tokens = tokenise(text);
  const kfs = [];
  let t = 0.04;
  kfs.push({ t:0, v:'viseme_X', w:1.0 });

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];

    if (tok.type === 'space')   { kfs.push({ t, v:'viseme_X', w:0.8 }); t += 0.08; continue; }
    if (tok.type === 'punct')   { kfs.push({ t, v:'viseme_X', w:1.0 }); t += tok.dur; continue; }
    if (tok.type === 'apun')    continue; // stacker — no frame
    if (tok.type === 'cheitap') { t += tok.dur; continue; } // brief pause, no mouth shape

    if (tok.type === 'vowel' || tok.type === 'matra') {
      kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue;
    }

    // Lonsum: pure final consonant — emit frame, then brief closure, NO vowel
    if (tok.type === 'lonsum') {
      kfs.push({ t, v:tok.v, w:tok.w });
      t += tok.dur;
      kfs.push({ t, v:'viseme_X', w:0.5 });
      t += 0.03;
      continue;
    }

    // Regular consonant — NO inherent vowel emitted (Meitei has none)
    // Vowel must follow explicitly as a separate matra/vowel token
    if (tok.type === 'consonant') {
      kfs.push({ t, v:tok.v, w:tok.w });
      t += tok.dur;
      // Brief inter-consonant neutral if next token is also consonant or end
      const next = tokens[i+1];
      const needsNeutral = !next || next.type === 'space' || next.type === 'punct' || next.type === 'lonsum';
      if (needsNeutral) { kfs.push({ t, v:'viseme_X', w:0.4 }); t += 0.03; }
      continue;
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