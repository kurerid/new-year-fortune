import { ref } from "vue";
import type { Prize } from "../config/prizes";
export function usePrizeWheel() {
  const spinning = ref(false),
    winning = ref<Prize>(),
    offset = ref(0);
  let frameId = 0,
    cancelled = false,
    resolveActive: ((value: boolean) => void) | undefined;
  async function spin(
    prize: Prize,
    items: Prize[],
    onTick: () => void,
    onSlow: () => void,
  ): Promise<boolean> {
    if (spinning.value || !items.length) return false;
    cancelled = false;
    spinning.value = true;
    winning.value = undefined;
    const index = items.findIndex((item) => item.id === prize.id);
    const start = offset.value;
    const target = targetOffset(start, index, items.length);
    const duration = 7200;
    const began = performance.now();
    let previous = Math.floor(start),
      slowed = false;
    const ease = (t: number) =>
      t < 0.2
        ? 3.448276 * t * t
        : t < 0.65
          ? 0.137931 + (t - 0.2) * 1.37931
          : 0.758621 +
            1.37931 * (t - 0.65) -
            1.970443 * (t - 0.65) * (t - 0.65);
    const completed = await new Promise<boolean>((resolve) => {
      resolveActive = resolve;
      const frame = (now: number) => {
        const t = Math.min(1, (now - began) / duration);
        if (cancelled) return resolve(false);
        if (t > 0.65 && !slowed) {
          slowed = true;
          onSlow();
        }
        offset.value = start + (target - start) * ease(t);
        const currentTick = Math.floor(offset.value);
        if (currentTick !== previous) {
          previous = currentTick;
          onTick();
        }
        if (t < 1) frameId = requestAnimationFrame(frame);
        else resolve(true);
      };
      frameId = requestAnimationFrame(frame);
    });
    resolveActive = undefined;
    if (!completed) {
      spinning.value = false;
      return false;
    }
    offset.value = target % items.length;
    winning.value = prize;
    spinning.value = false;
    return true;
  }
  function cancel() {
    cancelled = true;
    cancelAnimationFrame(frameId);
    resolveActive?.(false);
    resolveActive = undefined;
    spinning.value = false;
  }
  return { spinning, winning, offset, spin, cancel };
}
export function targetOffset(
  start: number,
  selectedIndex: number,
  length: number,
) {
  const base = Math.round(start) + 42;
  const current = ((base % length) + length) % length;
  return base + ((selectedIndex - current + length) % length);
}
