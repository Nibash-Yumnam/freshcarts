const router = require('express').Router();
const { getDb } = require('../db/database');

// ─── GET /api/products ─────────────────────────────────────────────────────────
router.get('/', (req, res, next) => {
    try {
        const db = getDb();
        const { category, search, sort, limit = 50, offset = 0 } = req.query;

        let products = db.all('products', p => p.is_active);

        if (category && category !== 'All') {
            products = products.filter(p => p.category === category);
        }
        if (search) {
            const term = search.toLowerCase();
            products = products.filter(p =>
                p.name.toLowerCase().includes(term) ||
                (p.description || '').toLowerCase().includes(term) ||
                p.category.toLowerCase().includes(term)
            );
        }

        // Sort
        switch (sort) {
            case 'price_asc':  products.sort((a, b) => a.price - b.price); break;
            case 'price_desc': products.sort((a, b) => b.price - a.price); break;
            case 'rating':     products.sort((a, b) => b.rating - a.rating); break;
            case 'name':       products.sort((a, b) => a.name.localeCompare(b.name)); break;
            default:           products.sort((a, b) => a.id - b.id);
        }

        const total = products.length;
        const paginated = products.slice(Number(offset), Number(offset) + Number(limit));

        const allCategories = [...new Set(db.all('products', p => p.is_active).map(p => p.category))].sort();

        res.json({
            products: paginated,
            total,
            categories: allCategories,
            limit: Number(limit),
            offset: Number(offset)
        });
    } catch (err) {
        next(err);
    }
});

// ─── GET /api/products/:id ─────────────────────────────────────────────────────
router.get('/:id', (req, res, next) => {
    try {
        const db = getDb();
        const product = db.get('products', p => p.id === Number(req.params.id) && p.is_active);
        if (!product) return res.status(404).json({ error: 'Product not found.' });
        res.json({ product });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
