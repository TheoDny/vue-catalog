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
  <nav class="h-12 border-t bg-nav">
    <div class="mx-auto flex h-full max-w-[1312px] flex-wrap items-center gap-6 px-4 text-sm md:px-8">
      <RouterLink
        v-for="item in categoriesQuery.data?.items ?? []"
        :key="item.id"
        :to="catalogCategoryLocation(item.slug)"
      >
        {{ item.name }}
      </RouterLink>
      <RouterLink to="/catalog" class="ml-auto font-medium">Browse all →</RouterLink>
    </div>
  </nav>
</template>
