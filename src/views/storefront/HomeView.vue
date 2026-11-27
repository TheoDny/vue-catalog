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
    <main class="mx-auto max-w-[1312px] px-4 py-6 md:px-8">
      <PageSkeleton v-if="homeQuery.isPending" />
      <template v-else-if="homeQuery.data">
        <Carousel v-if="homeQuery.data.carousel.length" class="mt-2">
          <CarouselContent>
            <CarouselItem v-for="slide in homeQuery.data.carousel" :key="slide.id">
              <RouterLink v-if="slide.href.startsWith('/')" :to="slide.href">
                <img :src="slide.imageUrl" alt="" class="h-[286px] w-full rounded-3xl object-cover" />
              </RouterLink>
              <div
                v-else
                class="flex h-[286px] items-end rounded-3xl bg-gradient-to-br from-hero-from to-hero-to p-12 text-white"
              >
                <p class="text-4xl font-bold">{{ slide.href }}</p>
              </div>
            </CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
        <section class="mt-6">
          <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold">Shop by category</h2>
            <RouterLink to="/catalog" class="text-sm font-bold">View all categories →</RouterLink>
          </div>
          <div class="mt-4 flex flex-wrap gap-4">
            <RouterLink
              v-for="cat in homeQuery.data.topLevelCategories"
              :key="cat.id"
              :to="catalogCategoryLocation(cat.slug)"
              class="flex h-32 min-w-[240px] flex-1 items-center rounded-2xl border bg-card px-6 shadow-sm"
            >
              <h3 class="text-xl font-bold">{{ cat.name }}</h3>
            </RouterLink>
          </div>
        </section>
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
