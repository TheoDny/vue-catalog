<script setup lang="ts">
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const form = defineModel<{
  fullName: string
  line1: string
  line2: string
  city: string
  postalCode: string
  country: string
}>({ required: true })
</script>

<template>
  <div class="space-y-4">
    <div>
      <Label class="text-xs font-bold">Full name</Label>
      <Input v-model="form.fullName" class="mt-2 h-12" required />
    </div>
    <div>
      <Label class="text-xs font-bold">Address line 1</Label>
      <Input v-model="form.line1" class="mt-2 h-12" required />
    </div>
    <div>
      <Label class="text-xs font-bold">Address line 2 <span class="font-normal text-muted-foreground">(optional)</span></Label>
      <Input v-model="form.line2" class="mt-2 h-12" placeholder="Apartment, floor, access code" />
    </div>
    <div class="grid grid-cols-2 gap-4">
      <div>
        <Label class="text-xs font-bold">City</Label>
        <Input v-model="form.city" class="mt-2 h-12" required />
      </div>
      <div>
        <Label class="text-xs font-bold">Postal code</Label>
        <Input v-model="form.postalCode" class="mt-2 h-12" required pattern="[0-9]{5}" />
      </div>
    </div>
    <div>
      <Label class="text-xs font-bold">Country</Label>
      <Input class="mt-2 h-12 bg-muted" model-value="France" disabled />
      <p class="mt-2 text-xs text-muted-foreground">Country is fixed to France and is not selectable.</p>
    </div>
  </div>
</template>
