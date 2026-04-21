// js/app.js
const appContent = document.getElementById('appContent');
const cartBadge = document.getElementById('cartBadge');
const toast = document.getElementById('toast');

const App = {
    state: {
        user: null, // Current logged-in user
        products: [],
        cart: [],
        currentView: 'home',
        activeCategory: 'All',
        isLoading: false,
        selectedWeights: {}, // Track selected weight per product id
        wishlist: [], // Now fetched from backend
        _wishlistDebounceTimers: {} // Debounce map: productId -> timeoutId
    },

    async init() {
        this.renderLoader();
        // Check for existing session
        const user = await BackendAPI.getUser();
        if (user) {
            this.state.user = user;
            this.updateNavbarUser();
            this.updateCartBadge();
            // Fetch wishlist from backend
            const wl = await BackendAPI.getWishlist();
            this.state.wishlist = wl.map(item => item.product_id);
            this.updateWishlistBadge();
            await this.navigate('home');
        } else {
            // Not logged in -> Show login page first as requested
            await this.navigate('login');
        }
    },

    // Navigation and Routing
    async navigate(view, params) {
        // Protected routes check
        const protectedRoutes = ['cart', 'checkout', 'wishlist'];
        if (protectedRoutes.includes(view) && !this.state.user) {
            this.showToast('Please login to continue');
            return this.navigate('login');
        }

        this.state.currentView = view;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        this.renderLoader();

        switch (view) {
            case 'login':
                this.loadLogin();
                break;
            case 'register':
                this.loadRegister();
                break;
            case 'home':
                await this.loadHome();
                break;
            case 'product':
                await this.loadProductDetail(params);
                break;
            case 'cart':
                await this.loadCart();
                break;
            case 'checkout':
                await this.loadCheckout();
                break;
            case 'success':
                this.renderSuccess();
                break;
            case 'wishlist':
                this.loadWishlist();
                break;
            case 'buyers':
                this.loadBuyers();
                break;
        }
    },

    // -------------------------------- Home View --------------------------------
    async loadHome() {
        this.state.isLoading = true;
        this.state.products = await BackendAPI.getProducts(this.state.activeCategory === 'All' ? null : this.state.activeCategory);
        this.state.cart = await BackendAPI.getCart();
        this.state.isLoading = false;

        const catData = [
            { name: "All", icon: "🛒" },
            { name: "Fruits", icon: "🍎" },
            { name: "Vegetables", icon: "🥦" },
            { name: "Dairy", icon: "🥛" },
            { name: "Bakery", icon: "🍞" },
            { name: "Meat", icon: "🥩" },
            { name: "Beverages", icon: "🧃" },
            { name: "Frozen", icon: "❄️" }
        ];

        appContent.innerHTML = `
            <div class="max-w-7xl mx-auto px-4 lg:px-6 w-full">
                <!-- HERO BANNER -->
                <div class="w-full bg-[#1e293b] rounded-[24px] relative overflow-hidden min-h-[420px] mb-12 flex items-center mt-2 group border border-white/5 shadow-xl">
                    <!-- Left Content -->
                    <div class="z-10 relative px-6 sm:px-12 md:px-16 py-12 flex-1 max-w-2xl">
                        <div class="inline-block bg-[#facc15] text-[#0f172a] text-[11px] font-bold px-3 py-1.5 rounded-full mb-6 uppercase tracking-[0.08em] shadow-sm">
                            Free Shipping - orders over ₹299
                        </div>
                        <h2 class="text-white font-bold text-4xl sm:text-5xl md:text-[56px] leading-[1.1] mb-6 tracking-tight">
                            Free Shipping on<br>orders over <span class="text-[#10b981]">₹299</span>
                        </h2>
                        <p class="text-gray-400 text-lg mb-8 max-w-md leading-relaxed font-light">
                            Free Shipping to First-Time Customers Only. After promotions and discounts are applied.
                        </p>
                        <div class="flex flex-wrap items-center gap-4">
                            <button onclick="document.getElementById('product-grid-section').scrollIntoView({behavior:'smooth'})" class="bg-[#10b981] hover:bg-[#059669] text-white font-semibold py-3.5 px-8 rounded-xl transition-all hover:scale-[1.03] shadow-[0_4px_20px_rgba(16,185,129,0.25)] flex items-center gap-2">
                                Shop Now 
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                            </button>
                            <button onclick="app.showToast('🚚 Free delivery on your first order over ₹299!')" class="border border-white/20 hover:border-white/40 hover:bg-white/5 text-white font-semibold py-3.5 px-8 rounded-xl transition-all">
                                Learn More
                            </button>
                        </div>
                    </div>
                    
                    <!-- Right Content (Floating Images) -->
                    <div class="absolute right-0 top-0 w-1/2 h-full hidden lg:block select-none pointer-events-none">
                        <div class="relative w-full h-full">
                            <!-- Background glow -->
                            <div class="absolute right-0 top-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-[#10b981]/10 blur-[80px] rounded-full"></div>
                            
                            <img src="https://i.pinimg.com/1200x/0a/e9/e4/0ae9e47b2ab621acccdf323242152d42.jpg" 
                                class="absolute top-[18%] right-[10%] w-[200px] rounded-full shadow-2xl rotate-[15deg] drop-shadow-[0_20px_30px_rgba(0,0,0,0.6)] object-cover aspect-square border-4 border-[#1e293b] mix-blend-normal z-20 group-hover:rotate-[18deg] group-hover:scale-105 transition-all duration-700 ease-out">
                            <img src="https://i.pinimg.com/736x/47/9c/3e/479c3ede1edf5e866a4dda215b90a7ba.jpg" 
                                class="absolute bottom-[10%] right-[32%] w-[160px] rounded-full shadow-2xl -rotate-[12deg] drop-shadow-[0_20px_30px_rgba(0,0,0,0.6)] object-cover aspect-square border-4 border-[#1e293b] mix-blend-normal z-10 group-hover:-rotate-[15deg] transition-all duration-700 ease-out delay-75">
                        </div>
                    </div>
                </div>

                <!-- CATEGORY QUICK LINKS -->
                <div class="mb-10 w-full overflow-hidden relative">
                    <div class="flex gap-4 overflow-x-auto pb-4 snap-x style="scrollbar-width: none; -ms-overflow-style: none;">
                        <style>.overflow-x-auto::-webkit-scrollbar { display: none; }</style>
                        ${catData.map(cat => `
                            <button class="snap-start shrink-0 flex items-center gap-3 px-6 py-4 rounded-[14px] transition-all border ${this.state.activeCategory === cat.name ? 'bg-[#10b981] border-[#10b981] shadow-[0_8px_20px_-6px_rgba(16,185,129,0.5)]' : 'bg-[#1e293b] border-white/5 hover:border-white/20 text-white cursor-pointer hover:-translate-y-1'}" onclick="app.setCategory('${cat.name}')">
                                <span class="text-2xl">${cat.icon}</span>
                                <span class="font-semibold text-[15px] ${this.state.activeCategory === cat.name ? 'text-white' : 'text-gray-200'}">${cat.name}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <!-- PRODUCT GRID -->
                <div id="product-grid-section" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3 md:gap-6 mb-20">
                    ${this.state.products.map(p => {
                        // Default weight = first option for the grid card
                        const defaultWeight = (p.weights && p.weights.length) ? p.weights[0] : null;
                        const selectedWeight = this.state.selectedWeights[p.id] || defaultWeight;

                        // Composite key match: same product AND same weight
                        const cartItem = this.state.cart.find(c =>
                            c.id === p.id &&
                            (c.selectedWeight || null) === (selectedWeight || null)
                        );
                        const quantity = cartItem ? cartItem.quantity : 0;

                        // Price for the selected weight
                        const multiplier = this.getWeightMultiplier(p, selectedWeight);
                        const displayPrice = Math.round(p.price * multiplier);
                        const displayMrp   = Math.round(p.mrp   * multiplier);
                        const discount = Math.round(((p.mrp - p.price) / p.mrp) * 100);
                        const isWishlisted = app.state.wishlist.includes(p.id);

                        return `
                        <div class="relative overflow-hidden flex flex-col h-full bg-[#1e293b] border border-white/5 rounded-2xl shadow-sm transition-all hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] hover:-translate-y-1 hover:border-[#10b981]/30 cursor-pointer group" onclick="app.navigate('product', '${p.id}')" id="product-card-${p.id}">
                            
                            <div class="absolute top-4 left-4 bg-[#10b981] text-white text-[10px] md:text-[11px] font-bold px-1.5 md:px-2 py-0.5 md:py-1 rounded-md z-10 shadow-lg tracking-wide">
                                ${discount}% OFF
                            </div>
                            
                            <!-- Top Right Wishlist Icon -->
                            <button id="wl-btn-${p.id}" class="absolute top-4 right-4 z-10 p-2 rounded-full border ${isWishlisted ? 'bg-red-500/10 border-red-500' : 'bg-[#1e293b]/80 border-white/10 text-gray-400'} transition-all duration-200 backdrop-blur-sm" onclick="event.stopPropagation(); app.toggleWishlist('${p.id}')" style="color: ${isWishlisted ? '#ef4444' : ''}">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                            </button>

                            <!-- Product Image -->
                            <div class="relative w-full overflow-hidden p-4 md:p-6 flex justify-center bg-gradient-to-b from-white/5 to-transparent">
                                 <img src="${p.image}" alt="${p.name}" class="w-full h-[120px] sm:h-[180px] object-contain transition-transform duration-500 group-hover:scale-110 drop-shadow-xl" loading="lazy">
                            </div>

                            <!-- Product Details -->
                            <div class="flex-1 flex flex-col p-3 md:p-5 pt-2">
                                <div class="text-[#10b981] text-[10px] md:text-xs font-bold uppercase tracking-wider mb-1.5">${p.category}</div>
                                <h3 class="text-white font-semibold text-sm md:text-base mb-2 leading-tight">${p.name}</h3>
                                
                                <!-- Star Rating -->
                                <div class="flex items-center gap-0.5 mb-3">
                                    ${Array.from({length: 5}).map((_, i) => `
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="${i < Math.floor(p.rating||4.5) ? '#facc15' : 'transparent'}" stroke="${i < Math.floor(p.rating||4.5) ? '#facc15' : '#475569'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                                    `).join('')}
                                    <span class="text-gray-400 text-[11px] ml-1.5 font-medium">(${p.reviews||'(234)'})</span>
                                </div>

                                <!-- Weight Selector (compact, grid card) -->
                                ${p.weights && p.weights.length > 1 ? `
                                <div class="flex flex-wrap gap-1 mb-2" onclick="event.stopPropagation()">
                                    ${p.weights.map(w => `
                                        <button onclick="app.selectGridWeight('${p.id}', '${w}')" 
                                            class="text-[10px] md:text-[11px] px-2 py-0.5 rounded-md border transition-all ${
                                                w === selectedWeight
                                                    ? 'bg-[#10b981] border-[#10b981] text-white font-semibold'
                                                    : 'bg-transparent border-white/15 text-gray-400 hover:border-[#10b981]/60'
                                            }">${w}</button>
                                    `).join('')}
                                </div>` : ''}

                                <div class="mt-auto">
                                    <div class="flex items-center gap-2 mb-1.5">
                                        <span class="text-white font-bold text-base md:text-lg">₹${displayPrice}</span>
                                        <span class="text-gray-500 text-xs md:text-sm line-through font-medium">₹${displayMrp}</span>
                                    </div>
                                    <p class="text-gray-400 text-[12px] mb-4 flex items-center gap-1.5 font-medium">
                                        <svg class="text-[#10b981]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                                        Free delivery
                                    </p>

                                    <!-- Add to Cart / Stepper (keyed by product + weight) -->
                                    <div onclick="event.stopPropagation()">
                                        ${quantity > 0 ? `
                                            <div class="w-full h-auto py-1.5 md:py-2 md:h-11 bg-[#10b981]/10 border border-[#10b981] rounded-xl flex items-center justify-between px-1.5 md:px-2">
                                                <button class="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-[#10b981] text-white font-bold text-sm md:text-lg flex items-center justify-center hover:bg-[#059669] transition-colors" onclick="app.updateQuantity('${cartItem.cartKey}', -1)">−</button>
                                                <span class="text-[#10b981] font-bold text-sm md:text-lg">${quantity}</span>
                                                <button class="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-[#10b981] text-white font-bold text-sm md:text-lg flex items-center justify-center hover:bg-[#059669] transition-colors" onclick="app.updateQuantity('${cartItem.cartKey}', 1)">+</button>
                                            </div>
                                        ` : `
                                            <button class="w-full h-auto py-1.5 md:py-2 md:h-11 border border-white/10 hover:border-[#10b981] hover:bg-[#10b981] hover:text-white text-[#10b981] font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 md:gap-2 text-xs md:text-sm" onclick="app.addToCartFromGrid('${p.id}', '${selectedWeight || ''}', ${displayPrice})">
                                                <svg class="w-3.5 h-3.5 md:w-[18px] md:h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                                                Add to Cart
                                            </button>
                                        `}
                                    </div>
                                </div>
                            </div>
                        </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    },

    async setCategory(cat) {
        this.state.activeCategory = cat;
        // Clear search when switching category
        const search = document.getElementById('desktopSearch') || document.getElementById('mobileSearch');
        if (search) search.value = '';
        await this.loadHome();
    },

    // Live search filter — filters already-loaded products without a server call
    searchProducts(query) {
        const q = (query || '').trim().toLowerCase();
        const allCards = document.querySelectorAll('[id^="product-card-"]');
        let shown = 0;
        allCards.forEach(card => {
            const name = card.querySelector('h3')?.textContent?.toLowerCase() || '';
            const cat  = card.querySelector('[class*="text-[#10b981]"]:not([class*="font-bold"]),.product-category')?.textContent?.toLowerCase() || '';
            const match = !q || name.includes(q) || cat.includes(q);
            card.style.display = match ? '' : 'none';
            if (match) shown++;
        });
        // Show empty state if no matches
        let emptyEl = document.getElementById('search-empty-state');
        if (!emptyEl) {
            emptyEl = document.createElement('div');
            emptyEl.id = 'search-empty-state';
            emptyEl.className = 'col-span-full text-center py-16 text-gray-400';
            emptyEl.innerHTML = `<p class="text-2xl mb-2">🔍</p><p class="text-lg font-medium">No products found</p><p class="text-sm">Try a different search term</p>`;
            const grid = document.getElementById('product-grid-section');
            if (grid) grid.appendChild(emptyEl);
        }
        emptyEl.style.display = (shown === 0 && q) ? '' : 'none';
    },

    // Wishlist badge counter
    updateWishlistBadge() {
        const badge = document.getElementById('wishlistBadge');
        if (badge) badge.textContent = this.state.wishlist.length;
    },

    // Wishlist view
    loadWishlist() {
        const allProducts = JSON.parse(localStorage.getItem('products') || '[]');
        const wishlisted = allProducts.filter(p => this.state.wishlist.includes(p.id));

        appContent.innerHTML = `
            <div class="max-w-7xl mx-auto px-4 lg:px-6 w-full">
                <div class="flex items-center gap-4 mb-8">
                    <button onclick="app.navigate('home')" class="text-gray-400 hover:text-white flex items-center gap-2 transition">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
                        Back to Shop
                    </button>
                    <h2 class="text-2xl font-bold text-white">My Wishlist <span class="text-[#10b981]">❤</span></h2>
                    <span class="bg-[#1e293b] border border-white/10 text-gray-400 text-sm px-3 py-1 rounded-full">${wishlisted.length} item${wishlisted.length !== 1 ? 's' : ''}</span>
                </div>
                ${wishlisted.length === 0 ? `
                    <div class="flex flex-col items-center justify-center py-24 text-gray-400">
                        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-4 text-gray-600"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                        <p class="text-xl font-semibold mb-2">Your wishlist is empty</p>
                        <p class="text-sm mb-6">Save products you love by clicking the ❤ icon on any product</p>
                        <button onclick="app.navigate('home')" class="bg-[#10b981] hover:bg-[#059669] text-white font-semibold py-3 px-8 rounded-xl transition-all">Browse Products</button>
                    </div>
                ` : `
                    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
                        ${wishlisted.map(p => {
                            const cartItem = this.state.cart.find(c => c.id === p.id);
                            const quantity = cartItem ? cartItem.quantity : 0;
                            const discount = Math.round(((p.mrp - p.price) / p.mrp) * 100);
                            return `
                            <div class="relative overflow-hidden flex flex-col bg-[#1e293b] border border-white/5 rounded-2xl shadow-sm transition-all hover:shadow-lg hover:-translate-y-1 hover:border-[#10b981]/30 cursor-pointer group" onclick="app.navigate('product', '${p.id}')">
                                <div class="absolute top-4 left-4 bg-[#10b981] text-white text-[10px] md:text-[11px] font-bold px-1.5 md:px-2 py-0.5 md:py-1 rounded-md z-10">${discount}% OFF</div>
                                <button class="absolute top-4 right-4 z-10 p-2 rounded-full border bg-red-500/10 border-red-500 text-red-500 transition-all" onclick="event.stopPropagation(); app.toggleWishlist('${p.id}'); app.loadWishlist();">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                                </button>
                                <div class="p-4 md:p-6 flex justify-center bg-gradient-to-b from-white/5 to-transparent">
                                    <img src="${p.image}" alt="${p.name}" class="h-[120px] sm:h-[160px] object-contain transition-transform duration-500 group-hover:scale-110 drop-shadow-xl">
                                </div>
                                <div class="flex-1 flex flex-col p-3 md:p-5 pt-2">
                                    <div class="text-[#10b981] text-[10px] md:text-xs font-bold uppercase tracking-wider mb-1">${p.category}</div>
                                    <h3 class="text-white font-semibold text-sm md:text-base mb-3 leading-tight">${p.name}</h3>
                                    <div class="flex items-center gap-2 mt-auto mb-4">
                                        <span class="text-white font-bold text-base md:text-lg">₹${p.price.toFixed(0)}</span>
                                        <span class="text-gray-500 text-xs md:text-sm line-through">₹${p.mrp.toFixed(0)}</span>
                                    </div>
                                    <div onclick="event.stopPropagation()">
                                        ${quantity > 0 ? `
                                            <div class="w-full h-auto py-1.5 md:py-2 md:h-11 bg-[#10b981]/10 border border-[#10b981] rounded-xl flex items-center justify-between px-1.5 md:px-2">
                                                <button class="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-[#10b981] text-white font-bold text-sm md:text-lg flex items-center justify-center hover:bg-[#059669]" onclick="app.updateQuantity('${cartItem.cartKey}', -1); app.loadWishlist();">−</button>
                                                <span class="text-[#10b981] font-bold text-sm md:text-lg">${quantity}</span>
                                                <button class="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-[#10b981] text-white font-bold text-sm md:text-lg flex items-center justify-center hover:bg-[#059669]" onclick="app.updateQuantity('${cartItem.cartKey}', 1); app.loadWishlist();">+</button>
                                            </div>
                                        ` : `
                                            <button class="w-full h-auto py-1.5 md:py-2 md:h-11 border border-white/10 hover:border-[#10b981] hover:bg-[#10b981] hover:text-white text-[#10b981] font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 md:gap-2 text-xs md:text-sm" onclick="app.addToCart('${p.id}'); app.loadWishlist();">
                                                Add to Cart
                                            </button>
                                        `}
                                    </div>
                                </div>
                            </div>`;
                        }).join('')}
                    </div>
                `}
            </div>
        `;
    },

    // -------------------------------- Recent Buyers (Public Page) --------------------------------
    loadBuyers() {
        const orders = JSON.parse(localStorage.getItem('freshcart_orders') || '[]');

        // Deduplicate buyers by name (keep most recent order)
        const buyerMap = new Map();
        orders.forEach(order => {
            const name = order.customer?.name || 'Anonymous';
            if (!buyerMap.has(name)) {
                buyerMap.set(name, order);
            }
        });
        const buyers = Array.from(buyerMap.values());

        // Helper to generate a consistent avatar color from a name
        function nameToColor(name) {
            const colors = [
                ['#10b981','rgba(16,185,129,0.12)'],  // green
                ['#60a5fa','rgba(96,165,250,0.12)'],  // blue
                ['#f59e0b','rgba(245,158,11,0.12)'],  // amber
                ['#ef4444','rgba(239,68,68,0.10)'],   // red
                ['#a78bfa','rgba(167,139,250,0.12)'], // violet
                ['#ec4899','rgba(236,72,153,0.12)'],  // pink
                ['#14b8a6','rgba(20,184,166,0.12)'],  // teal
                ['#f97316','rgba(249,115,22,0.12)'],  // orange
            ];
            let hash = 0;
            for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
            return colors[Math.abs(hash) % colors.length];
        }

        // Helper to get relative time
        function timeAgo(dateStr) {
            const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
            if (seconds < 60) return 'Just now';
            if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
            if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
            if (seconds < 604800) return Math.floor(seconds / 86400) + 'd ago';
            return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        }

        appContent.innerHTML = `
            <div class="max-w-7xl mx-auto px-4 lg:px-6 w-full">

                <!-- Header -->
                <div class="text-center mb-12 mt-4">
                    <div class="inline-flex items-center gap-2 bg-[#10b981]/10 text-[#10b981] text-sm font-semibold px-4 py-2 rounded-full mb-6 border border-[#10b981]/20">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                        Community
                    </div>
                    <h2 class="text-white font-bold text-3xl sm:text-4xl md:text-[44px] leading-tight mb-4 tracking-tight">
                        See Who is Shopping with <span class="text-[#10b981]">FreshCart!</span> 🛒
                    </h2>
                    <p class="text-gray-400 text-lg max-w-xl mx-auto leading-relaxed">
                        Join our growing community of happy customers who trust us for their daily grocery needs.
                    </p>
                    <div class="flex justify-center gap-8 mt-8">
                        <div class="text-center">
                            <div class="text-white font-bold text-2xl">${orders.length}</div>
                            <div class="text-gray-500 text-sm">Total Orders</div>
                        </div>
                        <div class="w-px bg-white/10"></div>
                        <div class="text-center">
                            <div class="text-[#10b981] font-bold text-2xl">${buyers.length}</div>
                            <div class="text-gray-500 text-sm">Happy Buyers</div>
                        </div>
                        <div class="w-px bg-white/10"></div>
                        <div class="text-center">
                            <div class="text-white font-bold text-2xl">${orders.reduce((s,o) => s + o.items.reduce((ii,it) => ii + it.quantity, 0), 0)}</div>
                            <div class="text-gray-500 text-sm">Items Sold</div>
                        </div>
                    </div>
                </div>

                ${buyers.length === 0 ? `
                    <!-- Empty State -->
                    <div class="flex flex-col items-center justify-center py-20 text-gray-400">
                        <div class="w-24 h-24 rounded-full bg-[#1e293b] border border-white/10 flex items-center justify-center mb-6">
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="text-gray-600">
                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                                <circle cx="9" cy="7" r="4"></circle>
                                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                            </svg>
                        </div>
                        <p class="text-xl font-semibold text-white mb-2">No buyers yet</p>
                        <p class="text-sm text-gray-500 mb-8 max-w-xs text-center">Be the first to buy something fresh today!</p>
                        <button onclick="app.navigate('home')" class="bg-[#10b981] hover:bg-[#059669] text-white font-semibold py-3 px-8 rounded-xl transition-all shadow-[0_4px_20px_rgba(16,185,129,0.25)] flex items-center gap-2">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                            Start Shopping
                        </button>
                    </div>
                ` : `
                    <!-- Buyers Grid -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mb-20">
                        ${buyers.map((order, i) => {
                            const name = order.customer?.name || 'Anonymous';
                            const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
                            const [color, bg] = nameToColor(name);
                            const itemCount = order.items.reduce((s, it) => s + it.quantity, 0);
                            const ago = timeAgo(order.date);

                            return `
                            <div class="bg-[#1e293b] border border-white/5 rounded-2xl p-6 flex flex-col items-center text-center transition-all hover:border-[#10b981]/30 hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] hover:-translate-y-1 group"
                                 style="animation: buyerFadeIn 0.4s ease ${i * 0.05}s both;">

                                <!-- Avatar -->
                                <div class="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold mb-4 border-2 transition-transform group-hover:scale-110"
                                     style="background: ${bg}; color: ${color}; border-color: ${color}30;">
                                    ${initials}
                                </div>

                                <!-- Name -->
                                <h3 class="text-white font-semibold text-[17px] mb-1 leading-tight">${name}</h3>

                                <!-- Time ago -->
                                <p class="text-gray-500 text-xs mb-4">${ago}</p>

                                <!-- Purchase info -->
                                <div class="w-full pt-4 border-t border-white/5 flex items-center justify-center gap-4">
                                    <div class="flex items-center gap-1.5 text-gray-400 text-sm">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-[#10b981]"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                                        ${itemCount} item${itemCount !== 1 ? 's' : ''}
                                    </div>
                                    <div class="w-px h-4 bg-white/10"></div>
                                    <div class="flex items-center gap-1.5 text-gray-400 text-sm">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-[#10b981]"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                                        Verified
                                    </div>
                                </div>
                            </div>`;
                        }).join('')}
                    </div>
                `}
            </div>

            <style>
                @keyframes buyerFadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            </style>
        `;
    },

    // -------------------------------- Product Detail View --------------------------------
    async loadProductDetail(productId) {
        this.renderLoader();
        const product = await BackendAPI.getProduct(productId);
        if (!product) {
            appContent.innerHTML = `<div class="container empty-state"><h2>Product not found</h2><button class="btn" onclick="app.navigate('home')">Back to Shop</button></div>`;
            return;
        }

        this.state.cart = await BackendAPI.getCart();
        const selectedWeight = this.state.selectedWeights[product.id] || (product.weights ? product.weights[0] : null);
        const cartItem = this.state.cart.find(c => {
            if (selectedWeight) return c.cartKey === `${product.id}-${selectedWeight}`;
            return c.id === product.id && !c.selectedWeight;
        });
        const quantity = cartItem ? cartItem.quantity : 0;
        const multiplier = this.getWeightMultiplier(product, selectedWeight);
        const currentPrice = Math.round(product.price * multiplier);
        const currentMrp = Math.round(product.mrp * multiplier);
        const discount = Math.round(((currentMrp - currentPrice) / currentMrp) * 100);
        const isWishlisted = this.state.wishlist.includes(product.id);

        // Star rating HTML
        const starsHtml = this.renderStars(product.rating);

        // Get suggestions: same category, exclude current
        const allProducts = await BackendAPI.getProducts(product.category);
        const suggestions = allProducts.filter(p => p.id !== product.id).slice(0, 4);

        appContent.innerHTML = `
            <div class="container pdp-container">
                <button class="back-btn" onclick="app.navigate('home')">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                    Back to Shop
                </button>

                <div class="pdp-grid">
                    <!-- Left: Product Image -->
                    <div class="pdp-image-wrap">
                        <img src="${product.image}" alt="${product.name}" class="pdp-image" loading="lazy">
                    </div>

                    <!-- Right: Product Info -->
                    <div class="pdp-info">
                        <div class="product-category" style="font-size: 0.85rem; margin-bottom: 8px;">${product.category}</div>

                        <h1 class="pdp-title">${product.name}</h1>

                        <div class="pdp-rating">
                            <div class="stars">${starsHtml}</div>
                            <span class="rating-text">${product.rating} · ${product.reviews} reviews</span>
                        </div>

                        <div class="pdp-price-section" id="pdpPriceSection">
                            <span class="pdp-price" id="pdpPrice">₹${currentPrice}</span>
                            <span class="pdp-mrp" id="pdpMrp">MRP ₹${currentMrp}</span>
                            <span class="pdp-discount" id="pdpDiscount">${discount}% OFF</span>
                        </div>

                        <p class="pdp-description">${product.description}</p>

                        ${product.weights ? `
                        <div class="pdp-weights">
                            <span class="pdp-label">Select Size</span>
                            <div class="weight-options">
                                ${product.weights.map(w => `
                                    <button class="weight-btn ${w === selectedWeight ? 'active' : ''}"
                                            onclick="app.selectWeight('${product.id}', '${w}')">${w}</button>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}

                        <div class="pdp-actions">
                            <div class="pdp-cart-action" id="pdpCartAction">
                                ${quantity > 0 ? `
                                <div class="quantity-controls pdp-stepper">
                                    <button class="qty-btn" onclick="app.updateQuantityPDP('${cartItem.cartKey}', -1, '${selectedWeight || ''}')">−</button>
                                    <span class="qty-count">${quantity}</span>
                                    <button class="qty-btn" onclick="app.updateQuantityPDP('${cartItem.cartKey}', 1, '${selectedWeight || ''}')">+</button>
                                </div>
                                ` : `
                                <button class="btn btn-outline pdp-add-btn" onclick="app.addToCartPDP('${product.id}', '${selectedWeight || ''}', ${currentPrice})">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                                    Add to Cart
                                </button>
                                `}
                            </div>
                            <button class="wishlist-btn ${isWishlisted ? 'wishlisted' : ''}" onclick="app.toggleWishlist('${product.id}')" id="wishlistBtn" aria-label="Toggle wishlist">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="${isWishlisted ? '#ef4444' : 'none'}" stroke="${isWishlisted ? '#ef4444' : 'currentColor'}" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                            </button>
                        </div>

                        <div class="pdp-delivery-note">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                            Free delivery above ₹299
                        </div>
                    </div>
                </div>

                <!-- Suggestions Section -->
                ${suggestions.length > 0 ? `
                <div class="pdp-suggestions">
                    <h2 class="section-heading">You may also like</h2>
                    <div class="grid">
                        ${suggestions.map(s => {
                            const sCartItem = this.state.cart.find(c => c.id === s.id);
                            const sQty = sCartItem ? sCartItem.quantity : 0;
                            const sDiscount = Math.round(((s.mrp - s.price) / s.mrp) * 100);
                            return `
                            <div class="card product-card" onclick="app.navigate('product', '${s.id}')" id="suggestion-card-${s.id}">
                                <img src="${s.image}" alt="${s.name}" class="product-img" loading="lazy">
                                <div class="product-category">${s.category}</div>
                                <h3 class="product-title">${s.name}</h3>
                                <div class="price-row">
                                    <span class="product-price">₹${s.price.toFixed(0)}</span>
                                    <span class="product-mrp">₹${s.mrp.toFixed(0)}</span>
                                    <span class="product-discount">${sDiscount}% off</span>
                                </div>
                                <div class="product-footer" onclick="event.stopPropagation()">
                                    ${sQty > 0 ? `
                                    <div class="quantity-controls" style="width: 100%; justify-content: space-between;">
                                        <button class="qty-btn" onclick="app.updateQuantity('${s.id}', -1)">−</button>
                                        <span style="font-weight: 600;">${sQty} in cart</span>
                                        <button class="qty-btn" onclick="app.updateQuantity('${s.id}', 1)">+</button>
                                    </div>
                                    ` : `
                                    <button class="btn btn-outline" style="width: 100%" onclick="app.addToCart('${s.id}')">
                                        Add to Cart
                                    </button>
                                    `}
                                </div>
                            </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                ` : ''}
            </div>
        `;
    },

    // Star rendering helper
    renderStars(rating) {
        let html = '';
        const full = Math.floor(rating);
        const hasHalf = rating % 1 >= 0.3;
        for (let i = 1; i <= 5; i++) {
            if (i <= full) {
                html += '<svg class="star filled" width="16" height="16" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="#f59e0b" stroke="#f59e0b" stroke-width="1"/></svg>';
            } else if (i === full + 1 && hasHalf) {
                html += `<svg class="star half" width="16" height="16" viewBox="0 0 24 24">
                    <defs><linearGradient id="half-${rating}"><stop offset="50%" stop-color="#f59e0b"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs>
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="url(#half-${rating})" stroke="#f59e0b" stroke-width="1"/>
                </svg>`;
            } else {
                html += '<svg class="star empty" width="16" height="16" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="none" stroke="#64748b" stroke-width="1"/></svg>';
            }
        }
        return html;
    },

    // Parse weight string to a numeric value in base units (g, ml, or pc)
    parseWeight(weightStr) {
        const str = weightStr.trim().toLowerCase();
        const num = parseFloat(str);
        if (str.endsWith('kg')) return num * 1000;
        if (str.endsWith('l') && !str.endsWith('ml')) return num * 1000;
        // g, ml, pc — just return the number
        return num;
    },

    // Get multiplier relative to the first weight option (base price)
    getWeightMultiplier(product, selectedWeight) {
        if (!product.weights || !selectedWeight) return 1;
        const baseVal = this.parseWeight(product.weights[0]);
        const selectedVal = this.parseWeight(selectedWeight);
        if (baseVal === 0) return 1;
        return selectedVal / baseVal;
    },

    selectWeight(productId, weight) {
        this.state.selectedWeights[productId] = weight;

        // Update weight button active states
        document.querySelectorAll('.weight-btn').forEach(btn => {
            btn.classList.toggle('active', btn.textContent.trim() === weight);
        });

        // Recalculate price based on selected weight
        const products = JSON.parse(localStorage.getItem('products')) || [];
        const product = products.find(p => p.id == productId);
        if (!product || !product.mrp || !product.weights) return;

        const multiplier = this.getWeightMultiplier(product, weight);
        const newPrice = Math.round(product.price * multiplier);
        const newMrp = Math.round(product.mrp * multiplier);
        const discount = Math.round(((newMrp - newPrice) / newMrp) * 100);


        // Animate the price update
        const priceEl = document.getElementById('pdpPrice');
        const mrpEl = document.getElementById('pdpMrp');
        const discountEl = document.getElementById('pdpDiscount');
        const section = document.getElementById('pdpPriceSection');

        if (priceEl && mrpEl && discountEl) {
            section.classList.add('price-updating');
            setTimeout(() => {
                priceEl.textContent = '₹' + newPrice;
                mrpEl.textContent = 'MRP ₹' + newMrp;
                discountEl.textContent = discount + '% OFF';
                section.classList.remove('price-updating');
            }, 150);
        }
    },

    /**
     * Optimistic Wishlist Toggle
     * ─────────────────────────
     * 1. Instantly flips state + DOM (optimistic update) → zero perceived delay
     * 2. Debounces rapid clicks (300ms) so only ONE API call fires per burst
     * 3. Background-syncs to the backend
     * 4. On failure: reverts state + DOM and shows an error toast
     */
    toggleWishlist(productId) {
        const wasWishlisted = this.state.wishlist.includes(productId);
        const nowWishlisted = !wasWishlisted;

        // ── Step 1: Optimistic state update ──────────────────────────────────
        if (nowWishlisted) {
            this.state.wishlist.push(productId);
        } else {
            this.state.wishlist = this.state.wishlist.filter(id => id !== productId);
        }
        // Persist optimistically so a page reload keeps it
        localStorage.setItem('wishlist', JSON.stringify(this.state.wishlist));

        // ── Step 2: Instant DOM update (no reload needed) ─────────────────────
        this._applyWishlistDOM(productId, nowWishlisted);
        this.updateWishlistBadge();

        // Brief feedback toast
        this.showToast(nowWishlisted ? 'Added to wishlist ♥' : 'Removed from wishlist');

        // ── Step 3: Debounce — cancel any pending API call for this product ──
        if (this.state._wishlistDebounceTimers[productId]) {
            clearTimeout(this.state._wishlistDebounceTimers[productId]);
        }

        // ── Step 4: Schedule background API sync after 300ms quiet period ────
        this.state._wishlistDebounceTimers[productId] = setTimeout(async () => {
            delete this.state._wishlistDebounceTimers[productId];
            try {
                await BackendAPI.toggleWishlist(productId, nowWishlisted);
            } catch (err) {
                // ── Step 5: Revert on failure ────────────────────────────────
                console.warn('[Wishlist] Sync failed, reverting:', err.message);

                // Revert in-memory state
                if (nowWishlisted) {
                    this.state.wishlist = this.state.wishlist.filter(id => id !== productId);
                } else {
                    this.state.wishlist.push(productId);
                }
                localStorage.setItem('wishlist', JSON.stringify(this.state.wishlist));

                // Revert DOM back to original state
                this._applyWishlistDOM(productId, wasWishlisted);
                this.updateWishlistBadge();

                // Show error toast
                this.showToast('Failed to update wishlist.');
            }
        }, 300);
    },

    /**
     * Apply wishlist state to every heart button associated with a productId.
     * Works for both product-grid cards (#wl-btn-<id>) and PDP (#wishlistBtn).
     */
    _applyWishlistDOM(productId, isWishlisted) {
        // Active:   filled heart, red (#ef4444)
        // Inactive: outline heart, light gray
        const activeClasses   = ['bg-red-500/10', 'border-red-500'];
        const inactiveClasses = ['bg-[#1e293b]/80', 'border-white/10', 'text-gray-400'];

        // ── Grid card button ─────────────────────────────────────────────────
        const gridBtn = document.getElementById('wl-btn-' + productId);
        if (gridBtn) {
            const svg = gridBtn.querySelector('svg');
            const path = gridBtn.querySelector('svg path');

            if (isWishlisted) {
                gridBtn.classList.remove(...inactiveClasses);
                gridBtn.classList.add(...activeClasses);
                gridBtn.style.color = '#ef4444';
            } else {
                gridBtn.classList.remove(...activeClasses);
                gridBtn.classList.add(...inactiveClasses);
                gridBtn.style.color = '';
            }
            if (svg)  svg.setAttribute('fill', isWishlisted ? 'currentColor' : 'none');
            if (path) {
                path.setAttribute('fill',   isWishlisted ? 'currentColor' : 'none');
                path.setAttribute('stroke', 'currentColor');
            }

            // Micro-animation: quick pop scale
            gridBtn.style.transform = 'scale(1.35)';
            setTimeout(() => { gridBtn.style.transform = ''; }, 200);
        }

        // ── PDP button ───────────────────────────────────────────────────────
        const pdpBtn = document.getElementById('wishlistBtn');
        if (pdpBtn) {
            pdpBtn.classList.toggle('wishlisted', isWishlisted);
            const svg  = pdpBtn.querySelector('svg');
            const path = pdpBtn.querySelector('svg path');
            if (svg)  svg.setAttribute('fill',   isWishlisted ? '#ef4444' : 'none');
            if (svg)  svg.setAttribute('stroke', isWishlisted ? '#ef4444' : 'currentColor');
            if (path) {
                path.setAttribute('fill',   isWishlisted ? '#ef4444' : 'none');
                path.setAttribute('stroke', isWishlisted ? '#ef4444' : 'currentColor');
            }

            // Micro-animation
            pdpBtn.style.transform = 'scale(1.25)';
            setTimeout(() => { pdpBtn.style.transform = ''; }, 200);
        }
    },

    async addToCartPDP(productId, selectedWeight, priceOverride) {
        // selectedWeight & priceOverride may be passed from inline onclick (pre-resolved from PDP state)
        // Fall back to reading state if not provided
        if (!selectedWeight) selectedWeight = this.state.selectedWeights[productId] || null;
        if (priceOverride === undefined || priceOverride === null || priceOverride === '') {
            priceOverride = null;
            if (selectedWeight) {
                const products = JSON.parse(localStorage.getItem('products')) || [];
                const product  = products.find(p => p.id == productId);
                if (product) {
                    const multiplier = this.getWeightMultiplier(product, selectedWeight);
                    priceOverride = Math.round(product.price * multiplier);
                }
            }
        }
        const res = await BackendAPI.addToCart(productId, 1, selectedWeight || null, priceOverride);
        if (res.success) {
            this.showToast('Item added to cart!');
            this.updateCartBadge();
            // Re-render the cart action area with stepper
            await this.loadProductDetail(productId);
        }
    },

    async updateQuantityPDP(cartKey, delta) {
        await BackendAPI.updateCartItem(cartKey, delta);
        this.updateCartBadge();
        // Derive productId from cartKey (strip the weight suffix if present)
        const productId = cartKey.includes('-') ? cartKey.split('-').slice(0, -1).join('-') : cartKey;
        await this.loadProductDetail(productId);
    },

    // Called from the product grid card — includes weight + price
    async addToCartFromGrid(productId, selectedWeight, priceOverride) {
        const weight = selectedWeight || null;
        const price  = priceOverride  || null;
        const res = await BackendAPI.addToCart(productId, 1, weight, price);
        if (res.success || res.message) {
            this.showToast('Item added to cart!');
            this.updateCartBadge();
            if (this.state.currentView === 'home') {
                await this.loadHome();
            }
        }
    },

    // Legacy — called from places that don't know the weight (kept for safety)
    async addToCart(productId) {
        const res = await BackendAPI.addToCart(productId, 1, null, null);
        if (res.success || res.message) {
            this.showToast('Item added to cart!');
            this.updateCartBadge();
            if (this.state.currentView === 'home') {
                await this.loadHome();
            }
        }
    },

    // Select weight on the grid card without navigating to PDP
    async selectGridWeight(productId, weight) {
        this.state.selectedWeights[productId] = weight;
        // Re-render just the home view to update the weight pills and price
        if (this.state.currentView === 'home') {
            await this.loadHome();
        }
    },

    async updateCartBadge() {
        const cart = await BackendAPI.getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.innerText = totalItems;
    },

    async updateQuantity(cartKey, delta) {
        await BackendAPI.updateCartItem(cartKey, delta);
        this.updateCartBadge();
        if (this.state.currentView === 'cart') {
            await this.loadCart();
        } else if (this.state.currentView === 'home') {
            await this.loadHome();
        }
    },

    // -------------------------------- Cart View --------------------------------
    async loadCart() {
        this.renderLoader();
        const cartItems = await BackendAPI.getCart();

        if (cartItems.length === 0) {
            appContent.innerHTML = `
                <div class="container empty-state">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                    <h2>Your cart is empty</h2>
                    <p style="margin-top: 10px; margin-bottom: 24px;">Find some fresh groceries and add them to your cart.</p>
                    <button class="btn" onclick="app.navigate('home')">Start Shopping</button>
                </div>
            `;
            return;
        }

        // ── Bug 2 Fix: Free shipping threshold ──────────────────────────────
        const subtotal    = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const FREE_SHIP   = 299;
        const SHIP_FEE    = 50;
        const shippingFee = subtotal >= FREE_SHIP ? 0 : SHIP_FEE;
        const total       = subtotal + shippingFee;
        const amountToFree = FREE_SHIP - subtotal;

        // Shipping row display values
        const shippingDisplay = shippingFee === 0
            ? '<span style="color:#10b981;font-weight:600;">Free 🎉</span>'
            : `₹${shippingFee.toFixed(2)}`;

        // Upgrade nudge — shown only when user is within ₹100 of the threshold
        const nudgeBanner = (amountToFree > 0 && amountToFree <= 100) ? `
            <div style="
                margin-top: 14px;
                padding: 10px 14px;
                border-radius: 10px;
                background: linear-gradient(135deg, rgba(16,185,129,0.10), rgba(16,185,129,0.04));
                border: 1px solid rgba(16,185,129,0.25);
                font-size: 0.85rem;
                color: #10b981;
                display:flex;
                align-items:center;
                gap: 8px;
            ">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                Add <strong style="color:#fff;margin:0 3px;">₹${Math.ceil(amountToFree)}</strong> more for <strong style="margin-left:3px;">free shipping!</strong>
            </div>` : '';

        appContent.innerHTML = `
            <div class="container">
                <h2 style="margin-bottom: 24px;">Your Shopping Cart</h2>
                <div class="checkout-grid">
                    <div>
                        ${cartItems.map(item => `
                            <div class="card cart-item" style="padding: 12px;">
                                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                                <div class="cart-item-details">
                                    <h3>${item.name}</h3>
                                    ${item.selectedWeight ? `<div style="font-size:0.78rem;color:#10b981;font-weight:600;margin-bottom:2px;">${item.selectedWeight}</div>` : ''}
                                    <div class="product-category">${item.category}</div>
                                    <div class="product-price" style="font-size: 1.2rem; margin: 4px 0;">₹${item.price.toFixed(2)}</div>
                                </div>
                                <div class="quantity-controls">
                                    <button class="qty-btn" onclick="app.updateQuantity('${item.cartKey}', -1)">−</button>
                                    <span>${item.quantity}</span>
                                    <button class="qty-btn" onclick="app.updateQuantity('${item.cartKey}', 1)">+</button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div>
                        <div class="card summary-card">
                            <h3>Order Summary</h3>
                            <div style="margin-top: 20px;">
                                <div class="summary-row">
                                    <span>Subtotal</span>
                                    <span>₹${subtotal.toFixed(2)}</span>
                                </div>
                                <div class="summary-row">
                                    <span>Delivery</span>
                                    <span>${shippingDisplay}</span>
                                </div>
                                ${nudgeBanner}
                                <div class="summary-row summary-total" style="margin-top:${nudgeBanner ? '16px' : '0'};">
                                    <span>Total</span>
                                    <span>₹${total.toFixed(2)}</span>
                                </div>
                                <button class="btn" style="width: 100%; margin-top: 24px; padding: 14px; font-size: 1.1rem;" onclick="app.navigate('checkout')">
                                    Proceed to Checkout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // -------------------------------- Checkout View --------------------------------
    async loadCheckout() {
        appContent.innerHTML = `
            <div class="container" style="max-width: 600px;">
                <h2 style="margin-bottom: 24px; text-align: center;">Complete Your Order</h2>
                <div class="card">
                    <form id="checkoutForm" onsubmit="app.submitOrder(event)">
                        <h3 style="margin-bottom: 16px;">Shipping Information</h3>

                        <div style="margin-bottom: 16px;">
                            <label style="display:block; margin-bottom:8px; color:var(--text-muted);">Full Name</label>
                            <input id="co-name" type="text" required placeholder="e.g. Nibash Yumnam"
                                style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--glass-border); background:var(--surface); color:white; font-family:inherit; font-size:1rem;">
                        </div>

                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px;">
                            <div>
                                <label style="display:block; margin-bottom:8px; color:var(--text-muted);">Email</label>
                                <input id="co-email" type="email" required placeholder="you@email.com"
                                    style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--glass-border); background:var(--surface); color:white; font-family:inherit; font-size:1rem;">
                            </div>
                            <div>
                                <label style="display:block; margin-bottom:8px; color:var(--text-muted);">Phone</label>
                                <input id="co-phone" type="tel" required placeholder="+91 7005995958"
                                    style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--glass-border); background:var(--surface); color:white; font-family:inherit; font-size:1rem;">
                            </div>
                        </div>

                        <div style="margin-bottom: 16px;">
                            <label style="display:block; margin-bottom:8px; color:var(--text-muted);">Delivery Address</label>
                            <input id="co-address" type="text" required placeholder="House No., Street, City, PIN"
                                style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--glass-border); background:var(--surface); color:white; font-family:inherit; font-size:1rem;">
                        </div>

                        <h3 style="margin-bottom:16px; margin-top:24px;">Payment Method</h3>
                        <div style="margin-bottom:24px; color:var(--text-muted); padding:12px; border:1px dashed var(--primary); border-radius:8px; text-align:center;">
                            Cash on Delivery (Simulated)
                        </div>

                        <button type="submit" class="btn" style="width:100%; padding:14px; font-size:1.1rem;" id="placeOrderBtn">
                            Place Order
                        </button>
                    </form>
                </div>
            </div>
        `;
    },

    async submitOrder(e) {
        e.preventDefault();
        const btn = document.getElementById('placeOrderBtn');
        btn.innerHTML = '<div class="spinner" style="width: 20px; height: 20px; border-width: 2px;"></div> Processing…';
        btn.disabled = true;

        try {
            // Collect customer details from the form
            // Address is essentially the most important factor sent to the new backend API for this.
            const address = document.getElementById('co-address')?.value.trim() || '';

            // Call the real backend endpoint to place order
            await BackendAPI.placeOrder(address);

            // Fetch current cart items to refresh local state (should be empty now)
            this.state.cart = await BackendAPI.getCart();

            this.updateCartBadge();
            this.navigate('success');
        } catch (err) {
            this.showToast('Error placing order: ' + err.message);
            btn.innerHTML = 'Place Order';
            btn.disabled = false;
        }
    },

    // -------------------------------- Success View --------------------------------
    renderSuccess() {
        appContent.innerHTML = `
            <div class="container success-view">
                <div class="success-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <h2>Order Placed Successfully!</h2>
                <p style="margin-top: 16px; margin-bottom: 32px; color: var(--text-muted);">Thank you for shopping with FreshCart. Your order will be delivered soon.</p>
                <button class="btn" onclick="app.navigate('home')">Continue Shopping</button>
            </div>
        `;
    },

    // -------------------------------- Utilities --------------------------------
    renderLoader() {
        appContent.innerHTML = `<div class="loader"><div class="spinner"></div></div>`;
    },

    showToast(msg) {
        toast.innerText = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    },

    loadLogin() {
        appContent.innerHTML = `
            <div class="max-w-md mx-auto px-4 py-16">
                <div class="bg-[#1e293b] border border-white/5 rounded-[24px] p-8 shadow-2xl">
                    <div class="text-center mb-10">
                        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#10b981]/10 text-[#10b981] mb-4">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                        </div>
                        <h2 class="text-3xl font-bold text-white mb-2">Welcome Back</h2>
                        <p class="text-gray-400">Log in to your FreshCart account</p>
                    </div>
                    <form onsubmit="app.handleLogin(event)" class="space-y-6">
                        <div>
                            <label class="block text-sm font-semibold text-gray-300 mb-2">Email Address</label>
                            <input type="email" id="login-email" required placeholder="name@example.com" class="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none transition-all">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-gray-300 mb-2">Password</label>
                            <input type="password" id="login-password" required placeholder="••••••••" class="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none transition-all">
                        </div>
                        <button type="submit" id="login-btn" class="w-full bg-[#10b981] hover:bg-[#059669] text-white font-bold py-4 rounded-xl shadow-lg">Log In</button>
                    </form>
                    <div class="text-center mt-8 pt-8 border-t border-white/5">
                        <p class="text-gray-400 text-sm">Don't have an account? <button onclick="app.navigate('register')" class="text-[#10b981] font-bold">Create One</button></p>
                    </div>
                </div>
            </div>`;
    },

    loadRegister() {
        appContent.innerHTML = `
            <div class="max-w-md mx-auto px-4 py-12">
                <div class="bg-[#1e293b] border border-white/5 rounded-[24px] p-8 shadow-2xl">
                    <div class="text-center mb-8">
                        <h2 class="text-3xl font-bold text-white mb-2">Join FreshCart</h2>
                        <p class="text-gray-400">Start shopping for fresh groceries</p>
                    </div>
                    <form onsubmit="app.handleRegister(event)" class="space-y-4">
                        <input type="text" id="reg-name" required placeholder="Full Name" class="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none">
                        <input type="email" id="reg-email" required placeholder="Email Address" class="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none">
                        <input type="password" id="reg-password" required placeholder="Password" class="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none">
                        <button type="submit" id="reg-btn" class="w-full bg-[#10b981] hover:bg-[#059669] text-white font-bold py-4 rounded-xl shadow-lg mt-4">Create Account</button>
                    </form>
                </div>
            </div>`;
    },

    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;
        try {
            await BackendAPI.login(email, pass);
            this.state.user = await BackendAPI.getUser();
            this.updateNavbarUser();
            this.navigate('home');
            this.showToast('Logged in!');
        } catch (err) { this.showToast(err.message); }
    },

    async handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        try {
            await BackendAPI.register({ name, email, password });
            this.state.user = await BackendAPI.getUser();
            this.updateNavbarUser();
            this.navigate('home');
            this.showToast('Welcome!');
        } catch (err) { this.showToast(err.message); }
    },

    logout() {
        BackendAPI.logout();
        this.state.user = null;
        this.updateNavbarUser();
        this.navigate('login');
    },

    updateNavbarUser() {
        const nameEl = document.getElementById('navUserName');
        const guestItems = document.querySelectorAll('.guest-only');
        const userItems = document.querySelectorAll('.user-only');
        if (this.state.user) {
            nameEl.textContent = this.state.user.name.split(' ')[0];
            guestItems.forEach(i => i.classList.add('hidden'));
            userItems.forEach(i => i.classList.remove('hidden'));
        } else {
            nameEl.textContent = 'Account';
            guestItems.forEach(i => i.classList.remove('hidden'));
            userItems.forEach(i => i.classList.add('hidden'));
        }
    }
};

window.app = App;
document.addEventListener('DOMContentLoaded', () => {
    window.app.init();
});

// Hidden shortcut: Ctrl+Q → clear mock order database & reload
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'q') {
        e.preventDefault();
        localStorage.removeItem('freshcart_orders');
        window.location.reload();
    }
});
