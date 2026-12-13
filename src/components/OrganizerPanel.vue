<script setup lang="ts">
import { ref } from "vue";
import type { Prize } from "../config/prizes";
import type { Draw } from "../composables/useDrawHistory";
const props = defineProps<{
  open: boolean;
  name: string;
  prizes: Prize[];
  history: Draw[];
  sound: boolean;
}>();
const emit = defineEmits<{
  close: [];
  "update:name": [string];
  "update:sound": [boolean];
  reset: [];
  fullscreen: [];
  next: [];
  "inventory-change": [];
}>();
const fresh = ref("");
function csvCell(value: string) {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
function csv() {
  const data = [
    "Участник,Приз,Время",
    ...props.history.map((r) =>
      [r.winner, r.prize, new Date(r.time).toLocaleString("ru-RU")]
        .map(csvCell)
        .join(","),
    ),
  ];
  const url = URL.createObjectURL(
    new Blob([data.join("\n")], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "история-розыгрыша.csv";
  a.click();
  URL.revokeObjectURL(url);
}
function addPrize() {
  const title = fresh.value.trim();
  if (!title) return;
  props.prizes.push({
    id: crypto.randomUUID(),
    name: title,
    image: `${import.meta.env.BASE_URL}art/9.png`,
    quantity: 1,
  });
  fresh.value = "";
  emit("inventory-change");
}
function removePrize(id: string) {
  const index = props.prizes.findIndex((prize) => prize.id === id);
  if (index >= 0) {
    props.prizes.splice(index, 1);
    emit("inventory-change");
  }
}
function resetWithConfirm() {
  if (globalThis.confirm("Сбросить остатки и историю?")) emit("reset");
}
</script>
<template>
  <aside v-if="open" class="organizer" aria-label="Панель организатора">
    <button class="close" @click="emit('close')">×</button>
    <h2>Панель организатора</h2>
    <label
      >Победитель конкурса<input
        :value="name"
        placeholder="Имя и фамилия"
        @input="
          emit('update:name', ($event.target as HTMLInputElement).value)
        " /></label
    ><label class="switch"
      ><input
        type="checkbox"
        :checked="sound"
        @change="
          emit('update:sound', ($event.target as HTMLInputElement).checked)
        "
      />
      Звуки</label
    >
    <div class="stock">
      <h3>Остатки призов</h3>
      <label v-for="p in prizes" :key="p.id"
        ><input
          v-model="p.name"
          aria-label="Название приза"
          @change="emit('inventory-change')"
        /><input
          type="number"
          min="0"
          max="4294967295"
          v-model.number="p.quantity"
          @change="emit('inventory-change')"
        /><button
          class="remove"
          @click="removePrize(p.id)"
          aria-label="Удалить приз"
        >
          ×
        </button></label
      >
      <div class="add-prize">
        <input
          v-model="fresh"
          placeholder="Новый приз"
          @keyup.enter="addPrize"
        /><button @click="addPrize">Добавить</button>
      </div>
    </div>
    <div class="organizer-actions">
      <button @click="emit('next')">Следующий участник</button
      ><button @click="emit('fullscreen')">Полный экран</button
      ><button @click="csv">Экспорт CSV</button
      ><button class="danger" @click="resetWithConfirm">
        Сбросить результаты
      </button>
    </div>
    <div class="history">
      <h3>История</h3>
      <p v-for="row in history" :key="row.id">
        {{ row.winner }} — {{ row.prize }}
      </p>
      <p v-if="!history.length">Розыгрышей пока нет</p>
    </div>
  </aside>
</template>
