<script setup lang="ts">
import { brand } from "../config/brand";
</script>
<template>
  <header class="page-header">
    <div class="logo">
      <b :aria-label="brand.company"
        ><svg viewBox="0 0 32 42" aria-hidden="true">
          <path
            :d="brand.logo"
            fill="currentColor"
          /></svg
      ></b>
      <span>{{ brand.company }}</span>
    </div>
    <div class="title">
      <h1>
        <em>{{ brand.title }}</em><strong>{{ brand.subtitle }}</strong>
      </h1>
      <p>{{ brand.tagline }}</p>
    </div>
  </header>
</template>
