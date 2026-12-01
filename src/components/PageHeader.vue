<script setup lang="ts">
import ProPageHeader from './ProPageHeader.vue'

defineOptions({ name: 'ListPageHeader' })

defineProps<{
  title: string
  description?: string
  summary?: string
}>()
</script>

<template>
  <ProPageHeader :title="title" :description="description" :summary="summary">
    <template v-if="$slots.search" #search><slot name="search" /></template>
    <template v-if="$slots.toolbar" #toolbar><slot name="toolbar" /></template>
  </ProPageHeader>
</template>
