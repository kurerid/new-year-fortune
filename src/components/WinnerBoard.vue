<script setup lang="ts">
defineProps<{ name: string }>();
</script>
<template>
  <section class="winner-col">
    <div class="wood-board">
      <h2>Победитель<br />конкурса</h2>
      <div class="winner-name">
        <span>●</span>{{ name || "Новый участник" }}
      </div>
    </div>
    <div class="snowman" aria-label="Снеговик">
      <div class="hat">⌁</div>
      <div class="head">• ◕⌣◕ •<i>▲</i></div>
      <div class="body">●<br />●</div>
      <div class="scarf"></div>
      <div class="gifts">🎁 🎁</div>
    </div>
  </section>
</template>
