<script setup lang="ts">
defineProps<{ active: boolean }>();
const pieces = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  left: `${(i * 29) % 100}%`,
  color: ["#ec3b3c", "#ffd753", "#52d2ed", "#fff"][i % 4],
  delay: `${(i % 11) * 0.07}s`,
}));
</script>
<template>
  <div v-if="active" class="confetti" aria-hidden="true">
    <i
      v-for="p in pieces"
      :key="p.id"
      :style="{ left: p.left, background: p.color, animationDelay: p.delay }"
    />
  </div>
</template>
