/**
 * indic-viseme
 * ─────────────────────────────────────────────────────────────────
 * Open-source phoneme → viseme mapper for all 22 scheduled Indian
 * languages. Built for Bhashini / ULCA integration.
 *
 * Usage:
 *   import { getVisemes } from './index.js';
 *   const { kfs, duration } = getVisemes('नमस्ते', 'hi');
 *
 * Output keyframe format:
 *   [{ t: 0.00, v: 'viseme_X', w: 1.0 }, ...]
 *   t = time in seconds
 *   v = viseme name (Preston Blair: viseme_A–H, viseme_X)
 *   w = weight / influence (0.0–1.0)
 *
 * Bhashini language codes → ISO 639-1/3:
 *   hi mr ne sa mai doi kok sd bho ur  (Devanagari family)
 *   ta te kn ml                         (Dravidian family)
 *   bn as or                            (Eastern Indo-Aryan)
 *   gu pa                               (Western Indo-Aryan)
 *   mni sat ks                          (Unique scripts)
 *
 * GitHub: https://github.com/your-org/indic-viseme
 * License: MIT
 */

// ─── LAZY LOADER ─────────────────────────────────────────────────
// Mappers are loaded on first use to keep initial bundle small
const _cache = {};

const MAPPER_PATHS = {
  // Devanagari family
  hi:  './phonemeMappers/hi.js',
  mr:  './phonemeMappers/mr.js',
  ne:  './phonemeMappers/ne.js',
  sa:  './phonemeMappers/sa.js',
  mai: './phonemeMappers/mai.js',
  doi: './phonemeMappers/doi.js',
  kok: './phonemeMappers/kok.js',
  sd:  './phonemeMappers/sd.js',
  bho: './phonemeMappers/bho.js',
  ur:  './phonemeMappers/ur.js',
  // Dravidian family
  ta:  './phonemeMappers/ta.js',
  te:  './phonemeMappers/te.js',
  kn:  './phonemeMappers/kn.js',
  ml:  './phonemeMappers/ml.js',
  // Eastern Indo-Aryan
  bn:  './phonemeMappers/bn.js',
  as:  './phonemeMappers/as.js',
  or:  './phonemeMappers/or.js',
  // Western Indo-Aryan
  gu:  './phonemeMappers/gu.js',
  pa:  './phonemeMappers/pa.js',
  // Unique scripts
  mni: './phonemeMappers/mni.js',
  sat: './phonemeMappers/sat.js',
  ks:  './phonemeMappers/ks.js',
};

// Fallback chain — if a mapper isn't ready, use nearest relative
const FALLBACK = {
  as:  'bn',   // Assamese → Bengali (same script)
  or:  'bn',   // Odia → Bengali (similar script family)
  gu:  'hi',   // Gujarati → Hindi (similar phonology)
  pa:  'hi',   // Punjabi → Hindi (similar phonology)
  kn:  'te',   // Kannada → Telugu (same family)
  ml:  'ta',   // Malayalam → Tamil (Dravidian)
  mni: 'bn',   // Manipuri → Bengali (Bengali script variant)
  sat: 'hi',   // Santali → Hindi (rough fallback)
  ks:  'hi',   // Kashmiri → Hindi (rough fallback)
  doi: 'hi',
  mai: 'hi',
  kok: 'mr',
  sd:  'hi',
  bho: 'hi',
  ne:  'hi',
  sa:  'hi',
  ur:  'hi',
};

/**
 * Load a mapper module dynamically (with caching)
 * @param {string} lang - BCP-47 / Bhashini language code
 * @returns {Promise<Function>} textToKeyframes function
 */
async function loadMapper(lang) {
  if (_cache[lang]) return _cache[lang];

  const path = MAPPER_PATHS[lang];
  if (!path) {
    console.warn(`[indic-viseme] Unknown language "${lang}", falling back to Hindi`);
    return loadMapper('hi');
  }

  try {
    const mod = await import(path);
    _cache[lang] = mod.textToKeyframes;
    return mod.textToKeyframes;
  } catch (e) {
    const fb = FALLBACK[lang];
    if (fb) {
      console.warn(`[indic-viseme] Mapper for "${lang}" not found, falling back to "${fb}"`);
      return loadMapper(fb);
    }
    console.warn(`[indic-viseme] No fallback for "${lang}", using Hindi`);
    return loadMapper('hi');
  }
}

/**
 * Generate viseme keyframes from text
 *
 * @param {string} text          - Input text in native script
 * @param {string} lang          - Language code (hi, ta, te, bn, mr, ...)
 * @param {number} [duration]    - Optional: real audio duration in seconds.
 *                                 If provided, keyframe timings are scaled
 *                                 to match the actual audio length.
 * @returns {Promise<{kfs: Array, duration: number}>}
 *   kfs      — array of { t, v, w } keyframes
 *   duration — total duration in seconds
 */
export async function getVisemes(text, lang, duration = null) {
  const mapper = await loadMapper(lang);
  return mapper(text, duration);
}

/**
 * Synchronous version — requires mapper to be pre-loaded via preload()
 * Useful for real-time applications where async is not viable.
 *
 * @param {string} text
 * @param {string} lang
 * @param {number} [duration]
 * @returns {{ kfs: Array, duration: number }}
 */
export function getVisemesSync(text, lang, duration = null) {
  const mapper = _cache[lang] || _cache[FALLBACK[lang]] || _cache['hi'];
  if (!mapper) throw new Error(`[indic-viseme] Mapper for "${lang}" not loaded. Call preload() first.`);
  return mapper(text, duration);
}

/**
 * Pre-load one or more language mappers into cache.
 * Call this at app startup for languages you'll use frequently.
 *
 * @param {string|string[]} langs - Language code(s)
 * @returns {Promise<void>}
 *
 * @example
 *   await preload(['hi', 'ta', 'te']);
 */
export async function preload(langs) {
  const list = Array.isArray(langs) ? langs : [langs];
  await Promise.all(list.map(loadMapper));
}

/**
 * Pre-load ALL 22 language mappers.
 * Use this if you want zero-latency switching between languages.
 * @returns {Promise<void>}
 */
export async function preloadAll() {
  await preload(Object.keys(MAPPER_PATHS));
}

/**
 * List all supported language codes
 * @returns {string[]}
 */
export function getSupportedLanguages() {
  return Object.keys(MAPPER_PATHS);
}

/**
 * Get metadata about a language
 * @param {string} lang
 * @returns {object}
 */
export function getLanguageInfo(lang) {
  return LANGUAGE_META[lang] || null;
}

// ─── LANGUAGE METADATA ───────────────────────────────────────────
const LANGUAGE_META = {
  hi:  { name:'Hindi',     script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'moderate',    geminates:false, sampleWord:'नमस्ते'     },
  mr:  { name:'Marathi',   script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'aggressive',  geminates:false, sampleWord:'नमस्कार'    },
  ne:  { name:'Nepali',    script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'moderate',    geminates:false, sampleWord:'नमस्कार'    },
  sa:  { name:'Sanskrit',  script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'none',        geminates:false, sampleWord:'नमः'        },
  mai: { name:'Maithili',  script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'moderate',    geminates:false, sampleWord:'प्रणाम'     },
  doi: { name:'Dogri',     script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'moderate',    geminates:false, sampleWord:'नमस्कार'    },
  kok: { name:'Konkani',   script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'aggressive',  geminates:false, sampleWord:'देव बरें करूं' },
  sd:  { name:'Sindhi',    script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'moderate',    geminates:false, sampleWord:'जय जिन्दगी'  },
  bho: { name:'Bhojpuri',  script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'minimal',     geminates:false, sampleWord:'प्रणाम'     },
  ur:  { name:'Urdu',      script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'moderate',    geminates:false, sampleWord:'السلام علیکم' },
  ta:  { name:'Tamil',     script:'Tamil',      family:'Dravidian',   schwaDeletion:'none',        geminates:true,  sampleWord:'வணக்கம்'    },
  te:  { name:'Telugu',    script:'Telugu',     family:'Dravidian',   schwaDeletion:'none',        geminates:true,  sampleWord:'నమస్కారం'   },
  kn:  { name:'Kannada',   script:'Kannada',    family:'Dravidian',   schwaDeletion:'none',        geminates:true,  sampleWord:'ನಮಸ್ಕಾರ'   },
  ml:  { name:'Malayalam', script:'Malayalam',  family:'Dravidian',   schwaDeletion:'none',        geminates:true,  sampleWord:'നമസ്കാരം'   },
  bn:  { name:'Bengali',   script:'Bengali',    family:'Indo-Aryan',  schwaDeletion:'aggressive',  geminates:false, sampleWord:'নমস্কার'    },
  as:  { name:'Assamese',  script:'Bengali',    family:'Indo-Aryan',  schwaDeletion:'aggressive',  geminates:false, sampleWord:'নমস্কাৰ'    },
  or:  { name:'Odia',      script:'Odia',       family:'Indo-Aryan',  schwaDeletion:'moderate',    geminates:false, sampleWord:'ନମସ୍କାର'    },
  gu:  { name:'Gujarati',  script:'Gujarati',   family:'Indo-Aryan',  schwaDeletion:'moderate',    geminates:false, sampleWord:'નમસ્તે'     },
  pa:  { name:'Punjabi',   script:'Gurmukhi',   family:'Indo-Aryan',  schwaDeletion:'moderate',    geminates:false, sampleWord:'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ' },
  mni: { name:'Manipuri',  script:'Meitei',     family:'Sino-Tibetan',schwaDeletion:'none',        geminates:false, sampleWord:'ꯈꯨꯔꯨꯝꯖꯔꯤ'  },
  sat: { name:'Santali',   script:'Ol Chiki',   family:'Austroasiatic',schwaDeletion:'none',       geminates:false, sampleWord:'ᱡᱚᱦᱟᱨ'      },
  ks:  { name:'Kashmiri',  script:'Devanagari', family:'Indo-Aryan',  schwaDeletion:'moderate',    geminates:false, sampleWord:'नमस्कार'    },
};

// ─── VISEME REFERENCE ────────────────────────────────────────────
export const VISEME_SET = {
  viseme_A: { desc:'Open vowel (aa, a)',          example:'आ, ஆ, ఆ'  },
  viseme_B: { desc:'Rounded mid vowel (o, au)',   example:'ओ, ஓ, ఓ'  },
  viseme_C: { desc:'Front vowel (ee, e, i)',       example:'ई, ஈ, ఈ'  },
  viseme_D: { desc:'Mid-open / schwa',             example:'अ, அ, అ'  },
  viseme_E: { desc:'Velar / glottal (k, g, h)',    example:'क, க, క'  },
  viseme_F: { desc:'Rounded vowel (oo, u)',        example:'ऊ, ஊ, ఊ'  },
  viseme_G: { desc:'Labiodental (v, f)',           example:'व, வ, వ'  },
  viseme_H: { desc:'Dental/alveolar/palatal',      example:'त, த, త'  },
  viseme_X: { desc:'Silence / bilabial close',     example:'—, ம், మ్' },
};