<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { ref } from 'vue'
import { requestPasswordReset } from '@/api/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { forgotPasswordSuccessCopy } from '@/lib/forgotPassword'
import { forgotPasswordSchema } from '@/schemas/auth'

const done = ref(false)
const { defineField, handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(forgotPasswordSchema),
})
const [email, emailAttrs] = defineField('email')

const onSubmit = handleSubmit(async (values) => {
  await requestPasswordReset(values.email)
  done.value = true
})
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto mt-12 max-w-md rounded-xl border bg-card p-8">
      <h1 class="text-2xl font-bold">Forgot password</h1>
      <p v-if="done" class="mt-4 text-sm">{{ forgotPasswordSuccessCopy }}</p>
      <form v-else class="mt-6 space-y-4" @submit="onSubmit">
        <div>
          <Label for="email">Email</Label>
          <Input id="email" v-model="email" v-bind="emailAttrs" type="email" class="mt-1" />
          <p v-if="errors.email" class="mt-1 text-sm text-destructive">{{ errors.email }}</p>
        </div>
        <Button type="submit" class="w-full">Send reset link</Button>
      </form>
    </main>
  </div>
</template>
