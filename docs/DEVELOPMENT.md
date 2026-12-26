# Development

Run these checks from the repository root with Node.js 22.14 or newer. CI tests
Node 22 and 24. For a first contribution, start with the
[contributor guide](../CONTRIBUTING.md).

```bash
npm ci
npm run lint && npm run build && npm test
```

For the [12-second product demo](showcase/README.md), run `npm run build` and open `dist/launch.html`. Use `npm run render:showcase` and `npm run check:showcase` for the 60 fps MP4.

`npm run dev` builds the toolkit, generates the four film soundtracks and opens
Remotion Studio. Use `npm run studio:showcase` to prepare the older [Showcase](showcase/source-reel.md) inserts. Select `Showcase` for the long tour, `UpdateFilm` for the illustration tools, `PromoLaunch`
for the typography and product demo, or `LaunchV2` for data stories and captions.
`Launch` is the original 52-beat film. `Lab` and `UI` contain shorter studies.

For a container with an installed Chromium browser:

```bash
DEMOTION_BROWSER=/usr/bin/chromium DEMOTION_CONCURRENCY=2 npm run dev
DEMOTION_BROWSER=/usr/bin/chromium DEMOTION_CONCURRENCY=2 npm run render
```

Source rendering and audio finalization require FFmpeg/ffprobe. `npm run render`
builds the package, generates the soundtrack, renders the Launch composition and
remuxes the original WAV with the picture. The remux preserves picture encoding
and avoids the AAC transport offset found during initial QA. `npm run render:4k`
requests twice the source dimensions. For partial renders, invoke Remotion
directly; the audio finalizer requires the full 26-second Launch composition.

```bash
npm run qa:launch
node scripts/check-launch-media.mjs out/demotion-launch.mp4
```

The QA script creates stills and an HTML index under out/launch-qa. Open them and
inspect the whole sequence and transitions; passing numeric checks alone does
not establish visual quality. The media checker verifies the expected full
1080p Launch dimensions/frame count and reports image statistics.

## Layout

- `src/core`, `src/engine`, `src/type` and `src/ui` implement beat timing, scenes, typography and UI panels.
- `src/audio` synthesizes and masters sound. `src/illustration` animates SVG paths, and `src/three` contains the optional 3D exports.
- `src/components`, `src/v2` and `src/transitions` contain additional public components.
- `src/Root.tsx` registers the Studio compositions. Follow its imports to find the source of each film or study.
- `bin/` and `template/` contain the CLI and the starter it generates.
- `test/` contains source, CLI, packaging and content checks.

The old Python soundtrack implementation and its unused timeline files were
removed. The active soundtrack engine is TypeScript. Do not remove exported
legacy components merely because their styles differ; that changes the public API.

## Validate an npm package candidate

```bash
npm run build
mkdir -p out
npm pack --pack-destination out
node bin/demotion.js init /tmp/demotion-candidate
```

In the generated project, install the actual tarball before its registry release:

```bash
npm install /absolute/path/to/demotion/out/demotion-cli-0.3.0.tgz
npm run render -- --browser-executable=/usr/bin/chromium --concurrency=2
```

Tarball names follow the package version. After publishing, verify the documented
npx command and npm install in a fresh directory outside the source checkout.
Check types, a complete starter video, audio output and optional 3D dependency
installation. Never substitute a source-tree import for a registry consumer test.


## Verified 0.3.0 checks — 2026-11-01

Semantic-release published @demotion/cli@0.3.0 with latest=0.3.0, publisher
qofeno-labs and no provenance attestation. npm gitHead and v0.3.0 agree on
`cc1d0d7b0c406541e9204280de037221eeb6a8eb`. The
[Release run](https://github.com/SohailKhan0525/demotion/actions/runs/41327785431)
and [Node 22/24 source CI](https://github.com/SohailKhan0525/demotion/actions/runs/41327785426)
succeeded. Local install, lint, build and all 68 tests passed.

The packed candidate was installed outside the checkout with ordinary npm
resolution. The 2D package imports and renders without Three.js installed. The
complete 2D illustration example rendered 450 frames / 7.5 seconds; after adding
the documented optional peers, the complete 3D example rendered 240 frames /
four seconds. Both are 1920×1080 / 60 fps and their encoded timelines were
visually inspected. The 3D file also passed a full decode.

The public tarball's three runtime bundles and all 74 declaration files match
the tested candidate byte-for-byte. A separate project created by the public
latest CLI depends on ^0.3.0. It installed from the registry, passed TypeScript
for both examples, and rendered inspected 2D and 3D stills. Tests exercise
rounded beat boundaries, reverse seeking, static reduced motion, unique SVG IDs,
SVG extrusion holes and normals, input limits, camera timing, and shared context
across built package entries. Ten real Chromium parser probes additionally
checked hidden layers, nested opacity and namespace errors.

The new film uses `npm run qa:update`, `npm run render:update` and
`npm run check:update`. Its source and reproduction guide are in
[docs/update-film](update-film/README.md); publication is separate from npm.

## Verified 0.2.0 checks — 2026-10-30

At the time of this check, the public npm registry served @demotion/cli@0.2.0 as latest, published by
qofeno-labs with provenance disabled and no attestation. Its gitHead equals the
v0.2.0 tag: 361560ded0cbb9721b2df333d2da317c5beb7cd4. Both the
[Release run](https://github.com/SohailKhan0525/demotion/actions/runs/41098657398)
and [source CI](https://github.com/SohailKhan0525/demotion/actions/runs/41098657273)
passed. Installation, lint, build and all 51 tests also passed locally.

A new project outside the source checkout used `npx --yes @demotion/cli@latest`
and ordinary registry installation. Its folder `Published Story` produced the
valid package name `published-story` and dependency `@demotion/cli: ^0.2.0`.
All five new component exports loaded from the installed package. The exact
packaged DataStory example and Root registration from docs/components.md passed
TypeScript and rendered a complete H.264 video: 450 frames, 1920×1080, 60 fps,
7.5 seconds. A whole-timeline contact sheet and full-resolution data/caption
frames were inspected. The README audio example also ran through the installed
CLI, producing a 5.5-second, 48 kHz, stereo PCM WAV.

This verification used the published registry package, not the local candidate
tarball. The older 4K, Studio and optional 3D checks below describe the initial
release and were not repeated for 0.2.0.

## Verified 0.1.0 checks

At the initial release, the public registry identified @demotion/cli@0.1.0 with
latest=0.1.0, publisher qofeno-labs and no provenance attestation. Its v0.1.0
source tag matches npm's
gitHead. A clean project outside the checkout used the normal npx command,
installed from registry.npmjs.org, passed TypeScript checking and rendered a
1920×1080 video: 150 frames at 30fps, 5 seconds. The same release candidate also
completed the full 3840×2160 starter render and an optional 3D still. The README's
cue example generated a valid 5.5-second WAV. CI checks 30 tests on Node 22/24.


## Second launch film and new components

`LaunchV2` is the second film. `npm run dev` prepares its soundtrack.
The film runs for 64 beats at 128 BPM / 60 fps: 1800 frames,
30 seconds. Its chart uses timeline values and explicitly labeled sample progress.

```bash
npm run qa:v2
npm run render:v2
npm run check:v2
```

Set `DEMOTION_BROWSER=/usr/bin/chromium` and `DEMOTION_CONCURRENCY=2` in containers
with that browser installed. The scripts write `out/launch-v2`; all generated
media remains ignored. The final MP4 uses the original synthesized WAV, encoded
once to AAC with a 1.5-second end fade, and faststart for web playback. QA creates
a whole-timeline contact sheet and a full-resolution opening poster.

[Component documentation](components.md) describes the five components published
in npm 0.2.0 and the complete `examples/data-story.tsx`. The npm Release workflow remains
separate from the Launch video workflow. The latter checks out the immutable
`launch-v2` film tag, renders its source and attaches MP4/poster/checksums to a
GitHub prerelease; it does not publish npm packages. The film and posts distinguish
source-preview APIs from the original published npm 0.1.0 package.

[Launch research and posts](launch-v2/research.md) include the exact research
sources and blocked live-rule checks. No social post is sent automatically.

Verification at the LaunchV2 film release: installation, lint, build and all
40 tests passed.
The packed candidate installs in a clean external starter, passes TypeScript,
and renders the documented 450-frame / 7.5-second DataStory at 1920×1080 / 60 fps.
Its settled data and caption frames were inspected. All X posts are valid under
280 weighted characters; Bluesky drafts are 242 and 214 graphemes, and the
Mastodon draft is 415 characters (instance limits still need checking).

## Reference-directed promo film

`PromoLaunch` is a separate 56-second composition at 120 BPM / 60 fps. The source
is in `src/promo`; npm run dev generates its original score as well as the older
soundtracks. `npm run qa:promo`, `npm run render:promo`, and `npm run check:promo`
produce and validate the film under ignored `out/promo`. See the
[promo guide](promo/README.md) for the storyboard, executable example, delivery
workflow and verification. The uploaded reference is not redistributed.
