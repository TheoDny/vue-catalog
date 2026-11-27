<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getHome } from '@/api/storefront'
import { EmptyState, emptyCopy, PageSkeleton } from '@/components/states'
import ProductCard from '@/components/storefront/ProductCard.vue'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { catalogCategoryLocation } from '@/lib/catalogNav'

const homeQuery = useQuery({ queryKey: ['home'], queryFn: getHome })
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto max-w-6xl px-4 py-8">
      <PageSkeleton v-if="homeQuery.isPending" />
      <template v-else-if="homeQuery.data">
        <div class="flex flex-wrap gap-3">
          <RouterLink
            v-for="cat in homeQuery.data.topLevelCategories"
            :key="cat.id"
            :to="catalogCategoryLocation(cat.slug)"
            class="rounded-full border px-4 py-1 text-sm"
          >
            {{ cat.name }}
          </RouterLink>
        </div>
        <Carousel v-if="homeQuery.data.carousel.length" class="mt-8">
          <CarouselContent>
            <CarouselItem v-for="slide in homeQuery.data.carousel" :key="slide.id">
              <RouterLink v-if="slide.href.startsWith('/')" :to="slide.href">
                <img :src="slide.imageUrl" alt="" class="h-64 w-full rounded-xl object-cover" />
              </RouterLink>
            </CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
        <section class="mt-10">
          <h2 class="text-2xl font-bold">Our selections</h2>
          <p class="mt-1 text-muted-foreground">{{ homeQuery.data.selections.description }}</p>
          <EmptyState
            v-if="!homeQuery.data.selections.products.length"
            :title="emptyCopy.selections.title"
            :description="emptyCopy.selections.description"
          >
            <template #action>
              <Button as-child>
                <RouterLink to="/catalog">Open catalog</RouterLink>
              </Button>
            </template>
          </EmptyState>
          <div v-else class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            <ProductCard
              v-for="product in homeQuery.data.selections.products.slice(0, 8)"
              :key="product.id"
              :product="product"
            />
          </div>
        </section>
        <div class="mt-10">
          <Button as-child>
            <RouterLink to="/catalog">Browse the complete catalog</RouterLink>
          </Button>
        </div>
      </template>
    </main>
  </div>
</template>
