# Safari 27 template-cloned MediaStream video reproduction

Minimal reproduction of a Safari/WebKit 27 regression where a MediaStream-backed video cloned from an HTML template
does not paint, even though playback progresses and the same video produces live frames when drawn to a canvas.

## Reproduce

1. Open either the [dependency-free reproduction](https://mariokresic.github.io/safari-27-template-cloned-mediastream-repro/)
   or the [Solid JSX reproduction](https://mariokresic.github.io/safari-27-template-cloned-mediastream-repro/solid/)
   on an iPhone.
2. Press **Start camera** and grant camera permission.
3. Compare the two video elements and the canvas output.

## Results

### iOS 27 public beta

- `document.createElement("video")`: visible
- Video cloned from `template.content`: empty/black
- Canvas copied from the cloned video: visible and updating
- Media state: live track, progressing playback, and valid dimensions

### iOS 26

- Both video creation paths work correctly.

Both pages must be served over HTTPS or localhost for camera access. The root page is a single dependency-free HTML
file. The Solid page is compiled from `solid-source/src/main.jsx` with Solid 1.9.11 and Vite.

## Build the Solid reproduction

```sh
pnpm install
pnpm build:solid
```

The production output is committed under `solid/` so GitHub Pages can serve it directly.
