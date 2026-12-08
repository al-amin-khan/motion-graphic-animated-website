# 5. Shop context is split across two files

## Context

Fast Refresh only preserves state when a module exports React components. A file
that exports both a context object and a provider makes Vite remount the whole tree
on every edit, which drops the selected variant and cart count during development.

## Decision

`src/context/shop-context.ts` owns the context object and the `useShop` hook.
`src/context/shop.tsx` exports only the `ShopProvider` component. Pure cart and
storage logic live in `src/lib/`, so the provider stays a thin wrapper.

## Consequences

Editing the provider no longer remounts the tree, and the pure logic can be unit
tested without rendering React. The cost is one extra module and a naming convention
(`-context.ts` for the contract, `.tsx` for the provider) that contributors have to
follow for any future context.
