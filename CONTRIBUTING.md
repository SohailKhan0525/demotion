# Contributing to Demotion

You can report a bug or an unclear example without cloning the repository.
[Search existing issues](https://github.com/SohailKhan0525/demotion/issues)
and share any new evidence on the matching thread. Otherwise,
[open a report](https://github.com/SohailKhan0525/demotion/issues/new/choose)
with the first step that failed.

## Check the starter project name as a first contribution

Fork the repository and clone your fork. From the repository root, use Node.js
22.14 or newer and npm. The CLI tests need Bash. On Windows, use WSL.

```sh
npm ci
npm run build
node bin/demotion.js init "out/My Video"
```

The build prepares the package and fonts. You can check the generated files
without rendering a video. Use a fresh folder if `out/My Video` already exists.

1. Check that the folder keeps the space in `My Video`. Inside it,
   `package.json` should have `"name": "my-video"` and `README.md` should start
   with `# my-video`.
2. Trace the name from [the CLI](bin/demotion.js) to the `__NAME__` placeholder
   in [the starter README](template/README.md) and [manifest](template/package.json).
   Make any fix in the source and generate a fresh project to verify it.
3. Look for the human-readable paths test in [test/cli.test.mjs](test/cli.test.mjs).
   If the heading is untested, add an assertion that the first line of the
   generated README matches `# ` followed by `expectedName` for every folder.
   This also checks the `my-video` fallback for a folder named `🎬`.

```sh
node --test test/cli.test.mjs test/readme.test.mjs
```

The README test also checks that the [starter scene](template/src/MyVideo.tsx)
matches the example in the root [README](README.md). Update both if you change the scene.
If the behavior is already covered, pick another issue that interests you.

## Check and submit your change

Run the [CI checks](.github/workflows/ci.yml) from the root after making changes.

```sh
npm run lint
npm run build
npm test
npm pack --dry-run
```

For a visual change, run `npm run dev` and select the composition in Remotion
Studio. For the offline launch editor, open `dist/launch.html` after the build.
See the [development guide](docs/DEVELOPMENT.md) for browser setup and rendering.

Open a pull request from a branch in your fork to `main`. Use a Conventional
Commit title such as `test: check starter README names`. Describe the user impact,
how to reproduce it and which checks passed. For visual changes, attach a still or
contact sheet with the composition and frame number. Keep generated projects and
videos in the ignored `out/` directory. Maintainers handle versioning and releases.

Submit work you can contribute under the [MIT License](LICENSE). This grant
covers Demotion-owned work in this revision. Earlier releases retain their
original terms. [Remotion has separate terms](https://www.remotion.dev/docs/terms-4-0).
Identify third-party sources and licenses and preserve [their notices](THIRD_PARTY_NOTICES.md).

[Research behind this guide](docs/contributor-research.md)
