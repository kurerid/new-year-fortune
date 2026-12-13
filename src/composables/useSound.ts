import { ref } from "vue";
import { useLocalStorage } from "./useLocalStorage";
export function useSound() {
  const enabled = useLocalStorage("nyf-sound", true);
  const context = ref<AudioContext>();
  const timers = new Set<number>();
  function beep(frequency: number, seconds: number, volume = 0.035) {
    if (!enabled.value) return;
    try {
      const ctx = (context.value ||= new AudioContext());
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + seconds);
    } catch {
      /* browser can reject audio before interaction */
    }
  }
  return {
    enabled,
    click: () => beep(520, 0.045),
    slow: () => beep(250, 0.1),
    fanfare: () =>
      [523, 659, 784, 1046].forEach((f, i) => {
        const timer = window.setTimeout(() => {
          timers.delete(timer);
          beep(f, 0.28, 0.06);
        }, i * 110);
        timers.add(timer);
      }),
    dispose: () => {
      timers.forEach(clearTimeout);
      timers.clear();
      context.value?.close().catch(() => {});
      context.value = undefined;
    },
  };
}
