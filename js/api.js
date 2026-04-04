// Agent 2: Backend Logic encapsulated in Promises

class BackendAPI {
    // 1. Fetch All Products
    static async getProducts(categoryId = null) {
        await this._delay(300); // Simulate network latency
        const products = JSON.parse(localStorage.getItem('products')) || [];
        if (categoryId && categoryId !== 'All') {
            return products.filter(p => p.category === categoryId);
        }
        return products;
    }

    // 2. Add to Cart (Simulating a Cart Session backend)
    // priceOverride: the already-multiplied price for the chosen weight variant
    // selectedWeight: the weight string (e.g. '500g') – used as part of the composite key
    static async addToCart(productId, quantity = 1, selectedWeight = null, priceOverride = null) {
        await this._delay(200);
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        // Composite key so different weight variants are independent cart lines
        const cartKey = selectedWeight ? `${productId}-${selectedWeight}` : productId;
        const existing = cart.find(item => item.cartKey === cartKey);
        if (existing) {
            existing.quantity += quantity;
        } else {
            const entry = { productId, cartKey, quantity };
            if (selectedWeight)   entry.selectedWeight = selectedWeight;
            if (priceOverride !== null) entry.priceOverride = priceOverride;
            cart.push(entry);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        return { success: true, cart };
    }

    // 3. Get Cart
    static async getCart() {
        await this._delay(200);
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const products = JSON.parse(localStorage.getItem('products')) || [];
        
        // Populate cart – honour per-variant price and weight label
        const populatedCart = cart.map(item => {
            const product = products.find(p => p.id === item.productId);
            if (!product) return null;
            return {
                ...product,
                // Use the stored variant price if one was saved, else base price
                price:          item.priceOverride !== undefined ? item.priceOverride : product.price,
                selectedWeight: item.selectedWeight || null,
                cartKey:        item.cartKey || item.productId,
                quantity:       item.quantity
            };
        }).filter(item => item !== null); 
        return populatedCart;
    }

    // 4. Update Cart Item
    // cartKey is the composite key (productId-weight or just productId)
    static async updateCartItem(cartKey, delta) {
        await this._delay(100);
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        // Support both the new composite key AND legacy productId-only entries
        const existing = cart.find(item => (item.cartKey || item.productId) === cartKey);
        if (existing) {
            existing.quantity += delta;
            if (existing.quantity <= 0) {
                cart = cart.filter(item => (item.cartKey || item.productId) !== cartKey);
            }
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        return { success: true, cart };
    }

    // 5. Place Order
    static async placeOrder() {
        await this._delay(800);
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        if (cart.length === 0) throw new Error("Cart is empty");

        const products = JSON.parse(localStorage.getItem('products')) || [];
        let totalAmount = 0;
        
        const orderItems = cart.map(item => {
            const product = products.find(p => p.id === item.productId);
            totalAmount += product.price * item.quantity;
            return {
                productId: item.productId,
                quantity: item.quantity,
                priceAtPurchase: product.price
            };
        });

        const newOrder = {
            id: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            items: orderItems,
            totalAmount: parseFloat(totalAmount.toFixed(2)),
            status: 'COMPLETED',
            createdAt: new Date().toISOString()
        };

        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        orders.push(newOrder);
        localStorage.setItem('cart', JSON.stringify([])); // Clear cart

        return { success: true, orderId: newOrder.id, newOrder };
    }

    // 6. Get Single Product
    static async getProduct(id) {
        await this._delay(200);
        const products = JSON.parse(localStorage.getItem('products')) || [];
        return products.find(p => p.id === id) || null;
    }

    // 8. Place Mock Order → saves to 'freshcart_orders' for the Admin Dashboard
    static async placeMockOrder(cartItems, customerDetails) {
        await this._delay(600); // Simulate processing
        if (!cartItems || cartItems.length === 0) throw new Error('Cart is empty');

        const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        const order = {
            id: 'FC-' + Math.random().toString(36).substr(2, 7).toUpperCase(),
            date: new Date().toISOString(),
            customer: {
                name:    customerDetails.name    || 'Unknown',
                email:   customerDetails.email   || '',
                phone:   customerDetails.phone   || '',
                address: customerDetails.address || ''
            },
            items: cartItems.map(item => ({
                id:       item.id,
                name:     item.name,
                category: item.category,
                price:    item.price,
                quantity: item.quantity,
                image:    item.image
            })),
            total: parseFloat(total.toFixed(2))
        };

        const orders = JSON.parse(localStorage.getItem('freshcart_orders') || '[]');
        orders.unshift(order); // newest first
        localStorage.setItem('freshcart_orders', JSON.stringify(orders));

        // Also clear the standard cart key
        localStorage.setItem('cart', JSON.stringify([]));

        return { success: true, orderId: order.id, order };
    }

    // 7. Toggle Wishlist (background sync)
    static async toggleWishlist(productId, isWishlisted) {
        await this._delay(300); // Simulate network latency
        // Simulate a rare server-side failure (5% chance) for realistic error handling
        if (Math.random() < 0.05) {
            throw new Error('Server error: could not update wishlist');
        }
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        const idx = wishlist.indexOf(productId);
        if (isWishlisted && idx === -1) {
            wishlist.push(productId);
        } else if (!isWishlisted && idx > -1) {
            wishlist.splice(idx, 1);
        }
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        return { success: true, wishlist };
    }

    static async _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
window.BackendAPI = BackendAPI; // Export for Agent 3 
