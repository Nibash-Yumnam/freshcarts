/**
 * FreshCart Backend API Client
 * 
 * Replaces the mock localStorage implementation with real fetch calls.
 * Handles JWT token persistence and Bearer authentication.
 */

const API_BASE = 'http://localhost:3001';

class BackendAPI {
    static _token = localStorage.getItem('freshcart_token');
    static _user = null;

    /**
     * Helper to prepare headers with Auth token
     */
    static headers(auth = false) {
        const h = { 'Content-Type': 'application/json' };
        if (auth && this._token) {
            h['Authorization'] = `Bearer ${this._token}`;
        }
        return h;
    }

    /**
     * Handle Fetch responses and errors
     */
    static async _request(path, options = {}) {
        const res = await fetch(`${API_BASE}${path}`, options);
        const data = await res.json();
        
        if (!res.ok) {
            // Auto-logout on 401 Unauthorized
            if (res.status === 401 && this._token) {
                this.logout();
                window.location.reload(); 
            }
            throw new Error(data.error || 'Something went wrong');
        }
        return data;
    }

    // ─── Authentication ───────────────────────────────────────────────────────

    static async login(email, password) {
        const data = await this._request('/api/auth/login', {
            method: 'POST',
            headers: this.headers(),
            body: JSON.stringify({ email, password })
        });
        this._token = data.token;
        this._user = data.user;
        localStorage.setItem('freshcart_token', data.token);
        return data;
    }

    static async register(userData) {
        const data = await this._request('/api/auth/register', {
            method: 'POST',
            headers: this.headers(),
            body: JSON.stringify(userData)
        });
        this._token = data.token;
        this._user = data.user;
        localStorage.setItem('freshcart_token', data.token);
        return data;
    }

    static async getUser() {
        if (!this._token) return null;
        try {
            const data = await this._request('/api/auth/user', {
                headers: this.headers(true)
            });
            this._user = data.user;
            return data.user;
        } catch (err) {
            this.logout();
            return null;
        }
    }

    static logout() {
        this._token = null;
        this._user = null;
        localStorage.removeItem('freshcart_token');
    }

    // ─── Products ─────────────────────────────────────────────────────────────

    static async getProducts(categoryId = null, search = '') {
        let url = `/api/products?limit=50`;
        if (categoryId && categoryId !== 'All') url += `&category=${encodeURIComponent(categoryId)}`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        
        const data = await this._request(url);
        return data.products;
    }

    static async getProduct(id) {
        const data = await this._request(`/api/products/${id}`);
        return data.product;
    }

    // ─── Cart ─────────────────────────────────────────────────────────────────

    static async getCart() {
        if (!this._token) return [];
        const data = await this._request('/api/cart', {
            headers: this.headers(true)
        });
        // Frontend expects an array of products, backend returns structured object
        return data.items.map(item => ({
            ...item,
            id: item.product_id,          // Map product_id → id for frontend compatibility
            cartKey: item.cart_id,        // Map cart_id → cartKey for updates/deletes
            price: item.effective_price,  // Use weight-adjusted price, not base price
            selectedWeight: item.selected_weight || null  // Expose weight for display
        }));
    }

    static async addToCart(productId, quantity = 1, selectedWeight = null, priceOverride = null) {
        return this._request('/api/cart', {
            method: 'POST',
            headers: this.headers(true),
            body: JSON.stringify({ productId, quantity, selectedWeight, priceOverride })
        });
    }

    static async updateCartItem(cartId, delta) {
        // Find the current quantity first
        const cart = await this.getCart();
        const item = cart.find(i => i.cartKey === cartId);
        if (!item) throw new Error('Item not in cart');

        const newQty = item.quantity + delta;
        return this._request(`/api/cart/${cartId}`, {
            method: 'PATCH',
            headers: this.headers(true),
            body: JSON.stringify({ quantity: newQty })
        });
    }

    // ─── Wishlist ─────────────────────────────────────────────────────────────

    static async getWishlist() {
        if (!this._token) return [];
        const data = await this._request('/api/wishlist', {
            headers: this.headers(true)
        });
        return data.items;
    }

    static async toggleWishlist(productId) {
        return this._request('/api/wishlist/toggle', {
            method: 'POST',
            headers: this.headers(true),
            body: JSON.stringify({ productId })
        });
    }

    // ─── Orders ───────────────────────────────────────────────────────────────

    static async placeOrder(address) {
        return this._request('/api/orders', {
            method: 'POST',
            headers: this.headers(true),
            body: JSON.stringify({ address })
        });
    }

    static async getOrders() {
        const data = await this._request('/api/orders', {
            headers: this.headers(true)
        });
        return data.orders;
    }
}

window.BackendAPI = BackendAPI;
