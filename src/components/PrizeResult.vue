<script setup lang="ts">
import { ref, watch } from "vue";
import type { Prize } from "../config/prizes";
const props = defineProps<{ prize?: Prize }>();
defineEmits<{ next: [] }>();
const mysteryImage = `${import.meta.env.BASE_URL}art/9.png`;
const card = ref<HTMLElement>();
watch(
  () => props.prize,
  (prize) => {
    if (prize)
      card.value?.animate(
        [
          { transform: "scale(.86)", filter: "brightness(1.7)" },
          { transform: "scale(1)", filter: "brightness(1)" },
        ],
        { duration: 720, easing: "cubic-bezier(.2,.9,.25,1)" },
      );
  },
);
</script>
<template>
  <section ref="card" class="result-card">
    <h2>Ваш приз!</h2>
    <div class="result-image" :class="{ revealed: prize }">
      <img
        :src="prize?.image || mysteryImage"
        :alt="prize?.name || 'Подарок-сюрприз'"
      /><small v-if="!prize">?</small>
    </div>
    <h3>{{ prize?.name || "Подарок ждёт вас" }}</h3>
    <button v-if="prize" class="next-button" @click="$emit('next')">
      Следующий
    </button>
    <div class="sprigs">✦ ❄ ✦</div>
  </section>
</template>
