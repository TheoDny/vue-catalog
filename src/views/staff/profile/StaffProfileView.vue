<script setup lang="ts">
import { deleteMePhoto, patchMe, patchPassword } from '@/api/account'
import SessionList from '@/components/account/SessionList.vue'
import StaffAvatar from '@/components/staff/StaffAvatar.vue'
import StaffPhotoCropDialog from '@/components/staff/StaffPhotoCropDialog.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import StaffLayout from '@/layouts/StaffLayout.vue'
import {
    isAllowedStaffPhoto,
    shouldReloadMeOnConflict,
    staffIdentityFields,
    staffNamePatch,
    staffPasswordSchema,
} from '@/lib/staff/profile/staffProfile'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { computed, ref, watch } from 'vue'
import { z } from 'zod'

const session = useSessionStore()
const identity = computed(() => (session.me ? staffIdentityFields(session.me) : null))
const cropOpen = ref(false)
const cropSrc = ref('')
const photoError = ref('')
const sessionError = ref('')

function onPhotoFile(event: Event): void {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (!isAllowedStaffPhoto(file)) {
    photoError.value = 'JPEG, PNG or WebP only.'
    return
  }
  photoError.value = ''
  cropSrc.value = URL.createObjectURL(file)
  cropOpen.value = true
}

async function removePhoto(): Promise<void> {
  try {
    await deleteMePhoto()
    await session.load()
    toastSuccess('profile-updated')
  } catch (cause) {
    toastFailure(cause, 'Unable to remove photo.')
  }
}

const profileSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
})
const profile = useForm({ validationSchema: toTypedSchema(profileSchema) })
watch(
  () => session.me,
  (me) => {
    if (me) profile.setValues({ firstName: me.firstName, lastName: me.lastName })
  },
  { immediate: true },
)

const password = useForm({
  validationSchema: toTypedSchema(staffPasswordSchema),
  initialValues: { currentPassword: '', password: '', passwordConfirmation: '' },
})
const savePassword = password.handleSubmit(async (values) => {
  try {
    await patchPassword(values)
    toastSuccess('password-updated')
  } catch (cause) {
    toastFailure(cause, 'Unable to update password.')
  }
})

const saveProfile = profile.handleSubmit(async (values) => {
  if (!session.me) return
  try {
    await patchMe(staffNamePatch(session.me, values.firstName, values.lastName))
    await session.load()
    toastSuccess('profile-updated')
  } catch (error) {
    if (shouldReloadMeOnConflict(error)) {
      await session.load()
    }
    toastFailure(error, 'Unable to update profile.')
  }
})
</script>

<template>
  <StaffLayout>
    <h1 class="text-3xl font-bold">Staff profile</h1>
    <p class="mt-2 text-sm text-muted-foreground">Manage personal information, password, and active sessions</p>
    <div class="mt-5 grid gap-4 md:grid-cols-2">
      <section class="rounded-xl border bg-card p-6">
        <h2 class="text-xl font-bold text-nowrap">Personal information</h2>
        <form class="flex flex-col" @submit="saveProfile">
          <div class="mt-4 flex items-center gap-4">
            <StaffAvatar
              :photo-url="session.me?.photoUrl"
              :first-name="session.me?.firstName"
              :last-name="session.me?.lastName"
              size-class="size-16 text-xl"
            />
            <div>
              <Label class="inline-flex h-10 cursor-pointer items-center whitespace-nowrap rounded-md border bg-card px-4 text-sm font-bold">
                Change photo
                <input class="sr-only" type="file" accept="image/jpeg,image/png,image/webp" @change="onPhotoFile" />
              </Label>
              <p class="mt-2 text-xs text-muted-foreground">JPEG, PNG or WebP · cropped to 256 × 256</p>
              <Button
                v-if="session.me?.photoUrl"
                class="mt-1 h-auto px-0 text-xs font-bold text-muted-foreground"
                variant="ghost"
                size="sm"
                type="button"
                @click="removePhoto"
              >
                Remove
              </Button>
              <p v-if="photoError" class="mt-1 text-sm text-destructive">{{ photoError }}</p>
            </div>
          </div>
          <div class="mt-5 grid grid-cols-2 gap-3">
            <div>
              <Label for="staff-first-name" class="text-xs font-bold">FIRST NAME</Label>
              <Input id="staff-first-name" v-model="profile.values.firstName" class="mt-2 h-10" />
            </div>
            <div>
              <Label for="staff-last-name" class="text-xs font-bold">LAST NAME</Label>
              <Input id="staff-last-name" v-model="profile.values.lastName" class="mt-2 h-10" />
            </div>
          </div>
          <template v-if="identity">
            <Label class="mt-4 text-xs font-bold">EMAIL — READ ONLY</Label>
            <p class="mt-2 flex h-10 items-center rounded-lg border bg-muted/40 px-3 text-sm text-muted-foreground">
              {{ identity.email }}
            </p>
            <Label class="mt-4 text-xs font-bold">ROLE — READ ONLY</Label>
            <p class="mt-2 flex h-10 items-center rounded-lg border bg-muted/40 px-3 text-sm text-muted-foreground">
              {{ identity.role }}
            </p>
          </template>
          <Button class="mt-6 ml-auto h-10 font-bold" type="submit">Save information</Button>
        </form>
      </section>
      <section class="rounded-xl border bg-card p-6">
        <h2 class="text-xl font-bold">Change password</h2>
        <form class="flex flex-col" @submit="savePassword">
          <Label for="staff-current-password" class="mt-5 text-xs font-bold">CURRENT PASSWORD</Label>
          <Input
            id="staff-current-password"
            v-model="password.values.currentPassword"
            class="mt-2 h-10"
            type="password"
            autocomplete="current-password"
          />
          <p v-if="password.submitCount.value && password.errors.value.currentPassword" class="mt-1 text-sm text-destructive">
            {{ password.errors.value.currentPassword }}
          </p>
          <Label for="staff-new-password" class="mt-4 text-xs font-bold">NEW PASSWORD</Label>
          <Input
            id="staff-new-password"
            v-model="password.values.password"
            class="mt-2 h-10"
            type="password"
            autocomplete="new-password"
          />
          <p v-if="password.submitCount.value && password.errors.value.password" class="mt-1 text-sm text-destructive">
            {{ password.errors.value.password }}
          </p>
          <Label for="staff-confirm-password" class="mt-4 text-xs font-bold">CONFIRM NEW PASSWORD</Label>
          <Input
            id="staff-confirm-password"
            v-model="password.values.passwordConfirmation"
            class="mt-2 h-10"
            type="password"
            autocomplete="new-password"
          />
          <p v-if="password.submitCount.value && password.errors.value.passwordConfirmation" class="mt-2 text-sm text-destructive">
            {{ password.errors.value.passwordConfirmation }}
          </p>
          <Button class="mt-6 ml-auto h-10 font-bold" type="submit">Update password</Button>
        </form>
      </section>
    </div>
    <section class="mt-4 rounded-xl border bg-card p-6">
      <h2 class="text-xl font-bold">Active sessions</h2>
      <p class="mt-2 text-xs text-muted-foreground">
        Review connected devices. The current session can only be ended with Log out.
      </p>
      <p v-if="sessionError" class="mt-2 text-sm text-destructive">{{ sessionError }}</p>
      <SessionList v-model:error="sessionError" layout="table" class="mt-5" />
    </section>
    <StaffPhotoCropDialog v-model:open="cropOpen" v-model:src="cropSrc" />
  </StaffLayout>
</template>
