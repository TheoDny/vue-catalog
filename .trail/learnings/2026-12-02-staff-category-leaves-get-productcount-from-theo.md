---
title: Staff category leaves get productCount from the API list payload
author: Theo
date: 2026-12-02
branch: develop
id: l-0eada02e
scope: repo
status: active
src: agent
touches:
  - src/layouts/StaffLayout.vue
---

## Decided
- `GET /staff/categories` includes `productCount` on every tree node. Only level-3 leaves are non-zero because products attach only to leaves.

## Tried and ruled out
- Counting products in Vue: the staff tree already renders `node.productCount` (and uses it to block delete). Missing numbers were the Java list payload omitting the field.

## Watch out
- Restart the Spring app after this change; Vite HMR does not pick up the API.

In the code:
- `StaffCategoryService.buildTree` puts `productCount` from `ProductRepository.countGroupedByCategoryId`
- Vue: `StaffCategoryTreeNode.vue` and `StaffCategoriesView.vue`
