<script setup>
import { computed } from 'vue'
import { useDisplay } from 'vuetify'
import { SIZE_OFFSETS } from '@/config/sizePricing'
import { SIZE_RU } from '@/config/dicts'

const { mdAndUp } = useDisplay()

const props = defineProps({
  coffee: { type: Object, required: true },
})
const emit = defineEmits(['preorder'])

const priceBy = (s) => Number(props.coffee.price) + (SIZE_OFFSETS[s] ?? 0)

const categoryMetaMap = {
  espresso: { icon: 'mdi-coffee', bg1: '#3E2723', bg2: '#6F4E37', label: 'Эспрессо' },
  cappuccino: { icon: 'mdi-coffee-outline', bg1: '#6F4E37', bg2: '#C8A27A', label: 'Капучино' },
  latte: { icon: 'mdi-coffee-to-go', bg1: '#C8A27A', bg2: '#F3E5AB', label: 'Латте' },
  tea: { icon: 'mdi-tea', bg1: '#2E7D32', bg2: '#A5D6A7', label: 'Чай' },
}

const meta = computed(() => {
  const c = props.coffee?.category
  return (
    categoryMetaMap[c] || {
      icon: 'mdi-coffee',
      bg1: '#4E342E',
      bg2: '#8D6E63',
      label: c || 'Напиток',
    }
  )
})

const headerStyle = computed(() => ({
  background: `linear-gradient(135deg, ${meta.value.bg1}, ${meta.value.bg2})`,
}))

// “Популярное” на фронте: простая эвристика по категории
const isPopular = computed(() => {
  const c = props.coffee?.category
  return c === 'latte' || c === 'cappuccino'
})

// Время готовности тоже на фронте (можно настроить как захочешь)
const prepTime = computed(() => {
  const c = props.coffee?.category
  if (c === 'espresso') return '5–8 мин'
  if (c === 'tea') return '4–6 мин'
  if (c === 'latte') return '10–15 мин'
  if (c === 'cappuccino') return '8–12 мин'
  return '8–12 мин'
})

const priceChips = computed(() => [
  { key: 'small', title: `${SIZE_RU.small}: ${priceBy('small')} ₽` },
  { key: 'medium', title: `${SIZE_RU.medium}: ${priceBy('medium')} ₽` },
  { key: 'large', title: `${SIZE_RU.large}: ${priceBy('large')} ₽` },
])

function preorder() {
  emit('preorder', props.coffee)
}
</script>

<template>
  <v-hover v-slot="{ isHovering, props: hoverProps }">
    <v-card
      v-bind="hoverProps"
      rounded="lg"
      :elevation="isHovering ? 10 : 2"
      class="h-100 coffee-card"
    >
      <!-- Header -->
      <div class="coffee-hero" :style="headerStyle">
        <div class="coffee-hero__top">
          <v-chip size="small" label variant="tonal" color="surface">
            {{ meta.label }}
          </v-chip>

          <v-chip
            v-if="isPopular"
            size="small"
            label
            color="secondary"
            variant="flat"
          >
            Популярное
          </v-chip>

          <v-chip
            v-if="!coffee.isAvailable"
            size="small"
            label
            color="warning"
            variant="flat"
          >
            Нет в наличии
          </v-chip>
        </div>

        <div class="coffee-hero__center">
          <v-icon size="42" color="white">{{ meta.icon }}</v-icon>
        </div>

        <!-- Hover overlay CTA (desktop only) -->
        <v-overlay
          :model-value="mdAndUp && isHovering && coffee.isAvailable"
          contained
          class="align-center justify-center"
          scrim="rgba(0,0,0,0.35)"
        >
          <v-btn color="primary" variant="flat" @click.stop="preorder">
            Предзаказ
          </v-btn>
        </v-overlay>
      </div>
      <!-- v-overlay подходит для “действия поверх карточки” [web:494] -->

      <v-card-text class="pt-4">
        <div class="text-h6 coffee-title">
          {{ coffee.name }}
        </div>

        <div class="text-body-2 text-medium-emphasis mt-1 clamp-2">
          {{ coffee.description || '—' }}
        </div>

        <div class="d-flex align-center ga-2 mt-3 text-body-2 text-medium-emphasis">
          <v-icon size="18">mdi-timer-sand</v-icon>
          <span>Готовность: ~ {{ prepTime }}</span>
        </div>

        <div class="d-flex flex-wrap ga-2 mt-4">
          <v-chip
            v-for="c in priceChips"
            :key="c.key"
            size="small"
            label
            variant="tonal"
            color="primary"
          >
            {{ c.title }}
          </v-chip>
        </div>
      </v-card-text>

      <v-divider />

      <v-card-actions class="py-3">
        <v-btn
          color="primary"
          variant="flat"
          block
          :disabled="!coffee.isAvailable"
          @click="preorder"
        >
          Предзаказ
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-hover>
</template>

<style scoped>
.coffee-hero {
  position: relative;
  height: 120px;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  overflow: hidden;
}

.coffee-hero__top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 12px;
}

.coffee-hero__center {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  opacity: 0.95;
}

.coffee-title {
  line-height: 1.2;
}

.clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
