# Chocodew Premium

Premium, mobile-first digital menu for **Chocodew — The Bakeshop**.

## Included
- Premium chocolate, caramel and cream visual system inspired by the supplied Chocodew branding
- CSS-only Chocodew wordmark treatment; the brand name is never translated
- Full menu categories and dish names from the supplied menu artwork
- **English ↔ తెలుగు language switcher** — dish/item/category content switches to Telugu phonetic script while the brand stays unchanged
- Telugu-friendly typography with Noto Sans Telugu
- Fast menu search with Ctrl/Cmd + K
- Search works with English names and Telugu phonetic forms
- Sticky, horizontally scrollable category navigation
- App-style mobile navigation: **Home · Menu · My Order · Favourites · More**
- Premium mobile home/hero treatment inspired by the supplied reference UI
- Dish detail modal with size/option price selection
- Favourites stored locally on the device
- Expected preparation-time ranges shown on dishes
- **My Order / Add to my order list** with quantities and estimated total
- Waiter-ready order view: customers can show the selected list to the waiter at the table
- No online checkout, online payment or automatic order submission
- Mobile-first fixed order bar for quick access on small screens
- Restaurant contact details, social links, map link and direct support call button
- Responsive layouts for phone, tablet and desktop
- Safe-area support for modern mobile browsers
- Reduced-motion accessibility support and keyboard-friendly controls
- Cloudflare Pages `_headers` and SPA `_redirects`
- GitHub Actions production-build verification on pushes and pull requests
- Static Vite + React architecture suitable for Cloudflare Pages

## Restaurant details

**Address:** 3-1-45, Undi Road, Balusumoodi, Somavaram, Bhimavaram, Andhra Pradesh 534202.

**Landmarks:** Directly beside Krishna Hospital and near Bombay Sweets.

**Restaurant:** +91 88862 33333  
**Email:** chocodew@outlook.com  
**Facebook:** https://www.facebook.com/chocodew.in/  
**Instagram:** https://www.instagram.com/chocodew_bvrm/  
**Customer support:** +91 89855 79991

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Deployment notes

The project is a client-side Vite application. Cloudflare Pages can serve the generated `dist` directory, with `public/_redirects` preserving SPA navigation and `public/_headers` providing cache/security defaults.

## Project and interview walkthrough

For the customer journey, menu model, React/static architecture, auxiliary script structure and interview questions, see [docs/INTERVIEW_GUIDE.md](docs/INTERVIEW_GUIDE.md).
