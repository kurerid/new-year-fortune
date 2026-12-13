<script setup lang="ts">
import { onUnmounted, ref } from "vue";
import type { Prize } from "../config/prizes";
import type { Draw } from "../composables/useDrawHistory";
import {
  normalizePrizeImage,
  persistPrizeDraft,
  PrizeImageError,
} from "../utils/prizeImage";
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
const freshQuantity = ref(1);
const freshImage = ref<File>();
const imageError = ref("");
const busy = ref<string>();
const requestVersions = new Map<string, number>();
let operationVersion = 0;
function invalidateOperations() {
  operationVersion++;
  requestVersions.clear();
  busy.value = undefined;
}
function isCurrent(version: number) {
  return version === operationVersion;
}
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
function validQuantity(value: number) {
  return Math.min(0xffffffff, Math.max(0, Math.floor(Number(value) || 0)));
}
async function imageFromInput(event: Event, id: string) {
  if (busy.value) return;
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  const request = ++operationVersion;
  requestVersions.set(id, request);
  busy.value = id;
  imageError.value = "";
  try {
    const image = await normalizePrizeImage(file);
    if (!isCurrent(request) || requestVersions.get(id) !== request) return;
    const index = props.prizes.findIndex((prize) => prize.id === id);
    if (index < 0) return;
    const next = props.prizes.map((prize, itemIndex) =>
      itemIndex === index ? { ...prize, image } : prize,
    );
    const error = persistPrizeDraft(next);
    if (error) {
      if (isCurrent(request)) imageError.value = error;
      return;
    }
    props.prizes.splice(index, 1, next[index]);
    emit("inventory-change");
  } catch (error) {
    if (!isCurrent(request)) return;
    imageError.value =
      error instanceof PrizeImageError
        ? error.message
        : "Не удалось обработать изображение.";
  } finally {
    if (isCurrent(request) && requestVersions.get(id) === request)
      busy.value = undefined;
  }
}
function selectFreshImage(event: Event) {
  const input = event.target as HTMLInputElement;
  freshImage.value = input.files?.[0];
  input.value = "";
  imageError.value = "";
}
async function addPrize() {
  if (busy.value) return;
  const title = fresh.value.trim();
  if (!title) {
    imageError.value = "Введите название приза.";
    return;
  }
  const id = crypto.randomUUID(),
    request = ++operationVersion;
  const file = freshImage.value;
  const quantity = validQuantity(freshQuantity.value);
  busy.value = id;
  imageError.value = "";
  try {
    const image = file
      ? await normalizePrizeImage(file)
      : `${import.meta.env.BASE_URL}art/9.png`;
    const next = [
      ...props.prizes,
      {
        id,
        name: title,
        image,
        quantity,
      },
    ];
    if (!isCurrent(request)) return;
    const error = persistPrizeDraft(next);
    if (error) {
      if (isCurrent(request)) imageError.value = error;
      return;
    }
    props.prizes.push(next[next.length - 1]);
    fresh.value = "";
    freshQuantity.value = 1;
    freshImage.value = undefined;
    emit("inventory-change");
  } catch (error) {
    if (!isCurrent(request)) return;
    imageError.value =
      error instanceof PrizeImageError
        ? error.message
        : "Не удалось обработать изображение.";
  } finally {
    if (isCurrent(request)) busy.value = undefined;
  }
}
function removePrize(id: string) {
  const index = props.prizes.findIndex((prize) => prize.id === id);
  if (index >= 0) {
    props.prizes.splice(index, 1);
    emit("inventory-change");
  }
}
function resetWithConfirm() {
  if (globalThis.confirm("Сбросить остатки и историю?")) {
    invalidateOperations();
    emit("reset");
  }
}
function closePanel() {
  invalidateOperations();
  emit("close");
}
onUnmounted(invalidateOperations);
</script>
<template>
  <aside v-if="open" class="organizer" aria-label="Панель организатора">
    <button class="close" @click="closePanel">×</button>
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
      <div v-for="p in prizes" :key="p.id" class="prize-editor">
        <img :src="p.image" :alt="p.name" class="prize-preview" />
        <label
          class="image-picker"
          :aria-label="
            busy === p.id
              ? 'Обработка изображения'
              : 'Изменить изображение приза'
          "
          :title="busy === p.id ? 'Обработка…' : 'Изменить изображение'"
          ><span>{{ busy === p.id ? "…" : "✎" }}</span
          ><input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            :disabled="!!busy"
            @change="imageFromInput($event, p.id)"
        /></label>
        <input
          class="prize-name"
          v-model="p.name"
          :disabled="!!busy"
          aria-label="Название приза"
          @change="emit('inventory-change')"
        /><input
          class="prize-quantity"
          type="number"
          min="0"
          max="4294967295"
          v-model.number="p.quantity"
          :disabled="!!busy"
          @change="emit('inventory-change')"
        /><button
          class="remove"
          :disabled="!!busy"
          @click="removePrize(p.id)"
          aria-label="Удалить приз"
        >
          ×
        </button>
      </div>
      <div class="add-prize">
        <input
          class="add-name"
          v-model="fresh"
          :disabled="!!busy"
          placeholder="Название нового приза"
          @keyup.enter.prevent="addPrize"
        /><input
          v-model.number="freshQuantity"
          :disabled="!!busy"
          type="number"
          min="0"
          max="4294967295"
          aria-label="Количество нового приза"
        /><button :disabled="!!busy" @click="addPrize">Добавить</button
        ><label class="image-picker add-image-picker"
          ><span>{{
            freshImage ? freshImage.name : "Выбрать изображение"
          }}</span
          ><input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            :disabled="!!busy"
            @change="selectFreshImage"
        /></label>
      </div>
      <p v-if="imageError" class="image-error" role="alert">{{ imageError }}</p>
      <p class="image-hint">
        PNG, JPEG, WebP или GIF до 8 МБ. Изображение будет сохранено как WebP
        512×512.
      </p>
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
