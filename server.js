/**
 * CHRONOS ROYALE — Backend Server
 * Node.js + Express REST API
 *
 * Run:  npm install express cors nodemailer
 *       node server.js
 *
 * Endpoints:
 *  GET  /api/collections          — all watches
 *  GET  /api/collections/:id      — single watch
 *  POST /api/cart                 — add to cart (session-based)
 *  GET  /api/cart                 — get cart
 *  DELETE /api/cart/:id           — remove item
 *  POST /api/enquiry              — enquiry / contact form
 *  POST /api/newsletter           — newsletter signup
 *  POST /api/customize            — save custom config
 *  GET  /api/testimonials         — testimonials
 */

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;

// CORS_ORIGIN can be set to your deployed frontend's origin in production.
// Defaults to allow-all for local development only.
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: '100kb' }));

/* ─── In-memory stores (swap for MongoDB / PostgreSQL in production) ─── */
const carts = new Map();           // sessionId → [ { watchId, qty, customConfig } ]
const enquiries = [];
const subscribers = new Set();
const customOrders = [];

/* ─── Watch catalogue ─── */
const collections = [
    {
        id: 'classic-gold',
        category: 'classic',
        badge: 'Bestseller',
        name: 'Classic Gold Edition',
        price: 18500,
        currency: 'USD',
        image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&q=85',
        thumbnail: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600&q=80',
        description: 'An icon of refined taste. 18K rose gold case with a hand-stitched alligator strap.',
        specs: {
            movement: 'Caliber CR-88 Automatic',
            case: '18K Rose Gold',
            diameter: '42mm',
            water: '50m / 5 ATM',
            power: '72 Hours',
            crystal: 'Sapphire Anti-reflective',
            strap: 'Hand-stitched Alligator',
        },
    },
    {
        id: 'ocean-diver',
        category: 'diver',
        badge: null,
        name: 'Ocean Diver',
        price: 12900,
        currency: 'USD',
        image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&q=85',
        thumbnail: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600&q=80',
        description: 'Engineered for the abyss. 300m water resistance with a unidirectional ceramic bezel.',
        specs: {
            movement: 'Caliber CR-300 Automatic',
            case: 'Grade 5 Titanium',
            diameter: '44mm',
            water: '300m / 30 ATM',
            power: '60 Hours',
            crystal: 'Sapphire Domed',
            strap: 'Rubber & Steel Clasp',
        },
    },
    {
        id: 'royal-chronograph',
        category: 'chronograph',
        badge: 'New',
        name: 'Royal Chronograph',
        price: 24200,
        currency: 'USD',
        image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&q=85',
        thumbnail: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=600&q=80',
        description: 'Precision timing meets regal aesthetics. Column-wheel flyback chronograph.',
        specs: {
            movement: 'Caliber CR-C01 Flyback',
            case: '18K White Gold',
            diameter: '41mm',
            water: '100m / 10 ATM',
            power: '68 Hours',
            crystal: 'Double-curved Sapphire',
            strap: 'Satin-brushed Bracelet',
        },
    },
    {
        id: 'heritage',
        category: 'heritage',
        badge: null,
        name: 'Heritage Collection',
        price: 31000,
        currency: 'USD',
        image: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=800&q=85',
        thumbnail: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=600&q=80',
        description: 'A tribute to our founding legacy. Enamel dial with hand-engraved movement bridges.',
        specs: {
            movement: 'Caliber CR-1887 Manual',
            case: 'Platinum 950',
            diameter: '38mm',
            water: '30m / 3 ATM',
            power: '90 Hours',
            crystal: 'Box Sapphire',
            strap: 'Lizard-grain Leather',
        },
    },
    {
        id: 'midnight-tourbillon',
        category: 'classic',
        badge: 'Limited',
        name: 'Midnight Tourbillon',
        price: 89000,
        currency: 'USD',
        image: 'https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800&q=85',
        thumbnail: 'https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=600&q=80',
        description: 'A flying tourbillon set against a deep onyx dial scattered with meteorite dust.',
        specs: {
            movement: 'Caliber CR-T01 Tourbillon',
            case: '18K Black Gold',
            diameter: '43mm',
            water: '30m / 3 ATM',
            power: '120 Hours',
            crystal: 'Anti-reflective Sapphire',
            strap: 'Hand-stitched Ostrich',
        },
    },
    {
        id: 'perpetual-calendar',
        category: 'heritage',
        badge: null,
        name: 'Perpetual Calendar',
        price: 47500,
        currency: 'USD',
        image: 'https://images.unsplash.com/photo-1540350394557-8d14678e7f91?w=800&q=85',
        thumbnail: 'https://images.unsplash.com/photo-1540350394557-8d14678e7f91?w=600&q=80',
        description: 'A horological marvel that accounts for every leap year until 2100.',
        specs: {
            movement: 'Caliber CR-PC5 Automatic',
            case: '18K Rose Gold',
            diameter: '40mm',
            water: '50m / 5 ATM',
            power: '50 Hours',
            crystal: 'Sapphire Anti-reflective',
            strap: 'Crocodile Leather',
        },
    },
];

const testimonials = [
    {
        id: 1,
        name: 'James Whitmore',
        title: 'CEO, Whitmore Capital',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
        quote: 'The Royal Chronograph is an unparalleled statement of precision. I receive compliments every day I wear it.',
        rating: 5,
        watch: 'Royal Chronograph',
    },
    {
        id: 2,
        name: 'Isabella Montero',
        title: 'Art Director, Paris',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80',
        quote: 'The Heritage Collection piece I acquired two years ago has only grown more beautiful. A true heirloom.',
        rating: 5,
        watch: 'Heritage Collection',
    },
    {
        id: 3,
        name: 'Alexander Chen',
        title: 'Architect & Watch Collector',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80',
        quote: 'I own seven luxury timepieces. The Midnight Tourbillon sits in a class entirely its own.',
        rating: 5,
        watch: 'Midnight Tourbillon',
    },
    {
        id: 4,
        name: 'Sophie Laval',
        title: 'Venture Partner, Geneva',
        avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=100&q=80',
        quote: 'The Ocean Diver surprised me with its versatility — elegant enough for a gala, robust enough for diving.',
        rating: 5,
        watch: 'Ocean Diver',
    },
];

/* ─── Helper ─── */
function getOrCreateCart(sessionId) {
    if (!carts.has(sessionId)) carts.set(sessionId, []);
    return carts.get(sessionId);
}

/* ═══════════════════════════════════════════
   ROUTES
══════════════════════════════════════════ */

/** GET /api/collections */
app.get('/api/collections', (req, res) => {
    const { category } = req.query;
    const result = category && category !== 'all'
        ? collections.filter(w => w.category === category)
        : collections;
    res.json({ success: true, data: result, total: result.length });
});

/** GET /api/collections/:id */
app.get('/api/collections/:id', (req, res) => {
    const watch = collections.find(w => w.id === req.params.id);
    if (!watch) return res.status(404).json({ success: false, error: 'Watch not found' });
    res.json({ success: true, data: watch });
});

/** GET /api/testimonials */
app.get('/api/testimonials', (_req, res) => {
    res.json({ success: true, data: testimonials });
});

/* ─── Cart ─── */

/** GET /api/cart  (header: x-session-id) */
app.get('/api/cart', (req, res) => {
    const sessionId = req.headers['x-session-id'] || 'anonymous';
    const cart = getOrCreateCart(sessionId);
    const total = cart.reduce((sum, item) => {
        const watch = collections.find(w => w.id === item.watchId);
        return sum + (watch ? watch.price * item.qty : 0);
    }, 0);
    res.json({ success: true, data: { items: cart, total, count: cart.length } });
});

/** POST /api/cart  body: { watchId, qty?, customConfig? } */
app.post('/api/cart', (req, res) => {
    const sessionId = req.headers['x-session-id'] || 'anonymous';
    const { watchId, customConfig = null } = req.body;
    let { qty = 1 } = req.body;
    qty = Number.isInteger(qty) && qty > 0 ? qty : 1;
    const watch = collections.find(w => w.id === watchId);
    if (!watch) return res.status(404).json({ success: false, error: 'Watch not found' });

    const cart = getOrCreateCart(sessionId);
    const existing = cart.find(i => i.watchId === watchId && !customConfig);
    if (existing && !customConfig) {
        existing.qty += qty;
    } else {
        cart.push({ id: crypto.randomUUID(), watchId, qty, customConfig, addedAt: new Date() });
    }
    res.json({ success: true, data: { items: cart, count: cart.length } });
});

/** DELETE /api/cart/:itemId */
app.delete('/api/cart/:itemId', (req, res) => {
    const sessionId = req.headers['x-session-id'] || 'anonymous';
    const cart = getOrCreateCart(sessionId);
    const idx = cart.findIndex(i => i.id === req.params.itemId);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Item not found' });
    cart.splice(idx, 1);
    res.json({ success: true, data: { items: cart, count: cart.length } });
});

/* ─── Enquiry / Contact ─── */

/** POST /api/enquiry  body: { name, email, phone?, watchId?, message } */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.post('/api/enquiry', (req, res) => {
    let { name, email, phone, watchId, message } = req.body;
    name = (name || '').trim().slice(0, 120);
    email = (email || '').trim().slice(0, 254);
    phone = (phone || '').trim().slice(0, 40);
    message = (message || '').trim().slice(0, 2000);
    if (!name || !EMAIL_RE.test(email) || !message) {
        return res.status(400).json({ success: false, error: 'A valid name, email and message are required' });
    }
    const enquiry = {
        id: crypto.randomUUID(),
        name, email, phone, watchId, message,
        createdAt: new Date(),
        status: 'pending',
    };
    enquiries.push(enquiry);

    // In production: send email via nodemailer / SendGrid here
    console.log('[ENQUIRY]', enquiry);

    res.json({ success: true, message: 'Your enquiry has been received. Our team will contact you within 24 hours.', id: enquiry.id });
});

/* ─── Newsletter ─── */

/** POST /api/newsletter  body: { email } */
app.post('/api/newsletter', (req, res) => {
    const email = (req.body.email || '').trim().slice(0, 254);
    if (!EMAIL_RE.test(email)) {
        return res.status(400).json({ success: false, error: 'Valid email required' });
    }
    if (subscribers.has(email)) {
        return res.json({ success: true, message: 'You are already subscribed.' });
    }
    subscribers.add(email);
    console.log('[NEWSLETTER]', email);
    res.json({ success: true, message: 'Welcome to Chronos Royale. You are now subscribed.' });
});

/* ─── Custom Watch Configuration ─── */

/** POST /api/customize  body: { dial, strap, case, sessionId? } */
app.post('/api/customize', (req, res) => {
    const { dial, strap, case: caseMat, sessionId } = req.body;
    if (!dial || !strap || !caseMat) {
        return res.status(400).json({ success: false, error: 'dial, strap, and case are required' });
    }

    const priceMap = { 'stainless-steel': 14800, 'rose-gold': 22400, 'yellow-gold': 24600 };
    const strapAdj = { 'brown-leather': 0, 'black-leather': 200, 'steel-bracelet': 800 };
    const dialAdj = { silver: 0, black: 300, blue: 500 };

    const base = priceMap[caseMat] ?? 14800;
    const total = base + (strapAdj[strap] ?? 0) + (dialAdj[dial] ?? 0);

    const order = {
        id: crypto.randomUUID(),
        config: { dial, strap, case: caseMat },
        estimatedPrice: total,
        sessionId: sessionId || 'anonymous',
        createdAt: new Date(),
    };
    customOrders.push(order);
    res.json({ success: true, data: order, message: 'Configuration saved. Our advisors will follow up.' });
});

/* ─── Health check ─── */
app.get('/api/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

app.listen(PORT, () => {
    console.log(`\n⌚  Chronos Royale API running → http://localhost:${PORT}\n`);
});

module.exports = app;