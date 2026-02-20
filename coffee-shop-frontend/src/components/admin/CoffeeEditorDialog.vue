<script setup>
import { computed, reactive, watch, ref } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  coffee: { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue', 'save'])

const open = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const form = ref(null)

const model = reactive({
  name: '',
  description: '',
  price: 0,
  category: 'other',
  size: 'medium',
  isAvailable: true,
})

watch(open, (v) => {
  if (!v) return
  const c = props.coffee
  model.name = c?.name || ''
  model.description = c?.description || ''
  model.price = c?.price ?? 0
  model.category = c?.category || 'other'
  model.size = c?.size || 'medium'
  model.isAvailable = c?.isAvailable ?? true
})

const categories = ['espresso', 'latte', 'cappuccino', 'americano', 'cold', 'tea', 'other']
const sizes = ['small', 'medium', 'large']

async function submit() {
  const res = await form.value?.validate()
  if (!res?.valid) return
  emit('save', { ...model })
}
</script>

<template>
  <v-dialog v-model="open" max-width="640">
    <v-card>
      <v-card-title>{{ coffee ? 'Редактировать' : 'Создать' }} напиток</v-card-title>
      <v-card-text>
        <v-form ref="form" @submit.prevent="submit">
          <v-text-field v-model="model.name" label="Название" :rules="[(v)=>!!v||'Обязательно']" />
          <v-textarea v-model="model.description" label="Описание" rows="2" />
          <v-text-field v-model.number="model.price" type="number" label="Цена" :rules="[(v)=>Number(v) >= 0 || 'Цена >= 0']" />
          <v-select v-model="model.category" :items="categories" label="Категория" />
          <v-select v-model="model.size" :items="sizes" label="Размер" />
          <v-switch v-model="model.isAvailable" label="Доступен" />
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="open=false">Отмена</v-btn>
        <v-btn color="primary" @click="submit">Сохранить</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
