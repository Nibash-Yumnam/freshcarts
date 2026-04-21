/**
 * FreshCart Database Layer — lowdb (pure-JS JSON file store)
 * 
 * Uses lowdb v1 (CommonJS compatible, zero native deps).
 * The JSON file lives at ./data/freshcart.json
 * 
 * API mirrors the SQLite layer so all routes work unchanged.
 */

const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const DATA_DIR  = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'freshcart.json');

/** @type {ReturnType<typeof low>} */
let db;

// ─── Auto-increment helpers ────────────────────────────────────────────────────
function nextId(collection) {
    const items = db.get(collection).value();
    if (!items.length) return 1;
    return Math.max(...items.map(i => i.id)) + 1;
}

// ─── Query helpers (mimic SQLite interface) ────────────────────────────────────
const dbProxy = {
    /** Return all matching rows */
    all(collection, predicate = () => true) {
        return db.get(collection).filter(predicate).value();
    },
    /** Return first matching row */
    get(collection, predicate) {
        return db.get(collection).find(predicate).value() || null;
    },
    /** Insert and return the new row (with generated id) */
    insert(collection, data) {
        const row = { ...data, id: nextId(collection) };
        db.get(collection).push(row).write();
        return row;
    },
    /** Update matching rows */
    update(collection, predicate, changes) {
        db.get(collection).filter(predicate).each(item => {
            Object.assign(item, changes);
        }).write();
    },
    /** Delete matching rows, returns change count */
    remove(collection, predicate) {
        const before = db.get(collection).value().length;
        db.get(collection).remove(predicate).write();
        const after = db.get(collection).value().length;
        return before - after;
    }
};

// ─── Init ──────────────────────────────────────────────────────────────────────
async function initDb() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

    const adapter = new FileSync(DATA_FILE);
    db = low(adapter);

    // Set defaults (empty collections)
    db.defaults({
        users:       [],
        products:    [],
        cart:        [],
        wishlist:    [],
        orders:      [],
        order_items: []
    }).write();

    await seedData();
    return dbProxy;
}

// ─── Seed ──────────────────────────────────────────────────────────────────────
async function seedData() {
    const products = db.get('products').value();
    if (products.length > 0) return;

    const seedProducts = [
        {
            name: 'Fresh Apples',           category: 'Fruits',
            price: 160, mrp: 200,           rating: 4.5, reviews: 234,
            image: 'https://i.pinimg.com/736x/a6/30/e4/a630e4a5bab7f2bda48addcf15e80e4e.jpg', stock: 150,
            weights: ['250g', '500g', '1kg'],
            description: 'Crisp and sweet organic apples sourced from Himalayan orchards. Rich in fibre and antioxidants.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Whole Milk',             category: 'Dairy',
            price: 80,  mrp: 95,            rating: 4.3, reviews: 189,
            image: 'https://i.pinimg.com/1200x/f3/1b/3b/f31b3bb81fcf15ef8a76f06bafc39bef.jpg', stock: 200,
            weights: ['250ml', '500ml', '1L'],
            description: 'Fresh whole milk sourced from local farms. Pasteurized and packed with essential calcium and vitamins.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Whole Wheat Bread',      category: 'Bakery',
            price: 50,  mrp: 65,            rating: 4.1, reviews: 312,
            image: 'https://i.pinimg.com/736x/77/ef/7f/77ef7ffe3f4dae2c5651c2bd9e32da28.jpg', stock: 80,
            weights: ['200g', '400g', '800g'],
            description: 'Freshly baked whole wheat bread with no preservatives. Soft, fluffy, full of whole grain goodness.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Avocado',                category: 'Vegetables',
            price: 150, mrp: 190,           rating: 4.6, reviews: 98,
            image: 'https://i.pinimg.com/1200x/c1/6e/c8/c16ec85b80e7b1d25b555ab74401bf96.jpg', stock: 60,
            weights: ['1pc', '3pc', '6pc'],
            description: 'Ripe hass avocados perfect for guacamole, smoothies, and toast. Creamy texture and rich flavour.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Organic Eggs (Dozen)',   category: 'Dairy',
            price: 120, mrp: 150,           rating: 4.7, reviews: 456,
            image: 'https://i.pinimg.com/736x/7c/42/6e/7c426ed40472228a602b1502454d5bdb.jpg', stock: 300,
            weights: ['6pc', '12pc', '30pc'],
            description: 'Farm fresh organic eggs from free-range hens. High protein, natural, ethically sourced.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Carrots',                category: 'Vegetables',
            price: 60,  mrp: 75,            rating: 4.2, reviews: 127,
            image: 'https://i.pinimg.com/736x/16/dc/ac/16dcacbd20daa8d9b66b040dad935487.jpg', stock: 120,
            weights: ['250g', '500g', '1kg'],
            description: 'Crunchy organic carrots rich in beta-carotene. Great for salads, juices, and cooking.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Ripe Bananas',           category: 'Fruits',
            price: 40,  mrp: 55,            rating: 4.4, reviews: 567,
            image: 'https://i.pinimg.com/1200x/17/1a/15/171a15dd091545a9b0c433bacd8ef6c3.jpg', stock: 400,
            weights: ['250g', '500g', '1kg'],
            description: 'A bunch of fresh, sweet yellow bananas. Packed with potassium and natural energy.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Fresh Mangoes',          category: 'Fruits',
            price: 100, mrp: 140,           rating: 4.8, reviews: 723,
            image: 'https://i.pinimg.com/736x/ee/76/8b/ee768beff6e87238cc68d337d7739791.jpg', stock: 90,
            weights: ['250g', '500g', '1kg'],
            description: 'Sweet, juicy, ripe tropical Alphonso mangoes. The king of fruits, handpicked for quality.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Butter Croissants',      category: 'Bakery',
            price: 180, mrp: 220,           rating: 4.5, reviews: 201,
            image: 'https://i.pinimg.com/736x/90/ed/d4/90edd484140c0c3b1ea7619d2f8239f3.jpg', stock: 50,
            weights: ['2pc', '4pc', '6pc'],
            description: 'Fresh, flaky, golden brown croissants made with real French butter. Perfect breakfast treat.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Organic Broccoli',       category: 'Vegetables',
            price: 90,  mrp: 110,           rating: 4.0, reviews: 89,
            image: 'https://i.pinimg.com/736x/13/14/cc/1314cc12f0075528bb4a7e18dae83a2d.jpg', stock: 70,
            weights: ['250g', '500g', '1kg'],
            description: 'Fresh, vibrant green organic broccoli. Superfood packed with vitamins C, K, and fibre.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Premium Chicken Breast', category: 'Meat',
            price: 250, mrp: 300,           rating: 4.8, reviews: 145,
            image: 'images/meat_chicken.png', stock: 100,
            weights: ['500g', '1kg'],
            description: 'Fresh, tender chicken breast fillets. High in protein, perfect for grilling or roasting.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Fresh Orange Juice',     category: 'Beverages',
            price: 120, mrp: 150,           rating: 4.6, reviews: 310,
            image: 'https://i.pinimg.com/736x/7c/40/39/7c4039999bdf105583de5690eadd44090.jpg', stock: 150,
            weights: ['500ml', '1L'],
            description: '100% freshly squeezed orange juice with no added sugar. Packed with Vitamin C.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Creamy Ice Cream',       category: 'Frozen',
            price: 150,  mrp: 199,          rating: 4.8, reviews: 512,
            image: 'https://i.pinimg.com/1200x/77/b6/27/77b62711f238fddcecb66119828c6ff0.jpg', stock: 100,
            weights: ['500ml', '1L'],
            description: 'Indulgent creamy vanilla ice cream made with real bourbon vanilla pods. Smooth, rich, and truly delightful.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Greek Yogurt',           category: 'Dairy',
            price: 95,  mrp: 120,           rating: 4.5, reviews: 178,
            image: 'https://i.pinimg.com/736x/19/84/fe/1984fe8e4e1d05e1e62b69a9bd2ea5bb.jpg',     stock: 120,
            weights: ['200g', '400g', '1kg'],
            description: 'Thick and creamy Greek yogurt, high in protein and probiotics. Perfect for breakfast parfaits.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Sparkling Water',        category: 'Beverages',
            price: 45,  mrp: 60,            rating: 4.2, reviews: 89,
            image: 'https://i.pinimg.com/736x/8f/77/94/8f77945347338556d6bc9fa1548bf9b9.jpg', stock: 500,
            weights: ['500ml', '1L', '2L'],
            description: 'Refreshing sparkling mineral water. Zero calories, naturally carbonated.',
            is_active: true,
            created_at: new Date().toISOString()
        },
        {
            name: 'Frozen Pizza',           category: 'Frozen',
            price: 299, mrp: 350,           rating: 4.1, reviews: 143,
            image: 'https://i.pinimg.com/1200x/ec/58/98/ec58983185264a13a424f000597bac95.jpg', stock: 80,
            weights: ['1pc large', '2pc medium'],
            description: 'Stone-baked frozen pizza with a crispy crust and rich tomato sauce. Ready in 12 minutes.',
            is_active: true,
            created_at: new Date().toISOString()
        }
    ];

    let id = 1;
    for (const p of seedProducts) {
        db.get('products').push({ ...p, id: id++ }).write();
    }
    console.log(`🌱  Seeded ${seedProducts.length} products`);
}

function getDb() {
    if (!db) throw new Error('DB not initialised. Call initDb() first.');
    return dbProxy;
}

module.exports = { initDb, getDb };
