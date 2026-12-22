# Chocodew Premium — Project and Interview Guide

## 1. Explain it simply

Chocodew Premium is a bilingual digital menu for a bakeshop. Customers can browse menu categories, search for products, choose sizes/options, save favourites and prepare an order list to show a waiter. The app is designed to work well on phones as well as desktop screens.

The order list is a customer-side helper. This version does not submit the order to a server, process a payment or confirm that a product is available.

Interview introduction:

> “I built a mobile-first digital menu for a bakeshop using React, TypeScript and Vite. The menu catalogue is maintained as structured data. The interface supports English/Telugu display, search, category navigation, item options, favourites and a waiter-facing order summary. I used browser storage for local customer preferences and state, and configured Cloudflare Pages-compatible static hosting.”

## 2. Technology stack

| Technology | Role |
| --- | --- |
| React 19 | Component-based UI |
| TypeScript | Menu data types and build-time checking |
| Vite | Development server and production bundling |
| lucide-react | Interface icons |
| CSS | Brand styling, responsive layout and interaction presentation |
| Browser storage | Local favourites and preference persistence |
| Cloudflare Pages | Static hosting with headers and SPA fallback |
| GitHub Actions | Build verification |

There is no backend/database or payment integration described in the current README.

## 3. Customer workflow

1. Customer opens the digital menu from a QR destination/link.
2. The React application renders the home/menu experience.
3. The customer browses categories or searches item names.
4. English/Telugu display helpers provide the selected language presentation.
5. The customer opens an item, chooses an available size/price option and adds it to the local order list.
6. Favourites can be saved in browser storage.
7. The customer opens the order summary and shows it to the waiter to place the order in person.
8. The website does not send the order to a restaurant POS or process payment.

## 4. Repository structure and implementation notes

- `src/main.tsx`: React application entry point.
- `src/data/menu.ts`: typed category/item records, price options and English/Telugu display helpers.
- `src/styles.css`: primary React application styles.
- `public/`: static brand assets, images, site manifest, redirects/headers and supporting CSS/JavaScript.
- `index.html`: app mount point and static asset/script loading.
- `vite.config.ts`, `tsconfig.json`, `package.json`: build and dependency configuration.

An implementation detail worth understanding before extending the app: the HTML entry point currently loads a sizeable set of additional CSS and browser scripts alongside the React entry point. These files provide compatibility fixes, navigation, cart synchronization, favourites, feedback, search suggestions and image resilience. Some behavior is therefore distributed across React and legacy/auxiliary DOM scripts.

This is important technical debt, not something to hide. A careful future refactor should consolidate duplicate CSS overrides and migrate behavior into React components/hooks in small tested steps. Do not delete a patch file merely because its name looks temporary; first verify what it changes in the rendered app.

## 5. Run and build

```bash
npm install
npm run dev
npm run build
```

Cloudflare Pages should serve the generated Vite output directory and use the repository's redirect/header files. Review the latest build workflow before deploying.

## 6. Interview questions

**Why use structured menu data?**  
It separates business records from rendering and gives every item a stable ID and consistent price/variant information.

**How does a customer choose an item size?**  
The menu item may include variant options with labels and prices. The interface lets the customer choose one before adding it to the local order summary.

**How do favourites persist?**  
The browser stores the user's selection locally. It is not an account-level sync, so it does not automatically follow the customer to another device.

**Does the waiter-ready list mean an online order?**  
No. It is a local list the customer shows to a waiter. No server/POS integration or payment is performed.

**What does the auxiliary script architecture mean?**  
Some UI behaviors are implemented in scripts loaded by `index.html` rather than entirely inside React. This can create multiple sources of state and event ownership, so it is a refactor candidate.

**What would you improve next?**  
Move DOM scripts into typed React hooks/components, consolidate CSS layers, add unit tests for cart totals/variants/favourites, add content validation, and measure mobile performance.

## 7. Suggested interview walkthrough

1. Open the menu on a mobile viewport.
2. Switch English/Telugu and search for an item.
3. Open item details and choose a price option.
4. Add it to the order list and show the waiter view.
5. Toggle a favourite and refresh to explain local persistence.
6. Open the menu data file and explain its structure.
7. Explain the static deployment and the absence of backend order/payment processing.
8. Mention the CSS/script consolidation plan as a maintainability improvement.

## 8. Honest limitations

This is a static digital menu and local selection experience. It does not process transactions or send orders to a server. Favourites and order data are not user-account cloud data. Some UI behavior currently relies on auxiliary browser scripts and many CSS override files; a controlled consolidation is a worthwhile follow-up.
