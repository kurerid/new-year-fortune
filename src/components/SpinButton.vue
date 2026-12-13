<script setup lang="ts">
defineProps<{
  disabled: boolean;
  spinning: boolean;
  empty: boolean;
  invalid: boolean;
}>();
defineEmits<{ spin: [] }>();
</script>
<template>
  <button
    class="spin-button"
    :disabled="disabled || spinning || empty || invalid"
    @click="$emit('spin')"
  >
    <span>⟳</span
    >{{
      invalid
        ? "Проверьте количество"
        : empty
          ? "Призы закончились"
          : spinning
            ? "Крутим..."
            : "Крутить"
    }}
  </button>
</template>
