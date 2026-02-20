<script setup>
import { computed, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { useOrdersStore } from '@/stores/orders'
import { useAuthStore } from '@/stores/auth'
import { SIZE_OFFSETS } from '@/config/sizePricing'
import { SIZE_RU } from '@/config/dicts'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  coffee: { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue', 'created'])

const open = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const { smAndDown } = useDisplay()

const auth = useAuthStore()
const orders = useOrdersStore()

const size = ref('medium')
const quantity = ref(1)
const pickupLocal = ref('')
const comment = ref('')
const error = ref('')
const submitting = ref(false)

const sizeItems = computed(() => ([
  { title: SIZE_RU.small, value: 'small' },
  { title: SIZE_RU.medium, value: 'medium' },
  { title: SIZE_RU.large, value: 'large' },
]))

const unitPrice = computed(() => {
  if (!props.coffee) return 0
  const offset = SIZE_OFFSETS[size.value] ?? 0
  return Number(props.coffee.price) + offset
})

const totalPrice = computed(() => unitPrice.value * Number(quantity.value || 0))

const sizeDeltaText = computed(() => {
  const offset = SIZE_OFFSETS[size.value] ?? 0
  if (offset === 0) return 'Без доплаты'
  return offset > 0 ? `Доплата +${offset} ₽` : `Скидка ${offset} ₽`
})

watch(open, (v) => {
  if (!v) return

  quantity.value = 1
  comment.value = ''
  error.value = ''
  submitting.value = false

  size.value = props.coffee?.size || 'medium'

  const d = new Date(Date.now() + 30 * 60 * 1000)
  const pad = (n) => String(n).padStart(2, '0')
  pickupLocal.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
})

function close() {
  open.value = false
}

async function submit() {
  error.value = ''
  if (!auth.isAuth) return (error.value = 'Нужно войти, чтобы сделать заказ')
  if (!props.coffee) return
  if (!pickupLocal.value) return (error.value = 'Укажи время получения')

  submitting.value = true
  try {
    const pickupTime = new Date(pickupLocal.value).toISOString()
    const offset = SIZE_OFFSETS[size.value] ?? 0

    const extras = []
    if (offset !== 0) extras.push({ name: `Размер: ${size.value}`, price: offset })

    const order = await orders.create({
      pickupTime,
      items: [{
        coffee: props.coffee._id,
        quantity: quantity.value,
        size: size.value,
        extras,
      }],
      comment: comment.value,
      paymentMethod: 'cash',
    })

    emit('created', order)
    close()
  } catch (e) {
    error.value = 'Не удалось создать заказ'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <v-dialog
    v-model="open"
    :fullscreen="smAndDown"
    scrollable
    transition="dialog-bottom-transition"
  >
    <!-- fullscreen + scrollable + transition — типичный паттерн для “формы в диалоге” [web:211] -->
    <v-card rounded="lg">
      <!-- HEADER -->
      <v-toolbar color="surface" density="comfortable">
        <v-btn icon variant="text" @click="close">
          <v-icon>mdi-close</v-icon>
        </v-btn>

        <v-toolbar-title class="font-weight-medium">
          Предзаказ
        </v-toolbar-title>

        <v-spacer />

        <v-btn
          color="primary"
          variant="flat"
          :loading="submitting"
          :disabled="submitting || !coffee"
          @click="submit"
        >
          Создать
        </v-btn>
      </v-toolbar>

      <v-divider />

      <v-card-text class="pt-5">
        <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
          {{ error }}
        </v-alert>

        <v-row>
          <!-- LEFT: form -->
          <v-col cols="12" md="7">
            <div v-if="coffee" class="mb-4">
              <div class="text-h6">{{ coffee.name }}</div>
              <div class="text-body-2 text-medium-emphasis">
                {{ coffee.description || '—' }}
              </div>
            </div>

            <div class="text-subtitle-2 mb-2">Размер</div>

            <v-chip-group v-model="size" mandatory filter>
              <v-chip
                v-for="s in sizeItems"
                :key="s.value"
                :value="s.value"
                label
                color="primary"
                variant="tonal"
              >
                {{ s.title }}
              </v-chip>
            </v-chip-group>

            <div class="text-caption text-medium-emphasis mt-2 mb-4">
              {{ sizeDeltaText }}
            </div>

            <v-text-field
              v-model.number="quantity"
              type="number"
              label="Количество"
              min="1"
              density="comfortable"
              variant="outlined"
              class="mb-2"
            />

            <v-text-field
              v-model="pickupLocal"
              type="datetime-local"
              label="Время получения"
              density="comfortable"
              variant="outlined"
              class="mb-2"
            />

            <v-textarea
              v-model="comment"
              label="Комментарий"
              rows="3"
              auto-grow
              density="comfortable"
              variant="outlined"
            />
          </v-col>

          <!-- RIGHT: summary -->
          <v-col cols="12" md="5">
            <v-sheet rounded="lg" class="pa-4" color="surface" border>
              <div class="text-subtitle-1 mb-3">Итог</div>

              <div class="d-flex justify-space-between mb-2">
                <span class="text-body-2 text-medium-emphasis">Цена за 1 шт</span>
                <span class="text-body-2">{{ unitPrice }} ₽</span>
              </div>

              <div class="d-flex justify-space-between mb-2">
                <span class="text-body-2 text-medium-emphasis">Количество</span>
                <span class="text-body-2">{{ quantity }}</span>
              </div>

              <v-divider class="my-3" />

              <div class="d-flex justify-space-between">
                <span class="text-subtitle-2">К оплате</span>
                <span class="text-subtitle-2">{{ totalPrice }} ₽</span>
              </div>

              <v-alert v-if="!auth.isAuth" type="info" variant="tonal" class="mt-4">
                Чтобы оформить заказ, войди в аккаунт.
              </v-alert>
            </v-sheet>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
