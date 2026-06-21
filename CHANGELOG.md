# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-06-22

### Added

- `get(target, path, default?)` — deep read with a default for missing segments.
- `has(target, path)` — existence check that treats present-but-`undefined` as
  present.
- `set(target, path, value)` — immutable deep write; creates intermediate
  objects/arrays, reuses untouched branches, and refuses
  `__proto__`/`constructor`/`prototype` writes.
- `unset(target, path)` — immutable remove (arrays splice and re-index; returns
  the same reference if the path is absent).
- `parsePath(path)` — exposed segment parser supporting `a.b`, `a[0]`,
  `a["x.y"]`, and array paths.
- ESM + CJS builds, types, and CI across Node 18 / 20 / 22.
