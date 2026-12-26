# __NAME__

A video made with [demotion](https://github.com/SohailKhan0525/demotion) — motion graphics, written in code.

```bash
npm install
npm start           # live preview in the browser
npm run render      # out/video.mp4   (1920x1080)
npm run render:4k   # out/video-4k.mp4 (3840x2160)
```

Edit `src/MyVideo.tsx` and update the composition in `src/Root.tsx` if you change the length or format. Everything renders on your own computer.

## Work with an AI coding agent

Fill in [VIDEO-BRIEF.md](VIDEO-BRIEF.md) with the viewer, one real action and its visible result. Include an earlier cut if you want to avoid repeating it. You can also use the brief downloaded from the offline editor. Open this folder in your tool and give it the [creative guide](AGENTS.md) and brief.

> Read AGENTS.md and VIDEO-BRIEF.md. Find the action in my project. Consider two distinct directions, choose one for this audience and build it. Show what makes the product recognizable with the branding hidden. Inspect the export and revise the weakest shot.

This folder includes a `CLAUDE.md` import and `.github/copilot-instructions.md`. Attach both the guide and brief manually if your assistant needs them.

After rendering, make a local review sheet using FFmpeg and ffprobe.

```sh
npx --no-install demotion review out/video.mp4 out/review.jpg
```

Open the sheet, then watch the full MP4 for timing and sound. Choose a new sheet filename for each revision.

## Licenses

The starter code is available under the MIT License. Keep its copyright and
permission notice with copies of the code. The CLI places the full notice in
`DEMOTION-LICENSE.txt` in the generated project.

Check the `LICENSE` in `node_modules/@demotion/cli` for the toolkit version
installed in this project. The previously published npm package through 0.3.0
ships its original license. Bundled font licenses are in `public/fonts/licenses`.
[Remotion has separate terms](https://www.remotion.dev/docs/terms-4-0).
