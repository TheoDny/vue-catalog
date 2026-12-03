<script setup lang="ts">
import type { HomePayload } from '@/api/storefront'
import { emptyCopy, EmptyState } from '@/components/states'
import ProductCard from '@/components/storefront/ProductCard.vue'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { catalogCategoryLocation } from '@/lib/storefront/catalogNav'
import { homepageSafeHref } from '@/lib/storefront/homepageHref'
import {
  homepagePreviewAllowsAction,
  homepageResolvedHero,
  type HomepagePreviewViewport,
} from '@/lib/storefront/homepagePreview'
import Autoplay from 'embla-carousel-autoplay'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = withDefaults(
  defineProps<{
    home: HomePayload
    /** When true, carousel, category, product, and Add to cart do nothing. */
    preview?: boolean
    /** Staff preview chrome: desktop uses forced desktop layout classes. */
    previewViewport?: HomepagePreviewViewport
  }>(),
  { previewViewport: 'desktop' },
)

const interactive = computed(() => homepagePreviewAllowsAction(Boolean(props.preview)))
const compact = computed(() => Boolean(props.preview) && props.previewViewport === 'mobile')
const hero = computed(() => homepageResolvedHero(props.home.hero))
const iconBg = ['bg-[#e8f0d8] text-[#55713e]', 'bg-[#f3e6d8] text-[#c88757]', 'bg-[#dce6ee] text-[#5c7890]']

function slideCta(slide: HomePayload['carousel'][number]): string {
  return slide.ctaLabel?.trim() ?? ''
}

function slideHref(slide: HomePayload['carousel'][number]): string {
  return homepageSafeHref(slide.href)
}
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
          :class="compact ? 'h-55' : preview ? 'h-71.5' : 'h-55 md:h-71.5'"
        >
          <component
            :is="interactive ? RouterLink : 'div'"
            :to="interactive ? slideHref(slide) : undefined"
            class="absolute inset-0 block"
          >
            <img
              v-if="slide.imageUrl"
              :src="slide.imageUrl"
              alt=""
              class="absolute inset-0 h-full w-full object-cover"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
            <div
              class="absolute inset-x-0 bottom-0 text-white"
              :class="compact ? 'p-6' : preview ? 'p-10' : 'p-6 md:p-10'"
            >
              <p
                v-if="slide.kicker?.trim()"
                class="text-xs font-bold tracking-[0.2em] text-white/80"
              >
                {{ slide.kicker }}
              </p>
              <h2
                v-if="slide.title?.trim()"
                class="mt-2 max-w-xl font-bold leading-tight"
                :class="compact ? 'text-2xl' : preview ? 'text-5xl' : 'text-3xl md:text-5xl'"
              >
                {{ slide.title }}
              </h2>
              <span
                v-if="slideCta(slide)"
                class="mt-5 inline-flex h-10 w-fit items-center rounded-full bg-gold px-6 text-sm font-bold text-ink"
              >
                {{ slideCta(slide) }}
              </span>
            </div>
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
    :class="compact ? 'h-55 p-6' : preview ? 'h-71.5 p-12' : 'h-55 p-8 md:h-71.5 md:p-12'"
  >
    <p class="text-sm font-bold tracking-widest">{{ hero.kicker }}</p>
    <h2 class="mt-3 max-w-2xl font-bold whitespace-pre-line" :class="compact ? 'text-3xl' : preview ? 'text-5xl' : 'text-3xl md:text-5xl'">
      {{ hero.title }}
    </h2>
    <component
      v-if="hero.ctaLabel"
      :is="interactive ? RouterLink : 'span'"
      :to="interactive ? homepageSafeHref(hero.ctaHref) : undefined"
      class="mt-6 inline-flex h-10.5 w-fit items-center rounded-full bg-gold px-6 text-sm font-bold text-ink"
    >
      {{ hero.ctaLabel }}
    </component>
  </section>

  <section class="mt-6">
    <div class="flex items-center justify-between gap-4">
      <h2 class="text-2xl font-bold">Shop by category</h2>
      <component
        :is="interactive ? RouterLink : 'span'"
        :to="interactive ? '/catalog' : undefined"
        class="shrink-0 text-sm font-bold text-ink/80 hover:text-primary"
      >
        View all →
      </component>
    </div>
    <div class="mt-4 flex flex-wrap" :class="compact ? 'gap-3' : preview ? 'gap-8' : 'gap-4 md:gap-8'">
      <component
        :is="interactive ? RouterLink : 'div'"
        v-for="(cat, index) in home.topLevelCategories"
        :key="cat.id"
        :to="interactive ? catalogCategoryLocation(cat.slug) : undefined"
        class="group flex min-h-28 min-w-52 flex-1 items-center gap-5 rounded-3xl border bg-card px-5 py-4 shadow-sm transition-colors hover:border-primary/30"
      >
        <span
          class="grid size-16 shrink-0 place-items-center rounded-full text-xl font-bold"
          :class="iconBg[index % iconBg.length]"
        >
          {{ cat.name.slice(0, 1) }}
        </span>
        <div class="min-w-0">
          <h3 class="text-lg font-bold">{{ cat.name }}</h3>
          <p v-if="cat.description" class="mt-1 line-clamp-2 text-sm text-muted-foreground">{{ cat.description }}</p>
          <span class="mt-2 inline-flex text-sm font-bold text-primary">Explore →</span>
        </div>
      </component>
    </div>
  </section>

  <section class="mt-10">
    <div>
      <h2 class="text-2xl font-bold">Our selections</h2>
      <p class="mt-1 text-sm text-muted-foreground">{{ home.selections.description || 'Curated for calm, capable days' }}</p>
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
    <div v-else class="mt-4 flex flex-wrap justify-evenly gap-x-8 gap-y-4 sm:gap-4 sm:justify-start">
      <ProductCard
        v-for="product in home.selections.products.slice(0, 8)"
        :key="product.id"
        :product="product"
        :preview="!interactive"
      />
    </div>
  </section>
</template>
