import { describe, it, expect } from "vitest";
import { get, has, parsePath } from "../src/index.js";

describe("parsePath", () => {
  it("parses dotted, bracketed, and quoted paths", () => {
    expect(parsePath("a.b.c")).toEqual(["a", "b", "c"]);
    expect(parsePath("a[0].b")).toEqual(["a", "0", "b"]);
    expect(parsePath('a["x.y"].z')).toEqual(["a", "x.y", "z"]);
    expect(parsePath("a['k'].b")).toEqual(["a", "k", "b"]);
    expect(parsePath(["a", 0, "b"])).toEqual(["a", "0", "b"]);
  });
});

describe("get", () => {
  const obj = { a: { b: [{ c: 1 }, { c: 2 }] }, x: null, y: undefined };

  it("reads nested values via string and array paths", () => {
    expect(get(obj, "a.b[0].c")).toBe(1);
    expect(get(obj, "a.b[1].c")).toBe(2);
    expect(get(obj, ["a", "b", 0, "c"])).toBe(1);
  });

  it("returns the default for missing paths", () => {
    expect(get(obj, "a.z.c")).toBeUndefined();
    expect(get(obj, "a.z.c", "fb")).toBe("fb");
    expect(get(obj, "a.b[9].c", "fb")).toBe("fb");
  });

  it("treats undefined values as missing but keeps null", () => {
    expect(get(obj, "y", "fb")).toBe("fb"); // undefined → default
    expect(get(obj, "x", "fb")).toBe(null); // null is a real value
  });

  it("does not traverse into primitives", () => {
    expect(get({ a: 5 }, "a.b.c", "fb")).toBe("fb");
  });
});

describe("has", () => {
  const obj = { a: { b: undefined }, list: [10] };

  it("is true for existing paths even when the value is undefined", () => {
    expect(has(obj, "a.b")).toBe(true);
    expect(has(obj, "list[0]")).toBe(true);
  });

  it("is false for missing paths", () => {
    expect(has(obj, "a.c")).toBe(false);
    expect(has(obj, "list[1]")).toBe(false);
    expect(has(obj, "")).toBe(false);
  });
});
