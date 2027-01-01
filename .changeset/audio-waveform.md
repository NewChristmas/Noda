---
'noda-ui': minor
---

Audio Player: `waveform` draws the sound in place of the seek bar and fills it as it plays. Press it, drag along it or use the arrow keys to seek. `getWaveform` measures a file in the browser, for example a voice message that was just recorded.

- Seeking is exact to a tenth of a second in Audio Player and Video Player, so a voice message of a few seconds no longer jumps by whole seconds. The arrow keys still move by a second.
- A swipe that starts on the seek bar and goes up or down scrolls the page.
- Screen readers now say the position of both players as “0:42 of 2:15”, not as a bare number of seconds.
- The corners of Audio Player follow the shape mode, like the other attachments in a chat.
