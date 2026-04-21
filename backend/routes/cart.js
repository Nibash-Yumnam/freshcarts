const router = require('express').Router();
const { getDb } = require('../db/database');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

const FREE_SHIPPING_THRESHOLD = 299;
const SHIPPING_COST = 40;

function buildCartResponse(userId) {
    const db = getDb();
    const cartItems = db.all('cart', c => c.user_id === userId);
    const products = db.all('products', p => p.is_active);

    const items = cartItems.map(item => {
        const product = products.find(p => p.id === item.product_id);
        if (!product) return null;
        const effectivePrice = item.price_override !== null && item.price_override !== undefined
            ? item.price_override
            : product.price;
        return {
            cart_id: item.id,
            product_id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            mrp: product.mrp,
            rating: product.rating,
            image: product.image,
            description: product.description,
            stock: product.stock,
            weights: product.weights,
            quantity: item.quantity,
            selected_weight: item.selected_weight || null,
            effective_price: effectivePrice,
            line_total: parseFloat((effectivePrice * item.quantity).toFixed(2)),
            added_at: item.created_at
        };
    }).filter(Boolean);

    const subtotal = items.reduce((sum, i) => sum + i.line_total, 0);
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;

    return {
        items,
        count: items.length,
        subtotal: parseFloat(subtotal.toFixed(2)),
        shipping,
        free_shipping_threshold: FREE_SHIPPING_THRESHOLD,
        total: parseFloat((subtotal + shipping).toFixed(2))
    };
}

// ─── GET /api/cart ─────────────────────────────────────────────────────────────
router.get('/', (req, res, next) => {
    try {
        res.json(buildCartResponse(req.user.id));
    } catch (err) { next(err); }
});

// ─── POST /api/cart ────────────────────────────────────────────────────────────
router.post('/', (req, res, next) => {
    try {
        const { productId, quantity = 1, selectedWeight = null, priceOverride = null } = req.body;
        if (!productId) return res.status(400).json({ error: 'productId is required.' });
        if (quantity < 1) return res.status(400).json({ error: 'quantity must be at least 1.' });

        const db = getDb();
        const product = db.get('products', p => p.id === Number(productId) && p.is_active);
        if (!product) return res.status(404).json({ error: 'Product not found.' });

        const existing = db.get('cart', c =>
            c.user_id === req.user.id &&
            c.product_id === Number(productId) &&
            (c.selected_weight || null) === (selectedWeight || null)
        );

        if (existing) {
            const newQty = existing.quantity + quantity;
            if (newQty > product.stock)
                return res.status(409).json({ error: `Only ${product.stock} units available.` });
            db.update('cart', c => c.id === existing.id, { quantity: newQty });
        } else {
            db.insert('cart', {
                user_id: req.user.id,
                product_id: Number(productId),
                quantity,
                selected_weight: selectedWeight || null,
                price_override: priceOverride,
                created_at: new Date().toISOString()
            });
        }

        res.status(201).json({ success: true, message: `${product.name} added to cart.` });
    } catch (err) { next(err); }
});

// ─── PATCH /api/cart/:itemId ───────────────────────────────────────────────────
router.patch('/:itemId', (req, res, next) => {
    try {
        const { quantity } = req.body;
        const itemId = Number(req.params.itemId);
        if (quantity === undefined || quantity < 0)
            return res.status(400).json({ error: 'Valid quantity is required.' });

        const db = getDb();
        const item = db.get('cart', c => c.id === itemId && c.user_id === req.user.id);
        if (!item) return res.status(404).json({ error: 'Cart item not found.' });

        if (quantity === 0) {
            db.remove('cart', c => c.id === itemId);
            return res.json({ message: 'Item removed from cart.' });
        }

        const product = db.get('products', p => p.id === item.product_id);
        if (quantity > product.stock)
            return res.status(409).json({ error: `Only ${product.stock} in stock.` });

        db.update('cart', c => c.id === itemId, { quantity });
        res.json({ message: 'Cart updated.' });
    } catch (err) { next(err); }
});

// ─── DELETE /api/cart/:itemId ──────────────────────────────────────────────────
router.delete('/:itemId', (req, res, next) => {
    try {
        const db = getDb();
        const count = db.remove('cart', c =>
            c.id === Number(req.params.itemId) && c.user_id === req.user.id
        );
        if (count === 0) return res.status(404).json({ error: 'Cart item not found.' });
        res.json({ message: 'Item removed from cart.' });
    } catch (err) { next(err); }
});

// ─── DELETE /api/cart (clear entire cart) ─────────────────────────────────────
router.delete('/', (req, res, next) => {
    try {
        const db = getDb();
        db.remove('cart', c => c.user_id === req.user.id);
        res.json({ message: 'Cart cleared.' });
    } catch (err) { next(err); }
});

module.exports = router;
