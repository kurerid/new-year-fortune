import { ref, watch, type Ref } from "vue";
export function useLocalStorage<T>(key: string, fallback: T): Ref<T> {
  let value = fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw) value = JSON.parse(raw) as T;
  } catch {
    /* invalid saved data gets safely replaced */
  }
  const state = ref(value) as Ref<T>;
  watch(
    state,
    (next) => {
      if (next === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(next));
    },
    { deep: true },
  );
  return state;
}
