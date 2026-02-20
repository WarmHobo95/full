<script setup>
import { useSnackbarStore } from '@/stores/snackbar'
const s = useSnackbarStore()
</script>

<template>
  <v-snackbar v-model="s.open" :color="s.color" :timeout="s.timeout">
    {{ s.text }}

    <template #actions>
      <v-btn variant="text" @click="s.open = false">
        Закрыть
      </v-btn>
    </template>
  </v-snackbar>
</template>
