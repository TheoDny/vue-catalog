<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getStaffProducts } from '@/api/staff'
import StaffLayout from '@/layouts/StaffLayout.vue'
import { PageSkeleton } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const products = useQuery({ queryKey: ['staff-products'], queryFn: () => getStaffProducts() })
</script>

<template>
  <StaffLayout>
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Stock</h1>
      <Button as-child><RouterLink to="/staff/products/new">New product</RouterLink></Button>
    </div>
    <PageSkeleton v-if="products.isPending" class="mt-6" variant="table" />
    <Table v-else class="mt-6">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>SKU</TableHead>
          <TableHead>Stock</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="item in products.data?.items ?? []" :key="String(item.id)">
          <TableCell>{{ item.name }}</TableCell>
          <TableCell>{{ item.sku }}</TableCell>
          <TableCell>{{ item.stockQuantity }}</TableCell>
          <TableCell>
            <RouterLink :to="`/staff/products/${item.id}`">Edit</RouterLink>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </StaffLayout>
</template>
