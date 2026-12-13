<script setup lang="ts">
import type { Prize } from "../config/prizes";
const props = defineProps<{ prize: Prize; distance: number }>();
const itemStyle = () => ({
  transform: `translateY(${(props.distance - 0.5) * 100}%) scale(${1 - Math.min(3, Math.abs(props.distance)) * 0.06})`,
  opacity: String(1 - Math.min(3, Math.abs(props.distance)) * 0.22),
});
</script>
<template>
  <div
    class="wheel-item"
    :class="{ focus: distance === 0 }"
    :style="itemStyle()"
  >
    <img :src="prize.image" alt="" /><span>{{ prize.name }}</span>
  </div>
</template>
