const mockProducts = [
    { id: '1', name: 'Fresh Apples', category: 'Fruits', price: 160.00, mrp: 200.00, rating: 4.5, reviews: 234, weights: ['250g', '500g', '1kg'], image: 'https://i.pinimg.com/736x/a6/30/e4/a630e4a5bab7f2bda48addcf15e80e4e.jpg', description: 'Crisp and sweet organic apples sourced from Himalayan orchards. Rich in fibre and antioxidants, perfect for daily snacking.' },
    { id: '2', name: 'Whole Milk', category: 'Dairy', price: 80.00, mrp: 95.00, rating: 4.3, reviews: 189, weights: ['250ml', '500ml', '1L'], image: 'https://i.pinimg.com/1200x/f3/1b/3b/f31b3bb81fcf15ef8a76f06bafc39bef.jpg', description: 'Fresh whole milk sourced from local farms. Pasteurized and packed with essential calcium and vitamins.' },
    { id: '3', name: 'Whole Wheat Bread', category: 'Bakery', price: 50.00, mrp: 65.00, rating: 4.1, reviews: 312, weights: ['200g', '400g', '800g'], image: 'https://i.pinimg.com/736x/77/ef/7f/77ef7ffe3f4dae2c5651c2bd9e32da28.jpg', description: 'Freshly baked whole wheat bread with no preservatives. Soft, fluffy, and packed with whole grain goodness.' },
    { id: '4', name: 'Avocado', category: 'Vegetables', price: 150.00, mrp: 190.00, rating: 4.6, reviews: 98, weights: ['1pc', '3pc', '6pc'], image: 'https://i.pinimg.com/1200x/c1/6e/c8/c16ec85b80e7b1d25b555ab74401bf96.jpg', description: 'Ripe hass avocados perfect for guacamole, smoothies, and toast. Creamy texture and rich flavour.' },
    { id: '5', name: 'Organic Eggs (Dozen)', category: 'Dairy', price: 120.00, mrp: 150.00, rating: 4.7, reviews: 456, weights: ['6pc', '12pc', '30pc'], image: 'https://i.pinimg.com/736x/7c/42/6e/7c426ed40472228a602b1502454d5bdb.jpg', description: 'Farm fresh organic eggs from free-range hens. High protein, natural, and ethically sourced.' },
    { id: '6', name: 'Carrots', category: 'Vegetables', price: 60.00, mrp: 75.00, rating: 4.2, reviews: 127, weights: ['250g', '500g', '1kg'], image: 'https://i.pinimg.com/736x/16/dc/ac/16dcacbd20daa8d9b66b040dad935487.jpg', description: 'Crunchy organic carrots rich in beta-carotene. Great for salads, juices, and cooking.' },
    { id: '7', name: 'Ripe Bananas', category: 'Fruits', price: 40.00, mrp: 55.00, rating: 4.4, reviews: 567, weights: ['250g', '500g', '1kg'], image: 'https://i.pinimg.com/1200x/17/1a/15/171a15dd091545a9b0c433bacd8ef6c3.jpg', description: 'A bunch of fresh, sweet yellow bananas. Packed with potassium and natural energy for your day.' },
    { id: '8', name: 'Fresh Mangoes', category: 'Fruits', price: 100.00, mrp: 140.00, rating: 4.8, reviews: 723, weights: ['250g', '500g', '1kg'], image: 'https://i.pinimg.com/736x/ee/76/8b/ee768beff6e87238cc68d337d7739791.jpg', description: 'Sweet, juicy, and ripe tropical Alphonso mangoes. The king of fruits, handpicked for quality.' },
    { id: '9', name: 'Butter Croissants', category: 'Bakery', price: 180.00, mrp: 220.00, rating: 4.5, reviews: 201, weights: ['2pc', '4pc', '6pc'], image: 'https://i.pinimg.com/736x/90/ed/d4/90edd484140c0c3b1ea7619d2f8239f3.jpg', description: 'Fresh, flaky, golden brown baked croissants made with real French butter. Perfect breakfast treat.' },
    { id: '10', name: 'Organic Broccoli', category: 'Vegetables', price: 90.00, mrp: 110.00, rating: 4.0, reviews: 89, weights: ['250g', '500g', '1kg'], image: 'https://i.pinimg.com/736x/13/14/cc/1314cc12f0075528bb4a7e18dae83a2d.jpg', description: 'Fresh, vibrant green raw organic broccoli heads. Superfood packed with vitamins C, K, and fibre.' },
    { id: '11', name: 'Premium Chicken Breast', category: 'Meat', price: 250.00, mrp: 300.00, rating: 4.8, reviews: 145, weights: ['500g', '1kg'], image: 'images/meat_chicken.png', description: 'Fresh, tender chicken breast fillets, perfect for grilling or roasting. High in protein and zero carbs.' },
    { id: '12', name: 'Fresh Orange Juice', category: 'Beverages', price: 120.00, mrp: 150.00, rating: 4.6, reviews: 310, weights: ['500ml', '1L'], image: 'https://i.pinimg.com/736x/7c/40/39/7c403999bdf105583de5690eadd44090.jpg', description: '100% freshly squeezed orange juice with no added sugar. Packed with Vitamin C and natural goodness.' },
    { id: '13', name: 'Ice Cream', category: 'Frozen', price: 85.00, mrp: 105.00, rating: 4.3, reviews: 205, weights: ['500g', '1kg'], image: 'https://i.pinimg.com/1200x/77/b6/27/77b62711f238fddcecb66119828c6ff0.jpg', description: 'Sweet and tender green peas, flash-frozen at the peak of freshness to lock in flavor and nutrients.' }
];

// Force update to use new local images
localStorage.setItem('products', JSON.stringify(mockProducts));

if (!localStorage.getItem('orders')) {
    localStorage.setItem('orders', JSON.stringify([]));
}
if (!localStorage.getItem('cart')) {
    localStorage.setItem('cart', JSON.stringify([]));
}
