<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { requestPasswordReset } from '@/api/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import AuthSplitLayout from '@/layouts/AuthSplitLayout.vue'
import { forgotPasswordSuccessCopy } from '@/lib/auth/forgotPassword'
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
  <AuthSplitLayout
    kicker="Password recovery"
    title="Forgot your password?"
    subtitle="Enter the email you use for MyCatalog."
    aside-kicker="Secure account recovery"
    aside-body="Request a private reset link, then return to the catalog in just a few steps."
  >
    <template #aside>A quick way<br />back to your account.</template>
    <template #asideCard>
      <div class="rounded-[18px] bg-white/10 px-8 py-6">
        <p class="text-sm font-bold">Designed for your privacy</p>
        <p class="mt-3 text-sm text-white/80">We never reveal whether an email is registered.</p>
        <p class="mt-2 text-sm text-white/80">Reset links expire 5 minutes after request.</p>
      </div>
    </template>
    <template #asideFoot>Short-lived links · Neutral responses · Secure recovery</template>
    <form v-if="!done" class="mt-8 space-y-4" @submit="onSubmit">
      <div>
        <Label for="email">Email address</Label>
        <Input id="email" v-model="email" v-bind="emailAttrs" type="email" class="mt-2 h-13.5" placeholder="you@example.com" />
        <p v-if="errors.email" class="mt-1 text-sm text-destructive">{{ errors.email }}</p>
      </div>
      <Button type="submit" class="h-14 w-full text-base font-bold">Send reset link</Button>
    </form>
    <div class="mt-6 rounded-xl border border-[#b8ddc8] bg-[#e8f6ee] px-5 py-4">
      <div class="flex items-center gap-3">
        <span class="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-white">✓</span>
        <p class="text-sm font-bold text-primary">Check your inbox</p>
      </div>
      <p class="mt-3 text-xs text-muted-foreground">{{ forgotPasswordSuccessCopy }}</p>
      <p class="mt-1 text-xs text-muted-foreground">This message is always the same.</p>
      <p class="mt-3 text-xs font-bold">The link expires after 5 minutes.</p>
    </div>
    <div class="mt-8 border-t" />
    <p class="mt-6 text-center">
      <RouterLink class="text-sm font-bold text-primary" to="/login">← Back to login</RouterLink>
    </p>
    <p class="mt-8 text-center text-xs text-muted-foreground">Did not request this? You can safely ignore it.</p>
  </AuthSplitLayout>
</template>
