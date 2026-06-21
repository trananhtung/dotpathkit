/** A path is either a dotted/bracketed string or an array of segments. */
export type Path = string | ReadonlyArray<string | number>;

/** Keys that enable prototype-pollution; writes touching them are refused. */
export const FORBIDDEN = new Set<string>(["__proto__", "constructor", "prototype"]);

// Matches: a plain segment, [0] index, ["key"] or ['key'] bracketed key.
const TOKEN = /[^.[\]"']+|\[(\d+)\]|\["([^"]*)"\]|\['([^']*)'\]/g;

/**
 * Split a path into its segments.
 *
 * ```ts
 * parsePath("a.b.c");        // ["a", "b", "c"]
 * parsePath("a[0].b");       // ["a", "0", "b"]
 * parsePath('a["x.y"].z');   // ["a", "x.y", "z"]
 * parsePath(["a", 0, "b"]);  // ["a", "0", "b"]
 * ```
 */
export function parsePath(path: Path): string[] {
  if (Array.isArray(path)) return path.map(String);
  const tokens: string[] = [];
  let match: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((match = TOKEN.exec(path as string)) !== null) {
    if (match[1] !== undefined) tokens.push(match[1]);
    else if (match[2] !== undefined) tokens.push(match[2]);
    else if (match[3] !== undefined) tokens.push(match[3]);
    else tokens.push(match[0]);
  }
  return tokens;
}

export function isIndex(token: string): boolean {
  return /^\d+$/.test(token);
}

export function isObjectLike(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object";
}
