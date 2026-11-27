<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { register } from '@/api/auth'
import { ApiError } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { emailTakenBanner } from '@/lib/authErrors'
import { postLoginPath } from '@/lib/authRedirect'
import { postRegisterPath } from '@/lib/registerFlow'
import { toastAdjustments } from '@/lib/toasts'
import { registerSchema } from '@/schemas/auth'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

const router = useRouter()
const route = useRoute()
const session = useSessionStore()
const guestCart = useGuestCartStore()
const banner = ref<string | null>(null)

const { defineField, handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(registerSchema),
})

const [email, emailAttrs] = defineField('email')
const [firstName, firstNameAttrs] = defineField('firstName')
const [lastName, lastNameAttrs] = defineField('lastName')
const [password, passwordAttrs] = defineField('password')
const [passwordConfirmation, passwordConfirmationAttrs] = defineField('passwordConfirmation')

const onSubmit = handleSubmit(async (values) => {
  banner.value = null
  try {
    const response = await register({
      ...values,
      guestCart: guestCart.lines.length ? guestCart.lines : undefined,
    })
    session.setMe(response.me)
    if (response.adjustments?.length) toastAdjustments(response.adjustments)
    guestCart.clear()
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : null
    await router.push(postRegisterPath(response, postLoginPath(response.me, redirect)))
  } catch (error) {
    const taken = emailTakenBanner(error)
    if (taken) {
      banner.value = taken
      return
    }
    banner.value = error instanceof ApiError ? error.message : 'Unable to register.'
  }
})
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto mt-12 max-w-md rounded-xl border bg-card p-8">
      <h1 class="text-2xl font-bold">Create an account</h1>
      <p v-if="banner" class="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {{ banner }}
      </p>
      <form class="mt-6 space-y-4" @submit="onSubmit">
        <div>
          <Label for="email">Email</Label>
          <Input id="email" v-model="email" v-bind="emailAttrs" type="email" class="mt-1" />
          <p v-if="errors.email" class="mt-1 text-sm text-destructive">{{ errors.email }}</p>
        </div>
        <div>
          <Label for="firstName">First name</Label>
          <Input id="firstName" v-model="firstName" v-bind="firstNameAttrs" class="mt-1" />
        </div>
        <div>
          <Label for="lastName">Last name</Label>
          <Input id="lastName" v-model="lastName" v-bind="lastNameAttrs" class="mt-1" />
        </div>
        <div>
          <Label for="password">Password</Label>
          <Input id="password" v-model="password" v-bind="passwordAttrs" type="password" class="mt-1" />
          <p v-if="errors.password" class="mt-1 text-sm text-destructive">{{ errors.password }}</p>
        </div>
        <div>
          <Label for="passwordConfirmation">Confirm password</Label>
          <Input id="passwordConfirmation" v-model="passwordConfirmation" v-bind="passwordConfirmationAttrs" type="password" class="mt-1" />
          <p v-if="errors.passwordConfirmation" class="mt-1 text-sm text-destructive">{{ errors.passwordConfirmation }}</p>
        </div>
        <Button type="submit" class="w-full">Create account</Button>
      </form>
      <p class="mt-4 text-sm">
        Already have an account?
        <RouterLink class="text-primary underline" to="/login">Log in</RouterLink>
      </p>
    </main>
  </div>
</template>
