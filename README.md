# addon-load-repro

Shows that stowing a worker for `bare-stow@0.1.1`'s `bare-sidecar` target fails
to resolve an offloaded addon **only** when `require.addon.resolve(".")` sits
inside an object getter (or method shorthand) — not when it sits in a plain
function or at the top level.

```
bun install
bun run build
bun run start
```

(The host must run under Node, not Bun — Bun's `child_process` can't carry
bare-sidecar's fd-3 IPC. If you edit anything under `ggml-addon/`, re-run
`bun install` to re-sync it into `node_modules`.)

## The addon

`ggml-addon` is a minimal native addon modelled on `@qvac/ocr-ggml` — the real
package that hits this bug, via its `get modelFile()` doing a cold
`require.addon.resolve(".")`. Its `binding.js` is exactly the shape of a real
Bare addon (`module.exports = require.addon()`, same as `bare-os/binding.js`),
and `build.mjs` copies a genuine `bare-os` prebuild in as its `.bare` so there
is no synthetic binary — the prebuild is only ever resolved here, never loaded,
so any real addon binary serves.

The bug is in the addon author's source (the resolve-in-a-getter pattern), so it
has to be a local package: no published Bare addon writes it that way, because
it would be broken too.

## Variants

Three copies of the addon, differing only in where the cold resolve sits:

| module | `require.addon.resolve(".")` location | result |
|--------|---------------------------------------|--------|
| `ggml-addon/getter.js` | inside `get modelFile()` | FAILED |
| `ggml-addon/fn.js` | inside `function modelFile()` | OK |
| `ggml-addon/top.js` | at module top level | OK |

Each module also has an identical `function load()` that requires `./binding`
(which does `require.addon()`), so bare-pack detects the addon and offloads its
prebuild in **all three** builds — the prebuild is present on disk for every
variant. The only variable is the position of the resolve call.

## Expected output

```
getter: FAILED: ADDON_NOT_FOUND: Cannot find addon '.' imported from '.../out/getter/harness.bundle/node_modules/ggml-addon/getter.js'
fn: OK
top: OK
```

## Root cause

`bare-module-lexer` does not descend into object method shorthand or
getter/setter bodies, so bare-pack never sees the `require.addon.resolve(".")`
in `getter.js` and never preresolves `.` for that module. At runtime the cold
resolve falls back to a search that only walks in-bundle virtual paths and never
the offloaded prebuild, even though the file is right there. The `fn` and `top`
forms are lexer-visible, get preresolved, and resolve fine.
