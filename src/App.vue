<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from "vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { usePrizes } from "./composables/usePrizes";
import { useDrawHistory } from "./composables/useDrawHistory";
import { usePrizeWheel } from "./composables/usePrizeWheel";
import { useSound } from "./composables/useSound";
import type { Prize } from "./config/prizes";
import ChristmasBackground from "./components/ChristmasBackground.vue";
import Snowfall from "./components/Snowfall.vue";
import ChristmasGarland from "./components/ChristmasGarland.vue";
import PageHeader from "./components/PageHeader.vue";
import WinnerBoard from "./components/WinnerBoard.vue";
import PrizeWheel from "./components/PrizeWheel.vue";
import SpinButton from "./components/SpinButton.vue";
import PrizeResult from "./components/PrizeResult.vue";
import ConfettiEffect from "./components/ConfettiEffect.vue";
import OrganizerPanel from "./components/OrganizerPanel.vue";
const winnerName = useLocalStorage("nyf-winner", "Мария Иванова"),
  organizer = ref(false),
  celebrating = ref(false),
  lastPrize = useLocalStorage<Pick<Prize, "id" | "name"> | undefined>(
    "nyf-last-prize",
    undefined,
  );
const { prizes, total, choose, consume, reset } = usePrizes();
const { history, add, clear } = useDrawHistory();
const sound = useSound();
const soundEnabled = sound.enabled;
const wheel = usePrizeWheel();
const { spinning, winning, offset } = wheel;
const displayedPrize = computed(
  () =>
    winning.value ??
    prizes.value.find((prize) => prize.id === lastPrize.value?.id),
);
let celebrationTimer = 0;
const lastIndex = prizes.value.findIndex(
  (prize) => prize.id === lastPrize.value?.id,
);
if (lastIndex >= 0) offset.value = lastIndex;
async function spin() {
  if (organizer.value || lastPrize.value) return;
  const selected = choose();
  if (!selected || spinning.value) return;
  const completed = await wheel.spin(
    selected,
    prizes.value,
    sound.click,
    sound.slow,
  );
  if (!completed) return;
  consume(selected.id);
  add(winnerName.value, selected.name);
  lastPrize.value = { id: selected.id, name: selected.name };
  sound.fanfare();
  celebrating.value = true;
  celebrationTimer = window.setTimeout(() => (celebrating.value = false), 3000);
}
function next() {
  winnerName.value = "";
  winning.value = undefined;
  lastPrize.value = undefined;
  organizer.value = true;
}
function resetAll() {
  reset();
  clear();
  winning.value = undefined;
  lastPrize.value = undefined;
}
function full() {
  document.documentElement.requestFullscreen?.().catch(() => {});
}
function key(e: KeyboardEvent) {
  if (!spinning.value && e.ctrlKey && e.shiftKey && e.code === "KeyS") {
    e.preventDefault();
    organizer.value = !organizer.value;
  }
}
onMounted(() => window.addEventListener("keydown", key));
onUnmounted(() => {
  window.removeEventListener("keydown", key);
  window.clearTimeout(celebrationTimer);
  wheel.cancel();
  sound.dispose();
});
watch(
  prizes,
  (items) => {
    items.forEach((item) => {
      item.quantity = Math.min(
        0xffffffff,
        Math.max(0, Math.floor(Number(item.quantity) || 0)),
      );
    });
  },
  { deep: true },
);
</script>
<template>
  <ChristmasBackground
    ><Snowfall /><ChristmasGarland /><PageHeader />
    <main class="game-layout">
      <WinnerBoard :name="winnerName" />
      <section class="wheel-column">
        <PrizeWheel
          :prizes="prizes"
          :offset="offset"
          :spinning="spinning"
        /><SpinButton
          :disabled="organizer || !!lastPrize"
          :spinning="spinning"
          :invalid="total > 0xffffffff"
          :empty="total === 0"
          @spin="spin"
        />
      </section>
      <PrizeResult :prize="displayedPrize" @next="next" />
    </main>
    <button
      class="settings"
      :disabled="spinning"
      aria-label="Открыть настройки"
      @click="organizer = !organizer"
    >
      ⚙</button
    ><OrganizerPanel
      v-if="organizer"
      :open="organizer"
      :name="winnerName"
      :prizes="prizes"
      :history="history"
      :sound="soundEnabled"
      @close="organizer = false"
      @update:name="winnerName = $event"
      @update:sound="soundEnabled = $event"
      @reset="resetAll"
      @next="next"
      @fullscreen="full"
      @inventory-change="
        winning = undefined;
        lastPrize = undefined;
      " /><ConfettiEffect :active="celebrating"
  /></ChristmasBackground>
</template>
