const router = require('express').Router();
const { getDb } = require('../db/database');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

const FREE_SHIPPING_THRESHOLD = 299;
const SHIPPING_COST = 40;

function formatOrder(order) {
    const db = getDb();
    const items = db.all('order_items', oi => oi.order_id === order.id).map(oi => {
        const product = db.get('products', p => p.id === oi.product_id);
        return {
            product_id: oi.product_id,
            name: product ? product.name : 'Unknown',
            image: product ? product.image : null,
            category: product ? product.category : null,
            quantity: oi.quantity,
            price_at_purchase: oi.price_at_purchase,
            selected_weight: oi.selected_weight || null,
            line_total: parseFloat((oi.price_at_purchase * oi.quantity).toFixed(2))
        };
    });

    return {
        id: order.id,
        total_amount: order.total_amount,
        status: order.status,
        address: order.address,
        created_at: order.created_at,
        items
    };
}

// ─── GET /api/orders ───────────────────────────────────────────────────────────
router.get('/', (req, res, next) => {
    try {
        const db = getDb();
        const orders = db.all('orders', o => o.user_id === req.user.id)
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .map(formatOrder);
        res.json({ orders, count: orders.length });
    } catch (err) { next(err); }
});

// ─── GET /api/orders/:id ───────────────────────────────────────────────────────
router.get('/:id', (req, res, next) => {
    try {
        const db = getDb();
        const order = db.get('orders', o => o.id === Number(req.params.id) && o.user_id === req.user.id);
        if (!order) return res.status(404).json({ error: 'Order not found.' });
        res.json({ order: formatOrder(order) });
    } catch (err) { next(err); }
});

// ─── POST /api/orders ──────────────────────────────────────────────────────────
router.post('/', (req, res, next) => {
    try {
        const { address } = req.body;
        const db = getDb();

        const cartItems = db.all('cart', c => c.user_id === req.user.id);
        if (cartItems.length === 0) return res.status(400).json({ error: 'Your cart is empty.' });

        let subtotal = 0;
        const enrichedItems = [];

        for (const item of cartItems) {
            const product = db.get('products', p => p.id === item.product_id && p.is_active);
            if (!product) return res.status(400).json({ error: `A product in your cart is no longer available.` });
            if (item.quantity > product.stock)
                return res.status(409).json({ error: `"${product.name}" only has ${product.stock} units in stock.` });

            const effectivePrice = item.price_override !== null && item.price_override !== undefined
                ? item.price_override
                : product.price;
            subtotal += effectivePrice * item.quantity;
            enrichedItems.push({ item, product, effectivePrice });
        }

        const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
        const totalAmount = parseFloat((subtotal + shipping).toFixed(2));

        const user = db.get('users', u => u.id === req.user.id);
        const deliveryAddress = address || user?.address || 'Not specified';

        // Create order
        const newOrder = db.insert('orders', {
            user_id: req.user.id,
            total_amount: totalAmount,
            status: 'PENDING',
            address: deliveryAddress,
            created_at: new Date().toISOString()
        });

        // Create order items + deduct stock
        for (const { item, product, effectivePrice } of enrichedItems) {
            db.insert('order_items', {
                order_id: newOrder.id,
                product_id: product.id,
                quantity: item.quantity,
                price_at_purchase: effectivePrice,
                selected_weight: item.selected_weight || null
            });
            db.update('products', p => p.id === product.id, {
                stock: product.stock - item.quantity
            });
        }

        // Clear cart
        db.remove('cart', c => c.user_id === req.user.id);

        res.status(201).json({
            message: 'Order placed successfully! 🎉',
            order: formatOrder(newOrder),
            shipping
        });
    } catch (err) { next(err); }
});

// ─── PATCH /api/orders/:id/cancel ─────────────────────────────────────────────
router.patch('/:id/cancel', (req, res, next) => {
    try {
        const db = getDb();
        const order = db.get('orders', o => o.id === Number(req.params.id) && o.user_id === req.user.id);
        if (!order) return res.status(404).json({ error: 'Order not found.' });

        if (!['PENDING', 'CONFIRMED'].includes(order.status))
            return res.status(400).json({ error: `Cannot cancel an order with status "${order.status}".` });

        db.update('orders', o => o.id === order.id, { status: 'CANCELLED' });
        res.json({ message: 'Order cancelled successfully.' });
    } catch (err) { next(err); }
});

module.exports = router;
