# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node/Express POS, inventory, Khata, and GST application. `server.js` mounts API routes and serves `public/`. Keep HTTP handlers in `routes/` (`products.js`, `orders.js`, `customers.js`, `reports.js`) and business logic in `lib/`. `config.js` holds shop, tax, inventory, and coupon settings. `data/db.json` is the file-backed datastore; treat it as production-like sample data. Browser assets live in `public/` (`index.html`, `js/app.js`, `css/style.css`). Tests live in `test/`.

## Build, Test, and Development Commands

- `npm install` installs the declared Express and body-parser dependencies.
- `npm start` runs `node server.js` and serves the app on `http://localhost:3000` unless `PORT` is set.
- `node --test` runs the built-in Node test suite.

## Coding Style & Naming Conventions

Use the existing ES5 CommonJS style: `var`, `require()`, and `module.exports`; avoid introducing a new module system in a narrow change. Use two-space indentation, single quotes, semicolons, and lower-case file names. Name helper exports with lower camel case, such as `computeTotals`, `chargeOrderToKhata`, and `getGstReconciliation`. Keep route files thin: validate and resolve request data there, and move reusable calculations into `lib/`.

## Testing Guidelines

Add focused tests for every behavior change. Name test files after the module under test (for example, `test/invoice.test.js`). Cover valid and invalid inputs, money rounding, HSN tax rates, coupon caps, stock boundaries, and cancellation/Khata reversals. Keep tests in memory where possible; do not modify `data/db.json` merely to exercise a feature.

## Commit & Pull Request Guidelines

Use short, lower-case, descriptive subjects, such as `fix invoice GST parity` or `add invoice regression tests`. Keep each commit focused. Pull requests should state the behavior changed, affected routes/modules, verification, and any data/configuration impact. Include screenshots for `public/` UI changes and call out changes that affect invoice totals, tax, inventory, or customer balances.

## Security & Data Handling

Do not commit credentials or real customer data. Set `SHOPLEDGER_ADMIN_KEY` in the deployment environment before enabling `/api/admin/export`; the endpoint is disabled when it is absent and requires the `x-admin-key` request header. Treat `data/db.json` as sensitive and do not expose customer details or financial records in logs, screenshots, or review comments.
