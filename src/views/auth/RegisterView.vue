<script setup lang="ts">
import { register } from '@/api/auth'
import { ApiError } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import AuthSplitLayout from '@/layouts/AuthSplitLayout.vue'
import { emailTakenBanner } from '@/lib/auth/authErrors'
import { postLoginPath } from '@/lib/auth/authRedirect'
import { postRegisterPath } from '@/lib/auth/registerFlow'
import { toastAdjustments } from '@/lib/toasts'
import { registerSchema } from '@/schemas/auth'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()
const session = useSessionStore()
const guestCart = useGuestCartStore()
const banner = ref<string | null>(null)
const showPassword = ref(false)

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
  <AuthSplitLayout
    kicker="Customer account"
    title="Create your account"
    subtitle="For shoppers only. Already registered? Log in."
    aside-kicker="A catalog that knows you"
    aside-body="Create a Customer account to keep your orders, delivery addresses, and sessions together."
  >
    <template #aside>Make every visit<br />feel familiar.</template>
    <template #asideCard>
      <div class="rounded-[18px] bg-white/10 px-8 py-6">
        <p class="text-sm font-bold text-gold">Customer benefits</p>
        <p class="mt-4 text-sm">✓ Faster checkout with saved details</p>
        <p class="mt-3 text-sm">✓ Order history in one place</p>
        <p class="mt-3 text-sm">✓ Guest PREORDER matching by email</p>
      </div>
    </template>
    <template #asideFoot>Customer registration only · Staff accounts are managed separately</template>
    <p v-if="banner" class="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {{ banner }}
    </p>
    <form class="mt-6 space-y-4" @submit="onSubmit">
      <div class="flex gap-5">
        <div class="flex-1">
          <Label for="firstName">First name</Label>
          <Input id="firstName" v-model="firstName" v-bind="firstNameAttrs" class="mt-2 h-12.5" />
        </div>
        <div class="flex-1">
          <Label for="lastName">Last name</Label>
          <Input id="lastName" v-model="lastName" v-bind="lastNameAttrs" class="mt-2 h-12.5" />
        </div>
      </div>
      <div>
        <Label for="email">Email address</Label>
        <Input id="email" v-model="email" v-bind="emailAttrs" type="email" class="mt-2 h-12.5" placeholder="you@example.com" />
        <p v-if="errors.email" class="mt-1 text-sm text-destructive">{{ errors.email }}</p>
      </div>
      <div>
        <Label for="password">Password</Label>
        <div class="relative mt-2">
          <Input
            id="password"
            v-model="password"
            v-bind="passwordAttrs"
            :type="showPassword ? 'text' : 'password'"
            class="h-12.5 pr-16"
          />
          <button class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium" type="button" @click="showPassword = !showPassword">
            {{ showPassword ? 'Hide' : 'Show' }}
          </button>
        </div>
        <div class="mt-3 rounded-md bg-page px-4 py-3">
          <p class="text-xs font-bold">Password requirements</p>
          <p class="mt-1 text-xs text-muted-foreground">8+ characters · uppercase · lowercase · number</p>
        </div>
        <p v-if="errors.password" class="mt-1 text-sm text-destructive">{{ errors.password }}</p>
      </div>
      <div>
        <Label for="passwordConfirmation">Confirm password</Label>
        <Input id="passwordConfirmation" v-model="passwordConfirmation" v-bind="passwordConfirmationAttrs" type="password" class="mt-2 h-12.5" />
        <p v-if="errors.passwordConfirmation" class="mt-1 text-sm text-destructive">{{ errors.passwordConfirmation }}</p>
      </div>
      <div class="flex items-start gap-3 rounded-lg border border-[#b8ddc8] bg-[#e8f6ee] px-4 py-3">
        <span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">i</span>
        <div>
          <p class="text-xs font-bold text-primary">Have a Guest PREORDER?</p>
          <p class="mt-1 text-xs text-muted-foreground">A PREORDER using this email may transfer after signup.</p>
          <p class="text-xs text-muted-foreground">We will show you when a match is available.</p>
        </div>
      </div>
      <Button type="submit" class="h-13.5 w-full text-sm font-bold">Create Customer account</Button>
    </form>
    <p class="mt-6 text-center text-sm text-muted-foreground">
      Already have an account?
      <RouterLink class="font-bold text-primary" to="/login">Log in</RouterLink>
    </p>
  </AuthSplitLayout>
</template>
