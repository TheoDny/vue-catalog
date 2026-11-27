<script setup lang="ts">
import { AccessState, accessCopy } from '@/components/states'
import { Button } from '@/components/ui/button'
</script>

<template>
  <AccessState v-bind="accessCopy.forbidden">
    <template #action>
      <Button as-child>
        <RouterLink to="/catalog">Go to allowed area</RouterLink>
      </Button>
    </template>
  </AccessState>
</template>
