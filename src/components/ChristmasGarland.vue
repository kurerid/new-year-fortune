<template>
  <div class="garland" aria-hidden="true">
    <span
      v-for="i in 19"
      :key="i"
      :style="{ animationDelay: `${i * -0.29}s` }"
    ></span>
  </div>
</template>
