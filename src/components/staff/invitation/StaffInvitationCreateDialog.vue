<script setup lang="ts">
import { staffMutate } from '@/api/staff'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { inviteCreateError } from '@/lib/staff/invitation/staffInvitations'
import { invitationRoles } from '@/lib/staff/role/staffRoleToggle'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'
import { computed, ref, watch } from 'vue'

/** Create-invitation form (`POST /staff/invitations`). Resets when opened. */
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ saved: [] }>()

const session = useSessionStore()
const email = ref('')
const role = ref<'EMPLOYEE' | 'MANAGER'>('EMPLOYEE')
const createError = ref<string | null>(null)
const roles = computed(() => invitationRoles(session.me?.role ?? 'EMPLOYEE'))

watch(open, (isOpen) => {
  if (!isOpen) return
  createError.value = null
  email.value = ''
  role.value = 'EMPLOYEE'
})

async function invite(): Promise<void> {
  createError.value = null
  try {
    await staffMutate('/staff/invitations', 'POST', { email: email.value, role: role.value })
    toastSuccess('invitation-sent')
    open.value = false
    emit('saved')
  } catch (cause) {
    createError.value = inviteCreateError(cause)
    toastFailure(cause, createError.value)
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle class="text-lg font-bold">New invitation</DialogTitle>
        <DialogDescription>
          The invitee sets password, names, and optional photo. Guest-order emails are allowed.
        </DialogDescription>
      </DialogHeader>
      <form class="grid gap-3" @submit.prevent="invite">
        <p v-if="createError" class="text-sm text-destructive">{{ createError }}</p>
        <div>
          <Label for="invite-email">Email</Label>
          <Input id="invite-email" v-model="email" class="mt-1 h-10" type="email" required placeholder="staff@example.com" />
        </div>
        <div v-if="roles.length > 1">
          <Label for="invite-role">Role</Label>
          <Select v-model="role">
            <SelectTrigger id="invite-role" class="mt-1 h-10 w-full rounded-md">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectGroup>
                <SelectItem v-for="item in roles" :key="item" :value="item">{{ item }}</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter class="mt-2">
          <Button variant="outline" type="button" @click="open = false">Cancel</Button>
          <Button class="font-bold" type="submit">Send invitation</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
