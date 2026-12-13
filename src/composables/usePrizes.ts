import { computed } from "vue";
import { initialPrizes, type Prize } from "../config/prizes";
import { useLocalStorage } from "./useLocalStorage";
export function selectWeightedPrize(
  prizes: Prize[],
  random: () => number,
): Prize | undefined {
  const total = prizes.reduce((sum, p) => sum + Math.max(0, p.quantity), 0);
  if (!total) return undefined;
  let ticket = random() % total;
  for (const prize of prizes) {
    if (prize.quantity <= 0) continue;
    if (ticket < prize.quantity) return prize;
    ticket -= prize.quantity;
  }
  return undefined;
}
export function usePrizes() {
  const prizes = useLocalStorage<Prize[]>(
    "nyf-prizes",
    structuredClone(initialPrizes),
  );
  const available = computed(() => prizes.value.filter((p) => p.quantity > 0));
  const total = computed(() =>
    prizes.value.reduce(
      (sum, p) =>
        sum +
        Math.min(0xffffffff, Math.max(0, Math.floor(Number(p.quantity) || 0))),
      0,
    ),
  );
  function choose(): Prize | undefined {
    if (!total.value || total.value > 0xffffffff) return undefined;
    const max = 0x1_0000_0000;
    const threshold = max - (max % total.value);
    let random = 0;
    do {
      random = crypto.getRandomValues(new Uint32Array(1))[0];
    } while (random >= threshold);
    return selectWeightedPrize(prizes.value, () => random);
  }
  function consume(id: string) {
    const found = prizes.value.find((p) => p.id === id);
    if (found && found.quantity > 0)
      found.quantity = Math.max(0, Math.floor(found.quantity) - 1);
  }
  function reset() {
    prizes.value = structuredClone(initialPrizes);
  }
  return { prizes, available, total, choose, consume, reset };
}
