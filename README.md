# Chronos Royale — Luxury Watch Website

A premium, fully responsive luxury watch e-commerce website with Node.js backend.

---

## Project Structure

```
chronos-royale/
├── index.html      ← Frontend (self-contained, works offline too)
├── server.js       ← Node.js + Express REST API backend
├── package.json    ← Dependencies
└── README.md
```

---

## Frontend (index.html)

Open `index.html` directly in any browser — it works completely standalone with a built-in mock data layer.

**What's included:**
- Animated hero with parallax + particle canvas
- Gold marquee strip
- Animated statistics counters
- Filterable watch collections grid (6 pieces)
- Interactive watch detail switcher with full specs
- Craftsmanship section with hover image effects
- Photo gallery with lightbox (keyboard-navigable)
- Custom watch configurator (dial / strap / case)
- Testimonials from collectors
- Private consultation contact form
- Newsletter signup
- Slide-in shopping cart panel
- Toast notification system
- Fully responsive (mobile → 4K)
- Keyboard accessible + reduced-motion support

---

## Backend (server.js)

### Setup

```bash
npm install
npm start          # production
npm run dev        # auto-reload with nodemon
```

Runs on **http://localhost:3001**

### Activate backend in frontend

In `index.html`, find:
```js
const BASE_URL = '';
```
Change to:
```js
const BASE_URL = 'http://localhost:3001';
```

### API Endpoints

| Method | Path                        | Description                      |
|--------|-----------------------------|----------------------------------|
| GET    | `/api/collections`          | All watches (filter by ?category)|
| GET    | `/api/collections/:id`      | Single watch + full specs        |
| GET    | `/api/testimonials`         | Testimonials                     |
| GET    | `/api/cart`                 | Get cart (session header)        |
| POST   | `/api/cart`                 | Add item to cart                 |
| DELETE | `/api/cart/:itemId`         | Remove item from cart            |
| POST   | `/api/enquiry`              | Submit contact/enquiry form      |
| POST   | `/api/newsletter`           | Newsletter subscription          |
| POST   | `/api/customize`            | Save watch configuration         |
| GET    | `/api/health`               | Health check                     |

All POST requests and cart operations require the `x-session-id` header.

### Production Notes

- Swap in-memory stores (`Map`, `Set`, arrays) for MongoDB / PostgreSQL
- Add `nodemailer` or SendGrid in the `/api/enquiry` handler to send real emails
- Deploy behind HTTPS (Nginx, Caddy, or a PaaS like Railway / Render)
- Use `express-session` or JWT for real session management

---

## Customization

All design tokens (colors, fonts, spacing) are in the `:root` CSS block at the top of `index.html`.
Watch catalogue data lives in `WATCH_CATALOGUE` inside the `<script>` block — mirror changes to `server.js` for backend consistency.