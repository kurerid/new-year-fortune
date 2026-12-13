<script setup lang="ts">
import { computed } from "vue";
import type { Prize } from "../config/prizes";
import PrizeWheelItem from "./PrizeWheelItem.vue";
const props = defineProps<{
  prizes: Prize[];
  offset: number;
  spinning: boolean;
}>();
const strip = computed(() =>
  props.prizes.length
    ? Array.from({ length: 9 }, (_, i) => {
        const n = Math.floor(props.offset) - 4 + i;
        const index =
          ((n % props.prizes.length) + props.prizes.length) %
          props.prizes.length;
        return { prize: props.prizes[index], n };
      })
    : [],
);
function distance(n: number) {
  return n - props.offset;
}
</script>
<template>
  <div class="wheel-shell" :class="{ spinning }">
    <div class="pointer left">▶</div>
    <div class="wheel-window">
      <div class="wheel-strip">
        <PrizeWheelItem
          v-for="item in strip"
          :key="item.n"
          :prize="item.prize"
          :distance="distance(item.n)"
        />
      </div>
    </div>
    <div class="focus-frame"></div>
    <div class="pointer right">◀</div>
  </div>
</template>
