<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { ref, watch } from 'vue'
import { z } from 'zod'
import { deleteMePhoto, patchMe, patchPassword } from '@/api/account'
import SessionList from '@/components/account/SessionList.vue'
import StaffAvatar from '@/components/staff/StaffAvatar.vue'
import StaffPhotoCropDialog from '@/components/staff/StaffPhotoCropDialog.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  isAllowedStaffPhoto,
  shouldReloadMeOnConflict,
  staffCanEditEmail,
  staffIdentityFields,
  staffNamePatch,
  staffPasswordSchema,
} from '@/lib/staffProfile'
import { toastSuccess } from '@/lib/toasts'
import StaffLayout from '@/layouts/StaffLayout.vue'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const identity = () => (session.me ? staffIdentityFields(session.me) : null)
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
  await deleteMePhoto()
  await session.load()
  toastSuccess('saved')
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

const password = useForm({ validationSchema: toTypedSchema(staffPasswordSchema) })
const savePassword = password.handleSubmit(async (values) => {
  await patchPassword(values)
  toastSuccess('saved')
})

const saveProfile = profile.handleSubmit(async (values) => {
  if (!session.me) return
  try {
    await patchMe(staffNamePatch(session.me, values.firstName, values.lastName))
    await session.load()
    toastSuccess('saved')
  } catch (error) {
    if (shouldReloadMeOnConflict(error)) {
      await session.load()
    }
    throw error
  }
})
</script>

<template>
  <StaffLayout>
    <h1 class="text-3xl font-bold">Staff profile</h1>
    <p class="mt-2 text-sm text-muted-foreground">Manage personal information, password, and active sessions</p>
    <div class="mt-6 grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Personal information</CardTitle>
        </CardHeader>
        <CardContent>
          <form class="space-y-4" @submit="saveProfile">
            <div class="flex items-center gap-4">
              <StaffAvatar
                :photo-url="session.me?.photoUrl"
                :first-name="session.me?.firstName"
                :last-name="session.me?.lastName"
                size-class="size-16 text-xl"
              />
              <div>
                <Label class="h-10 cursor-pointer rounded-md border px-4 py-2 text-sm font-bold">
                  Change photo
                  <input class="sr-only" type="file" accept="image/jpeg,image/png,image/webp" @change="onPhotoFile" />
                </Label>
                <p class="mt-2 text-[11px] text-muted-foreground">JPEG, PNG or WebP · cropped to 256 × 256</p>
                <Button v-if="session.me?.photoUrl" class="mt-2" variant="ghost" size="sm" type="button" @click="removePhoto">
                  Remove
                </Button>
                <p v-if="photoError" class="mt-1 text-sm text-destructive">{{ photoError }}</p>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <Label>First name</Label>
                <Input v-model="profile.values.firstName" class="mt-2" />
              </div>
              <div>
                <Label>Last name</Label>
                <Input v-model="profile.values.lastName" class="mt-2" />
              </div>
            </div>
            <div v-if="identity()">
              <p class="text-xs font-bold">EMAIL — READ ONLY</p>
              <p class="mt-2 flex h-10 items-center rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground">
                {{ identity()?.email }}
              </p>
              <p class="mt-4 text-xs font-bold">ROLE — READ ONLY</p>
              <p class="mt-2 flex h-10 items-center rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground">
                {{ identity()?.role }}
              </p>
            </div>
            <p v-if="!staffCanEditEmail()" class="text-xs text-muted-foreground">
              Staff email is set at invitation and cannot be changed here.
            </p>
            <Button class="ml-auto block" type="submit">Save information</Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <CardContent>
          <form class="space-y-3" @submit="savePassword">
            <Input v-model="password.values.currentPassword" type="password" placeholder="Current password" />
            <Input v-model="password.values.password" type="password" placeholder="New password" />
            <Input v-model="password.values.passwordConfirmation" type="password" placeholder="Confirm new password" />
            <p v-if="password.errors.value.passwordConfirmation" class="text-sm text-destructive">
              {{ password.errors.value.passwordConfirmation }}
            </p>
            <Button class="ml-auto block" type="submit">Update password</Button>
          </form>
        </CardContent>
      </Card>
    </div>
    <Card class="mt-4">
      <CardHeader>
        <CardTitle>Active sessions</CardTitle>
      </CardHeader>
      <CardContent>
        <p class="text-xs text-muted-foreground">
          Review connected devices. The current session can only be ended with Log out.
        </p>
        <p v-if="sessionError" class="mt-2 text-sm text-destructive">{{ sessionError }}</p>
        <SessionList v-model:error="sessionError" class="mt-4" />
      </CardContent>
    </Card>
    <StaffPhotoCropDialog v-model:open="cropOpen" v-model:src="cropSrc" />
  </StaffLayout>
</template>
