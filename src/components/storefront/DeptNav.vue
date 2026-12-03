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
    <div class="mx-auto flex h-full max-w-328 items-center gap-6 overflow-x-auto px-4 text-sm md:px-16">
      <RouterLink
        v-for="item in categories?.items ?? []"
        :key="item.id"
        :to="catalogCategoryLocation(item.slug)"
        class="shrink-0 text-ink/80 transition-colors hover:text-primary"
        @click="emit('navigate')"
      >
        {{ item.name }}
      </RouterLink>
      <RouterLink
        to="/catalog"
        class="ml-auto shrink-0 font-medium text-primary transition-opacity hover:opacity-80"
        @click="emit('navigate')"
      >
        Browse all →
      </RouterLink>
    </div>
  </nav>
</template>
