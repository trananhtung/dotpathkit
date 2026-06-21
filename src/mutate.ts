import { parsePath, isIndex, isObjectLike, FORBIDDEN, type Path } from "./parse.js";
import { has } from "./access.js";

function shallowCopy(node: unknown, key: string): unknown[] | Record<string, unknown> {
  if (Array.isArray(node)) return node.slice();
  if (isObjectLike(node)) return { ...(node as Record<string, unknown>) };
  // Nothing usable here — create a container based on the key shape.
  return isIndex(key) ? [] : {};
}

function setRec(node: unknown, tokens: string[], index: number, value: unknown): unknown {
  const key = tokens[index]!;
  const clone = shallowCopy(node, key) as Record<string, unknown>;
  if (index === tokens.length - 1) {
    clone[key] = value;
  } else {
    clone[key] = setRec(clone[key], tokens, index + 1, value);
  }
  return clone;
}

/**
 * Return a **new** structure with `value` written at `path`. The input is never
 * mutated; intermediate objects/arrays are created as needed (a numeric segment
 * makes an array). Writes through `__proto__` / `constructor` / `prototype` are
 * refused and return the input unchanged.
 *
 * ```ts
 * set({ a: { b: 1 } }, "a.c", 2);   // { a: { b: 1, c: 2 } }  (original intact)
 * set({}, "list[0].id", 7);         // { list: [{ id: 7 }] }
 * ```
 */
export function set<T>(target: T, path: Path, value: unknown): T {
  const tokens = parsePath(path);
  if (tokens.length === 0) return target;
  if (tokens.some((t) => FORBIDDEN.has(t))) return target;
  return setRec(target, tokens, 0, value) as T;
}

function unsetRec(node: unknown, tokens: string[], index: number): unknown {
  const key = tokens[index]!;
  const isArray = Array.isArray(node);
  const clone = (isArray ? (node as unknown[]).slice() : { ...(node as object) }) as Record<
    string,
    unknown
  >;
  if (index === tokens.length - 1) {
    if (isArray && isIndex(key)) (clone as unknown as unknown[]).splice(Number(key), 1);
    else delete clone[key];
  } else {
    clone[key] = unsetRec(clone[key], tokens, index + 1);
  }
  return clone;
}

/**
 * Return a **new** structure with `path` removed. Array elements are spliced
 * (the array re-indexes); object keys are deleted. If `path` does not exist the
 * original reference is returned unchanged.
 *
 * ```ts
 * unset({ a: { b: 1, c: 2 } }, "a.b"); // { a: { c: 2 } }
 * ```
 */
export function unset<T>(target: T, path: Path): T {
  const tokens = parsePath(path);
  if (tokens.length === 0 || !has(target, tokens)) return target;
  return unsetRec(target, tokens, 0) as T;
}
