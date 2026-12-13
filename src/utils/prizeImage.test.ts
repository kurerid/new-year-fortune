import { beforeEach, describe, expect, it } from "vitest";
import { persistPrizeDraft } from "./prizeImage";

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      get length() {
        return store.size;
      },
      key: (index: number) => [...store.keys()][index] ?? null,
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    },
  });
});
describe("persistPrizeDraft", () => {
  it("persists a compact candidate only after storage preflight", () => {
    expect(
      persistPrizeDraft([
        {
          id: "gift",
          name: "Подарок",
          image: "data:image/webp;base64,AA==",
          quantity: 1,
        },
      ]),
    ).toBeUndefined();
    expect(JSON.parse(store.get("nyf-prizes") ?? "[]")[0].name).toBe("Подарок");
  });
  it("rejects an overlarge candidate before replacing saved prizes", () => {
    store.set("nyf-prizes", "old");
    const error = persistPrizeDraft([
      {
        id: "large",
        name: "Большой",
        image: "x".repeat(5 * 1024 * 1024),
        quantity: 1,
      },
    ]);
    expect(error).toContain("Недостаточно места");
    expect(store.get("nyf-prizes")).toBe("old");
  });
});
