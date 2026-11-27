<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getStaffProduct, staffMutate } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toastSuccess } from '@/lib/toasts'

const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.productId ?? ''))
const isNew = computed(() => route.path.endsWith('/new'))
const query = useQuery({
  queryKey: computed(() => ['staff-product', id.value]),
  queryFn: () => getStaffProduct(id.value),
  enabled: computed(() => !isNew.value),
})
const form = reactive({
  name: '',
  sku: '',
  brand: '',
  priceTtc: 0,
  descriptionHtml: '',
  version: 1,
})
watch(
  () => query.data.value,
  (data) => {
    if (!data) return
    Object.assign(form, data)
  },
)

async function save(): Promise<void> {
  if (isNew.value) {
    const created = await staffMutate<{ id: string }>('/staff/products', 'POST', form)
    toastSuccess('saved')
    await router.push(`/staff/products/${created.id}`)
    return
  }
  await staffMutate(`/staff/products/${id.value}`, 'PATCH', form)
  toastSuccess('saved')
}
</script>

<template>
  <StaffResourceView :title="isNew ? 'New product' : 'Edit product'" :loading="query.isPending && !isNew">
    <form class="max-w-xl space-y-3" @submit.prevent="save">
      <Label>Name</Label><Input v-model="form.name" />
      <Label>SKU</Label><Input v-model="form.sku" />
      <Label>Brand</Label><Input v-model="form.brand" />
      <Label>TTC price</Label><Input v-model.number="form.priceTtc" type="number" min="0.01" step="0.01" />
      <Label>Description HTML</Label><Textarea v-model="form.descriptionHtml" />
      <Button type="submit">Save</Button>
      <div v-if="!isNew" class="flex gap-2">
        <Button type="button" variant="outline" @click="staffMutate(`/staff/products/${id}/publish`, 'POST').then(() => toastSuccess('published'))">
          Publish
        </Button>
        <Button type="button" variant="ghost" @click="staffMutate(`/staff/products/${id}/unpublish`, 'POST').then(() => toastSuccess('saved'))">
          Unpublish
        </Button>
      </div>
    </form>
  </StaffResourceView>
</template>
