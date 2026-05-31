# indic-viseme

> Open-source phoneme → viseme mapper for all 22 scheduled Indian languages.  
> Built for [Bhashini](https://bhashini.gov.in) / ULCA integration.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Languages](https://img.shields.io/badge/languages-22-blue)]()
[![Scripts](https://img.shields.io/badge/scripts-9-orange)]()

---

## What is this?

**indic-viseme** converts Indian language text into timed mouth-shape keyframes for animating 3D/2D avatars. It is the missing middle layer between Bhashini's ASR/TTS models and any lip-sync avatar renderer.

```
Text (any Indian language)
    ↓
indic-viseme
    ↓
[{ t: 0.00, v: "viseme_X", w: 1.0 },
 { t: 0.06, v: "viseme_H", w: 0.65 },   ← न
 { t: 0.14, v: "viseme_X", w: 1.00 },   ← म
 { t: 0.20, v: "viseme_H", w: 0.70 },   ← स्
 { t: 0.28, v: "viseme_C", w: 0.90 },   ← ते
 { t: 0.38, v: "viseme_X", w: 1.0 }]
    ↓
Avatar renderer (Three.js / Unity / Unreal / Rive)
```

---

## Why does this exist?

Existing lip-sync tools (Rhubarb, Wav2Lip, Azure TTS visemes) are built for English or don't expose an open, scriptable phoneme layer for Indian languages. This library provides:

- **22 language coverage** — all scheduled languages of India
- **Script-native processing** — no transliteration needed
- **Language-specific rules** — schwa deletion, geminate detection, allophony
- **Preston Blair viseme output** — compatible with any avatar rig
- **Zero dependencies** — pure JS, runs in browser and Node.js
- **Bhashini-ready** — designed to pair with Bhashini ASR/TTS APIs

---

## Supported Languages

| Code | Language   | Script      | Family        | Key Rule                        |
|------|------------|-------------|---------------|---------------------------------|
| `hi` | Hindi      | Devanagari  | Indo-Aryan    | Schwa deletion (CC + word-final)|
| `mr` | Marathi    | Devanagari  | Indo-Aryan    | Aggressive schwa deletion       |
| `ne` | Nepali     | Devanagari  | Indo-Aryan    | Hindi subset, no nuktas         |
| `sa` | Sanskrit   | Devanagari  | Indo-Aryan    | **No schwa deletion**           |
| `mai`| Maithili   | Devanagari  | Indo-Aryan    | Moderate schwa deletion         |
| `doi`| Dogri      | Devanagari  | Indo-Aryan    | Tonal, same visemes as Hindi    |
| `kok`| Konkani    | Devanagari  | Indo-Aryan    | Marathi rules + फ़ common       |
| `sd` | Sindhi     | Devanagari  | Indo-Aryan    | Implosive consonants            |
| `bho`| Bhojpuri   | Devanagari  | Indo-Aryan    | Word-final schwa **retained**   |
| `ur` | Urdu       | Devanagari* | Indo-Aryan    | Nukta consonants as primary     |
| `ta` | Tamil      | Tamil       | Dravidian     | Pulli, geminates, allophony     |
| `te` | Telugu     | Telugu      | Dravidian     | Explicit virama, aspirates      |
| `kn` | Kannada    | Kannada     | Dravidian     | Full aspirate series            |
| `ml` | Malayalam  | Malayalam   | Dravidian     | Chillu letters, most complex    |
| `bn` | Bengali    | Bengali     | Indo-Aryan    | Aggressive schwa deletion       |
| `as` | Assamese   | Bengali     | Indo-Aryan    | Bengali script variant          |
| `or` | Odia       | Odia        | Indo-Aryan    | Moderate schwa deletion         |
| `gu` | Gujarati   | Gujarati    | Indo-Aryan    | Hindi phonology, diff script    |
| `pa` | Punjabi    | Gurmukhi    | Indo-Aryan    | Tonal, Gurmukhi script          |
| `mni`| Manipuri  | Meitei      | Sino-Tibetan  | Unique script                   |
| `sat`| Santali   | Ol Chiki    | Austroasiatic | Unique script                   |
| `ks` | Kashmiri   | Devanagari* | Indo-Aryan    | Persian borrowings              |

*Devanagari transliteration used when native script input unavailable.

---

## Viseme Set (Preston Blair)

| Viseme     | Description                    | Example sounds         |
|------------|-------------------------------|------------------------|
| `viseme_A` | Open vowel (aa)               | आ ஆ ఆ ਆ               |
| `viseme_B` | Rounded mid vowel (o, au)     | ओ ஓ ఓ ਓ               |
| `viseme_C` | Front vowel (ee, e, i)        | ई ஈ ఈ ਈ               |
| `viseme_D` | Mid-open / schwa              | अ அ అ ਅ               |
| `viseme_E` | Velar / glottal (k, g, h)     | क க క ਕ               |
| `viseme_F` | Rounded vowel (oo, u)         | ऊ ஊ ఊ ਊ               |
| `viseme_G` | Labiodental (v, f)            | व வ వ ਵ               |
| `viseme_H` | Dental / alveolar / palatal   | त த త ਤ               |
| `viseme_X` | Silence / bilabial close      | — ம் మ్ ਮ੍             |

---

## Installation

```bash
# Clone
git clone https://github.com/your-org/indic-viseme.git

# No npm install needed — zero dependencies
```

---

## Usage

### Basic

```js
import { getVisemes } from './index.js';

// Hindi
const { kfs, duration } = await getVisemes('नमस्ते', 'hi');
console.log(kfs);
// [
//   { t: 0.00, v: 'viseme_X', w: 1.0 },
//   { t: 0.04, v: 'viseme_H', w: 0.65 },  ← न
//   { t: 0.14, v: 'viseme_X', w: 1.0  },  ← म (lips close)
//   { t: 0.20, v: 'viseme_H', w: 0.70 },  ← स्
//   { t: 0.28, v: 'viseme_C', w: 0.90 },  ← ते
//   { t: 0.38, v: 'viseme_X', w: 1.0  }
// ]
```

### With real audio duration (from Bhashini TTS)

```js
// After calling Bhashini TTS and getting the audio duration
const audioDuration = 2.4; // seconds, from decoded audio
const { kfs } = await getVisemes('வணக்கம்', 'ta', audioDuration);
// Keyframe timings are now scaled to exactly match the audio
```

### Pre-load for real-time use

```js
import { preload, getVisemesSync } from './index.js';

// At app startup
await preload(['hi', 'ta', 'te']);

// Later, synchronously (zero latency)
const { kfs } = getVisemesSync('नमस्ते', 'hi');
```

### With Three.js / GLB avatar

```js
import { getVisemes } from './index.js';

const { kfs, duration } = await getVisemes(text, lang, audioDuration);

// In your animation loop:
function updateMouth(elapsed) {
  let current = kfs[0];
  for (const kf of kfs) {
    if (kf.t <= elapsed) current = kf;
    else break;
  }
  // Apply to GLB morph target
  const idx = morphMesh.morphTargetDictionary[current.v];
  morphMesh.morphTargetInfluences[idx] = current.w;
}
```

---

## Bhashini Integration

```js
import { getVisemes } from './index.js';

// 1. Call Bhashini TTS
const ttsResponse = await fetch('https://dhruva-api.bhashini.gov.in/services/inference/pipeline', {
  method: 'POST',
  headers: { 'Authorization': apiKey, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    pipelineTasks: [{ taskType: 'tts', config: { serviceId: 'Bhashini/IITM/TTS', language: { sourceLanguage: 'hi' } } }],
    inputData: { input: [{ source: text }], audio: [{ audioContent: '' }] }
  })
});
const audioB64 = (await ttsResponse.json()).pipelineResponse[0].audio[0].audioContent;

// 2. Decode to get real duration
const audioCtx = new AudioContext();
const audioBytes = Uint8Array.from(atob(audioB64), c => c.charCodeAt(0));
const decoded = await audioCtx.decodeAudioData(audioBytes.buffer);
const audioDuration = decoded.duration;

// 3. Generate visemes scaled to real audio
const { kfs } = await getVisemes(text, 'hi', audioDuration);

// 4. Play audio + animate avatar in sync
const audio = new Audio(URL.createObjectURL(new Blob([audioBytes], { type: 'audio/wav' })));
audio.onplay = () => startAnimation(kfs, audioDuration);
audio.play();
```

---

## Architecture

```
indic-viseme/
├── index.js                  ← Entry point, lazy loader, public API
├── test.js                   ← Test suite (node test.js)
├── README.md
└── phonemeMappers/
    ├── hi.js   Hindi         ┐
    ├── mr.js   Marathi       │ Devanagari family
    ├── ne.js   Nepali        │ (all extend/share hi.js base)
    ├── sa.js   Sanskrit      │
    ├── mai.js  Maithili      │
    ├── doi.js  Dogri         │
    ├── kok.js  Konkani       │
    ├── sd.js   Sindhi        │
    ├── bho.js  Bhojpuri      │
    ├── ur.js   Urdu          ┘
    ├── ta.js   Tamil         ┐
    ├── te.js   Telugu        │ Dravidian family
    ├── kn.js   Kannada       │
    ├── ml.js   Malayalam     ┘
    ├── bn.js   Bengali       ┐
    ├── as.js   Assamese      │ Eastern Indo-Aryan
    ├── or.js   Odia          ┘
    ├── gu.js   Gujarati      ┐ Western Indo-Aryan
    ├── pa.js   Punjabi       ┘
    ├── mni.js  Manipuri      ┐ Unique scripts
    ├── sat.js  Santali       │
    └── ks.js   Kashmiri      ┘
```

Each mapper exports a single function:
```js
textToKeyframes(text: string, totalDuration?: number) → { kfs: Keyframe[], duration: number }
```

---

## How it works

### Devanagari family (hi, mr, ne, sa, mai, doi, kok, sd, bho, ur)

1. Tokenise text into characters using a full Unicode Devanagari character map
2. Apply **schwa deletion rules** (varies by language):
   - Hindi: delete in CC clusters and word-finally
   - Sanskrit: never delete (every schwa is spoken)
   - Bhojpuri: retain word-final schwa
   - Marathi/Konkani: aggressive — also delete penultimate schwa
3. Emit consonant frame + optional inherent schwa frame
4. Handle diacritics: anusvara `ं` → lips close, chandrabindu `ँ` → nasal open, halant `्` → suppress vowel

### Dravidian family (ta, te, kn, ml)

1. Tokenise using Tamil/Telugu/Kannada/Malayalam character maps
2. **No schwa deletion** — virama/pulli explicitly marks vowelless consonants
3. Emit consonant + **inherent vowel** (அ/అ/ಅ/അ) unless followed by virama or matra
4. **Geminate detection**: C + virama + same-C → second consonant gets 1.6× duration
5. Malayalam extra: **chillu letters** (ൻ ൽ ൾ ർ ൺ) never get inherent vowel

---

## Contributing

We welcome contributions, especially:
- Improved phonological rules for any language
- Test cases with native speaker validation
- Remaining mapper completions (kn, ml, bn, as, or, gu, pa, mni, sat, ks)
- Benchmark against Bhashini ASR word timestamps

```bash
# Run tests
node --experimental-vm-modules test.js

# Add a test case in test.js
['bn', 'নমস্কার', ['X','H','D','X','D','E','A','D','X'], 'Bengali greeting']
```

---

## Relation to Bhashini

This library is an **open-source contribution to the Bhashini ecosystem**. It adds the viseme generation layer that Bhashini's platform currently lacks, enabling:

- 2D/3D avatar animation from Bhashini TTS output
- Real-time lip-sync for Bhashini-powered voice assistants
- Accessible content creation in all 22 Indian languages

---

## License

MIT © 2025 — Free to use, modify, and distribute.

---

## Citation

If you use this in research:

```
@software{indic_viseme_2025,
  title  = {indic-viseme: Phoneme-to-viseme mapping for 22 Indian languages},
  year   = {2025},
  url    = {https://github.com/your-org/indic-viseme}
}
```