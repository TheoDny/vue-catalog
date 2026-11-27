<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { acceptInvitation, getInvitation } from '@/api/auth'
import { ApiError } from '@/api/errors'
import { AccessState, accessCopy, PageSkeleton } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { emailTakenBanner } from '@/lib/authErrors'
import { invitationPreviewCopy } from '@/lib/invitation'
import { invitationSchema } from '@/schemas/auth'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const banner = ref<string | null>(null)
const token = computed(() => String(route.params.token ?? ''))

const invitationQuery = useQuery({
  queryKey: computed(() => ['invitation', token.value]),
  queryFn: () => getInvitation(token.value),
})

const preview = computed(() =>
  invitationQuery.data.value
    ? invitationPreviewCopy(invitationQuery.data.value.email, invitationQuery.data.value.role)
    : null,
)

const { defineField, handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(invitationSchema),
  initialValues: { email: '', firstName: '', lastName: '', password: '', passwordConfirmation: '' },
})
const [firstName, firstNameAttrs] = defineField('firstName')
const [lastName, lastNameAttrs] = defineField('lastName')
const [password, passwordAttrs] = defineField('password')
const [passwordConfirmation, passwordConfirmationAttrs] = defineField('passwordConfirmation')

const onSubmit = handleSubmit(async (values) => {
  banner.value = null
  try {
    const response = await acceptInvitation(token.value, {
      firstName: values.firstName,
      lastName: values.lastName,
      password: values.password,
      passwordConfirmation: values.passwordConfirmation,
    })
    session.setMe(response.me)
    await router.push('/staff/stock')
  } catch (error) {
    const taken = emailTakenBanner(error)
    banner.value = taken ?? (error instanceof ApiError ? error.message : 'Unable to accept invitation.')
  }
})
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <PageSkeleton v-if="invitationQuery.isPending" class="mx-auto mt-12 max-w-md" />
    <AccessState
      v-else-if="invitationQuery.isError"
      v-bind="accessCopy.notFound"
      description="The 7-day invitation link is invalid. Request a resend from a Manager or Admin."
    />
    <main v-else-if="preview" class="mx-auto mt-12 max-w-md rounded-xl border bg-card p-8">
      <h1 class="text-2xl font-bold">Accept invitation</h1>
      <p class="mt-2 text-sm">Email <span class="font-medium">{{ preview.email }}</span> (read-only)</p>
      <p class="text-sm text-muted-foreground">Role {{ preview.roleLabel }}</p>
      <p v-if="banner" class="mt-4 text-sm text-destructive">{{ banner }}</p>
      <form class="mt-6 space-y-4" @submit="onSubmit">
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
        </div>
        <Button type="submit" class="w-full">Join workspace</Button>
      </form>
    </main>
  </div>
</template>
