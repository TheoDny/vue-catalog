<script setup lang="ts">
import { createAddress, deleteAddress, getAddresses, patchAddress, setDefaultAddress, type Address } from '@/api/account'
import { ApiError } from '@/api/errors'
import AddressFormFields from '@/components/account/AddressFormFields.vue'
import { EmptyState, emptyCopy } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { isDefaultAddress } from '@/lib/account/address/addressDefault'
import { toastSuccess } from '@/lib/toasts'
import { reactive, ref } from 'vue'

const emptyForm = () => ({
  fullName: '',
  line1: '',
  line2: '',
  city: '',
  postalCode: '',
  country: 'FR',
})

const addresses = useReactiveQuery({ queryKey: ['addresses'], queryFn: getAddresses })
const open = ref(false)
const editing = ref<Address | null>(null)
const form = reactive(emptyForm())
const makeDefault = ref(false)
const error = ref<string | null>(null)

function startCreate(): void {
  editing.value = null
  Object.assign(form, emptyForm())
  makeDefault.value = !(addresses.data?.items.length)
  error.value = null
  open.value = true
}

function startEdit(item: Address): void {
  editing.value = item
  Object.assign(form, {
    fullName: item.fullName,
    line1: item.line1,
    line2: item.line2 ?? '',
    city: item.city,
    postalCode: item.postalCode,
    country: 'FR',
  })
  makeDefault.value = isDefaultAddress(item)
  error.value = null
  open.value = true
}

async function save(): Promise<void> {
  error.value = null
  try {
    if (editing.value) {
      await patchAddress(editing.value.id, { ...form, country: 'FR', version: editing.value.version })
    } else {
      await createAddress({ ...form, country: 'FR', defaultAddress: makeDefault.value })
    }
    toastSuccess('saved')
    open.value = false
    await addresses.refetch()
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to save this address.'
  }
}

async function makeThisDefault(id: string): Promise<void> {
  await setDefaultAddress(id)
  toastSuccess('saved')
  await addresses.refetch()
}

async function remove(item: Address): Promise<void> {
  error.value = null
  try {
    await deleteAddress(item.id)
    toastSuccess('saved')
    await addresses.refetch()
  } catch (cause) {
    if (cause instanceof ApiError && (cause.code === 'DEFAULT_ADDRESS' || cause.code === 'LAST_ADDRESS')) {
      error.value = cause.message
      return
    }
    error.value = cause instanceof ApiError ? cause.message : 'Unable to delete this address.'
  }
}

const lastOnly = () => (addresses.data?.items.length ?? 0) <= 1
</script>

<template>
  <AccountLayout>
    <p class="text-sm font-medium uppercase tracking-wide text-muted-foreground">Account / Delivery addresses</p>
    <div class="mt-2 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-4xl font-bold">Delivery addresses</h1>
        <p class="mt-2 text-base text-muted-foreground">Choose where your orders arrive and manage your default address.</p>
      </div>
      <Button class="h-12 w-61 font-bold" type="button" @click="startCreate">＋ Add address</Button>
    </div>
    <p v-if="error" class="mt-4 rounded-md border border-gold bg-[#fff1d7] px-4 py-3 text-sm">{{ error }}</p>
    <div class="mt-6 flex items-center gap-4 rounded-xl border border-[#b8ddc8] bg-[#e8f6ee] px-6 py-5">
      <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">✓</span>
      <div>
        <p class="text-sm font-bold text-primary">Address snapshots stay frozen</p>
        <p class="mt-1 text-sm text-muted-foreground">Updating an address never changes the delivery details saved with previous orders.</p>
      </div>
    </div>
    <EmptyState
      v-if="!addresses.data?.items.length"
      class="mt-6"
      :title="emptyCopy.addresses.title"
      :description="emptyCopy.addresses.description"
    />
    <ul v-else class="mt-6 grid gap-6 md:grid-cols-3">
      <li v-for="item in addresses.data.items" :key="item.id" class="flex min-h-70.5 flex-col rounded-2xl border bg-card p-6 shadow-lg">
        <span
          v-if="isDefaultAddress(item)"
          class="inline-flex h-6.5 w-fit items-center rounded-full bg-soft px-3 text-xs font-bold text-primary"
        >
          DEFAULT
        </span>
        <h2 class="mt-5 text-lg font-bold">{{ item.fullName }}</h2>
        <p class="mt-2 text-sm text-muted-foreground">{{ item.line1 }}</p>
        <p v-if="item.line2" class="text-sm text-muted-foreground">{{ item.line2 }}</p>
        <p class="text-sm text-muted-foreground">{{ item.postalCode }} {{ item.city }} · France</p>
        <div class="mt-auto border-t pt-4">
          <div class="flex flex-wrap items-baseline gap-4">
            <button class="text-sm font-bold text-primary" type="button" @click="startEdit(item)">Edit</button>
            <button
              v-if="!isDefaultAddress(item)"
              class="text-sm font-bold text-primary"
              type="button"
              @click="makeThisDefault(item.id)"
            >
              Set as default
            </button>
            <button
              v-if="!isDefaultAddress(item) && !lastOnly()"
              class="text-sm font-bold text-destructive"
              type="button"
              @click="remove(item)"
            >
              Delete
            </button>
            <span v-else-if="isDefaultAddress(item)" class="text-xs text-muted-foreground">Default address cannot be deleted</span>
            <span v-else class="text-xs text-muted-foreground">Last remaining address cannot be deleted</span>
          </div>
        </div>
      </li>
    </ul>
    <Dialog v-model:open="open">
      <DialogContent class="max-w-180 p-8">
        <DialogHeader>
          <DialogTitle class="text-2xl">{{ editing ? 'Edit delivery address' : 'Add delivery address' }}</DialogTitle>
        </DialogHeader>
        <p class="text-sm text-muted-foreground">Previous orders keep their original delivery snapshot.</p>
        <form class="mt-4 space-y-4" @submit.prevent="save">
          <AddressFormFields v-model="form" />
          <label v-if="!editing" class="flex items-center gap-3 text-sm">
            <input v-model="makeDefault" type="checkbox" />
            Use as my default address
          </label>
          <div class="flex justify-end gap-3 border-t pt-6">
            <Button variant="outline" class="h-12 w-28 font-bold" type="button" @click="open = false">Cancel</Button>
            <Button class="h-12 w-32 font-bold" type="submit">Save address</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  </AccountLayout>
</template>
