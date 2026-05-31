/**
 * sat.js — Santali (Ol Chiki script) phoneme → viseme mapper
 * Script: Ol Chiki — U+1C50–1C7F
 * 6 vowels + 6 vowel signs + 30 consonants + diacritics
 *
 * Rules — UNIQUE architecture (purpose-built script, 1925, Raghunath Murmu):
 *   - NO inherent vowel — like Meitei, every vowel written explicitly
 *   - NO schwa deletion — n/a
 *   - NO virama/halant — final consonants written directly as lonsum-style
 *   - Ahad (ᱚ): standalone 'a' vowel / neutral carrier
 *   - Ol Chiki has 6 base vowels: a, i, u, e, o, oo (not Sanskrit-derived)
 *   - Unique phonemes not found in Indo-Aryan scripts:
 *       · ᱬ /ɲ/ palatal nasal
 *       · ᱝ /ŋ/ velar nasal (initial position common)
 *       · ᱮ /dˀ/ glottalized d (checked stop)
 *       · ᱰ /ɖ/ retroflex d
 *       · ᱱ /n̪/ dental n
 *       · ᱢ /m/
 *   - Glottal features: Ol (ᱚ) used as glottal onset marker
 *   - Digit ᱐–᱙ (U+1C50–1C59): ignored in phoneme stream
 *   - Punctuation: Ol Chiki has its own marks (᱾ ᱿)
 *   - Script direction: left-to-right
 *   - Mucaad (᱿): full stop — long pause
 *   - Double Mucaad (᱾): section marker
 */

// ─── CHARACTER MAP ────────────────────────────────────────────────
export const CHAR_MAP = {

  // ── Independent vowels ──────────────────────────────────────────
  'ᱚ': { v:'viseme_D', w:0.75, dur:0.08, type:'vowel' },  // AHAD   /a/ (also glottal onset)
  'ᱤ': { v:'viseme_C', w:0.80, dur:0.08, type:'vowel' },  // IDAD   /i/
  'ᱩ': { v:'viseme_F', w:0.80, dur:0.08, type:'vowel' },  // UDAS   /u/
  'ᱮ': { v:'viseme_C', w:0.90, dur:0.10, type:'vowel' },  // EPEL   /e/
  'ᱳ': { v:'viseme_B', w:0.90, dur:0.10, type:'vowel' },  // OPO    /o/
  'ᱶ': { v:'viseme_F', w:1.00, dur:0.12, type:'vowel' },  // AM     /ɔː/ (long open-mid back)

  // ── Vowel signs ──────────────────────────────────────────────────
  // In Ol Chiki vowel signs follow the consonant directly (no matra stacking)
  'ᱟ': { v:'viseme_A', w:1.00, dur:0.12, type:'matra' },  // ALAA   /aː/ (long a sign)
  'ᱤ': { v:'viseme_C', w:0.80, dur:0.08, type:'matra' },  // IDAD sign /i/
  'ᱩ': { v:'viseme_F', w:0.80, dur:0.08, type:'matra' },  // UDAS sign /u/
  'ᱮ': { v:'viseme_C', w:0.90, dur:0.10, type:'matra' },  // EPEL sign /e/
  'ᱳ': { v:'viseme_B', w:0.90, dur:0.10, type:'matra' },  // OPO sign /o/
  'ᱶ': { v:'viseme_F', w:1.00, dur:0.12, type:'matra' },  // AM sign /ɔː/

  // ── Diacritics ───────────────────────────────────────────────────
  'ᱸ': { v:'viseme_X', w:0.70, dur:0.07, type:'diacritic' }, // AHAD + nasalisation (like anusvara)
  'ᱹ': { v:'viseme_X', w:0.60, dur:0.06, type:'diacritic' }, // glottal nasalisation marker
  'ᱺ': { v:'viseme_X', w:0.50, dur:0.05, type:'diacritic' }, // length mark / tone marker
  'ᱻ': { v:'viseme_X', w:0.00, dur:0.00, type:'diacritic' }, // stress mark (no mouth change)

  // ── Ol Chiki punctuation ─────────────────────────────────────────
  '᱾': { v:'viseme_X', w:1.00, dur:0.10, type:'punct' },  // section marker / phrase break
  '᱿': { v:'viseme_X', w:1.00, dur:0.18, type:'punct' },  // mucaad (full stop) — long pause

  // ── Consonants ───────────────────────────────────────────────────
  // Ol Chiki consonant block U+1C60–1C7F
  'ᱛ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // AT     /t̪/ dental t
  'ᱜ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // AG     /ɡ/
  'ᱝ': { v:'viseme_E', w:0.60, dur:0.07, type:'consonant' }, // ANG    /ŋ/ — velar nasal (common word-initial!)
  'ᱞ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // AL     /l/
  'ᱟ': { v:'viseme_A', w:0.75, dur:0.08, type:'consonant' }, // LAA    /laː/ — syllabic (special)
  'ᱠ': { v:'viseme_E', w:0.70, dur:0.08, type:'consonant' }, // AAK    /k/
  'ᱡ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // AAJ    /dʒ/
  'ᱢ': { v:'viseme_X', w:1.00, dur:0.09, type:'consonant' }, // AAM    /m/
  'ᱣ': { v:'viseme_G', w:0.75, dur:0.08, type:'consonant' }, // AAW    /w/
  'ᱤ': { v:'viseme_C', w:0.80, dur:0.08, type:'consonant' }, // LI     (vowel consonant)
  'ᱥ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // IS     /s/
  'ᱦ': { v:'viseme_E', w:0.65, dur:0.08, type:'consonant' }, // IH     /h/
  'ᱧ': { v:'viseme_H', w:0.65, dur:0.08, type:'consonant' }, // INY   /ɲ/ — UNIQUE palatal nasal
  'ᱨ': { v:'viseme_D', w:0.70, dur:0.07, type:'consonant' }, // IR     /r/
  'ᱩ': { v:'viseme_F', w:0.80, dur:0.08, type:'consonant' }, // LU     (vowel consonant)
  'ᱪ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // UCH    /tʃ/
  'ᱫ': { v:'viseme_H', w:0.70, dur:0.08, type:'consonant' }, // UD     /d/
  'ᱬ': { v:'viseme_H', w:0.65, dur:0.08, type:'consonant' }, // UNN    /n̪/ dental n
  'ᱭ': { v:'viseme_C', w:0.70, dur:0.08, type:'consonant' }, // UYUL   /j/
  'ᱮ': { v:'viseme_C', w:0.90, dur:0.10, type:'consonant' }, // EL     (vowel consonant)
  'ᱯ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // EP     /p/
  'ᱰ': { v:'viseme_D', w:0.75, dur:0.08, type:'consonant' }, // EDD    /ɖ/ — retroflex d (UNIQUE)
  'ᱱ': { v:'viseme_H', w:0.65, dur:0.07, type:'consonant' }, // EN     /n/
  'ᱲ': { v:'viseme_D', w:0.80, dur:0.09, type:'consonant' }, // ERR    /r̠/ retroflex r
  'ᱳ': { v:'viseme_B', w:0.90, dur:0.10, type:'consonant' }, // OL     (vowel consonant)
  'ᱴ': { v:'viseme_H', w:0.75, dur:0.08, type:'consonant' }, // OTT    /ʈ/ retroflex t
  'ᱵ': { v:'viseme_X', w:0.90, dur:0.08, type:'consonant' }, // OB     /b/
  'ᱶ': { v:'viseme_F', w:1.00, dur:0.12, type:'consonant' }, // AW     (vowel consonant)
};

// NO inherent vowel in Ol Chiki
const NO_INHERENT_VOWEL = null;

// ─── TOKENISER ────────────────────────────────────────────────────
function tokenise(text) {
  return [...text].flatMap(ch => {
    if (CHAR_MAP[ch]) return [{ char: ch, ...CHAR_MAP[ch] }];
    if (/\s/.test(ch)) return [{ char: ch, type:'space', v:'viseme_X', w:0, dur:0.06 }];
    // Standard ASCII punctuation fallback
    if (/[,.!?;:]/.test(ch)) return [{ char: ch, type:'punct', v:'viseme_X', w:0, dur:0.12 }];
    // Ol Chiki digits U+1C50–1C59 — silently skip
    if (ch >= '\u1C50' && ch <= '\u1C59') return [];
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
    const tok  = tokens[i];
    const next = tokens[i+1];

    if (tok.type === 'space')     { kfs.push({ t, v:'viseme_X', w:0.8 }); t += 0.08; continue; }
    if (tok.type === 'punct')     { kfs.push({ t, v:'viseme_X', w:1.0 }); t += tok.dur; continue; }
    if (tok.type === 'diacritic') { kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue; }

    if (tok.type === 'vowel' || tok.type === 'matra') {
      kfs.push({ t, v:tok.v, w:tok.w }); t += tok.dur; continue;
    }

    // Consonant — NO inherent vowel; emit consonant frame only
    // Add brief neutral close if word-final or before another consonant with no vowel
    if (tok.type === 'consonant') {
      kfs.push({ t, v:tok.v, w:tok.w });
      t += tok.dur;
      const needsNeutral = !next
        || next.type === 'space'
        || next.type === 'punct'
        || next.type === 'consonant'; // no vowel intervening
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