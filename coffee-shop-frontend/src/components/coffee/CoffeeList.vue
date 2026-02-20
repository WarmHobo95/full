<script setup>
import CoffeeCard from './CoffeeCard.vue'

const props = defineProps({
  coffees: { type: Array, default: () => [] },
})
const emit = defineEmits(['preorder'])
</script>

<template>
<v-row align="stretch" class="mt-1">
  <v-col v-for="c in coffees" :key="c._id" cols="12" sm="6" md="4" lg="3">
    <CoffeeCard :coffee="c" @preorder="$emit('preorder', $event)" />
  </v-col>
</v-row>

</template>
