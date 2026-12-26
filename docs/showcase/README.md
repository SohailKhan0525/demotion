# Make a launch video

[Download the offline editor](https://github.com/SohailKhan0525/demotion/releases/download/v0.8.0/launch.html) · [Watch the app demo](https://github.com/SohailKhan0525/demotion/releases/download/v0.8.0/demotion-showcase.mp4) · [Inspect the frames](https://github.com/SohailKhan0525/demotion/releases/download/v0.8.0/frame-review.zip) · [Browse the source](https://github.com/SohailKhan0525/demotion/tree/v0.8.0/scripts/reel)

Open the downloaded HTML locally. The editor starts on the product reveal at frame 310. Change the brand, title and accent to see the new design. Switch templates without losing your copy. Tempo, the focus timer, and Forma, the speaker, are fictional examples drawn from code. The templates illustrate a timer and a physical speaker. For a different interface or product, you can [edit the drawing code](#follow-a-frame-back-to-its-source) or [start a React project](../../README.md#build-a-custom-video-with-react).

## Choose your cut

Leave **Use my branding throughout** off to see Demotion turn a few lines of code into a product demo. Turn it on for a product film that opens with your name, cuts to a detail of the timer or speaker, then closes on your headline. Click **Intro** to preview the opening. **Reset** restores the settings saved in the file.

| Control | What happens |
| --- | --- |
| Play or Space outside a text field | Play or pause. After an edit, Play starts at the beginning. |
| Scene buttons | Jump to a representative frame in each of the six scenes. |
| Left or right arrow on the timeline | Step through the film one frame at a time. |
| Sound | Toggle the synthesized score for playback and browser recording. |
| Save project as HTML | Download another offline copy containing your changes. |
| Save AI brief | Download `VIDEO-BRIEF.md` with the five current settings and editable prompts for a [custom film](../../README.md#make-a-video-with-an-ai-agent). |
| Save frame | Save a 1920 × 1080 PNG at the playhead. |
| Export clip | Record the 1280 × 720 preview in real time. Keep the tab visible until recording finishes. |

Your browser determines the clip format, frame rate and audio support. Save the HTML and use the CLI for a consistent frame rate or if recording is unavailable.

## Create a project from the command line

Use Node.js 22.14+ and npm. The first command creates the app demo. The second creates a separate product film.

```sh
npx --yes @demotion/cli@0.8.0 launch
npx --yes @demotion/cli@0.8.0 launch orbit.html --template speaker --brand Orbit --title "Press play." --accent blue --ending brand
```

| Option | Choices | Default |
| --- | --- | --- |
| `--template` | `app` or `speaker` | `app` |
| `--brand` | One line, 1–14 characters | `Tempo` |
| `--title` | One line, 1–32 characters | `Find your focus.` |
| `--accent` | `orange`, `blue` or `lime` | `orange` |
| `--ending` | `brand` for the product film, `demotion` for the code demo | `demotion` |

Use quotes around names containing spaces. If the output file exists, choose a new filename. The same five settings appear at the top of the HTML. If you edit them in code, keep the field order and use double-quoted JSON strings. Escape a literal less-than sign as `\u003c` in HTML script data. The editor and CLI handle escaping automatically.

## Render at 60 fps

Install FFmpeg with libx264 and ffprobe. Check that `ffmpeg -version` and `ffprobe -version` run in the terminal. From the directory containing your saved project, run the following command with your own filenames.

```sh
npx --yes @demotion/cli@0.8.0 render orbit.html orbit.mp4
```

Omit the second path to write `launch.mp4`. The CLI draws 720 frames at 1920 × 1080 and verifies the H.264 picture, 48 kHz stereo AAC sound and fast-start metadata before copying the result. Allow space for a temporary encode and the final file. This render always includes sound, independent of the browser mute button.

The CLI reads saved settings as data. It never runs the project's scripts. Use the same CLI version as the editor for matching results, since it uses its own drawing code. Three-field projects from 0.6 open in the renderer as Speaker with the Demotion ending. For changes to the drawing functions themselves, build from the modified checkout.

## Follow a frame back to its source

| Start | What happens in the app demo | Edit here |
| --- | --- | --- |
| 0 s | Orange folds open around “Start with code.” | [Light, folds and grain](../../scripts/reel/room.mjs) |
| 1.5 s | A code window types the title using the saved settings. | [Project](../../scripts/reel/player.html) and [film](../../scripts/reel/film.mjs) |
| 3.5 s | A phone slides in next to the headline. | [Phone, lighting and layout](../../scripts/reel/app.mjs) |
| 6 s | A tap starts the timer. The display darkens and Start changes to Pause. | [Screen and dial](../../scripts/reel/app.mjs) |
| 8 s | A halftone wave reveals the closing message. | [Paper transition](../../scripts/reel/film.mjs) |
| 10 s | The Demotion mark draws itself above the launch command. | [End card](../../scripts/reel/film.mjs) and [CLI](../../bin/demotion.js) |

The Speaker template uses the same [clock](../../scripts/reel/timeline.mjs) at 120 BPM. The camera travels through [posters](../../scripts/reel/posters.mjs) to the [metal cabinet, grille and volume dial](../../scripts/reel/speaker.mjs). The [score](../../scripts/reel/score.mjs) uses Demotion’s audio engine to synthesize instruments, keystrokes and effects. The build stages licensed fonts from locked Fontsource packages. No photos, recorded screen captures or audio samples are required.

## Reproduce the release from source

Run these commands from the repository root. The frame review needs FFmpeg with the drawtext filter.

```sh
npm ci
npm run qa:showcase
npm run render:showcase
npm run check:showcase
node scripts/reel/preview.mjs
```

The MP4, poster, chapter data and review sheets land in `out/showcase/`. The two-template animation for the README goes to `out/preview.gif`. For a saved project with review sheets, use a separate output directory through these scripts.

```sh
npm run render:showcase -- --project launch.html
npm run check:showcase -- out/custom/demotion-showcase.mp4
```

The check decodes every frame, compares timestamps and chapters, measures loudness and true peak, and writes numbered sheets under `qa/` beside the movie. Open the sheets to review the edit.

## Motion references

- [Heer and Robertson, 2007](https://idl.uw.edu/papers/animated-transitions) studied staged transitions in data graphics. The phone demo applies that idea to an interface. The push toward the screen settles before the tap, then the button and clock change in place.
- [Shneiderman, 1982](https://doi.org/10.1080/01449298208914450) describes incremental, reversible actions. The editor shows a relevant frame as you change settings and lets you return to the saved project.
- [Flash and Hogan, 1985](https://pubmed.ncbi.nlm.nih.gov/4020415/) modeled smooth hand trajectories. The toolkit’s `minimumJerk(t)` applies the same smoothness idea to progress from 0 to 1. Its slope and acceleration reach zero at both ends.
- [Van Wijk and Nuij, 2003](https://vanwijk.win.tue.nl/zoompan.pdf) studied how zoom and pan interact. Here the camera pulls back for travel and settles on the dial. The editor zoom uses exponential scaling.
- [Cook, Porter and Carpenter, 1984](https://www.cs.cmu.edu/~462/www/lectures/cook84.pdf) described sampling motion in time. The quality render averages five or nine Canvas drawings across 0.55 of a frame on fast moves.
- [Newson and colleagues, 2017](https://www.ipol.im/pub/art/2017/192/) describe a physical model for grain. The short uses a lighter approximation with seeded texture and soft-light blending.

## Earlier films

[Watch the original 0.6.0 speaker demo](https://github.com/SohailKhan0525/demotion/releases/download/v0.6.0/demotion-showcase.mp4).

The [0.5.0 source reel](source-reel.md) covers the component library in 104 seconds. Its [inventory](inventory.md) records that revision. In this checkout, use `npm run studio:showcase` for the long Studio composition, then `npm run render:source-reel` and `npm run check:source-reel` for its separate `out/source-reel/` export. Its thumbnails and inserts now render locally.
