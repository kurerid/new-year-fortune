import { describe, expect, it } from "vitest";
import { selectWeightedPrize } from "./usePrizes";
import { targetOffset } from "./usePrizeWheel";
import type { Prize } from "../config/prizes";
const prizes: Prize[] = [
  { id: "a", name: "A", image: "", quantity: 2 },
  { id: "none", name: "None", image: "", quantity: 0 },
  { id: "b", name: "B", image: "", quantity: 3 },
];
describe("selectWeightedPrize", () => {
  it("maps each physical prize ticket and never selects depleted prizes", () => {
    expect(
      [0, 1].map((random) => selectWeightedPrize(prizes, () => random)?.id),
    ).toEqual(["a", "a"]);
    expect(
      [2, 3, 4].map((random) => selectWeightedPrize(prizes, () => random)?.id),
    ).toEqual(["b", "b", "b"]);
  });
  it("returns no prize for empty stock", () =>
    expect(
      selectWeightedPrize([{ ...prizes[0], quantity: 0 }], () => 0),
    ).toBeUndefined());
});

describe("targetOffset", () => {
  it("centres the selected index after roughly 42 rows from varied offsets", () => {
    for (const length of [2, 7, 9])
      for (const start of [-3.4, 0, 1.8, 18])
        for (let selected = 0; selected < length; selected++) {
          const target = targetOffset(start, selected, length);
          expect(((target % length) + length) % length).toBe(selected);
          expect(target - Math.round(start)).toBeGreaterThanOrEqual(42);
          expect(target - Math.round(start)).toBeLessThan(42 + length);
        }
  });
});
