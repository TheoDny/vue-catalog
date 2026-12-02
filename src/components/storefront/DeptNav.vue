<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getCategories } from '@/api/storefront'
import { catalogCategoryLocation } from '@/lib/storefront/catalogNav'

const emit = defineEmits<{ navigate: [] }>()

const { data: categories } = useQuery({
  queryKey: ['categories'],
  queryFn: getCategories,
})
</script>

<template>
  <nav class="h-12 border-t bg-nav">
    <div class="mx-auto flex h-full max-w-328 flex-wrap items-center gap-6 px-4 text-sm md:px-16">
      <RouterLink
        v-for="item in categories?.items ?? []"
        :key="item.id"
        :to="catalogCategoryLocation(item.slug)"
        @click="emit('navigate')"
      >
        {{ item.name }}
      </RouterLink>
      <RouterLink to="/catalog" class="ml-auto font-medium" @click="emit('navigate')">Browse all →</RouterLink>
    </div>
  </nav>
</template>
