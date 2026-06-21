import { describe, it, expect } from "vitest";
import { set, unset, get } from "../src/index.js";

describe("set — immutability", () => {
  it("returns a new object without mutating the input", () => {
    const input = { a: { b: 1 } };
    const out = set(input, "a.c", 2);
    expect(out).toEqual({ a: { b: 1, c: 2 } });
    expect(input).toEqual({ a: { b: 1 } });
    expect(out).not.toBe(input);
    expect(out.a).not.toBe(input.a);
  });

  it("shares untouched branches by reference (structural sharing)", () => {
    const input = { a: { keep: { deep: 1 } }, b: { x: 1 } };
    const out = set(input, "b.y", 2);
    expect(out.a).toBe(input.a); // untouched branch reused
    expect(out.b).not.toBe(input.b);
  });
});

describe("set — creation", () => {
  it("creates intermediate objects", () => {
    expect(set({}, "a.b.c", 1)).toEqual({ a: { b: { c: 1 } } });
  });

  it("creates arrays for numeric segments", () => {
    const out = set({}, "list[0].id", 7);
    expect(out).toEqual({ list: [{ id: 7 }] });
    expect(Array.isArray((out as { list: unknown[] }).list)).toBe(true);
  });

  it("overwrites an existing value", () => {
    expect(set({ a: 1 }, "a", 2)).toEqual({ a: 2 });
    expect(set({ a: { b: 1 } }, "a.b", 9)).toEqual({ a: { b: 9 } });
  });

  it("updates one array element, copying the array", () => {
    const input = { list: [{ id: 1 }, { id: 2 }] };
    const out = set(input, "list[1].id", 99);
    expect(out.list[1]!.id).toBe(99);
    expect(out.list[0]).toBe(input.list[0]); // sibling reused
    expect(input.list[1]!.id).toBe(2);
  });
});

describe("set — prototype pollution safety", () => {
  it("refuses to write through __proto__ / constructor / prototype", () => {
    const before = ({} as Record<string, unknown>).polluted;
    expect(set({}, "__proto__.polluted", true)).toEqual({});
    expect(set({}, "constructor.prototype.polluted", true)).toEqual({});
    expect(({} as Record<string, unknown>).polluted).toBe(before);
    expect(Object.prototype).not.toHaveProperty("polluted");
  });
});

describe("unset", () => {
  it("removes an object key immutably", () => {
    const input = { a: { b: 1, c: 2 } };
    const out = unset(input, "a.b");
    expect(out).toEqual({ a: { c: 2 } });
    expect(input).toEqual({ a: { b: 1, c: 2 } });
  });

  it("splices an array element and reindexes", () => {
    const out = unset({ list: [1, 2, 3] }, "list[1]");
    expect(out).toEqual({ list: [1, 3] });
  });

  it("returns the same reference when the path is absent", () => {
    const input = { a: 1 };
    expect(unset(input, "a.b.c")).toBe(input);
    expect(unset(input, "")).toBe(input);
  });

  it("round-trips with get", () => {
    const o = set({}, "a.b.c", 5);
    expect(get(o, "a.b.c")).toBe(5);
    expect(get(unset(o, "a.b.c"), "a.b.c", "gone")).toBe("gone");
  });
});
