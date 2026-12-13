# ChaThaiMon

[Play ChaThaiMon](https://watsapons.github.io/ChaThaiMon-Play/)

## ChaThaiMon Original Soundtrack

Open ♫ for the mixer, track preview, pause, return to scene and reset. The speaker button toggles effects. The game waits for a gesture. Audio preferences use ctmMix, ctmMusic and ctmMuted separately from chaThaiV1. The vocal control changes the full vocal recording. No isolated voice stem is included.

### Local music delivery

Place only authorized, redistributable recordings under audio/music/ relative to index.html. Set the corresponding entry in the files object at the top of music.js to its relative path, then bump the music.js query version in each entry page. Leave absent entries empty. Never enter a Suno page or signed download URL. Use an MP3 alternative where Ogg decoding is unavailable. Include licensed paths in the runtime build and check that they return audio on Pages.

| Key | Suggested file under audio/music/ | Current playback |
| --- | --- | --- |
| opening | theme-vocal.mp3 | Little Paws, Big Dreams is pending. No vocal playback until supplied |
| home | garden-loop.ogg | music/home.wav |
| interaction | interaction-loop.ogg | Garden continues under purr and bite cues |
| training | training-loop.ogg | Garden at 1.12× |
| battle | battle-loop.ogg | music/battle.wav with a charged variation |
| sleep | sleeping-loop.ogg | music/sleep.wav at reduced gain |
| evolution | evolution.ogg | music/evolution.wav with a separate reveal chime |
| victory | victory.ogg | music/victory.wav for four seconds |

Use trimmed seamless loops without leading silence. The opening is a single full mix, played after a gesture with a skip button. Keep victory around four seconds and time the evolution swell for the 1.3-second transformation. Short hatches trigger the reveal cue earlier. Adjust fades in milliseconds via fades in music.js. Test a cold load, hidden tab, missing source, rapid transitions and mobile playback before release. The local synth in sound.js supplies effects without external files.