<script setup lang="ts">
const flakes = Array.from({ length: 68 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 101}%`,
  size: `${3 + ((i * 11) % 12)}px`,
  delay: `-${(i * 1.73) % 15}s`,
  duration: `${8 + ((i * 7) % 12)}s`,
  opacity: 0.3 + (i % 5) * 0.13,
}));
</script>
<template>
  <div class="snowfall" aria-hidden="true">
    <i
      v-for="flake in flakes"
      :key="flake.id"
      :style="{
        left: flake.left,
        width: flake.size,
        height: flake.size,
        animationDelay: flake.delay,
        animationDuration: flake.duration,
        opacity: flake.opacity,
      }"
    />
  </div>
</template>
