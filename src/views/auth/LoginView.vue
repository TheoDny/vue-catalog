<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login } from '@/api/auth'
import { ApiError } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { credentialsBanner } from '@/lib/authErrors'
import { postLoginPath } from '@/lib/authRedirect'
import { notifyCartMerge } from '@/lib/cartMerge'
import { loginPayload, loginSchema } from '@/schemas/auth'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

const router = useRouter()
const route = useRoute()
const session = useSessionStore()
const guestCart = useGuestCartStore()
const banner = ref<string | null>(null)

const { defineField, handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(loginSchema),
})

const [email, emailAttrs] = defineField('email')
const [password, passwordAttrs] = defineField('password')

const onSubmit = handleSubmit(async (values) => {
  banner.value = null
  try {
    const response = await login(loginPayload(values.email, values.password, guestCart.lines))
    session.setMe(response.me)
    if (response.adjustments?.length) notifyCartMerge(response.adjustments)
    guestCart.clear()
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : null
    await router.push(postLoginPath(response.me, redirect))
  } catch (error) {
    const invalid = credentialsBanner(error)
    if (invalid) {
      banner.value = invalid
      return
    }
    banner.value = error instanceof ApiError ? error.message : 'Unable to log in.'
  }
})
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto mt-12 max-w-md rounded-xl border bg-card p-8">
      <h1 class="text-2xl font-bold">Log in</h1>
      <p class="mt-1 text-sm text-muted-foreground">Use the same page for Customer and staff.</p>
      <p v-if="banner" class="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {{ banner }}
      </p>
      <form class="mt-6 space-y-4" @submit="onSubmit">
        <div>
          <Label for="email">Email</Label>
          <Input id="email" v-model="email" v-bind="emailAttrs" type="email" autocomplete="email" class="mt-1" />
          <p v-if="errors.email" class="mt-1 text-sm text-destructive">{{ errors.email }}</p>
        </div>
        <div>
          <Label for="password">Password</Label>
          <Input id="password" v-model="password" v-bind="passwordAttrs" type="password" autocomplete="current-password" class="mt-1" />
          <p v-if="errors.password" class="mt-1 text-sm text-destructive">{{ errors.password }}</p>
        </div>
        <Button type="submit" class="w-full">Log in</Button>
      </form>
      <p class="mt-4 text-sm">
        <RouterLink class="text-primary underline" to="/forgot-password">Forgot password</RouterLink>
      </p>
      <p class="mt-2 text-sm">
        Create an account
        <RouterLink class="text-primary underline" to="/register">Register</RouterLink>
      </p>
    </main>
  </div>
</template>
