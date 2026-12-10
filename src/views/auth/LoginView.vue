<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { login } from '@/api/auth'
import { ApiError } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import LoginSeedAccounts from '@/components/auth/LoginSeedAccounts.vue'
import AuthSplitLayout from '@/layouts/AuthSplitLayout.vue'
import { credentialsBanner } from '@/lib/auth/authErrors'
import { postLoginPath } from '@/lib/auth/authRedirect'
import { notifyCartMerge } from '@/lib/cart/cartMerge'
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

const showPassword = ref(false)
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
  <AuthSplitLayout
    kicker="Account access"
    title="Log in"
    subtitle="Use your email to continue securely."
    aside-title="Welcome back"
  >
    <template #asideCard>
      <LoginSeedAccounts />
    </template>
      <p v-if="banner" class="flex items-start gap-3 rounded-lg border border-gold bg-[#fff1d7] px-4 py-3 text-sm">
        <span class="mt-0.5 flex size-5 items-center justify-center rounded-full border border-[#a45d12] text-xs font-bold text-[#a45d12]">!</span>
        <span>
          <span class="block font-medium">We could not log you in.</span>
          <span class="mt-1 block text-xs text-muted-foreground">{{ banner }}</span>
        </span>
      </p>
      <form class="mt-6 space-y-4" @submit="onSubmit">
        <div>
          <Label for="email" class="text-sm font-bold">Email address</Label>
          <Input id="email" v-model="email" v-bind="emailAttrs" type="email" autocomplete="email" class="mt-2 h-13.5" placeholder="you@example.com" />
          <p v-if="errors.email" class="mt-1 text-sm text-destructive">{{ errors.email }}</p>
        </div>
        <div>
          <div class="flex items-center justify-between">
            <Label for="password" class="text-sm font-bold">Password</Label>
            <RouterLink class="text-sm font-medium text-primary" to="/forgot-password">Forgot password?</RouterLink>
          </div>
          <div class="relative mt-2">
            <Input
              id="password"
              v-model="password"
              v-bind="passwordAttrs"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              class="h-13.5 pr-16"
            />
            <button class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium" type="button" @click="showPassword = !showPassword">
              {{ showPassword ? 'Hide' : 'Show' }}
            </button>
          </div>
          <p v-if="errors.password" class="mt-1 text-sm text-destructive">{{ errors.password }}</p>
        </div>
        <Button type="submit" class="mt-4 h-14 w-full text-base font-bold">Log in securely</Button>
      </form>
      <p class="mt-6 text-center text-sm text-muted-foreground">New to MyCatalog?</p>
      <Button variant="outline" class="mt-4 h-13.5 w-full border-primary font-bold text-primary" as-child>
        <RouterLink to="/register">Create a Customer account</RouterLink>
      </Button>
  </AuthSplitLayout>
</template>
