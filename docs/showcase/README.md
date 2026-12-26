# Start with code

[Watch the film](https://github.com/SohailKhan0525/demotion/releases/download/v0.6.0/demotion-showcase.mp4) · [Download the editable HTML](https://github.com/SohailKhan0525/demotion/releases/download/v0.6.0/launch.html) · [Frame sheets](https://github.com/SohailKhan0525/demotion/releases/download/v0.6.0/frame-review.zip) · [Source at v0.6.0](https://github.com/SohailKhan0525/demotion/tree/v0.6.0/scripts/reel)

The code in the opening shot lives at the top of the standalone HTML. Change the brand to see it printed on the speaker, the poster and the record. The title changes the campaign headline and the number of keystrokes in the score. Forma and its wireless speaker are fictional.

## Make your own cut

With Node.js 22.14 or later and npm, run this in a directory where you want to save the editor.

```sh
npx --yes @demotion/cli@0.6.0 launch
```

Open `launch.html` locally. The preview starts at frame 310 so you can see your edits. Press Play for the complete film, or drag the slider to inspect a frame. **Reset** restores the values saved in that file. To choose another filename, append it to the command. Existing files are protected.

| Control | Output |
| --- | --- |
| Save project as HTML | A new offline copy with your brand, title and accent. Use this to keep changes. |
| Save frame | A 1920 × 1080 PNG of the current frame. |
| Export clip | A real-time recording of the 1280 × 720 preview, with sound when the browser supports it. Keep the tab visible while recording. |
| Sound | Toggle audio for both playback and clip recording. |

The browser chooses a supported recording format. Frame rate depends on your device. On browsers without recording support, save your project and use the Node renderer below. The preview uses a smaller light field and a single sample per frame. The PNG and full MP4 renders use temporal sampling during fast moves.

## Render at 60 fps

From a checkout of this repository with Node.js, npm, FFmpeg and ffprobe installed, run the following commands. The frame review uses the FFmpeg drawtext filter.

```sh
npm ci
npm run qa:showcase
npm run render:showcase
npm run check:showcase
```

The default movie, poster and chapter data land in `out/showcase/`. To render a saved project instead, pass the HTML path. The renderer reads the three project settings without running any JavaScript from the file. It uses the local film source and includes its synthesized score.

```sh
npm run render:showcase -- --project launch.html
npm run check:showcase -- out/custom/demotion-showcase.mp4
```

The renderer draws 720 frames at 1920 × 1080. FFmpeg encodes H.264 with BT.709 color, 48 kHz stereo AAC and six chapters. The check decodes every frame, compares timestamps and chapter times, measures loudness and true peak, and writes numbered sheets under `qa/` next to the movie. Open the sheets to review the edit.

## Follow a frame back to its source

| Start | What happens | Edit here |
| --- | --- | --- |
| 0 s | Orange folds open around “Start with code.” | [Light, folds and grain](../../scripts/reel/room.mjs) |
| 1.5 s | A code window types the project title. | [Project values](../../scripts/reel/player.html) and [window drawing](../../scripts/reel/film.mjs) |
| 3.5 s | The project becomes a series of campaign posters. | [Card layouts and camera](../../scripts/reel/posters.mjs) |
| 6 s | The camera pushes into the speaker as the dial turns. | [Case, grille, dial and reflections](../../scripts/reel/speaker.mjs) |
| 8 s | Halftone dots and fluted light pass behind “Get a launch film.” | [Paper transition](../../scripts/reel/film.mjs) |
| 10 s | The Demotion mark draws itself above the launch command. | [End card](../../scripts/reel/film.mjs) and [CLI](../../bin/demotion.js) |

The [score](../../scripts/reel/score.mjs) uses Demotion’s [audio engine](../../src/audio) to generate the instruments, keystrokes and effects. The [beat clock](../../scripts/reel/timeline.mjs) runs at 120 BPM. The builder stages fonts from the locked Fontsource packages and includes their licenses in the HTML. No photos, screencasts, video inserts or audio samples are needed.

## Motion references

- [Flash and Hogan, 1985](https://pubmed.ncbi.nlm.nih.gov/4020415/) modeled smooth hand trajectories. The toolkit’s `minimumJerk(t)` applies the same smoothness idea to progress from 0 to 1. Its slope and acceleration reach zero at both ends.
- [Van Wijk and Nuij, 2003](https://vanwijk.win.tue.nl/zoompan.pdf) studied how zoom and pan interact. Here the camera pulls back for travel and settles on the dial. The editor zoom uses exponential scaling.
- [Cook, Porter and Carpenter, 1984](https://www.cs.cmu.edu/~462/www/lectures/cook84.pdf) described sampling motion in time. The quality render averages five or nine Canvas drawings across 0.55 of a frame on fast moves.
- [Newson and colleagues, 2017](https://www.ipol.im/pub/art/2017/192/) describe a physical model for grain. The short uses a lighter approximation with seeded texture and soft-light blending.

## Earlier toolkit film

The [0.5.0 source reel](source-reel.md) covers the component library in 104 seconds. Its [inventory](inventory.md) records that revision. In this checkout, use `npm run studio:showcase` for the long Studio composition, then `npm run render:source-reel` and `npm run check:source-reel` for its separate `out/source-reel/` export. Its thumbnails and inserts now render locally.
