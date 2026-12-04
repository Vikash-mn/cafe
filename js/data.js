/* CUP2EAT's sample catalogue and clearly identified browser-only order data. */
(function () {
  const products = [
    { id: 'berry-blush', name: 'Berry Blush', descriptor: 'The one that started the spoon.', description: 'Strawberry, raspberry and a little oat, blended thick enough to slow down for.', price: 349, category: 'fruit', flavours: ['Strawberry', 'Mixed berry', 'Raspberry oat'], image: 'assets/images/berry-smoothie.jpg', palette: '#ead2c7', badge: 'Our favourite', popularity: 98, stock: 32, size: '250 ml', ingredients: 'Strawberry · raspberry · rolled oats · almond milk', accent: '#a7493d' },
    { id: 'mango-hour', name: 'Mango Hour', descriptor: 'A little afternoon sunshine.', description: 'Alphonso mango, banana and a spoon of coconut yoghurt. Sweet, tangy, and properly filling.', price: 329, category: 'fruit', flavours: ['Alphonso mango', 'Mango & lime', 'Mango coconut'], image: 'assets/images/mango-blend.jpg', palette: '#efe0bb', badge: 'Seasonal', popularity: 94, stock: 24, size: '250 ml', ingredients: 'Alphonso mango · banana · coconut yoghurt', accent: '#c27b37' },
    { id: 'matcha-mellow', name: 'Matcha Mellow', descriptor: 'Green tea, softer edges.', description: 'Stone-ground matcha meets coconut milk and a mellow bit of vanilla. A slow sip, made spoonable.', price: 379, category: 'plant-based', flavours: ['Coconut matcha', 'Vanilla matcha', 'Matcha pear'], image: 'assets/images/matcha-cloud.jpg', palette: '#d8dec9', badge: 'Plant based', popularity: 87, stock: 18, size: '250 ml', ingredients: 'Matcha · coconut milk · vanilla · pear', accent: '#536149' },
    { id: 'green-grove', name: 'Green Grove', descriptor: 'A greener kind of good.', description: 'Avocado, pear, banana and a squeeze of lime, balanced with just enough sweetness.', price: 359, category: 'plant-based', flavours: ['Pear & lime', 'Avocado pear', 'Apple mint'], image: 'assets/images/green-grove.jpg', palette: '#dce4d1', badge: 'Plant based', popularity: 79, stock: 7, size: '250 ml', ingredients: 'Pear · avocado · banana · lime', accent: '#68794e' },
    { id: 'strawberry-slow', name: 'Strawberry Slow', descriptor: 'Soft, sunny, all strawberries.', description: 'Ripe strawberries and cultured yoghurt with a tiny pinch of pink salt to bring the fruit through.', price: 319, category: 'fruit', flavours: ['Strawberry cream', 'Strawberry banana', 'Strawberry rose'], image: 'assets/images/strawberry-cream.jpg', palette: '#f0d4ce', badge: '', popularity: 90, stock: 26, size: '250 ml', ingredients: 'Strawberry · cultured yoghurt · banana', accent: '#ab5c56' },
    { id: 'cocoa-cloud', name: 'Cocoa Cloud', descriptor: 'Chocolate with a softer side.', description: 'Dark cocoa, banana and creamy oats make this one taste like a treat and eat like a snack.', price: 339, category: 'oat blends', flavours: ['Dark cocoa oat', 'Cocoa banana', 'Cocoa almond'], image: 'assets/images/coffee-cocoa.jpg', palette: '#ded4c7', badge: 'Best seller', popularity: 92, stock: 4, size: '250 ml', ingredients: 'Oats · banana · dark cocoa · almond milk', accent: '#77543f' },
    { id: 'berry-bowl', name: 'Berry Bowl', descriptor: 'A spoonful of the good stuff.', description: 'A brighter, thicker berry blend with blackcurrant, blueberry and a little chia.', price: 369, category: 'fruit', flavours: ['Blackcurrant chia', 'Blueberry acai', 'Berry banana'], image: 'assets/images/berry-smoothie-detail.jpg', palette: '#e7d5d1', badge: '', popularity: 83, stock: 15, size: '250 ml', ingredients: 'Blueberry · blackcurrant · chia · oat milk', accent: '#724b60' },
    { id: 'strawberry-milk', name: 'Strawberry Milk', descriptor: 'A familiar kind of lovely.', description: 'Strawberries and vanilla folded into a creamy, slow-sipping blend with real dairy milk.', price: 299, category: 'oat blends', flavours: ['Vanilla strawberry', 'Strawberry malt', 'Strawberry oat'], image: 'assets/images/strawberry-shake.jpg', palette: '#f0ddda', badge: '', popularity: 76, stock: 21, size: '250 ml', ingredients: 'Strawberry · whole milk · vanilla', accent: '#a95b61' }
  ];

  const demoOrders = [
    { id: 'C2E-2026-0104', date: '2026-12-03', status: 'Preparing order', customer: { name: 'Mira Kapoor', email: 'mira@example.com', phone: '+91 98765 01234', address: '18, Pali Hill', city: 'Mumbai', state: 'Maharashtra', pin: '400050' }, items: [{ productId: 'berry-blush', name: 'Berry Blush', flavour: 'Mixed berry', price: 349, quantity: 2, image: 'assets/images/berry-smoothie.jpg' }, { productId: 'mango-hour', name: 'Mango Hour', flavour: 'Alphonso mango', price: 329, quantity: 1, image: 'assets/images/mango-blend.jpg' }], subtotal: 1027, delivery: 0, total: 1027, payment: 'UPI', demo: true },
    { id: 'C2E-2026-0102', date: '2026-11-27', status: 'Delivered', customer: { name: 'Mira Kapoor', email: 'mira@example.com', phone: '+91 98765 01234', address: '18, Pali Hill', city: 'Mumbai', state: 'Maharashtra', pin: '400050' }, items: [{ productId: 'matcha-mellow', name: 'Matcha Mellow', flavour: 'Coconut matcha', price: 379, quantity: 1, image: 'assets/images/matcha-cloud.jpg' }, { productId: 'strawberry-slow', name: 'Strawberry Slow', flavour: 'Strawberry cream', price: 319, quantity: 1, image: 'assets/images/strawberry-cream.jpg' }], subtotal: 698, delivery: 49, total: 747, payment: 'Cash on delivery', demo: true }
  ];

  window.CupData = {
    products,
    demoOrders,
    categories: [
      { value: 'all', label: 'Everything' },
      { value: 'fruit', label: 'Fruit blends' },
      { value: 'plant-based', label: 'Plant based' },
      { value: 'oat blends', label: 'Oat blends' }
    ],
    trackingSteps: ['Order placed', 'Order confirmed', 'Preparing order', 'Shipped', 'Delivered'],
    whatsappPhone: '910000000000', // Demo placeholder: replace with the store's country code and number.
    supportMessage: 'Hello CUP2EAT, I have a question about an order.'
  };
})();
