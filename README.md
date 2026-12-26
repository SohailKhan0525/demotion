# Demotion

Create product videos in code. Customize a 12-second demo offline, or build a film around your own product with React and an [AI coding agent](#make-a-video-with-an-ai-agent). Every shot is drawn in code.

[**Download the editor**](https://github.com/SohailKhan0525/demotion/releases/download/v0.8.0/launch.html) · [Watch the film](https://github.com/SohailKhan0525/demotion/releases/download/v0.8.0/demotion-showcase.mp4) · [npm](https://www.npmjs.com/package/@demotion/cli) · [MIT license](LICENSE) · [Contribute](https://github.com/SohailKhan0525/demotion/blob/main/CONTRIBUTING.md)

[![An orange focus timer starts a session, then blue posters zoom in on a speaker. Watch the full Demotion film.](https://github.com/SohailKhan0525/demotion/releases/download/v0.8.0/preview.gif)](https://github.com/SohailKhan0525/demotion/releases/download/v0.8.0/demotion-showcase.mp4)

## Make your first video

Open the downloaded `launch.html` in your browser. Change the brand, switch between **App** and **Speaker**, and select **Use my branding throughout** to replace the code intro and Demotion credits. Press **Play** to watch from the start. No account, uploads or installation required.

- **Save AI brief** downloads your current settings and a short set of creative questions as `VIDEO-BRIEF.md`. Use it to start a custom film.
- **Save project as HTML** keeps an editable copy with your settings, fonts and sound generator.
- **Export clip** records a 720p preview on supported browsers. Keep the tab visible during recording.
- **Save frame** downloads the current frame as a 1920 × 1080 PNG.

### Render a full-quality MP4

With Node.js 22.14+ and npm, create a branded project in an empty directory. Skip the first command if you already saved your own HTML. Use your file's name in the second command.

```sh
npx --yes @demotion/cli@0.8.0 launch orbit.html --template speaker --brand Orbit --title "Press play." --accent blue --ending brand
npx --yes @demotion/cli@0.8.0 render orbit.html orbit.mp4
```

The second command needs FFmpeg with libx264 and ffprobe on your PATH. It writes a **1080p, 60 fps MP4** with stereo audio and six chapters. Both commands protect existing files. To start from the app demo, run `npx @demotion/cli launch`.

[All options and shortcuts](docs/showcase/README.md) · [How the shots work](docs/showcase/README.md#follow-a-frame-back-to-its-source) · [Report a problem](https://github.com/SohailKhan0525/demotion/issues/new/choose)

## Make a video with an AI agent

Use the [React starter](#build-a-custom-video-with-react) for a custom product, story or art style. Open the new folder in your coding assistant. It includes a [creator guide](template/AGENTS.md), an editable [video brief](template/VIDEO-BRIEF.md), a `CLAUDE.md` import and GitHub Copilot instructions. If your tool needs explicit context, attach the guide and brief.

Give the agent one real interaction, who it helps and what to avoid repeating. For example, two films about the same editing tool could start here.

| Audience | Direction to give the agent |
| --- | --- |
| Podcast editor on a phone | Follow a thumb trimming a long pause. Keep the waveform under the playhead and let the gap close in one vertical shot. Make it legible on mute. |
| Sound engineer at a desk | Open on the splice at sample level. Replay the same edit before and after with an approved recording, then pull back to the full timeline. |

**Try this prompt** after filling in the brief.

> Read AGENTS.md and VIDEO-BRIEF.md. Find the interaction in my source and consider two different ways to film it. Choose the one that makes the result clearest for my audience. Make it recognizable with the logo hidden. Build the video, inspect the rendered frames and refine the weakest moment. Tell me what you checked.

### Add the guide to an existing project

From the project folder, run one of these commands.

```sh
npx --yes @demotion/cli@0.8.0 agents            # print the guide
npx --yes @demotion/cli@0.8.0 agents --brief    # print the blank brief
npx --yes @demotion/cli@0.8.0 agents --install  # add both files here
```

Existing files stay intact. If you already have your own `AGENTS.md`, the installer uses `DEMOTION.md`. Point your agent at that file and `VIDEO-BRIEF.md`. If both guide names are in use, print the guide and merge the parts you want. Installing the npm dependency alone leaves your project instructions untouched.

### Review a render locally

```sh
npx --yes @demotion/cli@0.8.0 review orbit.mp4 orbit-review.jpg
```

Open the JPEG to compare up to 12 labeled frames, including the first and last. Then play the MP4 to judge pace and sound. The command uses local FFmpeg and ffprobe, and preserves existing sheets. The editor and CLI work without an AI account and send no brief or video to a model.

## Build a custom video with React

Use the React toolkit for your own scenes, SVG animation, charts, captions and beat-synced transitions. The starter opens in Remotion Studio.

```sh
npx --yes @demotion/cli@0.8.0 init my-video
cd my-video
npm install
npm start
```

[Component reference](#components-and-timing) · [Illustration examples](docs/illustration.md) · [Longer toolkit tour](docs/showcase/source-reel.md) · [CI results](https://github.com/SohailKhan0525/demotion/actions/workflows/ci.yml)

## Create a video project from this checkout

Build the current source and install its tarball in a fresh starter. The first install needs network access. The build stages the bundled fonts from the locked dependencies.

```bash
git clone https://github.com/SohailKhan0525/demotion.git
cd demotion
npm ci
npm run build
TARBALL=$(npm pack --silent)
node bin/demotion.js init ../my-video
cd ../my-video
npm install "../demotion/$TARBALL"
npm start
```

The commands above use a POSIX shell. In PowerShell use `$TARBALL = npm pack --silent` for the pack step.

With Studio open, edit `src/MyVideo.tsx`. In a second terminal in `my-video`,
render the two-scene starter (150 frames at 30 fps, five seconds):

```bash
npm run render       # out/video.mp4 — 1920×1080
npm run render:4k    # out/video-4k.mp4 — 3840×2160
```

## Edit your video

This is the actual starter source in `src/MyVideo.tsx`:

<!-- starter-example -->
```tsx
import { Series } from "remotion";
import { TitleCard, highlight } from "@demotion/cli";

export const MyVideo = () => (
  <Series>
    <Series.Sequence durationInFrames={60}>
      <TitleCard text={[highlight("Hello, ", "#14121f"),
        highlight("demotion", "#a21caf")]} />
    </Series.Sequence>
    <Series.Sequence durationInFrames={90}>
      <TitleCard text="Every frame is code." />
    </Series.Sequence>
  </Series>
);
```
<!-- /starter-example -->

Change the text and colors here. Change the composition settings in
`src/Root.tsx` for a different duration, frame rate or canvas size. Keep the scene
lengths and composition duration consistent. `ensureFontsLoaded()` is already
called by the starter, using files copied into `public/fonts`.

## Animate an SVG

[Watch the original 0.3 illustration film](https://github.com/SohailKhan0525/demotion/releases/download/update-030/demotion-update-030.mp4).

Reveal SVG strokes with `DrawPath`, move artwork along a curve with `FollowPath`,
or use `usePathMotion` to read its position and rotation. These APIs use the
containing `Shot`'s beat clock, so seeking to any frame gives the same result.
`WorkflowIllustration` combines the path tools into a reusable animated diagram.

For 3D, `Scene3D` provides a lit Three.js scene with camera poses timed in beats.
`ExtrudedSvg` turns filled SVG contours into beveled meshes with depth, materials
and optional staggered entrances. These exports live in `@demotion/cli/three`;
install the [optional 3D dependencies](#optional-3d) before using them.

[Build a complete 2D illustration](docs/illustration.md) ·
[Build a complete 3D illustration](docs/three-illustration.md)

The [starter instructions](#create-a-video-project-from-this-checkout) install these APIs from your checkout.

## Data stories and captions

Available since `@demotion/cli@0.2.0`: `CountUp`, `BarChart`,
`CaptionTrack`, `LowerThird` and `ProgressRing`. They share the scene engine's beat
clock and support deterministic seeking.
[Run the complete example and read the API guide](docs/components.md).

The 0.2.0 release also fixed project creation in directories containing spaces,
punctuation or Unicode, and added safely quoted terminal instructions.

The [second launch film](https://github.com/SohailKhan0525/demotion/releases/tag/launch-v2)
shows these components; “V2” is the film edition, not an npm 2.0 release.
The archived [Ideas deserve motion promo](https://github.com/SohailKhan0525/demotion/blob/main/docs/promo/README.md) gives each
demonstration more time and includes a [complete typography example](examples/promo-scene.tsx)
that works with the published package.

## Components and timing

For an existing Remotion project, install the release with `npm install @demotion/cli@0.8.0`, or install your local tarball to test changes.

Import from `@demotion/cli`:

| Export | Use |
| --- | --- |
| `TitleCard`, `highlight` | Starter titles and highlighted text |
| `createBeatClock`, `spring`, `outExpo`, `minimumJerk` | Beat timing and easing |
| `MotionProject`, `Shot`, `useShot` | Scenes with camera motion, wipes, grain and render-time motion blur |
| `KineticHeadline`, `WideStack` | Animated letters and variable-width type |
| `Terminal`, `CodePanel` | Timed typing and source-code reveals |
| `DrawPath`, `FollowPath`, `usePathMotion` | SVG stroke reveals, path position and rotation |
| `WorkflowIllustration` | Animated source-to-composition diagram |

`Terminal` and `CodePanel` use the clock and theme of their containing `Shot`.
See [their props and examples](docs/ui.md). The toolkit also retains its earlier
UI components; their styling varies. The newer scene engine is the recommended
starting point for beat-driven work.

The starter pins all Remotion packages to `4.0.528`. Keep Remotion and its
`@remotion/*` packages on matching versions when extending the project.

## Generate a soundtrack

From the generated video project, save this as `cues.json`:

```json
{
  "bpm": 120,
  "beats": 8,
  "music": { "kick": [[0, 8]], "arp": [[0, 8]], "bass": [[0, 8]] },
  "cues": [
    { "at": 0, "kind": "hit" },
    { "at": 4, "kind": "whoosh" },
    { "at": 4, "kind": "hit" },
    { "at": 6, "kind": "chime" }
  ]
}
```

```bash
npx --no-install demotion audio cues.json out/soundtrack.wav
```

Times and durations in the cue file are beats. The generated WAV includes a
reverb tail. The engine targets −14 LUFS by default; measure the finished video
for delivery. To use the file, copy it into your project's `public` directory and
add Remotion's `<Audio src={staticFile("soundtrack.wav")} />` to your composition.
The audio API is also available from `@demotion/cli/audio`.

## Optional 3D

`Scene3D`, `ExtrudedSvg`, `Stack3D` and related exports live at
`@demotion/cli/three`. For the **React 18 /
Remotion 4.0.528 starter**, install the tested optional dependencies:

```bash
npm install three@0.160.1 postprocessing@6.36.4 @react-three/fiber@8.17.10 @react-three/postprocessing@2.16.3 @remotion/three@4.0.528
```

```tsx
import { Scene3D, ExtrudedSvg, Stack3D } from "@demotion/cli/three";
```

The [3D illustration guide](docs/three-illustration.md) includes a complete scene
and explains the supported SVG input. Expand strokes and text into filled paths
before extruding them.

The basic starter and 2D illustration APIs do not need these peers. Real depth of
field can be expensive on software graphics, so use a small test render before
rendering a long scene.

## Troubleshooting

- **Browser download unavailable:** install Chromium and pass
  `--browser-executable=/path/to/chromium` to the generated project's Remotion
  command, for example `npm run render -- --browser-executable=/usr/bin/chromium`.
- **Remotion version mismatch:** align `remotion` and all installed `@remotion/*`
  versions. Avoid forcing an incompatible dependency tree.
- **Slow rendering:** reduce Remotion's concurrency on a small machine, for example
  `npm run render -- --concurrency=2`. 4K and 3D need more time and memory.
- **Blank text or missing fonts:** keep `public/fonts` and the starter's font-loading
  call. The CLI copies the font license files with the fonts.

## License and contributions

Demotion-owned code and examples in this checkout use the [MIT License](LICENSE).
You can use them in personal projects, client work, and commercial products.
Include the copyright and license notice when distributing the software.
The bundled fonts use the SIL Open Font License. The React renderer uses
[Remotion 4 under its own terms](https://www.remotion.dev/docs/terms-4-0).
See [third-party notices](THIRD_PARTY_NOTICES.md) for details.

Pull requests, examples, and bug reports are welcome. If a preview differs from
your render, include the composition, frame number, and what you expected to see.
[Contributing guide](https://github.com/SohailKhan0525/demotion/blob/main/CONTRIBUTING.md) · [Report a problem](https://github.com/SohailKhan0525/demotion/issues/new/choose) · [Optional project donations](https://ko-fi.com/qofenoai)

## Development

Run `npm ci` and `npm run dev` in the checkout to open Studio. For the long toolkit film, use `npm run studio:showcase` to prepare the inserts first.
Select **Showcase**, **UpdateFilm**, **PromoLaunch**, **LaunchV2**, **Launch**, **Lab**, or **UI**
in Studio. Generated media stays in ignored `out/`; the source remains available
to regenerate each film.

```bash
npm run lint
npm run build
npm test
```

Render and check the 12-second showcase with FFmpeg and ffprobe installed.

```bash
npm run render:showcase
npm run check:showcase
```

[Launch a project on GitHub](docs/product-launch.md) · [Data film](https://github.com/SohailKhan0525/demotion/blob/main/docs/launch-v2/README.md) · [Ideas deserve motion](https://github.com/SohailKhan0525/demotion/blob/main/docs/promo/README.md) · [Illustration film](https://github.com/SohailKhan0525/demotion/blob/main/docs/update-film/README.md) · [Canvas film](docs/canvas-film/README.md)

See [development notes](https://github.com/SohailKhan0525/demotion/blob/main/docs/DEVELOPMENT.md) for source rendering and verification,
and [release instructions](https://github.com/SohailKhan0525/demotion/blob/main/docs/PUBLISHING.md) for publishing. npm releases are
public, use the organization package `@demotion/cli`, and have provenance disabled.
