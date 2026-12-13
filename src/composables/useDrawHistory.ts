import { useLocalStorage } from "./useLocalStorage";
export interface Draw {
  id: string;
  winner: string;
  prize: string;
  time: string;
}
export function useDrawHistory() {
  const history = useLocalStorage<Draw[]>("nyf-history", []);
  return {
    history,
    add: (winner: string, prize: string) =>
      history.value.unshift({
        id: crypto.randomUUID(),
        winner,
        prize,
        time: new Date().toISOString(),
      }),
    clear: () => {
      history.value = [];
    },
  };
}
