# Episode 10 phonics audio

Sentence, phrase and word audio uses the device's English (US preferred) Web
Speech synthesis voice, with replay controls, no microphone and no uploads.
Music stops during phonics playback. Sound-only answer boxes contain no hidden
answer text in their labels. Listen and Choose are separate controls; a box is
selectable only after its recording/utterance finishes. Playback errors do not
count as learning errors. They offer a retry.

The isolated long-o model is spoken "oh"; the rhotic ar model is spoken "are".
The th, sh and ch sound models are Peter Isotalo's phonetic demonstrations with
an /a/ context. They are followed by a separate, explicitly tapped English word
button, so the learner can hear how the sound blends into an English example.
These are consonant demonstrations, not letter-name TTS.

Small MP3 files are streamed from this pinned, public mirror:
https://github.com/Nico-Sanchez/schwa/tree/720907443ddd1811756dc4a73b686c774fc277d7/site/audio

- th.mp3: voiceless dental fricative /θ/
  https://commons.wikimedia.org/wiki/File:Voiceless_dental_fricative.ogg
- dh.mp3: voiced dental fricative /ð/
  https://commons.wikimedia.org/wiki/File:Voiced_dental_fricative.ogg
- sh.mp3: voiceless palato-alveolar sibilant /ʃ/
  https://commons.wikimedia.org/wiki/File:Voiceless_palato-alveolar_sibilant.ogg
- ch.mp3: voiceless palato-alveolar affricate /tʃ/
  https://commons.wikimedia.org/wiki/File:Voiceless_palato-alveolar_affricate.ogg

All four original recordings: Peter Isotalo, CC BY-SA 3.0.
https://creativecommons.org/licenses/by-sa/3.0/
The mirror converts the recordings to mono MP3, trims leading/trailing silence
and normalizes loudness; this application streams those versions without further
changes. Mirror source/conversion details:
https://github.com/Nico-Sanchez/schwa/blob/720907443ddd1811756dc4a73b686c774fc277d7/src/convert.sh

If a model clip fails to load, the interface says so and provides the English
example word button as a fallback. No failed playback is counted as a mistake.
Network/audio behavior still needs an actual iOS/Android tryout. The automated
suite mocks playback completion/failure; it cannot judge a device voice's sound.
