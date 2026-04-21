const router = require('express').Router();
const { getDb } = require('../db/database');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

function enrichWishlist(userId) {
    const db = getDb();
    const items = db.all('wishlist', w => w.user_id === userId);
    return items.map(w => {
        const product = db.get('products', p => p.id === w.product_id && p.is_active);
        if (!product) return null;
        return {
            wishlist_id: w.id,
            added_at: w.created_at,
            product_id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            mrp: product.mrp,
            rating: product.rating,
            reviews: product.reviews,
            image: product.image,
            description: product.description,
            stock: product.stock,
            weights: product.weights
        };
    }).filter(Boolean);
}

// ─── GET /api/wishlist ─────────────────────────────────────────────────────────
router.get('/', (req, res, next) => {
    try {
        const items = enrichWishlist(req.user.id);
        res.json({ items, count: items.length });
    } catch (err) { next(err); }
});

// ─── POST /api/wishlist ────────────────────────────────────────────────────────
router.post('/', (req, res, next) => {
    try {
        const { productId } = req.body;
        if (!productId) return res.status(400).json({ error: 'productId is required.' });

        const db = getDb();
        const product = db.get('products', p => p.id === Number(productId) && p.is_active);
        if (!product) return res.status(404).json({ error: 'Product not found.' });

        const existing = db.get('wishlist', w => w.user_id === req.user.id && w.product_id === Number(productId));
        if (existing) return res.status(409).json({ error: 'Product already in wishlist.' });

        db.insert('wishlist', {
            user_id: req.user.id,
            product_id: Number(productId),
            created_at: new Date().toISOString()
        });
        res.status(201).json({ message: `${product.name} added to wishlist.` });
    } catch (err) { next(err); }
});

// ─── DELETE /api/wishlist/:productId ──────────────────────────────────────────
router.delete('/:productId', (req, res, next) => {
    try {
        const db = getDb();
        const count = db.remove('wishlist', w =>
            w.user_id === req.user.id && w.product_id === Number(req.params.productId)
        );
        if (count === 0) return res.status(404).json({ error: 'Item not in wishlist.' });
        res.json({ message: 'Removed from wishlist.' });
    } catch (err) { next(err); }
});

// ─── POST /api/wishlist/toggle ─────────────────────────────────────────────────
router.post('/toggle', (req, res, next) => {
    try {
        const { productId } = req.body;
        if (!productId) return res.status(400).json({ error: 'productId is required.' });

        const db = getDb();
        const existing = db.get('wishlist', w =>
            w.user_id === req.user.id && w.product_id === Number(productId)
        );

        if (existing) {
            db.remove('wishlist', w => w.id === existing.id);
            return res.json({ wishlisted: false, message: 'Removed from wishlist.' });
        } else {
            const product = db.get('products', p => p.id === Number(productId) && p.is_active);
            if (!product) return res.status(404).json({ error: 'Product not found.' });
            db.insert('wishlist', {
                user_id: req.user.id,
                product_id: Number(productId),
                created_at: new Date().toISOString()
            });
            return res.status(201).json({ wishlisted: true, message: 'Added to wishlist.' });
        }
    } catch (err) { next(err); }
});

module.exports = router;
