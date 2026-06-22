# dotpathkit

[![All Contributors](https://img.shields.io/badge/all_contributors-1-orange.svg?style=flat-square)](#contributors-)

> Tiny, type-safe **deep get / set by dot-path** — **immutable** `set`/`unset`, **prototype-pollution safe**, array-index syntax. **Zero dependencies**.

[![CI](https://github.com/trananhtung/dotpathkit/actions/workflows/ci.yml/badge.svg)](https://github.com/trananhtung/dotpathkit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/dotpathkit.svg)](https://www.npmjs.com/package/dotpathkit)
[![bundle size](https://img.shields.io/bundlephobia/minzip/dotpathkit)](https://bundlephobia.com/package/dotpathkit)
[![types](https://img.shields.io/npm/types/dotpathkit.svg)](https://www.npmjs.com/package/dotpathkit)
[![license](https://img.shields.io/npm/l/dotpathkit.svg)](./LICENSE)

`lodash.get` is great until you reach for `lodash.set` and it mutates your state,
or a user-supplied path writes through `__proto__`. `dotpathkit` keeps the
ergonomic `"a.b[0].c"` access **and** makes writes **immutable** and
**pollution-safe** — perfect for reducers, config patches, and anywhere you read
a path that came from outside. **Zero dependencies**.

```ts
import { get, set } from "dotpathkit";

get({ a: { b: [{ c: 1 }] } }, "a.b[0].c"); // 1

const next = set(state, "user.address.zip", "94107");
// new object; `state` is untouched
```

## Why dotpathkit?

- **Read safely.** `get(obj, path, default?)` returns the default for any missing
  segment; `has(obj, path)` distinguishes "missing" from "present but `undefined`".
- **Write immutably.** `set` and `unset` return a **new** structure and reuse
  untouched branches by reference (structural sharing) — ideal for state updates.
- **Pollution-safe.** Writes through `__proto__` / `constructor` / `prototype` are
  refused, so an attacker-controlled path can't poison `Object.prototype`.
- **Flexible paths.** `"a.b.c"`, `"a[0].b"`, `'a["x.y"].z'`, or an array
  `["a", 0, "b"]`. Numeric segments create arrays.
- **Typed & tiny.** Full types, ESM + CJS, zero dependencies.

## Install

```bash
npm install dotpathkit
# or: pnpm add dotpathkit  /  yarn add dotpathkit  /  bun add dotpathkit
```

## Reading

```ts
import { get, has } from "dotpathkit";

const data = { user: { roles: ["admin"], meta: { age: null } } };

get(data, "user.roles[0]");          // "admin"
get(data, "user.email", "n/a");      // "n/a"
get(data, ["user", "roles", 0]);     // "admin" (array path)

has(data, "user.meta.age");          // true  (value is null, but present)
has(data, "user.meta.name");         // false
```

## Writing (immutable)

```ts
import { set, unset } from "dotpathkit";

const state = { a: { b: 1 }, list: [{ id: 1 }] };

set(state, "a.c", 2);          // { a: { b: 1, c: 2 }, list: [...] }
set(state, "list[0].id", 99);  // copies list & element 0; siblings reused
set({}, "x.y.z", 1);           // { x: { y: { z: 1 } } } — creates the path
set({}, "rows[0].cols[1]", 5); // { rows: [ { cols: [ <empty>, 5 ] } ] }

unset(state, "a.b");           // { a: {}, list: [...] }
unset(state, "list[0]");       // array spliced & re-indexed
```

`state` is never modified — each call returns a fresh structure that shares the
parts you didn't touch. If `unset` targets a path that doesn't exist, the
original reference is returned (no needless copy).

## Notes

- A numeric path segment (`0`, `[0]`) creates an array when building a path;
  otherwise an object is created.
- `set`/`unset` perform structural sharing — only the nodes along the path are
  copied.

## Pairs well with

| Need | Use |
| --- | --- |
| Deep merge whole objects | [`@billdaddy/mergekit`](https://www.npmjs.com/package/@billdaddy/mergekit) |
| Deep equal / clone | [`equalkit`](https://www.npmjs.com/package/equalkit) |
| Rewrite object keys' case | [`casekit`](https://www.npmjs.com/package/casekit) |

## Contributors ✨

This project follows the [all-contributors](https://github.com/all-contributors/all-contributors) specification. Contributions of any kind are welcome — code, docs, bug reports, ideas, reviews! See the [emoji key](https://allcontributors.org/docs/en/emoji-key) for how each contribution is recognized, and open a PR or issue to get involved.

Thanks goes to these wonderful people:

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/trananhtung"><img src="https://avatars.githubusercontent.com/u/30992229?v=4?s=100" width="100px;" alt="Tung Tran"/><br /><sub><b>Tung Tran</b></sub></a><br /><a href="https://github.com/trananhtung/dotpathkit/commits?author=trananhtung" title="Code">💻</a> <a href="#maintenance-trananhtung" title="Maintenance">🚧</a></td>
    </tr>
  </tbody>
</table>

<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

## License

[MIT](./LICENSE) © Tung Tran
