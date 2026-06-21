import { parsePath, isObjectLike, type Path } from "./parse.js";

/**
 * Read the value at `path`, or `defaultValue` (default `undefined`) if any
 * segment is missing or the resolved value is `undefined`.
 *
 * ```ts
 * get({ a: { b: [{ c: 1 }] } }, "a.b[0].c"); // 1
 * get({ a: 1 }, "a.b.c", "fallback");        // "fallback"
 * ```
 */
export function get<T = unknown>(target: unknown, path: Path, defaultValue?: T): T {
  const tokens = parsePath(path);
  let current: unknown = target;
  for (const token of tokens) {
    if (!isObjectLike(current)) return defaultValue as T;
    current = (current as Record<string, unknown>)[token];
  }
  return (current === undefined ? defaultValue : current) as T;
}

/**
 * Whether `path` exists on `target` (even if the value is `undefined`/`null`).
 *
 * ```ts
 * has({ a: { b: undefined } }, "a.b"); // true
 * has({ a: {} }, "a.b");               // false
 * ```
 */
export function has(target: unknown, path: Path): boolean {
  const tokens = parsePath(path);
  if (tokens.length === 0) return false;
  let current: unknown = target;
  for (const token of tokens) {
    if (!isObjectLike(current)) return false;
    if (!Object.prototype.hasOwnProperty.call(current, token)) return false;
    current = (current as Record<string, unknown>)[token];
  }
  return true;
}
