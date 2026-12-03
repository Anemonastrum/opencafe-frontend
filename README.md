# OpenCafe admin frontend

Adapted from Anemonastrum/mailarchive-frontend. Admin and cashier workspaces share template cards, controls, responsive shell and browser-local light/dark accent presets; scrollbar handles hidden without disabling scrolling.

```sh
npm ci
npm run dev
npm run build
```

Open http://localhost:5173. Backend must use `APP_ORIGIN=http://localhost:5173` for browser authentication. Vite proxies same-origin `/api` to `API_PROXY_TARGET` (default `http://127.0.0.1:3000`). Production needs same-origin HTTPS reverse proxy for `/api`; images use backend's separate image origin/listener. Never expose server secrets as Vite environment variables.

Admin modules: dashboard, sales reports with CSV/XLSX export, categories, products, cafe/tax/receipt settings, cashier lifecycle/password resets, own profile/password, and order/payment/receipt oversight. No admin checkout or order creation.

Cashier workspace: POS, own orders/receipts, profile/password, read-only Products/Categories and Settings. Cafe settings are disabled for cashiers; appearance settings remain usable.

Verification uses isolated API fixtures, not real charges. The `tests/`, `test/`, `docs/` and `.superpowers/` directories are intentionally local-only and ignored; fresh clones do not include those checks or evidence. `npm test` requires the local test files.

Backend contract pinned to `69f4115ff8e2dccd6415ec77c887255e1367b2db`. Catalog/Cafe writes remain ADMIN-only. Fresh CASH/QRIS requests include backend-issued `checkoutVersion`; identical `requestId` recovery precedes freshness checks. Tokens only in memory; refresh cookie HttpOnly. Native Web Locks serialize cookie mutations across tabs on supported secure-context browsers; without Web Locks use one tab to avoid refresh-token rotation races.
