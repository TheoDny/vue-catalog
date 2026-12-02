<script setup lang="ts">
import type { HomePayload } from '@/api/storefront'
import { emptyCopy, EmptyState } from '@/components/states'
import ProductCard from '@/components/storefront/ProductCard.vue'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { catalogCategoryLocation } from '@/lib/storefront/catalogNav'
import { homepagePreviewAllowsAction } from '@/lib/storefront/homepagePreview'
import Autoplay from 'embla-carousel-autoplay'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps<{
  home: HomePayload
  /** When true, carousel, category, product, and Add to cart do nothing. */
  preview?: boolean
}>()

console.log('home', props.home)

const interactive = computed(() => homepagePreviewAllowsAction(Boolean(props.preview)))
const iconBg = ['bg-[#e8f0d8] text-[#55713e]', 'bg-[#f3e6d8] text-[#c88757]', 'bg-[#dce6ee] text-[#5c7890]']
</script>

<template>
  <Carousel
    v-if="home.carousel.length"
    class="mt-2"
    :opts="{ loop: true }"
    :plugins="[Autoplay({ delay: 5000 })]"
  >
    <CarouselContent>
      <CarouselItem v-for="slide in home.carousel" :key="slide.id">
        <div
          class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-hero-from to-hero-to"
          :class="preview ? 'h-71.5' : 'h-55 md:h-71.5'"
        >
          <component :is="interactive ? RouterLink : 'div'" :to="interactive ? slide.href : undefined">
            <img
              v-if="slide.imageUrl"
              :src="slide.imageUrl"
              alt=""
              class="absolute inset-0 h-full w-full object-cover"
            />
          </component>
        </div>
      </CarouselItem>
    </CarouselContent>
    <CarouselPrevious />
    <CarouselNext />
  </Carousel>
  <section
    v-else
    class="mt-2 flex flex-col justify-end rounded-3xl bg-gradient-to-br from-hero-from to-hero-to text-white"
    :class="preview ? 'h-71.5 p-12' : 'h-55 p-8 md:h-71.5 md:p-12'"
  >
    <p class="text-sm font-bold tracking-widest">MADE FOR REAL LIFE</p>
    <h2 class="mt-3 font-bold" :class="preview ? 'text-5xl' : 'text-3xl md:text-5xl'">Useful things,<br>chosen with care.</h2>
    <component
      :is="interactive ? RouterLink : 'span'"
      :to="interactive ? '/catalog' : undefined"
      class="mt-6 inline-flex h-10.5 w-fit items-center rounded-full bg-gold px-6 text-sm font-bold text-ink"
    >
      Shop pantry
    </component>
  </section>

  <section class="mt-6">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold">Shop by category</h2>
      <component
        :is="interactive ? RouterLink : 'span'"
        :to="interactive ? '/catalog' : undefined"
        class="text-sm font-bold"
      >
        View all categories →
      </component>
    </div>
    <div class="mt-4 flex flex-wrap" :class="preview ? 'gap-8' : 'gap-4 md:gap-8'">
      <component
        :is="interactive ? RouterLink : 'div'"
        v-for="(cat, index) in home.topLevelCategories"
        :key="cat.id"
        :to="interactive ? catalogCategoryLocation(cat.slug) : undefined"
        class="flex h-32 min-w-60 flex-1 items-center gap-6 rounded-2xl border bg-card px-6 shadow-sm"
      >
        <span
          class="grid size-21 shrink-0 place-items-center rounded-full text-2xl font-bold"
          :class="iconBg[index % iconBg.length]"
        >
          {{ cat.name.slice(0, 1) }}
        </span>
        <div>
          <h3 class="text-xl font-bold">{{ cat.name }}</h3>
          <p class="mt-1 text-sm text-muted-foreground">{{ cat.description }}</p>
          <span class="mt-2 block text-sm font-bold">Explore →</span>
        </div>
      </component>
    </div>
  </section>

  <section class="mt-8">
    <div class="flex flex-wrap items-baseline gap-4">
      <h2 class="text-2xl font-bold">Our selections</h2>
      <p class="text-sm text-muted-foreground">{{ home.selections.description || 'Curated for calm, capable days' }}</p>
    </div>
    <EmptyState
      v-if="!home.selections.products.length"
      :title="emptyCopy.selections.title"
      :description="emptyCopy.selections.description"
    >
      <template #action>
        <Button as-child>
          <component :is="interactive ? RouterLink : 'span'" :to="interactive ? '/catalog' : undefined">
            Open catalog
          </component>
        </Button>
      </template>
    </EmptyState>
    <div v-else class="mt-4 grid" :class="preview ? 'grid-cols-4 gap-5' : 'grid-cols-2 gap-4 md:grid-cols-4 md:gap-5'">
      <ProductCard
        v-for="product in home.selections.products.slice(0, 8)"
        :key="product.id"
        :product="product"
        :preview="!interactive"
      />
    </div>
  </section>
</template>
