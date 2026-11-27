<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getCategories } from '@/api/storefront'
import { catalogCategoryLocation } from '@/lib/catalogNav'

const categoriesQuery = useQuery({
  queryKey: ['categories'],
  queryFn: getCategories,
})
</script>

<template>
  <nav class="border-t bg-card">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-2 text-sm">
      <RouterLink to="/catalog" class="font-medium">Browse all</RouterLink>
      <RouterLink
        v-for="item in categoriesQuery.data?.items ?? []"
        :key="item.id"
        :to="catalogCategoryLocation(item.slug)"
      >
        {{ item.name }}
      </RouterLink>
    </div>
  </nav>
</template>
